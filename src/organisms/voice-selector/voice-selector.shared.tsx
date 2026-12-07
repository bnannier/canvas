import { useEffect, useRef, useState } from "react";
import { View } from "../../style/index.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart, withPartRef } from "../../style/anatomy.js";
import { usePointerCoarse } from "../../style/pointer.js";
import { useSizing, type LayoutStyle } from "../../style/sizing.js";
import { useControllableState } from "../../style/use-controllable-state.js";
import { Button as WebButton } from "../../atoms/button/button.js";
import { Icon as WebIcon } from "../../atoms/icon/icon.js";
import { Popover as WebPopover } from "../../atoms/popover/popover.js";
import { Command as WebCommand } from "../command/command.js";
import { previewName, triggerName, voiceGroups } from "./voice-selector.logic.js";

/** One text-to-speech voice. Plain data the app owns. */
export interface VoiceSelectorVoice {
  /** The voice id: what `value` holds, what `onValueChange` reports, and what the app sends to its speech service. */
  value: string;
  /** The voice's name, the row's title and the trigger's text. */
  label: string;
  /** One line about the voice ("Warm and steady"), last in the row's detail line. */
  description?: string;
  /** Gender in the app's words ("Female"), shown, read and searched as text. */
  gender?: string;
  /** Accent in the app's words ("British"), shown, read and searched as text. No flag is drawn. */
  accent?: string;
  /** Age in the app's words ("Middle-aged"), shown as given. */
  age?: string;
  /** Extra search terms that are never shown ("uk", "narrator"). */
  keywords?: readonly string[];
  /** Heading of the group the voice is listed under. Groups keep the order of their first voice. */
  group?: string;
  /** A key hint at the row's end ("Alt+1"). Text only: the app owns any key listener. */
  shortcut?: string;
}

/**
 * A searchable list of text-to-speech voices behind a trigger that names the chosen one.
 * The card is anchored to the trigger and becomes a sheet on a phone. Each row can carry a
 * preview button; the kit plays nothing, the app plays the sample and reports it.
 * For three or four voices use a `Select`.
 */
