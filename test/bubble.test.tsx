import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { Text, View, type ViewProps } from "react-native";
import { Message } from "../src/molecules/message/message.tsx";
import { Bubble, BubbleGroup } from "../src/atoms/bubble/bubble.tsx";
import { intentOf } from "../src/atoms/bubble/bubble.shared.tsx";
import { androidSkin, iosSkin, webSkin } from "../src/atoms/bubble/bubble.styles.ts";
import { lightColors } from "../src/style/tokens.ts";
import { ThemeProvider } from "../src/style/theme.tsx";
import * as runtime from "../src/style/glass-surface/material-runtime.ts";
import { IN_PAGE_FROST } from "./fixtures/material-platform.ts";

afterEach(cleanup);
const ui = (children: ReactNode) => render(<ThemeProvider light solid>{children}</ThemeProvider>);

it("keeps the measured content frame and places the cap on the logical far side", () => {
  expect(webSkin.row(false, false)).toMatchObject({ paddingEnd: "20%", justifyContent: "flex-start" });
  expect(webSkin.row(true, false)).toMatchObject({ paddingStart: "20%", justifyContent: "flex-end" });
  expect(webSkin.box(lightColors, "default", false)).toMatchObject({
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14, borderWidth: 1, overflow: "hidden", minWidth: 0,
    backgroundColor: lightColors.popover, borderColor: lightColors.border,
  });
  expect(webSkin.box(lightColors, "default", true).backgroundColor).toBe(lightColors["primary-soft"]);
  expect(webSkin.body(lightColors, "default")).toMatchObject({ fontSize: 14, lineHeight: 22.75 });
  const ghost = webSkin.box(lightColors, "ghost", true);
  expect(ghost.backgroundColor).toBeUndefined();
  expect(ghost.paddingHorizontal).toBeUndefined();
  expect(ghost.borderRadius).toBeUndefined();
  expect(webSkin.row(true, true).paddingStart).toBeUndefined();
  expect(iosSkin).toBe(webSkin);
  expect(androidSkin).toBe(webSkin);
});

it("mirrors the reserved side through the renderer's RTL locale", () => {
  ui(<View {...{ dir: "rtl" } as ViewProps}>
    <Bubble end testID="own">Your reply</Bubble>
    <Bubble testID="other">Their reply</Bubble>
  </View>);
  expect(screen.getByTestId("own").style.paddingRight).toBe("20%");
  expect(screen.getByTestId("other").style.paddingLeft).toBe("20%");
});

it("resolves every pair of intents in the documented precedence", () => {
  const intents = ["primary", "destructive", "secondary", "outline", "ghost"] as const;
  expect(intentOf({})).toBe("default");
  for (const [index, first] of intents.entries()) {
    for (const second of intents.slice(index)) expect(intentOf({ [second]: true, [first]: true })).toBe(first);
  }
});

it("a pressable bubble is a button named by its text and reports the press", () => {
  const press = mock(() => {});
  ui(<Bubble end outline onPress={press}>Yes, rename it</Bubble>);
  fireEvent.click(screen.getByRole("button", { name: "Yes, rename it" }));
  expect(press).toHaveBeenCalledTimes(1);
});

it("renders static and element children without adding a tab stop", () => {
  const { container } = ui(<Bubble>{42}<Text>minutes</Text></Bubble>);
  expect(screen.getByText("42")).toBeTruthy();
  expect(screen.getByText("minutes")).toBeTruthy();
  expect(container.querySelector('[role], [tabindex="0"]')).toBeNull();
});

