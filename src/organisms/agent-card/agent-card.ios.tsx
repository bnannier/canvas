import { Button } from "../../atoms/button/button.ios.js";
import { Accordion } from "../../molecules/accordion/accordion.ios.js";
import { Card } from "../../molecules/card/card.ios.js";
import { createAgentCard } from "./agent-card.shared.js";
import { iosSkin } from "./agent-card.styles.js";

/** An agent's configuration, with optional instructions, tool disclosures and an output schema. */
export const AgentCard = createAgentCard(iosSkin, { Card, Accordion, Button });
export type { AgentCardProps, AgentCardItem, AgentCardAction } from "./agent-card.shared.js";
