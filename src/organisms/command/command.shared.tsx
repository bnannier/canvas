import { consumeEscapeKey, EscapeLayerProvider, useEscapeLayer } from "../../style/escape-layer.js";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { StyleSheet, type TextInput as RNTextInput, type TextStyle, type TextInputProps } from "react-native";
import { View, Text, TextInput, Pressable, useTheme, useControllableState, AnchoredOverlay, useOverlayHost, GlassSurface, FOCUS_RESET, type StyleProp, type ViewStyle } from "../../style/index.js";
import { OverlayScrollView } from "../../style/overlay-scroll.js";
import { FocusFrameContext, useFocusFrame } from "../../style/focus-frame.js";
import { useActiveOptionScroll } from "../../style/use-active-option-scroll.js";
import { LISTBOX } from "../../style/listbox-role.js";
import { usePinnedFocus } from "../../style/interaction-override.js";
import { focusFieldInto } from "../../style/accessibility-focus.js";
import { Icon, type IconName } from "../../atoms/icon/icon.js";
import { Kbd } from "../../atoms/kbd/kbd.js";
import { LayoutAxisProvider, ROW_AXIS } from "../../style/sizing.js";
import { type CommandSkin } from "./command.styles.js";
import { AnatomyScope, useAnatomyPart, type AnatomyTarget } from "../../style/anatomy.js";
import * as s from "./command.styles.js";

// Shared Command shell. The structure, the public boolean-prop API, the data
// shapes, the controlled/uncontrolled open state, the flat active-index walk, the
// select/close handlers, and the trigger/footer composition all live here once. A
// platform file supplies only its skin (the search-row + result-row shape,
// density, type, the active-row highlight, and the press-feedback mode) and calls
// createCommand.
//
// Command: a Cmd+K style command palette rendered as a floating card. A search
// row sits at the top (a leading magnifier glyph + a REAL text input: typing
// edits the query, controlled via `query`, self-managed via `defaultQuery`, the
// standard library contract, and the grouped rows narrow to the labels matching
// it), then one or more groups of result rows. Groups left with no matching row
// drop out, heading included; a query matching nothing shows a muted "No
// results" row. Each group can carry an optional uppercase heading; each row is
// a leading icon glyph + a label + an optional trailing shortcut in mono text. The
// active row (a flat index across the visible rows) is highlighted with the accent's
// soft wash and resets to the first row on each keystroke.
//
// In BARE mode (no `trigger`) this is the OPEN, inline palette card on its own:
// no Modal, no scrim. `open` (default true) gates whether the card renders, so
// the docs playground can show the palette in its open state. In TRIGGER mode the
// floating palette card is portaled below the collapsed trigger through
// AnchoredOverlay (like Dropdown/Popover/RowMenu), so it escapes the trigger's
// stacking context and is never overpainted by a later sibling or clipped by an
// ancestor; it falls back to the inline absolute anchor with no OverlayProvider.
//
// Command is the v4 hand-off's palette on every platform, with small per-OS touches
// (the row minimum, the press feedback). The panel material (GlassSurface), the card
// shell, the trigger, the group heading, the footer and the `esc` cap are shared and
// identical across platforms; only the search row and the result rows are skinned.
//
// Style is configured through semantic boolean props (Canvas's only styling
// API); there are no string-enum props.

export interface CommandItem {
  /** Stable row identity when a list is filtered or reordered. */
  id?: string | number;
  /** Show a check and announce the chosen state independently of the highlight. */
  checked?: boolean;
  /** Independently actionable content placed beside the option. */
  trailing?: ReactNode;
  /** The row's primary text. */
  label: string;
  /** Optional supporting text, announced with the result label. */
  description?: string;
  /** Optional leading Canvas glyph, named from the kit icon set (e.g. `"file"`,
   *  `"folder"`, `"save"`). Rendered through the `Icon` atom. */
  icon?: IconName;
  /** Optional trailing keyboard shortcut, rendered as mono text. */
  shortcut?: string;
}

