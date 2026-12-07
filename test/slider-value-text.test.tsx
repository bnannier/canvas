import { afterEach, expect, test } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import { Slider } from "../src/atoms/slider/slider.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";
afterEach(cleanup);

test("valueText becomes the slider's accessible value text and wins over percent", () => {
  const view = render(<ThemeProvider><Slider percent value={4} valueText="0:04 of 0:12" /></ThemeProvider>);
  expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toBe("0:04 of 0:12");
  view.rerender(<ThemeProvider><Slider percent value={4} /></ThemeProvider>);
  expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toBe("4%");
});
