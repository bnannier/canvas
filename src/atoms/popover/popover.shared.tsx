import { useMaterialTheme } from "../../style/glass-surface/use-material-theme.js";
import { EscapeLayerProvider, useEscapeLayer } from "../../style/escape-layer.js";
import { cloneElement, isValidElement, useCallback, useContext, useEffect, useId, useRef, useState, type ReactElement, type ReactNode, type RefObject } from "react";
import { StyleSheet, type Text as RNText } from "react-native";
import { View, Text, useHoverOpening, useHoverCapable, devWarn, GlassSurface, AnchoredOverlay, useOverlayHost, useMeasuredWidth, usePopoverFocus, type StyleProp, type ViewStyle } from "../../style/index.js";
import { Button as WebButton } from "../button/button.js";
import { type PopoverSkin, type Placement } from "./popover.styles.js";
import * as s from "./popover.styles.js";
import { useOverlayAnchor, useOverlaySheet } from "../../style/anchored-overlay.js";
import type { ColorTokens } from "../../style/tokens.js";
import { EntranceReadinessContext } from "../../style/entrance-readiness.js";
import { OverlayScrollView } from "../../style/overlay-scroll.js";
import { moveAccessibilityFocus } from "../../style/accessibility-focus.js";
import { AnatomyScope, useAnatomyPart, type AnatomyTarget } from "../../style/anatomy.js";
import { useComposedRefs } from "../../style/use-composed-refs.js";

// The skin's beak (a View on the web, an Svg on iOS) registered as the anatomy Arrow part:
// the part's handlers go on the node the skin returns, which keeps its own positioning.
function withPart(node: ReactNode, part: AnatomyTarget | undefined): ReactNode {
  return part && isValidElement(node) ? cloneElement(node as ReactElement<{ ref?: unknown; onLayout?: unknown }>, { ref: part.ref, onLayout: part.onLayout }) : node;
}

// The floating card's panel: the node focus enters (usePopoverFocus), named a dialog by
// its title (or, with none, by its trigger's label) and described by its supporting line.
// Presented as a phone sheet it is a modal dialog: the sheet holds the focus and dims the
// page (src/style/anchored-overlay.tsx), so screen readers keep to it too (`aria-modal`).
// Anchored, it is a non-modal dialog, as the owner decided for the web (AO-2).
function PopoverFocusPanel({ focusRef, label, labelledBy, describedBy, scroll, children, previewing }: {
  previewing: boolean;
  focusRef: RefObject<View | null>;
  scroll?: boolean;
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  children: ReactNode;
}) {
  const ready = useContext(EntranceReadinessContext);
  const sheet = useOverlaySheet();
  const node = useRef<View | null>(null);
  const [attachment, setAttachment] = useState(0);
  const attach = useCallback((next: View | null) => {
    node.current = next;
    if (next === null) focusRef.current = null;
    else setAttachment(version => version + 1);
  }, [focusRef]);

  useEffect(() => {
    // The controller captures the opener on open, then focuses this same host
    // once its entrance and enclosing overlays have committed their layout.
    // Keep an attached session across a rehold: clearing it would restore focus
    // to the trigger during a refit. Actual host detachment still clears above.
    if (ready && node.current) focusRef.current = node.current;
  }, [ready, attachment, focusRef]);

  return <View style={scroll ? { flexShrink: 1 } : undefined} ref={attach} tabIndex={-1} role={previewing ? "group" : "dialog"} aria-modal={sheet || undefined} aria-label={label} aria-labelledby={labelledBy} aria-describedby={describedBy}>{children}</View>;
}

// The beak rides the edge facing the trigger on the side the card actually took: `top`
// prefers above and flips below without room, and the default flips above the same way.
function PopoverArrow({ skin, tokens, part }: { skin: PopoverSkin; tokens: ColorTokens; part?: AnatomyTarget }) {
  const { side, centerX, cardWidth } = useOverlayAnchor();
  const placement: Placement = side === "above" ? "top" : "bottom";
  return withPart(skin.arrow?.(tokens, placement, centerX != null && cardWidth != null ? { centerX, cardWidth } : undefined) ?? null, part);
}

