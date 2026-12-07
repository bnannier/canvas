import { Children, type ReactNode } from "react";
import type { GestureResponderEvent, PressableProps } from "react-native";
import {
  View, Text, Pressable, useFillStyle, LayoutAxisProvider, CELL_AXIS, type LayoutStyle,
  GlassPane, isGlass, paneStyle, paneRipple, pressDim, surfaceRipple, RippleClip, cornerRadii, devWarn,
} from "../../style/index.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart, withPartLayout } from "../../style/anatomy.js";
import { useMessageSide } from "../../style/message-side.js";
import { InkProvider } from "../../style/ink.js";
import { useHover } from "../../style/hover.js";
import { useSeededMinTargetSlop } from "../../style/touch-target-seed.js";
import { useMaterialTheme } from "../../style/glass-surface/use-material-theme.js";
import { MaterialBehind } from "../../style/glass-surface/material-behind.js";
import { activateTraceLink, traceLinkUnavailable } from "../../style/trace-link.js";
import { GROUP_GAP, type BubbleIntent, type BubbleSkin } from "./bubble.styles.js";

export interface BubbleProps {
  /**
   * What was said. A string or number renders in the bubble's own body text, which the
   * reader can select; elements render as given, so text, a Button, a CodeBlock or a
   * Markdown reply compose inside one bubble.
   */
  children?: ReactNode;

  // Side.
  /**
   * The reader's own side: the box sits at the end of its row. A Message supplies the side to every bubble inside it. Outside a Message the default is start.
   */
  end?: boolean;

  // Intent (pick one). Precedence: primary > destructive > secondary > outline > ghost.
  // With none, the bubble takes its side's default look: the accent's soft wash on the
  // end side, a raised neutral fill on a hairline on the start side.
  /** The solid accent fill with its contrast ink. */
  primary?: boolean;
  /** The destructive wash and ink: a message that failed to send, or an error. */
  destructive?: boolean;
  /** The neutral fill. */
  secondary?: boolean;
  /** A hairline and no fill. */
  outline?: boolean;
  /**
   * No frame: no fill, no padding, no corners and no cap, so the content takes the whole
   * row. For a long Markdown reply.
   */
  ghost?: boolean;

  // Reactions.
  /**
   * Content that hangs over the bubble's edge: emoji, a count, a read receipt, an icon
   * Button, a Popover. It sits over the bottom edge at the bubble's end corner. The bubble
   * owns the overlap and the room it needs; never add a margin after it.
   */
  reactions?: ReactNode;
  /**
   * Names a set of emoji once (for example "Reactions: thumbs up, fire"). The slot becomes
   * one image with this name and its content is hidden from assistive technology. Leave it
   * out when the slot holds a Button or a Popover, which name themselves.
   */
  reactionsLabel?: string;
  /** Hang the reactions over the top edge. */
  reactionsTop?: boolean;
  /** Put the reactions at the bubble's start corner. */
  reactionsStart?: boolean;

