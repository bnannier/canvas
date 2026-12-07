import { createVoiceSelector } from "./voice-selector.shared.js";

/** Search text-to-speech voices and request samples from the app. */
export const VoiceSelector = createVoiceSelector();
export type { VoiceSelectorProps, VoiceSelectorVoice } from "./voice-selector.shared.js";
