import { afterEach, expect, jest, mock, spyOn, test } from "bun:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Linking } from "react-native";
import { OpenInChat, type OpenInChatProps } from "../src/molecules/open-in-chat/open-in-chat.tsx";
import { OPEN_IN_CHAT_APPS, itemsOf, openInChatUrl } from "../src/molecules/open-in-chat/open-in-chat.logic.ts";
import { COPY_FEEDBACK_MS } from "../src/style/clipboard.ts";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const prompt = 'Review "café" & #1?';
const show = (props: Partial<OpenInChatProps> = {}) =>
  render(<ThemeProvider light solid><OpenInChat prompt={prompt} {...props} /></ThemeProvider>);
const trigger = () => screen.getByRole("button", { name: "Open in chat" });
const row = (name: string) => screen.getByRole("menuitem", { name });

test("open in chat builds each app's address with the prompt encoded", () => {
  const encoded = "Review%20%22caf%C3%A9%22%20%26%20%231%3F";
  expect(OPEN_IN_CHAT_APPS.map(item => openInChatUrl(item, prompt))).toEqual([
    "https://chatgpt.com/?prompt=", "https://claude.ai/new?q=", "https://t3.chat/new?q=",
    "https://scira.ai/?q=", "https://v0.app?q=", "https://cursor.com/link/prompt?text=",
  ].map(start => start + encoded));
  const item = { name: "Reader", url: "https://example.com/?lang=en#chat", param: "user input" };
  expect(openInChatUrl(item, prompt)).toBe("https://example.com/?lang=en&user%20input=" + encoded + "#chat");
  expect(openInChatUrl(item, " \n")).toBe(item.url);
});

test("open in chat opens each app with the prompt in its address, outside the app", () => {
  const opened = spyOn(Linking, "openURL").mockResolvedValue(undefined);
  const selected = mock(() => expect(opened).not.toHaveBeenCalled());
  try {
    show({ onSelect: selected });
    for (const item of OPEN_IN_CHAT_APPS) {
      fireEvent.click(trigger());
      const link = row("Open in " + item.name + ", opens in the browser");
      const url = openInChatUrl(item, prompt);
      expect(link.tagName).toBe("A");
      expect(link.getAttribute("href")).toBe(url);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noopener noreferrer");
      fireEvent.click(link);
      expect(selected).toHaveBeenLastCalledWith(item, url);
      expect(opened.mock.calls).toEqual([[url]]);
      expect(screen.queryByRole("menu")).toBeNull();
      opened.mockClear();
    }
  } finally { opened.mockRestore(); }
});

test("open in chat names each row as opening in the browser", () => {
  show({ defaultOpen: true, items: [{ ...OPEN_IN_CHAT_APPS[1], label: "Continue with Claude", mark: <span>Brand</span> }] });
  const link = row("Continue with Claude, opens in the browser");
  expect(screen.getByText("Brand").closest('[aria-hidden="true"]')).toBeTruthy();
  expect(link.lastElementChild?.getAttribute("aria-hidden")).toBe("true");
});

test("open in chat copies the prompt and keeps the menu open", () => {
  const descriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  const calls: string[] = [];
  const writeText = mock(async (text: string) => { calls.push(text); });
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  jest.useFakeTimers();
  try {
    show({ defaultOpen: true, copy: true, onCopy: text => calls.push(text), copyLabel: "Copy question" });
    const command = row("Copy question");
    act(() => command.focus());
    fireEvent.keyDown(command, { key: "Enter" });
    expect(calls).toEqual([prompt, prompt]);
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(row("Copied")).toBe(command);
    expect(document.activeElement).toBe(command);
    act(() => { jest.advanceTimersByTime(COPY_FEEDBACK_MS); });
    expect(row("Copy question")).toBe(command);
  } finally {
    cleanup();
    jest.useRealTimers();
    if (descriptor) Object.defineProperty(navigator, "clipboard", descriptor);
    else Reflect.deleteProperty(navigator, "clipboard");
  }
  for (const props of [{}, { copy: true, prompt: "  " }]) {
    show({ ...props, defaultOpen: true });
    expect(screen.queryByRole("menuitem", { name: "Copy prompt" })).toBeNull();
    cleanup();
  }
});

test("open in chat groups apps under headings where the group changes", () => {
  const items = OPEN_IN_CHAT_APPS.map((item, i) => ({ ...item, group: i < 4 ? "Chat" : "Code" }));
  expect(itemsOf(items, prompt).map(item => item.sectionBefore)).toEqual(["Chat", undefined, undefined, undefined, "Code", undefined]);
  show({ items, defaultOpen: true });
  expect(screen.getAllByText("Chat")).toHaveLength(1);
  expect(screen.getAllByText("Code")).toHaveLength(1);
});

test("a disabled open in chat never opens and a disabled row opens nothing", () => {
  const opened = spyOn(Linking, "openURL").mockResolvedValue(undefined);
  try {
    show({ disabled: true, open: true });
    fireEvent.click(trigger());
    expect(screen.queryByRole("menu")).toBeNull();
    cleanup();
    show({ defaultOpen: true, items: [{ ...OPEN_IN_CHAT_APPS[0], disabled: true }] });
    fireEvent.click(row("Open in ChatGPT, opens in the browser"));
    expect(opened).not.toHaveBeenCalled();
  } finally { opened.mockRestore(); }
});

test("open in chat opens from defaultOpen and reports open changes in both modes", () => {
  const changed = mock();
  show({ defaultOpen: true, onOpenChange: changed });
  fireEvent.click(trigger());
  fireEvent.click(trigger());
  expect(changed.mock.calls).toEqual([[false], [true]]);
  cleanup();
  show({ open: false, onOpenChange: changed });
  fireEvent.click(trigger());
  expect(changed.mock.calls).toEqual([[false], [true], [true]]);
  expect(screen.queryByRole("menu")).toBeNull();
});