  // Press.
  /**
   * Press handler. Alone it makes the whole bubble a button, for a suggested reply; with
   * `href` it receives the link's press first and may call `event.preventDefault()` to route
   * in the app. Its text is its name. Do not put another control inside a pressable bubble.
   */
  onPress?: (event: GestureResponderEvent) => void;
  /**
   * Makes the bubble a link: a real anchor on the web. Native platforms have no anchors, so
   * pair it with an `onPress` that navigates, or pass `external`.
   */
  href?: string;
  /** With `href`: open in the system browser on every platform, and say so in the accessible name. */
  external?: boolean;
  /** A pressable bubble that cannot be pressed: dimmed, announced as disabled. */
  disabled?: boolean;
  /**
   * Replaces a pressable bubble's composed accessible name (its text, then the external
   * note). A static bubble ignores it.
   */
  accessibilityLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

export interface BubbleGroupProps {
  /** Consecutive bubbles from one sender. Each keeps its own side. */
  children?: ReactNode;
  /** Names the run for a screen reader (for example "You said"); the group then takes the group role. */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

export function intentOf(p: BubbleProps): BubbleIntent {
  if (p.primary) return "primary";
  if (p.destructive) return "destructive";
  if (p.secondary) return "secondary";
  if (p.outline) return "outline";
  if (p.ghost) return "ghost";
  return "default";
}

export function createBubble(skin: BubbleSkin) {
  return function Bubble(props: BubbleProps) {
    const { children, reactions, reactionsTop, reactionsStart, reactionsLabel, href, external, onPress } = props;
    const onEnd = useMessageSide() ?? !!props.end;
    const intent = intentOf(props);
    const pressable = !!(href || onPress);
    const unavailable = traceLinkUnavailable(props);
    const disabled = !!props.disabled || unavailable;
    const filled = intent !== "outline" && intent !== "ghost";
    const theme = useMaterialTheme({ static: !pressable, layer: "content" });
    const { tokens } = theme;
    const fill = useFillStyle("Bubble");
    const { hovered, target } = useHover(pressable && skin.hoverBrightness != null);
    const slop = useSeededMinTargetSlop(pressable ? skin.minTarget : null);
    const boxPart = useAnatomyPart("Bubble");
    const contentPart = useAnatomyPart("Content");
    const reactionPart = useAnatomyPart("Reactions");
    const shape = skin.box(tokens, intent, onEnd);
    const painted = filled ? paneStyle(theme, shape) : shape;
    const plain = typeof children === "string" || typeof children === "number";
    const name = props.accessibilityLabel ?? (external && href && plain ? `${children}, opens in the browser` : undefined);
    devWarn(!!external && !href, "[canvas] Bubble: external needs href.");
    devWarn(unavailable, "[canvas] Bubble: pair an internal href with onPress for native navigation.");
    devWarn(!!external && !!href && !plain && !name, "[canvas] Bubble: label an external link with its destination and 'opens in the browser'.");
    const content = (
      <>
        {filled && <GlassPane static={!pressable} layer="content" shape={shape} tint={skin.tint(tokens, intent, onEnd)} brand={skin.brand(tokens, intent)} />}
        <MaterialBehind rendered={filled && isGlass(theme)}>
          <InkProvider ink={skin.ink(tokens, intent)}>
            <LayoutAxisProvider value={CELL_AXIS}>
              <AnatomyPart part={contentPart}>
                {Children.map(children, child => typeof child === "string" || typeof child === "number"
                  ? <Text selectable={!pressable} style={skin.body(tokens, intent)}>{child}</Text>
                  : child)}
              </AnatomyPart>
            </LayoutAxisProvider>
          </InkProvider>
        </MaterialBehind>
      </>
    );
    const box = pressable ? (
      <RippleClip shape={cornerRadii(shape)} hitSlop={slop.hitSlop} {...target}>
        <Pressable ref={boxPart?.ref} onLayout={withPartLayout(boxPart, slop.onLayout)} hitSlop={slop.hitSlop}
          accessibilityRole={href ? "link" : "button"} accessibilityLabel={name} aria-label={name}
          disabled={disabled} focusable={!disabled} accessibilityState={{ disabled }} aria-disabled={disabled}
          {...(href && !disabled ? { href, hrefAttrs: external ? { target: "_blank", rel: "noopener noreferrer" } : undefined } as PressableProps : {})}
          onPress={disabled ? undefined : event => href ? activateTraceLink(props, event) : onPress?.(event)}
          android_ripple={paneRipple(theme, surfaceRipple(tokens))}
          style={({ pressed }) => [painted, pressDim(pressed), disabled ? { opacity: skin.disabledOpacity } : null,
            hovered && !disabled && skin.hoverBrightness ? { filter: `brightness(${skin.hoverBrightness})` } : null]}>
          {content}
        </Pressable>
      </RippleClip>
    ) : <View {...boxPart} style={painted}>{content}</View>;
    const reactionContent = typeof reactions === "string" || typeof reactions === "number"
      ? <Text style={[skin.reactionText, { color: tokens.foreground, backgroundColor: tokens.secondary }]}>{reactions}</Text>
      : reactions;
    const reaction = reactions != null && (
      <View {...reactionPart} accessible={!!reactionsLabel} role={reactionsLabel ? "img" : undefined}
        accessibilityLabel={reactionsLabel} aria-label={reactionsLabel}
        style={[{ zIndex: 1, alignSelf: reactionsStart ? "flex-start" : "flex-end" },
          reactionsTop ? { marginBottom: -skin.reactions.overlap } : { marginTop: -skin.reactions.overlap },
          reactionsStart ? { marginStart: skin.reactions.inset } : { marginEnd: skin.reactions.inset }]}>
        {reactionsLabel ? <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{reactionContent}</View> : reactionContent}
      </View>
    );
    return (
      <AnatomyScope>
        <View style={[fill, skin.row(onEnd, intent === "ghost"), props.style]} testID={props.testID}>
          <View style={[{ minWidth: 0, flexShrink: 1 }, intent === "ghost" && { flexGrow: 1 }]}>
            {reactionsTop && reaction}
            {box}
            {!reactionsTop && reaction}
          </View>
        </View>
      </AnatomyScope>
    );
  };
}

/** A closely spaced run of bubbles, optionally named for its sender. */
export function BubbleGroup({ children, accessibilityLabel, style, testID }: BubbleGroupProps) {
  return (
    <View role={accessibilityLabel ? "group" : undefined} accessibilityLabel={accessibilityLabel} aria-label={accessibilityLabel}
      style={[useFillStyle("BubbleGroup"), { gap: GROUP_GAP }, style]} testID={testID}>
      <LayoutAxisProvider value={CELL_AXIS}>{children}</LayoutAxisProvider>
    </View>
  );
}
