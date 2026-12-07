import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import { traceLineLabel } from "../trace/trace.logic.js";
import type { statusOf } from "../trace/trace.shared.js";

type PlanStatus = ReturnType<typeof statusOf>;

export const PLAN_MARKS: Record<PlanStatus, IconName> = {
  done: "circleCheck", running: "circleDot", pending: "circle", error: "circleX",
};
const PLAN_WORDS: Record<PlanStatus, string> = {
  done: "done", running: "in progress", pending: "not started", error: "failed",
};

export function planCount(statuses: readonly PlanStatus[]) {
  return { done: statuses.filter(status => status === "done").length, total: statuses.length };
}
export function planProgress(done: number, total: number): string {
  return `${done} of ${total} done`;
}
export function planStepLabel(title: string, detail: string | number | undefined, status: PlanStatus): string {
  return `${traceLineLabel(title, detail)}, ${PLAN_WORDS[status]}`;
}
