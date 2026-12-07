import type { TranscriptionSegment } from "./transcription.shared.js";

export type SegmentPhase = "past" | "current" | "upcoming";

export function keptSegments(segments: readonly TranscriptionSegment[]): TranscriptionSegment[] {
  return segments.flatMap(segment => {
    const text = segment.text.trim();
    return text ? [{ ...segment, text }] : [];
  });
}

export function segmentPhase(segment: TranscriptionSegment, next: TranscriptionSegment | undefined, time: number): SegmentPhase {
  const end = segment.endSecond > segment.startSecond ? segment.endSecond : next?.startSecond ?? segment.startSecond;
  if (time < segment.startSecond) return "upcoming";
  return time < end ? "current" : "past";
}

export function currentSegment(segments: readonly TranscriptionSegment[], time: number): number {
  return segments.findIndex((segment, index) => segmentPhase(segment, segments[index + 1], time) === "current");
}

export function tabStopSegment(segments: readonly TranscriptionSegment[], time: number, focused: number | null): number {
  if (focused != null && focused < segments.length) return focused;
  const current = currentSegment(segments, time);
  if (current >= 0) return current;
  for (let index = segments.length - 1; index >= 0; index--) {
    if (segments[index].startSecond <= time) return index;
  }
  return segments.length ? 0 : -1;
}

export function lineTops(lines: readonly { text: string; y: number; height: number }[], runStarts: readonly number[]): number[] {
  if (!lines.length) return [];
  let line = 0;
  let end = lines[0].text.length;
  return runStarts.map(start => {
    while (start >= end && line < lines.length - 1) end += lines[++line].text.length;
    return lines[line].y;
  });
}

export function scrollTargetFor({ top, height, viewport, offset, previousVisible }: {
  top: number; height: number; viewport: number; offset: number; previousVisible: boolean;
}): number | null {
  if (!previousVisible || viewport <= 0 || height <= viewport || (top >= offset && top < offset + viewport)) return null;
  return Math.max(0, top - viewport / 3);
}
