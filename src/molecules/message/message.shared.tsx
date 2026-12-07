import { Children, type ComponentType, type ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import { View, Text, LayoutAxisProvider, CELL_AXIS, ROW_AXIS, columnAxis, useFillStyle, useTheme, type LayoutStyle } from "../../style/index.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart } from "../../style/anatomy.js";
import { MessageSideProvider } from "../../style/message-side.js";
import { COPY_WORDS, useCopy } from "../../style/clipboard.js";
import { Button as WebButton, type ButtonProps } from "../../atoms/button/button.js";
import { Icon } from "../../atoms/icon/icon.js";
import { GROUP_GAP, type MessageSkin } from "./message.styles.js";
import { TypingLine } from "./typing-line.js";

export interface MessageProps {
  /**
   * The turn's body: a Bubble, a Markdown reply, attachments, any content, stacked in
   * order. A string or number renders in the row's own body text.
   */
  children?: ReactNode;

  // Side.
  /**
   * The reader's own side: the row reverses, so the avatar, the author line, the body and
   * the footer line up at the end. A Bubble inside follows it and needs no `end`.
   */
  end?: boolean;

  /** The sender's picture, normally `<Avatar account />`. It sits beside the body on the sender's side. */
  avatar?: ReactNode;
  /**
   * Keeps the avatar's gutter on a row that shows no avatar, so the rows of a run line up
   * when only one of them shows the picture. Ignored with `compact`.
   */
  indent?: boolean;

  // Density.
  /** No gutter: the avatar rides the author line. The density a narrow thread uses. */
  compact?: boolean;

  /** The sender's name, on the line above the body. It is also how a screen reader learns who spoke. */
  author?: string;
  /** Muted text after the author: a provider, a model, a time. */
  meta?: string;
  /**
   * The muted line under the body: a time, a read receipt, a delivery state. With `error`
   * it says what failed; with `streaming` it is the typing text ("Oliver is typing…").
   */
  description?: string;
  /** Content under the body on the sender's side: retry and rating controls. It follows the Copy action when there is one. */
  footer?: ReactNode;
  /**
   * The text a Copy action writes. Passing it adds a Copy button at the start of the footer
   * line; it reads "Copied" or "Copy failed" for two seconds after a press and is disabled
   * while the row is `streaming`.
   */
  copyValue?: string;
  /**
   * Called with the text when Copy is pressed, before the kit writes it to the clipboard.
   * An app with its own clipboard writes it here.
   */
  onCopy?: (text: string, event: GestureResponderEvent) => void;

  // Status (pick one). Precedence: error > streaming.
  /** The turn failed: `description` takes the destructive ink and is announced politely. */
  error?: boolean;
  /**
   * The turn's content is still arriving: the row shows the typing dots beside
   * `description`, or beside "Responding…" when there is none, and reports itself busy.
   * Clear it when the reply is complete. A row may be `streaming` with no body yet.
   */
  streaming?: boolean;

  /**
   * Names the turn for a screen reader when it shows no `author`, for example "You said".
   * The row then takes the group role with this name.
   */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

export interface MessageGroupProps {
  /** Consecutive Message rows from one sender. Start a new group when the sender changes. */
  children?: ReactNode;
  /** Names the run once for a screen reader (for example "Oliver"); the group then takes the group role. */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

export interface MessageParts {
  Button: ComponentType<ButtonProps>;
}

export function statusOf(p: MessageProps) {
  if (p.error) return "error";
  if (p.streaming) return "streaming";
  return "default";
}

function namedGroup(label?: string) {
  return label ? { role: "group" as const, accessibilityLabel: label, "aria-label": label } : {};
}

export function createMessage(skin: MessageSkin, parts: Partial<MessageParts> = {}) {
  const Button = parts.Button ?? WebButton;
  function CopyAction({ value, onCopy, disabled }: { value: string; onCopy?: MessageProps["onCopy"]; disabled: boolean }) {
    const { state, copy } = useCopy("Message");
    const glyph = state === "copied" ? "check" : state === "failed" ? "x" : "copy";
    return <Button small ghost disabled={disabled} iconLeft={<Icon {...{ [glyph]: true }} decorative size={14} />}
      onPress={event => { onCopy?.(value, event); copy(value, !!onCopy); }}>
      {state === "idle" ? "Copy" : COPY_WORDS[state]}
    </Button>;
  }

  return function Message(props: MessageProps) {
    const { author, meta, avatar, compact, description, children, accessibilityLabel, footer, copyValue } = props;
    const end = !!props.end;
    const status = statusOf(props);
    const fill = useFillStyle("Message");
    const { tokens } = useTheme();
    const row = useAnatomyPart("Row");
    const picture = useAnatomyPart("Avatar");
    const header = useAnatomyPart("Header");
    const body = useAnatomyPart("Body");
    const detail = useAnatomyPart("Description");
    const actions = useAnatomyPart("Footer");
    return (
      <AnatomyScope>
        <MessageSideProvider end={end}>
          <View {...row} {...namedGroup(accessibilityLabel)} testID={props.testID} style={[fill, skin.row(end), props.style]}>
            {!compact && (avatar != null || props.indent) && <View {...picture} style={skin.gutter((!!description && status !== "streaming") || copyValue != null || footer != null)}>{avatar}</View>}
            <View style={skin.content(end)}>
              <LayoutAxisProvider value={columnAxis(!end, ROW_AXIS, true)}>
                {(!!author || !!meta || (compact && avatar != null)) && (
                  <View {...header} style={skin.header(end)}>
                    <LayoutAxisProvider value={ROW_AXIS}>
                      {compact && avatar != null && <AnatomyPart part={picture}>{avatar}</AnatomyPart>}
                      {!!author && <Text numberOfLines={1} style={skin.author(tokens)}>{author}</Text>}
                      {!!meta && <Text numberOfLines={1} style={skin.meta(tokens)}>{meta}</Text>}
                    </LayoutAxisProvider>
                  </View>
                )}
                {children != null && <AnatomyPart part={body}>{Children.map(children, child =>
                  typeof child === "string" || typeof child === "number" ? <Text selectable style={skin.body(tokens)}>{child}</Text> : child
                )}</AnatomyPart>}
                {status === "streaming" ? <AnatomyPart part={detail}><TypingLine skin={skin} label={description || "Responding…"} /></AnatomyPart> :
                  !!description && <Text {...detail} accessibilityLiveRegion={status === "error" ? "polite" : undefined} style={skin.description(tokens, status === "error")}>{description}</Text>}
                {(copyValue != null || footer != null) && <View {...actions} style={skin.footer(end)}>
                  <LayoutAxisProvider value={ROW_AXIS}>
                    {copyValue != null && <CopyAction value={copyValue} onCopy={props.onCopy} disabled={status === "streaming"} />}
                    {footer}
                  </LayoutAxisProvider>
                </View>}
              </LayoutAxisProvider>
            </View>
          </View>
        </MessageSideProvider>
      </AnatomyScope>
    );
  };
}

/** Consecutive turns from one sender, spaced eight points apart. */
export function MessageGroup({ children, accessibilityLabel, testID, style }: MessageGroupProps) {
  const fill = useFillStyle("MessageGroup");
  return <View {...namedGroup(accessibilityLabel)} testID={testID} style={[fill, { gap: GROUP_GAP }, style]}>
    <LayoutAxisProvider value={CELL_AXIS}>{children}</LayoutAxisProvider>
  </View>;
}
