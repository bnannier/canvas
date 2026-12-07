import { afterEach, describe, expect, it, mock } from "bun:test";
import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "../src/style/theme";
import { View, Text, Pressable } from "../src/style/primitives";
import { Plan } from "../src/molecules/plan/plan";
import { Suggestions, Suggestion } from "../src/molecules/suggestions/suggestions";
import { Chat } from "../src/organisms/chat/chat";
import { Column } from "../src/atoms/layout/layout";
import { Typography } from "../src/atoms/typography/typography";
import { colorsFor } from "../src/style/tokens";
import { alpha } from "../src/style/color";
import type { ExampleScope } from "../docs/src/core/scope";

mock.module(import.meta.resolve("../docs/node_modules/react/index.js"), () => React);
const { default: PressableExample } = await import("../docs/src/core/examples/atoms/pressable/example-0");

const { default: ChatExample } = await import("../docs/src/core/examples/organisms/chat/example-0");

function Stateful<T>({ initial, children }: { initial: T; children: (value: T, set: (value: T) => void) => React.ReactNode }) {
  const [value, set] = React.useState(initial);
  return children(value, set);
}

afterEach(cleanup);

describe("the generated playground's complete executable source", () => {
  it("keeps edits in the Chat playground and appends each submitted message", () => {
    const scope = { Stateful, Chat, Plan, Suggestions, Suggestion } as ExampleScope;
    const playground = ChatExample.playground.Chat;
    render(<ThemeProvider solid>{playground.render(scope, { props: {}, omit: [] })}</ThemeProvider>);
    const editor = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.click(screen.getByRole("button", { name: "Plan a release" }));
    expect(editor.value).toBe("Plan a release");
    for (const message of ["First question", "Second question"]) {
      fireEvent.change(editor, { target: { value: message } });
      expect(editor.value).toBe(message);
      fireEvent.click(screen.getByRole("button", { name: "Send message" }));
      expect(editor.value).toBe("");
      expect(screen.getByText(`Plan for ${message}`)).toBeTruthy();
    }
    expect(screen.getByText("First question")).toBeTruthy();
    expect(screen.getByText("Second question")).toBeTruthy();
  });

  it("uses the shown Pressable callback to update the surrounding live counter", () => {
    const scope = { Stateful, View, Text, Pressable, Typography, Column, alpha, tokens: colorsFor("violet", "dark") } as ExampleScope;
    const playground = PressableExample.playground.Pressable;
    const children = React.createElement(Text, null, 'Run "example"');
    const input = { props: { children: { value: children, code: `<Text>{${JSON.stringify('Run "example"')}}</Text>` } }, omit: ["children", "disabled"] };
    const code = playground.code(input);
    expect(code).toContain("<Stateful initial={0}>");
    expect(code).toContain("onPress={() => setPresses(presses + 1)}");
    expect(code).toContain("Pressed ${presses}");
    expect(code).toContain(input.props.children.code);
    expect(code).not.toContain("Press me");
    render(<ThemeProvider dark solid>{playground.render(scope, input)}</ThemeProvider>);
    expect(screen.getByText("Pressed 0 times")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: 'Run "example"' }));
    expect(screen.getByText("Pressed 1 time")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: 'Run "example"' }));
    expect(screen.getByText("Pressed 2 times")).toBeTruthy();
  });
});