export interface VoiceSelectorProps {
  /** The voices, in display order. */
  voices: readonly VoiceSelectorVoice[];
  /** The chosen voice's `value` (CONTROLLED). A value matching no voice shows the placeholder and is kept. */
  value?: string;
  /** Initial voice for uncontrolled use. */
  defaultValue?: string;
  /** Called with the picked voice's `value`. Picking the chosen voice again closes without a call. */
  onValueChange?: (value: string) => void;
  /** Whether the list is open (CONTROLLED). */
  open?: boolean;
  /** Initial open state for uncontrolled use. */
  defaultOpen?: boolean;
  /** Called when the list opens or closes: the trigger, a pick, Escape, an outside press, the sheet's dismissal. */
  onOpenChange?: (open: boolean) => void;
  /** The `value` of the voice whose sample the app is playing or loading; null or omitted when none. */
  previewing?: string | null;
  /** The `previewing` voice's sample is still loading: its button shows the loading state and ignores presses. */
  previewPending?: boolean;
  /**
   * Asks the app to play a voice's sample (`value`) or to stop (`null`). Called when a preview
   * button is pressed (null when it is the playing voice's) and with null when the list closes
   * while a sample plays. Omit to show no preview buttons.
   */
  onPreview?: (value: string | null) => void;
  /** Trigger text when no voice is chosen. Default "Select a voice". */
  placeholder?: string;
  /** Search field prompt and name. Default "Search voices". */
  searchPlaceholder?: string;
  /** Shown when the search matches nothing. Default "No voices found". */
  emptyMessage?: string;
  /** The choice's purpose: names the panel and leads the trigger's name ("Voice, Alloy"). Default "Voice". */
  accessibilityLabel?: string;
  /** Dims the trigger and blocks opening. */
  disabled?: boolean;
  /** The small trigger (32). Size precedence: `small` > `large`; pass neither for the medium control. */
  small?: boolean;
  /** The large trigger (48). Loses to `small`. */
  large?: boolean;
  /** The trigger fills its parent instead of hugging its text. */
  block?: boolean;
  /** E2E hook forwarded to the trigger; the embedded Command takes `${testID}-panel`, so its list is `${testID}-panel-results`. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

export function sizeOf(props: { small?: boolean; large?: boolean }) {
  if (props.small) return "small";
  if (props.large) return "large";
  return "default";
}

interface VoiceSelectorParts {
  Button?: typeof WebButton;
  Icon?: typeof WebIcon;
  Popover?: typeof WebPopover;
  Command?: typeof WebCommand;
}

export function createVoiceSelector(parts: VoiceSelectorParts = {}) {
  const Button = parts.Button ?? WebButton;
  const Icon = parts.Icon ?? WebIcon;
  const Popover = parts.Popover ?? WebPopover;
  const Command = parts.Command ?? WebCommand;
  return function VoiceSelector(props: VoiceSelectorProps) {
    const { voices, accessibilityLabel = "Voice", placeholder = "Select a voice", searchPlaceholder = "Search voices", onPreview, previewing } = props;
    const [value, setValue] = useControllableState(props.value, props.defaultValue);
    const [requestedOpen, setOpen] = useControllableState(props.open, props.defaultOpen ?? false, props.onOpenChange);
    const open = requestedOpen && !props.disabled;
    const [query, setQuery] = useState("");
    const anchor = useRef<View>(null);
    const coarse = usePointerCoarse();
    const trigger = useAnatomyPart("Trigger");
    const panel = useAnatomyPart("Panel");
    const preview = useAnatomyPart("Preview");
    const sizing = useSizing(props);
    const chosen = voices.find(voice => voice.value === value);
    const size = sizeOf(props);
    const wasOpen = useRef(open);
    useEffect(() => {
      if (wasOpen.current && !open) {
        setQuery("");
        if (previewing != null) onPreview?.(null);
      }
      wasOpen.current = open;
    }, [open, previewing, onPreview]);

    const groups = voiceGroups(voices, query, value);
    if (onPreview) {
      for (const [gi, group] of groups.entries()) {
        for (const [ii, row] of group.items.entries()) {
          const playing = previewing === row.id;
          row.trailing = (
            <AnatomyPart part={gi === 0 && ii === 0 ? preview : undefined}>
              <Button ghost compactIcon circle accessibilityLabel={previewName(row, playing)}
                loading={playing && props.previewPending} onPress={() => onPreview(playing ? null : row.id)}
                iconLeft={<Icon play={!playing} pause={playing} size={15} decorative />} />
            </AnatomyPart>
          );
        }
      }
    }

    return (
      <AnatomyScope>
        <View ref={withPartRef(trigger, anchor)} collapsable={false} onLayout={trigger?.onLayout} style={[sizing, props.style]}>
          <Button outline small={size === "small"} large={size === "large"} block={props.block}
            disabled={props.disabled} testID={props.testID} expanded={!!open} haspopup="dialog"
            accessibilityLabel={triggerName(accessibilityLabel, chosen?.label, placeholder)}
            iconRight={<Icon chevronsUpDown size={16} decorative />} onPress={() => setOpen(!open)}>
            {chosen?.label ?? placeholder}
          </Button>
          <Popover compact dense anchorRef={anchor} panelWidth={448} accessibilityLabel={accessibilityLabel}
            open={!!open} onOpenChange={setOpen}>
            <AnatomyPart part={panel}>
              <Command embedded open filtered autoFocus={!coarse} query={query} onQueryChange={setQuery}
                groups={groups} placeholder={searchPlaceholder} accessibilityLabel={searchPlaceholder}
                emptyMessage={props.emptyMessage ?? "No voices found"} testID={props.testID && `${props.testID}-panel`}
                onSelect={item => {
                  if (typeof item.id === "string" && item.id !== value) {
                    setValue(item.id);
                    props.onValueChange?.(item.id);
                  }
                  setOpen(false);
                }} />
            </AnatomyPart>
          </Popover>
        </View>
      </AnatomyScope>
    );
  };
}
