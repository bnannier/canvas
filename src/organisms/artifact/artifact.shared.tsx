import { useEffect, useRef, type ComponentType, type ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { IconName } from "../../atoms/icon/icon.js";
import type { LayoutStyle } from "../../style/sizing.js";

import { Icon } from "../../atoms/icon/icon.js";
import type { ButtonProps } from "../../atoms/button/button.shared.js";
import type { TooltipProps } from "../../atoms/tooltip/tooltip.shared.js";
import { GlassSurface, View, Text, ScrollView, innerFill, useFillStyle, useTheme } from "../../style/index.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart } from "../../style/anatomy.js";
import { COPY_WORDS, useCopy } from "../../style/clipboard.js";
import { useFocusFrame } from "../../style/focus-frame.js";
import { FOCUS_RESET } from "../../style/focus-reset.js";
import { useScrollFocus } from "../../style/use-scroll-focus.js";
import { announceDescription } from "./artifact.accessibility.js";
import type { ArtifactSkin } from "./artifact.styles.js";

/** An icon action in the artifact's header. */
export interface ArtifactAction {
  /** The glyph the action draws. */
  icon: IconName;
  /** The action's accessible name and its tooltip: "Download", "Open in editor". */
  label: string;
  /** Called when the action is pressed. */
  onPress?: (event: GestureResponderEvent) => void;
  /** Makes the action inert. Every action is also disabled while `streaming`. */
  disabled?: boolean;
}

export interface ArtifactProps {
  /** The artifact's name, shown in the header, read as a heading and naming the panel's region. */
  title: string;
  /** One line under the title: a status or meta line ("Updated 1 minute ago", "Writing"). Announced politely when it changes. */
  description?: string;
  /** The artifact itself: text, a CodeBlock or a view of the app's. Scrolls inside the panel when the panel has a bounded height. */
  children?: ReactNode;
  /** The text the Copy action writes. A Copy action shows only when this is given. */
  copyValue?: string;
  /** Called with the copied text when Copy is pressed, before the clipboard write. */
  onCopy?: (text: string, event: GestureResponderEvent) => void;
  /** The Copy action's resting name and tooltip. Default "Copy". */
  copyLabel?: string;
  /** Icon actions after Copy, in order. */
  actions?: readonly ArtifactAction[];
  /** Called when Close is pressed. Close shows only when this is given; the app removes the panel and returns focus. */
  onClose?: () => void;
  /** The Close button's name and tooltip. Default "Close". */
  closeLabel?: string;
  // State
  /** The content is still arriving: Copy and every action are disabled and the body is busy. Close stays enabled. */
  streaming?: boolean;
  // Layout
  /** Drops the body's padding so a CodeBlock or an embedded view runs edge to edge. */
  flush?: boolean;
  /** The region's name, when it should differ from `title`. */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Parent composition only. Supply a bounded height, or a bounded flex parent, for the body to scroll. */
  style?: LayoutStyle;
}

const ARTIFACT_WORDS = { copy: "Copy", close: "Close" };

export function createArtifact(skin: ArtifactSkin, Button: ComponentType<ButtonProps>, Tooltip: ComponentType<TooltipProps>) {
  function ActionButton({ label, icon, onPress, disabled }: ArtifactAction) {
    const { tokens } = useTheme();
    return <Tooltip label={label}>
      <Button icon compactIcon ghost steadyPress accessibilityLabel={label} disabled={disabled} onPress={onPress}
        iconLeft={<Icon {...{ [icon]: true }} decorative size={16} color={tokens["muted-foreground"]} />} />
    </Tooltip>;
  }

  return function Artifact({
    title, description, children, copyValue, onCopy, copyLabel = ARTIFACT_WORDS.copy,
    actions = [], onClose, closeLabel = ARTIFACT_WORDS.close, streaming = false, flush,
    accessibilityLabel = title, testID, style,
  }: ArtifactProps) {
    const theme = useTheme();
    const { tokens } = theme;
    const fill = useFillStyle("Artifact");
    const { state, copy } = useCopy("Artifact");
    const scroll = useScrollFocus("vertical");
    const frame = useFocusFrame();
    const panelPart = useAnatomyPart("Panel");
    const headerPart = useAnatomyPart("Header");
    const titlePart = useAnatomyPart("Title");
    const descriptionPart = useAnatomyPart("Description");
    const actionsPart = useAnatomyPart("Actions");
    const closePart = useAnatomyPart("Close");
    const contentPart = useAnatomyPart("Content");
    const wasStreaming = useRef(streaming);
    useEffect(() => {
      if (wasStreaming.current !== streaming && description) {
        announceDescription(description);
      }
      wasStreaming.current = streaming;
    }, [streaming, description]);

    return <AnatomyScope><AnatomyPart part={panelPart}>
      <GlassSurface layer="content" static role="region" accessibilityLabel={accessibilityLabel} testID={testID}
        style={[fill, skin.panel, { backgroundColor: tokens.card, borderColor: tokens.border }, style]}>
        <View {...headerPart} style={[skin.header, { borderBottomColor: tokens.border, backgroundColor: innerFill(theme, "muted", "faint") }]}>
          <View style={skin.group}>
            <Text {...titlePart} role="heading" numberOfLines={1} style={[skin.title, { color: tokens.foreground }]}>{title}</Text>
            {!!description && <View {...descriptionPart} accessibilityLiveRegion="polite" aria-live="polite">
              <Text numberOfLines={1} style={[skin.description, { color: tokens["muted-foreground"] }]}>{description}</Text>
            </View>}
          </View>
          {(copyValue != null || actions.length > 0 || !!onClose) && <View {...actionsPart} style={skin.actions}>
            {copyValue != null && <ActionButton
              label={state === "idle" ? copyLabel : COPY_WORDS[state]}
              icon={state === "copied" ? "check" : state === "failed" ? "x" : "copy"}
              disabled={streaming || !copyValue}
              onPress={event => { onCopy?.(copyValue, event); copy(copyValue, onCopy != null); }}
            />}
            {actions.map((action, i) => <ActionButton key={i} {...action} disabled={streaming || action.disabled} />)}
            {onClose && <AnatomyPart part={closePart}><ActionButton icon="x" label={closeLabel} onPress={() => onClose()} /></AnatomyPart>}
          </View>}
        </View>
        <View {...contentPart} style={skin.body}>
          <ScrollView {...frame.target} {...scroll} nestedScrollEnabled accessibilityLabel={accessibilityLabel} aria-label={accessibilityLabel}
            accessibilityState={{ busy: streaming }} aria-busy={streaming} style={[skin.body, FOCUS_RESET]}
            contentContainerStyle={flush ? undefined : skin.padded}>
            {children}
          </ScrollView>
          {frame.innerRing()}
        </View>
      </GlassSurface>
    </AnatomyPart></AnatomyScope>;
  };
}
