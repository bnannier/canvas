import { createAudioPlayer } from "./audio-player.shared.js";

/** Play, seek, and adjust a recording inline, or connect the controls to an app-owned player. */
export const AudioPlayer = createAudioPlayer();
export type { AudioPlayerProps, AudioPlayerHandle, AudioPlayerSource } from "./audio-player.shared.js";
