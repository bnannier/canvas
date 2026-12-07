import { useMemo, useRef, useState } from "react";
import { LayoutAnimation } from "react-native";
import { Icon } from "../../atoms/icon/icon.js";
import { View, Text, Pressable, useControllableState, useFillStyle, useRovingFocus, type RovingItemProps,
  devWarn, isRTL, withInnerFill, supportsNativeDriver, useReducedMotion, enableAndroidLayoutAnimations } from "../../style/index.js";
import { INSET_FOCUS_RING } from "../../style/pressable.js";
import { useHover } from "../../style/hover.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart, type AnatomyTarget } from "../../style/anatomy.js";
import { useComposedRefs } from "../../style/use-composed-refs.js";
import { useIsomorphicLayoutEffect } from "../../style/use-isomorphic-layout-effect.js";
import { DisclosureRotation } from "../../style/disclosure-rotation.js";
import { useMaterialTheme } from "../../style/glass-surface/use-material-theme.js";
import { STATUS_LETTER } from "../../style/file-status.js";
import { nearestVisible, rowLabel, visibleRows, type TreeRow } from "./file-tree.logic.js";
import type { FileTreeSkin } from "./file-tree.styles.js";
import type { IconName } from "../../atoms/icon/icon.glyphs.js";
import type { LayoutStyle } from "../../style/index.js";

enableAndroidLayoutAnimations();

/** One file or folder in a tree. */
export interface FileTreeNode {
  /**
   * The node's full path, unique in the tree: its identity for selection and expansion, and
   * its key.
   */
  path: string;
  /** The name the row shows, usually the path's last segment. One line, cut with an ellipsis. */
  name: string;
  /**
   * The folder's contents, in the order to show them. A node with `children`, an empty list
   * included, is a folder; a node without is a file.
   */
  children?: readonly FileTreeNode[];
  /** New: an "A" at the row's end in the success ink, read as "added". */
  added?: boolean;
  /** Changed: an "M" in the warning ink, read as "modified". */
  modified?: boolean;
  /** Removed: a "D" in the destructive ink, read as "deleted". */
  deleted?: boolean;
  /** Moved: an "R" in the info ink, read as "renamed". */
  renamed?: boolean;
  /** A glyph in place of the default file or folder glyph. */
  icon?: IconName;
}

export interface FileTreeProps {
  /** The tree's top-level files and folders, in the order to show them. */
  nodes: readonly FileTreeNode[];
  /** The tree's accessible name: "Files changed". */
  label?: string;

  /**
   * The picked file's path (controlled). Pass `null` for a controlled tree with nothing
   * picked. Only files are picked; a folder opens and closes.
   */
  value?: string | null;
  /** The file picked at first (uncontrolled). */
  defaultValue?: string;
  /** Called with a file's path when the reader picks a different file. */
  onValueChange?: (value: string) => void;

  /** The paths of the open folders (controlled). A folder not listed is closed. */
  expanded?: readonly string[];
  /**
   * The paths of the folders that start open (uncontrolled), read once. Without it every
   * folder starts open, or closed with `collapsed`.
   */
  defaultExpanded?: readonly string[];
  /**
   * Called when the reader opens or closes a folder, with the paths of every open folder
   * after the change, in tree order.
   */
  onExpandedChange?: (expanded: string[]) => void;
  /** Folders start closed. Ignored when `expanded` or `defaultExpanded` is given. */
  collapsed?: boolean;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Layout only: margins and position inside the parent. The tree's look is not restyled. */
  style?: LayoutStyle;
}

export function nodeStatusOf(node: Pick<FileTreeNode, "deleted" | "added" | "renamed" | "modified">) {
  if (node.deleted) return "deleted";
  if (node.added) return "added";
  if (node.renamed) return "renamed";
  if (node.modified) return "modified";
  return undefined;
}

