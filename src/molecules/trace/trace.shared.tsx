import { createContext, useContext, useRef, type ReactNode } from "react";
import type { GestureResponderEvent, View as NativeView, ViewProps, PressableProps, ViewStyle } from "react-native";
import {
  View, Text, Pressable, useTheme, useFillStyle, useHugStyle,
  LayoutAxisProvider, CELL_AXIS, RippleClip, type LayoutStyle,
} from "../../style/index.js";
import { useLiveDisclosure } from "../../style/use-live-disclosure.js";
import { useIsomorphicLayoutEffect } from "../../style/use-isomorphic-layout-effect.js";
import { useHover } from "../../style/hover.js";
import { listProps, LIST_ITEM } from "../../style/list-semantics.js";
import { activateTraceLink, traceLinkUnavailable } from "../../style/trace-link.js";
import { devWarn } from "../../style/dev-warn.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart, withPartRef } from "../../style/anatomy.js";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { TraceSkin } from "./trace.styles.js";
import { traceLineKind, traceLineLabel, isolateStat, isNumericStat } from "./trace.logic.js";
import { TraceOutputContext } from "../../style/trace-output-context.js";
import { RunningText } from "./trace.running.js";
import {
  TraceDisclosureChevron, TraceDisclosurePanel, TraceHoverIcon,
  TraceTitleText, useTraceHoverInk,
} from "./trace.transitions.js";

// One RN shell on every platform: geometry is the reviewed shadcn reference;
// fonts, material and touch floors are Canvas's. Native has no agent-trace control.
// The link mechanism owns navigation differences; transitions own measured motion.

/** A list of the steps an agent took; the parent supplies its bounds. */
export interface TraceProps {
  /** Names the list for assistive technology. */
  label?: string;
  /** TraceLine elements in the order the work happened. */
  children?: ReactNode;
  /** E2E hook on the list. */
  testID?: string;
  /** Composition within a parent, never a restyle or width. */
  style?: LayoutStyle;
}
/** One step: content makes a disclosure, href a link, onPress a button, otherwise text. */
export interface TraceLineProps {
  /** One-line title. Put the state in its words. */
  title: string;
  /** Short trailing value, which never shrinks. */
  detail?: string | number;
  /** Leading kit glyph. */
  icon?: IconName;
  /** Non-interactive decorative mark; wins over icon and is never tinted. Put its meaning in title. */
  mark?: ReactNode;
  /** Work in progress; pulses the title and sets busy. */
  running?: boolean;
  /** Failed work. Wins over running and pending. */
  error?: boolean;
  /** Work that has not started; recedes. */
  pending?: boolean;
  /** Output. Nonempty content makes the line expandable. */
  children?: ReactNode;
  /** Destination; a real web anchor. Pair with onPress for in-app native navigation. */
  href?: string;
  /** Open href in the system browser. */
  external?: boolean;
  /** Press intent; with href, receives its event before navigation. */
  onPress?: (event: GestureResponderEvent) => void;
  /** Controlled disclosure state. */
  open?: boolean;
  /** Initial uncontrolled disclosure state. @default false */
  defaultOpen?: boolean;
  /** Reports the reader's choice, not automatic live changes. */
  onOpenChange?: (open: boolean) => void;
  /** Follow running until the reader toggles or interacts with the content. */
  live?: boolean;
  /** Prevent interaction and remove the trigger from Tab order. */
  disabled?: boolean;
  /** Replace the composed accessible name, including the external note. */
  accessibilityLabel?: string;
  /** E2E hook on the line root. */
  testID?: string;
  /** Composition within a parent, never a restyle or width. */
  style?: LayoutStyle;
}
/** Status precedence: error, running, pending, done. */
export function statusOf(p: Pick<TraceLineProps, "error" | "running" | "pending">): "error" | "running" | "pending" | "done" {
  if (p.error) return "error";
  if (p.running) return "running";
  if (p.pending) return "pending";
  return "done";
}
const TraceContext = createContext(false);
const DECORATIVE = {
  "aria-hidden": true,
  accessibilityElementsHidden: true,
  importantForAccessibility: "no-hide-descendants" as const,
};
const HUG_BOUNDS: ViewStyle = { maxWidth: "100%", minWidth: 0 };