// Shared Popover shell. The structure (a trigger paired with a floating card of
// rich content — a heading, supporting text, and an optional action), the public
// boolean-prop API, the placement precedence, the controlled/uncontrolled open
// state, the open/close handlers, the inline (always-visible) mode, and the
// floating-vs-inline overlay behavior all live here once. A platform file
// supplies only its skin (card shape/fill/border, heading/description type, and
// whether an anchor arrow is drawn) and calls createPopover.
//
// The floating card is an overlay surface: the open (triggered) card routes
// through AnchoredOverlay, so with an OverlayProvider mounted (an app root, or a
// docs example stage) it portals over the page anchored to the trigger with
// outside-tap dismissal, and with no provider it falls back to an inline card
// positioned absolutely below the trigger (the kit's pre-portal behavior). At the
// phone form factor a card that can close is presented as a sheet along the bottom
// of the window instead (the skin's `sheet`), as UIKit adapts a popover in compact
// width. The static `inline` mode is a plain in-flow panel and never portals.
//
// Axes:
//
// - Placement (pick one; default is `bottom`): `top` > `bottom`. `bottom` anchors the
//   card below the trigger and `top` above it; either flips to the other side when its
//   own lacks room and the other has more. The iOS beak rides the edge facing the
//   trigger on the side the card took.
//
// Content props:
//
// - `trigger`: label for the trigger Button (rendered as <Button outline small>).
// - `title`: the popover heading.
// - `description`: the supporting line beneath the title.
// - `children`: custom panel content (an input, a form row, any node), rendered
//   in the card body between the description and the action row. Composes with
//   the data-driven props — pass any subset of the four.
// - `actionLabel`: when set, renders a <Button primary small> action row.
//
// State:
//
// - `open` (default false, uncontrolled via the trigger): when true, the floating
//   card is shown at the trigger; when false, only the trigger renders.

export interface PopoverProps {
  /** Use the dense glass layer for option lists, with the same spacing. */
  dense?: boolean;
  /** An existing trigger to anchor against; omits the built-in trigger and wrapper. */
  anchorRef?: RefObject<View | null>;
  /** Explicit name for a panel with custom content. */
  accessibilityLabel?: string;
  /** Compact web application panel with an outside hairline and scrolling content. */
  compact?: boolean;
  /** Roomier compact-panel content inset. */
  comfortable?: boolean;
  /** Keep the card anchored on narrow windows instead of adapting to a sheet. */
  anchored?: boolean;
  /** Align the trailing edge of the card to its trigger. */
  alignEnd?: boolean;
  /** Floating card width, clamped inside the overlay outlet. */
  panelWidth?: number;
  /** Maximum height of the floating card; its compact contents scroll within it. */
  maxHeight?: number;
  /** Label for the built-in button or an element that keeps its own press handler and accessible name. */
  trigger?: string | ReactElement;
  /** Preview on hover or keyboard focus where the pointer can hover. Pressed-open cards keep their usual presentation. */
  opensOnHover?: boolean;
  /** Heading shown at the top of the floating card. */
  title?: string;
  /** Supporting line beneath the title. */
  description?: string;
  /** Custom panel content (an input, a form row, any node), rendered in the card body between the description and the action row. Composes with the data-driven props. */
  children?: ReactNode;
  /** When set, renders a primary action button at the bottom of the card. */
  actionLabel?: string;
  /** Anchor the card ABOVE the trigger (it flips below when the room above is short). Placement axis: `top` > `bottom`. */
  top?: boolean;
  /** Anchor the card BELOW the trigger, the default (it flips above when the room below is short). */
  bottom?: boolean;
  /**
   * Static mode: render the card on its own with no trigger button (an
   * always-visible inline panel). When set, the card is always shown and
   * `open` is ignored. With `top` or `bottom` it points its beak at what it belongs to
   * (below it with `top`, above it with `bottom`), from the end edge with `alignEnd`.
   */
  inline?: boolean;
  /** Controlled open state. Omit for uncontrolled (the trigger toggles it). */
  open?: boolean;
  /** Fired when the open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Outer layout composition only (width/flex within a parent), never a restyle hook. */
  style?: StyleProp<ViewStyle>;
}