export function createFileTree(skin: FileTreeSkin) {
  function Row({ row, selected, roving, parts, activate, horizontal, focus, blur }: {
    row: TreeRow; selected: boolean; roving: RovingItemProps;
    parts: { row?: AnatomyTarget; caret?: AnatomyTarget; glyph?: AnatomyTarget; name?: AnatomyTarget; status?: AnatomyTarget };
    activate: () => void; horizontal: (enter: boolean) => void; focus: () => void; blur: () => void;
  }) {
    const { node, open } = row;
    const folder = node.children !== undefined;
    const rtl = isRTL();
    const ref = useComposedRefs(roving.ref, parts.row?.ref);
    const theme = useMaterialTheme({ layer: "content" });
    const { tokens } = theme;
    const { hovered, target } = useHover(skin.rowHover !== null);
    const status = nodeStatusOf(node);
    const name = rowLabel(node, status);
    const washed = selected || hovered;
    const ink = skin.glyphInk(tokens, washed);
    const glyph = node.icon ?? (folder ? (open ? "folderOpen" : "folder") : "file");
    function keyDown(event: { key: string; repeat?: boolean; preventDefault(): void }) {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        horizontal(event.key === (rtl ? "ArrowLeft" : "ArrowRight"));
      } else if (event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        if (!event.repeat) activate();
      } else roving.onKeyDown(event);
    }
    return <Pressable role="treeitem" ref={ref} onLayout={parts.row?.onLayout} {...target}
      accessibilityLabel={name} aria-label={name}
      accessibilityState={folder ? { expanded: open } : { selected }}
      aria-expanded={folder ? open : undefined} aria-selected={folder ? undefined : selected}
      {...{ "aria-level": row.depth + 1, "aria-setsize": row.count, "aria-posinset": row.position,
        focusable: roving.focusable, tabIndex: roving.tabIndex as 0 | -1, onKeyDown: keyDown }}
      onPress={activate} onFocus={focus} onBlur={blur} android_ripple={skin.ripple(tokens)}
      style={({ pressed }) => [skin.row, INSET_FOCUS_RING, { paddingStart: skin.rowInset + row.depth * skin.indent,
        minHeight: skin.minTarget ?? undefined,
        backgroundColor: selected ? tokens["primary-soft"] : hovered ? skin.rowHover?.(tokens) : undefined },
        pressed && withInnerFill(theme, { backgroundColor: tokens.muted }, "firm")]}>
      <View {...parts.caret} style={skin.caret} aria-hidden importantForAccessibility="no-hide-descendants">
        {folder && <DisclosureRotation expanded={open} degrees={rtl ? -90 : 90}>
          <Icon {...{ [rtl ? "chevronLeft" : "chevronRight"]: true }} size={skin.size} color={ink} decorative />
        </DisclosureRotation>}
      </View>
      <AnatomyPart part={parts.glyph}><Icon {...{ [glyph]: true }} size={skin.size} color={ink} decorative /></AnatomyPart>
      <Text {...parts.name} numberOfLines={1} style={[skin.name, { color: tokens.foreground, fontWeight: selected ? "500" : "400" }]}>{node.name}</Text>
      {status && <Text {...parts.status} aria-hidden importantForAccessibility="no"
        style={[skin.status, { color: skin.statusInk(tokens, theme.scheme, status, washed) }]}>{STATUS_LETTER[status]}</Text>}
    </Pressable>;
  }

  return function FileTree({ nodes, label = "Files changed", value, defaultValue, onValueChange, expanded,
    defaultExpanded, onExpandedChange, collapsed, style, testID }: FileTreeProps) {
    const fill = useFillStyle("FileTree");
    const reduced = useReducedMotion();
    const treePart = useAnatomyPart("Tree");
    const folderPart = useAnatomyPart("Folder row");
    const filePart = useAnatomyPart("File row");
    const caretPart = useAnatomyPart("Chevron");
    const glyphPart = useAnatomyPart("Glyph");
    const namePart = useAnatomyPart("Name");
    const statusPart = useAnatomyPart("Status");
    const [picked, pick] = useControllableState(value, defaultValue ?? null, next => {
      if (next !== null) onValueChange?.(next);
    });
    const controlled = useMemo(() => expanded && { byDefault: false, paths: new Map(expanded.map(path => [path, true])) }, [expanded]);
    const [initial] = useState(() => ({
      byDefault: !defaultExpanded && !collapsed,
      paths: new Map(defaultExpanded?.map(path => [path, true])),
    }));
    const [expansion, setExpansion] = useControllableState(controlled, initial);
    const isOpen = (path: string) => expansion.paths.get(path) ?? expansion.byDefault;
    const folders = useMemo(() => {
      const all = visibleRows(nodes, () => true);
      const seen = new Set<string>();
      for (const { node } of all) {
        if (seen.has(node.path)) devWarn(true, `[canvas] <FileTree />: duplicate path "${node.path}". Use a unique path for every node.`);
        seen.add(node.path);
      }
      return all.filter(row => row.node.children).map(row => row.node.path);
    }, [nodes]);
    const rows = visibleRows(nodes, isOpen);
    const previous = useRef(rows);
    const [cursor, setCursor] = useState<string | null>(null);
    const focused = useRef<string | null>(null);
    const missingFocus = focused.current !== null && !rows.some(row => row.node.path === focused.current);
    const index = missingFocus ? nearestVisible(rows, focused.current!, previous.current) :
      Math.max(0, rows.findIndex(row => row.node.path === (cursor ?? picked) && (cursor !== null || !row.node.children)));
    const { getItemProps, focusItem } = useRovingFocus({ count: rows.length, active: index,
      orientation: "vertical", loop: false, onActivate: i => setCursor(rows[i]!.node.path) });
    useIsomorphicLayoutEffect(() => {
      previous.current = rows;
      if (missingFocus) {
        focused.current = rows[index]?.node.path ?? null;
        setCursor(focused.current);
        if (rows.length) focusItem(index);
      }
    });

    function toggle(path: string) {
      const open = !isOpen(path);
      if (supportsNativeDriver && !reduced) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setExpansion({ ...expansion, paths: new Map(expansion.paths).set(path, open) });
      onExpandedChange?.(folders.filter(p => p === path ? open : isOpen(p)));
    }
    const firstFolder = rows.findIndex(row => row.node.children);
    const firstFile = rows.findIndex(row => !row.node.children);
    const firstStatus = rows.findIndex(row => nodeStatusOf(row.node));
    return <AnatomyScope><View {...treePart} role="tree" collapsable={false} testID={testID}
      accessibilityLabel={label} aria-label={label} style={[fill, style]}>
      {rows.map((row, i) => {
        const { node } = row;
        return <Row key={node.path} row={row} selected={!node.children && picked === node.path} roving={getItemProps(i)}
          parts={{ row: i === firstFile ? filePart : i === firstFolder ? folderPart : undefined,
            caret: i === firstFolder ? caretPart : undefined, glyph: i === 0 ? glyphPart : undefined,
            name: i === 0 ? namePart : undefined, status: i === firstStatus ? statusPart : undefined }}
          focus={() => { focused.current = node.path; setCursor(node.path); }}
          blur={() => { focused.current = null; setCursor(null); }}
          activate={() => {
            if (node.children) toggle(node.path);
            else if (picked !== node.path) pick(node.path);
          }}
          horizontal={enter => {
            if (node.children && enter !== row.open) toggle(node.path);
            else if (enter && node.children?.length) focusItem(i + 1);
            else if (!enter && row.parent >= 0) focusItem(row.parent);
          }} />;
      })}
    </View></AnatomyScope>;
  };
}
