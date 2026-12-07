import { expect, it } from "bun:test";
import { PLAN_MARKS, planCount, planProgress, planStepLabel } from "../src/molecules/plan/plan.logic.ts";

it("counts only finished steps and formats progress", () => {
  expect(planCount([])).toEqual({ done: 0, total: 0 });
  expect(planCount(["done", "running", "pending", "error"])).toEqual({ done: 1, total: 4 });
  expect(planProgress(1, 4)).toBe("1 of 4 done");
});

it("pairs each state with a distinct marker and localized-name fallback", () => {
  expect(PLAN_MARKS).toEqual({ done: "circleCheck", running: "circleDot", pending: "circle", error: "circleX" });
  expect(planStepLabel("Retry", 0, "running")).toBe("Retry, 0, in progress");
  expect(planStepLabel("Build", "", "done")).toBe("Build, done");
  expect(planStepLabel("Test", undefined, "pending")).toBe("Test, not started");
  expect(planStepLabel("Failed build", "2s", "error")).toBe("Failed build, 2s, failed");
});
