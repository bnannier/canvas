import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { isValidElement } from "react";
import { createMessageBranch } from "../src/molecules/message-branch/message-branch.shared.tsx";
import { webSkin } from "../src/molecules/message-branch/message-branch.styles.ts";
import { AccessibilityInfo, I18nManager, Platform } from "react-native";
import { Button } from "../src/atoms/button/button.tsx";
import { Button as ButtonIOS } from "../src/atoms/button/button.ios.tsx";
import { Button as ButtonAndroid } from "../src/atoms/button/button.android.tsx";
import { Icon } from "../src/atoms/icon/icon.tsx";
import { Collapsible } from "../src/molecules/collapsible/collapsible.tsx";
import { MessageBranch, type MessageBranchProps } from "../src/molecules/message-branch/message-branch.tsx";
import { MessageBranch as IOS } from "../src/molecules/message-branch/message-branch.ios.tsx";
import { MessageBranch as Android } from "../src/molecules/message-branch/message-branch.android.tsx";
import { MessageSideProvider } from "../src/style/message-side.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const versions = ["First", "Second", "Third"];
const branch = (props: MessageBranchProps = {}) => <ThemeProvider light solid>
  <MessageBranch testID="branch" children={versions} {...props} />
</ThemeProvider>;
const arrow = (which: "Previous" | "Next") => screen.getByRole("button", { name: which + " version" });

it("shows no selector for zero or one version", () => {
  const ui = render(branch({ children: null }));
  expect(ui.getByTestId("branch").children).toHaveLength(0);
  ui.rerender(branch({ children: "First" }));
  expect(ui.getByText("First")).toBeTruthy();
  expect(ui.queryByRole("group")).toBeNull();
  expect(ui.queryByRole("button")).toBeNull();
});

it("previous and next move one version, stop at the ends unless loop, and report the index", () => {
  const onValueChange = mock(() => {});
  const ui = render(branch({ defaultValue: 1, onValueChange }));
  expect(ui.getByRole("group", { name: "Versions" }).textContent).toBe("2 of 3");
  const next = arrow("Next");
  act(() => next.focus());
  fireEvent.click(next);
  expect(document.activeElement).toBe(arrow("Previous"));
  expect(next.getAttribute("aria-disabled")).toBe("true");
  expect(ui.getByText("3 of 3").closest('[aria-live="polite"]')).toBeTruthy();
  fireEvent.click(next);
  fireEvent.click(arrow("Previous"));
  ui.rerender(branch({ loop: true, onValueChange }));
  fireEvent.click(next);
  fireEvent.click(next);
  expect(onValueChange.mock.calls).toEqual([[2], [1], [2], [0]]);
  expect(ui.getByText("1 of 3")).toBeTruthy();
});

it("shows the controlled value, clamps silently and moves focus out of a hidden version", () => {
  const onValueChange = mock(() => {});
  const children = [<Button key="a">Copy</Button>, "Next text"];
  const ui = render(branch({ value: 0, onValueChange, children }));
  fireEvent.click(arrow("Next"));
  expect(ui.getByText("1 of 2")).toBeTruthy();
  act(() => ui.getByRole("button", { name: "Copy" }).focus());
  ui.rerender(branch({ value: 8, onValueChange, children }));
  expect(document.activeElement).toBe(arrow("Previous"));
  expect(ui.getByText("Copy").closest('[aria-hidden="true"]')).toBeTruthy();
  expect(ui.queryByRole("button", { name: "Copy" })).toBeNull();
  expect(onValueChange.mock.calls).toEqual([[1]]);
});

it("clamps a removed uncontrolled version silently and stays there when another is appended", () => {
  const onValueChange = mock(() => {});
  const ui = render(branch({ defaultValue: 2, onValueChange }));
  ui.rerender(branch({ children: ["First", "Second"], onValueChange }));
  expect(ui.getByText("2 of 2")).toBeTruthy();
  ui.rerender(branch({ children: ["First", "Second", "Fourth"], onValueChange }));
  expect(ui.getByText("2 of 3")).toBeTruthy();
  expect(onValueChange).not.toHaveBeenCalled();
});

