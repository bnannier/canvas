import { useState, type ReactNode } from "react";
import { LayoutAnimation } from "react-native";
import { Badge } from "../../atoms/badge/badge.js";
import { Icon } from "../../atoms/icon/icon.js";
import type { Card } from "../../molecules/card/card.js";
import { CodeBlock } from "../../molecules/code-block/code-block.js";
import { AnatomyScope, useAnatomyPart, type AnatomyTarget } from "../../style/anatomy.js";
import { useHover } from "../../style/hover.js";
import { Pressable, Text, View, pressDim, supportsNativeDriver, surfaceRipple, useFillStyle, useReducedMotion, useTheme, withInnerFill, type LayoutStyle } from "../../style/index.js";
import { isolate } from "../../style/isolate.js";
import { LIST_ITEM, listProps } from "../../style/list-semantics.js";
import { INSET_FOCUS_RING } from "../../style/pressable.js";
import { primaryText } from "../../style/primary-text.js";
import { childrenOf, fieldLabel, methodTone, pathRuns, startsOpen } from "./schema-display.logic.js";
import type { SchemaDisplaySkin } from "./schema-display.styles.js";

/** One parameter or body field. A field with `properties` or `items` opens into its children. */
export interface SchemaDisplayItem {
  /** The field or parameter name, in the code face. Part of the row's accessible name. */
  name: string;
  /** The type as the schema spells it: "string", "integer", "object", "array". Drawn as a code chip. */
  type: string;
  /** What the field holds. Drawn under the row, outside its button, and read after it. */
  description?: string;
  /** The field is required: the required word is written beside it. */
  required?: boolean;
  /** Where a parameter travels, as the API names it: "path", "query", "header", "cookie". Drawn as a second chip. */
  location?: string;
  /** An object's fields. The row opens into them. */
  properties?: readonly SchemaDisplayItem[];
  /** An array's element. The row opens into one child named after it with `[]`. */
  items?: Omit<SchemaDisplayItem, "name">;
}
export interface SchemaDisplayProps {
  // Endpoint
  /** The HTTP method: "GET", "POST", "PUT", "PATCH", "DELETE" or another. Sets the badge's tone; drawn in capitals. */
  method?: string;
  /** The path. Every `{name}` segment is drawn in the accent's text ink. */
  path: string;
  /** What the endpoint does. */
  description?: string;

  // Fields
  /** Path, query and header parameters. */
  parameters?: readonly SchemaDisplayItem[];
  /** The request body's fields. */
  requestBody?: readonly SchemaDisplayItem[];
  /** The response body's fields. */
  responseBody?: readonly SchemaDisplayItem[];
  /** Every section starts closed. Sections start open by default. */
  collapsed?: boolean;

  // Example
  /** An example payload, shown under the sections in a code block with copy. */
  example?: string;
  /** The grammar the example is highlighted in. Default "json". */
  exampleLanguage?: string;

