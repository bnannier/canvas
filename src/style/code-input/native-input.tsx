import { Fragment } from "react";
import { TextInput, Text } from "../primitives.js";
import type { CodeInputProps } from "./code-input-props.js";

export const CODE_INPUT_PAINTS = true;
export function CodeInput({ lines, ink, typeStyle, value: _value, style, ...props }: CodeInputProps) {
  return <TextInput multiline scrollEnabled={false} textAlignVertical="top" underlineColorAndroid="transparent"
    cursorColor={ink} {...props} style={[typeStyle, { color: ink, padding: 0 }, style]}>
    <Text style={typeStyle}>{lines.map((line, i) => <Fragment key={i}>{i > 0 ? "\n" : null}{line.map((span, j) =>
      <Text key={j} style={{ color: span.color }}>{span.text}</Text>)}</Fragment>)}</Text>
  </TextInput>;
}
