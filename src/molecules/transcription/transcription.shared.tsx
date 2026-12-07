import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { LayoutChangeEvent, Text as NativeText } from "react-native";
import {
  isRTL, ScrollView, Text, useFillStyle, useReducedMotion, useRovingFocus, useTheme, View,
  type LayoutStyle, type RovingItemProps,
} from "../../style/index.js";
import { AnatomyScope, useAnatomyPart, withPartLayout, withPartRef, type AnatomyTarget } from "../../style/anatomy.js";
import { useHover } from "../../style/hover.js";
import { useComposedRefs } from "../../style/use-composed-refs.js";
import { useScrollFocus } from "../../style/use-scroll-focus.js";
import { currentSegment, keptSegments, lineTops, scrollTargetFor, segmentPhase, tabStopSegment, type SegmentPhase } from "./transcription.logic.js";
import { LINE, webSkin, runInk } from "./transcription.styles.js";

/** One timed run of a transcript, in seconds from the start of the recording. */
export interface TranscriptionSegment {
  /** Spoken text. Whitespace-only segments are skipped. */
  text: string;
  /** Start time in seconds, inclusive. */
  startSecond: number;
  /** End time in seconds, exclusive. */
  endSecond: number;
}

export interface TranscriptionProps {
  /** Timed segments in reading order. An empty transcript renders nothing. */
  segments: readonly TranscriptionSegment[];
  /** Playback position in seconds, held by the app. */
  currentTime?: number;
  /** Initial position in seconds when currentTime is omitted. Defaults to zero. */
  defaultCurrentTime?: number;
  /** Requests a seek to the chosen segment's start. Omit for read-only text. */
  onSeek?: (seconds: number) => void;
  /** Caps the transcript at this many lines and follows playback inside its own box. */
  maxLines?: number;
  /** Accessible name of the group. Defaults to Transcript. */
  label?: string;
  /** Test identifier for the group. */
  testID?: string;
  /** Layout of the transcript in its parent. */
  style?: LayoutStyle;
}

function Run({ segment, phase, part, item, onSeek, onFocus, onBlur, measure, paragraphWidth }: {
  segment: TranscriptionSegment; phase: SegmentPhase; part?: AnatomyTarget; item: RovingItemProps;
  onSeek?: TranscriptionProps["onSeek"]; onFocus: () => void; onBlur: () => void;
  measure?: (top: number) => void; paragraphWidth: number;
}) {
  const { tokens } = useTheme();
  const { hovered, target } = useHover(!!onSeek);
  const host = useRef<NativeText>(null);
  const ref = useComposedRefs(host, onSeek ? item.ref : undefined);
  const hasInlineLayout = useRef(false);
  const reportTop = useRef(measure);
  reportTop.current = measure;
  // Inline hosts can move when a paragraph rewraps without a resize of their own.
  // Native text reports its lines as a paragraph; only measured inline hosts take this path.
  useEffect(() => {
    if (!hasInlineLayout.current || !paragraphWidth) return;
    let mounted = true;
    host.current?.measure((_x, top) => { if (mounted) reportTop.current?.(top); });
    return () => { mounted = false; };
  }, [paragraphWidth, segment.text]);
  const interaction = onSeek && {
    ...item, ...target, role: "link" as const, onFocus, onBlur,
    onPress: () => onSeek(segment.startSecond),
    onKeyDown: (event: Parameters<RovingItemProps["onKeyDown"]>[0]) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onSeek(segment.startSecond);
      } else item.onKeyDown(event);
    },
  };
  return <Text {...interaction} ref={withPartRef<NativeText>(part, ref)}
    aria-current={phase === "current" ? "true" : undefined} onLayout={withPartLayout(part, measure ? (event: LayoutChangeEvent) => {
      hasInlineLayout.current = true;
      measure(event.nativeEvent.layout.y);
    } : undefined)}
    style={[webSkin.run, { color: runInk(tokens, phase, hovered) }]}>{segment.text}</Text>;
}