export function createTrace(skin: TraceSkin) {
  return function Trace({ label, children, testID, style }: TraceProps) {
    const fill = useFillStyle("Trace");
    return (
      <TraceContext.Provider value={true}>
        <LayoutAxisProvider value={CELL_AXIS}>
          <View {...listProps({ label })} testID={testID} style={[fill, skin.root, style]}>
            {children}
          </View>
        </LayoutAxisProvider>
      </TraceContext.Provider>
    );
  };
}

/** The row hugs inside a definite column; it never dictates the trace's width. */
function HugRow({ skin, children }: { skin: TraceSkin; children: ReactNode }) {
  const hug = useHugStyle();
  return <RippleClip shape={skin.row} style={[hug, HUG_BOUNDS]}>{children}</RippleClip>;
}

export function createTraceLine(skin: TraceSkin) {
  return function TraceLine(props: TraceLineProps) {
    const linePart = useAnatomyPart("Line");
    const leadingPart = useAnatomyPart("Leading");
    const titlePart = useAnatomyPart("Title");
    const detailPart = useAnatomyPart("Detail");
    const indicatorPart = useAnatomyPart("Indicator");
    const contentPart = useAnatomyPart("Content");
    const {
      title, detail, icon, mark, children, href, external, onPress,
      disabled: disabledProp, accessibilityLabel, testID, style,
    } = props;
    const { tokens } = useTheme();
    const fill = useFillStyle("TraceLine");
    const inList = useContext(TraceContext);
    const kind = traceLineKind({ children, href, onPress });
    const expandable = kind === "expandable";
    const interactive = kind !== "static";
    const unavailableLink = kind === "link" && traceLinkUnavailable({ href, external, onPress });
    const disabled = !!disabledProp || unavailableLink;
    const status = statusOf(props);
    const running = status === "running";
    const { hovered, target } = useHover(interactive && !disabled);
    const ink = useTraceHoverInk(
      hovered, skin.ink(tokens, status, false), skin.ink(tokens, status, interactive && !disabled),
    );
    const [open, setOpen] = useLiveDisclosure({ ...props, running });
    const shown = expandable && open;
    const rowRef = useRef<NativeView>(null);
    const panelFocused = useRef(false);
    const readerChose = useRef(false);

    // Controlled closure may take focused content away. Restore its row focus.
    // An uncontrolled live panel yields to readers using its contents, not just
    // readers toggling its header, so finishing work cannot steal their input.
    useIsomorphicLayoutEffect(() => {
      if (!shown && panelFocused.current) {
        panelFocused.current = false;
        rowRef.current?.focus();
      }
    }, [shown]);
    const keepReaderPanel = () => {
      if (props.live && props.open === undefined && shown && !readerChose.current) {
        readerChose.current = true;
        setOpen(true);
      }
    };
    const focusHandlers = {
      onFocus: () => {
        panelFocused.current = true;
        keepReaderPanel();
      },
      onBlur: () => { panelFocused.current = false; },
      onTouchStart: keepReaderPanel,
    } as ViewProps;

    const ignored = [href ? "href" : undefined, onPress ? "onPress" : undefined].filter(Boolean);
    devWarn(expandable && ignored.length > 0,
      `[canvas] TraceLine: content makes a disclosure; ${ignored.join(" and ")} ignored.`);
    devWarn(!!external && !href, "[canvas] TraceLine: external without href is ignored.");
    devWarn(unavailableLink,
      "[canvas] TraceLine: an internal href needs onPress for native navigation; the link is disabled. Use external to open the browser.");

    const name = accessibilityLabel ?? traceLineLabel(title, detail, kind === "link" && external);
    const activate = (event: GestureResponderEvent) => {
      if (disabled) return;
      if (expandable) {
        readerChose.current = true;
        setOpen(!open);
      }
      else if (kind === "link") activateTraceLink({ href, external, onPress }, event);
      else onPress?.(event);
    };
    const glyph = kind === "link" && external ? "arrowUpRight" : "chevronRight";
    const indicator = (
      <AnatomyPart part={indicatorPart}>
        <TraceHoverIcon name={glyph} ink={ink} />
      </AnatomyPart>
    );
    const content = (
      <>
        <View style={skin.line}>
          {mark != null || icon ? (
            <View {...DECORATIVE} ref={leadingPart?.ref} onLayout={leadingPart?.onLayout} style={skin.leading}>
              {mark ?? (icon ? <TraceHoverIcon name={icon} ink={ink} /> : null)}
            </View>
          ) : null}
          <RunningText running={running} style={skin.titleCell}>
            <TraceTitleText ref={titlePart?.ref} onLayout={titlePart?.onLayout}
              numberOfLines={1} style={skin.title} color={ink.color}>
              {title}
            </TraceTitleText>
          </RunningText>
          {detail != null && detail !== "" ? (
            <Text ref={detailPart?.ref} onLayout={detailPart?.onLayout}
              style={[skin.detail, isNumericStat(String(detail)) ? skin.numericDetail : null,
                { color: tokens["subtle-foreground"] }]}>
              {isolateStat(detail)}
            </Text>
          ) : null}
        </View>
        {interactive ? (
          <View {...DECORATIVE} style={skin.indicator}>
            {expandable ? <TraceDisclosureChevron open={shown}>{indicator}</TraceDisclosureChevron> : indicator}
          </View>
        ) : null}
      </>
    );
    const rowStyle = [skin.row, status === "pending" ? { opacity: skin.pendingOpacity } : null];
    const row = interactive ? (
      <Pressable {...target} ref={withPartRef(linePart, rowRef)} onLayout={linePart?.onLayout}
        {...(kind === "link" && !disabled ? {
          href, hrefAttrs: external ? { target: "_blank", rel: "noopener noreferrer" } : undefined,
        } as PressableProps : {})}
        onPress={activate} disabled={disabled} focusable={!disabled}
        accessibilityRole={kind === "link" ? "link" : "button"}
        accessibilityLabel={name} aria-label={name}
        accessibilityState={{ expanded: expandable ? open : undefined, busy: running || undefined, disabled }}
        aria-expanded={expandable ? open : undefined} aria-busy={running || undefined} aria-disabled={disabled}
        android_ripple={disabled ? undefined : skin.ripple(tokens)}
        style={[rowStyle, { minHeight: skin.minTarget ?? undefined },
          disabled ? { opacity: skin.disabledOpacity } : null]}>
        {content}
      </Pressable>
    ) : (
      <View ref={linePart?.ref} onLayout={linePart?.onLayout} role="group" accessible
        accessibilityLabel={name} aria-label={name}
        accessibilityState={{ busy: running || undefined }} aria-busy={running || undefined} style={rowStyle}>
        {content}
      </View>
    );
    return (
      <AnatomyScope>
        <View {...(inList ? LIST_ITEM : {})} testID={testID} style={[fill, style]}>
          <TraceContext.Provider value={false}>
            <LayoutAxisProvider value={CELL_AXIS}>
              <HugRow skin={skin}>{row}</HugRow>
              <TraceOutputContext.Provider value>
                <TraceDisclosurePanel open={shown} style={skin.panel} {...focusHandlers}>
                <View ref={contentPart?.ref} onLayout={contentPart?.onLayout} style={skin.content(tokens)}>
                  {typeof children === "string" || typeof children === "number"
                    ? <Text style={skin.contentText(tokens)}>{children}</Text>
                    : children}
                </View>
              </TraceDisclosurePanel>
              </TraceOutputContext.Provider>
            </LayoutAxisProvider>
          </TraceContext.Provider>
        </View>
      </AnatomyScope>
    );
  };
}