export interface CommandGroup {
  /** Optional uppercase section heading above the group's rows. */
  heading?: string;
  /** The rows in this group. */
  items: CommandItem[];
}

export interface CommandProps {
  /** Prompt shown in the empty search input. */
  placeholder?: string;
  /** Accessible purpose for the search input and result list. Defaults to the
   * search placeholder. Supply this when the placeholder does not explain the task. */
  accessibilityLabel?: string;
  /**
   * The text typed into the search input (CONTROLLED). Filters the rows to the
   * labels matching it (case-insensitive). Omit and use `defaultQuery` for
   * uncontrolled use: a bare Command is searchable out of the box.
   */
  query?: string;
  /** Initial query for uncontrolled use. */
  defaultQuery?: string;
  /** Fired with the new query on each keystroke (both modes). */
  onQueryChange?: (query: string) => void;
  /** Grouped result rows. */
  groups?: CommandGroup[];
  /** Groups are already filtered and ranked by the owner; preserve their order and contents. */
  filtered?: boolean;
  /** Fill the parent and inherit its surface, for composition inside a Dialog or Drawer. Ignored with trigger. */
  embedded?: boolean;
  /** Focus the inline search field after mounting, allowing the containing overlay to capture its opener first. */
  autoFocus?: boolean;
  /** Input keyboard handler, called before built-in navigation. preventDefault cancels built-in handling. */
  onKeyPress?: TextInputProps["onKeyPress"];
  /** Content shown when there are no result rows, including an empty query. */
  emptyMessage?: string;
  /** Flat index of the highlighted row (CONTROLLED), counted across the visible (query-matching) rows. Omit for uncontrolled use. */
  active?: number;
  /** Initial highlighted row for uncontrolled use (hovering a row moves it, typing resets it to the first match). */
  defaultActive?: number;
  /** Controlled open state. Omit for uncontrolled (the search trigger toggles it). */
  open?: boolean;
  /** Render the palette open initially for uncontrolled use (selecting a row closes it). */
  defaultOpen?: boolean;
  /** Fired when the open state changes. */
  onOpenChange?: (open: boolean) => void;
  /**
   * Render a collapsed full-width search trigger above the palette (a search
   * glyph + "Search..." + a trailing kbd cap). The palette card still renders
   * inline below the trigger (gated by `open`), mirroring how Dropdown shows
   * its trigger plus the open menu in the docs.
   */
  trigger?: boolean;
  /**
   * Append a footer hint bar below the list (↑ ↓ to navigate, ↵ to select,
   * esc to close).
   */
  footer?: boolean;
  /** Called with the chosen item and its flat index (within the visible, query-matching rows) when a row is pressed. */
  onSelect?: (item: CommandItem, index: number) => void;
  /** E2E hook forwarded to the root element; the scrolling results list gets `${testID}-results`. */
  testID?: string;
  /** Outer layout composition only (width/flex within a parent), never a restyle hook. */
  style?: StyleProp<ViewStyle>;
}

// The editable slice of the search row: fill the space after the magnifier and
// drop the platform's default inner padding, so the skin's search row (height,
// gutter) governs the footprint exactly as it did around the old static text.
// The search field shares its row with the glyph and Escape cap. Browsers give
// inputs an intrinsic minimum width; release it so narrow palettes keep both
// the editable field and the cap inside the panel on every platform.
const searchInput: TextStyle = { flex: 1, minWidth: 0, paddingVertical: 0, paddingHorizontal: 0 };

