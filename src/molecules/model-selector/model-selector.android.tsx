import { Dropdown } from "../../atoms/dropdown/dropdown.android.js";
import { createModelSelector } from "./model-selector.shared.js";

/** A single-choice menu for the next message's model, effort, or mode. */
export const ModelSelector = createModelSelector(Dropdown);
export type { ModelSelectorOption, ModelSelectorProps } from "./model-selector.shared.js";
