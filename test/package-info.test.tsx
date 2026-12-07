import { afterEach, expect, it, spyOn } from "bun:test";
import { cleanup, render, within } from "@testing-library/react";
import * as iconModule from "../src/atoms/icon/icon.tsx";
import { I18nManager } from "react-native";
import { PackageInfo, type PackageInfoProps } from "../src/molecules/package-info/package-info.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";
import { resetDevWarnings } from "../src/style/dev-warn.ts";

afterEach(cleanup);
function show(props: Omit<PackageInfoProps, "title"> = {}, glass = false) {
  return render(<ThemeProvider light glass={glass} solid={!glass}><PackageInfo title="react-dom" {...props} /></ThemeProvider>);
}

it("labels each change and warns once with the winning change on conflict", () => {
  for (const change of ["major", "minor", "patch", "added", "removed"] as const) {
    const view = show({ [change]: true });
    expect(view.getByText(change, { exact: false })).toBeTruthy();
    view.unmount();
  }
  resetDevWarnings();
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  try {
    expect(show({ major: true, minor: true }).getByText("Major")).toBeTruthy();
    show({ major: true, minor: true });
    expect(warn.mock.calls.filter(([message]) => String(message).includes("using major"))).toHaveLength(1);
  } finally { warn.mockRestore(); }
});

it("draws the localised word only when there is a change", () => {
  const plain = show({ changeLabel: "Breaking" });
  expect(plain.queryByText("Breaking")).toBeNull();
  plain.unmount();
  const changed = show({ major: true, changeLabel: "Breaking" });
  expect(changed.queryByText("Major")).toBeNull();
  expect(changed.getByText("Breaking")).toBeTruthy();
});

it("names the version row as one phrase with decorative directional arrows", () => {
  const pair = { currentVersion: "18.3.1", newVersion: "19.2.0" };
  const icons = spyOn(iconModule, "Icon");
  const original = I18nManager.getConstants();
  const rtl = spyOn(I18nManager, "getConstants").mockReturnValue({ ...original, isRTL: false });
  try {
    const leftToRight = show(pair);
    const row = leftToRight.getByRole("img", { name: "18.3.1 to 19.2.0" });
    expect(row.querySelector('[aria-hidden="true"]')).toBeTruthy();
    expect(icons.mock.calls.some(([props]) => props.arrowRight && props.decorative)).toBe(true);
    leftToRight.unmount();
    rtl.mockReturnValue({ ...original, isRTL: true });
    const translated = show({ ...pair, versionLabel: "18.3.1 vers 19.2.0" });
    expect(translated.getByRole("img", { name: "18.3.1 vers 19.2.0" })).toBeTruthy();
    expect(icons.mock.calls.some(([props]) => props.arrowLeft && props.decorative)).toBe(true);
  } finally { rtl.mockRestore(); icons.mockRestore(); }
});

it("shows just the supplied version with no arrow or omits the row", () => {
  for (const props of [{ currentVersion: "^1" }, { newVersion: "^1" }]) {
    const view = show(props);
    expect(view.getByRole("img", { name: "^1" }).querySelector('[aria-hidden="true"]')).toBeNull();
    view.unmount();
  }
  expect(show().queryByRole("img")).toBeNull();
});

it("names the dependency list once and omits it for an empty manifest", () => {
  const dependencies = [{ name: "scheduler", version: "^0.27.0" }, { name: "react" }];
  for (const dependenciesLabel of [undefined, "Requires (2)"]) {
    const view = show({ dependencies, dependenciesLabel });
    const name = dependenciesLabel ?? "Dependencies";
    const list = view.getByRole("list", { name });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(view.getByText(name).getAttribute("aria-hidden")).toBe("true");
    view.unmount();
  }
  const empty = show({ dependencies: [] });
  expect(empty.queryByRole("list")).toBeNull();
  expect(empty.queryByRole("separator")).toBeNull();
});

it("renders children under one divider and skips empty content", () => {
  for (const children of [false, null, ""]) {
    const empty = show({ children });
    expect(empty.queryByRole("separator")).toBeNull();
    empty.unmount();
  }
  const view = show({ children: "Migration notes", dependencies: [{ name: "scheduler" }] });
  expect(view.getAllByRole("separator")).toHaveLength(1);
  expect(view.getByText("Migration notes")).toBeTruthy();
});

it("keeps the content static and outside the tab order across both materials", () => {
  const props = { major: true, currentVersion: "^18", newVersion: "^19", dependencies: [{ name: "scheduler" }] };
  const solid = show(props);
  const content = solid.container.textContent;
  solid.unmount();
  const glass = show(props, true);
  expect(glass.container.textContent).toBe(content);
  expect(glass.container.querySelector('a[href],button,[tabindex="0"],[aria-live]')).toBeNull();
});
