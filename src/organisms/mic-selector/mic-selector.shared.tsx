import { useEffect, useRef, useState } from "react";
import { Text, View } from "../../style/index.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart, withPartRef, withPartLayout } from "../../style/anatomy.js";
import { usePointerCoarse } from "../../style/pointer.js";
import { useMeasuredWidth } from "../../style/container.js";
import { useSizing, type LayoutStyle } from "../../style/sizing.js";
import { spacing, widths } from "../../style/tokens.js";
import { useControllableState } from "../../style/use-controllable-state.js";
import { Button as WebButton } from "../../atoms/button/button.js";
import { Icon as WebIcon } from "../../atoms/icon/icon.js";
import { Popover as WebPopover } from "../../atoms/popover/popover.js";
import { Progress as WebProgress } from "../../atoms/progress/progress.js";
import { Command as WebCommand } from "../command/command.js";
import { deviceName, micGroups, micTriggerName, MIC_SELECTOR_TEXT } from "./mic-selector.logic.js";

/** One audio input. A browser `MediaDeviceInfo` satisfies it. */
export interface MicSelectorDevice {
  /** The device id: what `value` holds and `onValueChange` reports. Stable per site, so it can be stored. */
  deviceId: string;
  /** The device's name; empty until the app has microphone access on the web. A trailing USB id ("(046d:0ab7)") is shown apart, muted. */
  label: string;
}

/**
 * A trigger that names the chosen microphone and opens a searchable list of inputs. The app
 * lists the devices, asks for access and records; the list follows the `devices` it passes,
 * also while open.
 */
