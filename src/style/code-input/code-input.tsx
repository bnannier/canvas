import { TextInput, StyleSheet } from "../primitives.js";
import { FOCUS_RESET } from "../focus-reset.js";
import type { CodeInputProps } from "./code-input-props.js";

export const CODE_INPUT_PAINTS = false;
export function CodeInput({ lines: _lines, ink, typeStyle, style, ...props }: CodeInputProps) {
  const inkStyle = { caretColor: ink, color: "transparent", backgroundColor: "transparent" };
  return <TextInput multiline {...props} style={[StyleSheet.absoluteFill, FOCUS_RESET, typeStyle, inkStyle, { padding: 0, overflow: "hidden" }, style]} />;
}
