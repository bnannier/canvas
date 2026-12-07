import { Text } from "./primitives.js";
import { useTheme } from "./theme.js";
import type { ColorTokens } from "./tokens.js";

/** Body metrics in the Trace and Reasoning references, with the shared secondary ink. */
export function traceContentTextStyle(tokens: ColorTokens, reasoning = false) {
  return {
    fontSize: reasoning ? 14 : 16,
    lineHeight: reasoning ? 22.75 : 26,
    fontWeight: "400" as const,
    color: tokens["muted-foreground"],
  };
}

/** Inline reasoning prose inside a Trace disclosure. */
export function ReasoningText({ children }: { children: string }) {
  const { tokens } = useTheme();
  return <Text style={traceContentTextStyle(tokens, true)}>{children}</Text>;
}
