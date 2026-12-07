import { useRef, type ComponentRef } from "react";
import { Button as WebButton } from "../../atoms/button/button.js";
import { Divider } from "../../atoms/divider/divider.js";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import { Icon } from "../../atoms/icon/icon.js";
import { FILL, Text, View, devWarn, useTheme, type LayoutStyle } from "../../style/index.js";
import { AnatomyScope, useAnatomyPart } from "../../style/anatomy.js";
import { focusInto } from "../../style/accessibility-focus.js";
import { useComposedRefs } from "../../style/use-composed-refs.js";
import { useIsomorphicLayoutEffect } from "../../style/use-isomorphic-layout-effect.js";
import { inlineRow, groupBounds, type CheckpointSkin } from "./checkpoint.styles.js";

/** A labelled rule after a turn. The parent owns the thread and supplies the rule's width. */
export interface CheckpointProps {
  /** What the turn did. The full title also names the Restore button. */
  title: string;
  /** Decorative kit glyph before the title. */
  icon?: IconName;
  /** Show Restore and report one intent per press. Omit when this marks the last turn. */
  onRestore?: () => void;
  /** Visible action word and the first part of its accessible name. @default "Restore" */
  restoreLabel?: string;
  /** Keep Restore visible and disable it while the app cannot cut the thread. */
  disabled?: boolean;
  /** E2E hook forwarded to the row. */
  testID?: string;
  /** Composition within the parent layout. */
  style?: LayoutStyle;
}

interface CheckpointParts {
  Button?: typeof WebButton;
}

export function createCheckpoint(skin: CheckpointSkin, parts: CheckpointParts = {}) {
  const Button = parts.Button ?? WebButton;
  return function Checkpoint({ title, icon, onRestore, restoreLabel = "Restore", disabled, testID, style }: CheckpointProps) {
    const rowPart = useAnatomyPart("Row");
    const labelPart = useAnatomyPart("Label");
    const restorePart = useAnatomyPart("Restore");
    const { tokens } = useTheme();
    const ink = tokens["subtle-foreground"] ?? tokens["muted-foreground"];
    const titleRef = useRef<ComponentRef<typeof View>>(null);
    const labelRef = useComposedRefs(titleRef, labelPart?.ref);
    const restoreFocused = useRef(false);
    const showsRestore = !!onRestore;
    useIsomorphicLayoutEffect(() => {
      if (!showsRestore && restoreFocused.current) {
        restoreFocused.current = false;
        focusInto(titleRef.current);
      }
    }, [showsRestore]);

    devWarn(!!disabled && !onRestore, "[canvas] <Checkpoint />: disabled requires an onRestore action.");
    devWarn(!title.trim(), "[canvas] <Checkpoint />: give the checkpoint a title to name its Restore action.");

    const rule = (
      <Divider testID={testID} style={style}>
        <View style={[inlineRow, groupBounds, { gap: skin.labelGap }]}>
          <View ref={labelRef} onLayout={labelPart?.onLayout} accessible accessibilityRole="text" accessibilityLabel={title}
            tabIndex={-1} style={[inlineRow, { gap: skin.labelGap }]}>
            {icon && <Icon {...{ [icon]: true }} size={skin.iconSize} color={ink} decorative />}
            <Text numberOfLines={1} style={[skin.titleType, { color: ink }]}>{title}</Text>
          </View>
          {onRestore && (
            <View ref={restorePart?.ref} onLayout={restorePart?.onLayout}>
              <Button ghost small disabled={disabled} accessibilityLabel={restoreLabel + ", " + title}
                onFocus={() => { restoreFocused.current = true; }} onBlur={() => { restoreFocused.current = false; }}
                onPress={() => onRestore()}>{restoreLabel}</Button>
            </View>
          )}
        </View>
      </Divider>
    );
    return <AnatomyScope>{rowPart ? <View ref={rowPart.ref} onLayout={rowPart.onLayout} style={FILL}>{rule}</View> : rule}</AnatomyScope>;
  };
}
