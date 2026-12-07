import { createContext, forwardRef, useCallback, useContext, useImperativeHandle, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { View, type ViewProps } from "react-native";
import { Button as WebButton } from "../../atoms/button/button.js";
import { Icon } from "../../atoms/icon/icon.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart, withPartRef } from "../../style/anatomy.js";
import { focusInto } from "../../style/accessibility-focus.js";
import { useFocusFrame } from "../../style/focus-frame.js";
import { FOCUS_RESET } from "../../style/focus-reset.js";
import { listProps, LIST_ITEM } from "../../style/list-semantics.js";
import { useReducedMotion } from "../../style/motion.js";
import { ScrollView } from "../../style/scroll-view.js";
import { useFillStyle, type LayoutStyle } from "../../style/sizing.js";
import { useComposedRefs } from "../../style/use-composed-refs.js";
import { useHydrated } from "../../style/use-hydrated.js";
import { useIsomorphicLayoutEffect } from "../../style/use-isomorphic-layout-effect.js";
import { useScrollFocus } from "../../style/use-scroll-focus.js";
import { MessageScrollerEngine } from "./message-scroller-engine.js";
import { orderOf } from "./message-scroller.logic.js";
import type { Skin } from "./message-scroller.styles.js";


/**
 * How a scroll command moves. Alignment is read by `scrollToMessage` only and is one axis:
 * `center`, then `end`, then `nearest`; none rests the row's start at the start of the view.
 */
export interface MessageScrollerScrollOptions {
  /** Glide to the target instead of jumping. Reduce Motion always jumps. */
  animated?: boolean;
  /** Rest the row in the middle of the view. */
  center?: boolean;
  /** Rest the row's end at the end of the view. */
  end?: boolean;
  /** Move only as far as it takes to bring the row into view; no move when it already is. */
  nearest?: boolean;
}

/** Which edges have rows beyond them. */
export interface MessageScrollerScrollable {
  /** There are rows above the view. */
  start: boolean;
  /** There are rows below the view. False while `follows` is keeping the end in view. */
  end: boolean;
}

/** What the reader is looking at. */
export interface MessageScrollerVisibility {
  /** The last `anchor` row at or above the reading line, or null. */
  anchorId: string | null;
  /** The ids of the rows in view, in transcript order. */
  ids: readonly string[];
}

/** The commands a `ref` on MessageScroller exposes. */
export interface MessageScrollerHandle {
  /**
   * Scroll to the newest row and, with `follows`, resume following. While an appended anchor's
   * spacer is open the end is the anchored position, so the view returns to the anchor. False
   * when there are no rows.
   */
  scrollToEnd(options?: MessageScrollerScrollOptions): boolean;
  /** Scroll to the oldest loaded row. False when there are no rows. */
  scrollToStart(options?: MessageScrollerScrollOptions): boolean;
  /**
   * Scroll to the row with this id. False when rows are mounted and none has it. Called before
   * any row has mounted, it is remembered and replaces the opening position.
   */
  scrollToMessage(id: string, options?: MessageScrollerScrollOptions): boolean;
}

export interface MessageScrollerProps {
  /**
   * The rows: `MessageScrollerItem` elements in transcript order, passed directly or through
   * arrays and fragments. Any other node (an empty state, a typing line) renders in place.
   */
  children?: ReactNode;
  /** The transcript's accessible name. @default "Messages" */
  label?: string;
  /**
   * Keep the end in view while content grows. Scrolling up by more than a rounding step away
   * from the end pauses it; reaching the end, the jump button or `scrollToEnd()` resumes it.
   */
  follows?: boolean;
  /** A turn's content is still arriving: marks the transcript busy so a screen reader waits for the finished row. */
  streaming?: boolean;
  /** Show the jump button while there are rows below the view. */
  showJump?: boolean;
  /** The jump button's accessible name. @default "Scroll to end" */
  jumpLabel?: string;
  /**
   * Open at the last `anchor` row, with the end of the turn before it showing above. Falls back
   * to the end when no row is an anchor or the last turn fits. Opening axis: `opensAtAnchor`,
   * then `opensAtStart`; with neither the transcript opens at the end.
   */
  opensAtAnchor?: boolean;
  /** Open at the oldest loaded row. */
  opensAtStart?: boolean;
  /** No padding around the rows and no gap between them: the rows bring their own rhythm. */
  flush?: boolean;
  /** A list whose rows are list items, instead of a live log. A list announces nothing by itself. */
  list?: boolean;
  /**
   * The view is at the oldest loaded row: on arrival, once after opening when it opens there or
   * the rows fit, and after a prepend that leaves it there. Guard re-entry while a load runs.
   */
  onReachStart?: () => void;
  /** An edge gained or lost rows beyond it. */
  onScrollableChange?: (scrollable: MessageScrollerScrollable) => void;
  /** The rows in view or the current anchor changed. Position is sampled only while this is passed. */
  onVisibleChange?: (visible: MessageScrollerVisibility) => void;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Parent composition only: a bounded height, or a place in a bounded flex parent. */
  style?: LayoutStyle;
}

export interface MessageScrollerItemProps {
  /** The row's stable id, unique in its scroller: what `scrollToMessage`, prepending and `onVisibleChange` name it by. */
  id: string;
  /**
   * The row starts a turn. Appended, it settles near the top of the view with the end of the
   * previous turn showing above it, and the reply grows into the room below. Flag the reader's
   * own message; a row that should not move the view carries no flag.
   */
  anchor?: boolean;
  /**
   * What a screen reader says when this row arrives, where the platform has no live log. Spoken once per value, never for rows present at opening or prepended above.
   */
  announcement?: string;
  /** The row's content. */
  children?: ReactNode;
  /** E2E hook forwarded to the row's root element. */
  testID?: string;
  /** Parent composition only. */
  style?: LayoutStyle;
}



export function openingOf(p: Pick<MessageScrollerProps, "opensAtAnchor" | "opensAtStart">) {
  if (p.opensAtAnchor) return "anchor";
  if (p.opensAtStart) return "start";
  return "end";
}
const Context = createContext<{
  engine: MessageScrollerEngine;
  list?: boolean;
  first?: string;
  rowPart?: ReturnType<typeof useAnatomyPart>;
} | null>(null);

/** One direct, measurable row in a conversation. */
export function MessageScrollerItem({ id, style, testID, children }: MessageScrollerItemProps) {
  const context = useContext(Context);
  const engine = context?.engine;
  const part = context?.first === id ? context.rowPart : undefined;
  const register = useCallback((node: View | null) => {
    if (node) engine?.nodes.set(id, node);
    else engine?.nodes.delete(id);
  }, [engine, id]);
  const fill = useFillStyle("MessageScrollerItem");
  return <View ref={withPartRef(part, register)} onLayout={part?.onLayout} collapsable={false} {...(context?.list ? LIST_ITEM : {})} style={[fill, style]} testID={testID}>{children}</View>;
}

function Spacer({ engine, gap }: { engine: MessageScrollerEngine; gap: number }) {
  const height = useSyncExternalStore(engine.subscribe, engine.getSpacer, engine.getSpacer);
  return <View ref={node => { engine.spacerNode = node; }} collapsable={false} aria-hidden importantForAccessibility="no-hide-descendants" style={{ height, marginTop: -gap, pointerEvents: "none" }} />;
}
const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown", " "]);

/**
 * A bounded transcript with anchored turns and an optional jump button.
 * @ref A command handle exposing scrollToEnd, scrollToStart and scrollToMessage.
 */
export function createMessageScroller(skin: Skin, { Button } = { Button: WebButton }) {
  function Jump({ engine, label }: { engine: MessageScrollerEngine; label: string }) {
    const active = useSyncExternalStore(engine.subscribe, engine.getEnd, engine.getEnd);
    const part = useAnatomyPart("Jump button");
    return active ? <View style={skin.jump}><AnatomyScope><AnatomyPart part={part}><Button secondary mediumIcon circle accessibilityLabel={label} iconLeft={<Icon arrowDown size={15} decorative />} onPress={() => {
      focusInto(engine.scroll as Parameters<typeof focusInto>[0]);
      engine.scrollToEnd({ animated: true });
    }} /></AnatomyPart></AnatomyScope></View> : null;
  }
  return forwardRef<MessageScrollerHandle, MessageScrollerProps>(function MessageScroller(props, ref) {
    const { children, list, label = "Messages", streaming, showJump, jumpLabel = "Scroll to end", flush, style, testID } = props;
    const [engine] = useState(() => new MessageScrollerEngine());
    const fill = useFillStyle("MessageScroller");
    const focus = useScrollFocus("vertical");
    const frame = useFocusFrame();
    const reduced = useReducedMotion();
    const hydrated = useHydrated();
    const itemPart = useAnatomyPart("Row");
    const order = useMemo(() => orderOf(children, MessageScrollerItem), [children]);
    const first = itemPart ? order[0]?.id : undefined;
    const context = useMemo(() => ({ engine, list, first, rowPart: itemPart }), [engine, list, first, itemPart]);
    const setScroll = useCallback((node: ScrollView | null) => { engine.scroll = node; }, [engine]);
    const scrollRef = useComposedRefs<ScrollView>(setScroll, frame.target.ref);
    const opening = openingOf(props);
    useImperativeHandle(ref, () => ({
      scrollToStart: engine.scrollToStart, scrollToEnd: engine.scrollToEnd, scrollToMessage: engine.scrollToMessage,
    }), [engine]);
    useIsomorphicLayoutEffect(() => () => engine.dispose(), [engine]);
    useIsomorphicLayoutEffect(() => { engine.configure(props, flush ? 0 : skin.metrics.padding, reduced); });
    useIsomorphicLayoutEffect(() => { engine.commit(order, opening); }, [engine, order, opening, props.follows, flush, reduced]);
    const signals = {
      onWheel: engine.reader,
      onKeyDown: (event: { key?: string; nativeEvent?: { key?: string } }) => {
        if (SCROLL_KEYS.has(event.nativeEvent?.key ?? event.key ?? "")) engine.reader();
      },
    } as ViewProps;
    return (
      <View style={[fill, skin.root, style]} testID={testID}>
        <ScrollView {...frame.target} {...signals} ref={scrollRef} style={[skin.root, FOCUS_RESET]}
          contentContainerStyle={[flush ? skin.flushContent : skin.content, !hydrated && opening !== "start" ? { opacity: 0 } : null]}
          {...(list ? listProps({ label }) : { role: "log", accessibilityLabel: label, "aria-label": label })}
          aria-busy={streaming} accessibilityState={{ busy: streaming }} tabIndex={focus.tabIndex}
          keyboardShouldPersistTaps="handled" nestedScrollEnabled maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
          scrollEventThrottle={16} onTouchMove={engine.reader} onScrollBeginDrag={engine.reader} onMomentumScrollEnd={engine.clearAuto}
          onLayout={event => { focus.onLayout(event); engine.size(event.nativeEvent.layout.height, undefined); }}
          onContentSizeChange={(width, height) => { focus.onContentSizeChange(width, height); engine.size(undefined, height); }}
          onScroll={({ nativeEvent: event }) => engine.onScroll(event.contentOffset.y, event.layoutMeasurement.height, event.contentSize.height)}>
          <AnatomyScope><Context.Provider value={context}>{children}</Context.Provider></AnatomyScope>
          <Spacer engine={engine} gap={flush ? 0 : skin.metrics.gap} />
        </ScrollView>
        {showJump && <Jump engine={engine} label={jumpLabel} />}
        {frame.innerRing()}
      </View>
    );
  });
}
