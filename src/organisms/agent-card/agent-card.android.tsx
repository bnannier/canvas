import { Button } from "../../atoms/button/button.android.js";
import { Accordion } from "../../molecules/accordion/accordion.android.js";
import { Card } from "../../molecules/card/card.android.js";
import { createAgentCard } from "./agent-card.shared.js";
import { androidSkin } from "./agent-card.styles.js";

/** An agent's configuration, with optional instructions, tool disclosures and an output schema. */
export const AgentCard = createAgentCard(androidSkin, { Card, Accordion, Button });
export type { AgentCardProps, AgentCardItem, AgentCardAction } from "./agent-card.shared.js";
