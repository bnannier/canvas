import { createPersona } from "./persona.shared.js";
import { webSkin } from "./persona.styles.js";

/** An animated assistant presence with five states and an optional status caption. */
export const Persona = createPersona(webSkin);
export type { PersonaProps } from "./persona.shared.js";