export interface MicSelectorProps {
  /** The audio inputs, in display order. Pass a new array when hardware changes; an open list updates. */
  devices: readonly MicSelectorDevice[];
  /** The chosen `deviceId` (CONTROLLED). An id matching no device shows the placeholder and is kept. */
  value?: string;
  /** Initial device for uncontrolled use. */
  defaultValue?: string;
  /** Called with the picked device's id. Picking the chosen device again closes without a call. */
  onValueChange?: (deviceId: string) => void;
  /** Whether the list is open (CONTROLLED). */
  open?: boolean;
  /** Initial open state for uncontrolled use. */
  defaultOpen?: boolean;
  /** Called when the list opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** The app does not have microphone access yet, so names may be hidden: the list starts with the permission row. */
  askPermission?: boolean;
  /** Called when the permission row is chosen. Ask for access here, then pass the named devices. The list stays open. */
  onRequestPermission?: () => void;
  /** Access was refused or failed: the permission row reads `deniedLabel` and choosing it asks again. */
  denied?: boolean;
  /** This platform or build cannot list inputs: the trigger is disabled and says so. */
  unsupported?: boolean;
  /** The app is still listing devices: the empty list reads "Looking for microphones". */
  pending?: boolean;
  /** The chosen input's loudness, 0 to 1. When set, a level bar as wide as the trigger shows under it. */
  level?: number;
  /** Name for a device with an empty label. Default "Unknown microphone". */
  unknownLabel?: string;
  /** Trigger text when no device is chosen or the chosen one is unplugged. Default "Select microphone". */
  placeholder?: string;
  /** Search field prompt and name. Default "Search microphones". */
  searchPlaceholder?: string;
  /** Shown when the search matches nothing. Default "No microphones found". */
  emptyMessage?: string;
  /** The permission row's text. Default "Allow microphone access". */
  permissionLabel?: string;
  /** The permission row's text with `denied`, after a refusal. Default "Couldn't access the microphone". */
  deniedLabel?: string;
  /** Names the panel and leads the trigger's name ("Microphone, Studio Mic"). Default "Microphone". */
  accessibilityLabel?: string;
  /** Dims the trigger and blocks opening. */
  disabled?: boolean;
  /** Size of the trigger (pick one; default is the medium control). The small trigger (32). Precedence: `small` > `large`. */
  small?: boolean;
  /** The large trigger (48). Loses to `small`. */
  large?: boolean;
  /** The trigger (and the level bar) fill the parent instead of hugging the device name. */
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

interface MicSelectorParts {
  Button?: typeof WebButton;
  Icon?: typeof WebIcon;
  Popover?: typeof WebPopover;
  Progress?: typeof WebProgress;
  Command?: typeof WebCommand;
}

export function createMicSelector(parts: MicSelectorParts = {}) {
  const Button = parts.Button ?? WebButton;
  const Icon = parts.Icon ?? WebIcon;
  const Popover = parts.Popover ?? WebPopover;
  const Progress = parts.Progress ?? WebProgress;
  const Command = parts.Command ?? WebCommand;
  return function MicSelector(props: MicSelectorProps) {
    const {
      devices, accessibilityLabel = MIC_SELECTOR_TEXT.purpose, placeholder = MIC_SELECTOR_TEXT.placeholder,
      unknownLabel = MIC_SELECTOR_TEXT.unknown, searchPlaceholder = MIC_SELECTOR_TEXT.search,
    } = props;
    const [value, setValue] = useControllableState(props.value, props.defaultValue);
    const [requestedOpen, setOpen] = useControllableState(props.open, props.defaultOpen ?? false, props.onOpenChange);
    const open = requestedOpen && !props.disabled && !props.unsupported;
    const [permissionRequest, setPermissionRequest] = useState(0);
    const [query, setQuery] = useState("");
    useEffect(() => { if (!open) setQuery(""); }, [open]);

    const anchor = useRef<View>(null);
    const trigger = useAnatomyPart("Trigger");
    const level = useAnatomyPart("Level");
    const panel = useAnatomyPart("Panel");
    const { width, onLayout, measured } = useMeasuredWidth();
    const sizing = useSizing(props);
    const coarse = usePointerCoarse();
    const selected = devices.find(device => device.deviceId === value);
    const chosen = selected && deviceName(selected, unknownLabel);
    const groups = micGroups(devices, query, value, props);
    const size = sizeOf(props);

    return (
      <AnatomyScope>
        <View style={[sizing, { maxWidth: "100%", minWidth: 0 }, props.style]}>
          <View ref={withPartRef(trigger, anchor)} collapsable={false} onLayout={withPartLayout(trigger, onLayout)}>
            <Button outline shrink block={props.block} small={size === "small"} large={size === "large"}
              disabled={props.disabled || props.unsupported} testID={props.testID} expanded={!!open} haspopup="dialog"
              accessibilityLabel={micTriggerName({ purpose: accessibilityLabel, chosen, placeholder, denied: props.denied, unsupported: props.unsupported })}
              iconLeft={<Icon mic={!props.unsupported} micOff={props.unsupported} size={16} decorative />}
              iconRight={<Icon chevronsUpDown size={16} decorative />} onPress={() => setOpen(!open)}>
              <Text numberOfLines={1}>{chosen ?? placeholder}</Text>
            </Button>
          </View>
          {props.level != null && (
            <View {...level} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
              style={{ marginTop: spacing["1.5"], width: "100%" }}>
              {measured && <Progress small value={props.level} />}
            </View>
          )}
          <Popover compact dense anchorRef={anchor} panelWidth={Math.max(widths.xxs, width)}
            accessibilityLabel={accessibilityLabel} open={!!open} onOpenChange={setOpen}>
            <AnatomyPart part={panel}>
              <Command key={permissionRequest} embedded open filtered autoFocus={!coarse} query={query} onQueryChange={setQuery}
                groups={groups} placeholder={searchPlaceholder} accessibilityLabel={searchPlaceholder}
                emptyMessage={props.pending && !devices.length ? MIC_SELECTOR_TEXT.looking : props.emptyMessage ?? MIC_SELECTOR_TEXT.empty}
                testID={props.testID && `${props.testID}-panel`}
                onSelect={(item, index) => {
                  if (props.askPermission && index === 0) {
                    // The permission row can disappear under the pointer. Return focus to search.
                    if (!coarse) setPermissionRequest(request => request + 1);
                    props.onRequestPermission?.();
                    return;
                  }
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
