import { afterEach, expect, it } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { Button } from "../src/atoms/button/button.tsx";
import { Plan, type PlanProps } from "../src/molecules/plan/plan.tsx";
import { ThemeProvider } from "../src/style/theme.tsx";

afterEach(cleanup);
const title = "Fix the failing build";
const steps = [
  { title: "Reproduce" }, { title: "Fix", running: true, pending: true },
  { title: "Test", pending: true }, { title: "Failed build", error: true, running: true },
];
const plan = (props: Partial<PlanProps> = {}) => (
  <ThemeProvider light solid><Plan title={title} steps={steps} {...props} /></ThemeProvider>
);

it("a plan counts its done steps and names each step's state", () => {
  const { getByRole, getAllByRole, queryByRole, rerender } = render(plan());
  expect(getByRole("button", { name: title + ", 1 of 4 done" }).getAttribute("aria-expanded")).toBe("true");
  expect(getAllByRole("listitem")).toHaveLength(4);
  for (const name of ["Reproduce, done", "Fix, in progress", "Test, not started", "Failed build, failed"]) {
    expect(getByRole("group", { name }).hasAttribute("tabindex")).toBe(false);
  }
  rerender(plan({ detail: "Prêt", steps: [{ title: "Vérifier", accessibilityLabel: "En attente", pending: true }] }));
  expect(getByRole("button", { name: title + ", Prêt" })).toBeTruthy();
  expect(getByRole("group", { name: "En attente" })).toBeTruthy();
  rerender(plan({ steps: [] }));
  expect(queryByRole("button")).toBeNull();
  expect(getByRole("group", { name: title })).toBeTruthy();
});

it("a plan stays open while a step is left, folds when every step is done, and keeps the reader's choice", () => {
  const changes: boolean[] = [];
  const done = [{ title: "Test" }];
  const watch = (open: boolean) => changes.push(open);
  const { getByRole, rerender } = render(plan({ onOpenChange: watch }));
  const expanded = () => getByRole("button").getAttribute("aria-expanded");
  expect(expanded()).toBe("true");
  rerender(plan({ steps: done, onOpenChange: watch }));
  expect(expanded()).toBe("false");
  rerender(plan({ steps: [{ title: "Failed test", error: true }], onOpenChange: watch }));
  expect(expanded()).toBe("true");
  expect(changes).toEqual([]);
  fireEvent.click(getByRole("button"));
  fireEvent.click(getByRole("button"));
  rerender(plan({ steps: done, onOpenChange: watch }));
  expect(expanded()).toBe("true");
  expect(changes).toEqual([false, true]);
});

it("respects initial and controlled choices and disables only reader toggles", () => {
  const { getByRole, rerender } = render(plan({ defaultOpen: true, steps: [{ title: "Done" }] }));
  expect(getByRole("button").getAttribute("aria-expanded")).toBe("true");
  rerender(plan({ disabled: true }));
  const row = getByRole("button");
  expect(row.getAttribute("aria-disabled")).toBe("true");
  expect(row.tabIndex).toBeLessThan(0);
  fireEvent.click(row);
  expect(row.getAttribute("aria-expanded")).toBe("true");
  cleanup();
  const controlled = render(plan({ open: false }));
  fireEvent.click(controlled.getByRole("button"));
  expect(controlled.getByRole("button").getAttribute("aria-expanded")).toBe("false");
});

it("gates the current step's busy treatment on the plan status", () => {
  const { container, getByRole, rerender } = render(plan({ running: true }));
  expect(container.querySelectorAll('[aria-busy="true"]')).toHaveLength(2);
  expect(getByRole("group", { name: "Fix, in progress" }).getAttribute("aria-busy")).toBe("true");
  rerender(plan());
  expect(container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
  expect(getByRole("group", { name: "Fix, in progress" })).toBeTruthy();
  rerender(plan({ running: true, error: true }));
  expect(container.querySelectorAll('[aria-busy="true"]')).toHaveLength(0);
});

it("puts rationale text and actionable children below the list in an open panel", () => {
  const children = ["Review these steps.", <Button key="approve">Approve</Button>];
  const { getByRole, getByText, queryByRole } = render(plan({ children }));
  expect(getByRole("list").compareDocumentPosition(getByText("Review these steps.")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(getByRole("button", { name: "Approve" }).tabIndex).toBe(0);
  fireEvent.click(getByRole("button", { name: title + ", 1 of 4 done" }));
  expect(queryByRole("button", { name: "Approve" })).toBeNull();
});

it("renders identical unbacked content in both material modes", () => {
  const example = <Plan title={title} steps={steps}>Rationale</Plan>;
  const { container, rerender } = render(<ThemeProvider light solid>{example}</ThemeProvider>);
  const solid = container.innerHTML;
  rerender(<ThemeProvider light glass>{example}</ThemeProvider>);
  expect(container.innerHTML).toBe(solid);
});
