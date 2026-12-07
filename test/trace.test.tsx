import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { AccessibilityInfo, Linking, Platform, Text, type GestureResponderEvent } from "react-native";
import { Button } from "../src/atoms/button/button.tsx";
import { TRACE_RUNNING } from "../src/molecules/trace/trace.motion.ts";
import { Trace, TraceLine } from "../src/molecules/trace/trace.tsx";
import { resetDevWarnings } from "../src/style/dev-warn.ts";
import { ThemeProvider } from "../src/style/theme.tsx";
import { anatomyParts } from "./fixtures/anatomy-parts.tsx";

afterEach(cleanup);

const theme = (node: ReactNode) => <ThemeProvider light solid>{node}</ThemeProvider>;
const ui = (node: ReactNode) => render(theme(node));
const expanded = (row: HTMLElement) => row.getAttribute("aria-expanded");
const animation = (title: HTMLElement) => title.closest<HTMLElement>('[class*="animationKeyframes"]');

function pressKey(row: HTMLElement, key: string) {
  const down = fireEvent.keyDown(row, { key });
  const focused = row === document.activeElement;
  const button = row.matches("button:not(:disabled)");
  // Happy DOM dispatches key events without the browser's resulting native click.
  if (focused && down && key === "Enter" && (button || row.matches("a[href]"))) {
    fireEvent.click(row, { detail: 0 });
  }
  const up = fireEvent.keyUp(row, { key });
  if (focused && down && up && key === " " && button) fireEvent.click(row, { detail: 0 });
}

function touchPanel(target: HTMLElement) {
  const touch = { identifier: 1, pageX: 8, pageY: 8, clientX: 8, clientY: 8, target };
  fireEvent.touchStart(target, { touches: [touch], changedTouches: [touch] });
  fireEvent.touchEnd(target, { touches: [], changedTouches: [touch] });
  // End RNW's compatibility mouse sequence before the next interaction.
  fireEvent.mouseUp(target);
}

