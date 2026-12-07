import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { AccessibilityInfo, I18nManager } from "react-native";
import { Transcription } from "../src/molecules/transcription/transcription.tsx";
import { colorsFor } from "../src/style/tokens.ts";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const segments = ["Hello", "there", "again"].map((text, i) => ({ text, startSecond: i, endSecond: i + 1 }));
const specimen = (time: number, onSeek?: (t: number) => void, maxLines?: number) => (
  <ThemeProvider light solid><Transcription segments={segments} currentTime={time} onSeek={onSeek} maxLines={maxLines} /></ThemeProvider>
);

it("past, current and upcoming segments take their inks from the time", () => {
  const { getAllByRole } = render(specimen(1, () => {}));
  const colors = colorsFor("violet", "light");
  const expected = [colors["muted-foreground"], colors["primary-text"], colors["subtle-foreground"]].map(color => {
    const channels = color.slice(1).match(/../g)!.map(channel => parseInt(channel, 16));
    return `rgba(${channels.join(", ")}, 1.00)`;
  });
  expect(getAllByRole("link").map(run => run.style.color)).toEqual(expected);
});

it("pressing a segment or pressing Enter on it seeks to the segment's start", () => {
  const seek = mock((_time: number) => {});
  const run = render(specimen(0, seek)).getByRole("link", { name: "again" });
  fireEvent.click(run);
  fireEvent.keyDown(run, { key: "Enter" });
  expect(fireEvent.keyDown(run, { key: " ", cancelable: true })).toBe(false);
  expect(seek.mock.calls).toEqual([[2], [2], [2]]);
});

it("the transcript is one tab stop and the arrow keys move between segments", () => {
  const seek = mock((_time: number) => {});
  const rtl = spyOn(I18nManager, "getConstants");
  try {
    const view = render(specimen(0, seek));
    const links = view.getAllByRole("link");
    expect(links.map(link => link.tabIndex)).toEqual([0, -1, -1]);
    act(() => links[0].focus());
    for (const [key, index] of [["ArrowRight", 1], ["End", 2], ["Home", 0]] as const) {
      fireEvent.keyDown(document.activeElement!, { key });
      expect(document.activeElement).toBe(links[index]);
    }
    rtl.mockReturnValue({ ...I18nManager.getConstants(), isRTL: true });
    view.rerender(specimen(2, seek));
    fireEvent.keyDown(links[0], { key: "ArrowLeft" });
    expect(document.activeElement).toBe(links[1]);
    expect(seek).not.toHaveBeenCalled();
    act(() => links[1].blur());
    expect(links[2].tabIndex).toBe(0);
  } finally { rtl.mockRestore(); }
});
it("a read-only transcript has no links and no tab stop", () => {
  const view = render(specimen(1));
  expect(view.queryAllByRole("link")).toHaveLength(0);
  expect(view.container.querySelector('[tabindex="0"]')).toBeNull();
});
it("the current segment reports aria-current and nothing is live", () => {
  const { container } = render(specimen(1, () => {}));
  expect(Array.from(container.querySelectorAll('[aria-current="true"]'), run => run.textContent)).toEqual(["there"]);
  expect(container.querySelector("[aria-live]")).toBeNull();
});
it("the root is a group named by label, Transcript by default", () => {
  const view = render(specimen(0));
  expect(view.getByRole("group", { name: "Transcript" }).textContent).toBe("Hello there again");
  view.rerender(<ThemeProvider><Transcription segments={segments} label="Voice note" /></ThemeProvider>);
  expect(view.getByRole("group", { name: "Voice note" })).toBeTruthy();
});
it("an empty segment list renders nothing", () => {
  const view = render(<ThemeProvider><Transcription segments={[]} /></ThemeProvider>);
  expect(view.queryByRole("group")).toBeNull();
});

function layout(node: Element, y: number, height: number) {
  const host = node as Element & { __reactLayoutHandler: (event: unknown) => void };
  act(() => host.__reactLayoutHandler({ nativeEvent: { layout: { x: 0, y, height, width: 300 } } }));
}

it("a capped transcript follows the current segment instantly under Reduce Motion", async () => {
  const setting = spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
  try {
    const view = render(specimen(0, undefined, 2));
    await act(async () => {});
    const scroller = view.getByRole("group").firstElementChild!;
    const scroll = spyOn(scroller, "scroll");
    layout(scroller, 0, 60);
    layout(scroller.firstElementChild!, 0, 210);
    layout(view.getByText("Hello"), 0, 18);
    layout(view.getByText("again"), 120, 18);
    view.rerender(specimen(2, undefined, 2));
    expect(scroll).toHaveBeenCalledWith({ top: 100, left: 0, behavior: "auto" });
  } finally { setting.mockRestore(); }
});

it("the box does not scroll when the reader has scrolled the current segment out of view", () => {
  const view = render(specimen(0, undefined, 2));
  const scroller = view.getByRole("group").firstElementChild!;
  const scroll = spyOn(scroller, "scroll");
  layout(scroller, 0, 60);
  layout(scroller.firstElementChild!, 0, 300);
  layout(view.getByText("Hello"), 0, 18);
  layout(view.getByText("again"), 240, 18);
  scroller.scrollTop = 100;
  fireEvent.scroll(scroller);
  view.rerender(specimen(2, undefined, 2));
  expect(scroll).not.toHaveBeenCalled();
});
