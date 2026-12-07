import { afterEach, expect, it, mock } from "bun:test";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { useState } from "react";
import { Text } from "react-native";
import { Confirmation, type ConfirmationProps } from "../src/molecules/confirmation/confirmation.tsx";
import { ToolCall } from "../src/molecules/tool-call/tool-call.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const title = "Run rm -rf dist?";
const question = (props: Partial<ConfirmationProps> = {}, glass = false) =>
  <ThemeProvider light glass={glass} solid={!glass}><Confirmation title={title} {...props} /></ThemeProvider>;

it("Deny comes before Approve in the tab order and each button reports its own answer", () => {
  const onDeny = mock(() => {});
  const onApprove = mock(() => {});
  const { getAllByRole } = render(question({ onDeny, onApprove }));
  const buttons = getAllByRole("button");
  expect(buttons.map(node => node.getAttribute("aria-label"))).toEqual(["Deny: " + title, "Approve: " + title]);
  for (const [index, node] of buttons.entries()) {
    expect(node.tabIndex).toBe(0);
    fireEvent.click(node);
    expect(index === 0 ? onDeny.mock.calls : onApprove.mock.calls).toEqual([[]]);
  }
});

it("autoFocus moves focus to Deny when the question appears", () => {
  const outside = document.createElement("button");
  document.body.append(outside);
  outside.focus();
  try {
    const ui = render(question());
    expect(document.activeElement).toBe(outside);
    ui.rerender(question({ autoFocus: true }));
    expect(document.activeElement).toBe(outside);
    ui.unmount();
    const disabled = render(question({ autoFocus: true, disabled: true }));
    expect(document.activeElement).toBe(outside);
    disabled.unmount();
    const focused = render(question({ autoFocus: true }));
    expect(document.activeElement).toBe(focused.getByRole("button", { name: /^Deny/ }));
    act(() => outside.focus());
    focused.rerender(question({ autoFocus: true, title: "Other question" }));
    expect(document.activeElement).toBe(outside);
  } finally { outside.remove(); }
});

it("names the group and localised actions, and announces the question once", () => {
  const ui = render(question());
  expect(ui.getByRole("group", { name: title })).toBeTruthy();
  expect(ui.getByText(title).getAttribute("aria-live")).toBe("polite");
  ui.rerender(question({ autoFocus: true, accessibilityLabel: "Review call", denyLabel: "Skip", approveLabel: "Run" }));
  expect(ui.getByRole("group", { name: "Review call" })).toBeTruthy();
  expect(ui.getByRole("button", { name: "Skip: " + title })).toBeTruthy();
  expect(ui.getByRole("button", { name: "Run: " + title })).toBeTruthy();
  expect(ui.getByText(title).hasAttribute("aria-live")).toBe(false);
});

it("sending disables both choices and denial wins a simultaneous approval", () => {
  const answer = mock(() => {});
  const ui = render(question());
  for (const flags of [{ approving: true }, { denying: true }, { approving: true, denying: true }, { disabled: true }]) {
    ui.rerender(question({ ...flags, onApprove: answer, onDeny: answer }));
    const [deny, approve] = ui.getAllByRole("button");
    expect(deny!.getAttribute("aria-busy") === "true").toBe(!!flags.denying);
    expect(approve!.getAttribute("aria-busy") === "true").toBe(!!flags.approving && !flags.denying);
    for (const button of [deny!, approve!]) {
      expect(button.getAttribute("aria-disabled")).toBe("true");
      fireEvent.click(button);
    }
  }
  expect(answer).not.toHaveBeenCalled();
});

it("the destructive intent changes only Approve and hosted content precedes the pair", () => {
  const ui = render(question());
  const [deny, approve] = ui.getAllByRole("button");
  const before = [deny!.outerHTML, approve!.outerHTML];
  ui.rerender(question({ destructive: true }));
  expect(deny!.outerHTML).toBe(before[0]);
  expect(approve!.outerHTML).not.toBe(before[1]);
  const head = ui.getByRole("group").firstElementChild!;
  expect(head.contains(approve!)).toBe(true);
  expect(head.contains(ui.getByText(title))).toBe(true);
  ui.rerender(question({ children: <Text>Optional context</Text> }));
  const [first, last] = ui.getAllByRole("button");
  expect(ui.getByText("Optional context").compareDocumentPosition(first!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(ui.getByRole("group").lastElementChild!.contains(first!)).toBe(true);
  expect(last!.textContent).toBe("Approve");
});

it("the leading glyph and a supplied replacement mark are decorative", () => {
  const ui = render(question());
  expect(ui.getByRole("group").querySelector('[aria-hidden="true"]')).toBeTruthy();
  ui.rerender(question({ icon: "terminal", mark: <Text>LOGO</Text> }));
  expect(ui.getByText("LOGO").closest('[aria-hidden="true"]')).toBeTruthy();
});

it("an answer replaces the question with a running call in its parent", () => {
  function Thread() {
    const [running, setRunning] = useState(false);
    return running ? <ToolCall key="call" running title="Clearing build output" />
      : <Confirmation key="call" title={title} onApprove={() => setRunning(true)} />;
  }
  const ui = render(<ThemeProvider light solid><Thread /></ThemeProvider>);
  fireEvent.click(ui.getByRole("button", { name: /^Approve/ }));
  expect(ui.queryByRole("button")).toBeNull();
  expect(ui.getByText("Clearing build output")).toBeTruthy();
});

it("the inline content surface follows the web material fallback in either mode", () => {
  const ui = render(question());
  expect(ui.queryByTestId("glass-material")).toBeNull();
  ui.rerender(question({}, true));
  expect(ui.queryByTestId("glass-material")).toBeNull();
  expect(ui.getByRole("group", { name: title })).toBeTruthy();
});
