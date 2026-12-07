import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { statusOf } from "../trace/trace.shared.js";

type QueueStatus = ReturnType<typeof statusOf>;
type Section = "todo" | "completed";
const QUEUE_SECTION: Record<QueueStatus, Section> = { pending: "todo", running: "todo", error: "todo", done: "completed" };
export const QUEUE_MARKS: Record<QueueStatus, IconName> = { pending: "circle", running: "circleDot", error: "circleX", done: "circleCheck" };
const QUEUE_WORDS: Record<QueueStatus, string> = { pending: "", running: ", in progress", error: ", failed", done: "" };

export function splitQueue(statuses: readonly QueueStatus[]) {
  const sections: Record<Section, number[]> = { todo: [], completed: [] };
  statuses.forEach((status, index) => sections[QUEUE_SECTION[status]].push(index));
  return sections;
}

export function queueItemLabel(title: string, status: QueueStatus) {
  return title + QUEUE_WORDS[status];
}
