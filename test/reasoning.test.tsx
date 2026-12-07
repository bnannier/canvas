import { afterEach, describe, expect, it } from "bun:test";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import type { ReactNode } from "react";
import { Trace, TraceLine } from "../src/molecules/trace/trace.tsx";
import { Reasoning, type ReasoningProps } from "../src/molecules/reasoning/reasoning.tsx";
import { Markdown } from "../src/organisms/chat/chat.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";
import { traceContentTextStyle } from "../src/style/trace-content-text.tsx";
import { lightColors } from "../src/style/tokens.ts";

afterEach(cleanup);
const theme = (node: ReactNode) => <ThemeProvider light solid>{node}</ThemeProvider>;
const line = (props: ReasoningProps) => theme(<Reasoning {...props} />);
const expanded = (row: HTMLElement) => row.getAttribute("aria-expanded");

describe("Reasoning", () => {
  it("the line opens on the first words, folds when the stream ends, and keeps the reader's choice", () => {
    const changes: boolean[] = [];
    const props = { detail: "12s", onOpenChange: (open: boolean) => changes.push(open) };
    const { container, getByRole, queryByRole, queryByText, rerender } = render(line({ ...props, streaming: true }));
    expect(getByRole("group", { name: "Thinking" }).getAttribute("aria-busy")).toBe("true");
    expect(queryByRole("button")).toBeNull();
    expect(container.querySelector('[tabindex="0"]')).toBeNull();
    expect(queryByText("12s")).toBeNull();
    const text = { ...props, children: "First words" };
    rerender(line({ ...text, streaming: true }));
    expect(expanded(getByRole("button", { name: "Thinking" }))).toBe("true");
    rerender(line(text));
    const done = getByRole("button", { name: "Thought, 12s" });
    expect(expanded(done)).toBe("false");
    expect(changes).toEqual([]);
    fireEvent.click(done);
    rerender(line({ ...text, streaming: true }));
    rerender(line(text));
    expect(expanded(getByRole("button"))).toBe("true");
    expect(changes).toEqual([true]);
    expect(container.querySelector('[aria-live], [role="status"], [role="log"], [role="alert"]')).toBeNull();
  });

  it("keeps a reader's fold while more text arrives on the same line", () => {
    const { getByRole, rerender } = render(line({ streaming: true, children: "" }));
    rerender(line({ streaming: true, children: "First" }));
    fireEvent.click(getByRole("button"));
    rerender(line({ streaming: true, children: "First and second" }));
    expect(expanded(getByRole("button"))).toBe("false");
  });

  it("uses controlled state independently of streaming and translates both titles", () => {
    const changes: boolean[] = [];
    const props = { children: "Texte", open: false, thinkingLabel: "Réflexion en cours", thoughtLabel: "Réflexion terminée", onOpenChange: (open: boolean) => changes.push(open) };
    const { getByRole, rerender } = render(line({ ...props, streaming: true }));
    const running = getByRole("button", { name: props.thinkingLabel });
    expect(expanded(running)).toBe("false");
    fireEvent.click(running);
    expect(expanded(running)).toBe("false");
    rerender(line({ ...props, open: true }));
    expect(expanded(getByRole("button", { name: props.thoughtLabel }))).toBe("true");
    expect(changes).toEqual([true]);
  });

  it("keeps focused content open on completion and restores row focus on controlled closure", () => {
    const children = <>
      <Markdown compact>{"**Build notes**"}</Markdown>
      <TraceLine href="/build" title="Open build log" />
    </>;
    const { getByRole, getByText, rerender } = render(line({ streaming: true, children }));
    expect(getByText("Build notes")).toBeTruthy();
    act(() => getByRole("link", { name: "Open build log" }).focus());
    rerender(line({ children }));
    const row = getByRole("button", { name: "Thought" });
    expect(expanded(row)).toBe("true");
    // Mount a controlled line rather than changing ownership mid-lifetime.
    rerender(theme(<Reasoning key="controlled" open streaming>{children}</Reasoning>));
    act(() => getByRole("link").focus());
    rerender(theme(<Reasoning key="controlled" open={false}>{children}</Reasoning>));
    expect(document.activeElement).toBe(getByRole("button", { name: "Thought" }));
  });

  it("opens a finished multiline thought by default and blocks disabled toggles", () => {
    const { getByRole, getByText } = render(line({ defaultOpen: true, disabled: true, children: "Read the log.\nCheck the timings." }));
    const row = getByRole("button");
    expect(expanded(row)).toBe("true");
    expect(row.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(row);
    expect(expanded(row)).toBe("true");
    expect(getByText("Read the log. Check the timings.").textContent).toBe("Read the log.\nCheck the timings.");
  });

  it("renders a decorative lightbulb or the supplied glyph and only gets a list role inside Trace", () => {
    const { getByTestId, rerender } = render(line({ testID: "line" }));
    const root = getByTestId("line");
    // The unit renderer stubs SVG. Inspect the glyph handed to the line and
    // verify that the rendered leading cell hides its decoration.
    expect(Reasoning({}).props.icon).toBe("lightbulb");
    expect(Reasoning({ icon: "sparkles" }).props.icon).toBe("sparkles");
    expect(root.querySelector('[aria-hidden="true"]')).toBeTruthy();
    expect(root.matches('li, [role="listitem"]')).toBe(false);
    rerender(theme(<Trace><Reasoning testID="line" /></Trace>));
    expect(getByTestId("line").matches('li, [role="listitem"]')).toBe(true);
  });

  it("uses the reasoning reading size for plain text", () => {
    expect(traceContentTextStyle(lightColors, true)).toMatchObject({fontSize: 14, lineHeight: 22.75});
  });

  it("renders the same unbacked tree under both material modes", () => {
    const reasoning = <Reasoning defaultOpen detail="9s">Read both versions.</Reasoning>;
    const { container, rerender } = render(theme(reasoning));
    const solid = container.innerHTML;
    rerender(<ThemeProvider light glass>{reasoning}</ThemeProvider>);
    expect(container.innerHTML).toBe(solid);
    expect(container.querySelector('[data-material], [style*="backdrop-filter"]')).toBeNull();
  });
});
