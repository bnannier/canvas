import { createPlan } from "./plan.shared.js";
import { webSkin } from "./plan.styles.js";

/** The steps an agent settled on before it started, under one line that counts progress. */
export const Plan = createPlan(webSkin);
export type { PlanProps, PlanItem } from "./plan.shared.js";
