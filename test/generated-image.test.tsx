import { afterEach, expect, it, spyOn } from "bun:test";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { AccessibilityInfo, Animated, Platform } from "react-native";
import { GeneratedImage } from "../src/molecules/generated-image/generated-image.tsx";
import { bytesToBase64, dataUri, sourceOf } from "../src/molecules/generated-image/generated-image.logic.ts";
import { TRACE_RUNNING } from "../src/molecules/trace/trace.motion.ts";
import { alpha, composite, contrastRatio } from "../src/style/color.ts";
import { colorsFor } from "../src/style/tokens.ts";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);

function captureRequests() {
  const Original = window.Image;
  const requests: HTMLImageElement[] = [];
  window.Image = function Image() {
    const image = new Original();
    Object.defineProperty(image, "src", { writable: true, value: "" });
    Object.defineProperty(image, "decode", { value: () => Promise.resolve() });
    requests.push(image);
    return image;
  } as unknown as typeof window.Image;
  return { requests, restore() { window.Image = Original; } };
}

it("derives the face from data and keeps the live region and aspect ratio across states", () => {
  const ui = render(<GeneratedImage testID="frame" aspectRatio={1.5} />);
  expect(ui.getByRole("progressbar", { name: "Generating image" }).getAttribute("aria-busy")).toBe("true");
  expect(ui.getByTestId("frame").getAttribute("aria-live")).toBe("polite");
  expect(parseFloat(ui.getByTestId("frame").style.aspectRatio)).toBe(1.5);
  ui.rerender(<GeneratedImage key="fresh" src="/sample.jpg" alt="Blue swatch" />);
  expect(ui.queryByRole("progressbar")).toBeNull();
  expect(ui.getByLabelText("Blue swatch")).toBeTruthy();
  ui.rerender(<GeneratedImage error running src="/sample.jpg">Service unavailable</GeneratedImage>);
  expect(ui.getByText("Service unavailable")).toBeTruthy();
  expect(ui.queryByRole("progressbar")).toBeNull();
  ui.rerender(<GeneratedImage running src="/sample.jpg">Painting</GeneratedImage>);
  expect(ui.getByRole("progressbar", { name: "Painting" })).toBeTruthy();
});

it("encodes byte vectors and resolves the preferred picture, media type and fit", () => {
  for (const [bytes, base64] of [[[], ""], [[255], "/w=="], [[255, 0], "/wA="], [[255, 0, 255], "/wD/"], [[137, 80, 78, 71, 13, 10, 26, 10], "iVBORw0KGgo="]] as const)
    expect(bytesToBase64(new Uint8Array(bytes))).toBe(base64);
  const uri = "data:image/gif;base64,R0lG";
  const bytes = Uint8Array.of(255);
  expect(dataUri("image/png", uri)).toBe(uri);
  expect(sourceOf(uri, bytes, 42)).toEqual({ uri });
  expect(sourceOf("", bytes, 42, "image/avif")).toEqual({ uri: "data:image/avif;base64,/w==" });
  expect(sourceOf("", new Uint8Array(), 42)).toBe(42);
  const ui = render(<GeneratedImage src="/sample.jpg" alt="Swatch" />);
  const fitted = () => [...ui.container.querySelectorAll("div")].map(node => getComputedStyle(node).backgroundSize);
  expect(fitted()).toContain("cover");
  ui.rerender(<GeneratedImage src="/sample.jpg" alt="Swatch" contain cover />);
  expect(fitted()).toContain("contain");
});

it("shows the error face when the image fails to load, and retries a new source", () => {
  const loader = captureRequests();
  try {
    const ui = render(<GeneratedImage src="/broken.jpg" alt="A marsh" />);
    act(() => { loader.requests.at(-1)!.onerror?.(new Event("error")); });
    expect(ui.getByText("The image couldn't be generated")).toBeTruthy();
    ui.rerender(<GeneratedImage base64="replacement" alt="A beach" />);
    expect(ui.getByRole("img", { name: "A beach" }).getAttribute("src")).toBe("data:image/png;base64,replacement");
  } finally { loader.restore(); }
});

for (const reduced of [false, true]) {
  it(`reveals only after the placeholder and load, with reduced motion ${reduced}`, async () => {
    const loader = captureRequests();
    const preference = spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(reduced);
    const timing = spyOn(Animated, "timing");
    try {
      const ui = render(<GeneratedImage src="/initial.png" alt="Initial" />);
      expect(ui.queryByRole("progressbar")).toBeNull();
      ui.rerender(<GeneratedImage running />);
      await act(async () => {});
      ui.rerender(<GeneratedImage src="/result.png" alt="Result" />);
      expect(ui.getByRole("progressbar")).toBeTruthy();
      const wrapper = ui.container.querySelector('[aria-label="Result"]')!.closest('[aria-hidden="true"]')?.firstElementChild;
      expect(wrapper && getComputedStyle(wrapper).opacity).toBe(reduced ? "1" : "0");
      await act(async () => { loader.requests.at(-1)!.onload?.(new Event("load")); });
      await waitFor(() => expect(!!ui.queryByRole("progressbar")).toBe(false));
      expect(ui.getByRole("img", { name: "Result" })).toBeTruthy();
      expect(timing.mock.calls.some(([,config]) => config.duration === 350)).toBe(!reduced);
    } finally { timing.mockRestore(); preference.mockRestore(); loader.restore(); }
  });
}

it("keeps the same media tree across materials and a readable running caption in every palette", () => {
  const ui = render(<ThemeProvider solid><GeneratedImage testID="frame" /></ThemeProvider>);
  const tags = () => [...ui.getByTestId("frame").querySelectorAll("*")].map(node => node.tagName);
  const solid = tags();
  ui.rerender(<ThemeProvider glass><GeneratedImage testID="frame" /></ThemeProvider>);
  expect(tags()).toEqual(solid);
  for (const palette of ["violet", "cyan", "mint", "rose", "amber"] as const) {
    for (const scheme of ["light", "dark"] as const) {
      const tokens = colorsFor(palette, scheme);
      expect(contrastRatio(composite(alpha(tokens.foreground, TRACE_RUNNING.floor), tokens.muted), tokens.muted)).toBeGreaterThanOrEqual(4.5);
    }
  }
});

it("announces a nonempty image description or error once after generating on iOS", async () => {
  const original = Platform.OS;
  const announce = spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  const preference = spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
  const loader = captureRequests();
  try {
    Object.defineProperty(Platform, "OS", { configurable: true, value: "ios" });
    const ui = render(<GeneratedImage running />);
    ui.rerender(<GeneratedImage error>Generation failed</GeneratedImage>);
    ui.rerender(<GeneratedImage error>Generation failed again</GeneratedImage>);
    expect(announce.mock.calls).toEqual([["Generation failed"]]);
    for (const alt of ["A blue sky", ""]) {
      ui.rerender(<GeneratedImage running />);
      ui.rerender(<GeneratedImage src="/picture.jpg" alt={alt} />);
      await act(async () => { loader.requests.at(-1)!.onload?.(new Event("load")); });
    }
    expect(announce.mock.calls).toEqual([["Generation failed"], ["A blue sky"]]);
  } finally {
    Object.defineProperty(Platform, "OS", { configurable: true, value: original });
    loader.restore();
    preference.mockRestore();
    announce.mockRestore();
  }
});
