import { Children, type ComponentType, type ReactNode } from "react";
import { createBadge, statusOf as badgeStatus } from "../../atoms/badge/badge.shared.js";
import { Divider } from "../../atoms/divider/divider.js";
import { Icon } from "../../atoms/icon/icon.js";
import { Text, View, isRTL, useTheme, type LayoutStyle } from "../../style/index.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart } from "../../style/anatomy.js";
import { devWarn } from "../../style/dev-warn.js";
import { LIST_ITEM, listProps } from "../../style/list-semantics.js";
import type { CardProps } from "../card/card.shared.js";
import { CHANGE_WORDS, changeTone, versionPhrase } from "./package-info.logic.js";
import { changeBadgeSkin, type PackageInfoSkin } from "./package-info.styles.js";

/** A dependency named in the package manifest. */
export interface PackageInfoItem {
  /** Manifest name. */
  name: string;
  /** Version range, displayed verbatim. */
  version?: string;
}

export interface PackageInfoProps {
  /** Package name. Truncates before the change badge. */
  title: string;
  /** Breaking upgrade, shown in the error tone. */
  major?: boolean;
  /** Feature upgrade, shown in the warning tone. */
  minor?: boolean;
  /** Fix upgrade, shown in the success tone. */
  patch?: boolean;
  /** Newly introduced dependency. */
  added?: boolean;
  /** Dependency taken out. */
  removed?: boolean;
  /** Replaces the word on the change badge. */
  changeLabel?: string;
  /** Version before the change, displayed verbatim. */
  currentVersion?: string;
  /** Version after the change, displayed verbatim. */
  newVersion?: string;
  /** Replaces the spoken version phrase, including the word between the versions. */
  versionLabel?: string;
  /** Short description of the package or reason for the change. */
  description?: string;
  /** Dependencies of this package. */
  dependencies?: readonly PackageInfoItem[];
  /** Heads and names the dependency list. Defaults to "Dependencies". */
  dependenciesLabel?: string;
  /** Additional content under the divider, such as migration notes. */
  children?: ReactNode;
  /** Tighter padding and smaller version text for a list of changes. */
  compact?: boolean;
  /** Test hook on the card. */
  testID?: string;
  /** Position within the parent layout. */
  style?: LayoutStyle;
}

type ChangeProps = Pick<PackageInfoProps, keyof typeof CHANGE_WORDS>;
export function changeOf(p: ChangeProps) {
  if (p.major) return "major";
  if (p.minor) return "minor";
  if (p.patch) return "patch";
  if (p.added) return "added";
  if (p.removed) return "removed";
  return null;
}

function versionArrow() {
  return isRTL() ? { arrowLeft: true } : { arrowRight: true };
}

const ChangeBadge = createBadge(changeBadgeSkin, (props, ink) => {
  const tone = badgeStatus(props);
  const glyph = tone === "info" ? { plus: true } : tone === "neutral" ? { minus: true } : versionArrow();
  return <Icon {...glyph} size={12} color={ink} decorative />;
});

export function createPackageInfo(skin: PackageInfoSkin, { Card }: { Card: ComponentType<CardProps> }) {
  return function PackageInfo(props: PackageInfoProps) {
    const { title, changeLabel, currentVersion, newVersion, versionLabel, description, dependencies,
      dependenciesLabel = "Dependencies", children, compact, testID, style } = props;
    const { tokens } = useTheme();
    const foreground = { color: tokens.foreground };
    const muted = { color: tokens["muted-foreground"] };
    const change = changeOf(props);
    devWarn([props.major, props.minor, props.patch, props.added, props.removed].filter(Boolean).length > 1,
      `[canvas] <PackageInfo />: multiple change props were passed; using ${change}.`);
    const phrase = versionPhrase(currentVersion, newVersion);
    const content = Children.toArray(children).filter(child => child !== "");
    const hasDependencies = !!dependencies?.length;
    const namePart = useAnatomyPart("Name");
    const changePart = useAnatomyPart("Change");
    const versionPart = useAnatomyPart("Version");
    const descriptionPart = useAnatomyPart("Description");
    const dependenciesPart = useAnatomyPart("Dependencies");
    const contentPart = useAnatomyPart("Content");
    const versionStyle = [skin.version, compact && skin.compactText];
    return (
      <AnatomyScope>
        <Card outlined compact testID={testID} style={[compact ? skin.compactFrame : skin.frame, style]}>
          <View style={skin.header}>
            <View {...namePart} style={skin.nameRow}>
              <Icon box decorative size={16} color={muted.color} />
              <Text numberOfLines={1} ellipsizeMode="tail" style={[skin.name, foreground]}>{title}</Text>
            </View>
            {change && (
              <AnatomyPart part={changePart}>
                <ChangeBadge {...{ [changeTone(change)]: true }}>{changeLabel ?? CHANGE_WORDS[change]}</ChangeBadge>
              </AnatomyPart>
            )}
          </View>
          {phrase && (
            <View {...versionPart} accessible accessibilityRole="image" role="img"
              accessibilityLabel={versionLabel ?? phrase} aria-label={versionLabel ?? phrase} style={skin.versionRow}>
              {!!currentVersion && <Text style={[versionStyle, muted]}>{currentVersion}</Text>}
              {!!currentVersion && !!newVersion && <Icon {...versionArrow()} decorative size={12} color={muted.color} />}
              {!!newVersion && <Text style={[versionStyle, foreground, { fontWeight: "500" }]}>{newVersion}</Text>}
            </View>
          )}
          {!!description && <Text {...descriptionPart} style={[skin.description, muted]}>{description}</Text>}
          {(hasDependencies || content.length > 0) && (
            <View style={skin.content}>
              <Divider />
              {hasDependencies && (
                <View {...dependenciesPart} style={skin.dependencies}>
                  <Text aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
                    style={[skin.caption, muted]}>{dependenciesLabel}</Text>
                  <View {...listProps({ label: dependenciesLabel })} style={skin.items}>
                    {dependencies.map(item => (
                      <View key={item.name} {...LIST_ITEM} style={skin.item}>
                        <Text numberOfLines={1} ellipsizeMode="tail" style={[skin.itemText, muted, { flexShrink: 1 }]}>{item.name}</Text>
                        {!!item.version && <Text style={[skin.itemText, foreground]}>{item.version}</Text>}
                      </View>
                    ))}
                  </View>
                </View>
              )}
              {content.length > 0 && (
                <View {...contentPart}>
                  {content.map((child, index) => typeof child === "number" || typeof child === "string"
                    ? <Text key={index} style={[skin.description, foreground]}>{child}</Text> : child)}
                </View>
              )}
            </View>
          )}
        </Card>
      </AnatomyScope>
    );
  };
}
