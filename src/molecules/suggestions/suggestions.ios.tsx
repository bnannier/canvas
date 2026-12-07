import { Chip } from "../../atoms/chip/chip.ios.js";
import { createSuggestion, createSuggestions } from "./suggestions.shared.js";
import { iosSkin } from "./suggestions.styles.js";

/** A scrolling or wrapping list of suggested prompts. */
export const Suggestions = createSuggestions(iosSkin);
/** An action chip that sends its displayed prompt. */
export const Suggestion = createSuggestion(iosSkin, { Chip });
export type { SuggestionProps, SuggestionsProps } from "./suggestions.shared.js";
