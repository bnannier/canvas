import { afterEach, expect, it } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ChatMessage, ChatThread, type ChatMessageData } from "../src/organisms/chat/chat.tsx";
import { ThemeProvider, Text } from "../src/style/index.ts";

afterEach(cleanup);
const part = <Text testID="part">Build results</Text>;
const row: ChatMessageData = { id: 1, role: "assistant", content: "", body: part };

for (const layout of [{}, { assistant: true }, { terminal: true }]) {
  it(`renders a body-only message and preserves the mounted part across streaming edits in ${JSON.stringify(layout)}`, () => {
    const view = (message: ChatMessageData) => <ThemeProvider light solid><ChatMessage {...layout} message={message} /></ThemeProvider>;
    const { rerender } = render(view(row));
    expect(screen.getByRole("listitem").textContent).toBe("Build results");
    const original = screen.getByTestId("part");
    expect(getComputedStyle(original.parentElement!).alignSelf).toBe("stretch");
    rerender(view({ ...row, content: "Compiling", streaming: true }));
    expect(screen.getByTestId("part")).toBe(original);
    expect(screen.getByText("Compiling").compareDocumentPosition(original) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    if ("terminal" in layout) expect(screen.getByText("● Assistant")).toBeTruthy();
    expect(screen.queryByTestId("chat-caret")).toBeNull();
  });
}
it("places the user part outside the bubble and the reply part ahead of files, notices and actions", () => {
  render(<ThemeProvider light solid><ChatThread messages={[
    { ...row, role: "user", content: "Review", body: <Text testID="user-part">Check</Text> },
    { ...row, id: 2, content: "Prepared", notice: "Needs review", attachments: [{ id: "f", name: "a.txt" }], actions: [{ id: "ok", label: "Accept" }] },
  ]} /></ThemeProvider>);
  expect(screen.getByText("Review").parentElement!.contains(screen.getByTestId("user-part"))).toBe(false);
  const body = screen.getByTestId("part");
  for (const text of ["Needs review", "a.txt", "Accept"]) {
    expect(body.compareDocumentPosition(screen.getByText(text)) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  }
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  expect(screen.getAllByLabelText("Conversation")).toHaveLength(1);
});
it("splits activity runs at a body row and discloses an activity with only a body", () => {
  const step = (id: number): ChatMessageData => ({ id, role: "system", activity: true, content: "", author: `Step ${id}`, body: part });
  render(<ThemeProvider light solid><ChatThread messages={[step(2), step(3), row, step(4), step(5)]} /></ThemeProvider>);
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
  fireEvent.click(screen.getByRole("button", { name: "2 steps: Step 4, Step 5, show details" }));
  fireEvent.click(screen.getByRole("button", { name: "Step 4, show details" }));
  expect(screen.getAllByText("Build results")).toHaveLength(2);
});

it("blocks accepting a stale passage, leaves dismissal available, and locks both while pending", () => {
  const decisions: unknown[][] = [];
  const proposedEdit = { id: "e1", original: "First draft", replacement: "New wording" };
  const message = { ...row, content: "Edited elsewhere", proposedEdit };
  const view = (pending: boolean) => <ThemeProvider light solid>
    <ChatThread pending={pending} messages={[message]} onReviewEdit={(...args) => decisions.push(args)} />
  </ThemeProvider>;
  const { rerender } = render(view(false));
  const choose = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  choose("Accept");
  choose("Dismiss");
  expect(decisions).toEqual([[1, "e1", "dismiss"]]);
  rerender(view(true));
  choose("Dismiss");
  expect(decisions).toHaveLength(1);
});
