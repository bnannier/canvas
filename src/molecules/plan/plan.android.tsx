import { createPlan } from "./plan.shared.js";
import { androidSkin } from "./plan.styles.js";

/** The steps an agent settled on before it started, under one line that counts progress. */
export const Plan = createPlan(androidSkin);
export type { PlanProps, PlanItem } from "./plan.shared.js";
