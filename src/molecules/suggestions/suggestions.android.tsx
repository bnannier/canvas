import { Chip } from "../../atoms/chip/chip.android.js";
import { createSuggestion, createSuggestions } from "./suggestions.shared.js";
import { androidSkin } from "./suggestions.styles.js";

/** A scrolling or wrapping list of suggested prompts. */
export const Suggestions = createSuggestions(androidSkin);
/** An action chip that sends its displayed prompt. */
export const Suggestion = createSuggestion(androidSkin, { Chip });
export type { SuggestionProps, SuggestionsProps } from "./suggestions.shared.js";
