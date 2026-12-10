import { afterEach, expect, it, spyOn } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ChatMessage, ChatThread, type ChatMessageData } from "../src/organisms/chat/chat.tsx";
import { chatEnteringRows } from "../src/organisms/chat/chat.logic.ts";
import { CHAT_CARET, CHAT_RISE } from "../src/organisms/chat/chat.motion.ts";
import { TYPING, typingLift, typingOpacity } from "../src/molecules/message/message.motion.ts";
import { trackAt } from "../src/style/loop.tsx";
import * as motion from "../src/style/motion.ts";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const first: ChatMessageData = { id: "a", role: "assistant", content: "First", streaming: true };
const next = { ...first, id: "b", content: "Next" };
it("animates only appended row identities from an existing thread", () => {
  expect([...chatEnteringRows(null, ["a"])]).toEqual([]);
  expect([...chatEnteringRows([], ["a"])]).toEqual(["a"]);
  expect([...chatEnteringRows(["a","c"], ["z","a","b","c","d"])]).toEqual(["d"]);
  expect([...chatEnteringRows(["a"], ["z"])]).toEqual([]);
  expect([...chatEnteringRows(["a"], ["a"])]).toEqual([]);
});
it("keeps a stable entered wrapper as subsequent streamed updates arrive", () => {
  const view = (messages: ChatMessageData[]) => <ThemeProvider light solid><ChatThread messages={messages} /></ThemeProvider>;
  const { rerender } = render(view([first]));
  expect(screen.queryByTestId("chat-entering-row")).toBeNull();
  rerender(view([first, next]));
  const entered = screen.getByTestId("chat-entering-row");
  expect(entered.textContent).toContain("Next");
  rerender(view([first, {...next, content: "Done", streaming: false}]));
  expect(screen.getByTestId("chat-entering-row")).toBe(entered);
});
it("lands appended rows immediately with Reduce Motion and keeps the caret decorative", () => {
  const reduced = spyOn(motion, "useReducedMotion").mockReturnValue(true);
  try {
    const view = (messages: ChatMessageData[]) => <ThemeProvider light solid><ChatThread messages={messages} /></ThemeProvider>;
    const { rerender } = render(view([]));
    rerender(view([first]));
    expect(screen.queryByTestId("chat-entering-row")).toBeNull();
    expect(screen.getByTestId("chat-caret").getAttribute("aria-hidden")).toBe("true");
    rerender(<ThemeProvider light solid><ChatMessage terminal message={first}/></ThemeProvider>);
    expect(screen.queryByTestId("chat-caret")).toBeNull();
    rerender(view([{...first, streaming: false}]));
    expect(screen.queryByTestId("chat-caret")).toBeNull();
  } finally { reduced.mockRestore(); }
});
it("matches the v4 dot keyframes and first-dot lead, rise travel and caret step", () => {
  for (const [track, values] of [[typingLift, TYPING.lift], [typingOpacity, TYPING.opacity]] as const) {
    TYPING.stops.forEach((at, index) => expect(trackAt(track, at)).toBeCloseTo(values[index]!));
  }
  expect(TYPING.stagger / TYPING.period).toBe(0.125);
  expect(CHAT_RISE).toMatchObject({ duration: 400, travel: 16 });
  expect(CHAT_CARET.period).toBe(1000);
  expect(trackAt(CHAT_CARET, 0.2)).toBe(1);
  expect(trackAt(CHAT_CARET, 0.75)).toBe(0);
});

it("keeps welcome cards still under Reduce Motion and locks disabled prompts", () => {
  const reduced = spyOn(motion, "useReducedMotion").mockReturnValue(true);
  const selected: string[] = [];
  try {
    const view = (disabled: boolean) => <ThemeProvider solid><ChatThread messages={[]} disabled={disabled}
      welcome={{ title: "Plan", recap: "Choose a starter", nextStep: "Outline the first milestone", prompts: ["Identify the acceptance criteria"] }}
      onSelectPrompt={prompt => selected.push(prompt)} /></ThemeProvider>;
    const { rerender } = render(view(false));
    const card = screen.getByRole("button", { name: "Identify the acceptance criteria" });
    fireEvent.focus(card);
    expect((card.firstElementChild as HTMLElement).style.transform).toBe("");
    fireEvent.click(card);
    rerender(view(true));
    expect(card.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(card);
    expect(selected).toEqual(["Identify the acceptance criteria"]);
  } finally { reduced.mockRestore(); }
});
