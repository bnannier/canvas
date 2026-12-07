import { Children, Fragment, createContext, isValidElement, useContext, useMemo, type ComponentType, type ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { ChipProps } from "../../atoms/chip/chip.js";
import { Icon, type IconName } from "../../atoms/icon/icon.js";
import { View, type LayoutStyle, useFillStyle, ROW_AXIS, LayoutAxisProvider } from "../../style/index.js";
import { AnatomyScope, useAnatomyPart } from "../../style/anatomy.js";
import { devWarn } from "../../style/dev-warn.js";
import { FadeScroller } from "../../style/fade-scroller.js";
import { LIST_ITEM, listProps } from "../../style/list-semantics.js";

export interface SuggestionsProps {
  /** One Suggestion per prompt. An empty row renders nothing. */
  children?: ReactNode;
  /** Receives the chosen chip's exact text and its press event. */
  onSelect?: (text: string, event: GestureResponderEvent) => void;
  /** Wrap onto additional lines. The default row scrolls horizontally. */
  wraps?: boolean;
  /** Pack a wrapping row toward the trailing edge. */
  end?: boolean;
  /** Hide the scrolling row's edge fades. */
  plain?: boolean;
  /** Disable every chip while keeping the row visible. */
  disabled?: boolean;
  /** Accessible name of the list. @default "Suggested prompts" */
  label?: string;
  /** Test identifier of the root. */
  testID?: string;
  /** Layout within the parent. */
  style?: LayoutStyle;
}

export interface SuggestionProps {
  /** The visible prompt and the exact text delivered to onSelect. */
  children: string;
  /** Optional decorative glyph before the prompt. */
  icon?: IconName;
  /** Disable this prompt. */
  disabled?: boolean;
  /** Override the spoken name while preserving the sent text. */
  accessibilityLabel?: string;
  /** Test identifier of the chip. */
  testID?: string;
}

interface SuggestionsSkin { gap: number; iconSize: number }
const SuggestionsContext = createContext<Pick<SuggestionsProps, "onSelect" | "disabled"> | null>(null);

// Mapping through fragments keeps one measurable cell per prompt. React composes
// nested keys, so reordering keyed prompts also preserves the scroller's geometry.
function prompts(children: ReactNode): ReactNode[] {
  return Children.map(children, child => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return null;
    return child.type === Fragment ? prompts(child.props.children) : child;
  }) ?? [];
}

export function createSuggestions(skin: SuggestionsSkin) {
  return function Suggestions({ children, onSelect, wraps, end, plain, disabled, label = "Suggested prompts", testID, style }: SuggestionsProps) {
    const fill = useFillStyle("Suggestions");
    const row = useAnatomyPart("Row");
    const first = useAnatomyPart("Suggestion");
    const cells = prompts(children).filter(isValidElement).map((child, index) => (
      <View key={child.key} {...LIST_ITEM} ref={index === 0 ? first?.ref : undefined} onLayout={index === 0 ? first?.onLayout : undefined}>
        {child}
      </View>
    ));
    const context = useMemo(() => ({ onSelect, disabled }), [onSelect, disabled]);
    if (!cells.length) return null;
    return (
      <SuggestionsContext.Provider value={context}>
        <AnatomyScope>
          <View ref={row?.ref} onLayout={row?.onLayout} testID={testID} style={[fill, style]}>
            {wraps ? (
              <LayoutAxisProvider value={ROW_AXIS}>
                <View {...listProps({ label })} style={{ flexDirection: "row", flexWrap: "wrap", gap: skin.gap, justifyContent: end ? "flex-end" : "flex-start" }}>
                  {cells}
                </View>
              </LayoutAxisProvider>
            ) : <FadeScroller interactive plain={plain} gap={skin.gap} accessibility={listProps({ label })}>{cells}</FadeScroller>}
          </View>
        </AnatomyScope>
      </SuggestionsContext.Provider>
    );
  };
}

export function createSuggestion(skin: SuggestionsSkin, { Chip }: { Chip: ComponentType<ChipProps> }) {
  return function Suggestion({ children, icon, disabled, accessibilityLabel, testID }: SuggestionProps) {
    const row = useContext(SuggestionsContext);
    devWarn(!row, "[canvas] <Suggestion />: place the prompt inside Suggestions to enable its action.");
    return (
      <Chip suggestion disabled={row?.disabled || disabled} accessibilityLabel={accessibilityLabel} testID={testID}
        icon={icon && <Icon {...{ [icon]: true }} size={skin.iconSize} decorative />}
        onPress={row ? event => { if (event) row.onSelect?.(children, event); } : undefined}>
        {children}
      </Chip>
    );
  };
}
