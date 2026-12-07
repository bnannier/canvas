import type { TextInputProps, TextStyle } from "../primitives.js";

export interface CodeInputProps extends TextInputProps {
  lines: readonly (readonly { text: string; color: string }[])[];
  ink: string;
  typeStyle: TextStyle;
}
