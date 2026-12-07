import { Children, isValidElement, Fragment, type ReactNode } from "react";
import { isolate } from "../../style/isolate.js";

export function hasContent(children: ReactNode): boolean {
  return Children.toArray(children).some(child => {
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) return hasContent(child.props.children);
    return child !== "";
  });
}
export function traceLineKind({ children, href, onPress }: { children?: ReactNode; href?: string; onPress?: unknown }): "expandable" | "link" | "press" | "static" {
  if (hasContent(children)) return "expandable";
  if (href) return "link";
  if (onPress) return "press";
  return "static";
}
export function traceLineLabel(title: string, detail?: string | number, external?: boolean): string {
  return [title, detail != null && detail !== "" ? String(detail) : undefined, external ? "opens in the browser" : undefined].filter(v => v != null).join(", ");
}
/** Only letterless numeric stats need isolation; ordinary labels follow the paragraph. */
export function isNumericStat(detail: string): boolean {
  return /\p{N}/u.test(detail) && !/\p{L}/u.test(detail);
}
export function isolateStat(detail: string | number): string {
  const text = String(detail);
  return isNumericStat(text) ? isolate(text) : text;
}