/** Build a Command component from a platform skin. */
export function createCommand(skin: CommandSkin) {
  return function Command(props: CommandProps) {
    const {
      placeholder = "Search commands...",
      groups = [],
      open: openProp,
      trigger,
      footer,
      onOpenChange,
      onQueryChange,
      onSelect,
      testID,
      style,
    } = props;
    const { tokens } = useTheme();

    // Controlled when `active` is provided, self-managed otherwise, so the
    // highlight follows hover instead of sitting frozen on the initial row.
    const [active, setActive] = useControllableState<number>(props.active, props.defaultActive ?? 0);

    // Controlled when `query` is provided, self-managed otherwise, so a bare
    // <Command /> filters as you type (the standard library contract).
    const [query, setQuery] = useControllableState<string>(props.query, props.defaultQuery ?? "", onQueryChange);

    // Uncontrolled by default: in trigger mode the palette starts closed and the
    // collapsed search trigger toggles it; the bare card (no trigger) starts
    // open. `defaultOpen` forces it open initially even in trigger mode.
    const [internalOpen, setInternalOpen] = useState(() => props.defaultOpen ?? !trigger);
    const open = openProp ?? internalOpen;
    // The search field's focus, painted on the search row's rule (its focus indicator).
    // An InteractionOverride's pinned focus shows it (src/style/interaction-override.tsx).
    const [searchFocusedState, setSearchFocused] = useState(false);
    const searchFocused = usePinnedFocus() || searchFocusedState;
    const setOpen = (next: boolean) => {
      if (openProp === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    };

    // The trigger view AnchoredOverlay measures to anchor (and portal) the card.
    const triggerRef = useRef<View>(null);
    // The Search control itself, where focus returns when the palette closes.
    const controlRef = useRef<View>(null);
    const host = useOverlayHost();
    // The bare card frames its result list's keyboard focus, as an anchored card does in
    // trigger mode: the list sits flush inside the card's clip (src/style/focus-frame.tsx).
    const focusFrame = useFocusFrame();
    // The anatomy parts a docs AnatomyProvider numbers (src/style/anatomy.tsx), in the
    // hand-off's order: Panel, Search field, Group label, Item, Active item, Footer hints.
    // Taken before the tree's AnatomyScope so the rows' Icons and the Kbd caps register
    // nothing of their own. The Panel is a pass-through fill of the card (GlassSurface has
    // no ref; the anchored card's is a non-scrolling decoration of it); Group label and
    // Item go on the first heading and the first row that is not the active one.
    const panelPart = useAnatomyPart("Panel");
    const searchPart = useAnatomyPart("Search field");
    const groupLabelPart = useAnatomyPart("Group label");
    const itemPart = useAnatomyPart("Item");
    const activePart = useAnatomyPart("Active item");
    const footerPart = useAnatomyPart("Footer hints");
    const panelFill = panelPart ? <View ref={panelPart.ref} onLayout={panelPart.onLayout} pointerEvents="none" style={StyleSheet.absoluteFill} /> : null;

    // Escape dismisses the open TRIGGER-mode palette via browser Escape or native accessibility escape. The
    // bare inline card is left alone: it has no trigger to reopen it, so escape
    // would only strand it closed.
    const escapeScope = useEscapeLayer(!!trigger && open, () => setOpen(false));

    // Filter the grouped rows by the query (case-insensitive substring on the
    // label). With no query every row shows; groups left with no matching row
    // drop out, heading included, so the visible list stays scannable.
    const q = query.trim().toLowerCase();
    const visibleGroups =
      props.filtered || q === ""
        ? groups
        : groups
            .map((g) => ({ ...g, items: g.items.filter((it) => it.label.toLowerCase().includes(q)) }))
            .filter((g) => g.items.length > 0);

    // Keyboard operability (the flat command-palette pattern the footer advertises):
    // the search input is the focusable driver, ArrowUp/Down move the highlighted
    // `active` row (clamped), and Enter selects it, all through the input's own
    // RN `onKeyPress` channel (react-native-web feeds every keydown through it).
    // Focus stays on the input and aria-activedescendant points at the active
    // option, so a web screen reader announces the moving highlight. Arrow/Enter
    // handling is web-only in effect (soft keyboards send no arrow keys).
    const flatItems = visibleGroups.flatMap((g) => g.items);
    const total = flatItems.length;
    // Filtering can shrink the list under a controlled `active` the parent never
    // updates; clamp so the highlight (and aria) always lands on a visible row.
    const activeIndex = Number.isInteger(active) && active >= 0 ? Math.min(active, total - 1) : -1;
    const baseId = useId();
    const listId = `${baseId}-results`;
    const optionId = (i: number) => `${baseId}-opt-${i}`;
    // ARIA listboxes may own options and groups. With a trailing control in a row,
    // retain the visual and tab order while explicitly owning only the options.
    // A native list announces its real child views in place.
    const ownsOptions = LISTBOX !== "list" && flatItems.some(item => item.trailing != null);
    const activeId = activeIndex >= 0 ? optionId(activeIndex) : undefined;
    const fieldName = props.accessibilityLabel?.trim() || placeholder.trim() || "Search commands";
    const searchRef = useRef<RNTextInput>(null);
    const results = useActiveOptionScroll(open ? activeId : undefined, JSON.stringify(visibleGroups, (key, value) => key === "trailing" ? value != null : value), open);
    // One ref callback per row and anatomy part, kept across renders: an inline callback
    // detaches and re-attaches on every render (the highlight following hover), which
    // would drop the row's part from the registry until its next layout.
    const rowRefCache = useRef(new Map<string, (node: View | null) => void>());
    const rowRef = (id: string, partName: string, part: AnatomyTarget | undefined) => {
      const key = part ? `${id}|${partName}` : id;
      let callback = rowRefCache.current.get(key);
      if (!callback) {
        callback = (node) => {
          part?.ref(node);
          if (node) results.rowRefs.current.set(id, node);
          else results.rowRefs.current.delete(id);
        };
        rowRefCache.current.set(key, callback);
      }
      return callback;
    };
    // Defer until parent overlay effects have captured the opener. Passing the
    // host input's autoFocus would focus during commit, before that capture.
    useEffect(() => {
      if (!props.autoFocus || trigger || !open) return;
      const focus = setTimeout(() => searchRef.current?.focus(), 0);
      return () => clearTimeout(focus);
    }, [props.autoFocus, trigger, open]);
    const onSearchKeyPress: NonNullable<TextInputProps["onKeyPress"]> = (event) => {
      props.onKeyPress?.(event);
      const native = event.nativeEvent as typeof event.nativeEvent & {
        isComposing?: boolean; keyCode?: number; repeat?: boolean;
        altKey?: boolean; ctrlKey?: boolean; metaKey?: boolean; defaultPrevented?: boolean;
      };
      const { key, isComposing, keyCode, repeat, altKey, ctrlKey, metaKey } = native;
      if (event.defaultPrevented || native.defaultPrevented) {
        if (key === "Escape") consumeEscapeKey(event);
        return;
      }
      // IME confirmation and modified editing keys belong to the text input.
      if (isComposing || keyCode === 229) {
        if (key === "Escape") consumeEscapeKey({ nativeEvent: event.nativeEvent });
        return;
      }
      if (key === "Escape") {
        escapeScope.onKeyPress(event);
        return;
      }
      if (total === 0) return;
      if ((altKey || ctrlKey || metaKey) && (key === "ArrowDown" || key === "ArrowUp")) return;
      switch (key) {
        case "ArrowDown":
          event.preventDefault();
          setActive(Math.min(activeIndex + 1, total - 1));
          break;
        case "ArrowUp":
          event.preventDefault();
          setActive(Math.max(activeIndex - 1, 0));
          break;
        case "Enter": {
          event.preventDefault();
          if (repeat) return;
          const item = flatItems[activeIndex];
          if (item) {
            onSelect?.(item, activeIndex);
            setOpen(false);
          }
          break;
        }
        default:
          return;
      }
    };
    // In trigger mode the collapsed search button is always shown; the palette
    // card below it is still gated by `open`. Otherwise the bare card is gated by
    // `open` and renders nothing when closed.
    if (!trigger && !open) return null;

    const ripple = skin.ripple ? skin.ripple(tokens) : undefined;

    // Walk a flat counter across every visible group so `active` indexes the
    // whole filtered list.
    let flat = -1;
    let ownedIndex = -1;
    // Keep an identified option mounted even when filtering removes a preceding group.
    const headingCounts = new Map<string | undefined, number>();
    const groupKeys = visibleGroups.map((group, index) => {
      if (group.items.every(item => item.id == null)) return `group-${index}`;
      const occurrence = headingCounts.get(group.heading) ?? 0;
      headingCounts.set(group.heading, occurrence + 1);
      return JSON.stringify([group.heading, occurrence]);
    });
    const firstHeading = visibleGroups.findIndex((g) => g.heading != null);
    const firstItem = activeIndex === 0 ? 1 : 0;

    // The card's inner content (search row + grouped result rows + optional
    // footer), WITHOUT the surface wrapper: the bare card wraps it in its own
    // GlassSurface, and in trigger mode AnchoredOverlay supplies the GlassSurface
    // (portaling the card over the page). The search magnifier is the kit `Icon`
    // (a template-tintable monochrome glyph) tinted muted-foreground — never a
    // color emoji (which ignores tint and renders full-color on device).
    const cardContent = (
      <>
        <View ref={searchPart?.ref} onLayout={searchPart?.onLayout} accessibilityRole="search" style={skin.searchRow(tokens, searchFocused)}>
          {/* The row publishes its axis, so the `esc` cap (a HUG component) centres on the
              row's cross axis instead of pinning to its top in a stretching column. */}
          <LayoutAxisProvider value={ROW_AXIS}>
          <Icon search color={skin.searchGlyphColor(tokens)} decorative size={skin.searchGlyphSize} />
          <TextInput
            ref={searchRef}
            onKeyPress={onSearchKeyPress}
            // The skin's searchPlaceholder carries the row's type metrics with the
            // muted placeholder color; typed text repaints with `foreground`.
            style={[skin.searchPlaceholder(tokens), searchInput, { color: tokens.foreground }, FOCUS_RESET]}
            value={query}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            onChangeText={(text) => {
              setQuery(text);
              // Each keystroke changes what is visible; snap the highlight back
              // to the first match so it never points at a filtered-out row.
              setActive(0);
            }}
            placeholder={placeholder}
            placeholderTextColor={skin.searchPlaceholder(tokens).color}
            selectionColor={tokens.primary} // brand cursor / selection on every platform
            accessibilityLabel={fieldName}
            aria-label={fieldName}
            aria-controls={listId}
            // The search input drives the listbox highlight; point AT to the active row.
            {...({ "aria-activedescendant": activeId } as object)}
          />
          <Kbd small flat>esc</Kbd>
          </LayoutAxisProvider>
        </View>

        <OverlayScrollView testID={testID ? `${testID}-results` : undefined} style={s.results} ref={results.listRef} onLayout={results.onLayout} onScroll={results.onScroll} onContentSizeChange={results.scrollActiveIntoView} scrollEventThrottle={16}>
        {total === 0 && (q !== "" || props.emptyMessage != null) ? (
          <View style={s.emptyRow}>
            <Text style={s.emptyText(tokens)}>{props.emptyMessage ?? "No results"}</Text>
          </View>
        ) : null}

        <View ref={results.listContentRef} collapsable={false}
          nativeID={ownsOptions ? undefined : listId} role={ownsOptions ? undefined : LISTBOX}
          accessibilityLabel={ownsOptions ? undefined : fieldName} aria-label={ownsOptions ? undefined : fieldName}
          style={total > 0 ? s.resultsContent : undefined}>
        {ownsOptions && (
          <View nativeID={listId} role={LISTBOX} accessibilityLabel={fieldName} aria-label={fieldName}
            pointerEvents="none" style={StyleSheet.absoluteFill}>
            {visibleGroups.map((group, gi) => {
              const ids = group.items.map(() => optionId(++ownedIndex));
              return <View key={groupKeys[gi]} role="group" aria-label={group.heading}
                {...({ "aria-owns": ids.join(" ") } as object)} />;
            })}
          </View>
        )}
        {visibleGroups.map((group, gi) => (
          <View key={groupKeys[gi]} role={ownsOptions ? undefined : "group"} aria-label={ownsOptions ? undefined : group.heading}>
            {group.heading != null ? <Text ref={gi === firstHeading ? groupLabelPart?.ref : undefined} onLayout={gi === firstHeading ? groupLabelPart?.onLayout : undefined} style={s.groupHeading(tokens)}>{group.heading}</Text> : null}
            {group.items.map((item, ii) => {
              flat += 1;
              const index = flat;
              const isActive = index === activeIndex;
              const rowPartName = isActive ? "Active item" : index === firstItem ? "Item" : "";
              const rowPart = isActive ? activePart : index === firstItem ? itemPart : undefined;
              const key = item.id ?? `item-${gi}-${ii}`;
              const hasTrailing = item.trailing != null;
              const option = (
                <Pressable
                  key={key}
                  nativeID={optionId(index)}
                  ref={rowRef(optionId(index), rowPartName, rowPart)}
                  onLayout={() => {
                    results.onRowLayout(optionId(index));
                    rowPart?.onLayout();
                  }}
                  style={({ pressed }) => [
                    skin.rowBase,
                    hasTrailing && { flex: 1, paddingRight: 0 },
                    // The active row always takes the brand accent highlight. The
                    // press feedback then varies per OS: web (no ripple, no dim)
                    // tints the row with the same accent fill; iOS dims to ~0.8
                    // opacity; Android shows the android_ripple state layer.
                    (!hasTrailing && isActive) || (pressed && skin.ripple == null && skin.rowPressedOpacity == null)
                      ? skin.rowAccent(tokens)
                      : null,
                    skin.rowPressedOpacity != null && pressed ? { opacity: skin.rowPressedOpacity } : null,
                  ]}
                  onHoverIn={() => setActive(index)}
                  onPress={() => {
                    setActive(index);
                    onSelect?.(item, index);
                    setOpen(false);
                  }}
                  android_ripple={ripple}
                  role="option"
                  accessibilityLabel={item.description == null ? undefined : `${item.label}. ${item.description}`}
                  aria-label={item.description == null ? undefined : `${item.label}. ${item.description}`}
                  accessibilityState={{ selected: isActive, ...(item.checked == null ? {} : { checked: item.checked }) }}
                  aria-checked={item.checked}
                  aria-selected={isActive}
                >
                  {item.icon != null ? <Icon {...{ [item.icon]: true }} color={skin.iconColor(tokens, isActive)} size={skin.iconSize} decorative /> : null}
                  {item.description != null ? (
                    <View style={s.rowText}>
                      <Text numberOfLines={1} style={[skin.rowLabel(tokens), s.stackedLabel]}>{item.label}</Text>
                      <Text numberOfLines={1} style={s.rowDescription(tokens)}>{item.description}</Text>
                    </View>
                  ) : <Text style={skin.rowLabel(tokens)}>{item.label}</Text>}
                  {item.shortcut != null ? <Text style={skin.shortcut(tokens, isActive)}>{item.shortcut}</Text> : null}
                  {item.checked ? <Icon check color={skin.iconColor(tokens, isActive)} size={skin.iconSize} decorative /> : null}
                </Pressable>
              );
              if (!hasTrailing) return option;
              return (
                <View key={key} role="none"
                  onPointerEnter={event => { if (event.nativeEvent.pointerType !== "touch") setActive(index); }}
                  style={[{
                  flexDirection: "row", alignItems: "center", gap: skin.rowBase.gap,
                  borderRadius: skin.rowBase.borderRadius, paddingRight: skin.rowBase.paddingHorizontal,
                }, isActive && skin.rowAccent(tokens)]}>
                  {option}
                  {item.trailing}
                </View>
              );
            })}
          </View>
        ))}
        </View>
        </OverlayScrollView>

        {footer ? (
          <View ref={footerPart?.ref} onLayout={footerPart?.onLayout} style={s.footerBar(tokens)}>
            <Text style={s.footerText(tokens)}>↑↓ move</Text>
            <Text style={s.footerText(tokens)}>↵ open</Text>
            <Text style={s.footerText(tokens)}>esc close</Text>
          </View>
        ) : null}
      </>
    );

    // Bare (trigger-less) mode: the card IS the root and carries the testID. The
    // early return above already gated it on `open`, so it renders open here; the
    // per-OS `cardShape` layers the iOS continuous corner over the shared card.
    if (!trigger && props.embedded) {
      return <AnatomyScope><View ref={panelPart?.ref} onLayout={panelPart?.onLayout} testID={testID} style={s.embedded}>{cardContent}</View></AnatomyScope>;
    }
    if (!trigger) {
      return (
        <AnatomyScope>
          <GlassSurface floating testID={testID} style={[s.card(tokens), skin.cardShape, focusFrame.ring()]}>
            {panelFill}
            <FocusFrameContext.Provider value={focusFrame.target}>{cardContent}</FocusFrameContext.Provider>
          </GlassSurface>
        </AnatomyScope>
      );
    }

    // Every skin keeps the Search trigger transparent and outlined. It inherits
    // its host; the palette owns the functional material and Kbd owns its keycap.
    // Trigger mode: the collapsed full-width search trigger, with the palette card
    // portaled below it through AnchoredOverlay (gap 12 = the old mt-3). When an
    // OverlayProvider hosts it the card floats OVER the page with an outside-tap
    // dismiss backdrop; with no provider it falls back to the inline absolute
    // anchor (s.cardFloating). The wrapper still lifts its own stacking context
    // while open for that inline-fallback case.
    return (
      <AnatomyScope>
      <View ref={triggerRef} testID={testID} style={[s.triggerWrapper, open && !host ? s.triggerWrapperLifted : null, style]}>
        <Pressable
          ref={controlRef}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          aria-expanded={open}
          style={[s.triggerRow(tokens), { minHeight: skin.triggerMinHeight, borderColor: skin.triggerBorder(tokens) }]}
          onPress={() => setOpen(!open)}
        >
          <Icon search muted size={14} />
          <Text style={s.triggerLabel(tokens)}>Search...</Text>
          <Kbd keys="⌘ K" style={s.triggerKbd} />
        </Pressable>
        <AnchoredOverlay
          onAccessibilityEscape={escapeScope.onAccessibilityEscape}
          ownsScroll
          // The search field takes the focus once the palette is revealed (a frame later
          // natively, with the screen reader moved to it: src/style/accessibility-focus.ts).
          onCardMount={() => focusFieldInto(searchRef.current)}
          returnFocusRef={controlRef}
          open={open}
          onDismiss={() => setOpen(false)}
          triggerRef={triggerRef}
          gap={12}
          cardStyle={[s.card(tokens), skin.cardShape]}
          cardWidth={s.CARD_WIDTH}
          inlineStyle={s.cardFloating}
          // A controlled `open` with no onOpenChange can never actually close, so
          // the hosted dismiss backdrop is skipped (it would only block the page).
          dismissable={openProp === undefined || onOpenChange !== undefined}
          decoration={panelFill}
        >
          <EscapeLayerProvider scope={escapeScope}>
          {cardContent}
        </EscapeLayerProvider>
        </AnchoredOverlay>
      </View>
      </AnatomyScope>
    );
  };
}
