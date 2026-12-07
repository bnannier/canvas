import { createAgentCard } from "./agent-card.shared.js";
import { webSkin } from "./agent-card.styles.js";

/** An agent's configuration, with optional instructions, tool disclosures and an output schema. */
export const AgentCard = createAgentCard(webSkin);
export type { AgentCardProps, AgentCardItem, AgentCardAction } from "./agent-card.shared.js";
