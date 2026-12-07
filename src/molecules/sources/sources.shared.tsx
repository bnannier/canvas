import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { LayoutStyle } from "../../style/index.js";

import { devWarn } from "../../style/dev-warn.js";
import { Trace, TraceLine } from "../trace/trace.js";
import { sourceKey, sourceTitle, sourcesTitle } from "./sources.logic.js";

/** One page the reply drew on. */
export interface SourcesItem {
  /** The page's address. Pressing the line opens it in the system browser. */
  href: string;
  /** The page's title, on one line. Without one the line shows the address's host. */
  title?: string;
  /** A leading mark the app owns (a favicon). The kit fetches none. */
  mark?: ReactNode;
  /** A stable key (the AI SDK's `sourceId`). Defaults to the address and position. */
  id?: string | number;
}

/** The counted line under a reply that opens onto the pages it drew on. FILL. */
export interface SourcesProps {
  /** The pages, de-duplicated by the app. An empty list renders nothing. */
  items: readonly SourcesItem[];
  /** Replaces the composed title ("Used 1 source", "Used 3 sources"). */
  title?: string;
  /** Names the list of links for assistive technology. @default "Sources" */
  label?: string;

  /** Controlled open state of the list. */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called with the reader's choice when they open or fold the list. */
  onOpenChange?: (open: boolean) => void;
  /** The line ignores input and is skipped by Tab; the list stays as it is. */
  disabled?: boolean;

  /** Called with the source's index and the press before its page opens. */
  onPressItem?: (index: number, event: GestureResponderEvent) => void;

  /** Replaces the counted line's accessible name. */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the counted line's root. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

/** A disclosure listing the pages cited by a reply. */
export function Sources({ items, title, label = "Sources", onPressItem, disabled, ...line }: SourcesProps) {
  if (items.length === 0) return null;
  return (
    <TraceLine {...line} icon="globe" title={title ?? sourcesTitle(items.length)} disabled={disabled}>
      <Trace label={label}>
        {items.map((item, index) => {
          const href = item.href.trim();
          devWarn(!href, "[canvas] Sources: an item with an empty href is shown as text.");
          return (
            <TraceLine key={sourceKey(item, index)} title={sourceTitle(item)} mark={item.mark}
              href={href || undefined} external={!!href}
              onPress={href && onPressItem ? event => onPressItem(index, event) : undefined} />
          );
        })}
      </Trace>
    </TraceLine>
  );
}
