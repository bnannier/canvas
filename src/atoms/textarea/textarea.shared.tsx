import { grownHeight, sizerText } from "./textarea.logic.js";
import { fieldEyebrow } from "../../style/field-label.js";
import { useTextEntryMaterial } from "../../style/text-entry-material.js";
import { textEntryState } from "../../style/text-entry-state.js";
import { useInputEscapeBridge } from "../../style/escape-layer.js";
import { INSET_FOCUS_RING, PINNED_FOCUS_RING, useFocusRingStyle } from "../../style/pressable.js";
import { frameHandlers, useFocusFrame } from "../../style/focus-frame.js";
import { useComposedRefs } from "../../style/use-composed-refs.js";
import { usePinnedFocus } from "../../style/interaction-override.js";
import { forwardRef, useId, useState } from "react";
import { type TextInput as RNTextInput, type TextInputProps as RNTextInputProps } from "react-native";
import { View, Text, TextInput, useFillStyle, FloatingLabel, LabelContent, labelA11y, requiredName, useFloatingLabelRoom, FOCUS_RESET, type MeasureProps, type SizingKey, type StyleProp, type TextStyle, type ViewStyle, GlassPane, paneHost, paneStyle, isGlass, legibleWash, PANE_SIBLING_INPUT } from "../../style/index.js";
import { type TextEntryProps } from "../input/input.shared.js";
import { useHover } from "../../style/hover.js";
import { AnatomyScope, useAnatomyPart, withPartLayout } from "../../style/anatomy.js";
import { useDelegatedParts } from "../input/delegated-parts.js";
import { type TextareaSkin, type Size, denseField, denseText, denseMinHeight, composerText, composerField, composerMinHeight, terminalText, terminalField, terminalMinHeight } from "./textarea.styles.js";

// The character-count line's own layout: end-aligned under the field, at the skin's
// gap and side inset. The count line is part of the component's own anatomy (the
// component owns its layout + type), never a call-site shim.
const COUNT_ROW: ViewStyle = { flexDirection: "row", justifyContent: "flex-end" };

const FLUSH_SHAPE: TextStyle = {
  borderWidth: 0,
  borderTopWidth: 0,
  borderBottomWidth: 0,
  borderLeftWidth: 0,
  borderRightWidth: 0,
  borderRadius: 0,
  borderTopLeftRadius: 0,
  borderTopRightRadius: 0,
  borderBottomLeftRadius: 0,
  borderBottomRightRadius: 0,
  borderTopStartRadius: 0,
  borderTopEndRadius: 0,
  borderBottomStartRadius: 0,
  borderBottomEndRadius: 0,
};

// Read a numeric style value (the resolved min height), falling back when absent.
const asNum = (v: unknown, fallback: number): number => (typeof v === "number" ? v : fallback);

// The Android floating label aligns with the field's leading text edge (the skin's
// `labelInset`, the M3 multiline field's 16dp side inset).
const ANDROID_TEXTAREA_INSET = 16;

// react-native-web paints the browser's blue focus outline on a focused multiline
// <textarea>; iOS and Android draw no focus outline on their own. The shared FOCUS_RESET
// suppresses it so the skin's own focus cue (the bottom hairline thickening to the brand
// ring) is the only treatment, matching the sibling Input. Natively its zero width draws
// nothing.

// Shared Textarea shell. The structure (a multiline TextInput), the public
// boolean-prop API, the size precedence, the error/focus state resolution, the
// accessibility, the handlers, and the disabled dim live here once; a platform
// file supplies only its skin (fill, shape, border/underline, focus feedback)
// and calls createTextarea.

