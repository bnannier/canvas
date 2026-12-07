import type { ReactElement, ReactNode } from "react";
import type { LayoutStyle } from "../../style/sizing.js";

import type { DropdownProps } from "../../atoms/dropdown/dropdown.js";
import { useControllableState } from "../../style/use-controllable-state.js";
import { COPY_WORDS, useCopy } from "../../style/clipboard.js";
import { itemsOf, OPEN_IN_CHAT_APPS } from "./open-in-chat.logic.js";

/** One app the prompt can be opened in. */
export interface OpenInChatItem {
  /** The app's name, as the row writes it: "Open in <name>". */
  name: string;
  /** The address a new chat starts at, such as "https://claude.ai/new". */
  url: string;
  /** The query parameter that carries the prompt, such as "q" or "prompt". */
  param: string;
  /** Replaces the row's text ("Claude" in place of "Open in Claude"). */
  label?: string;
  /** A small app-owned logo before the text: hidden from assistive technology, never tinted. */
  mark?: ReactNode;
  /** The heading of this app's group ("Chat", "Code"); a heading is drawn where it changes. */
  group?: string;
  /** The row cannot be picked. */
  disabled?: boolean;
}

export interface OpenInChatProps {
  /** The text each app opens with: a question, a prompt, or a page's address with a request. */
  prompt: string;
  /**
   * The apps, top to bottom. Defaults to ChatGPT, Claude, T3 Chat, Scira, v0 and Cursor with
   * their current addresses (documented on the page).
   */
  items?: readonly OpenInChatItem[];
  /** The trigger's text. Defaults to "Open in chat". */
  children?: string;
  /** Overrides the trigger's accessible name. It must contain the trigger's text; one that does not is ignored and the trigger is named by its text (Dropdown's `triggerLabel` rule). */
  accessibilityLabel?: string;
  /** Called with the app and the address it opens, before it opens. It cannot stop the open. */
  onSelect?: (item: OpenInChatItem, url: string) => void;

  // Copy row
  /** Add a last row that copies the prompt and keeps the menu open. */
  copy?: boolean;
  /** The copy row's text. Defaults to "Copy prompt". */
  copyLabel?: string;
  /** Called with the prompt when the copy row is pressed, before the kit writes it to the clipboard. */
  onCopy?: (text: string) => void;

  // Menu
  /** Controlled open state. Omit for uncontrolled use. */
  open?: boolean;
  /** The initial open state for uncontrolled use. */
  defaultOpen?: boolean;
  /** Called with the next open state on every open and close. */
  onOpenChange?: (open: boolean) => void;
  /** Align the menu's trailing edge with the trigger's. */
  end?: boolean;
  /** The trigger is inert and the menu never opens. */
  disabled?: boolean;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only: never a restyle and never a width. */
  style?: LayoutStyle;
}

export function createOpenInChat(Dropdown: (props: DropdownProps) => ReactElement) {
  return function OpenInChat(props: OpenInChatProps) {
    const { prompt, items = OPEN_IN_CHAT_APPS, children = "Open in chat", onCopy } = props;
    const [open, setOpen] = useControllableState(props.open, props.defaultOpen ?? false, props.onOpenChange);
    const { state, copy } = useCopy("OpenInChat");
    const rows = itemsOf(items, prompt);
    if (props.copy && prompt.trim()) {
      rows.push({
        value: "copy-prompt",
        label: state === "idle" ? props.copyLabel ?? "Copy prompt" : COPY_WORDS[state],
        icon: state === "copied" ? "check" : "copy",
        keepOpen: true,
        separatorBefore: items.length > 0,
      });
    }
    return (
      <Dropdown
        trigger={children}
        triggerLabel={props.accessibilityLabel}
        accessibilityLabel={children}
        items={rows}
        open={open}
        onOpenChange={props.open === undefined ? setOpen : props.onOpenChange}
        onSelect={(row, index) => {
          if (row.href != null) {
            props.onSelect?.(items[index], row.href);
          } else {
            onCopy?.(prompt);
            copy(prompt, onCopy != null);
          }
        }}
        alignEnd={props.end}
        disabled={props.disabled}
        testID={props.testID}
        style={props.style}
      />
    );
  };
}
