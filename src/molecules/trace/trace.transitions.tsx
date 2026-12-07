import { forwardRef, useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  type LayoutChangeEvent,
  type Text as NativeText,
  type TextProps,
  type ViewProps,
} from "react-native";
import { Icon } from "../../atoms/icon/icon.js";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import { hoverTransition, supportsBrowserTransitions, type HoverProperty } from "../../style/hover.js";
import { inertProps } from "../../style/inert.js";
import { supportsNativeDriver, useReducedMotion } from "../../style/motion.js";
import { View } from "../../style/primitives.js";
import { isRTL } from "../../style/rtl.js";
import { fontStyle } from "../../style/text.js";
import { useTheme } from "../../style/theme.js";
import { useIsomorphicLayoutEffect } from "../../style/use-isomorphic-layout-effect.js";

const standardCurve = [0.4, 0, 0.2, 1] as const;
const revealCurve = [0, 0, 0.2, 1] as const;
const standard = { duration: 150, curve: standardCurve, easing: Easing.bezier(...standardCurve) };
const reveal = { duration: 200, curve: revealCurve, easing: Easing.bezier(...revealCurve) };

function browserTiming(property: HoverProperty, motion: typeof standard | typeof reveal, reduced: boolean) {
  // Removing the property also cancels a running transition when the preference
  // changes. A zero duration only controls newly started transitions.
  return supportsBrowserTransitions
    ? hoverTransition(reduced ? [] : [property], motion.duration, reduced, `cubic-bezier(${motion.curve.join(", ")})`)
    : null;
}

function useTransition(target: number, reduced: boolean, useNativeDriver: boolean): Animated.Value {
  const [value] = useState(() => new Animated.Value(target));
  const sent = useRef(target);
  useIsomorphicLayoutEffect(() => {
    if (supportsBrowserTransitions) return;
    if (reduced) {
      sent.current = target;
      value.setValue(target);
      return;
    }
    if (target === sent.current) return;
    sent.current = target;
    const motion = Animated.timing(value, {
      duration: standard.duration, easing: standard.easing, toValue: target, useNativeDriver, isInteraction: false,
    });
    motion.start();
    return () => motion.stop();
  }, [target, reduced, useNativeDriver, value]);
  return value;
}

