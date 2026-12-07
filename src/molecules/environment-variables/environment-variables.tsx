import { Card } from "../card/card.js";
import { Button } from "../../atoms/button/button.js";
import { createSwitch } from "../../atoms/switch/switch.shared.js";
import { revealSwitchSkin } from "./environment-variables.switch.js";
import { createEnvironmentVariables } from "./environment-variables.shared.js";
import { webSkin } from "./environment-variables.styles.js";

const Switch = createSwitch(revealSwitchSkin);
/** Project configuration with a shared reveal switch and optional copy controls. */
export const EnvironmentVariables = createEnvironmentVariables(webSkin, { Card, Switch, Button });
export type { EnvironmentVariablesItem, EnvironmentVariablesProps } from "./environment-variables.shared.js";
