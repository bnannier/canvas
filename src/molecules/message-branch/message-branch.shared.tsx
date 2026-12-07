import { isValidElement, useEffect, useRef, type ComponentRef, type ReactNode } from "react";
import { Button as WebButton } from "../../atoms/button/button.js";
import { Icon } from "../../atoms/icon/icon.js";
import { arrowIcon } from "../../atoms/pagination/pagination.shared.js";
import { focusInto } from "../../style/accessibility-focus.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart } from "../../style/anatomy.js";
import { columnAxis, devWarn, LayoutAxisProvider, ROW_AXIS, Text, useFillStyle, useLayoutAxis, useTheme, View, type LayoutStyle } from "../../style/index.js";
import { useMessageSide } from "../../style/message-side.js";
import { isRTL } from "../../style/rtl.js";
import { useComposedRefs } from "../../style/use-composed-refs.js";
import { useControllableState } from "../../style/use-controllable-state.js";
import { useIsomorphicLayoutEffect } from "../../style/use-isomorphic-layout-effect.js";
import { announceCount } from "./message-branch.accessibility.js";
import { clampVersion, defaultCount, stepVersion, versionsOf } from "./message-branch.logic.js";
import type { MessageBranchSkin } from "./message-branch.styles.js";

export interface MessageBranchProps {
  /** Versions, oldest first. Each child or fragment is one version. Give elements stable keys. */
  children?: ReactNode;
  /** Controlled index, starting at zero. */
  value?: number;
  /** Initial uncontrolled index. @default 0 */
  defaultValue?: number;
  /** Reports the zero-based index when the reader changes versions. */
  onValueChange?: (value: number) => void;
  /** Wrap around at either end. */
  loop?: boolean;
  /** Disable both arrows. */
  disabled?: boolean;
  /** Align at the end outside a Message. Inside a Message the row supplies its side. */
  end?: boolean;
  /** Accessible name of the group. @default "Versions" */
  selectorLabel?: string;
  /** Accessible name of the preceding version action. @default "Previous version" */
  previousLabel?: string;
  /** Accessible name of the following version action. @default "Next version" */
  nextLabel?: string;
  /** Format the one-based position and total for display and announcement. */
  formatCount?: (position: number, count: number) => string;
  /** E2E hook forwarded to the root. */
  testID?: string;
  /** Composition within the parent layout. */
  style?: LayoutStyle;
}

interface MessageBranchParts { Button?: typeof WebButton }
type Arrow = "previous" | "next";

