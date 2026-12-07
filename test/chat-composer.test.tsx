import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Chat, ChatComposer, type ChatComposerProps } from "../src/organisms/chat/chat";
import { ChatComposer as IOS } from "../src/organisms/chat/chat.ios";
import { ChatComposer as Android } from "../src/organisms/chat/chat.android";
import { Button } from "../src/atoms/button/button";
import { ThemeProvider } from "../src/style/theme";

afterEach(cleanup);
const base = { value: "  next  ", onChangeText: () => {}, onSend: () => {} };
const view = (props: Partial<ChatComposerProps>) => <ThemeProvider solid><ChatComposer {...base} {...props} /></ThemeProvider>;
const button = (name: string) => screen.getByRole("button", { name });

test("composer turns Send into Stop only with onStop while a reply is pending or streaming", () => {
  const onStop = mock(), onSend = mock();
  const { rerender } = render(view({ onStop, onSend }));
  const send = button("Send message");
  act(() => send.focus());
  for (const mode of [{ pending: true }, { streaming: true }]) {
    rerender(view({ ...mode, onStop, onSend, sendDisabled: true }));
    expect(button("Stop response")).toBe(send);
    expect(document.activeElement).toBe(send);
    fireEvent.click(send);
  }
  expect(onStop).toHaveBeenCalledTimes(2);
  expect(onSend).not.toHaveBeenCalled();
  rerender(view({ pending: true, onStop, stopLabel: "Cancel reply" }));
  expect(button("Cancel reply")).toBe(send);
  rerender(view({ value: "", onStop }));
  expect(button("Send message")).toBe(send);
  expect(document.activeElement).toBe(screen.getByRole("textbox"));
  rerender(view({ disabled: true, streaming: true, onStop }));
  expect(send.getAttribute("aria-disabled")).toBe("true");
});

test("sendsOnEnter sends on a hardware Enter and leaves Shift+Enter, composition and repeats to text entry", () => {
  const onSend = mock(), onStop = mock();
  const { rerender } = render(view({ sendsOnEnter: true, onSend }));
  const editor = screen.getByRole("textbox");
  for (const modifier of [{ shiftKey: true }, { isComposing: true }, { repeat: true }, { keyCode: 229 }, { altKey: true }]) {
    expect(fireEvent.keyDown(editor, { key: "Enter", ...modifier })).toBe(true);
  }
  expect(fireEvent.keyDown(editor, { key: "Enter" })).toBe(false);
  expect(onSend.mock.calls).toEqual([["next"]]);
  rerender(view({ streaming: true, sendsOnEnter: true, onStop, onSend }));
  expect(fireEvent.keyDown(editor, { key: "Enter" })).toBe(false);
  expect(onSend).toHaveBeenCalledTimes(1);
  expect(onStop).not.toHaveBeenCalled();
});

test.each([ChatComposer, IOS, Android])("files remain usable during streaming and tools follow the editor", Composer => {
  const props = { ...base, onAttach: () => {}, attachments: [{ id: "a", name: "a.txt" }], onRemoveAttachment: () => {}, tools: <Button>Mode</Button> };
  const { rerender } = render(<ThemeProvider solid><Composer {...props} streaming /></ThemeProvider>);
  const remove = within(screen.getByRole("list", { name: "Attached files" })).getByRole("button", { name: "Remove a.txt" });
  expect(remove.getAttribute("aria-disabled")).not.toBe("true");
  expect(button("Send message").getAttribute("aria-disabled")).toBe("true");
  expect(button("Attach files").getAttribute("aria-disabled")).not.toBe("true");
  const controls = screen.getAllByRole("button");
  expect(controls.indexOf(button("Mode"))).toBe(controls.indexOf(button("Attach files")) + 1);
  expect(controls.at(-1)).toBe(button("Send message"));
  rerender(<ThemeProvider solid><Composer {...props} pending /></ThemeProvider>);
  expect(remove.getAttribute("aria-disabled")).toBe("true");
  expect(button("Attach files").getAttribute("aria-disabled")).toBe("true");
});

test("Chat derives streaming from messages only with a stop handler and honors an explicit override", () => {
  const messages = [{ id: 1, role: "assistant", content: "Working", streaming: true }] as const;
  const chat = (props: Partial<ChatComposerProps>) => <ThemeProvider solid><Chat {...base} {...props} messages={messages} /></ThemeProvider>;
  const { rerender } = render(chat({}));
  expect(button("Send message").getAttribute("aria-disabled")).not.toBe("true");
  rerender(chat({ onStop: () => {} }));
  expect(button("Stop response")).toBeTruthy();
  rerender(chat({ onStop: () => {}, streaming: false }));
  expect(button("Send message").getAttribute("aria-disabled")).not.toBe("true");
});

test("coarse-pointer Enter adds a line and the terminal keeps its existing Enter action", () => {
  const original = window.matchMedia.bind(window);
  const pointer = spyOn(window, "matchMedia").mockImplementation(query => {
    const media = original(query);
    return query === "(pointer: coarse)" ? { ...media, matches: true, addEventListener: () => {}, removeEventListener: () => {} } as MediaQueryList : media;
  });
  try {
    const onSend = mock();
    const { rerender } = render(view({ sendsOnEnter: true, onSend }));
    expect(fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" })).toBe(true);
    expect(onSend).not.toHaveBeenCalled();
    rerender(view({ terminal: true, sendsOnEnter: true, onSend }));
    expect(fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" })).toBe(false);
    expect(onSend.mock.calls).toEqual([["next"]]);
  } finally {
    pointer.mockRestore();
  }
});