export interface TextareaProps extends TextEntryProps, MeasureProps {
  /** Controlled text value. Omit and use `defaultValue` for uncontrolled use. */
  value?: string;
  /** Fired with the next text value on each edit. */
  onChangeText?: (next: string) => void;
  /** Placeholder shown while the field is empty. */
  placeholder?: string;
  /**
   * The field's persistent label. Its placement is platform-adaptive:
   * <!-- only: web -->
   * iOS and web
   * render it ABOVE the field; Android renders the Material 3 in-container FLOATING
   * label — a MULTILINE float pinned to the first text line at rest, floating to the
   * top once the field is focused or filled.
   * <!-- /only -->
   * <!-- only: ios -->
   * iOS renders it ABOVE the field.
   * <!-- /only -->
   * <!-- only: android -->
   * Android renders the Material 3 in-container FLOATING label: a MULTILINE float
   * pinned to the first text line at rest, floating to the top once the field is focused or filled.
   * <!-- /only -->
   * The label names the field for a11y.
   */
  label?: string;
  eyebrow?: boolean;
  /** Preserve the platform system focus outline. */
  systemFocus?: boolean;
  /** Dense paragraph-entry metrics matching the application field family. */
  dense?: boolean;
  /** Bare monospace prompt metrics for a terminal transcript composer. Implies embedded. */
  terminal?: boolean;
  /**
   * A chat composer's entry: 15 / 20 text at 6 by 8 in, so one line sits in a 44 px
   * composer box beside 32 px controls (the Claude desktop composer). `small` uses the
   * v4 entry's 14 / 22 text at 5 by 0 in. Pair with `embedded`.
   */
  composer?: boolean;
  accessibilityLabel?: string;
  /** Native helper or error description. An explicit hint takes precedence over Field's message. */
  accessibilityHint?: string;
  /** IDs of helper or error text describing this field. */
  "aria-describedby"?: string;
  /** Prevent edits while retaining focus and the resting appearance. */
  readOnly?: boolean;
  /**
   * Marks the field as required: appends a destructive "*" to the label (decorative,
   * never in the accessible name) and announces the field as required,
   * <!-- only: web -->
   * through
   * aria-required on the web and with the word in its name ("Bio, required") on iOS
   * and Android.
   * <!-- /only -->
   * <!-- only: ios android -->
   * with the word in its name ("Bio, required").
   * <!-- /only -->
   * The star and the spoken word take effect only alongside `label`.
   */
  required?: boolean;
  /** Minimum visible rows (four by default). */
  rows?: number;
  /** Grow with the draft up to this many rows, then scroll inside the field. */
  maxRows?: number;
  /**
   * Show a live character-count line inside the field's own anatomy: an
   * end-aligned muted caption under the control reading "N / max" (just "N"
   * when no `maxLength` is set), where N is the current text length.
   *
   * When on, `maxLength` becomes a SOFT cap rather than a hard one: it is NOT
   * forwarded to the native TextInput (a hard cap silently drops the extra
   * keystroke, so the overage could never be seen), the user can type past it,
   * and once N exceeds `maxLength` the count turns destructive AND the field
   * enters its error state automatically (red border/underline). Leave
   * `showCount` off to keep `maxLength` as a hard input cap.
   */
  showCount?: boolean;
  // State (pick one; orthogonal to size).
  /** Error/validation state: a destructive cue. `invalid` is an alias. */
  error?: boolean;
  invalid?: boolean;
  // Size (pick one; default is the base text-sm field).
  small?: boolean;
  large?: boolean;
  /** Blocks editing and focus, and dims the field. */
  disabled?: boolean;
  /**
   * Borderless: drop the field's own border and radius so it sits flush inside a
   * framed container (e.g. a Card with a formatting toolbar above it).
   */
  flush?: boolean;
  /** Bare editor inside a parent-owned field surface and focus frame. Implies flush. */
  embedded?: boolean;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: StyleProp<Omit<TextStyle, SizingKey>>;
}

// Size precedence when more than one is passed: first match wins.
export function sizeOf(p: TextareaProps): Size {
  if (p.large) return "large";
  if (p.small) return "small";
  return "base";
}

/** The entry's metrics (pick one): bare terminal prompt, dense paragraph entry, or the skin's own. */
export type Metrics = "terminal" | "composer" | "dense" | "default";

