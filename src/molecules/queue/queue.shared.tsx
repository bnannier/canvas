import { useCallback, useRef, useState, type ReactElement } from "react";
import { FOCUS_RESET, ScrollView, View, type LayoutStyle } from "../../style/index.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart, type AnatomyTarget } from "../../style/anatomy.js";
import { useIsomorphicLayoutEffect } from "../../style/use-isomorphic-layout-effect.js";
import { useFocusFrame } from "../../style/focus-frame.js";
import { useScrollFocus } from "../../style/use-scroll-focus.js";
import { Trace, TraceLine } from "../trace/trace.js";
import { statusOf } from "../trace/trace.shared.js";
import { TRACE_LIST_GAP } from "../trace/trace.styles.js";
import { QUEUE_MARKS, queueItemLabel, splitQueue } from "./queue.logic.js";

/** One entry in the agent's latest list. An item with no status flag is complete. */
export interface QueueItem {
  /** Stable identity across list edits. A change of section resets the description disclosure. */
  id?: string | number;
  /** The item's one-line title. */
  title: string;
  /** Longer text the item opens onto. */
  description?: string;
  /** The item is in progress. Queue's running flag enables its busy treatment. */
  running?: boolean;
  /** The item failed and remains in To do. Name the failure in the title. */
  error?: boolean;
  /** The item has yet to start. */
  pending?: boolean;
  /** Replaces the accessible name, including its state words. */
  accessibilityLabel?: string;
}

/** The current work list, grouped by status in the agent's order within each section. */
export interface QueueProps {
  /** The latest complete list. Status precedence is error, running, pending, then completed. */
  items: readonly QueueItem[];
  /** Enable the in-progress item's running treatment while the reply streams. */
  running?: boolean;
  /** Name of the outer list. @default "To-do list" */
  label?: string;
  /** Title and list name for remaining work. @default "To do" */
  todoLabel?: string;
  /** Title and list name for finished work. @default "Completed" */
  completedLabel?: string;
  /** Start Completed open. To do always starts open. @default false */
  defaultCompletedOpen?: boolean;
  /** Maximum visible items per section. A positive whole number caps its scrollport. */
  maxItems?: number;
  /** E2E hook on the outer list. */
  testID?: string;
  /** Composition within a parent only. */
  style?: LayoutStyle;
}

function CappedList({ rows, label, limit }: { rows: ReactElement[]; label: string; limit: number }) {
  const sizes = useRef(new Map<string, number>());
  const [cap, setCap] = useState<number>();
  const frame = useFocusFrame();
  const scroll = useScrollFocus("vertical");
  // Keep keyed rows under one parent so reordering across the cap preserves focus
  // and open descriptions. Row heights also update when fonts scale or text opens.
  const updateCap = useCallback(() => {
    if (rows.length <= limit) return setCap(undefined);
    let height = (limit - 1) * TRACE_LIST_GAP;
    for (let index = 0; index < limit; index++) {
      const size = sizes.current.get(rows[index]!.key!);
      if (size === undefined) return setCap(undefined);
      height += size;
    }
    setCap(height);
  }, [rows, limit]);
  useIsomorphicLayoutEffect(() => {
    const current = new Set(rows.map(row => row.key!));
    for (const key of sizes.current.keys()) if (!current.has(key)) sizes.current.delete(key);
    updateCap();
  }, [rows, updateCap]);
  return (
    <View>
      <ScrollView {...frame.target} tabIndex={scroll.tabIndex} onLayout={scroll.onLayout}
        onContentSizeChange={scroll.onContentSizeChange} nestedScrollEnabled accessibilityLabel={label}
        aria-label={label} style={[FOCUS_RESET, { maxHeight: cap }]}>
        <Trace label={label}>
          {rows.map((row, index) => (
            <View key={row.key} onLayout={event => {
              const height = event.nativeEvent.layout.height;
              if (height !== sizes.current.get(row.key!)) {
                sizes.current.set(row.key!, height);
                if (index < limit) updateCap();
              }
            }}>{row}</View>
          ))}
        </Trace>
      </ScrollView>
      {scroll.focusable && frame.innerRing()}
    </View>
  );
}

interface SectionProps {
  label: string;
  completed?: boolean;
  defaultOpen?: boolean;
  maxItems?: number;
  rows: ReactElement[];
  sectionPart?: AnatomyTarget;
  listPart?: AnatomyTarget;
}

function QueueSection({ label, completed, defaultOpen, maxItems, rows, sectionPart, listPart }: SectionProps) {
  if (!rows.length) return null;
  return (
    <AnatomyPart part={sectionPart}>
      <TraceLine title={label} icon={completed ? "listChecks" : "list"} detail={rows.length} defaultOpen={defaultOpen}>
        <AnatomyPart part={listPart}>
          {maxItems && Number.isInteger(maxItems) && maxItems > 0
            ? <CappedList rows={rows} label={label} limit={maxItems} />
            : <Trace label={label}>{rows}</Trace>}
        </AnatomyPart>
      </TraceLine>
    </AnatomyPart>
  );
}

/** The to-do list an agent keeps while it works, in a To do section and a Completed section. */
export function Queue({ items, running, label = "To-do list", todoLabel = "To do", completedLabel = "Completed",
  defaultCompletedOpen, maxItems, testID, style }: QueueProps) {
  const sectionPart = useAnatomyPart("Section");
  const listPart = useAnatomyPart("List");
  const itemPart = useAnatomyPart("Item");
  if (!items.length) return null;
  const statuses = items.map(statusOf);
  const { todo, completed } = splitQueue(statuses);
  const first = todo[0] ?? completed[0];
  function row(index: number) {
    const item = items[index]!;
    const status = statuses[index]!;
    return (
      <AnatomyPart key={item.id ?? index} part={index === first ? itemPart : undefined}>
        <TraceLine title={item.title} icon={QUEUE_MARKS[status]} error={status === "error"}
          pending={status === "pending"} running={status === "running" && running}
          accessibilityLabel={item.accessibilityLabel ?? queueItemLabel(item.title, status)}>
          {item.description}
        </TraceLine>
      </AnatomyPart>
    );
  }
  return (
    <AnatomyScope>
      <Trace label={label} testID={testID} style={style}>
        <QueueSection label={todoLabel} rows={todo.map(row)} maxItems={maxItems} defaultOpen
          sectionPart={sectionPart} listPart={listPart} />
        <QueueSection label={completedLabel} completed rows={completed.map(row)} maxItems={maxItems}
          defaultOpen={defaultCompletedOpen} sectionPart={todo.length ? undefined : sectionPart}
          listPart={todo.length ? undefined : listPart} />
      </Trace>
    </AnatomyScope>
  );
}
