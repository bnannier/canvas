import { Card } from "../../molecules/card/card.android.js";
import { createSchemaDisplay } from "./schema-display.shared.js";
import { androidSkin } from "./schema-display.styles.js";

/** Document one endpoint with a method, path, nested fields and an example payload. */
export const SchemaDisplay = createSchemaDisplay(androidSkin, { Card });
export type { SchemaDisplayItem, SchemaDisplayProps } from "./schema-display.shared.js";