/** A transcript that highlights the spoken segment as playback advances and optionally seeks when a run is picked. */
export function Transcription({ segments, currentTime, defaultCurrentTime = 0, onSeek, maxLines, label = "Transcript", testID, style }: TranscriptionProps) {
  const [initialTime] = useState(defaultCurrentTime);
  const time = currentTime ?? initialTime;
  const runs = useMemo(() => keptSegments(segments), [segments]);
  const starts = useMemo(() => {
    let position = 0;
    return runs.map(run => {
      const start = position;
      position += run.text.length + 1;
      return start;
    });
  }, [runs]);
  const [focused, setFocused] = useState<number | null>(null);
  const active = currentSegment(runs, time);
  const roving = useRovingFocus({ active: tabStopSegment(runs, time, focused), count: runs.length, onActivate: setFocused, loop: false, rtl: isRTL() });
  const fill = useFillStyle("Transcription");
  const root = useAnatomyPart("Transcript");
  const parts = { past: useAnatomyPart("Past"), current: useAnatomyPart("Current"), upcoming: useAnatomyPart("Upcoming") };
  const box = useAnatomyPart("Scroll box");
  const reduced = useReducedMotion();
  const scroll = useRef<ScrollView>(null);
  const [paragraphWidth, setParagraphWidth] = useState(0);
  const scrollFocus = useScrollFocus("vertical");
  const bounds = useRef({ offset: 0, viewport: 0, height: 0 });
  const tops = useRef<number[]>([]);
  const previous = useRef<number | null>(null);
  const capped = maxLines != null && maxLines > 0;
  function follow() {
    const { height, viewport, offset } = bounds.current;
    const top = tops.current[active];
    if (!capped || active < 0 || active === previous.current || top == null || height <= 0 || viewport <= 0) return;
    const before = previous.current == null ? undefined : tops.current[previous.current];
    const previousVisible = before == null || (before >= offset && before < offset + viewport);
    const y = scrollTargetFor({ top, height, viewport, offset, previousVisible });
    previous.current = active;
    if (y != null) scroll.current?.scrollTo({ y, animated: !reduced });
  }
  useEffect(follow, [active, capped, reduced]);
  if (!runs.length) return null;
  const paragraph = <Text style={webSkin.paragraph} onTextLayout={capped ? event => {
    tops.current = lineTops(event.nativeEvent.lines, starts);
    follow();
  } : undefined}>
    {runs.map((segment, i) => {
      const phase = segmentPhase(segment, runs[i + 1], time);
      const part = parts[phase];
      parts[phase] = undefined;
      return <Fragment key={i}>{i > 0 && " "}<Run segment={segment} phase={phase} part={part} paragraphWidth={paragraphWidth}
        item={roving.getItemProps(i)} onSeek={onSeek} onFocus={() => setFocused(i)} onBlur={() => setFocused(null)}
        measure={capped ? top => { tops.current[i] = top; follow(); } : undefined} /></Fragment>;
    })}
  </Text>;
  return <AnatomyScope><View {...root} role="group" accessibilityLabel={label} aria-label={label} testID={testID} style={[fill, style]}>
    {capped ? <ScrollView ref={withPartRef(box, scroll)} style={{ maxHeight: maxLines * LINE }}
      nestedScrollEnabled focusable={!onSeek && scrollFocus.focusable} tabIndex={onSeek ? -1 : scrollFocus.tabIndex}
      onLayout={withPartLayout(box, (event: LayoutChangeEvent) => {
        scrollFocus.onLayout(event);
        setParagraphWidth(event.nativeEvent.layout.width);
        bounds.current.viewport = event.nativeEvent.layout.height;
        follow();
      })} onContentSizeChange={(width, height) => {
        scrollFocus.onContentSizeChange(width, height);
        bounds.current.height = height;
        follow();
      }} onScroll={event => { bounds.current.offset = event.nativeEvent.contentOffset.y; }} scrollEventThrottle={16}>
      {paragraph}
    </ScrollView> : paragraph}
  </View></AnatomyScope>;
}
