import type { ReactNode } from "react";
import { Linking, type GestureResponderEvent } from "react-native";
import { Button as WebButton } from "../../atoms/button/button.js";
import { Chip as WebChip } from "../../atoms/chip/chip.js";
import { Popover as WebPopover } from "../../atoms/popover/popover.js";
import { Text, View, urlHost, useTheme, useControllableState, useHoverCapable, useHugStyle, type LayoutStyle } from "../../style/index.js";
import { browserOwnsClick } from "../../style/link-press.js";
import { citationName, citationPanelName } from "./inline-citation.logic.js";
import type { InlineCitationSkin } from "./inline-citation.styles.js";

/** A chip that names the source of a claim and previews its page. */
export interface InlineCitationProps {
  /** The cited page's address. The chip displays its host. */
  href: string;
  /** Heading of the card and part of the chip's accessible name. */
  title?: string;
  /** A short description beneath the title. */
  description?: string;
  /** A leading mark supplied by the app. */
  mark?: ReactNode;
  /** Called before opening the cited page in the system browser. */
  onPress?: (event: GestureResponderEvent) => void;
  /** Controlled open state for the source card. */
  open?: boolean;
  /** Initial open state for an uncontrolled card. */
  defaultOpen?: boolean;
  /** Called when the reader opens or closes the card. */
  onOpenChange?: (open: boolean) => void;
  /** Disable the chip and hide its card. */
  disabled?: boolean;
  /** Replaces the accessible name of the chip. */
  accessibilityLabel?: string;
  /** E2E hook on the root. */
  testID?: string;
  /** Outer layout composition. */
  style?: LayoutStyle;
}

interface InlineCitationParts {
  Chip?: typeof WebChip;
  Button?: typeof WebButton;
  Popover?: typeof WebPopover;
}

const newTab = { target: "_blank", rel: "noopener noreferrer" } as const;

export function createInlineCitation(skin: InlineCitationSkin, parts: InlineCitationParts = {}) {
  const Chip = parts.Chip ?? WebChip;
  const Button = parts.Button ?? WebButton;
  const Popover = parts.Popover ?? WebPopover;
  return function InlineCitation(props: InlineCitationProps) {
    const { href, title, description, mark, onPress, disabled } = props;
    const { tokens } = useTheme();
    const hug = useHugStyle();
    const link = useHoverCapable();
    const [open, setOpen] = useControllableState(props.open, props.defaultOpen ?? false, props.onOpenChange);
    const host = urlHost(href);
    function visit(event?: GestureResponderEvent) {
      if (!event || disabled || browserOwnsClick(event)) return;
      onPress?.(event);
      event.preventDefault();
      void Linking.openURL(href);
    }
    return (
      <Popover opensOnHover={!disabled} open={!disabled && open} onOpenChange={props.open === undefined || props.onOpenChange ? setOpen : undefined}
        title={title || undefined} description={description} accessibilityLabel={title ? undefined : citationPanelName(host)}
        testID={props.testID} style={[hug, props.style]}
        trigger={<Chip link disabled={disabled} href={link ? href : undefined} hrefAttrs={newTab}
          icon={mark == null ? undefined : <View aria-hidden importantForAccessibility="no-hide-descendants">
            {typeof mark === "string" || typeof mark === "number" ? <Text>{mark}</Text> : mark}
          </View>}
          accessibilityLabel={props.accessibilityLabel ?? citationName(host, title, link)}
          onPress={link ? visit : () => { if (!open) setOpen(true); }}>{host}</Chip>}>
        {link ? <Text style={skin.host(tokens)}>{host}</Text> :
          <Button inlineLink small href={href} hrefAttrs={newTab} onPress={visit}
            accessibilityLabel={citationName(host, undefined, true)}>{host}</Button>}
      </Popover>
    );
  };
}
