import { afterEach, expect, it } from "bun:test";
import { cleanup, render } from "@testing-library/react";
import { View } from "react-native";
import { FadeScroller, revealOffset, scrollEdges, snapOffsets } from "../src/style/fade-scroller.tsx";
import { MaterialBehind, opaqueBackdrop, useBackdropFill } from "../src/style/glass-surface/material-behind.tsx";
import { Card } from "../src/molecules/card/card.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const cells = [0, 80, 160, 240].map(x => ({ x, width: 70 }));

it("scrollEdges uses a one-pixel tolerance and ignores overscroll", () => {
  expect(scrollEdges(0, 200, 100)).toEqual({ start: false, end: false });
  expect(scrollEdges(1, 100, 300)).toEqual({ start: false, end: true });
  expect(scrollEdges(100, 100, 300)).toEqual({ start: true, end: true });
  expect(scrollEdges(199, 100, 300)).toEqual({ start: true, end: false });
});

it("snapOffsets clamps cell starts and coalesces the final snap", () => {
  expect(snapOffsets(cells, 120, 310)).toEqual([0, 80, 160, 190]);
  expect(snapOffsets(cells, 400, 310)).toEqual([]);
});

it("revealOffset shows clipped cells, with a peek or a visible snap", () => {
  expect(revealOffset(cells[1]!, 120, 310, 70, 24)).toBe(70);
  expect(revealOffset(cells[1]!, 120, 310, 0, 24)).toBe(54);
  expect(revealOffset(cells[1]!, 120, 310, 100, 24)).toBe(56);
  expect(revealOffset(cells[3]!, 120, 310, 0, 24)).toBe(190);
  expect(revealOffset(cells[1]!, 120, 310, 0, 24, [0, 80, 160, 190])).toBe(80);
});

it("scroller only paints fades on a known solid backdrop", () => {
  function Probe() {
    return <View testID={useBackdropFill() ?? "page"} />;
  }
  const scroller = <FadeScroller gap={8}><Probe /></FadeScroller>;
  const view = render(<ThemeProvider light solid>{scroller}</ThemeProvider>);
  const fades = () => view.container.querySelectorAll('[aria-hidden="true"][style*="width: 24px"]');
  expect(fades()).toHaveLength(2);
  expect(view.getByTestId("page")).toBeTruthy();
  view.rerender(<ThemeProvider light solid><Card sunken>{scroller}</Card></ThemeProvider>);
  expect(fades()).toHaveLength(2);
  expect(view.container.querySelector("[data-testid]")?.getAttribute("data-testid")).toMatch(/^#|^rgb/);
  view.rerender(<MaterialBehind rendered={false}>{scroller}</MaterialBehind>);
  expect(fades()).toHaveLength(0);
  view.rerender(<MaterialBehind rendered fill="#abcdef">{scroller}</MaterialBehind>);
  expect(fades()).toHaveLength(0);
  view.rerender(<FadeScroller plain gap={8}><View /></FadeScroller>);
  expect(fades()).toHaveLength(0);
  expect(opaqueBackdrop("rgba(4,5,6,0.5)", "#fff")).toBeNull();
  expect(opaqueBackdrop("transparent", "#fff")).toBe("#fff");
});