// Metrics precedence when more than one is passed: first match wins.
export function metricsOf(p: TextareaProps): Metrics {
  if (p.terminal) return "terminal";
  if (p.composer) return "composer";
  if (p.dense) return "dense";
  return "default";
}

/** Build a Textarea component from a platform skin. */
export function createTextarea(skin: TextareaSkin) {
  const Textarea = forwardRef<RNTextInput, TextareaProps>(function Textarea(props, ref) {
    const { value, onChangeText, placeholder, label, required, rows, disabled, showCount, style } = props;
    const embedded = props.embedded || props.terminal;
    const flush = props.flush || embedded;
    const size = sizeOf(props);
    const metrics = metricsOf(props);
    const [focusedState, setFocused] = useState(false);
    // An InteractionOverride's pinned focus shows the focused look (src/style/interaction-override.tsx).
    const pinnedFocus = usePinnedFocus(!disabled);
    const focused = pinnedFocus || focusedState;
    const focusRing = useFocusRingStyle();
    // The ring an errored framed field wears on keyboard focus (see fieldStyle below).
    const errorFrame = useFocusFrame();
    // The anatomy parts a docs AnatomyProvider numbers (src/style/anatomy.tsx), in the
    // hand-off's order: Label, Field, Value or placeholder, Counter, taken before the
    // tree's AnatomyScope. A Field that delegated its label hands down its Label,
    // Control and Required mark (input/delegated-parts.ts).
    const delegated = useDelegatedParts();
    const labelPart = useAnatomyPart("Label") ?? delegated?.label;
    const fieldPart = useAnatomyPart("Field") ?? delegated?.control;
    const valuePart = useAnatomyPart("Value or placeholder");
    const counterPart = useAnatomyPart("Counter");
    const hostRef = useComposedRefs(ref, errorFrame.target.ref, valuePart?.ref);
    // The floating-label field's editor is its box as well as its value.
    const boxedHostRef = useComposedRefs(hostRef, fieldPart?.ref);
    const entryMaterial = useTextEntryMaterial(!!skin.liquid);
    const { theme } = entryMaterial;
    const { tokens } = theme;
    // The room the Android floating label takes, which follows the user's text size.
    const room = useFloatingLabelRoom(skin, tokens, size);
    // The platform skin selects the text-entry material. The editor keeps its
    // state border and foreground above the decorative material.
    const glass = isGlass(theme);
    const onKeyPress = useInputEscapeBridge(props.onKeyPress);
    // FILL: the field takes the bounds its parent provides; a flush textarea sits
    // inside a framed container (a toolbar Card) whose frame IS the field edge.
    const widthCap = useFillStyle("Textarea", props);
    // A pointer over the field steps its resting edge (web only, where the skin declares it).
    const hover = useHover(!!skin.hover && !disabled && !props.readOnly);
    // One collision-free id linking the field to its label (aria-labelledby).
    const labelId = useId();

    // The current text, mirrored so the shell can float the Android label AND
    // measure the character count in BOTH modes. Seeded from value/defaultValue
    // so a prefilled field starts floated/counted; a controlled field trusts its
    // `value` prop, otherwise the wrapped onChangeText keeps the mirror in sync
    // (mirrors the single-line Input, which only needs the boolean).
    const [innerText, setInnerText] = useState(() => ((value ?? props.defaultValue) ?? "") + "");
    const currentText = value != null ? value : innerText;
    const populated = currentText.length > 0;
    const handleChangeText = (next: string) => {
      setInnerText(next);
      onChangeText?.(next);
    };

    // Character count. When `showCount` is on, `maxLength` is the SOFT cap: the
    // target shown in "N / max" and the threshold the count/field go destructive
    // past (see the maxLength note in `common`). Without a maxLength the line is
    // an informational "N" that never goes over.
    const count = currentText.length;
    const softLimit = showCount ? props.maxLength : undefined;
    const over = softLimit != null && count > softLimit;
    // The overage is a validation problem, so it drives the error cue too: the
    // caller's explicit error/invalid still wins, and passing the soft cap adds
    // the destructive border/underline on top.
    const isError = !!props.error || !!props.invalid || over;

    // Label placement: iOS/web render it ABOVE the field; the Android skin FLOATS
    // it inside the container (M3 multiline float, pinned to the top text line).
    // A flush textarea drops its own frame to sit inside a toolbar Card, so a
    // floating in-container label makes no sense there — it always renders above.
    const hasLabel = label != null && label !== "";
    const floating = hasLabel && skin.floatingLabel && !flush;
    const above = hasLabel && !floating;

    // Accessible name + label link, mirroring the single-line Input: the label
    // names the field on BOTH channels (accessibilityLabel/aria-label and
    // aria-labelledby -> the label Text's nativeID). A caller override still wins.
    // Natively a required field's name says so (requiredName), since aria-required
    // is web-only.
    const accessibleName = requiredName(props.accessibilityLabel ?? (hasLabel ? label : undefined), required);
    const ariaLabelledby = hasLabel && props.accessibilityLabel == null ? labelId : undefined;

    // Surface the validation problem programmatically, not just as a red border
    // (the border alone fails WCAG 1.4.1 / 4.1.2). `aria-invalid` is the
    // cross-platform alias react-native-web forwards to the DOM textarea as
    // aria-invalid="true" so web screen readers announce the field as invalid;
    // it mirrors the sibling Input exactly. Undefined when valid so the attribute
    // is omitted rather than emitting aria-invalid="false". Spread (not direct JSX
    // attributes) because these aliases are outside RN's typed prop set.
    const a11y = {
      "aria-invalid": isError || undefined,
      "aria-required": required || undefined,
      accessibilityLabel: accessibleName,
      accessibilityHint: props.accessibilityHint,
      "aria-describedby": props["aria-describedby"],
      "aria-label": accessibleName,
      "aria-labelledby": ariaLabelledby,
    };

    // Everything the multiline field forwards, shared by all three label paths.
    const common = {
      value,
      systemFocus: props.systemFocus,
      numberOfLines: props.dense || props.terminal || props.composer ? Math.max(1, Math.floor(rows ?? (props.composer ? 1 : 2))) : undefined,
      onChangeText: handleChangeText,
      placeholderTextColor: skin.placeholder(tokens),
      selectionColor: tokens.primary, // brand cursor / selection on every platform
      // Disabled reaches the browser as disabled (out of the tab order) and VoiceOver and
      // TalkBack as dimmed (src/style/text-entry-state.ts).
      ...textEntryState({ disabled, readOnly: props.readOnly }),
      // Text-entry behavior passthrough (the curated TextEntryProps slice).
      defaultValue: props.defaultValue,
      secureTextEntry: props.secureTextEntry,
      keyboardType: props.keyboardType,
      inputMode: props.inputMode,
      autoCapitalize: props.autoCapitalize,
      autoComplete: props.autoComplete,
      autoCorrect: props.autoCorrect,
      autoFocus: props.autoFocus,
      // Soft cap under `showCount`: withhold maxLength from the native TextInput
      // so the user can type PAST the limit and the overage becomes visible (the
      // count + field turn destructive). Off, maxLength is the usual hard cap.
      maxLength: showCount ? undefined : props.maxLength,
      returnKeyType: props.returnKeyType,
      textContentType: props.textContentType,
      onSubmitEditing: props.onSubmitEditing,
      onKeyPress,
      testID: props.testID,
      // Internal focus styling chains with (never replaces) the consumer's handlers.
      ...frameHandlers(errorFrame.target, {
        onFocus: (e: Parameters<NonNullable<RNTextInputProps["onFocus"]>>[0]) => {
          setFocused(true);
          props.onFocus?.(e);
        },
        onBlur: (e: Parameters<NonNullable<RNTextInputProps["onBlur"]>>[0]) => {
          setFocused(false);
          props.onBlur?.(e);
        },
      }),
      ...a11y,
    };

    // The base field surface, shared by every path (width/style/disabled dim move
    // to the wrapper in the labeled paths so the label dims with the field). Typed
    // as an array (not StyleProp) so the floating path can spread it with the reserve.
    const fieldShape = {
      ...skin.field(tokens, { error: isError, focused, hovered: hover.hovered }),
      ...(props.dense ? denseField(tokens) : null),
      // Flush material shares the editor's square, borderless shape, on no fill of its
      // own (its parent is the surface), at the skin's flush inset.
      ...(flush ? { ...FLUSH_SHAPE, backgroundColor: "transparent", ...skin.flushInset } : null),
      ...(embedded ? { backgroundColor: "transparent" } : null),
    };
    const fieldPane = embedded ? null : <GlassPane {...entryMaterial.paneProps} shape={fieldShape} tint={isError ? legibleWash(theme, "error", entryMaterial.paneProps) : undefined} />;
    const heightFor = (lines?: number) => metrics === "terminal" ? terminalMinHeight(lines) : metrics === "composer" ? composerMinHeight(lines, size) : metrics === "dense" ? denseMinHeight(lines) : skin.minHeight(lines, size);
    const [naturalHeight, setNaturalHeight] = useState(0);
    const minimum = heightFor(rows);
    const floor = asNum(minimum.minHeight, 0);
    const ceiling = Math.max(floor, asNum(heightFor(props.maxRows).minHeight, floor));
    // The field's whole box goes through paneStyle (its shape and any label reserve), so
    // under glass its resting border becomes padding of the same width.
    const fieldStyleWith = (reserve: StyleProp<ViewStyle>): StyleProp<TextStyle>[] => [
      embedded ? [fieldShape, reserve] : paneStyle(theme, [fieldShape, reserve], focused || isError),
      glass && !embedded ? { ...PANE_SIBLING_INPUT, backgroundColor: "transparent", borderColor: focused || isError ? (fieldShape.borderColor as string) : "transparent" } : null,
      metrics === "terminal" ? terminalText : metrics === "composer" ? composerText(size) : metrics === "dense" ? denseText : skin.text(size),
      minimum,
      metrics === "terminal" ? terminalField : metrics === "composer" ? composerField(size) : null,
      // A focused framed field wears the skin's halo (web), errored or not.
      focused && !flush && !embedded && skin.focusHalo ? skin.focusHalo(tokens) : null,
      // A framed field paints its own focus state (its border turns `ring`), so the
      // browser ring is suppressed; a flush field has no frame to paint, so it keeps the
      // kit's themed ring, drawn inside it where the toolbar card's clip cannot cut it.
      embedded ? FOCUS_RESET : props.systemFocus ? null : flush ? [focusRing, pinnedFocus ? PINNED_FOCUS_RING : null, INSET_FOCUS_RING] : FOCUS_RESET,
      // An errored framed field's border shows the error, not its focus, so the kit's
      // ring marks its keyboard focus around the red edge (src/style/focus-frame.tsx).
      isError && !flush && !disabled ? errorFrame.ring() : null,
    ];
    const fieldStyle = fieldStyleWith(floating ? room.reserve : null);
    const growth = props.maxRows == null ? null : { height: grownHeight(naturalHeight, floor, ceiling), maxHeight: ceiling };
    const inputStyle = growth ? [fieldStyle, growth] : fieldStyle;
    const sizer = growth && (
      <Text aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        selectable={false} onLayout={(event) => setNaturalHeight(event.nativeEvent.layout.height)}
        style={[fieldStyle, { position: "absolute", top: 0, left: 0, right: 0, opacity: 0, pointerEvents: "none" }]}>
        {sizerText(currentText)}
      </Text>
    );
    const disabledDim = disabled ? { opacity: skin.disabledOpacity } : null;
    const labelGap: ViewStyle = { gap: skin.labelGap };

    // The live count line, owned by the component. End-aligned, muted, turning
    // destructive once the count passes the soft cap; "N / max" when a maxLength
    // gives a cap, a bare "N" otherwise. aria-live announces edits to a screen
    // reader as the value changes.
    // `stacked` is the count inside the labelled stack, whose own gap already spaces it.
    const countNode = (stacked: boolean) =>
      showCount ? (
        <View style={[COUNT_ROW, { marginTop: stacked ? Math.max(0, skin.countRow.gap - skin.labelGap) : skin.countRow.gap, paddingHorizontal: skin.countRow.inset }]}>
          <Text ref={counterPart?.ref} onLayout={counterPart?.onLayout} style={skin.count(tokens, over)} accessibilityLiveRegion="polite" aria-live="polite">
            {softLimit != null ? `${count}${skin.countJoin}${softLimit}` : `${count}`}
          </Text>
        </View>
      ) : null;

    // Android M3 floating label: the field reserves top space for the floated
    // label, the animated label overlays the top text line, and the placeholder is
    // gated to focus (at rest the label itself is the placeholder). The wrapper
    // carries width/style and the disabled dim so the label dims with the field.
    if (floating) {
      return (
        <AnatomyScope>
        <View style={[{ position: "relative" }, disabledDim, widthCap, style, paneHost(theme)]}>
          {sizer}
          {fieldPane}
          <TextInput
            ref={boxedHostRef}
            onLayout={withPartLayout(fieldPart, valuePart?.onLayout)}
            multiline
            textAlignVertical="top"
            style={inputStyle}
            placeholder={focused ? placeholder : undefined}
            {...common}
          />
          <FloatingLabel
            styles={skin}
            size={size}
            tokens={tokens}
            label={label!}
            required={required}
            labelId={labelId}
            focused={focused}
            populated={populated}
            isError={isError}
            height={asNum(skin.minHeight(rows, size).minHeight, 80)}
            inset={skin.labelInset ?? ANDROID_TEXTAREA_INSET}
            multiline
            onLine={room.onLine}
            part={labelPart}
            starPart={delegated?.required}
          />
          {countNode(false)}
        </View>
        </AnatomyScope>
      );
    }

    // iOS / web: the label sits above the field. The wrapper carries width/style
    // and the disabled dim; the field fills it (its skin sets width:100%). The
    // above-label type and ink are the skin's `labelAbove` on every platform (on
    // Android, for the flush field, which never floats its label).
    if (above) {
      const aboveLabelStyle: TextStyle = props.eyebrow && skin.referenceLabel ? fieldEyebrow(tokens) : skin.labelAbove(tokens, size);
      return (
        <AnatomyScope>
        <View style={[labelGap, disabledDim, widthCap, style]}>
          <Text ref={labelPart?.ref} onLayout={labelPart?.onLayout} nativeID={labelId} style={aboveLabelStyle} {...labelA11y(label!, props.accessibilityLabel == null)}>
            <LabelContent label={label!} required={required} starColor={tokens.destructive} starPart={delegated?.required} />
          </Text>
          <View ref={fieldPart?.ref} onLayout={fieldPart?.onLayout} style={paneHost(theme)} {...hover.target}>
            {sizer}
            {fieldPane}
            <TextInput ref={hostRef} onLayout={valuePart?.onLayout} multiline textAlignVertical="top" placeholder={placeholder} style={inputStyle} {...common} />
          </View>
          {countNode(true)}
        </View>
        </AnatomyScope>
      );
    }

    // The field stays in the same host across material changes, preserving native
    // selection, focus and uncontrolled text. The count remains outside its pane.
    return (
      <AnatomyScope>
      <View style={[disabledDim, widthCap, style]}>
        <View ref={fieldPart?.ref} onLayout={fieldPart?.onLayout} style={paneHost(theme)} {...hover.target}>
          {sizer}
          {fieldPane}
          <TextInput ref={hostRef} onLayout={valuePart?.onLayout} multiline textAlignVertical="top" placeholder={placeholder} style={inputStyle} {...common} />
        </View>
        {countNode(false)}
      </View>
      </AnatomyScope>
    );
  });
  Textarea.displayName = "Textarea";
  return Textarea;
}
