import { createAudioPlayer } from "./audio-player.shared.js";
import { Button } from "../../atoms/button/button.ios.js";
import { Slider } from "../../atoms/slider/slider.ios.js";
import { Icon } from "../../atoms/icon/icon.ios.js";

/** Play, seek, and adjust a recording inline, or connect the controls to an app-owned player. */
export const AudioPlayer = createAudioPlayer({ Button, Slider, Icon });
export type { AudioPlayerProps, AudioPlayerHandle, AudioPlayerSource } from "./audio-player.shared.js";
