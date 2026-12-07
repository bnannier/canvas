import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { createElement, useEffect } from "react";
import { Linking, Text } from "react-native";
import { ThemeProvider } from "../src/style/theme.tsx";
import { WebPreview } from "../src/organisms/web-preview/web-preview.tsx";
import { createWebPreview } from "../src/organisms/web-preview/web-preview.shared.tsx";
import { webSkin } from "../src/organisms/web-preview/web-preview.styles.ts";
import { Button } from "../src/atoms/button/button.tsx";
import { Input } from "../src/atoms/input/input.tsx";
import { Tooltip } from "../src/atoms/tooltip/tooltip.tsx";
import { Spinner } from "../src/atoms/spinner/spinner.tsx";
import { EmptyState } from "../src/molecules/empty-state/empty-state.tsx";
import type { WebFrameProps } from "../src/style/web-frame/web-frame-props.ts";

afterEach(cleanup);
const show = (node: React.ReactNode) => <ThemeProvider solid light>{node}</ThemeProvider>;
const typed = (field: HTMLElement, value: string) => {
  fireEvent.change(field, { target: { value } });
  fireEvent.keyDown(field, { key: "Enter", keyCode: 13 });
};
it("web preview draws its notice where no page surface exists", () => {
  const v = render(show(<WebPreview defaultUrl="https://example.com" />));
  expect(v.getByText("Preview unavailable")).toBeTruthy();
  expect(v.getByText("https://example.com")).toBeTruthy();
  const external = spyOn(Linking, "openURL").mockResolvedValue(undefined);
  try {
    fireEvent.click(v.getByRole("button", { name: "Open in browser" }));
    expect(external).toHaveBeenCalledWith("https://example.com");
  } finally { external.mockRestore(); }
  expect(v.getByLabelText("Reload").getAttribute("aria-disabled")).toBe("true");
  v.rerender(show(<WebPreview key="html" html="Page" />));
  expect(v.queryByRole("button", { name: "Open in browser" })).toBeNull();
  v.rerender(show(<WebPreview html="Page" flush><Text>Own surface</Text></WebPreview>));
  expect(v.getByText("Own surface")).toBeTruthy();
  expect(v.queryByText("Preview unavailable")).toBeNull();
});
it("web preview keeps a history of committed addresses and disables back and forward at its ends", () => {
  const onUrlChange = mock();
  const v = render(show(<WebPreview defaultUrl="https://a.test" onUrlChange={onUrlChange} />));
  const field = v.getByLabelText("Address") as HTMLInputElement;
  expect(v.getByLabelText("Back").getAttribute("aria-disabled")).toBe("true");
  typed(field, "b.test");
  expect(field.value).toBe("https://b.test");
  fireEvent.click(v.getByLabelText("Back"));
  expect(field.value).toBe("https://a.test");
  fireEvent.click(v.getByLabelText("Forward"));
  expect(field.value).toBe("https://b.test");
  expect(v.getByLabelText("Forward").getAttribute("aria-disabled")).toBe("true");
  expect(onUrlChange.mock.calls.map(a => a[0])).toEqual(["https://b.test", "https://a.test", "https://b.test"]);
});
it("restores the address on Escape, refuses unsafe URLs, and records external changes as visits", () => {
  const p = { onBlocked: mock(), onUrlChange: mock() };
  const v = render(show(<WebPreview url="https://a.test" {...p} />));
  const field = v.getByLabelText("Address") as HTMLInputElement;
  typed(field, "javascript:example");
  expect(p.onBlocked).toHaveBeenCalledWith("javascript:example");
  expect(field.getAttribute("aria-invalid")).toBe("true");
  fireEvent.keyDown(field, { key: "Escape", keyCode: 27 });
  expect(field.value).toBe("https://a.test");
  v.rerender(show(<WebPreview url="https://b.test" {...p} />));
  expect(p.onUrlChange).not.toHaveBeenCalled();
  fireEvent.click(v.getByLabelText("Back"));
  expect(p.onUrlChange).toHaveBeenCalledWith("https://a.test");
});
it("draws app logs with their level in words and announces the console state", () => {
  const v = render(show(<WebPreview console logs={[{ message: "Slow", warning: true }, { message: "Failed", error: true }]} />));
  const toggle = v.getByLabelText("Console, 2 lines");
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(toggle);
  expect(v.getByRole("log").textContent).toContain("Warning: Slow");
  expect(v.getByRole("log").textContent).toContain("Error: Failed");
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  expect(v.queryByLabelText("Clear console")).toBeNull();
});
it("captures matching messages, restarts the frame on reload, and handles load, error and redirect events", () => {
  let frame!: WebFrameProps;
  let mounts = 0;
  function Frame(p: WebFrameProps) {
    frame = p;
    useEffect(() => { mounts++; }, []);
    return createElement(Text, null, "Frame");
  }
  const Live = createWebPreview(webSkin, { Button, Input, Tooltip, Spinner, EmptyState, Frame });
  const p = { onLog: mock(), onReload: mock(), onUrlChange: mock(), defaultUrl: "https://a.test", console: true, defaultConsoleOpen: true };
  const v = render(show(<Live {...p} />));
  const token = /token:"([^"]+)"/.exec(frame.script)![1]!;
  act(() => {
    frame.onMessage(JSON.stringify({ token: "other", level: "log", message: "Wrong" }));
    frame.onMessage(JSON.stringify({ token, level: "warn", message: "Captured" }));
    frame.onLoadStart();
  });
  expect(p.onLog).toHaveBeenCalledTimes(1);
  expect(v.getByText("Warning: Captured")).toBeTruthy();
  expect(v.container.querySelector('[aria-busy="true"]')).toBeTruthy();
  fireEvent.click(v.getByLabelText("Reload"));
  expect(mounts).toBe(2);
  expect(p.onReload).toHaveBeenCalledTimes(1);
  expect(v.queryByText("Warning: Captured")).toBeNull();
  act(() => frame.onNavigate("https://redirect.test"));
  expect(v.getByLabelText("Back").getAttribute("aria-disabled")).toBe("true");
  act(() => { frame.onLoadEnd(); frame.onNavigate("https://next.test"); });
  expect(v.getByLabelText("Back").getAttribute("aria-disabled")).not.toBe("true");
  expect(frame.uri).toBe("https://a.test");
  fireEvent.click(v.getByLabelText("Back"));
  expect(frame.uri).toBe("https://redirect.test");
  expect(mounts).toBe(3);
  act(() => frame.onError("Unavailable page"));
  expect(v.getByText("Unavailable page")).toBeTruthy();
});

it("omits the frame treatment in flush mode across both material preferences", () => {
  for (const glass of [true, false]) {
    const v = render(<ThemeProvider glass={glass} solid={!glass}><WebPreview testID="preview" flush headerless><Text>Custom page</Text></WebPreview></ThemeProvider>);
    const root = v.getByTestId("preview");
    expect(root.children).toHaveLength(1);
    expect(root.firstElementChild?.textContent).toBe("Custom page");
    expect(root.querySelector('[style*="border-radius"]')).toBeNull();
    expect(root.querySelector('[style*="backdrop-filter"]')).toBeNull();
    v.unmount();
  }
});