// Placement precedence when more than one is passed: first match wins.
export function placementOf(p: PopoverProps): Placement {
  if (p.top) return "top";
  return "bottom";
}

/** Build a Popover component from a platform skin. */
/**
 * The components a Popover draws with that look different per platform. The web
 * builds are the defaults; the iOS and Android entries pass their own, so the docs'
 * platform columns render them truthfully (a device resolves them by platform either way).
 */
export interface PopoverParts {
  Button?: typeof WebButton;
}

export function createPopover(skin: PopoverSkin, parts: PopoverParts = {}) {
  const Button = parts.Button ?? WebButton;
  return function Popover(props: PopoverProps) {
    const { trigger, title, description, children, actionLabel, inline, onOpenChange, testID, style } = props;
    const layer = props.dense ? "dense" : "functional";
    const { tokens, surface } = useMaterialTheme({ layer, floating: true });
    const [internalOpen, setInternalOpen] = useState(false);
    // In static (inline) mode the card is always shown; otherwise it is
    // uncontrolled (the trigger toggles it) unless a controlled `open` is passed.
    const open = inline ? true : (props.open ?? internalOpen);
    const setOpen = (next: boolean) => {
      if (props.open === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    };
    const capable = useHoverCapable();
    const enabled = !!props.opensOnHover && capable && !inline && props.anchorRef == null;
    const hover = useHoverOpening({ enabled, open, onRequest: setOpen });
    const element = isValidElement(trigger);
    const triggerLabel = typeof trigger === "string" ? trigger : element ? "Popover" : "Open popover";
    devWarn(!!props.opensOnHover && props.anchorRef != null, "[canvas] Popover: opensOnHover needs a rendered trigger.");
    devWarn(element && !inline && !props.opensOnHover && props.open === undefined, "[canvas] Popover: an element trigger needs controlled open state or opensOnHover.");
    devWarn(element && !title && !props.accessibilityLabel, "[canvas] Popover: give an element trigger's panel a title or accessibilityLabel.");
    // Escape dismisses the floating card via browser Escape or native accessibility escape. An inline
    // panel is an always-visible surface, not a dismissable overlay, so it
    // never subscribes.
    const escapeScope = useEscapeLayer(open && !inline, () => setOpen(false));
    // A controlled `open` with no onOpenChange can never actually close: the card is
    // pinned open, content on the page rather than something the user opened.
    const dismissable = !hover.previewing && (props.open === undefined || onOpenChange !== undefined);
    // Move focus into the panel when the floating card opens and restore it to the
    // trigger on close. The panel sets no trap of its own, unlike Dialog: the anchored
    // card is non-modal, and the phone sheet's hold on the focus is AnchoredOverlay's.
    // Inline panels and cards pinned open are always-visible content, so they never
    // take focus.
    const panelRef = usePopoverFocus(open && !inline && dismissable);
    // Resolve the placement axis: the side of the trigger the card prefers.
    const placement = placementOf(props);

    // Match the floating card's min width to the trigger, measured off the wrapper
    // (the card portals out, so it never feeds back into this width). The wrapper
    // hugs the trigger, so its laid-out width is the trigger's box.
    const { width: triggerWidth, onLayout: onTriggerLayout } = useMeasuredWidth();
    const triggerRef = useRef<View>(null);
    const external = props.anchorRef != null;
    const anchor = props.anchorRef ?? triggerRef;
    const compact = !!props.compact && skin.compactCard != null;
    const panelWidth = props.panelWidth ?? skin.cardWidth;
    const panelStyle = [compact ? skin.compactCard!(tokens) : skin.card(tokens), { width: panelWidth }, props.maxHeight != null ? { maxHeight: props.maxHeight } : null, compact && props.comfortable ? { padding: 14 } : null];
    // The trigger Button itself, where focus returns when the card closes.
    const buttonRef = useRef<View>(null);
    // Natively the card is modal to VoiceOver and TalkBack while open, and they enter
    // it at its first line (the web's focus enters the panel itself, usePopoverFocus).
    const firstLineRef = useRef<RNText | null>(null);
    const host = useOverlayHost();
    // The panel's name and description: its title and supporting line, by id.
    const baseId = useId();
    const titleId = `${baseId}-title`;
    const descriptionId = `${baseId}-description`;
    // The anatomy parts a docs AnatomyProvider numbers (src/style/anatomy.tsx), in the
    // hand-off's order: Trigger, Panel, Arrow, Title, Description, Action. Taken before
    // the tree's AnatomyScope so the trigger and action Buttons and the caller's content
    // register nothing of their own. The Panel is a pass-through fill of the card
    // (GlassSurface has no ref; the floating card's is a non-scrolling decoration of it).
    const triggerPart = useAnatomyPart("Trigger");
    const panelPart = useAnatomyPart("Panel");
    const arrowPart = useAnatomyPart("Arrow");
    const titlePart = useAnatomyPart("Title");
    const descriptionPart = useAnatomyPart("Description");
    const actionPart = useAnatomyPart("Action");
    const titleRef = useComposedRefs<RNText>(firstLineRef, titlePart?.ref);
    const descriptionRef = useComposedRefs<RNText>(title == null ? firstLineRef : undefined, descriptionPart?.ref);
    const panelFill = panelPart ? <View ref={panelPart.ref} onLayout={panelPart.onLayout} pointerEvents="none" style={StyleSheet.absoluteFill} /> : null;

    // The card body (heading, supporting line, custom content, optional action),
    // shared by the static inline panel and the floating overlay card.
    const panelBody = (
      <>
        {title != null ? <Text ref={titleRef} onLayout={titlePart?.onLayout} nativeID={titleId} style={skin.title(tokens)}>{title}</Text> : null}
        {description != null ? <Text ref={descriptionRef} onLayout={descriptionPart?.onLayout} nativeID={descriptionId} style={skin.description(tokens)}>{description}</Text> : null}
        {children != null ? (
          // The custom-content slot, spaced from the title/description block above
          // it; when children are the panel's first content the margin is omitted.
          <View style={title != null || description != null ? [s.bodySlot, skin.sectionGap != null ? { marginTop: skin.sectionGap } : null] : null}>{children}</View>
        ) : null}
        {actionLabel != null ? (
          <View ref={actionPart?.ref} onLayout={actionPart?.onLayout} style={[s.actionRow, skin.sectionGap != null ? { marginTop: skin.sectionGap } : null]}>
            <Button primary small onPress={() => setOpen(false)}>
              {actionLabel}
            </Button>
          </View>
        ) : null}
      </>
    );

    // Static (inline) mode: an always-visible in-flow panel with no trigger,
    // arrow, or dismissal. It renders its own GlassSurface card directly rather
    // than through the anchored overlay. The `style` escape hatch composes its
    // outer layout.
    if (inline) {
      return (
        <AnatomyScope>
          <View testID={testID}>
            <View style={style}>
              <GlassSurface floating layer={layer} style={skin.card(tokens)}>{panelFill}{panelBody}</GlassSurface>
              {(props.top || props.bottom) && skin.arrow != null && (surface !== "glass" || skin.arrowUnderGlass) ? withPart(skin.arrow(tokens, placement, undefined, props.alignEnd), arrowPart) : null}
            </View>
          </View>
        </AnatomyScope>
      );
    }

    const floatingPanel = (
        <AnchoredOverlay
          dense={props.dense}
          onAccessibilityEscape={escapeScope.onAccessibilityEscape}
          open={open}
          onDismiss={() => setOpen(false)}
          triggerRef={anchor}
          cardWidth={panelWidth}
          alignEnd={props.alignEnd}
          ownsScroll={compact}
          above={placement === "top"}
          // At the phone form factor the card is a sheet (a card that can close).
          sheetStyle={props.anchored ? undefined : skin.sheet(tokens)}
          gap={compact ? 8 : skin.arrow != null && (surface !== "glass" || skin.arrowUnderGlass) ? skin.arrowGap ?? 4 : 4}
          cardStyle={[panelStyle, props.panelWidth == null ? { minWidth: triggerWidth } : null]}
          inlineStyle={s.cardFloating}
          decoration={<>{panelFill}{skin.arrow != null && (surface !== "glass" || skin.arrowUnderGlass) ? <PopoverArrow skin={skin} tokens={tokens} part={arrowPart} /> : null}</>}
          // A card pinned open skips the hosted dismiss backdrop (it would only block the page).
          dismissable={dismissable}
          preserveFocus={hover.previewing && !hover.cardFocused}
          panelEvents={enabled ? hover.card : undefined}
          onCardMount={() => moveAccessibilityFocus(firstLineRef.current)}
          returnFocusRef={external || element ? undefined : buttonRef}
        >
          <EscapeLayerProvider scope={escapeScope}>
          {/* The anchor beak, drawn only when the skin supplies one (iOS) and only in
              SOLID mode. Under glass the beak is intentionally omitted: a flat
              token-filled beak cannot match the Liquid Glass material (GlassView has no
              path mask to extend the material into a beak), and a beak-less floating
              rounded card is exactly how iOS 26 menus read. (It was previously clipped
              away by the GlassSurface clip box anyway; this makes the intent explicit.) */}
          {/* A focusable (tabIndex -1) container so opening the popover moves focus
              here and closing restores it to the trigger (usePopoverFocus). role
              "dialog" pairs with the trigger's aria-haspopup="dialog". */}
          <PopoverFocusPanel
            previewing={hover.previewing}
            focusRef={panelRef}
            scroll={compact}
            label={props.accessibilityLabel ?? (title == null ? triggerLabel : undefined)}
            labelledBy={props.accessibilityLabel == null && title != null ? titleId : undefined}
            describedBy={description != null ? descriptionId : undefined}
          >
            {compact ? <OverlayScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ gap: 2 }} bounces={false}>{panelBody}</OverlayScrollView> : panelBody}
          </PopoverFocusPanel>
        </EscapeLayerProvider>
        </AnchoredOverlay>
    );
    if (external) return <AnatomyScope>{floatingPanel}</AnatomyScope>;

    // Triggered mode: a trigger button plus a floating card. The open card routes
    // through AnchoredOverlay (mirroring Dropdown): with an OverlayProvider it
    // portals over the page anchored to the trigger, with outside-tap dismissal;
    // with no provider it falls back to the kit's pre-portal inline anchor
    // (`s.cardFloating`, absolute top:"100%" under the `relative` wrapper).
    // `self-start` keeps the trigger from stretching; `wrapperLifted` lifts the
    // whole overlay above later siblings in that no-provider fallback. The `style`
    // escape hatch composes the wrapper's outer layout.
    return (
      <AnatomyScope>
        <View
          ref={triggerRef}
          testID={testID}
          style={[s.wrapper, open && !host ? s.wrapperLifted : null, style]}
          onLayout={onTriggerLayout}
        >
          <View ref={triggerPart?.ref} onLayout={triggerPart?.onLayout} style={s.triggerWrap}
            onPointerDown={enabled ? hover.trigger.onPointerDown : undefined}
            onPointerUp={enabled ? hover.trigger.onPointerUp : undefined}
            onPointerCancel={enabled ? hover.trigger.onPointerCancel : undefined}
            onPointerEnter={enabled ? hover.trigger.onPointerEnter : undefined}
            onPointerLeave={enabled ? hover.trigger.onPointerLeave : undefined}
            onFocus={enabled ? hover.trigger.onFocus : undefined}
            onBlur={enabled ? hover.trigger.onBlur : undefined}
          >
            {element ? trigger : <Button ref={buttonRef} outline small expanded={open} haspopup="dialog" onPress={() => { if (!hover.previewing) setOpen(!open); }}>
              {trigger ?? "Open popover"}
            </Button>}
          </View>

          {/* The card prefers the placement's side and flips when it lacks room; the
              beak follows the side it took. */}
          {floatingPanel}
        </View>
      </AnatomyScope>
    );
  };
}
