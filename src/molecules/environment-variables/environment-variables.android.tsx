import { Card } from "../card/card.android.js";
import { Button } from "../../atoms/button/button.android.js";
import { Switch } from "../../atoms/switch/switch.android.js";
import { createEnvironmentVariables } from "./environment-variables.shared.js";
import { androidSkin } from "./environment-variables.styles.js";

// Literal parts allow the docs to render the platform controls in the browser.
/** Project configuration with a shared reveal switch and optional copy controls. */
export const EnvironmentVariables = createEnvironmentVariables(androidSkin, { Card, Switch, Button });
export type { EnvironmentVariablesItem, EnvironmentVariablesProps } from "./environment-variables.shared.js";
