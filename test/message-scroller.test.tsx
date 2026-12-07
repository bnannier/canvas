import { afterEach, expect, test } from "bun:test";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Text } from "react-native";
import { ThemeProvider } from "../src/style/theme.tsx";
import { MessageScroller, MessageScrollerItem, type MessageScrollerProps } from "../src/organisms/message-scroller/message-scroller.tsx";

afterEach(cleanup);
function setup(props: MessageScrollerProps = {}) {
  let count = 0;
  function Counted() { ++count; return <Text>One</Text>; }
  render(<ThemeProvider light solid><MessageScroller {...props}>
    <MessageScrollerItem id="one"><Counted /></MessageScrollerItem>
  </MessageScroller></ThemeProvider>);
  const host = screen.getByRole(props.list ? "list" : "log");
  const calls: ScrollToOptions[] = [];
  host.scroll = ((options: ScrollToOptions) => { calls.push(options); }) as typeof host.scroll;
  for (const [key, value] of Object.entries({ scrollHeight: 1000, offsetHeight: 400, clientHeight: 400 })) {
    Object.defineProperty(host, key, { configurable: true, value });
  }
  function layout(node: Element, height: number) {
    const report = (node as HTMLElement & { __reactLayoutHandler(event: unknown): void }).__reactLayoutHandler;
    act(() => report({ nativeEvent: { layout: { x: 0, y: 0, width: 400, height } } }));
  }
  function scroll(y: number) {
    host.scrollTop = y;
    fireEvent.scroll(host);
  }
  return { host, calls, layout, scroll, renders: () => count };
}

test("message scroller follows the end until the reader scrolls up and resumes at the end", async () => {
  const { calls, layout, host, scroll, renders } = setup({ follows: true });
  layout(host, 400); layout(host.firstElementChild!, 1000);
  await waitFor(() => expect(calls.length).toBe(1));
  expect(calls[0]?.behavior).toBe("auto");
  const before = renders();
  scroll(160);
  layout(host.firstElementChild!, 1100);
  await new Promise(resolve => setTimeout(resolve, 60));
  expect(calls.length).toBe(1);
  scroll(600);
  await waitFor(() => expect(calls.length).toBe(2));
  expect(renders()).toBe(before);
});
test("message scroller mounts the jump button only while rows are below the view and scrolls to the end on press", async () => {
  const { host, calls, layout, scroll } = setup({ opensAtStart: true, showJump: true, jumpLabel: "Newest reply", streaming: true });
  expect(host.getAttribute("aria-busy")).toBe("true");
  expect(host.getAttribute("aria-label")).toBe("Messages");
  expect(host.tabIndex).toBe(-1);
  expect(screen.queryByRole("button")).toBeNull();
  layout(host, 400); layout(host.firstElementChild!, 1000);
  const jump = await screen.findByRole("button", { name: "Newest reply" });
  expect(host.tabIndex).toBe(0);
  fireEvent.click(jump);
  expect(calls.at(-1)?.top).toBe(600);
  expect(document.activeElement).toBe(host);
  scroll(600);
  await waitFor(() => expect(screen.queryByRole("button")).toBeNull());
});
test("list semantics keep every row directly in the scroll content before the hidden spacer", () => {
  const { host } = setup({ list: true, flush: true });
  const content = host.firstElementChild!;
  expect(screen.getByRole("listitem").parentElement).toBe(content);
  expect(content.lastElementChild?.getAttribute("aria-hidden")).toBe("true");
});
