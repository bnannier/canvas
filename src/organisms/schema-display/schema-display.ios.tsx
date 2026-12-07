import { Card } from "../../molecules/card/card.ios.js";
import { createSchemaDisplay } from "./schema-display.shared.js";
import { iosSkin } from "./schema-display.styles.js";

/** Document one endpoint with a method, path, nested fields and an example payload. */
export const SchemaDisplay = createSchemaDisplay(iosSkin, { Card });
export type { SchemaDisplayItem, SchemaDisplayProps } from "./schema-display.shared.js";
