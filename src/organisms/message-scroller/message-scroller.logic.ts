import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { atTail } from "../../style/tail-follow.js";
import { devWarn } from "../../style/dev-warn.js";
import type { MessageScrollerItemProps, MessageScrollerScrollOptions } from "./message-scroller.shared.js";

export const EDGE_THRESHOLD = 8;
export const PEEK = 64;
export const VISIBLE_SAMPLE_MS = 100;
export const AUTO_SCROLL_TIMEOUT_MS = 1000;
export interface Row { id: string; anchor?: boolean; announcement?: string }
export function edgesOf(offset: number, viewport: number, content: number, following: boolean) {
  const ready = viewport > 0 && content > 0;
  return { start: ready && offset > EDGE_THRESHOLD, end: ready && !following && !atTail(offset, viewport, content, EDGE_THRESHOLD) };
}
export const anchorTarget = (y: number) => Math.max(0, y - PEEK);
export const spacerFor = (target: number, viewport: number, end: number, padding: number) =>
  Math.max(0, target + viewport - end - padding);
export function alignmentOf(options: MessageScrollerScrollOptions) {
  if (options.center) return "center";
  if (options.end) return "end";
  if (options.nearest) return "nearest";
  return "start";
}
export function alignedOffset(y: number, height: number, offset: number, viewport: number, padding: number, options: MessageScrollerScrollOptions) {
  const start = y - padding;
  const end = y + height - viewport + padding;
  switch (alignmentOf(options)) {
    case "center": return y + height / 2 - viewport / 2;
    case "end": return end;
    case "nearest":
      if (start >= offset && end <= offset) return offset;
      return Math.abs(start - offset) <= Math.abs(end - offset) ? start : end;
    default: return start;
  }
}
export function orderOf(children: ReactNode, item: unknown) {
  const order: Row[] = [];
  const ids = new Set<string>();
  function visit(nodes: ReactNode) {
    Children.forEach(nodes, node => {
      if (!isValidElement<MessageScrollerItemProps>(node)) return;
      if (node.type === Fragment) visit(node.props.children);
      if (node.type !== item) return;
      const { id, anchor, announcement } = node.props;
      devWarn(ids.has(id), "[canvas] <MessageScroller />: each direct item needs a unique id.");
      ids.add(id);
      order.push({ id, anchor, announcement });
    });
  }
  visit(children);
  return order;
}
export function diffOrder(previous: readonly Row[], next: readonly Row[]) {
  const previousIds = new Set(previous.map(row => row.id));
  const first = next.findIndex(row => previousIds.has(row.id));
  let last = next.length - 1;
  while (last >= 0 && !previousIds.has(next[last]!.id)) last--;
  const appended = first < 0 ? [] : next.slice(last + 1);
  return { replaced: first < 0, prepended: Math.max(first, 0), appended, anchor: appended.filter(row => row.anchor).pop()?.id };
}
