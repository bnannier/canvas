type TerminalStatus = "error" | "running" | "pending" | "done";

interface StatusProps {
  error?: boolean;
  exitCode?: number | null;
  running?: boolean;
  pending?: boolean;
}

function failedCode(code: number | null | undefined) {
  return code != null && code !== 0;
}

export function terminalStatus(props: StatusProps): TerminalStatus {
  if (props.error || failedCode(props.exitCode)) return "error";
  if (props.running) return "running";
  if (props.pending) return "pending";
  return "done";
}

export function oneLine(command: string) {
  return command.replace(/\s+/g, space => /[\r\n]/.test(space) ? " " : space);
}

export function terminalTitle(command: string, exitCode: number | null | undefined, status: TerminalStatus) {
  const name = oneLine(command);
  switch (status) {
    case "error": return failedCode(exitCode) ? `${name} exited with code ${exitCode}` : `Failed to run ${name}`;
    case "running": return `Running ${name}`;
    case "pending": return `Waiting to run ${name}`;
    case "done": return `Ran ${name}`;
  }
}
