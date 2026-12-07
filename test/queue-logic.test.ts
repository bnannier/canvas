import { expect, it } from "bun:test";
import { queueItemLabel, splitQueue } from "../src/molecules/queue/queue.logic.ts";

it("keeps source order within each status section and names unfinished work", () => {
  expect(splitQueue(["running", "done", "error", "done", "pending"])).toEqual({ todo: [0, 2, 4], completed: [1, 3] });
  expect((["running", "done", "error", "pending"] as const).map(status => queueItemLabel("Review", status)))
    .toEqual(["Review, in progress", "Review", "Review, failed", "Review"]);
});
