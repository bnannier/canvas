import { afterEach, expect, it, spyOn } from "bun:test";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { AccessibilityInfo, Animated } from "react-native";
import { Persona } from "../src/atoms/persona/persona.tsx";
import { stateOf, sizeOf } from "../src/atoms/persona/persona.shared.tsx";
import { BOX, bodyDiameter } from "../src/atoms/persona/persona.logic.ts";
import { channels } from "../src/atoms/persona/persona.scene.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";
import type { ReactNode } from "react";

afterEach(cleanup);
const theme = (child: ReactNode, glass = false) => (
  <ThemeProvider light glass={glass} solid={!glass}>
    {child}
  </ThemeProvider>
);
const flags = ["asleep", "speaking", "thinking", "listening"] as const;
it("resolves every state conflict in precedence order and sizes large first", () => {
  expect(stateOf({ asleep: false, speaking: false, thinking: false, listening: false })).toBe("idle");
  for (const [i, winner] of flags.entries())
    for (const other of flags.slice(i)) expect(stateOf({ [winner]: true, [other]: true })).toBe(winner);
  expect(sizeOf({ large: true, small: true })).toBe("large");
  expect([BOX.small, BOX.base, BOX.large]).toEqual([32, 64, 128]);
  expect([bodyDiameter("small"), bodyDiameter("base"), bodyDiameter("large")]).toEqual([27.52, 46.08, 92.16]);
});
it("names a bare image, hides the drawing and skips tab navigation", () => {
  const ui = render(theme(<Persona />));
  for (const state of ["idle", ...flags]) {
    ui.rerender(theme(<Persona {...{ [state]: state !== "idle" }} />));
    const orb = ui.getByRole("img", { name: "Assistant is " + state });
    expect(orb.querySelector('[aria-hidden="true"]')).toBeTruthy();
    expect(ui.container.querySelector('button,a,[tabindex="0"]')).toBeNull();
  }
  ui.rerender(theme(<Persona accessibilityLabel="En veille" />));
  expect(ui.getByRole("img", { name: "En veille" })).toBeTruthy();
  ui.rerender(theme(<Persona decorative accessibilityLabel="Unused" />));
  expect(ui.queryByRole("img")).toBeNull();
  expect(ui.container.querySelector("[aria-label]")).toBeNull();
});
it("a caption is a polite live region and the drawing beside it is hidden", () => {
  const ui = render(theme(<Persona listening>Listening</Persona>));
  const live = ui.getByText("Listening");
  expect(live.getAttribute("aria-live")).toBe("polite");
  expect(ui.queryByRole("img")).toBeNull();
  expect(ui.container.querySelector('[aria-hidden="true"]')).toBeTruthy();
  ui.rerender(
    theme(
      <Persona speaking stacked>
        Speaking
      </Persona>
    )
  );
  expect(ui.getByText("Speaking")).toBe(live);
  expect(getComputedStyle(live.parentElement!).flexDirection).toBe("column");
});
it("shares the active rules and releases each clock after its last user", () => {
  const a = render(theme(<Persona listening />));
  const b = render(theme(<Persona listening />));
  const animation = '[class*="animationKeyframes"]';
  expect(a.container.querySelector(animation)?.className).toBeTruthy();
  expect(a.container.querySelector(animation)?.className).toBe(b.container.querySelector(animation)?.className);
  a.unmount();
  expect(channels.ripple.state().playing).toBe(true);
  b.unmount();
  expect(channels.ripple.state().playing).toBe(false);
});
it("replaces the outgoing scene on interruption and releases it on completion", () => {
  let finish: ((result: { finished: boolean }) => void) | undefined;
  const parallel = spyOn(Animated, "parallel").mockImplementation(() => ({
    start(callback) {
      finish = callback;
    },
    stop() {},
    reset() {},
  }));
  try {
    const ui = render(theme(<Persona testID="presence" />));
    const sceneCount = () =>
      ui.getByTestId("presence").querySelector('[aria-hidden="true"]')!.firstElementChild!.childElementCount;
    ui.rerender(theme(<Persona thinking testID="presence" />));
    expect(sceneCount()).toBe(2);
    ui.rerender(theme(<Persona asleep testID="presence" />));
    expect(sceneCount()).toBe(2);
    act(() => finish?.({ finished: true }));
    expect(sceneCount()).toBe(1);
    expect(channels.churn.state().playing).toBe(false);
  } finally {
    parallel.mockRestore();
  }
});
it("holds a distinct still per state and paints the same tree under glass", async () => {
  const pref = spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
  try {
    const ui = render(theme(<Persona testID="presence" />));
    const drawing = () => ui.getByTestId("presence").querySelector('[aria-hidden="true"]')!;
    await waitFor(() => expect(channels.breath.state().playing).toBe(false));
    const stills = new Set<string>();
    for (const state of ["idle", ...flags]) {
      const element = <Persona testID="presence" {...{ [state]: state !== "idle" }} />;
      ui.rerender(theme(element));
      const markup = drawing().innerHTML;
      expect(markup).not.toContain("animationKeyframes");
      expect(drawing().firstElementChild!.childElementCount).toBe(1);
      ui.rerender(theme(element, true));
      expect(drawing().innerHTML).toBe(markup);
      stills.add(markup.replace(/persona-[\w-]+/g, "gradient"));
    }
    expect(stills.size).toBe(5);
  } finally {
    pref.mockRestore();
  }
});