describe("TraceLine", () => {
  it("uses a static, disclosure, anchor or press host according to the supplied props", () => {
    let presses = 0;
    const { getByRole, getByTestId } = ui(<>
      <TraceLine title="Ran the build" detail="2.1s" testID="plain" />
      <TraceLine title="Read output">Build complete</TraceLine>
      <TraceLine title="Build guide" href="/guides/build" />
      <TraceLine title="Show a report" onPress={() => presses++} />
    </>);
    const plain = getByTestId("plain");
    expect(within(plain).getByRole("group", { name: "Ran the build, 2.1s" }).hasAttribute("aria-busy")).toBe(false);
    expect(within(plain).queryByRole("button")).toBeNull();
    expect(within(plain).queryByRole("link")).toBeNull();
    expect(plain.matches('button, a[href], [tabindex="0"]')).toBe(false);
    expect(plain.querySelector('[tabindex="0"]')).toBeNull();
    expect(expanded(getByRole("button", { name: "Read output" }))).toBe("false");
    const link = getByRole("link", { name: "Build guide" });
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/guides/build");
    const press = getByRole("button", { name: "Show a report" });
    expect(expanded(press)).toBeNull();
    fireEvent.click(press);
    act(() => press.focus());
    pressKey(press, "Enter");
    pressKey(press, " ");
    expect(presses).toBe(3);
  });

  it("adds an indicator to a press-only row", async () => {
    expect(await anatomyParts(<TraceLine title="Show a report" onPress={() => {}} />)).toEqual(["Indicator", "Line", "Title"]);
  });

  it("treats empty children as static until output arrives", () => {
    const { queryByRole, getByRole, rerender } = ui(<TraceLine title="Running tests" live running />);
    for (const children of [undefined, null, false, "", []]) {
      rerender(theme(<TraceLine title="Running tests" live running>{children}</TraceLine>));
      expect(queryByRole("button")).toBeNull();
    }
    rerender(theme(<TraceLine title="Running tests" live running>One test passed</TraceLine>));
    expect(expanded(getByRole("button", { name: "Running tests" }))).toBe("true");
  });

  it("gives content precedence and names only the ignored props in each warning", () => {
    resetDevWarnings();
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    try {
      let presses = 0;
      const onPress = () => presses++;
      const { getByRole, queryByRole } = ui(<>
        <TraceLine title="Read logs" href="/logs">Output</TraceLine>
        <TraceLine title="Read warnings" onPress={onPress}>Output</TraceLine>
        <TraceLine title="Read report" href="/report" onPress={onPress}>Output</TraceLine>
      </>);
      expect(queryByRole("link")).toBeNull();
      for (const name of ["Read logs", "Read warnings", "Read report"]) {
        const row = getByRole("button", { name });
        expect(expanded(row)).toBe("false");
        fireEvent.click(row);
        expect(expanded(row)).toBe("true");
      }
      expect(presses).toBe(0);
      const messages = warn.mock.calls.map(([message]) => String(message)).filter(message => message.includes("TraceLine"));
      expect(messages.map(message => message.match(/\b(?:href|onPress)\b/g))).toEqual([
        ["href"], ["onPress"], ["href", "onPress"],
      ]);
    } finally {
      warn.mockRestore();
    }
  });

  it("warns about external without href and lets the row remain a button", () => {
    resetDevWarnings();
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    try {
      let presses = 0;
      const { getByRole } = ui(<TraceLine title="Show a report" external onPress={() => presses++} />);
      fireEvent.click(getByRole("button", { name: "Show a report" }));
      expect(presses).toBe(1);
      expect(warn).toHaveBeenCalledWith(expect.stringMatching(/TraceLine.*external.*href/));
    } finally {
      warn.mockRestore();
    }
  });

  it("reports link presses with a cancelable event and leaves Space inactive", () => {
    const events: GestureResponderEvent[] = [];
    const { getByRole } = ui(<TraceLine title="Open the guide" href="/guides/build" onPress={(event) => {
      event.preventDefault();
      events.push(event);
    }} />);
    const link = getByRole("link", { name: "Open the guide" });
    act(() => link.focus());
    pressKey(link, " ");
    expect(events).toHaveLength(0);
    pressKey(link, "Enter");
    expect(events).toHaveLength(1);
    expect(events[0]?.defaultPrevented).toBe(true);
  });

  it("uses a named external anchor and lets the browser own its navigation", () => {
    const href = "about:blank";
    const open = spyOn(Linking, "openURL").mockResolvedValue(undefined);
    try {
      const events: GestureResponderEvent[] = [];
      const { getByRole } = ui(<TraceLine title="Build report" detail="2 pages" href={href} external onPress={(event) => events.push(event)} />);
      const link = getByRole("link", { name: "Build report, 2 pages, opens in the browser" });
      expect(link.getAttribute("href")).toBe(href);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")?.split(" ")).toEqual(expect.arrayContaining(["noopener", "noreferrer"]));
      expect(fireEvent.click(link, { ctrlKey: true })).toBe(true);
      expect(events).toHaveLength(0);
      expect(fireEvent.click(link)).toBe(true);
      expect(events).toHaveLength(1);
      expect(events[0]?.defaultPrevented).toBe(false);
      expect(open).not.toHaveBeenCalled();
    } finally {
      open.mockRestore();
    }
  });

  it("honors an external link handler's explicit cancellation", () => {
    const open = spyOn(Linking, "openURL").mockResolvedValue(undefined);
    try {
      const { getByRole } = ui(<TraceLine title="Report" href="about:blank" external onPress={(event) => event.preventDefault()} />);
      expect(fireEvent.click(getByRole("link", { name: "Report, opens in the browser" }))).toBe(false);
      expect(open).not.toHaveBeenCalled();
    } finally {
      open.mockRestore();
    }
  });

  it("disables internal links without an app handler on native and warns once", () => {
    resetDevWarnings();
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    const platform = Object.getOwnPropertyDescriptor(Platform, "OS")!;
    const line = () => <TraceLine title="Build guide" href="/guides/build" />;
    try {
      const { getByRole, rerender } = ui(line());
      const getLink = () => getByRole("link", { name: "Build guide" });
      expect(getLink().getAttribute("href")).toBe("/guides/build");
      expect(warn).not.toHaveBeenCalled();
      for (const os of ["ios", "android"] as const) {
        Object.defineProperty(Platform, "OS", { configurable: true, value: os });
        rerender(theme(line()));
        const link = getLink();
        expect(link.getAttribute("aria-disabled")).toBe("true");
        expect(link.hasAttribute("href")).toBe(false);
        expect(link.tabIndex).toBe(-1);
      }
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(expect.stringMatching(/TraceLine.*internal href.*onPress.*native/i));
    } finally {
      Object.defineProperty(Platform, "OS", platform);
      warn.mockRestore();
    }
  });

  it("gives error precedence over running, and marks only resolved running lines busy", () => {
    const { getByRole, rerender } = ui(
      <TraceLine title="Build" error running pending onPress={() => {}} />,
    );
    const row = getByRole("button", { name: "Build" });
    expect(row.hasAttribute("aria-busy")).toBe(false);
    rerender(theme(<TraceLine title="Build" running pending onPress={() => {}} />));
    expect(row.getAttribute("aria-busy")).toBe("true");
    rerender(theme(<TraceLine title="Build" pending onPress={() => {}} />));
    expect(row.hasAttribute("aria-busy")).toBe(false);
  });

  it("an expandable line toggles on Enter and Space and reports the reader's choice", () => {
    const changes: boolean[] = [];
    const { getByRole } = ui(<TraceLine title="Build output" onOpenChange={(open) => changes.push(open)}>Output</TraceLine>);
    const row = getByRole("button", { name: "Build output" });
    expect(expanded(row)).toBe("false");
    expect(row.tabIndex).toBe(0);
    act(() => row.focus());
    pressKey(row, "Enter");
    expect(expanded(row)).toBe("true");
    pressKey(row, " ");
    expect(expanded(row)).toBe("false");
    expect(changes).toEqual([true, false]);
    expect(document.activeElement).toBe(row);
  });

  it("starts at defaultOpen and requests controlled changes without committing them", () => {
    const changes: boolean[] = [];
    const renderLines = (open: boolean) => <>
      <TraceLine title="Initially open" defaultOpen>Output</TraceLine>
      <TraceLine title="Controlled" open={open} onOpenChange={(next) => changes.push(next)}>Output</TraceLine>
    </>;
    const { getByRole, rerender } = ui(renderLines(false));
    const uncontrolled = getByRole("button", { name: "Initially open" });
    const controlled = getByRole("button", { name: "Controlled" });
    expect(expanded(uncontrolled)).toBe("true");
    fireEvent.click(uncontrolled);
    expect(expanded(uncontrolled)).toBe("false");
    fireEvent.click(controlled);
    expect(expanded(controlled)).toBe("false");
    expect(changes).toEqual([true]);
    rerender(theme(renderLines(true)));
    expect(expanded(controlled)).toBe("true");
  });

  it("blocks activation and removes disabled lines from the tab order while allowing live state", () => {
    const toggles: boolean[] = [];
    let presses = 0;
    const lines = (running: boolean) => <>
      <TraceLine title="Output" live running={running} disabled onOpenChange={(next) => toggles.push(next)}>Logs</TraceLine>
      <TraceLine title="Open report" href="/report" disabled onPress={() => presses++} />
      <TraceLine title="See changes" disabled onPress={() => presses++} />
    </>;
    const { getByRole, rerender } = ui(lines(false));
    const row = getByRole("button", { name: "Output" });
    const link = getByRole("link", { name: "Open report" });
    expect(link.hasAttribute("href")).toBe(false);
    for (const control of [row, link, getByRole("button", { name: "See changes" })]) {
      expect(control.getAttribute("aria-disabled")).toBe("true");
      expect(control.tabIndex).toBe(-1);
      fireEvent.click(control);
      pressKey(control, "Enter");
    }
    expect(expanded(row)).toBe("false");
    rerender(theme(lines(true)));
    expect(expanded(row)).toBe("true");
    rerender(theme(lines(false)));
    expect(expanded(row)).toBe("false");
    expect(toggles).toEqual([]);
    expect(presses).toBe(0);
  });

  it("a live line opens while running, folds when the run ends, and keeps the reader's choice", () => {
    const changes: boolean[] = [];
    const line = (running: boolean) => <TraceLine title="Build logs" live running={running} onOpenChange={(open) => changes.push(open)}>Output</TraceLine>;
    const { getByRole, getByText, rerender } = ui(line(false));
    const row = getByRole("button", { name: "Build logs" });
    expect(expanded(row)).toBe("false");
    rerender(theme(line(true)));
    expect(expanded(row)).toBe("true");
    rerender(theme(line(false)));
    expect(expanded(row)).toBe("false");
    expect(changes).toEqual([]);
    fireEvent.click(row);
    touchPanel(getByText("Output"));
    rerender(theme(line(true)));
    rerender(theme(line(false)));
    expect(expanded(row)).toBe("true");
    expect(changes).toEqual([true]);
  });

  it("moves focus to the row when a reader folds a panel containing focus", () => {
    const { getByRole, queryByRole } = ui(<TraceLine title="Build logs" defaultOpen><Button>Copy logs</Button></TraceLine>);
    const row = getByRole("button", { name: "Build logs" });
    const copy = getByRole("button", { name: "Copy logs" });
    act(() => copy.focus());
    expect(document.activeElement).toBe(copy);
    fireEvent.click(row);
    expect(document.activeElement).toBe(row);
    expect(queryByRole("button", { name: "Copy logs" })).toBeNull();
  });

  it("moves focus to the row when a controlled panel closes", () => {
    const changes: boolean[] = [];
    const line = (open: boolean) => (
      <TraceLine title="Build logs" open={open} live running onOpenChange={(next) => changes.push(next)}>
        <Text>Log output</Text>
        <Button>Copy logs</Button>
      </TraceLine>
    );
    const { getByRole, getByText, rerender } = ui(line(true));
    const row = getByRole("button", { name: "Build logs" });
    const copy = getByRole("button", { name: "Copy logs" });
    touchPanel(getByText("Log output"));
    act(() => copy.focus());
    expect(document.activeElement).toBe(copy);
    rerender(theme(line(false)));
    expect(expanded(row)).toBe("false");
    expect(document.activeElement).toBe(row);
    expect(changes).toEqual([]);
  });

  it.each(["focus", "touch"] as const)("reports the reader's first %s inside a live panel and keeps it open", (interaction) => {
    const changes: boolean[] = [];
    const line = (running: boolean) => (
      <TraceLine title="Build logs" live running={running} onOpenChange={(next) => changes.push(next)}>
        <Text>Log output</Text>
        <Button>Copy logs</Button>
      </TraceLine>
    );
    const { getByRole, getByText, rerender } = ui(line(true));
    const row = getByRole("button", { name: "Build logs" });
    const copy = getByRole("button", { name: "Copy logs" });
    const touchOutput = () => touchPanel(getByText("Log output"));
    expect(expanded(row)).toBe("true");
    expect(changes).toEqual([]);
    if (interaction === "touch") touchOutput();
    else act(() => copy.focus());
    expect(changes).toEqual([true]);
    touchOutput();
    touchOutput();
    act(() => row.focus());
    act(() => copy.focus());
    rerender(theme(line(false)));
    expect(expanded(row)).toBe("true");
    expect(document.activeElement).toBe(copy);
    expect(changes).toEqual([true]);
  });

  it("mounts content at its first open and preserves nested disclosure when hidden", async () => {
    const { getByRole, queryByRole, queryByText, getByText } = ui(
      <TraceLine title="Build">
        <Trace><TraceLine title="Tests">All tests passed</TraceLine></Trace>
      </TraceLine>,
    );
    const parent = getByRole("button", { name: "Build" });
    expect(queryByText("Tests")).toBeNull();
    fireEvent.click(parent);
    const child = getByRole("button", { name: "Tests" });
    fireEvent.click(child);
    expect(expanded(child)).toBe("true");
    const output = getByText("All tests passed");
    fireEvent.click(parent);
    const hiddenPanel = child.closest<HTMLElement>('[aria-hidden="true"]');
    expect(hiddenPanel).not.toBeNull();
    expect(hiddenPanel?.hasAttribute("inert")).toBe(true);
    expect(queryByRole("button", { name: "Tests" })).toBeNull();
    await waitFor(() => expect(getComputedStyle(hiddenPanel!).display).toBe("none"));
    expect(output.isConnected).toBe(true);
    fireEvent.click(parent);
    expect(hiddenPanel?.hasAttribute("inert")).toBe(false);
    expect(getByRole("button", { name: "Tests" })).toBe(child);
    expect(expanded(child)).toBe("true");
    expect(getByText("All tests passed")).toBe(output);
  });

  it("disables the running pulse and disclosure motion while easing color under Reduce Motion", async () => {
    const preference = spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
    try {
      const { getByRole, getByText } = ui(<TraceLine title="Running tests" running>Output</TraceLine>);
      await act(async () => {});
      expect(preference).toHaveBeenCalled();
      const title = getByText("Running tests");
      expect(animation(title)).toBeNull();
      const ink = getComputedStyle(title);
      expect(ink.transitionProperty).toBe("color");
      expect(ink.transitionDuration).toBe("150ms");
      expect(ink.transitionTimingFunction).toBe("cubic-bezier(0.4, 0, 0.2, 1)");

      const row = getByRole("button", { name: "Running tests" });
      fireEvent.click(row);
      expect(expanded(row)).toBe("true");
      const chevron = [...row.querySelectorAll<HTMLElement>("div")].find(node => getComputedStyle(node).transform.includes("rotate(90deg)"));
      const output = getByText("Output");
      fireEvent.click(row);
      const panel = output.closest<HTMLElement>('[aria-hidden="true"]');
      expect(chevron).toBeDefined();
      expect(panel).not.toBeNull();
      for (const node of [chevron, panel]) {
        expect(getComputedStyle(node!).transitionProperty).toBe("none");
        expect(getComputedStyle(node!).transitionDuration).toBe("0ms");
      }
      expect(getComputedStyle(panel!).display).toBe("none");
    } finally {
      preference.mockRestore();
    }
  });

  it("preserves the title host when a line starts and finishes running", async () => {
    const preference = spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(false);
    try {
      const line = (running: boolean) => <TraceLine title="Build" running={running} />;
      const { getByRole, getByText, rerender } = ui(line(false));
      const title = getByText("Build");
      const row = getByRole("group", { name: "Build" });
      rerender(theme(line(true)));
      await waitFor(() => expect(animation(title)).not.toBeNull());
      expect(getByText("Build")).toBe(title);
      expect(row.getAttribute("aria-busy")).toBe("true");
      rerender(theme(line(false)));
      expect(animation(title)).toBeNull();
      expect(getByText("Build")).toBe(title);
      expect(row.hasAttribute("aria-busy")).toBe(false);
    } finally {
      preference.mockRestore();
    }
  });

  it("shares one running animation and phase between titles, even as new lines join", async () => {
    let now = 10_000;
    const clock = spyOn(Date, "now").mockImplementation(() => now);
    const preference = spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(false);
    const lines = (join: boolean) => <Trace>
      <TraceLine title="Running build" running />
      <TraceLine title="Running tests" running />
      {join && <TraceLine title="Running lint" running />}
    </Trace>;
    try {
      const { getByText, rerender } = ui(lines(false));
      const animatedTitle = (name: string) => animation(getByText(name));
      await waitFor(() => expect(animatedTitle("Running build")).not.toBeNull());
      const first = animatedTitle("Running build")!;
      const second = animatedTitle("Running tests")!;
      expect(second.className).toBe(first.className);
      const initialDelay = first.style.animationDelay;
      expect(second.style.animationDelay).toBe(initialDelay);
      now += 350;
      rerender(theme(lines(true)));
      const third = animatedTitle("Running lint")!;
      expect(third.className).toBe(first.className);
      const elapsed = 350 - Number.parseInt(initialDelay, 10);
      expect(third.style.animationDelay).toBe(`${-(elapsed % TRACE_RUNNING.period)}ms`);
      expect(first.style.animationDelay).toBe(initialDelay);
    } finally {
      preference.mockRestore();
      clock.mockRestore();
    }
  });
});

describe("Trace", () => {
  it("names the list and gives its own lines list-item roles", () => {
    const { getByRole, getByTestId } = ui(<>
      <Trace label="Agent steps" testID="steps">
        <TraceLine title="Built assets" />
        <TraceLine title="Test output">Output</TraceLine>
      </Trace>
      <TraceLine title="Standalone" testID="alone" />
    </>);
    const list = getByRole("list", { name: "Agent steps" });
    expect(list).toBe(getByTestId("steps"));
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(getByTestId("alone").matches('li, [role="listitem"]')).toBe(false);
  });

  it("draws the same unbacked tree in solid and glass", () => {
    const lines = <Trace>
      <TraceLine title="Checked files" />
      <TraceLine title="Build results" icon="terminal" error defaultOpen>Output</TraceLine>
      <TraceLine title="Read report" href="/report" />
      <TraceLine title="Show changes" pending onPress={() => {}} />
    </Trace>;
    const { container, rerender } = ui(lines);
    const solid = container.innerHTML;
    rerender(<ThemeProvider light glass>{lines}</ThemeProvider>);
    expect(container.innerHTML).toBe(solid);
  });
});
