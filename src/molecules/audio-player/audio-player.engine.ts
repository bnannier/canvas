import type * as ExpoAudioTypes from "expo-audio";
import { useCallback, useEffect, useRef, useState } from "react";
import { sourceFor } from "./audio-player.logic.js";
import type { AudioPlayerProps, AudioPlayerSource } from "./audio-player.shared.js";

type PlaybackStatus = {
  currentTime: number;
  duration: number;
  playing: boolean;
  didJustFinish: boolean;
  isBuffering: boolean;
  isLoaded: boolean;
  error?: string | null;
};

// AudioPlayer's emitted declarations must work without the optional peer.
export type AudioModule = {
  useAudioPlayer(source: ReturnType<typeof sourceFor>, options: { updateInterval: number }): {
    currentStatus: PlaybackStatus;
    loop: boolean;
    muted: boolean;
    volume: number;
    play(): void;
    pause(): void;
    seekTo(seconds: number): Promise<void>;
    addListener(event: "playbackStatusUpdate", listener: (status: PlaybackStatus) => void): { remove(): void };
  };
};

declare const require: (id: string) => unknown;
export let audioModule: AudioModule | undefined;
try {
  // Metro recognises a peer as optional only when the literal require is directly inside try.
  audioModule = require("expo-audio") as typeof ExpoAudioTypes;
} catch {
  audioModule = undefined;
}

export function useAudioEngine(api: AudioModule, source: AudioPlayerSource, props: AudioPlayerProps): AudioPlayerProps {
  const player = api.useAudioPlayer(sourceFor(source), { updateInterval: 250 });
  const [status, setStatus] = useState(() => player.currentStatus);
  useEffect(() => {
    // A cached clip can load between render and the status subscription.
    // Subscribe first, then read the player again to include that transition.
    const subscription = player.addListener("playbackStatusUpdate", setStatus);
    setStatus(player.currentStatus);
    return () => subscription.remove();
  }, [player]);
  const callbacks = useRef(props);
  callbacks.current = props;
  const lastReport = useRef<number | undefined>(undefined);
  const previousStatus = useRef({ playing: false, finished: false, position: 0 });
  const [requestedPlay, setRequestedPlay] = useState(false);
  const [muted, setMuted] = useState(props.muted ?? false);
  const [volume, setVolume] = useState(props.volume ?? 1);
  const [position, setPosition] = useState(status.currentTime);

  const setPlaying = useCallback((next: boolean) => {
    setRequestedPlay(next);
    if (!next) { player.pause(); return; }
    if (player.currentStatus.didJustFinish) void player.seekTo(0).then(() => player.play());
    else player.play();
  }, [player]);

  useEffect(() => { player.loop = !!props.loop; }, [player, props.loop]);
  useEffect(() => { setMuted(props.muted ?? false); }, [props.muted]);
  useEffect(() => { setVolume(props.volume ?? 1); }, [props.volume]);
  useEffect(() => { player.muted = muted; }, [player, muted]);
  useEffect(() => { player.volume = Math.min(1, Math.max(0, volume)); }, [player, volume]);
  useEffect(() => {
    if (props.playing !== undefined && status.isLoaded) setPlaying(props.playing);
  }, [setPlaying, props.playing, status.isLoaded]);

  useEffect(() => {
    const previous = previousStatus.current;
    if (previous.playing !== status.playing) callbacks.current.onPlayingChange?.(status.playing);
    const wrapped = callbacks.current.loop && previous.playing && status.playing && status.currentTime < previous.position;
    if ((status.didJustFinish && !previous.finished) || wrapped) callbacks.current.onEnd?.();
    previousStatus.current = { playing: status.playing, finished: status.didJustFinish, position: status.currentTime };
    setPosition(status.currentTime);
    if ((status.playing || status.didJustFinish) && lastReport.current !== status.currentTime) {
      lastReport.current = status.currentTime;
      callbacks.current.onCurrentTimeChange?.(status.currentTime);
    }
  }, [status]);

  useEffect(() => {
    const requested = props.currentTime;
    if (!status.duration || requested == null || !Number.isFinite(requested) || requested === lastReport.current) return;
    const next = Math.min(status.duration, Math.max(0, requested));
    lastReport.current = next;
    previousStatus.current.position = next;
    setPosition(next);
    void player.seekTo(next);
  }, [player, props.currentTime, status.duration]);

  return {
    ...props, duration: status.duration, playing: status.playing, muted, volume,
    currentTime: position, error: !!status.error, pending: requestedPlay && status.isBuffering && !status.playing,
    onPlayingChange: setPlaying,
    onCurrentTimeChange: next => {
      lastReport.current = next;
      previousStatus.current.position = next;
      setPosition(next);
      void player.seekTo(next);
      props.onCurrentTimeChange?.(next);
    },
    onVolumeChange: next => { setVolume(next); props.onVolumeChange?.(next); },
    onMutedChange: next => { setMuted(next); props.onMutedChange?.(next); },
  };
}
