import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { AccessibilityInfo } from "react-native";
import { SpeechInput, type SpeechInputProps } from "../src/molecules/speech-input/speech-input.tsx";
import { createSpeechInput } from "../src/molecules/speech-input/speech-input.shared.tsx";
import { Icon } from "../src/atoms/icon/icon.tsx";
import * as loop from "../src/style/loop.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const specimen = (props: SpeechInputProps = {}) => <ThemeProvider light solid><SpeechInput {...props} /></ThemeProvider>;
const animations = '[class*="animationKeyframes"]';

it("a press asks to start, the next asks to stop, and the name follows the state", () => {
  const events: (string | boolean)[] = [];
  const view = render(specimen({ onListeningChange: v => events.push(v), onStart: () => events.push("start"), onStop: () => events.push("stop") }));
  fireEvent.click(view.getByRole("button", { name: "Start voice input" }));
  fireEvent.click(view.getByRole("button", { name: "Stop voice input" }));
  expect(events).toEqual([true, "start", false, "stop"]);
  expect(view.getByRole("button", { name: "Start voice input" }).hasAttribute("aria-pressed")).toBe(false);
});

it("processing ignores presses, denied still asks again, unsupported is disabled with its reason", () => {
  const onStart = mock();
  const view = render(specimen({ processing: true, onStart }));
  const button = view.getByRole("button", { name: "Transcribing" });
  expect(button.getAttribute("aria-busy")).toBe("true");
  expect(button.hasAttribute("disabled")).toBe(false);
  expect(button.tabIndex).toBe(0);
  fireEvent.click(button);
  view.rerender(specimen({ unsupported: true, onStart }));
  fireEvent.click(view.getByRole("button", { name: "Voice input isn't available" }));
  expect(button.getAttribute("aria-disabled")).toBe("true");
  expect(onStart).not.toHaveBeenCalled();
  view.rerender(specimen({ denied: true, onStart }));
  fireEvent.click(view.getByRole("button", { name: "Start voice input, microphone access is blocked" }));
  expect(onStart).toHaveBeenCalledTimes(1);
});

it("a controlled control renders the app's state and only reports presses", () => {
  const change = mock();
  const view = render(specimen({ listening: false, onListeningChange: change }));
  const button = view.getByRole("button", { name: "Start voice input" });
  fireEvent.click(button);
  fireEvent.click(button);
  expect(change.mock.calls).toEqual([[true], [true]]);
  view.rerender(specimen({ listening: true, onListeningChange: change }));
  expect(view.getByRole("button", { name: "Stop voice input" })).toBe(button);
});

it("listening is destructive with the square whatever the idle intent", () => {
  const glyph = mock(Icon);
  const Control = createSpeechInput({ Icon: glyph });
  const active = (props: SpeechInputProps) => <ThemeProvider light solid><Control {...props} /></ThemeProvider>;
  const view = render(active({ listening: true }));
  const button = view.getByRole("button");
  const color = button.style.backgroundColor;
  expect(color).toBeTruthy();
  for (const prop of ["secondary", "outline", "ghost"] as const) {
    view.rerender(active({ listening: true, [prop]: true }));
    expect(button.style.backgroundColor).toBe(color);
    expect(glyph.mock.calls.at(-1)?.[0]).toMatchObject({ square: true, size: 13 });
  }
  view.rerender(active({ listening: false, ghost: true }));
  expect(button.style.backgroundColor).not.toBe(color);
});

it("the rings render only while listening, hidden from assistive tech, and not under Reduce Motion", async () => {
  const setting = spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
  try {
    const view = render(specimen({ listening: true }));
    const rings = view.container.querySelectorAll(animations);
    expect(rings).toHaveLength(3);
    expect(rings[0]!.parentElement!.getAttribute("aria-hidden")).toBe("true");
    await act(async () => {});
    expect(view.container.querySelectorAll(animations)).toHaveLength(0);
    expect(view.getByRole("button", { name: "Stop voice input" })).toBeTruthy();
  } finally { setting.mockRestore(); }
});

it("the rings' channel stops on unmount and when listening ends", () => {
  const factory = spyOn(loop, "createLoopChannel");
  try {
    const view = render(specimen({ listening: true }));
    const first = factory.mock.results.at(-1)!.value;
    expect(first.state().playing).toBe(true);
    view.rerender(specimen({ listening: false }));
    expect(first.state().playing).toBe(false);
    expect(view.container.querySelectorAll(animations)).toHaveLength(0);
    view.rerender(specimen({ listening: true }));
    const second = factory.mock.results.at(-1)!.value;
    view.unmount();
    expect(second.state().playing).toBe(false);
  } finally { factory.mockRestore(); }
});

it("disabled blocks presses in every state", () => {
  const onListeningChange = mock();
  const view = render(specimen({ listening: false, disabled: true, onListeningChange }));
  for (const state of [{}, { listening: true }, { processing: true }, { denied: true }, { unsupported: true }]) {
    view.rerender(specimen({ listening: false, ...state, disabled: true, onListeningChange }));
    fireEvent.click(view.getByRole("button"));
  }
  expect(onListeningChange).not.toHaveBeenCalled();
});

it("the button node and its focus persist across state changes", () => {
  const view = render(specimen({ listening: false }));
  const button = view.getByRole("button");
  act(() => button.focus());
  for (const state of [{ listening: true }, { processing: true }, { denied: true }, {}]) {
    view.rerender(specimen({ listening: false, ...state }));
    expect(view.getByRole("button")).toBe(button);
    expect(document.activeElement).toBe(button);
  }
});

it("the sizes map to the 28, 32 and base boxes", () => {
  const view = render(specimen());
  for (const [props, height] of [[{ small: true }, 28], [{}, 32], [{ large: true }, 40]] as const) {
    view.rerender(specimen(props));
    const button = view.getByRole("button");
    expect(button.style.height).toBe(height + "px");
    expect(button.style.width).toBe(button.style.height);
  }
});
