import { Card } from "../card/card.ios.js";
import { Button } from "../../atoms/button/button.ios.js";
import { Switch } from "../../atoms/switch/switch.ios.js";
import { createEnvironmentVariables } from "./environment-variables.shared.js";
import { iosSkin } from "./environment-variables.styles.js";

// Literal parts allow the docs to render the platform controls in the browser.
/** Project configuration with a shared reveal switch and optional copy controls. */
export const EnvironmentVariables = createEnvironmentVariables(iosSkin, { Card, Switch, Button });
export type { EnvironmentVariablesItem, EnvironmentVariablesProps } from "./environment-variables.shared.js";
