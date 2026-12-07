export type RunTab = "code" | "output" | "files";
export const STATUS_WORDS = { error: "Error", running: "Running", pending: "Pending", done: "Completed" } as const;

export function statusTone(status: "error" | "running" | "pending" | null) {
  if (status === "running") return "info";
  if (status === "pending") return "neutral";
  return status ?? "success";
}

export function presentTabs({ code, output, files, running }: {
  code?: string; output?: string; files?: readonly string[]; running?: boolean;
}) {
  const tabs: RunTab[] = [];
  if (code) tabs.push("code");
  if (output || (running && output === "")) tabs.push("output");
  if (files?.length) tabs.push("files");
  return tabs;
}

export function resolveTab(value: RunTab | undefined, present: readonly RunTab[]) {
  return value && present.includes(value) ? value : present[0];
}