export function TraceDisclosureChevron({ open, children }: { open: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  const value = useTransition(open ? 1 : 0, reduced, supportsNativeDriver);
  const rtl = isRTL();
  const openAngle = rtl ? "-90deg" : "90deg";
  const rotate = useMemo(() => value.interpolate({
    inputRange: [0, 1], outputRange: ["0deg", openAngle],
  }), [value, openAngle]);
  const angle = supportsBrowserTransitions ? (open ? openAngle : "0deg") : rotate;
  const timing = browserTiming("transform", standard, reduced);
  return <Animated.View style={[{ transform: [{ rotate: angle }, { scaleX: rtl ? -1 : 1 }] }, timing]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  measure: { flexShrink: 0 },
  clip: { overflow: "hidden" },
  hide: { display: "none" },
  noPointer: { pointerEvents: "none" },
});

/** Clip the natural content height while moving. Measure inside the clip so nested
 * output can grow independently without a render on every animation frame. */
export function TraceDisclosurePanel({ open, children, style, ...props }: ViewProps & { open: boolean }) {
  const reduced = useReducedMotion();
  const lastHeight = useRef(0);
  const [panel, setPanel] = useState(() => ({ open, mounted: open, moving: false, staging: false, from: 0 }));
  if (panel.open !== open) {
    // Once the browser is interpolating two pixel heights, switch the target
    // directly on reversal so the browser starts from its current height.
    const staging = !panel.moving || panel.staging;
    const from = panel.moving && panel.staging ? panel.from : panel.open ? lastHeight.current : 0;
    setPanel({ open, mounted: true, moving: !reduced, staging, from });
  }
  const moving = panel.moving && !reduced;

  const [progress] = useState(() => new Animated.Value(open ? 1 : 0));
  const [naturalHeight] = useState(() => new Animated.Value(0));
  const height = useMemo(() => Animated.multiply(progress, naturalHeight), [progress, naturalHeight]);
  const [measured, setMeasured] = useState(false);
  const measure = useCallback((event: LayoutChangeEvent) => {
    const measuredHeight = event.nativeEvent.layout.height;
    // The hidden panel can report zero after a fold. Keep the last natural height
    // until the next visible layout, so a reopen has a useful target on frame one.
    if (!open && measuredHeight === 0) return;
    lastHeight.current = measuredHeight;
    if (!supportsBrowserTransitions) naturalHeight.setValue(measuredHeight);
    if (!measured) setMeasured(true);
  }, [measured, naturalHeight, open]);

  useIsomorphicLayoutEffect(() => {
    const target = open ? 1 : 0;
    const settle = () => setPanel((current) => current.moving ? { ...current, moving: false } : current);
    if (!moving || (!open && !measured)) {
      if (!supportsBrowserTransitions) progress.setValue(target);
      if (panel.moving) settle();
      return;
    }
    if (!measured) return;
    if (supportsBrowserTransitions) {
      if (!panel.staging) {
        const timer = setTimeout(settle, reveal.duration);
        return () => clearTimeout(timer);
      }
      // Commit a measured start height before changing the target. This also
      // gives the first, lazily mounted panel a visible layout at height zero.
      let targetFrame: number | undefined;
      const measureFrame = requestAnimationFrame(() => {
        targetFrame = requestAnimationFrame(() => {
          setPanel((current) => ({ ...current, staging: false }));
        });
      });
      return () => {
        cancelAnimationFrame(measureFrame);
        if (targetFrame !== undefined) cancelAnimationFrame(targetFrame);
      };
    }
    const motion = Animated.timing(progress, {
      duration: reveal.duration, easing: reveal.easing, toValue: target, useNativeDriver: false, isInteraction: false,
    });
    motion.start(({ finished }) => { if (finished) settle(); });
    return () => motion.stop();
  }, [measured, moving, open, panel.moving, panel.staging, progress]);

  if (!panel.mounted) return null;
  const webHeight = panel.staging ? panel.from : open ? lastHeight.current : 0;
  const timing = moving || reduced ? browserTiming("height", reveal, reduced) : null;
  return (
    <Animated.View
      {...props}
      {...(!open ? inertProps() : undefined)}
      aria-hidden={!open}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? "auto" : "no-hide-descendants"}
      style={[
        style, moving && styles.clip, timing,
        moving && { height: supportsBrowserTransitions ? webHeight : height },
        !open && styles.noPointer, !open && !moving && styles.hide,
      ]}
    >
      <View onLayout={measure} style={styles.measure}>{children}</View>
    </Animated.View>
  );
}

export function useTraceHoverInk(hovered: boolean, rest: string, active: string) {
  // Devices use the JS Animated driver for text colour. The native driver cannot
  // reliably repaint attributed text on Android (see style/motion).
  // Color-only feedback has no spatial motion; retain its ease under Reduce Motion.
  const reduced = false;
  const progress = useTransition(hovered && rest !== active ? 1 : 0, reduced, false);
  const animatedColor = useMemo(() => rest === active ? rest : progress.interpolate({
    inputRange: [0, 1], outputRange: [rest, active],
  }), [active, progress, rest]);
  const color = supportsBrowserTransitions ? (hovered ? active : rest) : animatedColor;
  return { color, progress, rest, active, hovered, reduced };
}

type TraceHoverInk = ReturnType<typeof useTraceHoverInk>;
type TraceTitleTextProps = TextProps & { color: TraceHoverInk["color"] };

export const TraceTitleText = forwardRef<NativeText, TraceTitleTextProps>(function TraceTitleText({ color, style, ...props }, ref) {
  const { fonts } = useTheme();
  const themed = useMemo(() => fontStyle(style, fonts), [style, fonts]);
  const timing = browserTiming("color", standard, false);
  return <Animated.Text {...props} ref={ref} style={[themed, { color }, timing]} />;
});

/** The Icon paint prop is a string, so opacity blends the two kit glyph paints
 * in place. Its decorative cell hides both layers from assistive technology. */
export function TraceHoverIcon({ name, ink }: { name: IconName; ink: TraceHoverInk }) {
  const glyph = { [name]: true };
  const opacity = supportsBrowserTransitions ? (ink.hovered ? 1 : 0) : ink.progress;
  const timing = browserTiming("opacity", standard, ink.reduced);
  return <>
    <Icon {...glyph} size={16} color={ink.rest} />
    {ink.rest !== ink.active ? (
      <Animated.View style={[StyleSheet.absoluteFill, styles.noPointer, { opacity }, timing]}>
        <Icon {...glyph} size={16} color={ink.active} />
      </Animated.View>
    ) : null}
  </>;
}
