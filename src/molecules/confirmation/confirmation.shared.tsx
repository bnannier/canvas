import { useEffect, useRef, type ComponentRef, type ReactNode } from "react";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import { View, Text, GlassSurface, useFillStyle, type LayoutStyle } from "../../style/index.js";

import { AnatomyScope, useAnatomyPart } from "../../style/anatomy.js";
import { useMaterialTheme } from "../../style/glass-surface/use-material-theme.js";
import { focusInto } from "../../style/accessibility-focus.js";
import { Button as WebButton } from "../../atoms/button/button.js";
import { Icon } from "../../atoms/icon/icon.js";
import type { ConfirmationSkin } from "./confirmation.styles.js";

/** The question an agent asks before a risky call runs, with Deny and Approve. FILL: it spans the parent it is given. */
export interface ConfirmationProps {
  /** The call, word for word from its input: "Run rm -rf dist?". It wraps and is never truncated. */
  title: string;
  /** One line on where the call runs or what it touches. */
  description?: string;
  /** The tool's glyph. @default "wrench" */
  icon?: IconName;
  /** A leading mark the app owns (a connector's logo). Wins over `icon`. */
  mark?: ReactNode;
  /**
   * Content under the question: the call's full input (a `CodeBlock`) or the app's own
   * reason field. With it, Deny and Approve close the row under the content.
   */
  children?: ReactNode;

  /** Called when the reader approves. The app sends the answer and replaces the row. */
  onApprove?: () => void;
  /** Called when the reader denies. The app sends the answer and replaces the row. */
  onDeny?: () => void;
  /** The approve button's words. @default "Approve" */
  approveLabel?: string;
  /** The deny button's words. @default "Deny" */
  denyLabel?: string;

  /** The call cannot be undone: Approve takes the destructive intent. */
  destructive?: boolean;
  /** The approval is being sent: Approve shows progress and both buttons ignore input. */
  approving?: boolean;
  /** The denial is being sent: Deny shows progress and both buttons ignore input. Wins over `approving`. */
  denying?: boolean;
  /** The question can no longer be answered (an earlier turn): both buttons ignore input. */
  disabled?: boolean;
  /** Move focus to Deny when the question appears. Leave off while the reader is typing. */
  autoFocus?: boolean;

  /** Replaces the group's accessible name, which is the title by default. */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

interface ConfirmationParts {
  Button?: typeof WebButton;
}

export function sendingOf(props: Pick<ConfirmationProps, "denying" | "approving">) {
  if (props.denying) return "denying";
  if (props.approving) return "approving";
  return "ready";
}

export function createConfirmation(skin: ConfirmationSkin, parts: ConfirmationParts = {}) {
  const Button = parts.Button ?? WebButton;
  return function Confirmation(props: ConfirmationProps) {
    const frame = useAnatomyPart("Frame");
    const leading = useAnatomyPart("Leading");
    const title = useAnatomyPart("Title");
    const description = useAnatomyPart("Description");
    const actions = useAnatomyPart("Actions");
    const { tokens } = useMaterialTheme({ static: true });
    const fill = useFillStyle("Confirmation");
    const { approveLabel = "Approve", denyLabel = "Deny", icon = "wrench", mark, autoFocus, disabled } = props;
    const sending = sendingOf(props);
    const hosts = props.children != null;
    const denyRef = useRef<ComponentRef<typeof WebButton>>(null);
    const focusOnMount = useRef(autoFocus && !disabled && sending === "ready");
    useEffect(() => {
      if (focusOnMount.current) focusInto(denyRef.current);
    }, []);

    const pair = (
      <View ref={actions?.ref} onLayout={actions?.onLayout} style={skin.actions}>
        <Button ref={denyRef} outline small loading={sending === "denying"} disabled={disabled || sending === "approving"}
          accessibilityLabel={denyLabel + ": " + props.title} onPress={() => props.onDeny?.()}>{denyLabel}</Button>
        <Button primary={!props.destructive} destructive={props.destructive} small loading={sending === "approving"} disabled={disabled || sending === "denying"}
          accessibilityLabel={approveLabel + ": " + props.title} onPress={() => props.onApprove?.()}>{approveLabel}</Button>
      </View>
    );
    const live = autoFocus ? undefined : "polite";
    return (
      <AnatomyScope>
        <GlassSurface layer="content" role="group" accessibilityLabel={props.accessibilityLabel ?? props.title} testID={props.testID}
          style={[skin.frame, { backgroundColor: tokens.card, borderColor: tokens.border }, fill, props.style]}>
          {frame && <View ref={frame.ref} onLayout={frame.onLayout} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />}
          <View style={skin.head}>
            <View style={skin.copy}>
              <View ref={leading?.ref} onLayout={leading?.onLayout} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
                style={[skin.leading, mark == null && { backgroundColor: tokens["primary-soft"] }]}>
                {mark ?? <Icon {...{ [icon]: true }} size={skin.glyphSize} primary decorative />}
              </View>
              <View style={skin.text}>
                <Text ref={title?.ref} onLayout={title?.onLayout} style={[skin.title, { color: tokens.foreground }]}
                  aria-live={live} accessibilityLiveRegion={live}>{props.title}</Text>
                {props.description != null && <Text ref={description?.ref} onLayout={description?.onLayout}
                  style={[skin.description, { color: tokens["subtle-foreground"] }]}>{props.description}</Text>}
              </View>
            </View>
            {!hosts && pair}
          </View>
          {hosts && <View style={skin.content}>{props.children}</View>}
          {hosts && pair}
        </GlassSurface>
      </AnatomyScope>
    );
  };
}