it("keeps web anchor activation cancellable, labels external links and drops a disabled href", () => {
  const press = mock((event: { preventDefault(): void }) => event.preventDefault());
  ui(<BubbleGroup>
    <Bubble href="/example" onPress={press}>Guide</Bubble>
    <Bubble external href="https://example.com">Site</Bubble>
    <Bubble disabled href="/disabled" onPress={press}>Locked</Bubble>
  </BubbleGroup>);
  const internal = screen.getByRole("link", { name: "Guide" });
  expect(internal.tagName).toBe("A");
  expect(fireEvent.click(internal)).toBe(false);
  expect(press).toHaveBeenCalledTimes(1);
  const external = screen.getByRole("link", { name: "Site, opens in the browser" });
  expect(external.getAttribute("target")).toBe("_blank");
  expect(external.getAttribute("rel")).toContain("noopener");
  const disabled = screen.getByRole("link", { name: "Locked" });
  expect(disabled.getAttribute("aria-disabled")).toBe("true");
  expect(disabled.hasAttribute("href")).toBe(false);
  fireEvent.click(disabled);
  expect(press).toHaveBeenCalledTimes(1);
});

it("places a labelled reaction outside the button, above or below the message", () => {
  for (const top of [false, true]) {
    const { unmount } = ui(<Bubble onPress={() => {}} reactions="👍" reactionsLabel="One thumbs up"
      reactionsTop={top} reactionsStart={top}>Hello</Bubble>);
    const button = screen.getByRole("button", { name: "Hello" });
    const reaction = screen.getByRole("img", { name: "One thumbs up" });
    expect(reaction.querySelector('[aria-hidden="true"]')).toBeTruthy();
    expect(button.contains(reaction)).toBe(false);
    expect(!!(reaction.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(top);
    unmount();
  }
});

it("only names a group when given a sender and keeps both bubbles in order", () => {
  const { getByTestId } = ui(<><BubbleGroup testID="unnamed" /><BubbleGroup accessibilityLabel="Sam said">
    <Bubble>First</Bubble><Bubble end>Second</Bubble>
  </BubbleGroup></>);
  expect(getByTestId("unnamed").getAttribute("role")).toBeNull();
  expect(screen.getByRole("group", { name: "Sam said" }).textContent).toBe("FirstSecond");
});

describe("content material", () => {
  const content = <><Bubble end>Filled</Bubble><Bubble outline>Outline</Bubble><Bubble ghost>Ghost</Bubble></>;
  it("keeps the web in-page appearance in both modes", () => {
    const { container, rerender } = render(<ThemeProvider solid>{content}</ThemeProvider>);
    expect(container.querySelectorAll('[data-testid="glass-material"]')).toHaveLength(0);
    rerender(<ThemeProvider glass>{content}</ThemeProvider>);
    expect(container.querySelectorAll('[data-testid="glass-material"]')).toHaveLength(0);
  });
  it("renders a single pane for the filled bubble on a platform with in-page frost", () => {
    const cap = spyOn(runtime, "useMaterialCapabilities").mockReturnValue(IN_PAGE_FROST);
    const css = Object.getOwnPropertyDescriptor(globalThis, "CSS");
    Object.defineProperty(globalThis, "CSS", { configurable: true, value: { supports: () => true } });
    try {
      const { container } = render(<ThemeProvider glass>{content}</ThemeProvider>);
      expect(container.querySelectorAll('[data-testid="glass-material"]')).toHaveLength(1);
    } finally {
      cap.mockRestore();
      if (css) Object.defineProperty(globalThis, "CSS", css);
      else Reflect.deleteProperty(globalThis, "CSS");
    }
  });
});

it("inherits an enclosing Message side before considering its own side", () => {
  ui(<><Message end><Bubble testID="end">End</Bubble></Message>
    <Message><Bubble end testID="start">Start</Bubble></Message>
    <Bubble end testID="standalone">Standalone</Bubble></>);
  expect(getComputedStyle(screen.getByTestId("end")).justifyContent).toBe("flex-end");
  expect(getComputedStyle(screen.getByTestId("start")).justifyContent).toBe("flex-start");
  expect(getComputedStyle(screen.getByTestId("standalone")).justifyContent).toBe("flex-end");
});
