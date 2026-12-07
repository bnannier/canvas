import { afterEach, expect, spyOn, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createRef } from "react";
import { Linking, type View } from "react-native";
import { Button } from "../src/atoms/button/button.tsx";
import { Dropdown } from "../src/atoms/dropdown/dropdown.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";
import { layoutEntrances } from "./entrance-layout.ts";
afterEach(cleanup);

test("external project menus announce checked choices and keep refresh commands open", () => {
  const anchor = createRef<View>();
  const selected: string[] = [], openings: boolean[] = [];
  const { container, getByRole, getAllByRole } = render(<ThemeProvider light solid><Button ref={anchor}>Projects</Button><Dropdown compact steadyPress anchorRef={anchor} menuWidth={250} label="Your projects" open onOpenChange={(open) => openings.push(open)} onSelect={(item) => selected.push(item.value!)} items={[
    { label: "All my projects", value: "all", selected: true, detail: "11" },
    { label: "Platform Core", value: "core", selected: false, detail: "6" },
    { label: "Refresh projects", value: "refresh", keepOpen: true, sectionBefore: "Manage projects" },
  ]} /></ThemeProvider>);
  layoutEntrances(container, { width: 250, height: 180 });
  expect(getAllByRole("button")).toHaveLength(1);
  expect(getByRole("menuitemradio", { name: "All my projects, 11" }).getAttribute("aria-checked")).toBe("true");
  fireEvent.click(getByRole("menuitem", { name: "Refresh projects" }));
  expect(openings).toEqual([]);
  fireEvent.click(getByRole("menuitemradio", { name: "Platform Core, 6" }));
  expect(selected).toEqual(["refresh", "core"]);
  expect(openings).toEqual([false]);
});

test("a dropdown item mark is hidden, untinted and kept beside the check", () => {
  const item = { label: "Alpha", icon: "settings" as const, mark: <span data-testid="logo" style={{ color: "red" }}>Logo</span> };
  const view = render(<Dropdown open items={[{ ...item, selected: true }]} />);
  const row = view.getByRole("menuitemradio", { name: "Alpha" });
  const logo = view.getByTestId("logo");
  expect(logo.parentElement?.getAttribute("aria-hidden")).toBe("true");
  expect(logo.style.color).toBe("red");
  expect(row.children).toHaveLength(3);
  expect(row.children[1]).toBe(logo.parentElement);
  view.rerender(<Dropdown open items={[{ ...item, selected: false }]} />);
  expect(view.getByRole("menuitemradio", { name: "Alpha" }).children).toHaveLength(2);
});

test("triggerLabel names the default trigger only when it contains the trigger's text", () => {
  const view = render(<Dropdown items={[]} trigger="GPT-5" triggerLabel="Model: gpt-5" />);
  expect(view.getByRole("button", { name: "Model: gpt-5" })).toBeDefined();
  view.rerender(<Dropdown items={[]} trigger="Actions" triggerLabel="Project" />);
  expect(view.getByRole("button", { name: "Actions" })).toBeDefined();
  view.rerender(<Dropdown items={[]} triggerLabel="Project"><span>Open</span></Dropdown>);
  expect(view.getByRole("button", { name: "Project" })).toBeDefined();
});

test("an external dropdown item opens through Linking after onSelect and says so in its name", () => {
  const events: string[] = [];
  const opened = spyOn(Linking, "openURL").mockImplementation(async url => { events.push(url); });
  try {
    const url = "https://example.com";
    const { getByRole } = render(<Dropdown open items={[
      { label: "Docs", href: url, external: true, detail: "API" },
      { label: "Archive", href: url, external: true, disabled: true },
      { label: "Action", external: true },
    ]} onSelect={() => events.push("selected")} />);
    const link = getByRole("menuitem", { name: "Docs, API, opens in the browser" });
    expect(getByRole("menuitem", { name: "Action" }).hasAttribute("href")).toBe(false);
    // Keep this browser-owned test navigation in the fixture.
    link.addEventListener("click", event => event.preventDefault(), { once: true });
    fireEvent.click(link, { ctrlKey: true });
    expect(events).toEqual([]);
    fireEvent.click(link);
    expect(events).toEqual(["selected", url]);
    expect(getByRole("menuitem", { name: "Archive, opens in the browser" }).hasAttribute("href")).toBe(false);
  } finally { opened.mockRestore(); }
});