export function createMessageBranch(skin: MessageBranchSkin, parts: MessageBranchParts = {}) {
  const Button = parts.Button ?? WebButton;
  return function MessageBranch({ children, value, defaultValue = 0, onValueChange, loop = false, disabled = false, end,
    selectorLabel = "Versions", previousLabel = "Previous version", nextLabel = "Next version", formatCount = defaultCount,
    testID, style }: MessageBranchProps) {
    const versionPart = useAnatomyPart("Version");
    const selectorPart = useAnatomyPart("Selector");
    const previousPart = useAnatomyPart("Previous");
    const countPart = useAnatomyPart("Count");
    const nextPart = useAnatomyPart("Next");
    const fill = useFillStyle("MessageBranch");
    const parent = useLayoutAxis();
    const onEnd = useMessageSide() ?? !!end;
    const { tokens } = useTheme();
    const [requested, select] = useControllableState(value, defaultValue);
    const controlled = useRef(value !== undefined).current;
    const versions = versionsOf(children);
    const count = versions.length;
    const index = clampVersion(requested, count);
    // Forget an uncontrolled index that no longer exists, so a later append keeps the
    // current version. Only a reader's explicit step reports a change to the app.
    useIsomorphicLayoutEffect(() => {
      if (!controlled && requested !== index) select(index);
    }, [controlled, requested, index, select]);
    const keys = versions.map((version, i) => isValidElement(version) ? String(version.key) : String(i));
    const current = keys[index];
    const mounted = useRef(new Set<string>());
    useIsomorphicLayoutEffect(() => {
      mounted.current = new Set(keys.filter(key => key === current || mounted.current.has(key)));
    });

    const countText = count > 1 ? formatCount(index + 1, count) : "";
    const lastCount = useRef(countText);
    useEffect(() => {
      if (countText && countText !== lastCount.current) announceCount(countText);
      lastCount.current = countText;
    }, [countText]);
    devWarn([value, defaultValue].some(v => v !== undefined && (!Number.isInteger(v) || v < 0)), "[canvas] <MessageBranch />: give each index a non-negative integer.");
    devWarn(count > 1 && !countText.trim(), "[canvas] <MessageBranch />: formatCount must return readable text.");

    const previous = useRef<ComponentRef<typeof Button>>(null);
    const next = useRef<ComponentRef<typeof Button>>(null);
    const group = useRef<ComponentRef<typeof View>>(null);
    const groupRef = useComposedRefs(group, selectorPart?.ref);
    const versionRef = useRef<ComponentRef<typeof View>>(null);
    const currentRef = useComposedRefs(versionRef, versionPart?.ref);
    const focusedArrow = useRef<Arrow | null>(null);
    const focusedVersion = useRef<string | null>(null);
    const previousDisabled = disabled || (!loop && index === 0);
    const nextDisabled = disabled || (!loop && index === count - 1);
    useIsomorphicLayoutEffect(() => {
      const hiddenFocus = focusedVersion.current !== null && focusedVersion.current !== current;
      if (hiddenFocus || (focusedArrow.current !== null && count < 2)) {
        focusedVersion.current = null;
        focusedArrow.current = null;
        const target = count < 2 ? versionRef.current : !nextDisabled ? next.current : !previousDisabled ? previous.current : group.current;
        focusInto(target);
      } else if (focusedArrow.current === "next" && nextDisabled && !previousDisabled) {
        focusInto(previous.current);
      } else if (focusedArrow.current === "previous" && previousDisabled && !nextDisabled) {
        focusInto(next.current);
      }
    }, [current, count, previousDisabled, nextDisabled]);

    function arrow(direction: Arrow) {
      const before = direction === "previous";
      return <AnatomyPart part={before ? previousPart : nextPart}>
        <Button ref={before ? previous : next} ghost tinyIcon
          accessibilityLabel={before ? previousLabel : nextLabel} disabled={before ? previousDisabled : nextDisabled}
          iconLeft={<Icon {...{ [arrowIcon(direction, isRTL())]: true }} size={skin.iconSize} subtle decorative />}
          onFocus={() => { focusedArrow.current = direction; }}
          onBlur={() => { focusedArrow.current = null; }}
          onPress={() => {
            const to = stepVersion(index, before ? -1 : 1, count, loop);
            select(to);
            onValueChange?.(to);
          }} />
      </AnatomyPart>;
    }

    return <AnatomyScope>
      <View testID={testID} style={[fill, { gap: skin.gap }, style]}>
        <LayoutAxisProvider value={columnAxis(!onEnd, parent, true)}>
          {versions.map((child, i) => {
            const key = keys[i]!;
            const shown = i === index;
            if (!shown && !mounted.current.has(key)) return null;
            const focusEvents = {
              onFocus: () => { focusedVersion.current = key; },
              onBlur: () => { focusedVersion.current = null; },
            };
            return <View key={key} ref={shown ? currentRef : undefined} onLayout={shown ? versionPart?.onLayout : undefined}
              {...focusEvents} tabIndex={-1} aria-hidden={!shown || undefined} accessibilityElementsHidden={!shown}
              importantForAccessibility={shown ? "auto" : "no-hide-descendants"}
              style={{ display: shown ? "flex" : "none", alignItems: onEnd ? "flex-end" : "stretch" }}>
              {typeof child === "string" || typeof child === "number"
                ? <Text style={[skin.bodyType, { color: tokens.foreground }]}>{child}</Text> : child}
            </View>;
          })}
        </LayoutAxisProvider>
        {count > 1 && <View ref={groupRef} onLayout={selectorPart?.onLayout} role="group" accessibilityLabel={selectorLabel}
          aria-label={selectorLabel} tabIndex={-1} style={[skin.selector, { alignSelf: onEnd ? "flex-end" : "flex-start" }]}>
          <LayoutAxisProvider value={ROW_AXIS}>
            {arrow("previous")}
            <View {...countPart} aria-live="polite" accessibilityLiveRegion="polite">
              <Text numberOfLines={1} style={[skin.countType, { color: tokens["muted-foreground"] }]}>{countText}</Text>
            </View>
            {arrow("next")}
          </LayoutAxisProvider>
        </View>}
      </View>
    </AnatomyScope>;
  };
}
