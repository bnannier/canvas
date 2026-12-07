import { Chip } from "../../atoms/chip/chip.js";
import { createSuggestion, createSuggestions } from "./suggestions.shared.js";
import { webSkin } from "./suggestions.styles.js";

/** A scrolling or wrapping list of suggested prompts. */
export const Suggestions = createSuggestions(webSkin);
/** An action chip that sends its displayed prompt. */
export const Suggestion = createSuggestion(webSkin, { Chip });
export type { SuggestionProps, SuggestionsProps } from "./suggestions.shared.js";
