import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import { Icon, type IconName } from "../../atoms/icon/icon.js";
import { Text, View, useFillStyle, useTheme, withInnerFill, devWarn, type LayoutStyle } from "../../style/index.js";

import { Badge } from "../../atoms/badge/badge.js";
import { Button as WebButton } from "../../atoms/button/button.js";
import { Accordion as WebAccordion } from "../../molecules/accordion/accordion.js";
import { Card as WebCard } from "../../molecules/card/card.js";
import { CodeBlock } from "../../molecules/code-block/code-block.js";
import { AnatomyScope, useAnatomyPart } from "../../style/anatomy.js";
import { accordionValue, hasText, openNames, schemaText } from "./agent-card.logic.js";
import type { AgentCardSkin } from "./agent-card.styles.js";

/** One tool the agent may call: a row that opens into its input schema. */
export interface AgentCardItem {
  /** The tool's name, as the model calls it: "search_web". The row's title and its accessible name; unique in the card. */
  name: string;
  /** What the tool does, drawn as the row's muted second line. */
  description?: string;
  /**
   * The tool's input schema. An object is printed as JSON with two-space indents; a string is
   * shown as given. Pass JSON Schema: convert a Zod schema or an AI SDK wrapper before passing it.
   */
  schema?: string | object;
  /** The row does not open and reads dimmed. */
  disabled?: boolean;
}

/** One icon action at the end of the header: "Expand all", "Edit agent". */
export interface AgentCardAction {
  /** The glyph the button draws. */
  icon: IconName;
  /** The button's accessible name, since it shows no text. */
  label: string;
  /** Called when the button is pressed. */
  onPress?: (event: GestureResponderEvent) => void;
  /** The button does not respond and reads dimmed. */
  disabled?: boolean;
  /** Reports the button as a selected toggle. Pass `false` for a toggle that is off; omit it for a plain action. */
  selected?: boolean;
}

export interface AgentCardProps {
  // Header
  /** The agent's name. One line, cut with an ellipsis when the row is narrow. */
  title: string;
  /** The model the agent runs on, drawn as a badge after the title: "claude-sonnet-4". */
  model?: string;
  /** The leading glyph. Default `bot`. Hidden from assistive technology. */
  icon?: IconName;
  /** The agent's picture, in the place of the glyph; wins over `icon`. */
  avatar?: ReactNode;
  /** A short trailing value at the end of the header: "3 tools". */
  detail?: string | number;
  /** Icon buttons at the end of the header, after `detail`. */
  actions?: readonly AgentCardAction[];

  // Sections
  /** The system prompt. Line breaks are kept; the text is plain, never Markdown. */
  instructions?: string;
  /** The tools the agent may call, top to bottom. */
  tools?: readonly AgentCardItem[];
  /** The schema of the agent's output, as text: a TypeScript type, JSON Schema or Zod source. */
  outputSchema?: string;
  /** The grammar `outputSchema` is highlighted in. Default "typescript". */
  outputSchemaLanguage?: string;

  // Open tools
  /** The names of the open tools, controlled. Pair with `onExpandedChange`. */
  expanded?: readonly string[];
  /** The names of the tools open at first, uncontrolled. Read once. */
  defaultExpanded?: readonly string[];
  /** Called with the names of the open tools whenever a row opens or closes. */
  onExpandedChange?: (expanded: string[]) => void;
  /** Open one tool at a time: opening a row closes the others. Several may be open by default. */
  single?: boolean;
  /** Every tool row stops opening and reads dimmed. */
  disabled?: boolean;

