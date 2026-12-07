import { Children, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { View, type ViewProps } from "react-native";
import { ScrollView } from "./scroll-view.js";
import { FADE_SCROLLER } from "./fade-scroller-look.js";
import { GradientFill } from "./gradient-fill.js";
import { useMaterialBehind, useBackdropFill } from "./glass-surface/material-behind.js";
import { LayoutAxisProvider, ROW_AXIS, type LayoutStyle } from "./sizing.js";
import { useReducedMotion } from "./motion.js";
import { useTheme } from "./theme.js";
import { isRTL } from "./rtl.js";
import { useHorizontalScrollFocus } from "./use-scroll-focus.js";

interface Cell { x: number; width: number }
const clamp = (x: number, max: number) => Math.max(0, Math.min(max, x));

export function scrollEdges(offset: number, viewport: number, content: number, edge = FADE_SCROLLER.edge as number) {
  const position = clamp(Math.abs(offset), content - viewport);
  return { start: viewport > 0 && position > edge, end: viewport > 0 && content - viewport - position > edge };
}

export function snapOffsets(cells: readonly Cell[], viewport: number, content: number) {
  if (viewport <= 0 || content <= viewport) return [];
  return [...new Set(cells.map(cell => clamp(cell.x, content - viewport)))];
}

export function revealOffset(cell: Cell, viewport: number, content: number, offset: number, peek: number, snaps?: readonly number[]) {
  const end = cell.x + cell.width;
  if (cell.x >= offset && end <= offset + viewport) return offset;
  const target = clamp(cell.x < offset ? cell.x - peek : end - viewport + peek, content - viewport);
  const visible = snaps?.filter(x => x <= cell.x && x + viewport >= end);
  return visible?.length ? visible.reduce((a, b) => Math.abs(b - offset) < Math.abs(a - offset) ? b : a) : target;
}

interface FadeScrollerProps {
  children?: ReactNode;
  gap: number;
  snaps?: boolean;
  plain?: boolean;
  interactive?: boolean;
  accessibility?: ViewProps;
  testID?: string;
  style?: LayoutStyle;
}

export function FadeScroller({ children, gap, snaps, plain, interactive, accessibility, testID, style }: FadeScrollerProps) {
  const { tokens } = useTheme();
  const backdrop = useBackdropFill();
  const material = useMaterialBehind();
  const color = plain || material ? null : backdrop === undefined ? tokens.background : backdrop;
  const reduced = useReducedMotion();
  const focus = useHorizontalScrollFocus();
  const ref = useRef<ScrollView>(null);
  const offset = useRef(0);
  const sizes = useRef({ viewport: 0, content: 0 });
  const [edges, setEdges] = useState({ start: false, end: false });
  const [offsets, setOffsets] = useState<number[]>([]);
  const widths = useRef(new Map<string, number>());
  const cells = useMemo(() => Children.toArray(children), [children]);
  const keys = useMemo(() => cells.map((child, index) =>
    typeof child === "object" && "key" in child ? String(child.key) : String(index)), [cells]);
  const geometry = useCallback(() => {
    let x = 0;
    return keys.map(key => {
      const width = widths.current.get(key) ?? 0;
      const cell = { x, width };
      x += width + gap;
      return cell;
    });
  }, [keys, gap]);
  const updateEdges = useCallback(() => {
    const { viewport, content } = sizes.current;
    const next = scrollEdges(offset.current, viewport, content);
    setEdges(old => old.start === next.start && old.end === next.end ? old : next);
  }, []);
  const measure = useCallback(() => {
    updateEdges();
    if (!snaps) return;
    const { viewport, content } = sizes.current;
    const next = snapOffsets(geometry(), viewport, content);
    setOffsets(old => old.length === next.length && old.every((x, i) => x === next[i]) ? old : next);
  }, [geometry, snaps, updateEdges]);
  // Reordering equally sized cells may leave the content size untouched.
  // Keep native snap points current, and discard measurements for removed keys.
  useEffect(() => {
    const mounted = new Set(keys);
    for (const key of widths.current.keys()) if (!mounted.has(key)) widths.current.delete(key);
    measure();
  }, [keys, measure]);
  const reveal = (i: number) => {
    const { viewport, content } = sizes.current;
    if (viewport <= 0) return;
    const current = Math.abs(offset.current);
    const x = revealOffset(geometry()[i]!, viewport, content, current, FADE_SCROLLER.peek, snaps ? offsets : undefined);
    if (x !== current) ref.current?.scrollTo({ x: isRTL() && offset.current < 0 ? -x : x, animated: !reduced });
  };
  const fade = (start: boolean) => color ? (
    <View aria-hidden style={{ pointerEvents: "none", position: "absolute", top: 0, bottom: 0,
      ...(start ? { start: 0 } : { end: 0 }), width: FADE_SCROLLER.fade, opacity: (start ? edges.start : edges.end) ? 1 : 0 }}>
      <GradientFill angle={start !== isRTL() ? 90 : 270} stops={[{ at: 0, color }, { at: 1, color, opacity: 0 }]} />
    </View>
  ) : null;
  return (
    <View testID={testID} style={style}>
      <LayoutAxisProvider value={ROW_AXIS}>
        <ScrollView ref={ref} horizontal showsHorizontalScrollIndicator={false} alwaysBounceHorizontal={false}
          {...accessibility} focusable={focus.focusable && !interactive} tabIndex={interactive ? -1 : focus.tabIndex}
          scrollEnabled={focus.scrollEnabled} pagingEnabled={snaps} snapToOffsets={snaps && offsets.length ? offsets : undefined}
          decelerationRate={snaps ? "fast" : "normal"} contentContainerStyle={{ gap, paddingVertical: 4, alignItems: "center" }}
          onLayout={event => { focus.onLayout(event); sizes.current.viewport = event.nativeEvent.layout.width; measure(); }}
          onContentSizeChange={(w, h) => { focus.onContentSizeChange(w, h); sizes.current.content = w; measure(); }}
          scrollEventThrottle={16} onScroll={event => { offset.current = event.nativeEvent.contentOffset.x; updateEdges(); }}>
          {cells.map((child, i) => (
            <View key={keys[i]} {...({ onFocus: () => reveal(i) } as ViewProps)}
              onLayout={event => { widths.current.set(keys[i]!, event.nativeEvent.layout.width); measure(); }}>
              {child}
            </View>
          ))}
        </ScrollView>
      </LayoutAxisProvider>
      {fade(true)}{fade(false)}
    </View>
  );
}
