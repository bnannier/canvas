export { markdownBlocks as chatBlocks, markdownRuns as chatRuns, type MarkdownBlock as ChatBlock, type MarkdownRun as ChatRun } from "./markdown.logic.js";
export function chatHasBody(message: { body?: unknown }) {
  return message.body != null && message.body !== false;
}

/** Only the new suffix of an existing conversation enters. Prepending and replacing history settle immediately. */
export function chatEnteringRows<T>(previous: readonly T[] | null, next: readonly T[]): Set<T> {
  if (!previous) return new Set();
  if (!previous.length) return new Set(next);
  const known = new Set(previous);
  let last = next.length - 1;
  while (last >= 0 && !known.has(next[last]!)) last--;
  return new Set(last < 0 ? [] : next.slice(last + 1));
}

/** Fold consecutive activity once, retaining the original index for anatomy and turn gaps.
 * Rebuild on every render so app-owned streaming updates are always reflected. */
export function chatThreadRows<T extends { activity?: boolean }>(messages: readonly T[], terminal?: boolean): { message: T; index: number; items?: T[] }[] {
  const rows: { message: T; index: number; items?: T[] }[] = [];
  for (let index = 0; index < messages.length;) {
    const start = index;
    const message = messages[index++]!;
    if (!terminal && message.activity) {
      const items = [message];
      while (index < messages.length && messages[index]!.activity) items.push(messages[index++]!);
      rows.push({ message, index: start, items: items.length > 1 ? items : undefined });
    } else {
      rows.push({ message, index: start });
    }
  }
  return rows;
}

/** Keyboard modifiers exist on hardware-keyboard events. Native soft-keyboard Enter
 * events omit them, so they keep the multiline field's normal newline behavior. */
export function chatSubmitsOnEnter(event: {
  nativeEvent?: { key?: string; shiftKey?: boolean; altKey?: boolean; ctrlKey?: boolean; metaKey?: boolean; isComposing?: boolean; keyCode?: number; repeat?: boolean };
  defaultPrevented?: boolean;
}): boolean {
  const key = event.nativeEvent;
  return !!key && key.key === "Enter" && key.shiftKey === false
    && !key.altKey && !key.ctrlKey && !key.metaKey && !key.isComposing
    && key.keyCode !== 229 && !key.repeat && !event.defaultPrevented;
}

/** Resolve the primary action independently of the availability of the next draft. */
export function chatComposerControl(state: {
  disabled?: boolean; sendDisabled?: boolean; pending?: boolean; streaming?: boolean;
  stoppable: boolean; filesPending?: boolean; hasDraft: boolean;
}): { stops: boolean; canSend: boolean } {
  const busy = !!(state.pending || state.streaming);
  return {
    stops: !state.disabled && busy && state.stoppable,
    canSend: !state.disabled && !state.sendDisabled && !busy && !state.filesPending && state.hasDraft,
  };
}