  // Words
  /** The instructions heading. Default "Instructions". */
  instructionsLabel?: string;
  /** The tools heading and the accessible name of the tool group. Default "Tools". */
  toolsLabel?: string;
  /** The output schema heading. Default "Output schema". */
  outputSchemaLabel?: string;
  /** The panel of a tool with no `schema`. Default "Takes no input". */
  noInputLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

interface AgentCardParts {
  Card?: typeof WebCard;
  Accordion?: typeof WebAccordion;
  Button?: typeof WebButton;
}

// Accordion mounts panel content on demand, so closed tools do no serialization work.
function ToolSchema({ schema, maxLines }: { schema: string | object; maxLines: number }) {
  return <CodeBlock code={schemaText(schema)} language="json" compact copy headerless maxLines={maxLines} />;
}

export function createAgentCard(skin: AgentCardSkin, parts: AgentCardParts = {}) {
  const Card = parts.Card ?? WebCard;
  const Accordion = parts.Accordion ?? WebAccordion;
  const Button = parts.Button ?? WebButton;
  return function AgentCard({
    title, model, detail, icon = "bot", avatar, actions, instructions, tools = [], outputSchema,
    outputSchemaLanguage = "typescript", expanded, defaultExpanded, onExpandedChange,
    single = false, disabled, instructionsLabel = "Instructions", toolsLabel = "Tools",
    outputSchemaLabel = "Output schema", noInputLabel = "Takes no input", testID, style,
  }: AgentCardProps) {
    const theme = useTheme();
    const { tokens } = theme;
    const fill = useFillStyle("AgentCard");
    const cardPart = useAnatomyPart("Card");
    const headerPart = useAnatomyPart("Header");
    const namePart = useAnatomyPart("Name");
    const modelPart = useAnatomyPart("Model");
    const instructionsPart = useAnatomyPart("Instructions");
    const toolsPart = useAnatomyPart("Tools");
    const outputPart = useAnatomyPart("Output");
    const secondaryInk = { color: tokens["subtle-foreground"] };
    const heading = (label: string) => <Text role="heading" style={[skin.sectionLabel, secondaryInk]}>{label}</Text>;
    const items = tools.map(tool => ({
      key: tool.name, title: tool.name, description: tool.description, disabled: tool.disabled,
      content: tool.schema == null ? noInputLabel : <ToolSchema schema={tool.schema} maxLines={skin.schemaLines} />,
    }));
    devWarn(new Set(items.map(item => item.key)).size !== items.length, "[canvas] AgentCard tool names must be unique.");

    return <AnatomyScope>
      <View {...cardPart} testID={testID} style={[fill, style]}>
        <Card>
          <View style={skin.column}>
            <View {...headerPart} style={skin.header}>
              {avatar ?? <Icon {...{ [icon]: true }} size={skin.glyphSize} subtle decorative />}
              <Text {...namePart} role="heading" numberOfLines={1} style={[skin.name, { color: tokens.foreground }]}>{title}</Text>
              {hasText(model) && <View {...modelPart} style={{ flexShrink: 1, minWidth: 0 }}>
                <Badge secondary mono small truncate>{model}</Badge>
              </View>}
              {(detail != null || !!actions?.length) && <View style={{ flexGrow: 1 }} />}
              {detail != null && <Text style={[skin.detail, secondaryInk]}>{detail}</Text>}
              {actions?.map(action => <Button key={action.label} ghost compactIcon accessibilityLabel={action.label}
                selected={action.selected} disabled={action.disabled} onPress={action.onPress}
                iconLeft={<Icon {...{ [action.icon]: true }} size={skin.glyphSize} decorative />} />)}
            </View>
            {hasText(instructions) && <View {...instructionsPart} style={skin.section}>
              {heading(instructionsLabel)}
              <View style={withInnerFill(theme, { ...skin.well, backgroundColor: tokens.muted })}>
                <Text style={[skin.instructions, { color: tokens.foreground }]}>{instructions}</Text>
              </View>
            </View>}
            {items.length > 0 && <View {...toolsPart} style={skin.section} role="group" accessibilityLabel={toolsLabel} aria-label={toolsLabel}>
              {heading(toolsLabel)}
              <Accordion items={items} multiple={!single} disabled={disabled}
                value={accordionValue(expanded, single)} defaultValue={accordionValue(defaultExpanded, single)}
                onValueChange={value => onExpandedChange?.(openNames(value))} />
            </View>}
            {hasText(outputSchema) && <View {...outputPart} style={skin.section}>
              {heading(outputSchemaLabel)}
              <CodeBlock code={outputSchema} language={outputSchemaLanguage} compact copy headerless maxLines={skin.schemaLines} />
            </View>}
          </View>
        </Card>
      </View>
    </AnatomyScope>;
  };
}
