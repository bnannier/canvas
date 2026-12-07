import { useMaterialTheme } from "../../style/glass-surface/use-material-theme.js";
import { EscapeLayerProvider, useEscapeLayer } from "../../style/escape-layer.js";
import { MENU_CHOICE } from "../../style/menu-choice-role.js";
import { useHover } from "../../style/hover.js";
import { useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { Linking, StyleSheet, type GestureResponderEvent } from "react-native";
import { GlassSurface } from "../../style/glass-surface/glass-surface.js";
import { View, Pressable, Text, useHugStyle, AnchoredOverlay, useOverlayHost, useMeasuredWidth, RippleClip, cornerRadii, type StyleProp, type ViewStyle, withInnerFill } from "../../style/index.js";
import { OverlayScrollView } from "../../style/overlay-scroll.js";
import { useRowFocus, type RowFocusProps } from "../../style/use-row-focus.js";
import { Button as WebButton } from "../button/button.js";
import { Icon, type IconName } from "../icon/icon.js";
import { wrapper, wrapperLifted, customTrigger, type DropdownSkin } from "./dropdown.styles.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart, type AnatomyTarget } from "../../style/anatomy.js";
import { useComposedRefs } from "../../style/use-composed-refs.js";
import { browserOwnsClick } from "../../style/link-press.js";

// Shared Dropdown shell. The structure (the trigger plus a floating menu of
// action rows, each with an optional leading icon glyph, a label, and an
// optional trailing keyboard shortcut, with hairline separators between groups
// and red-tinted destructive rows), the public boolean-prop API, the
// controlled/uncontrolled open state, the trigger/select close handlers, the
// outside-tap dismissal, the disabled handling, and accessibility all live
// here once. A platform file supplies only its skin (the menu card shape/fill/
// border, the separators, the row sizing, and the press feedback) and calls
// createDropdown.
//
// The trigger defaults to an outline button labelled by `trigger`. Pass
// `children` to supply a CUSTOM trigger instead (e.g. an avatar account chip in
// a topbar): the children render in place of the button, inside a Pressable that
// toggles the menu. Either way the menu rows still come from `items`.
//
// Overlay note: the open menu renders through AnchoredOverlay. When an
// OverlayProvider is mounted (an app root, or a docs example stage) the menu is
// portaled over the page, anchored below the trigger, and a tap anywhere off it
// dismisses it — identically on iOS, Android, and web, with no Platform.OS branch
// and no position:fixed. With no provider it falls back to an inline card
// positioned absolutely below the trigger (the kit's pre-portal behavior).
//
// There are no visual style axes on the menu itself, so there is no boolean-prop
// precedence to resolve; the per-item `destructive` flag is the only variant and
// it is scoped to its own row.

export interface DropdownItem {
  label: string;
  /** Destination rendered as a real anchor on the web. Native apps navigate through `onSelect`. */
  href?: string;
  /** Open the href outside the app after onSelect. The row announces the destination and shows an arrow. */
  external?: boolean;
  /** Stable stored value for command or project selection. */
  value?: string;
  /** Muted second line under the label. */
  description?: string;
  /** Muted trailing detail, such as a project count. */
  detail?: string;
  /** Selection state for a mutually exclusive menu choice. */
  selected?: boolean;
  /** Section heading immediately before this item. */
  sectionBefore?: string;
  /** Keep the menu open after this command, such as refreshing its contents. */
  keepOpen?: boolean;
  /** Optional leading Canvas glyph rendered before the label, named from the kit
   *  icon set (e.g. `"user"`, `"settings"`, `"logOut"`). Rendered through the
   *  `Icon` atom, tinted to match the row (destructive rows go red). */
  icon?: IconName;
  /** App-owned decorative mark in a 20 px box. It takes precedence over the glyph and stays beside the selected check. */
  mark?: ReactNode;
  /** Optional trailing keyboard shortcut, right-aligned and muted. */
  shortcut?: string;
  /** Red-tinted row for destructive actions (e.g. Delete). */
  destructive?: boolean;
  /** Inert row: skips onSelect and shows the platform's disabled look (the web's muted ink, a dim on iOS and Android). */
  disabled?: boolean;
  /** Draw a hairline separator above this row to start a new group. */
  separatorBefore?: boolean;
  /** The row opens a submenu: a trailing chevron hint (the row's `onSelect` opens it). */
  submenu?: boolean;
}

export interface DropdownProps {
  /** Use an existing trigger without adding a trigger or layout wrapper. */
  anchorRef?: RefObject<View | null>;
  /** Explicit accessible name for the menu. */
  accessibilityLabel?: string;
  /** Exact compact web application menu frame and row metrics. */
  compact?: boolean;
  /** Preserve resting row fill and opacity during a press. */
  steadyPress?: boolean;
  /** Width of the floating menu, clamped inside the overlay outlet. */
  menuWidth?: number;
  /** Height cap for the compact menu's scrolling contents. */
  maxHeight?: number;
  /** Muted footnote separated from menu commands by a hairline. */
  note?: ReactNode;
  /** Label for the default outline trigger button. Omit when supplying a custom
   *  trigger via `children`. */
  trigger?: string;
  /** A custom trigger rendered in place of the default outline button, e.g. an
   *  avatar account chip. It is wrapped in a Pressable that toggles the menu;
   *  the menu itself still comes from `items`. */
  children?: ReactNode;
  /** Accessible name of a custom trigger. On a default trigger it applies when it
   * contains the visible button text (case-insensitively). */
  triggerLabel?: string;
  /** Optional muted section heading rendered above the rows (e.g. "Actions"). */
  label?: string;
  /** Identity header title, rendered in the popover foreground ABOVE everything
   *  else in the menu (an account name over its email, say). Pair it with
   *  `description`; passing neither omits the header block entirely. */
  title?: string;
  /** Identity header second line, muted, under `title`. */
  description?: string;
  /** The menu rows, top to bottom. */
  items: DropdownItem[];
  /** Align the menu's TRAILING edge with the trigger's trailing edge instead of
   *  the leading edge (the default). For a trigger parked at the end of a bar,
   *  where a leading-aligned menu would run off the surface. Logical, so a
   *  right-to-left locale mirrors it. */
  alignEnd?: boolean;
  /** Dimmed, inert trigger: the menu never opens and the press is a no-op. */
  disabled?: boolean;
  /**
   * Draw the menu open and in flow under the trigger instead of floating it over the
   * page: a specimen of the menu for a docs page or an empty state. The trigger reads as
   * expanded and the press is inert, a row still fires `onSelect`, and nothing dismisses
   * the card, so `open` and `onOpenChange` have no effect. `alignEnd` lines the card up
   * with the trigger's trailing edge, as it does for the floating card.
   */
  inline?: boolean;
  /** Controlled open state. Omit for uncontrolled (the trigger opens/closes it). */
  open?: boolean;
  /** Fired when the open state changes (trigger press, select, etc.). */
  onOpenChange?: (open: boolean) => void;
  /** Fired with the selected item, its index, and the press event when available. */
  onSelect?: (item: DropdownItem, index: number, event?: GestureResponderEvent) => void;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Outer layout composition only (width/flex within a parent), never a restyle hook. */
  style?: StyleProp<ViewStyle>;
}

// The menu's width floor. A menu under a small trigger (e.g. an outline button)
// stays at least this wide; a wider trigger (an account chip) sets the width.
const MENU_MIN_WIDTH = 200;

// The inline-fallback anchor: with no OverlayProvider mounted the menu renders in
// place, absolutely positioned below the trigger (the kit's pre-portal behavior).
// With a provider, AnchoredOverlay positions the card over the page and adds the
// outside-tap dismiss backdrop instead. The skin owns the card's shape/fill/
// shadow; this owns the inline anchoring.
//
// `start`/`end` (never left/right) so the alignment is LOGICAL: the wrapper
// shrink-wraps the trigger, so pinning the card's start edge lines it up with the
// trigger's leading edge and pinning its end edge lines up the trailing edges,
// mirrored automatically in a right-to-left locale.
// The inline anchors take their standoff from the skin (Dark Factory's 8 on the web,
// the native menus' 4, the native account pill's 6), with no caller-facing spacing
// prop. start/end stay logical for RTL.
const menuAnchor = (gap: number): ViewStyle => ({ position: "absolute", top: "100%", start: 0, zIndex: 50, marginTop: gap });
const menuAnchorEnd = (gap: number): ViewStyle => ({ position: "absolute", top: "100%", end: 0, zIndex: 50, marginTop: gap });

/** Build a Dropdown component from a platform skin. */
/**
 * The components a Dropdown draws with that look different per platform. The web
 * builds are the defaults; the iOS and Android entries pass their own, so the docs'
 * platform columns render them truthfully (a device resolves them by platform either way).
 */
export interface DropdownParts {
  Button?: typeof WebButton;
}

export function createDropdown(skin: DropdownSkin, parts: DropdownParts = {}) {
  const Button = parts.Button ?? WebButton;

  interface MenuRowProps {
    item: DropdownItem;
    compact?: boolean;
    steadyPress?: boolean;
    focusProps: RowFocusProps;
    onSelect: (event?: GestureResponderEvent) => void;
    ripple: { color: string; borderless: boolean } | undefined;
    /** The menu holds a selected choice, so a glyphless row keeps the check's column. */
    choiceColumn: boolean;
    /** The anatomy part this row draws (the first Item or Destructive item), if any. */
    part?: AnatomyTarget;
    /** The anatomy Shortcut part, on the first row that shows one. */
    shortcutPart?: AnatomyTarget;
  }

  // One menu row, its own component so the web's hover wash has a hook per row. A
  // disabled row is inert and takes the skin's disabled look: the web's muted ink, or
  // the platform's dim.
  function MenuRow({ item, compact, steadyPress, focusProps, onSelect, ripple, choiceColumn, part, shortcutPart }: MenuRowProps) {
    const theme = useMaterialTheme({ layer: "dense" });
    const { tokens, dark } = theme;
    const disabled = !!item.disabled;
    const muted = disabled && skin.disabledRow.muted;
    const external = item.external && item.href != null;
    const name = external || item.description != null || item.detail != null ? [item.label, item.detail, item.description, external && "opens in the browser"].filter(Boolean).join(", ") : undefined;
    const { hovered, target } = useHover(skin.itemHover != null && !disabled);
    const mark = skin.selectedMark;
    const checked = mark != null && !!item.selected && !muted;
    // The roving focus hands the row a fresh ref each render, so the composed ref detaches
    // and re-attaches the row; the part measures again on each attach to stay registered.
    const partRef = useMemo(() => part && ((node: View | null) => {
      part.ref(node);
      if (node) part.onLayout();
    }), [part]);
    const rowRef = useComposedRefs<View>(focusProps.ref, partRef);
    const anchor = !disabled && item.href != null ? { href: item.href, hrefAttrs: external ? { target: "_blank", rel: "noopener noreferrer" } : undefined } : null;
    return (
      <Pressable
        {...(focusProps as object)}
        {...anchor}
        ref={rowRef}
        onLayout={part?.onLayout}
        {...target}
        style={({ pressed }) => [
          skin.itemRow,
          checked ? withInnerFill(theme, mark!.wash(tokens), "firm") : null,
          compact ? skin.reference?.row : null,
          compact && item.description ? { paddingVertical: 7 } : null,
          hovered && skin.itemHover ? withInnerFill(theme, skin.itemHover(tokens), "firm") : null,
          // iOS/web tint the row on press here; Android uses the ripple instead.
          !steadyPress && skin.itemPressed != null && pressed ? withInnerFill(theme, skin.itemPressed(tokens), "firm") : null,
          !steadyPress && skin.pressedOpacity != null && pressed ? { opacity: skin.pressedOpacity } : null,
          disabled && skin.disabledRow.opacity !== 1 ? { opacity: skin.disabledRow.opacity } : null,
        ]}
        onPress={disabled ? undefined : onSelect}
        disabled={item.disabled}
        android_ripple={ripple}
        accessibilityRole={item.selected == null ? "menuitem" : "radio"}
        role={item.selected == null ? "menuitem" : MENU_CHOICE}
        accessibilityState={{ disabled: item.disabled, checked: item.selected }}
        aria-checked={item.selected}
        accessibilityLabel={name}
        aria-label={name}
        aria-disabled={item.disabled}
      >
        {checked ? (
          <Icon check color={mark!.color(tokens)} size={mark!.size} decorative />
        ) : item.mark == null && item.icon ? (
          <Icon {...{ [item.icon]: true }} destructive={item.destructive && !muted} muted={muted} color={skin.iconColor && !item.destructive && !muted ? skin.iconColor(tokens) : undefined} size={skin.iconSize} decorative />
        ) : mark != null && choiceColumn ? (
          <View style={{ width: mark.size }} />
        ) : null}
        {item.mark != null ? (
          <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 20, height: 20, justifyContent: "center", alignItems: "center" }}>
            {item.mark}
          </View>
        ) : null}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Text style={[compact ? skin.reference!.label : skin.itemTextType, { flex: 1 }, muted ? { color: tokens["muted-foreground"] } : item.selected && mark == null ? { color: tokens.action ?? tokens.primary } : skin.itemTextColor(tokens, dark, !!item.destructive)]}>{item.label}</Text>
            {item.detail ? <Text style={compact ? skin.reference!.detail(tokens) : skin.shortcut(tokens)}>{item.detail}</Text> : null}
          </View>
          {item.description ? <Text style={compact ? skin.reference!.description(tokens) : skin.menuHeaderDescription(tokens)}>{item.description}</Text> : null}
        </View>
        {item.shortcut ? (
          <Text ref={shortcutPart?.ref} onLayout={shortcutPart?.onLayout} style={skin.shortcut(tokens)}>
            {item.shortcut}
          </Text>
        ) : null}
        {external || item.submenu ? <Icon arrowUpRight={external} chevronRight={!external} color={(skin.shortcut(tokens).color as string | undefined) ?? tokens["muted-foreground"]} size={skin.submenuSize} decorative /> : null}
      </Pressable>
    );
  }

  return function Dropdown(props: DropdownProps) {
    const { trigger, children, triggerLabel, label, title, description, items, open: openProp, onOpenChange, onSelect, alignEnd, disabled, testID, style } = props;
    const theme = useMaterialTheme({ layer: "dense" });
    const { tokens } = theme;
    // HUG: the trigger keeps its content width inside a stretching Column.
    const hug = useHugStyle();
    // Uncontrolled by default (Headless-UI style): the trigger opens/closes the
    // menu and a select closes it; a controlled `open` prop overrides this.
    const [internalOpen, setInternalOpen] = useState(false);
    // A disabled Dropdown is closed, full stop: the trigger is inert AND a
    // controlled `open` cannot force the menu out of a disabled control.
    const inline = !!props.inline;
    const open = inline || (!disabled && (openProp ?? internalOpen));
    const setOpen = (next: boolean) => {
      if (disabled || inline) return;
      if (openProp === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    };
    // The identity header (title over description) sits above the section label
    // and the rows. It is a GROUP, never a menu item: `group` is a valid child of
    // `menu`, so assistive tech reads the two lines as one named node instead of
    // the loose anonymous text they would otherwise be, while staying
    // unfocusable, so the roving-focus item count is still items.length.
    const hasHeader = title != null || description != null;
    const headerName = [title, description].filter((line) => line != null).join(", ");
    // The menu's own accessible name. A card with an identity header is named by
    // that header's title (the account name is what a user calls that menu), and
    // otherwise by the muted section label. With neither, the name is left to the
    // platform's own computation rather than invented here.
    const menuName = props.accessibilityLabel ?? title ?? description ?? label;

    // Escape dismisses the open menu via browser Escape or native accessibility escape.
    // The inline specimen has nothing to dismiss, so it never claims the Escape key.
    const escapeScope = useEscapeLayer(open && !inline, () => setOpen(false));

    // The WAI-ARIA menu pattern (src/style/use-row-focus.ts): the rows are one tab stop
    // the arrows, Home and End move among, Enter and Space activate the focused row,
    // and focus enters at the first enabled row when the CARD MOUNTS, not when `open`
    // flips: on the hosted (portaled) path AnchoredOverlay holds the card back until it
    // has measured the trigger, and the overlay's mount callback fires on both paths at
    // the one moment the rows exist. Natively the screen reader moves in instead. Tab
    // out of the menu closes it (`dismissOnTab`), and the overlay gives focus back to
    // the trigger control on every close path when the close orphaned it.
    const rows = useRowFocus(items.length);
    const focusFirstItem = () => {
      const first = items.findIndex((it) => !it.disabled);
      rows.enter(first >= 0 ? first : 0);
    };

    // Match the menu width to the trigger (and let longer rows grow past it), so a
    // wide trigger like a topbar account chip gets a menu of the same width.
    // Measured via the wrapper's layout; the menu is absolute, so it never feeds
    // back into this width.
    const { width: triggerWidth, onLayout: onTriggerLayout } = useMeasuredWidth();
    // The wrapper tightly wraps the trigger (the menu portals out when hosted), so
    // measuring it gives the trigger's box for anchoring the floating card.
    const triggerRef = useRef<View>(null);
    const external = props.anchorRef != null;
    const anchor = props.anchorRef ?? triggerRef;
    const compact = !!props.compact && skin.reference != null;
    const panelShape = compact ? skin.reference!.card(tokens) : skin.menuCard(tokens);
    const labelStyle = compact ? skin.reference!.section(tokens) : skin.menuLabel(tokens);
    // The trigger control itself, where focus returns on close.
    const controlRef = useRef<View>(null);
    const host = useOverlayHost();
    // The anatomy parts a docs AnatomyProvider numbers (src/style/anatomy.tsx), in the
    // hand-off's order: Trigger, Menu, Section label, Item, Shortcut, Destructive item.
    // Taken before the tree's AnatomyScope so the trigger Button and the rows' Icons
    // register nothing of their own. The Menu is a pass-through fill of the card
    // (GlassSurface has no ref; the floating card's is a non-scrolling decoration of it);
    // Item, Shortcut and Destructive item go on the first row of each kind.
    const triggerPart = useAnatomyPart("Trigger");
    const menuPart = useAnatomyPart("Menu");
    const sectionPart = useAnatomyPart("Section label");
    const itemPart = useAnatomyPart("Item");
    const shortcutPart = useAnatomyPart("Shortcut");
    const destructivePart = useAnatomyPart("Destructive item");
    const firstItem = items.findIndex((item) => !item.destructive);
    const firstDestructive = items.findIndex((item) => item.destructive);
    const firstShortcut = items.findIndex((item) => item.shortcut);
    const firstSection = items.findIndex((item) => item.sectionBefore);
    const sectionAnatomy = { ref: sectionPart?.ref, onLayout: sectionPart?.onLayout };
    const menuFill = menuPart ? <View ref={menuPart.ref} onLayout={menuPart.onLayout} pointerEvents="none" style={StyleSheet.absoluteFill} /> : null;
    const customTriggerRef = useComposedRefs<View>(controlRef, triggerPart?.ref);

    const ripple = skin.ripple ? skin.ripple(tokens) : undefined;

    // A menu holding a selected choice keeps the check's column on its glyphless rows.
    const choiceColumn = items.some((item) => !!item.selected);
    const menuBody = (
            <RippleClip shape={cornerRadii(panelShape)} style={{ alignSelf: "stretch" }}>
            {/* An unnamed menu is announced as a bare "menu"; naming it from the
                header (or the section label) is what tells a screen-reader user
                WHICH menu opened. RNW forwards neither accessibilityLabel nor the
                role's own name, so both aliases are set, per the kit's dual-a11y
                contract. */}
            <View accessibilityRole="menu" role="menu" accessibilityLabel={menuName} aria-label={menuName} style={skin.rowGap ? { gap: skin.rowGap } : undefined}>
            {hasHeader ? (
              <View style={skin.menuHeader} role="group" accessibilityLabel={headerName} aria-label={headerName}>
                {title != null ? <Text style={skin.menuHeaderTitle(tokens)}>{title}</Text> : null}
                {description != null ? <Text style={skin.menuHeaderDescription(tokens)}>{description}</Text> : null}
              </View>
            ) : null}
            {/* The card's own hairline closes the header block off from what
                follows (Android's M3 skin declares no separator, so there the
                header's padding does the separating). */}
            {hasHeader && skin.separator ? <View style={skin.separator(tokens)} /> : null}
            {label ? (
              <Text {...sectionAnatomy} style={labelStyle}>
                {label}
              </Text>
            ) : null}
            {items.map((item, index) => {
              const selectItem = (event?: GestureResponderEvent) => {
                if (item.href != null && event && browserOwnsClick(event)) return;
                onSelect?.(item, index, event);
                if (item.external && item.href != null) {
                  event?.preventDefault();
                  void Linking.openURL(item.href);
                }
                if (!item.keepOpen) setOpen(false);
              };
              const focusProps = rows.rowProps(index, () => { if (!item.disabled) selectItem(); }, !item.disabled && item.href != null);
              return (
              <View key={item.value ?? `${item.label}-${index}`} style={item.sectionBefore ? { gap: skin.rowGap } : undefined}>
                {item.sectionBefore ? <Text {...(!label && index === firstSection ? sectionAnatomy : null)} style={labelStyle}>{item.sectionBefore}</Text> : null}
                {item.separatorBefore && skin.separator ? (
                  <View style={skin.separator(tokens)} />
                ) : null}
                <MenuRow item={item} compact={compact} steadyPress={props.steadyPress} focusProps={focusProps} onSelect={selectItem} ripple={ripple} choiceColumn={choiceColumn} part={index === firstItem ? itemPart : index === firstDestructive ? destructivePart : undefined} shortcutPart={index === firstShortcut ? shortcutPart : undefined} />
              </View>
              );
            })}
            {props.note ? <View style={compact ? skin.reference!.note(tokens) : undefined}><Text style={compact ? skin.reference!.noteText(tokens) : skin.menuHeaderDescription(tokens)}>{props.note}</Text></View> : null}
            </View>
            </RippleClip>
    );
    const floatingMenu = (
        <AnchoredOverlay
          onAccessibilityEscape={escapeScope.onAccessibilityEscape}
          open={open}
          onDismiss={() => setOpen(false)}
          triggerRef={anchor}
          gap={skin.menuGap}
          cardWidth={props.menuWidth}
          ownsScroll={compact}
          cardStyle={[panelShape, props.menuWidth == null ? { minWidth: Math.max(triggerWidth, MENU_MIN_WIDTH) } : { width: props.menuWidth }, props.maxHeight != null ? { maxHeight: props.maxHeight } : null]}
          inlineStyle={alignEnd ? menuAnchorEnd(skin.menuGap) : menuAnchor(skin.menuGap)}
          // A menu is a card of action rows, so under glass it takes the DENSE
          // layer: the material under the model's densest tint, so the rows a user
          // reads and picks from stay legible (the functional layer's sheer tint let
          // the page's own rules and rows read straight between the items) while the
          // card still refracts the page at its rim.
          dense
          // Same logical alignment on the hosted path: the portal places the card
          // by the trigger's trailing edge instead of its leading one, mirrored
          // in a right-to-left layout (the overlay follows the app's direction).
          alignEnd={alignEnd}
          // A controlled `open` with no onOpenChange can never actually close, so
          // the hosted dismiss backdrop is skipped (it would only block the page).
          dismissable={openProp === undefined || onOpenChange !== undefined}
          // The card is where the rows live, so its mount is when focus can move
          // into them: on the portaled path that is a measurement later than the
          // open itself.
          onCardMount={focusFirstItem}
          dismissOnTab
          returnFocusRef={external ? undefined : controlRef}
          decoration={menuFill}
        >
          <EscapeLayerProvider scope={escapeScope}>
            {/* role="menu" gives the menuitem rows a valid ARIA parent; without it
                each menuitem is orphaned and web SRs/validators flag it. The RippleClip
                parent clips the Android bounded-ripple rows to the menu card's rounded
                corners (a no-op on iOS/web; the card itself keeps no overflow). */}
            {compact ? <OverlayScrollView style={{ flexShrink: 1 }} bounces={false}>{menuBody}</OverlayScrollView> : menuBody}
        </EscapeLayerProvider>
        </AnchoredOverlay>
    );
    if (external) return <AnatomyScope>{floatingMenu}</AnatomyScope>;

    // The inline specimen: the card in flow, the skin's own standoff under the trigger, on
    // the same dense layer and in the same shape as the floating card. The trigger's press
    // goes through `setOpen`, which the specimen ignores.
    const inlineMenu = (
      <GlassSurface layer="dense" style={[panelShape, props.menuWidth == null ? { minWidth: Math.max(triggerWidth, MENU_MIN_WIDTH) } : { width: props.menuWidth }]}>
        {menuFill}
        {compact ? <OverlayScrollView style={props.maxHeight != null ? { maxHeight: props.maxHeight } : undefined} bounces={false}>{menuBody}</OverlayScrollView> : menuBody}
      </GlassSurface>
    );

    return (
      // self-start keeps the trigger from stretching; relative anchors the inline
      // fallback menu. The specimen stacks the trigger over its card instead.
      <AnatomyScope>
        <View
          ref={triggerRef}
          testID={testID}
          style={inline ? [{ gap: skin.menuGap, alignItems: alignEnd ? "flex-end" : "flex-start" }, hug, style] : [wrapper, open && !host ? wrapperLifted : null, hug, style]}
          onLayout={onTriggerLayout}
        >
          {children != null ? (
            <Pressable
              ref={customTriggerRef}
              onLayout={triggerPart?.onLayout}
              // Custom content can contain its own native material. Its owner
              // handles disabled ink in glass mode; never fade that whole subtree.
              style={[customTrigger, disabled && theme.surface !== "glass" ? { opacity: skin.disabledOpacity } : null]}
              onPress={disabled ? undefined : () => setOpen(!open)}
              disabled={disabled}
              accessibilityRole="button"
              // The name belongs on the button itself: a name computed from contents
              // reads the trigger's own text nodes back to back and picks up the
              // labels of anything nested inside it.
              accessibilityLabel={triggerLabel}
              aria-label={triggerLabel}
              accessibilityState={{ expanded: open, disabled: !!disabled }}
              // RNW forwards neither accessibilityState nor aria-haspopup; alias both.
              aria-expanded={open}
              aria-disabled={disabled ? true : undefined}
              {...{ "aria-haspopup": "menu" }}
            >
              {children}
            </Pressable>
          ) : (
            <AnatomyPart part={triggerPart}>
              <Button
                ref={controlRef}
                outline={skin.trigger.outline}
                secondary={skin.trigger.secondary}
                small
                selected={skin.trigger.chevron ? open : undefined}
                iconRight={skin.trigger.chevron ? <Icon chevronDown decorative size={14} /> : undefined}
                accessibilityLabel={trigger && triggerLabel?.toLowerCase().includes(trigger.toLowerCase()) ? triggerLabel : undefined}
                expanded={open}
                haspopup="menu"
                disabled={disabled}
                onPress={() => setOpen(!open)}
              >
                {trigger}
              </Button>
            </AnatomyPart>
          )}

          {inline ? inlineMenu : floatingMenu}
        </View>
      </AnatomyScope>
    );
  };
}
