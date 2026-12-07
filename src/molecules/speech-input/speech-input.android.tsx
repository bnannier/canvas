import { Button } from "../../atoms/button/button.android.js";
import { Icon } from "../../atoms/icon/icon.android.js";
import { createSpeechInput } from "./speech-input.shared.js";

/** A round dictation button that asks the app to start or stop listening. */
export const SpeechInput = createSpeechInput({ Button, Icon });
export type { SpeechInputProps } from "./speech-input.shared.js";
