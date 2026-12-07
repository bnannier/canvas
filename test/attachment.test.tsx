import { afterEach, expect, it, mock } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { ThemeProvider } from "../src/style/theme.tsx";
import { Attachment, AttachmentGroup } from "../src/molecules/attachment/attachment.tsx";
import { ChatAttachmentAppearance, stateOf, sizeOf, statusWords } from "../src/molecules/attachment/attachment.shared.tsx";

afterEach(cleanup);
const ui = (children: ReactNode) => render(<ThemeProvider light solid>{children}</ThemeProvider>);
const name = "report.pdf";

it("attachment resolves one state and one size", () => {
  const states = ["error", "uploading", "processing", "pending"] as const;
  expect(stateOf({})).toBe("done");
  for (const [i, higher] of states.entries()) for (const lower of states.slice(i)) {
    expect(stateOf({ [higher]: true, [lower]: true })).toBe(higher);
  }
  expect(sizeOf({})).toBe("default");
  expect(sizeOf({ small: true })).toBe("small");
  expect(sizeOf({ small: true, tiny: true })).toBe("tiny");
  expect(statusWords("uploading", undefined, 0.4)).toBe("Uploading · 40%");
  expect(statusWords("processing", "Indexing")).toBe("Indexing");
});

it("attachment draws a static card and exposes the app's description", () => {
  const view = ui(<Attachment name={name} processing description="Indexing pages" />);
  expect(view.getByText(name)).toBeTruthy();
  expect(view.getByText("Indexing pages")).toBeTruthy();
  expect(view.queryByRole("button")).toBeNull();
});

it("attachment body and actions are sibling buttons and report their own presses", () => {
  const body = mock(), remove = mock(), retry = mock(), copy = mock();
  const view = ui(<Attachment name={name} error onPress={body} onRemove={remove} onRetry={retry} actions={[{ icon: "copy", label: "Copy report.pdf", onPress: copy }]} />);
  expect(view.container.querySelector('button button')).toBeNull();
  for (const label of ["Copy report.pdf", "Retry report.pdf", "Remove report.pdf"]) fireEvent.click(view.getByRole("button", { name: label }));
  expect([copy, retry, remove].map(f => f.mock.calls.length)).toEqual([1, 1, 1]);
  expect(body).not.toHaveBeenCalled();
  fireEvent.click(view.getByRole("button", { name: "Open report.pdf, Upload failed" }));
  expect(body).toHaveBeenCalledTimes(1);
});

it("attachment names its controls after the file", () => {
  const callbacks = { onPress() {}, onRemove() {}, onRetry() {} };
  const view = ui(<Attachment name={name} uploading {...callbacks} />);
  expect(view.getByRole("button", { name: "Cancel uploading report.pdf" })).toBeTruthy();
  expect(view.queryByRole("button", { name: "Retry report.pdf" })).toBeNull();
  view.rerender(<Attachment name={name} error openLabel="Preview" removeLabel="Delete" retryLabel="Again" {...callbacks} />);
  for (const label of ["Preview", "Delete", "Again"]) expect(view.getByRole("button", { name: label })).toBeTruthy();
});

it("attachment has one named progressbar in each busy presentation", () => {
  for (const props of [{ uploading: true }, { uploading: true, progress: 0.4 }, { uploading: true, progress: 0.4, tiny: true }, { processing: true }]) {
    const view = ui(<Attachment name={name} {...props} />);
    expect(view.getAllByRole("progressbar")).toHaveLength(1);
    expect(view.getByRole("progressbar", { name: (props.processing ? "Processing" : "Uploading") + " report.pdf" })).toBeTruthy();
    expect(view.container.querySelector('[aria-busy="true"]')).toBeTruthy();
    view.unmount();
  }
});

it("attachment exposes failure and notice from chat data on a tiny chip", () => {
  const file = { id: "1", name, uploading: true, error: true, notice: "Try a smaller file" };
  const view = ui(<Attachment {...file} tiny />);
  expect(view.getByText("Upload failed").getAttribute("aria-live")).toBe("polite");
  expect(view.getByText(file.notice)).toBeTruthy();
  expect(view.queryByRole("progressbar")).toBeNull();
});

it("attachment external link is a cancellable anchor", () => {
  const view = ui(<Attachment name={name} href="https://example.org" external onPress={event => event.preventDefault()} />);
  const link = view.getByRole("link", { name: "Open report.pdf, opens in the browser" });
  expect(link.tagName).toBe("A");
  expect(link.getAttribute("target")).toBe("_blank");
  expect(fireEvent.click(link)).toBe(false);
});

it("disabled attachment fires nothing", () => {
  const press = mock();
  const view = ui(<Attachment name={name} href="/file" onPress={press} onRemove={press} disabled />);
  expect(view.container.querySelector("a[href]")).toBeNull();
  for (const control of view.container.querySelectorAll('[aria-disabled="true"], button')) fireEvent.click(control);
  expect(press).not.toHaveBeenCalled();
});

it("attachment group is a named list of items and inherits its size", () => {
  const view = ui(<AttachmentGroup tiny wraps end><Attachment name={name} description="hidden" /><Attachment small name="notes.md" description="visible" /></AttachmentGroup>);
  expect(view.getByRole("list", { name: "Attached files" })).toBeTruthy();
  expect(view.getAllByRole("listitem")).toHaveLength(2);
  expect(view.queryByText("hidden")).toBeNull();
  expect(view.getByText("visible")).toBeTruthy();
  expect(view.container.querySelector("svg linearGradient")).toBeNull();
});

it("attachment thumbnail is hidden without alt and named with it", () => {
  const view = ui(<Attachment name={name} src="/sample.jpg" />);
  expect(view.queryByRole("img")).toBeNull();
  view.rerender(<Attachment name={name} src="/sample.jpg" alt="Whiteboard notes" />);
  expect(view.getByLabelText("Whiteboard notes")).toBeTruthy();
});

it("attachment web in-page material keeps its solid DOM and focus", () => {
  const tree = (glass: boolean) => <ThemeProvider light glass={glass} solid={!glass}><Attachment name={name} onPress={() => {}} /></ThemeProvider>;
  const view = render(tree(false));
  const body = view.getByRole("button");
  body.focus();
  view.rerender(tree(true));
  expect(view.getByRole("button")).toBe(body);
  expect(document.activeElement).toBe(body);
  expect(view.queryByTestId("glass-material")).toBeNull();
});

it("Chat attachment appearance keeps the conversation chip heights", () => {
  const file = (removable: boolean) => <ChatAttachmentAppearance.Provider value>
    <AttachmentGroup tiny wraps><Attachment name={name} onRemove={removable ? () => {} : undefined} /></AttachmentGroup>
  </ChatAttachmentAppearance.Provider>;
  const view = ui(file(false));
  expect(view.container.querySelector('[style*="min-height: 28px"]')).toBeTruthy();
  view.rerender(file(true));
  expect(view.container.querySelector('[style*="min-height: 26px"]')).toBeTruthy();
});
