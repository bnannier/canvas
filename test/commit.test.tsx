import { afterEach, expect, it, jest, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render, waitFor, within } from "@testing-library/react";
import { AccessibilityInfo } from "react-native";
import { Commit, type CommitProps } from "../src/molecules/commit/commit.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

const hash = "a1b2c3d4e5f60718293a4b5c6d7e8f9012345678";
const files = [{ path: "app/router.ts", modified: true, additions: 3, deletions: 1 }];
const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
const show = (props: Partial<CommitProps> = {}, glass = false) => render(
  <ThemeProvider light solid={!glass} glass={glass}><Commit hash={hash} message="Fix routing" files={files} {...props} /></ThemeProvider>,
);
function clipboard(writeText: (text: string) => Promise<void>) {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
}
afterEach(() => {
  cleanup();
  jest.useRealTimers();
  if (originalClipboard) Object.defineProperty(navigator, "clipboard", originalClipboard);
  else Reflect.deleteProperty(navigator, "clipboard");
});

it("the header opens and closes the file list on Enter and Space and reports the new state", () => {
  const change = mock();
  const view = show({ author: "Ada", time: "Today", meta: "1 file", onOpenChange: change });
  const header = view.getByRole("button", { name: "Fix routing, a1b2c3d, Ada, Today, 1 file" });
  expect(header.tagName).toBe("BUTTON");
  expect(header.getAttribute("aria-expanded")).toBe("false");
  act(() => header.focus());
  for (const [key, next] of [["Enter", true], [" ", false]] as const) {
    expect(document.activeElement).toBe(header);
    fireEvent.keyDown(header, { key });
    fireEvent.keyUp(header, { key });
    // Happy DOM does not dispatch the default keyboard click for a native button.
    fireEvent.click(header, { detail: 0 });
    expect(header.getAttribute("aria-expanded")).toBe(String(next));
    expect(Boolean(view.queryByRole("list"))).toBe(next);
  }
  expect(change.mock.calls).toEqual([[true], [false]]);
});

it("keeps controlled disclosure state and disables only the disclosure", () => {
  const change = mock();
  const view = show({ open: false, defaultOpen: true, accessibilityLabel: "Revision", onOpenChange: change });
  fireEvent.click(view.getByRole("button", { name: "Revision" }));
  expect(change.mock.calls).toEqual([[true]]);
  expect(view.queryByRole("list")).toBeNull();
  view.unmount();
  const disabled = show({ disabled: true, defaultOpen: true, copy: true });
  expect(disabled.getByRole("button", { name: /^Fix/ }).hasAttribute("disabled")).toBe(true);
  expect(disabled.getByRole("button", { name: /Copy/ }).hasAttribute("disabled")).toBe(false);
  expect(disabled.getByRole("list")).toBeTruthy();
});

it("the copy button copies the full hash and leaves the file list as it was", () => {
  jest.useFakeTimers();
  const write = mock(async () => {});
  clipboard(write);
  const view = show({ copy: true, defaultOpen: true });
  const button = view.getByRole("button", { name: "Copy commit hash" });
  expect(view.getByRole("button", { name: /^Fix/ }).contains(button)).toBe(false);
  fireEvent.click(button);
  expect(write.mock.calls).toEqual([[hash]]);
  expect(view.getByRole("button", { name: "Copied" })).toBe(button);
  expect(view.getByRole("list")).toBeTruthy();
  act(() => jest.advanceTimersByTime(2000));
  expect(view.getByRole("button", { name: "Copy commit hash" })).toBe(button);
});

it("supports an alternate copied value, reports the event and names write failures", async () => {
  clipboard(async () => { throw new Error("permission denied"); });
  const onCopy = mock();
  const view = show({ copy: true, copyLabel: "Copy reference", copyValue: "refs/changes/1", onCopy });
  fireEvent.click(view.getByRole("button", { name: "Copy reference" }));
  expect(onCopy.mock.calls[0]?.[0]).toBe("refs/changes/1");
  expect(onCopy.mock.calls[0]?.[1]).toBeTruthy();
  view.unmount();
  const failed = show({ copy: true });
  fireEvent.click(failed.getByRole("button", { name: /Copy/ }));
  await waitFor(() => expect(failed.getByRole("button", { name: "Copy failed" })).toBeTruthy());
});

it("keeps actions outside the disclosure and omits the disclosure without files", () => {
  const onPress = mock();
  const view = show({ actions: [{ icon: "check", label: "Review", onPress }] });
  const action = view.getByRole("button", { name: "Review" });
  expect(view.getByRole("button", { name: /^Fix/ }).contains(action)).toBe(false);
  fireEvent.click(action);
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(view.queryByRole("list")).toBeNull();
  view.unmount();
  for (const files of [undefined, []]) {
    const empty = show({ files, defaultOpen: true });
    expect(empty.queryByRole("button")).toBeNull();
    expect(empty.queryByRole("list")).toBeNull();
    expect(empty.getByText("Fix routing")).toBeTruthy();
    empty.unmount();
  }
});

it("names changed rows, resolves conflicting flags and omits empty counts", () => {
  const view = show({ defaultOpen: true, filesLabel: "Diff", files: [
    { path: "gone.ts", deleted: true, modified: true, deletions: 2 },
    { path: "renamed.ts", renamed: true, additions: 0 }, { path: "other.ts" },
  ] });
  const list = within(view.getByRole("list", { name: "Diff" }));
  const gone = list.getByRole("listitem", { name: "gone.ts, deleted, 2 lines removed" });
  expect(within(gone).getByText("D")).toBeTruthy();
  expect(list.getByRole("listitem", { name: "renamed.ts, renamed" }).textContent).not.toContain("+");
  expect(list.getByRole("listitem", { name: "other.ts" }).textContent?.trim()).toBe("\u2066other.ts\u2069");
});

it("honours reduced motion on its disclosure indicator", async () => {
  const setting = spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
  try {
    const view = show();
    await waitFor(() => expect(view.container.querySelector('[style*="transition-duration: 0ms"]')).toBeTruthy());
  } finally { setting.mockRestore(); }
});

it("preserves the in-page card's content in both web material modes", () => {
  const solid = show({ defaultOpen: true });
  const content = solid.container.textContent;
  solid.unmount();
  expect(show({ defaultOpen: true }, true).container.textContent).toBe(content);
});
