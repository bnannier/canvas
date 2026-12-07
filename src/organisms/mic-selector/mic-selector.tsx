import { createMicSelector } from "./mic-selector.shared.js";

/** Choose an audio input from the searchable list supplied by the app. */
export const MicSelector = createMicSelector();
export type { MicSelectorProps, MicSelectorDevice } from "./mic-selector.shared.js";
