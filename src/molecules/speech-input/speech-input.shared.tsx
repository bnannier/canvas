import { Button as WebButton } from "../../atoms/button/button.js";
import { KeepBusyButtonFocused } from "../../atoms/button/button.shared.js";
import { Icon as WebIcon } from "../../atoms/icon/icon.js";
import { AnatomyPart, AnatomyScope, useAnatomyPart, withPartLayout } from "../../style/anatomy.js";
import { alpha, View, useControllableState, useHugStyle, useMeasuredWidth, useTheme, type LayoutStyle } from "../../style/index.js";
import { nextPress, speechName } from "./speech-input.logic.js";
import { SPEECH_RING } from "./speech-input.motion.js";
import { SpeechRings } from "./speech-input.ring.js";

/**
 * A round microphone button for dictation. A press asks the app to start listening, a second
 * press to stop. The app runs speech recognition, puts the text where it belongs and reports
 * back through the booleans below; the kit plays no part in capture.
 */
export interface SpeechInputProps {
  /** Whether the app is listening (CONTROLLED). Pass it whenever recognition can end on its own (a silence timeout, an error). */
  listening?: boolean;
  /** Initial listening state for uncontrolled use. The control then toggles on each press only. */
  defaultListening?: boolean;
  /** Called with the requested state on each press, in both modes. */
  onListeningChange?: (listening: boolean) => void;
  /** Called when a press asks to start: start recognition here (and ask for the microphone the first time). */
  onStart?: () => void;
  /** Called when a press asks to stop: stop recognition here; the last phrase may still arrive. */
  onStop?: () => void;
  /** The app is turning a recording into text: a spinner, presses ignored, named "Transcribing". */
  processing?: boolean;
  /** Microphone access was refused. The control stays enabled and a press calls `onStart` so the app can ask again. */
  denied?: boolean;
  /** This platform or build cannot capture speech: disabled, named "Voice input isn't available". */
  unsupported?: boolean;
  /** Disabled for another reason (a reply is streaming). */
  disabled?: boolean;
  /** The raised neutral idle look (pick one; default is the Button's filled look). Precedence, the Button's: `secondary` > `outline` > `ghost`. Listening is always destructive. */
  secondary?: boolean;
  /** Outlined idle look. Loses to `secondary`. */
  outline?: boolean;
  /** The bare idle look the composer's tools take. Loses to `secondary` and `outline`. */
  ghost?: boolean;
  /** Size (pick one; default is the 32 px circle the composer's tools take). The 28 px circle. Precedence: `small` > `large`. */
  small?: boolean;
  /** Uses the platform’s base control height as the circle diameter. Loses to `small`. */
  large?: boolean;
  /** Replaces the idle name "Start voice input"; the other states keep theirs. */
  accessibilityLabel?: string;
  /** E2E hook on the button. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width. */
  style?: LayoutStyle;
}

export function statusOf(p: SpeechInputProps) {
  if (p.unsupported) return "unsupported";
  if (p.denied) return "denied";
  if (p.processing) return "processing";
  if (p.listening) return "listening";
  return "idle";
}

export function intentOf(p: SpeechInputProps) {
  if (p.secondary) return "secondary";
  if (p.outline) return "outline";
  if (p.ghost) return "ghost";
  return "default";
}

export function sizeOf(p: SpeechInputProps) {
  if (p.small) return "small";
  if (p.large) return "large";
  return "default";
}

const GLYPH = { small: 15, default: 16, large: 16, stop: 13 };
interface SpeechInputParts {
  Button?: typeof WebButton;
  Icon?: typeof WebIcon;
}

export function createSpeechInput(parts: SpeechInputParts = {}) {
  const Button = parts.Button ?? WebButton;
  const Icon = parts.Icon ?? WebIcon;
  return function SpeechInput(props: SpeechInputProps) {
    const [listening, setListening] = useControllableState(props.listening, props.defaultListening ?? false, props.onListeningChange);
    const status = statusOf({ ...props, listening });
    const active = status === "listening";
    const intent = intentOf(props);
    const size = sizeOf(props);
    const { scheme, tokens } = useTheme();
    const hug = useHugStyle();
    const { width, onLayout } = useMeasuredWidth();
    const button = useAnatomyPart("Button");
    const glyph = useAnatomyPart("Glyph");
    const ring = useAnatomyPart("Ring");
    const icon = active ? "square" : status === "denied" || status === "unsupported" ? "micOff" : "mic";

    function press() {
      const action = nextPress(status);
      if (props.disabled || !action) return;
      setListening(action === "start");
      if (action === "start") props.onStart?.();
      else props.onStop?.();
    }

    return (
      <AnatomyScope>
        <View style={[hug, { flexDirection: "row" }, props.style]}>
          <View ref={button?.ref} onLayout={withPartLayout(button, onLayout)}>
            {active && <SpeechRings part={ring} diameter={width || 32} color={alpha(tokens.destructive, SPEECH_RING.alpha[scheme])} />}
            <KeepBusyButtonFocused.Provider value>
              <Button testID={props.testID} onPress={press} accessibilityLabel={speechName(status, props.accessibilityLabel)}
                disabled={props.disabled || props.unsupported} loading={status === "processing"}
                destructive={active} secondary={!active && intent === "secondary"} outline={!active && intent === "outline"}
                ghost={!active && intent === "ghost"} compactIcon={size === "small"} mediumIcon={size === "default"}
                circle={size !== "large"} icon={size === "large"} rounded={size === "large"}
                iconLeft={<AnatomyPart part={glyph}><Icon {...{ [icon]: true }} size={active ? GLYPH.stop : GLYPH[size]} decorative /></AnatomyPart>} />
            </KeepBusyButtonFocused.Provider>
          </View>
        </View>
      </AnatomyScope>
    );
  };
}
