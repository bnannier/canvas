import { Fragment, type ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import { LayoutAnimation, StyleSheet } from "react-native";
import { Button as WebButton } from "../../atoms/button/button.js";
import { Icon } from "../../atoms/icon/icon.js";
import { GlassSurface, Pressable, Text, View, enableAndroidLayoutAnimations, supportsNativeDriver,
  useFillStyle, useReducedMotion, useTheme, withInnerFill, type LayoutStyle } from "../../style/index.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart } from "../../style/anatomy.js";
import { useCopy, COPY_WORDS } from "../../style/clipboard.js";
import { STATUS_LETTER, STATUS_TONE } from "../../style/file-status.js";
import { useHover } from "../../style/hover.js";
import { isolate } from "../../style/isolate.js";
import { LIST_ITEM, listProps } from "../../style/list-semantics.js";
import { INSET_FOCUS_RING } from "../../style/pressable.js";
import { statusColors } from "../../style/status.js";
import { useControllableState } from "../../style/use-controllable-state.js";
import { commitLabel, countText, fileLabel, shortHash } from "./commit.logic.js";
import type { CommitSkin } from "./commit.styles.js";

/** One file a commit changed. */
export interface CommitFile {
  /** The file's path from the repository root, drawn in the code face on one line. Also the row's key. */
  path: string;
  /** The commit created the file: an "A" in the success ink, read as "added". */
  added?: boolean;
  /** The commit changed the file: an "M" in the warning ink, read as "modified". */
  modified?: boolean;
  /** The commit removed the file: a "D" in the destructive ink, read as "deleted". */
  deleted?: boolean;
  /** The commit moved the file: an "R" in the info ink, read as "renamed". */
  renamed?: boolean;
  /** Lines added, drawn as "+N" in the success ink. 0 or absent draws nothing. */
  additions?: number;
  /** Lines removed, drawn as "-N" in the destructive ink. 0 or absent draws nothing. */
  deletions?: number;
}

/** One extra icon action at the end of the header, after the copy control. */
export interface CommitAction {
  /** The glyph the button draws. */
  icon: IconName;
  /** The button's whole accessible name, since it shows no text: "Open a1b2c3d on GitHub". */
  label: string;
  /** Called when the button is pressed. */
  onPress?: (event: GestureResponderEvent) => void;
  /** The action cannot be pressed: dimmed and out of the tab order. */
  disabled?: boolean;
}

export interface CommitProps {
  /** The commit's subject line: the card's title, on one line. */
  message: string;
  /**
   * The full commit hash. The card shows its first seven characters in the code face, and the
   * copy control writes all of it.
   */
  hash: string;
  /** Who made the commit, in the metadata line after the hash. */
  author?: string;
  /**
   * A leading identity for the author: pass a kit `Avatar` (`small`). It is decorative here,
   * because the author's name is `author`.
   */
  avatar?: ReactNode;
  /**
   * When the commit was made, as text the app has already formatted: "2 hours ago", "Mar 4".
   * It is drawn as given; the component formats no dates.
   */
  time?: string;
  /** One more item at the end of the metadata line: "3 files", a branch name. */
  meta?: string;

  /**
   * The files the commit changed. With at least one file the header is a button that opens
   * the list; with none the card is its header alone, and its text can be selected.
   */
  files?: readonly CommitFile[];
  /** The accessible name of the file list. Default "Changed files". */
  filesLabel?: string;

  /** Whether the file list is open (controlled). */
  open?: boolean;
  /** Whether the file list starts open (uncontrolled). */
  defaultOpen?: boolean;
  /** Called with the new state when the header is pressed. */
  onOpenChange?: (open: boolean) => void;
  /** The header cannot open or close the list. The copy control and the actions still work. */
  disabled?: boolean;

  /** Show the copy control at the end of the header. */
  copy?: boolean;
  /** The exact text the copy control writes, in place of `hash`. */
  copyValue?: string;
  /**
   * Called with the copied text when the copy control is pressed. When given, the app is
   * taken to have handled the write and the control shows "Copied".
   */
  onCopy?: (text: string, event: GestureResponderEvent) => void;
  /** The copy control's accessible name while idle. Default "Copy commit hash". */
  copyLabel?: string;
  /** Extra icon actions after the copy control. */
  actions?: readonly CommitAction[];

  /** Replaces the header button's composed name (message, short hash, author, time, meta). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Layout only: margins and position inside the parent. The card's look is not restyled. */
  style?: LayoutStyle;
}

export function fileStatusOf(file: Pick<CommitFile, "deleted" | "added" | "renamed" | "modified">) {
  if (file.deleted) return "deleted";
  if (file.added) return "added";
  if (file.renamed) return "renamed";
  if (file.modified) return "modified";
  return undefined;
}

const hidden = { accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants", "aria-hidden": true } as const;
enableAndroidLayoutAnimations();

export function createCommit(skin: CommitSkin, { Button = WebButton }: { Button?: typeof WebButton } = {}) {
  return function Commit(props: CommitProps) {
    const { message, hash, author, avatar, time, meta, files, filesLabel = "Changed files", actions,
      disabled, copy, copyLabel = "Copy commit hash", accessibilityLabel, style, testID } = props;
    const cardPart = useAnatomyPart("Card");
    const headerPart = useAnatomyPart("Header");
    const messagePart = useAnatomyPart("Message");
    const metadataPart = useAnatomyPart("Metadata");
    const copyPart = useAnatomyPart("Copy button");
    const chevronPart = useAnatomyPart("Chevron");
    const listPart = useAnatomyPart("File list");
    const rowPart = useAnatomyPart("File row");
    const fill = useFillStyle("Commit");
    const theme = useTheme();
    const { tokens } = theme;
    const subtle = tokens["subtle-foreground"] ?? tokens["muted-foreground"];
    const hasFiles = !!files?.length;
    const { target, hovered } = useHover(hasFiles && !disabled);
    const [open, setOpen] = useControllableState(props.open, props.defaultOpen ?? false, props.onOpenChange);
    const reduced = useReducedMotion();
    const clipboard = useCopy("Commit");
    function toggle() {
      if (supportsNativeDriver && !reduced) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setOpen(!open);
    }
    function copyHash(event: GestureResponderEvent) {
      const text = props.copyValue ?? hash;
      props.onCopy?.(text, event);
      clipboard.copy(text, props.onCopy != null);
    }
    const metadata = [author, time, meta].filter(Boolean);
    const copyIcon = clipboard.state === "idle" ? "copy" : clipboard.state === "copied" ? "check" : "x";
    const dim = disabled && hasFiles ? { opacity: 0.45 } : undefined;
    return (
      <AnatomyScope>
        <AnatomyPart part={cardPart}>
          <GlassSurface layer="content" testID={testID} style={[skin.frame, { borderColor: tokens.border, backgroundColor: tokens.card }, fill, style]}>
            <View {...headerPart} style={skin.header}>
              {hasFiles && (
                <Pressable {...target} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? commitLabel(message, hash, author, time, meta)}
                  accessibilityState={{ expanded: open, disabled }} aria-expanded={open} disabled={disabled} onPress={toggle}
                  android_ripple={skin.ripple(tokens)} style={({ pressed }) => [StyleSheet.absoluteFill, INSET_FOCUS_RING,
                    (pressed || hovered) && !disabled && withInnerFill(theme, { backgroundColor: pressed ? tokens.muted : tokens.secondary })]} />
              )}
              {!!avatar && <View {...hidden} style={[{ pointerEvents: "none" }, dim]}>{avatar}</View>}
              <View {...(hasFiles ? hidden : {})} style={[skin.body, dim, { pointerEvents: hasFiles ? "none" : "auto" }]}>
                <Text {...messagePart} selectable={!hasFiles} numberOfLines={1} style={[skin.message, { color: tokens.foreground }]}>{message}</Text>
                <View {...metadataPart} style={skin.metadata}>
                  <View style={skin.hash}>
                    <Icon gitCommitHorizontal decorative size={14} color={subtle} />
                    <Text selectable={!hasFiles} numberOfLines={1} style={[skin.mono, { color: subtle }]}>{isolate(shortHash(hash))}</Text>
                  </View>
                  {metadata.map((item, index) => <Fragment key={index}>
                    <Text style={[skin.detail, { color: subtle }]}>•</Text>
                    <Text selectable={!hasFiles} numberOfLines={1} style={[skin.detail, { color: subtle }]}>{item}</Text>
                  </Fragment>)}
                </View>
              </View>
              {(copy || !!actions?.length) && <View style={[skin.actions, { pointerEvents: "box-none" }]}>
                {copy && <AnatomyPart part={copyPart}>
                  <Button ghost compactIcon accessibilityLabel={clipboard.state === "idle" ? copyLabel : COPY_WORDS[clipboard.state]}
                    onPress={copyHash} iconLeft={<Icon {...{ [copyIcon]: true }} decorative size={16} color={subtle} />} />
                </AnatomyPart>}
                {actions?.map(action => <Button key={action.label} ghost compactIcon disabled={action.disabled} accessibilityLabel={action.label}
                  onPress={action.onPress} iconLeft={<Icon {...{ [action.icon]: true }} decorative size={16} color={subtle} />} />)}
              </View>}
              {hasFiles && <View {...chevronPart} {...hidden} style={[{ pointerEvents: "none" }, dim]}>
                <Icon chevronDown disclosure expanded={open} size={16} color={subtle} decorative />
              </View>}
            </View>
            {hasFiles && open && <View {...listPart} {...listProps({ label: filesLabel })} style={[skin.list, { borderTopColor: tokens.border }]}>
              {files.map((file, index) => {
                const status = fileStatusOf(file);
                const additions = countText("+", file.additions);
                const deletions = countText("-", file.deletions);
                return <View key={file.path} {...(index === 0 ? rowPart : undefined)} {...LIST_ITEM} accessible accessibilityLabel={fileLabel(file, status)}>
                  <View {...hidden} style={skin.file}>
                    <Text style={[skin.mono, skin.letter, { color: status && statusColors(tokens, STATUS_TONE[status]).ink }]}>
                      {status && STATUS_LETTER[status]}
                    </Text>
                    <Icon file decorative size={14} color={subtle} />
                    <Text numberOfLines={1} ellipsizeMode="head" style={[skin.mono, skin.path, { color: tokens.foreground }]}>{isolate(file.path)}</Text>
                    {additions && <Text style={[skin.mono, skin.count, { color: statusColors(tokens, "success").ink }]}>{additions}</Text>}
                    {deletions && <Text style={[skin.mono, skin.count, { color: statusColors(tokens, "error").ink }]}>{deletions}</Text>}
                  </View>
                </View>;
              })}
            </View>}
          </GlassSurface>
        </AnatomyPart>
      </AnatomyScope>
    );
  };
}
