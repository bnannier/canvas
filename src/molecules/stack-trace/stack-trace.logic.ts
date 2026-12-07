import { isolate } from "../../style/isolate.js";
import type { StackFrame } from "./stack-trace.shared.js";

export function isFrameworkFrame({ framework, file }: StackFrame): boolean {
  return framework ?? (!file || file.includes("node_modules/") || file.startsWith("node:"));
}

export function frameLocation({ file, line, column }: StackFrame): string {
  return [file, line, column].filter(part => part != null && part !== "").join(":");
}

export function frameTitle(frame: StackFrame): string {
  const location = frameLocation(frame);
  const title = frame.name && location ? `${frame.name} (${location})` : frame.name || location || frame.text;
  return isolate(title);
}

export function frameLabel(frame: StackFrame): string {
  const location = [frame.name, frame.file, frame.line != null ? `line ${frame.line}` : undefined]
    .filter(Boolean).join(", ");
  const browser = frame.href && frame.external ? ", opens in the browser" : "";
  return frame.accessibilityLabel ?? (location || frame.text) + browser;
}

export function stackTitle(message: string, title?: string): string {
  return title ?? `Failed: ${message.trim().split(/\r?\n/, 1)[0]?.trim() ?? ""}`;
}

export function frameworkWords(count: number): string {
  return `${count} framework ${count === 1 ? "frame" : "frames"}`;
}

export function stackCopy(message: string, frames: readonly StackFrame[]): string {
  return [message, ...frames.map(frame => frame.text)].join("\n");
}
