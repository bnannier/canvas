import { forwardRef, useImperativeHandle, useRef, type ForwardedRef, type KeyboardEvent } from "react";
import type { ViewProps } from "react-native";
import { AnatomyPart, AnatomyScope, useAnatomyPart, withPartLayout } from "../../style/anatomy.js";
import { useMeasuredWidth } from "../../style/container.js";
import { devWarn } from "../../style/dev-warn.js";
import { useHydrated } from "../../style/use-hydrated.js";
import { View, useFillStyle, usePointerCoarse, type LayoutStyle } from "../../style/index.js";
import { Button as WebButton } from "../../atoms/button/button.js";
import { Icon as WebIcon } from "../../atoms/icon/icon.js";
import { Slider as WebSlider } from "../../atoms/slider/slider.js";
import { Row } from "../../atoms/layout/layout.js";
import { Typography } from "../../atoms/typography/typography.js";
import { audioModule, useAudioEngine, type AudioModule } from "./audio-player.engine.js";
import { clockText, keyAction, seekValueText, sourceFor, visibleControls } from "./audio-player.logic.js";

/** What to play: a remote or local URI, a bundled asset from `require(...)`, or speech as base64 with its media type. */
export type AudioPlayerSource =
  | number
  | { uri: string }
  | { base64: string; mediaType: string };

/** Imperative playback, for an app that queues clips or starts playback from elsewhere. */
export interface AudioPlayerHandle {
  /** Start or resume playback. In app-owned mode, calls `onPlayingChange(true)`. */
  play(): void;
  /** Pause playback. In app-owned mode, calls `onPlayingChange(false)`. */
  pause(): void;
  /** Move to `seconds`, clamped to the length. In app-owned mode, calls `onCurrentTimeChange`. */
  seekTo(seconds: number): void;
  /** Move by `seconds`, negative for back, clamped to the length. */
  seekBy(seconds: number): void;
}

export interface AudioPlayerProps {
  // Source
  /** The audio to play. With it the kit plays through the optional `expo-audio` peer; without it nothing plays and the props below describe what the controls show. */
  source?: AudioPlayerSource;

  // Playback
  /** Whether the audio plays. With `source`, a request applied when it changes (`true` at mount starts playback once ready); without, what the Play button shows. */
  playing?: boolean;
  /** Called when playback starts or stops, by a control, a key, the ref, or the end of the audio. */
  onPlayingChange?: (playing: boolean) => void;
  /** The position in seconds. With `source`, a seek when it changes and differs from the last position the player reported; without, what the time and seek bar show. */
  currentTime?: number;
  /** Called with the position every 250 ms while playing, and after each seek the player makes. A seek the app asked for through `currentTime` is not reported back. */
  onCurrentTimeChange?: (seconds: number) => void;
  /** The length in seconds when nothing plays in the kit (no `source`). Absent or 0 shows "--:--". */
  duration?: number;
  /** Play again from the start at the end. */
  loop?: boolean;
  /** Called when the audio plays to its end (each time round, when looping). */
  onEnd?: () => void;

  // Sound
  /** Play without sound. With `source`, a request applied when it changes; without, what the mute control shows. */
  muted?: boolean;
  /** Called when the mute control or the M key changes muting. */
  onMutedChange?: (muted: boolean) => void;
  /** The volume, 0 to 1. Default 1. With `source`, a request applied when it changes; without, what the volume control shows. */
  volume?: number;
  /** Called with the new volume, 0 to 1, from the volume control or the Up and Down keys. */
  onVolumeChange?: (volume: number) => void;

  // State when the app plays (no `source`); first match wins: error, then pending
  /** The audio cannot be played: the controls disable and the Play button says so. */
  error?: boolean;
  /** Playback was asked for and has not started: the Play button shows its loading state. */
  pending?: boolean;

