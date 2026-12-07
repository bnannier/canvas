import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Linking } from "react-native";
import { InlineCitation, type InlineCitationProps } from "../src/molecules/inline-citation/inline-citation.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";
import { layoutEntrance } from "./entrance-layout.ts";
import { hoverCapability } from "./hover-capability.ts";

afterEach(() => { cleanup(); mock.restore(); });
const href = "https://www.react.dev/learn";
const view = (props: Partial<InlineCitationProps> = {}) => <ThemeProvider>
  <InlineCitation href={href} title="Server Components" description="Render ahead of time." {...props} />
</ThemeProvider>;

function navigation() {
  const calls: string[] = [];
  const visit = spyOn(Linking, "openURL").mockImplementation(async url => { calls.push(url); });
  return { press: () => { calls.push("press"); }, calls, visit };
}

it("where a pointer hovers the chip is a link that previews its page on focus and opens it on Enter", () => {
  hoverCapability(true);
  const nav = navigation();
  render(view({ onPress: nav.press }));
  const chip = screen.getByRole("link", { name: "react.dev, Server Components, opens in the browser" });
  expect(chip.getAttribute("href")).toBe(href);
  expect(chip.getAttribute("target")).toBe("_blank");
  act(() => chip.focus());
  layoutEntrance(screen.getByRole("group", { hidden: true }), { width: 280, height: 100 });
  expect(screen.getByText("Render ahead of time.")).toBeTruthy();
  expect(screen.getAllByRole("link")).toHaveLength(1);
  fireEvent.click(chip, { ctrlKey: true });
  expect(nav.calls).toEqual([]);
  // Simulate the default keyboard-generated anchor click omitted by Happy DOM.
  if (fireEvent.keyDown(chip, { key: "Enter" })) fireEvent.click(chip, { detail: 0 });
  expect(nav.calls).toEqual(["press", href]);
});

it("where no pointer hovers the chip opens the card and the card holds the link", () => {
  hoverCapability(false);
  const nav = navigation();
  render(view({ onPress: nav.press }));
  fireEvent.click(screen.getByRole("button", { name: "react.dev, Server Components" }));
  layoutEntrance(screen.getByRole("dialog", { hidden: true }), { width: 280, height: 100 });
  const link = screen.getByRole("link", { name: "react.dev, opens in the browser" });
  expect(screen.getAllByRole("link")).toHaveLength(1);
  fireEvent.click(link);
  expect(nav.calls).toEqual(["press", href]);
});

it("follows live pointer changes, labelled and disabled states", () => {
  const device = hoverCapability(true);
  const { rerender } = render(view({ title: undefined, defaultOpen: true }));
  expect(screen.getByRole("link", { name: "react.dev, opens in the browser" })).toBeTruthy();
  expect(screen.getByRole("dialog", { hidden: true }).getAttribute("aria-label")).toBe("Source: react.dev");
  device.flip();
  expect(screen.getByRole("button", { name: "react.dev" })).toBeTruthy();
  rerender(view({ disabled: true, accessibilityLabel: "Unavailable" }));
  expect(screen.queryByRole("link")).toBeNull();
  expect(screen.getByLabelText("Unavailable").tabIndex).toBe(-1);
  expect(screen.queryByRole("dialog", { hidden: true })).toBeNull();
});

it("leaves controlled state with the parent and reports the requested opening", () => {
  hoverCapability(false);
  const change = mock();
  const { rerender } = render(view({ open: false, onOpenChange: change }));
  fireEvent.click(screen.getByRole("button"));
  expect(change.mock.calls).toEqual([[true]]);
  expect(screen.queryByRole("dialog", { hidden: true })).toBeNull();
  rerender(view({ open: true, onOpenChange: change }));
  expect(screen.getByRole("dialog", { hidden: true })).toBeTruthy();
});

it("keeps an app-pinned card from taking focus or blocking the page", () => {
  hoverCapability(true);
  render(view({ open: true }));
  const panel = screen.getByRole("dialog", { hidden: true });
  layoutEntrance(panel, { width: 280, height: 100 });
  expect(document.activeElement).not.toBe(panel);
});

it("accepts a decorative leading mark before the host", () => {
  hoverCapability(true);
  const { getByRole } = render(view({ mark: "◆" }));
  const chip = getByRole("link");
  expect(chip.textContent).toBe("◆react.dev");
  expect(chip.getAttribute("aria-label")).toBe("react.dev, Server Components, opens in the browser");
});