  // Words
  /** The parameters heading. Default "Parameters". */
  parametersLabel?: string;
  /** The request body heading. Default "Request body". */
  requestLabel?: string;
  /** The response heading. Default "Response". */
  responseLabel?: string;
  /** The example's label. Default "Example response". */
  exampleLabel?: string;
  /** The word written beside a required field and read in its name. Default "required". */
  requiredLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

interface DisclosureProps {
  label: string;
  open: boolean;
  toggle: () => void;
  section?: boolean;
  depth?: number;
  children: (ink: string) => ReactNode;
}

function useDisclosure(initial: boolean) {
  const [open, setOpen] = useState(initial);
  const reduced = useReducedMotion();
  function toggle() {
    if (supportsNativeDriver && !reduced) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen(current => !current);
  }
  return { open, toggle };
}

interface SchemaDisplayParts { Card: typeof Card }

export function createSchemaDisplay(skin: SchemaDisplaySkin, { Card }: SchemaDisplayParts) {
  function Disclosure({ label, open, toggle, section, depth = 0, children }: DisclosureProps) {
    const theme = useTheme();
    const { hovered, target } = useHover();
    return <Pressable {...target} accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={{ expanded: open }} aria-expanded={open} onPress={toggle}
      android_ripple={surfaceRipple(theme.tokens)} style={({ pressed }) => [
        section ? skin.sectionRow : [skin.fieldRow, skin.fieldIndent(depth)], { minHeight: skin.minTarget ?? undefined }, INSET_FOCUS_RING,
        hovered && withInnerFill(theme, { ...skin.hover, backgroundColor: theme.tokens.secondary }),
        pressDim(pressed, skin.pressedOpacity),
      ]}>{children(hovered ? primaryText(theme.tokens) : theme.tokens.foreground)}</Pressable>;
  }

  function Chevron({ open }: { open: boolean }) {
    return <Icon chevronDown disclosure expanded={open} size={skin.chevronSize} subtle decorative />;
  }

  function Fields({ items, label, requiredWord, depth, firstPart }: {
    items: readonly SchemaDisplayItem[]; label: string; requiredWord: string; depth: number; firstPart?: AnatomyTarget;
  }) {
    return <View {...listProps({ label })}>
      {items.map((item, index) => <Field key={JSON.stringify([item.name, item.location])}
        item={item} depth={depth} requiredWord={requiredWord} part={index === 0 ? firstPart : undefined} />)}
    </View>;
  }

  function Field({ item, depth, requiredWord, part }: {
    item: SchemaDisplayItem; depth: number; requiredWord: string; part?: AnatomyTarget;
  }) {
    const { tokens } = useTheme();
    const disclosure = useDisclosure(startsOpen(depth));
    const children = childrenOf(item, item.name);
    const label = fieldLabel(item.name, item, requiredWord);
    function line(ink: string) {
      return <>
        {children.length > 0 && <Chevron open={disclosure.open} />}
        <Text style={[skin.mono, { color: ink }]}>{isolate(item.name)}</Text>
        <Badge small mono outline>{isolate(item.type)}</Badge>
        {!!item.location && <Badge band mono secondary>{isolate(item.location)}</Badge>}
        {item.required && <Badge band destructive>{requiredWord}</Badge>}
      </>;
    }
    return <View {...part} {...LIST_ITEM} style={[skin.border, { borderColor: tokens.border }]}>
      {children.length ? <Disclosure {...disclosure} label={label} depth={depth}>{line}</Disclosure>
        : <View accessible role="group" accessibilityLabel={label} style={[skin.fieldRow, skin.fieldIndent(depth), !!item.description && skin.described]}>{line(tokens.foreground)}</View>}
      {!!item.description && <Text style={[skin.fieldDescription, skin.fieldIndent(depth, children.length > 0), { color: tokens["muted-foreground"] }]}>{item.description}</Text>}
      {children.length && disclosure.open ? <Fields items={children} label={item.name} requiredWord={requiredWord} depth={depth + 1} /> : null}
    </View>;
  }

  function Section({ label, items, counted, collapsed, requiredWord, sectionPart, fieldPart }: {
    label: string; items: readonly SchemaDisplayItem[]; counted: boolean; collapsed?: boolean;
    requiredWord: string; sectionPart?: AnatomyTarget; fieldPart?: AnatomyTarget;
  }) {
    const { tokens } = useTheme();
    const disclosure = useDisclosure(!collapsed);
    return <View style={[skin.border, { borderColor: tokens.border }]}>
      <View {...sectionPart}>
        <Disclosure {...disclosure} section label={counted ? label + ", " + items.length : label}>{ink => <>
          <Chevron open={disclosure.open} />
          <Text style={[skin.sectionTitle, { color: ink }]}>{label}</Text>
          {counted && <View style={skin.trailing}><Badge band secondary>{items.length}</Badge></View>}
        </>}</Disclosure>
      </View>
      {disclosure.open && <Fields items={items} depth={0} label={label} requiredWord={requiredWord} firstPart={fieldPart} />}
    </View>;
  }

  return function SchemaDisplay({ method, path, description, parameters, requestBody, responseBody,
    collapsed, example, exampleLanguage = "json", parametersLabel = "Parameters", requestLabel = "Request body",
    responseLabel = "Response", exampleLabel = "Example response", requiredLabel = "required", style, testID }: SchemaDisplayProps) {
    const { tokens } = useTheme();
    const fill = useFillStyle("SchemaDisplay");
    const cardPart = useAnatomyPart("Card");
    const headerPart = useAnatomyPart("Header");
    const methodPart = useAnatomyPart("Method");
    const pathPart = useAnatomyPart("Path");
    const descriptionPart = useAnatomyPart("Description");
    const sectionPart = useAnatomyPart("Section");
    const fieldPart = useAnatomyPart("Field");
    const examplePart = useAnatomyPart("Example");
    const sections = [
      { key: "parameters", label: parametersLabel, items: parameters },
      { key: "request", label: requestLabel, items: requestBody },
      { key: "response", label: responseLabel, items: responseBody },
    ].filter(section => section.items?.length);
    const heading = [method?.toUpperCase(), path].filter(Boolean).join(" ");
    const [isolateStart, isolateEnd] = isolate("");
    return <AnatomyScope>
      <View {...cardPart} testID={testID} style={[fill, style]}>
        <Card flush><View>
          <View {...headerPart} accessible role="heading" accessibilityLabel={heading} style={skin.header}>
            {!!method && <View {...methodPart} aria-hidden><Badge mono band {...{ [methodTone(method)]: true }}>{method.toUpperCase()}</Badge></View>}
            <Text {...pathPart} aria-hidden style={[skin.mono, { color: tokens.foreground }]}>
              {isolateStart}{pathRuns(path).map((run, index) => <Text key={index} style={{ color: run.param ? primaryText(tokens) : tokens.foreground }}>{run.text}</Text>)}{isolateEnd}
            </Text>
          </View>
          {!!description && <Text {...descriptionPart} style={[skin.description, skin.border, { borderColor: tokens.border, color: tokens["muted-foreground"] }]}>{description}</Text>}
          {sections.map(({ key, label, items }, i) => <Section key={key} label={label} items={items!} counted={key === "parameters"}
            requiredWord={requiredLabel} collapsed={collapsed} sectionPart={i === 0 ? sectionPart : undefined} fieldPart={i === 0 ? fieldPart : undefined} />)}
          {!!example && <View {...examplePart} style={[skin.inset, skin.border, { borderColor: tokens.border }]}><CodeBlock code={example} filename={exampleLabel} language={exampleLanguage} compact copy unbadged /></View>}
        </View></Card>
      </View>
    </AnatomyScope>;
  };
}