  // Controls
  /** Show the back and forward buttons, each moving `seekOffset` seconds. */
  showSkip?: boolean;
  /** Seconds the back and forward buttons and the J and L keys move. Default 10. */
  seekOffset?: number;
  /** Show the mute button. */
  showMute?: boolean;
  /** Show the volume slider, on a fine pointer and at a width of 448 or more. */
  showVolume?: boolean;
  /** Count the time down to the end ("-2:30") instead of up. */
  remaining?: boolean;

  // Names and layout
  /** The recording's name, used in the names of the player and its controls (default "audio"). */
  accessibilityLabel?: string;
  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Layout only: margins and placement from the parent layout. */
  style?: LayoutStyle;
}

export function stateOf(p: Pick<AudioPlayerProps, "error" | "pending">) {
  if (p.error) return "error";
  if (p.pending) return "pending";
  return "ready";
}

interface AudioPlayerParts {
  Button?: typeof WebButton;
  Slider?: typeof WebSlider;
  Icon?: typeof WebIcon;
}

interface ControlsInput {
  props: AudioPlayerProps;
  parts: AudioPlayerParts;
  handle: ForwardedRef<AudioPlayerHandle>;
}

function Controls(props: AudioPlayerProps & Omit<ControlsInput, "props">) {
  const { parts, handle } = props;
  const Button = parts.Button ?? WebButton;
  const Icon = parts.Icon ?? WebIcon;
  const Slider = parts.Slider ?? WebSlider;
  const { playing, muted, remaining, accessibilityLabel: label = "audio", seekOffset = 10 } = props;
  const disabled = !!props.error;
  const duration = Number.isFinite(props.duration) ? Math.max(0, props.duration ?? 0) : 0;
  const time = Math.max(0, props.currentTime ?? 0);
  const volume = Math.max(0, Math.min(1, props.volume ?? 1));
  const size = useMeasuredWidth();
  const fill = useFillStyle("AudioPlayer");
  const shown = visibleControls({ ...props, ...size, coarse: usePointerCoarse() });
  const sliderFocused = useRef(false);
  const focusProps = { onFocus: () => { sliderFocused.current = true; }, onBlur: () => { sliderFocused.current = false; } };
  const root = useAnatomyPart("Player"), play = useAnatomyPart("Play"), back = useAnatomyPart("Back");
  const forward = useAnatomyPart("Forward"), elapsed = useAnatomyPart("Time"), seek = useAnatomyPart("Seek bar");
  const length = useAnatomyPart("Length"), mute = useAnatomyPart("Mute"), loudness = useAnatomyPart("Volume");

  function seekTo(value: number) {
    if (!disabled && duration > 0 && Number.isFinite(value)) props.onCurrentTimeChange?.(Math.max(0, Math.min(value, duration)));
  }
  function setPlaying(value: boolean) {
    if (!disabled) props.onPlayingChange?.(value);
  }
  const seekBy = (delta: number) => seekTo(time + delta);
  useImperativeHandle(handle, () => ({ play: () => setPlaying(true), pause: () => setPlaying(false), seekBy, seekTo }));
  function onKeyDown(e: KeyboardEvent) {
    if (disabled || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const action = keyAction(e.key, !sliderFocused.current);
    if (!action) return;
    e.preventDefault();
    switch (action) {
      case "toggle": setPlaying(!playing); break;
      case "mute": props.onMutedChange?.(!muted); break;
      case "back": seekBy(-seekOffset); break;
      case "forward": seekBy(seekOffset); break;
      case "backFive": seekBy(-5); break;
      case "forwardFive": seekBy(5); break;
      case "start": seekTo(0); break;
      case "end": seekTo(duration); break;
      case "louder": props.onVolumeChange?.(Math.min(1, volume + 0.05)); break;
      case "quieter": props.onVolumeChange?.(Math.max(0, volume - 0.05)); break;
    }
  }
  const playLabel = disabled ? label + " cannot be played" : (playing ? "Pause " : "Play ") + label;
  const timeText = remaining && duration ? "-" + clockText(Math.max(0, duration - time)) : clockText(time);
  return <AnatomyScope>
    <View role="group" accessibilityLabel={label + " player"} testID={props.testID}
      ref={root?.ref} onLayout={withPartLayout(root, size.onLayout)} style={[fill, props.style]}
      {...({ onKeyDown } as unknown as ViewProps)}>
      <Row tight alignCenter>
        {shown.skip && <AnatomyPart part={back}><Button ghost small icon disabled={disabled} accessibilityLabel={`Back ${seekOffset} seconds`}
          onPress={() => seekBy(-seekOffset)} iconLeft={<Icon rotateCcw size={16} />} /></AnatomyPart>}
        <AnatomyPart part={play}><Button ghost small icon disabled={disabled} loading={stateOf(props) === "pending"} accessibilityLabel={playLabel}
          onPress={() => setPlaying(!playing)} iconLeft={<Icon circleAlert={disabled} pause={!disabled && playing} play={!disabled && !playing} size={16} />} /></AnatomyPart>
        {shown.skip && <AnatomyPart part={forward}><Button ghost small icon disabled={disabled} accessibilityLabel={`Forward ${seekOffset} seconds`}
          onPress={() => seekBy(seekOffset)} iconLeft={<Icon rotateCw size={16} />} /></AnatomyPart>}
        <AnatomyPart part={elapsed}><Typography tiny muted tabular>{disabled ? "--:--" : timeText}</Typography></AnatomyPart>
        <View style={{ flex: 2, minWidth: 0 }} {...focusProps} ref={seek?.ref} onLayout={seek?.onLayout}>
          <Slider small min={0} max={duration || 1} step={1} value={Math.min(time, duration)} onChange={seekTo}
            disabled={disabled || duration <= 0} accessibilityLabel={"Seek " + label} valueText={seekValueText(time, duration)} />
        </View>
        <AnatomyPart part={length}><Typography tiny muted tabular>{disabled ? "--:--" : clockText(duration, true)}</Typography></AnatomyPart>
        {shown.mute && <AnatomyPart part={mute}><Button ghost small icon disabled={disabled} accessibilityLabel={(muted ? "Unmute " : "Mute ") + label}
          onPress={() => props.onMutedChange?.(!muted)} iconLeft={<Icon volumeX={muted} volume2={!muted} size={16} />} /></AnatomyPart>}
        {shown.volume && <View style={{ flex: 1, minWidth: 0 }} {...focusProps} ref={loudness?.ref} onLayout={loudness?.onLayout}>
          <Slider xxxs small percent min={0} max={100} step={5} value={volume * 100} onChange={v => props.onVolumeChange?.(v / 100)}
            disabled={disabled} accessibilityLabel={"Volume " + label} />
        </View>}
      </Row>
    </View>
  </AnatomyScope>;
}

function BuiltIn({ props, parts, handle, api, source }: ControlsInput & { api: AudioModule; source: AudioPlayerSource }) {
  const state = useAudioEngine(api, source, props);
  return <Controls {...state} parts={parts} handle={handle} />;
}

export function createAudioPlayer(parts: AudioPlayerParts = {}, api: AudioModule | null | undefined = audioModule) {
  return forwardRef<AudioPlayerHandle, AudioPlayerProps>(function AudioPlayer(props, ref) {
    const hydrated = useHydrated();
    if (props.source !== undefined && api && hydrated) {
      const source = sourceFor(props.source);
      return <BuiltIn key={typeof source === "number" ? source : source.uri} api={api} source={props.source} props={props} parts={parts} handle={ref} />;
    }
    const unavailable = props.source !== undefined && !api;
    devWarn(unavailable, "[canvas] <AudioPlayer />: install the optional peer expo-audio to play this source, or omit source to use app-owned playback.");
    return <Controls {...props} error={unavailable || props.error} parts={parts} handle={ref} />;
  });
}
