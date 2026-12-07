import { Children, isValidElement, createContext, useCallback, useContext, useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import { StyleSheet, type GestureResponderEvent, type PressableProps, type ViewStyle } from "react-native";
import { View, Text, Pressable, GlassSurface, useSizing, useFillStyle, innerFill, surfaceRipple, pressDim, RippleClip, LayoutAxisProvider, ROW_AXIS, type LayoutStyle } from "../../style/index.js";
import { useMaterialTheme } from "../../style/glass-surface/use-material-theme.js";
import { useFocusFrame } from "../../style/focus-frame.js";
import { FOCUS_RESET } from "../../style/focus-reset.js";
import { useHover } from "../../style/hover.js";
import { devWarn } from "../../style/dev-warn.js";
import { activateTraceLink, traceLinkUnavailable } from "../../style/trace-link.js";
import { AnatomyScope, AnatomyPart, useAnatomyPart } from "../../style/anatomy.js";
import { FadeScroller } from "../../style/fade-scroller.js";
import { listProps, LIST_ITEM } from "../../style/list-semantics.js";
import { destructiveText } from "../../style/destructive-text.js";
import { Image } from "../../atoms/image/image.shared.js";
import { Icon, type IconName } from "../../atoms/icon/icon.js";
import type { ButtonProps } from "../../atoms/button/button.shared.js";
import type { SpinnerProps } from "../../atoms/spinner/spinner.shared.js";
import type { ProgressProps } from "../../atoms/progress/progress.shared.js";
import type { AttachmentSkin } from "./attachment.styles.js";

/** One extra icon action on a file card. Remove and retry have their own props. */
export interface AttachmentAction {
  /** The glyph the button draws. */
  icon: IconName;
  /** The whole accessible name, since the button shows no text. Write the file name into it: "Copy link to report.pdf". */
  label: string;
  /** Called when the button is pressed. */
  onPress?: (event: GestureResponderEvent) => void;
  /** The action cannot be pressed: dimmed and out of the tab order. */
  disabled?: boolean;
}

export interface AttachmentProps {
  /** The file name: the card's title, one line, cut with an ellipsis. `ChatAttachmentData.name`. */
  name: string;
  /**
   * The muted second line, one line, cut with an ellipsis: type and size, or progress words
   * ("PDF · 2.4 MB", "Uploading · 64%"). Without it an active state shows its own words
   * (`statusLabel`). Not drawn at `tiny`.
   */
  description?: string;
  /**
   * A short line under the card, at every size: what happened or what to do next ("Try
   * attaching the file again."). Destructive ink while `error`. `ChatAttachmentData.notice`.
   */
  notice?: string;

  // State (pick one; none is a finished file). Precedence: `error` > `uploading` >
  // `processing` > `pending`.
  /** The upload or the processing failed: destructive ink, the failure words, and `onRetry`. */
  error?: boolean;
  /** Bytes are moving: a busy indicator in the media, and the bar when `progress` is passed. */
  uploading?: boolean;
  /** Uploaded and being read by the service: a busy indicator in the media. */
  processing?: boolean;
  /** Picked and not sent: a dashed edge. */
  pending?: boolean;
  /** Upload completion as a fraction from 0 to 1, the scale of `Progress.value`. Draws a thin bar while `uploading`. Ignored otherwise. */
  progress?: number;
  /**
   * The words for the active state. Defaults: "Uploading", "Processing", "Upload failed";
   * `pending` has none. Shown as the second line when no `description` is passed, announced
   * politely while `error`, and joined with the name to label the busy indicator
   * ("Uploading report.pdf").
   */
  statusLabel?: string;

  // Size (pick one; none is the two-line card). Precedence: `tiny` > `small`.
  /** The name-only chip of a conversation row. */
  tiny?: boolean;
  /** A smaller two-line card, for beside message text. */
  small?: boolean;

  // Layout and state booleans, each orthogonal.
  /** Media above the text: a tall image card. Ignored at `tiny`. */
  stacked?: boolean;
  /** Fill the parent instead of hugging the content. */
  block?: boolean;
  /** Dims the card and makes its body and every action inert. */
  disabled?: boolean;

  // Media. Precedence: `media` > `src` > `icon`.
  /** An app-owned node for the media box: the app's own image component or file-type badge. */
  media?: ReactNode;
  /** A thumbnail the kit draws: a URI or a bundled asset, square, cropped to cover. */
  src?: string | number;
  /** Alternative text for `src`. Omit it when the name already says what the image is. */
  alt?: string;
  /** The type glyph. Default `fileText`. */
  icon?: IconName;

  // Whole-card press.
  /**
   * Press handler. Alone it makes the body (media and text) one press target: open a
   * preview, select the file. With `href` it receives the link's press first and may call
   * `event.preventDefault()` to route in the app.
   */
  onPress?: (event: GestureResponderEvent) => void;
  /** Makes the body a link, a real anchor on the web. Natively pair it with `onPress`, or pass `external`. */
  href?: string;
  /** With `href`: open in the system browser on every platform, and say so in the accessible name. */
  external?: boolean;
  /**
   * The body's accessible name. Default `Open <name>`, then "opens in the browser" for an
   * external link. Passing it replaces both.
   */
  openLabel?: string;

  // Actions, drawn after the text in this order: `actions`, retry, remove.
  /** Shows the remove button. The app removes the file and cancels its upload. */
  onRemove?: () => void;
  /** Default `Remove <name>`, and `Cancel uploading <name>` while `uploading`. */
  removeLabel?: string;
  /** Shows the retry button, only while `error`. */
  onRetry?: () => void;
  /** Default `Retry <name>`. */
  retryLabel?: string;
  /** Extra icon actions (download, copy link), each with its own `onPress`. */
  actions?: readonly AttachmentAction[];

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only: never a restyle and never a width. */
  style?: LayoutStyle;
}

export interface AttachmentGroupProps {
  /** `Attachment` elements, one list item each. */
  children?: ReactNode;
  /** Lay the files out as a wrapping row instead of one scrolling row. */
  wraps?: boolean;
  /** Pack a wrapping group toward the trailing edge: a sender's own files. */
  end?: boolean;
  /** Drop the edge fades of the scrolling row. */
  plain?: boolean;

  // Size for every file in the group that passes none. Precedence: `tiny` > `small`.
  /** Every file that passes no size is the name-only chip. */
  tiny?: boolean;
  /** Every file that passes no size is the smaller two-line card. */
  small?: boolean;

  /** The list's accessible name ("Attached files"). */
  label?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only: never a restyle and never a width. */
  style?: LayoutStyle;
}

export function stateOf(p: Pick<AttachmentProps, "error" | "uploading" | "processing" | "pending">) {
  if (p.error) return "error";
  if (p.uploading) return "uploading";
  if (p.processing) return "processing";
  if (p.pending) return "pending";
  return "done";
}

export function sizeOf(p: Pick<AttachmentProps, "tiny" | "small">) {
  if (p.tiny) return "tiny";
  if (p.small) return "small";
  return "default";
}

export function mediaOf(p: Pick<AttachmentProps, "media" | "src" | "icon">) {
  if (p.media != null) return "media";
  if (p.src != null) return "src";
  return "icon";
}

const status = { done: "", pending: "", uploading: "Uploading", processing: "Processing", error: "Upload failed" };

export function statusWords(state: keyof typeof status, label?: string, progress?: number) {
  const words = label ?? status[state];
  return state === "uploading" && progress != null && Number.isFinite(progress)
    ? `${words} · ${Math.round(100 * Math.min(1, Math.max(0, progress)))}%` : words;
}

interface AttachmentParts {
  Button: ComponentType<ButtonProps>;
  Spinner: ComponentType<SpinnerProps>;
  Progress: ComponentType<ProgressProps>;
}
type Size = ReturnType<typeof sizeOf>;
/** Chat retains the compact file chip from the Canvas v4 conversation hand-off. */
export const ChatAttachmentAppearance = createContext(false);
const Group = createContext<{ size: Size; cell: boolean; register: () => () => void } | null>(null);
const hidden = { "aria-hidden": true, accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" } as const;
const shrink = { flexShrink: 1, minWidth: 0, maxWidth: "100%" } as const;

export function createAttachment(skin: AttachmentSkin, { Button, Spinner, Progress }: AttachmentParts) {
  return function Attachment(props: AttachmentProps) {
    const { name, description, disabled, onPress, href, external, onRetry, onRemove, progress } = props;
    const group = useContext(Group);
    const size = props.tiny || props.small ? sizeOf(props) : group?.size ?? "default";
    const tiny = size === "tiny";
    const chat = useContext(ChatAttachmentAppearance) && tiny;
    const stacked = !!props.stacked && !tiny;
    const metric = chat ? skin.chat : skin.sizes[size];
    const state = stateOf(props);
    const words = statusWords(state, props.statusLabel, progress);
    const busy = state === "uploading" || state === "processing";
    const bar = state === "uploading" && Number.isFinite(progress) && !tiny;
    const indicator = `${props.statusLabel ?? status[state]} ${name}`;
    const line = description ?? words;
    const pressable = !!(href || onPress);
    const unavailable = disabled || traceLinkUnavailable(props);
    devWarn(!!external && !href, "[canvas] Attachment: external requires an href.");
    devWarn(!disabled && traceLinkUnavailable(props), "[canvas] Attachment: provide onPress for an in-app file link.");
    const extra = props.actions ?? [];
    const actions: AttachmentAction[] = [...extra];
    if (state === "error" && onRetry) actions.push({ icon: "refreshCw", label: props.retryLabel ?? `Retry ${name}`, onPress: onRetry });
    if (onRemove) actions.push({ icon: "x", label: props.removeLabel ?? `${state === "uploading" ? "Cancel uploading" : "Remove"} ${name}`, onPress: onRemove });
    const interactive = !disabled && ((!unavailable && pressable) || actions.some(a => !a.disabled));
    const register = group?.register;
    useEffect(() => interactive && register ? register() : undefined, [register, interactive]);
    const theme = useMaterialTheme({ static: true });
    const { tokens } = theme;
    const { hovered, target } = useHover(!!skin.hoverBrightness && pressable && !unavailable);
    const frame = useFocusFrame();
    const sizing = useSizing({ block: props.block || (group?.cell && !tiny) });
    const card = useAnatomyPart("Card"), media = useAnatomyPart("Media"), title = useAnatomyPart("Name");
    const detail = useAnatomyPart("Description"), cluster = useAnatomyPart("Actions");
    const removable = chat && !!onRemove;
    const height = removable ? 26 : metric.height;
    const border = removable && state !== "pending" ? 0 : 1;
    const corner = { borderRadius: metric.corner };
    const bodyStyle: ViewStyle = { flexDirection: stacked ? "column" : "row", alignItems: stacked ? "stretch" : "center",
      flexGrow: 1, minWidth: 0, flexShrink: 1, gap: metric.gap };
    const ink = state === "error" ? destructiveText(tokens) : tokens["subtle-foreground"];
    const glyphSize = removable ? 12 : metric.glyph;
    const kind = mediaOf(props);
    const thumb = kind !== "icon" && state !== "error";
    const mediaSize = chat ? glyphSize : metric.media;
    const content = <>
      <View ref={media?.ref} onLayout={media?.onLayout} style={[
        stacked ? { aspectRatio: 1 } : { width: mediaSize, height: mediaSize },
        { justifyContent: "center", alignItems: "center", overflow: "hidden" },
        chat ? null : { backgroundColor: innerFill(theme, "secondary"), borderRadius: metric.mediaCorner },
      ]}>
        {thumb ? <View style={[StyleSheet.absoluteFill, busy && { opacity: 0.5 }]}>
          {kind === "media" ? props.media : <Image source={typeof props.src === "number" ? props.src : { uri: props.src! }}
            width="100%" height="100%" cover alt={props.alt} {...(!props.alt && hidden)} />}
        </View> : !busy ? <Icon decorative {...{ [props.icon ?? "fileText"]: true }} size={glyphSize} color={ink} /> : null}
        {busy ? <View {...(bar ? hidden : {})}><Spinner small muted accessibilityLabel={indicator} /></View> : null}
      </View>
      <View style={{ flexShrink: 1, minWidth: 0, gap: 2, paddingHorizontal: stacked ? 4 : undefined }}>
        <Text ref={title?.ref} onLayout={title?.onLayout} numberOfLines={1} style={{ fontSize: metric.name, lineHeight: metric.line,
          fontWeight: chat ? "400" : "500", color: tokens.foreground }}>{name}</Text>
        {!tiny && !!line ? <Text ref={detail?.ref} onLayout={detail?.onLayout} numberOfLines={1}
          aria-live={state === "error" ? "polite" : undefined} accessibilityLiveRegion={state === "error" ? "polite" : undefined}
          style={[skin.description, { color: ink }]}>{line}</Text> : null}
        {bar ? <Progress small value={progress} accessibilityLabel={indicator} /> : null}
      </View>
    </>;
    const busyProps = { "aria-busy": busy || undefined, accessibilityState: { busy: busy || undefined, disabled: unavailable || undefined } };
    const label = props.openLabel ?? [`Open ${name}`, external && href && "opens in the browser", words].filter(Boolean).join(", ");
    const bodyHeight = chat ? metric.line : metric.media;
    const bodySlop = skin.minTarget ? Math.max(0, (skin.minTarget - bodyHeight) / 2) : undefined;
    return <AnatomyScope><View testID={props.testID} ref={card?.ref} onLayout={card?.onLayout} style={[sizing, shrink, props.style]}>
      <GlassSurface static layer="content" style={[corner, {
        minHeight: height, flexDirection: "row", alignItems: "center", gap: metric.gap,
        padding: metric.inset, ...(chat ? { paddingVertical: 0, paddingStart: 10 - border, paddingEnd: (actions.length ? 6 : 10) - border } : {}),
        borderWidth: border, borderColor: tokens.border, borderStyle: state === "pending" ? "dashed" : "solid",
        backgroundColor: chat ? tokens.secondary : tokens.card, opacity: disabled ? skin.disabledOpacity : 1,
      }, hovered && skin.hoverBrightness ? { filter: `brightness(${skin.hoverBrightness})` } : null, frame.ring()]}>
        {pressable ? <RippleClip shape={corner} hitSlop={bodySlop} style={{ flexGrow: 1, flexShrink: 1, minWidth: 0 }}>
          <Pressable {...target} {...frame.target} {...busyProps} accessibilityRole={href ? "link" : "button"}
            accessibilityLabel={label} aria-label={label} accessibilityHint={description} disabled={unavailable} focusable={!unavailable}
            {...(href && !unavailable ? { href, hrefAttrs: external ? { target: "_blank", rel: "noopener noreferrer" } : undefined } as PressableProps : {})}
            onPress={e => activateTraceLink(props, e)} hitSlop={bodySlop} android_ripple={surfaceRipple(tokens)}
            style={({ pressed }) => [bodyStyle, FOCUS_RESET, pressDim(pressed)]}>{content}</Pressable>
        </RippleClip> : <View {...busyProps} style={bodyStyle}>{content}</View>}
        {actions.length ? <View ref={cluster?.ref} onLayout={cluster?.onLayout} style={[{ flexDirection: "row", alignItems: "center", gap: chat ? 6 : 0 },
          stacked ? { position: "absolute", end: metric.inset + 4, top: metric.inset + 4 } : null]}>
          {actions.map((action, index) => {
            const glyph = <Icon decorative {...{ [action.icon]: true }} size={chat && action.icon === "x" ? 11 : chat ? 12 : 16} color={tokens["subtle-foreground"]} />;
            const inert = !!(disabled || action.disabled);
            const slop = Math.max(0, ((skin.minTarget ?? 0) - 12) / 2);
            return chat ? <Pressable key={action.label + index} accessibilityRole="button" accessibilityLabel={action.label}
              disabled={inert} focusable={!inert} onPress={action.onPress}
              hitSlop={{ top: slop, bottom: slop, left: 3, right: index === actions.length - 1 ? slop : 3 }}
              style={({ pressed }) => [pressDim(pressed), { opacity: action.disabled ? skin.disabledOpacity : undefined }]}>{glyph}</Pressable>
              : <Button key={action.label + index} ghost compactIcon accessibilityLabel={action.label} disabled={inert}
                onPress={action.onPress} iconLeft={glyph} />;
          })}
        </View> : null}
      </GlassSurface>
      {tiny && state === "error" ? <Text ref={detail?.ref} onLayout={detail?.onLayout} aria-live="polite" accessibilityLiveRegion="polite" style={[skin.notice, { color: ink }]}>{line}</Text> : null}
      {props.notice ? <Text style={[skin.notice, { color: ink }]}>{props.notice}</Text> : null}
    </View></AnatomyScope>;
  };
}

export function createAttachmentGroup(skin: AttachmentSkin) {
  return function AttachmentGroup({ children, wraps, end, plain, label = "Attached files", testID, style, ...sizes }: AttachmentGroupProps) {
    const size = sizeOf(sizes);
    const [count, setCount] = useState(0);
    const register = useCallback(() => { setCount(n => n + 1); return () => setCount(n => n - 1); }, []);
    const group = useMemo<NonNullable<React.ContextType<typeof Group>>>(() => ({ size, cell: !wraps, register }), [size, wraps, register]);
    const part = useAnatomyPart("Group");
    const fill = useFillStyle("AttachmentGroup");
    const gap = wraps && size === "tiny" ? 6 : 12;
    const cells = Children.map(children, child => {
      if (child == null) return null;
      const file: Partial<AttachmentProps> = isValidElement<AttachmentProps>(child) ? child.props : {};
      const cellSize = file.small || file.tiny ? sizeOf(file) : size;
      const cell = cellSize === "tiny" ? { maxWidth: skin.cell } : { width: file.stacked ? skin.imageCell : skin.cell };
      return <View {...LIST_ITEM} style={wraps ? shrink : cell}>{child}</View>;
    });
    return <Group.Provider value={group}><AnatomyScope><AnatomyPart part={part}>
      {wraps ? <LayoutAxisProvider value={ROW_AXIS}><View testID={testID} {...listProps({ label })}
        style={[fill, { flexDirection: "row", flexWrap: "wrap", gap, justifyContent: end ? "flex-end" : "flex-start" }, style]}>{cells}</View></LayoutAxisProvider>
        : <FadeScroller snaps plain={plain} interactive={count > 0} accessibility={listProps({ label })} gap={gap} testID={testID} style={[fill, style]}>{cells}</FadeScroller>}
    </AnatomyPart></AnatomyScope></Group.Provider>;
  };
}
