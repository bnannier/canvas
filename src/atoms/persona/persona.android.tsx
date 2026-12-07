import { createPersona } from "./persona.shared.js";
import { androidSkin } from "./persona.styles.js";

/** An animated assistant presence with five states and an optional status caption. */
export const Persona = createPersona(androidSkin);
export type { PersonaProps } from "./persona.shared.js";