it("preserves the current uncontrolled version on append and the local state of visited versions", () => {
  const children = [<Collapsible key="details" title="Details">Saved detail</Collapsible>, "Second", "Third"];
  const ui = render(branch({ children }));
  expect(ui.queryByText("Third")).toBeNull();
  fireEvent.click(ui.getByRole("button", { name: "Details" }));
  fireEvent.click(arrow("Next"));
  ui.rerender(branch({ children: [...children, "Fourth"] }));
  expect(ui.getByText("2 of 4")).toBeTruthy();
  expect(ui.queryByText("Fourth")).toBeNull();
  fireEvent.click(arrow("Previous"));
  expect(ui.getByRole("button", { name: "Details" }).getAttribute("aria-expanded")).toBe("true");
});

it("names translated controls, disables both arrows and aligns with the enclosing row", () => {
  const props = { disabled: true, end: true, previousLabel: "Anterior", nextLabel: "Siguiente", selectorLabel: "Versiones",
    formatCount: (n: number, count: number) => n + " de " + count };
  const ui = render(branch(props));
  const group = () => ui.getByRole("group", { name: "Versiones" });
  expect(getComputedStyle(group()).alignSelf).toBe("flex-end");
  expect(group().textContent).toBe("1 de 3");
  for (const name of ["Anterior", "Siguiente"]) expect(ui.getByRole("button", { name }).getAttribute("aria-disabled")).toBe("true");
  ui.rerender(<MessageSideProvider end={false}>{branch(props)}</MessageSideProvider>);
  expect(getComputedStyle(group()).alignSelf).toBe("flex-start");
  ui.rerender(<MessageSideProvider end>{branch({ ...props, end: false })}</MessageSideProvider>);
  expect(getComputedStyle(group()).alignSelf).toBe("flex-end");
});

it("inherits its surface and draws Previous toward reading start under RTL", () => {
  const rtl = spyOn(I18nManager, "getConstants").mockReturnValue({ ...I18nManager.getConstants(), isRTL: true });
  try {
    const directions: Record<string, boolean> = {};
    const Capture = createMessageBranch(webSkin, { Button: ((props: React.ComponentProps<typeof Button>) => {
      if (props.accessibilityLabel && isValidElement<{chevronRight?: boolean}>(props.iconLeft)) {
        directions[props.accessibilityLabel] = !!props.iconLeft.props.chevronRight;
      }
      return <Button {...props} />;
    }) as typeof Button });
    const ui = render(<ThemeProvider light solid><Capture>{versions}</Capture></ThemeProvider>);
    expect(directions).toEqual({ "Previous version": true, "Next version": false });
    ui.rerender(<ThemeProvider light solid><MessageBranch testID="branch">{versions}</MessageBranch></ThemeProvider>);
    const solid = ui.getByTestId("branch").innerHTML;
    ui.rerender(<ThemeProvider light glass><MessageBranch testID="branch">{versions}</MessageBranch></ThemeProvider>);
    expect(ui.getByTestId("branch").innerHTML).toBe(solid);
  } finally { rtl.mockRestore(); }
});

for (const [os, Entry, PlatformButton] of [["ios", IOS, ButtonIOS], ["android", Android, ButtonAndroid]] as const) {
  it("uses the platform Button and announces changed counts appropriately on " + os, () => {
    const original = Platform.OS;
    const announce = spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
    try {
      Object.defineProperty(Platform, "OS", { configurable: true, value: os });
      const ui = render(<ThemeProvider light solid><Entry>{versions}</Entry>
        <PlatformButton ghost tinyIcon accessibilityLabel="Reference" iconLeft={<Icon chevronRight subtle decorative size={12} />} />
      </ThemeProvider>);
      expect(arrow("Next").getAttribute("style")).toBe(ui.getByRole("button", { name: "Reference" }).getAttribute("style"));
      expect(announce).not.toHaveBeenCalled();
      fireEvent.click(arrow("Next"));
      expect(announce.mock.calls).toEqual(os === "ios" ? [["2 of 3"]] : []);
    } finally {
      Object.defineProperty(Platform, "OS", { configurable: true, value: original });
      announce.mockRestore();
    }
  });
}
