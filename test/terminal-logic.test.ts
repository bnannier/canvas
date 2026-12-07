import { expect, test } from "bun:test";
import { oneLine, terminalStatus, terminalTitle } from "../src/molecules/terminal/terminal.logic.ts";

test("exit codes and explicit failure take precedence over running and pending", () => {
  for (const exitCode of [null, undefined, 0, 1, -1]) {
    for (const error of [true, false]) {
      for (const running of [true, false]) {
        for (const pending of [true, false]) {
          const status = terminalStatus({ exitCode, error, running, pending });
          expect(status).toBe(error || exitCode === 1 || exitCode === -1 ? "error" : running ? "running" : pending ? "pending" : "done");
        }
      }
    }
  }
});

test("each status reads as a command outcome and preserves meaningful spaces", () => {
  expect(terminalTitle("lint", -1, "error")).toBe("lint exited with code -1");
  expect(terminalTitle("lint", null, "error")).toBe("Failed to run lint");
  expect(terminalTitle("lint", null, "running")).toBe("Running lint");
  expect(terminalTitle("lint", null, "pending")).toBe("Waiting to run lint");
  expect(terminalTitle("lint", 0, "done")).toBe("Ran lint");
  expect(oneLine("echo  hello \r\n\tworld\n\n  again")).toBe("echo  hello world again");
});
