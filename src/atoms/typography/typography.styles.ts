import { destructiveText } from "../../style/destructive-text.js";
import { primaryText } from "../../style/primary-text.js";
import { hueToneColors, type HueTone } from "../../style/hue-tone.js";
import { type TextStyle } from "react-native";
import { type ColorTokens } from "../../style/index.js";
import { NORMAL_LINE, fluidRoles, fluidType, pageRoles, typeRoles, type TypeFace } from "../../style/type-scale.js";
import { DISPLAY_FONT } from "../../style/mono.js";
import { platformShape } from "../../style/platform-shape.js";
import { type TypographySkin } from "./typography.shared.js";

// Co-located Typography styles. One axis (role), each role mapping to a single
// TextStyle built from the active brand tokens (so the type color follows
// light/dark and the glass surface). The component resolves the active role by
// first-match precedence and spreads the matching fragment.
//
// Typography is a "Shared" platform treatment: there is no native type-scale
// control to skin per OS, so the three skins are one.
//
// Every fragment is a TextStyle: Typography renders a single Text, so layout +
// type + color all live on the Text. The `code` role additionally carries the
// muted fill and pill padding (a Text can hold backgroundColor/padding in RN).
// The role color and the monospace role set are platform-neutral, so they live
// here and are consumed by the shared shell, not the per-OS skins.

export type Role =
  | "subheading"
  | "label"
  | "micro"
  | "tag"
  | "eyebrow"
  | "eyebrowLg"
  | "stageLabel"
  | "statValue"
  | "metricValue"
  | "formValue"

  | "hero"
  | "pageTitle"
  | "sectionTitle"
  | "cardTitle"
  | "panelTitle"
  | "tagline"
  | "pageLead"
  | "sectionLead"
  | "cardBody"
  | "sectionNote"
  | "pageBody"
  | "pageNote"
  | "pageLabel"
  | "knobLabel"
  | "guideTitle"
  | "guideBody"
  | "pagerName"
  | "specMeta"
  | "specText"
  | "pagerLabel"
  | "legendLabel"
  | "tileCaption"
  | "variantTitle"
  | "linkName"
  | "subsectionTitle"
  | "cardNote"
  | "codeLabel"
  | "inlineNote"
  | "tileTitle"
  | "gridLabel"
  | "tick"
  | "rowLabel"
  | "rowValue"
  | "headlineValue"
  | "bigNumber"
  | "unit"
  | "paneTitle"
  | "sampleLabel"
  | "sampleMeta"
  | "base"
  | "display"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "lead"
  | "body"
  | "small"
  | "tiny"
  | "muted"
  | "caption"
  | "code"
  | "mono";

// Type + layout per role, color-free (the parts that don't read a token). Every role is
// the v4 hand-off's (src/style/type-scale.ts `typeRoles`, from its Typography renderer):
// the display and h1 to h4 titles are medium-weight Bricolage with tightened tracking,
// h5 and the subheading are the 17px UI title, body is 15/1.55 regular, lead 19, small
// 13, tiny 11 and caption 12, the eyebrow 11px mono tracked +0.1em. The legacy roles map
// onto the scale: label and formValue are the UI label and body, micro the tiny step,
// tag the tier tag (mono, at the 10px floor), eyebrowLg and stageLabel the eyebrow,
// statValue and metricValue the 32px and h4 display numbers. `code` and `mono` are the
// mono face at the small size, and `code` carries the pill box (radius + padding).
const roleTypeOf = (display: TextStyle): Record<Role, TextStyle> => {
  const d = (style: TextStyle): TextStyle => ({ ...style, ...display });
  return {
    subheading: typeRoles.subheading,
    label: typeRoles.label,
    micro: { ...typeRoles.tiny, fontWeight: "500" },
    tag: typeRoles.tag,
    eyebrow: typeRoles.eyebrow,
    // The hand-off's hero eyebrow (its Library page): the eyebrow a step up, 500 12px/1 mono
    // tracked .1em.
    eyebrowLg: { ...typeRoles.eyebrow, fontSize: 12, lineHeight: 12, letterSpacing: 1.2 },
    stageLabel: typeRoles.eyebrow,
    statValue: d(typeRoles.statValue),
    metricValue: d(typeRoles.h4),
    formValue: { ...typeRoles.body, fontWeight: "500" },

    // The fluid headlines at their minimum; the shell sizes them by the window
    // (fluidRoles in src/style/type-scale.ts).
    hero: d(fluidType(fluidRoles.hero, 0)),
    // A long title in a wrapping Row can shrink below an unbroken identifier.
    pageTitle: d({ ...fluidType(fluidRoles.pageTitle, 0), minWidth: 0, flexShrink: 1 }),
    // The hand-off pages' own titles and leads (src/style/type-scale.ts `pageRoles`).
    sectionTitle: d(pageRoles.sectionTitle),
    cardTitle: d(pageRoles.cardTitle),
    panelTitle: d(pageRoles.panelTitle),
    tagline: d(pageRoles.tagline),
    // The hand-off caps the page summary at `max-width: 72ch`: 72 of Instrument Sans's
    // 0.666 em "0" at 18px is 863px, a text measure, not a box width.
    pageLead: { ...pageRoles.pageLead, maxWidth: 863 },
    sectionLead: pageRoles.sectionLead,
    cardBody: pageRoles.cardBody,
    sectionNote: pageRoles.sectionNote,
    // A component page's prose, `max-width: 80ch` in the hand-off: 80 of the 0.666 em "0"
    // is 799px at 15px and 746px at 14px.
    pageBody: { ...pageRoles.pageBody, maxWidth: 799 },
    pageNote: { ...pageRoles.pageNote, maxWidth: 746 },
    // The component page's label, 500 11px/1 tracked .08em in caps; the caller's `mono`
    // sets its face, as the hand-off's `var(--fm)` does.
    pageLabel: pageRoles.pageLabel,
    // The knob panel's label row, 500 12px/1; the caller's `mono` sets its face, as the
    // hand-off's `var(--fm)` does (Component.dc.html line 161).
    knobLabel: pageRoles.knobLabel,
    // The Usage guidance card's title and paragraph, both in the interface face
    // (the hand-off's `var(--ft)`), so neither takes the display face.
    guideTitle: pageRoles.guideTitle,
    guideBody: pageRoles.guideBody,
    // The previous/next card's name, `font:500 18px var(--fd)` (Component.dc.html lines
    // 303 and 304): the display face, as the titles take it.
    pagerName: d(pageRoles.pagerName),
    // The reference sheet's cells (Component.dc.html line 238): the meta cells take the
    // caller's `mono`, as the hand-off's `var(--fm)` does; the text cell is the interface face.
    specMeta: pageRoles.specMeta,
    specText: pageRoles.specText,
    // The pager card's label, the legend row's label and the specimen tile's caption: the
    // hand-off sets each with no ratio, so each sits on its face's own normal line
    // (src/style/type-scale.ts records the measurements); the caller's `mono` sets the
    // face where the hand-off's `var(--fm)` does.
    pagerLabel: pageRoles.pagerLabel,
    legendLabel: pageRoles.legendLabel,
    tileCaption: pageRoles.tileCaption,
    // The variant card's title (Component.dc.html line 185, `font:500 14px/1.3 var(--ft)`),
    // the link tile's name (line 297, `font:600 14px var(--ft)` on its face's own 18 line)
    // and a section's sub-heading (line 296, `font:600 16px var(--ft)` on its face's own
    // 20 line): the interface face, so none takes the display face.
    variantTitle: pageRoles.variantTitle,
    linkName: pageRoles.linkName,
    subsectionTitle: pageRoles.subsectionTitle,
    // The section pages' card text (src/style/type-scale.ts records each source): the
    // titles and figures in the display face, the grid label, tick and row label in the
    // mono face (MONO_ROLES), the notes and sample lines in the caller's face (`mono`
    // where the hand-off sets `var(--fm)`), and the 14 px base body in the interface face.
    cardNote: pageRoles.cardNote,
    codeLabel: pageRoles.codeLabel,
    inlineNote: pageRoles.inlineNote,
    tileTitle: d(pageRoles.tileTitle),
    gridLabel: pageRoles.gridLabel,
    tick: pageRoles.tick,
    rowLabel: pageRoles.rowLabel,
    rowValue: d(pageRoles.rowValue),
    headlineValue: d(pageRoles.headlineValue),
    bigNumber: d(pageRoles.bigNumber),
    unit: pageRoles.unit,
    paneTitle: d(pageRoles.paneTitle),
    sampleLabel: pageRoles.sampleLabel,
    sampleMeta: pageRoles.sampleMeta,
    base: pageRoles.base,
    display: d(typeRoles.display),
    h1: d(typeRoles.h1),
    h2: d(typeRoles.h2),
    h3: d(typeRoles.h3),
    h4: d(typeRoles.h4),
    h5: typeRoles.h5,
    lead: typeRoles.lead,
    body: typeRoles.body,
    small: typeRoles.small,
    tiny: typeRoles.tiny,
    muted: typeRoles.small,
    caption: typeRoles.caption,
    // A muted pill (the fill is added in roleColor). The pill is HUG: the shell appends
    // `useHugStyle()` for this role instead of a static alignSelf, so it keeps its content
    // width in a Column without pinning a Row child.
    code: { ...typeRoles.mono, borderRadius: platformShape.web.key, paddingHorizontal: 6, paddingVertical: 2 },
    mono: typeRoles.mono,
  };
};

// The prose code chip, `<Typography code inline>`: the v4 hand-off's inline `<code>` from
// its Markdown helper (Component.dc.html `md()`):
// `font:400 .88em var(--fm);padding:1px 5px;border-radius:5px;background:var(--sf3);border:1px solid var(--ln);color:var(--tx)`.
// `.88em` is relative to the paragraph the chip sits in, so the chip is sized from the
// reading role passed beside `code inline`, one row per reading role (the paragraph
// roles, the page's leads, bodies and notes, and the small steps; body when none is
// passed): .88 of the role's size, and its line height at the same ratio so the chip
// never grows the line it sits on, each to a hundredth of a pixel as the browser
// resolves the em. The rows are written out so each size is its own place for the
// reading floors (tools/tokens/type-roles.ts declares the rows under 12 by the role they
// serve); test/typography-page-roles.test.tsx derives every row from its role and fails
// on a hand edit. The labels (tag, eyebrow) are not paragraph text and have no row. The
// weight is the chip's own 400 (the hand-off applies `<b>` and `<code>` independently,
// and the chip keeps the regular weight inside a strong run). The fill (`--sf3`, the
// `secondary` token) and the hairline (`--ln`, the `border` token) are added in the
// shell with the ink, since they read tokens. Natively a Text nested in a Text draws its
// fill and horizontal padding only (a virtual text node has no border or vertical box),
// so there the chip is the fill behind the word.
export const INLINE_CODE_SCALE = 0.88;
/** The chip's box: `padding:1px 5px;border-radius:5px;border:1px solid var(--ln)`, at the hand-off's 400 weight; the corner is the web row's `inlineCode` role. */
export const INLINE_CODE_BOX = { fontWeight: "400", borderRadius: platformShape.web.inlineCode, paddingHorizontal: 5, paddingVertical: 1, borderWidth: 1 } as const satisfies TextStyle;
export const inlineCodeType = {
  lead: { fontSize: 16.72, lineHeight: 25.08, ...INLINE_CODE_BOX },
  pageLead: { fontSize: 15.84, lineHeight: 24.55, ...INLINE_CODE_BOX },
  sectionLead: { fontSize: 14.96, lineHeight: 23.19, ...INLINE_CODE_BOX },
  cardBody: { fontSize: 12.32, lineHeight: 19.1, ...INLINE_CODE_BOX },
  sectionNote: { fontSize: 12.32, lineHeight: 18.48, ...INLINE_CODE_BOX },
  pageBody: { fontSize: 13.2, lineHeight: 21.12, ...INLINE_CODE_BOX },
  pageNote: { fontSize: 12.32, lineHeight: 19.71, ...INLINE_CODE_BOX },
  guideBody: { fontSize: 11.88, lineHeight: 19.01, ...INLINE_CODE_BOX },
  specText: { fontSize: 11.44, lineHeight: 17.73, ...INLINE_CODE_BOX },
  caption: { fontSize: 10.56, lineHeight: 15.31, ...INLINE_CODE_BOX },
  small: { fontSize: 11.44, lineHeight: 17.16, ...INLINE_CODE_BOX },
  tiny: { fontSize: 9.68, lineHeight: 14.04, ...INLINE_CODE_BOX },
  body: { fontSize: 13.2, lineHeight: 20.46, ...INLINE_CODE_BOX },
} as const satisfies Partial<Record<Role, TextStyle>>;
/** The reading roles the prose code chip sizes itself from. */
export type InlineCodeReading = keyof typeof inlineCodeType;

// One scale on every platform: Typography is a Shared treatment with no native type-scale
// control to diverge toward. The titles and big numbers ask for the display face
// (DISPLAY_FONT), which the themed Text swaps for the app's registered `display` face and
// otherwise leaves the platform's system face, so the face is the app's registration, not
// a per-platform skin.
export const webSkin: TypographySkin = { roleType: roleTypeOf({ fontFamily: DISPLAY_FONT }) };
export const iosSkin: TypographySkin = webSkin;
export const androidSkin: TypographySkin = webSkin;

// Text color (and the `code` role's fill) per role. RN text does not cascade, so every
// role names its color token explicitly, as the hand-off's renderer does: the eyebrow in
// the accent text, the label and the muted role in the secondary ink, the caption and
// the page label in the tertiary ink, everything else in `foreground`.
export function roleColor(tokens: ColorTokens, role: Role): TextStyle {
  switch (role) {
    case "label":
    case "pageLead":
    case "sectionLead":
    case "cardBody":
    case "sectionNote":
    case "pageBody":
    case "pageNote":
    // The guidance card's paragraph: `color:var(--tx2)` (Component.dc.html, the `secs` cards).
    case "guideBody":
    // The reference sheet's description cell: `color:var(--tx2)` (Component.dc.html line 238).
    case "specText":
    // The specimen tile's caption strip: `color:var(--tx2)` (Component.dc.html line 199).
    case "tileCaption":
    // The knob panel's label row: `color:var(--tx2)` (Component.dc.html line 161); its type
    // hint takes the `muted` tone (the third ink), the row's `color:var(--tx3)` span.
    case "knobLabel":
    // The section cards' secondary-ink lines: a variant row's code label
    // (`color:var(--tx2)`, Controls) and a scale's tick (`color:var(--tx2)`, Layout).
    case "codeLabel":
    case "tick":
      return { color: tokens["muted-foreground"] };
    // The component page's label: `color:var(--tx3)` (Component.dc.html, the knob panel's
    // "Props" label), the subtle ink, where the Typography eyebrow is the accent's.
    case "pageLabel":
    // The pager card's label: `color:var(--tx3)` (Component.dc.html line 303).
    case "pagerLabel":
    // The section cards' third-ink lines (`color:var(--tx3)`): the foot caption and in-card
    // notes, the note beside a specimen, a grid widget's label, a stat row's label, the
    // unit after a figure, and a sample's caption and meta line.
    case "cardNote":
    case "inlineNote":
    case "gridLabel":
    case "rowLabel":
    case "unit":
    case "sampleLabel":
    case "sampleMeta":
      return { color: tokens["subtle-foreground"] ?? tokens["muted-foreground"] };
    case "eyebrow":
    case "eyebrowLg":
    case "stageLabel":
      return { color: primaryText(tokens) };
    case "display":
    case "h1":
    case "h2":
    case "h3":
    case "h4":
    case "h5":
    case "lead":
    case "body":
    case "mono":
    // The previous/next card's name inherits the card's `color:var(--tx)` (Component.dc.html
    // line 303), the foreground ink.
    case "pagerName":
    // The reference sheet's meta cells take the caller's tone (`--tx2` on a type, `--tx3`
    // on a default, Component.dc.html line 238); bare, the foreground.
    case "specMeta":
    // The legend row's label inherits the legend's foreground ink (Component.dc.html line 222).
    case "legendLabel":
    // The variant card's title (line 185) and the link tile's name (line 297) inherit the
    // page's `color:var(--tx)`, and the section's h3 (line 296) sets none, the foreground.
    case "variantTitle":
    case "linkName":
    case "subsectionTitle":
    // The section cards' titles, figures and 14 px body inherit the card's `--tx`.
    case "tileTitle":
    case "rowValue":
    case "headlineValue":
    case "bigNumber":
    case "paneTitle":
    case "base":
      return { color: tokens.foreground };
    case "code":
      return { color: tokens.foreground, backgroundColor: tokens.secondary };
    case "muted":
      return { color: tokens["muted-foreground"] };
    case "caption":
      return { color: tokens["subtle-foreground"] ?? tokens["muted-foreground"] };
    default: return { color: tokens.foreground };
  }
}

// Roles whose face is monospace; RN has no font-family utility, so the component
// supplies the cross-platform monospace alias inline (matches Badge's mono).
// The section cards' grid label, tick and row label are labels the hand-off only sets in
// the mono face, as it does the eyebrow and the tag.
export const MONO_ROLES = new Set<Role>(["code", "mono", "eyebrow", "eyebrowLg", "stageLabel", "tag", "gridLabel", "tick", "rowLabel"]);

// Tone axis: an orthogonal color layer over the role's own color. Its names are
// deliberately collision-free with the roles (so `muted`/`small`/`tiny`/`caption`
// keep their existing muted color as roles, and tone adds the colored intents).
// When no tone prop is set the role's own color stands. success/warning read the
// semantic success/warning tokens (scheme-aware); subtle is a translucent foreground.
export type Tone = "muted" | "subtle" | "primary" | "destructive" | "success" | "warning" | HueTone;

export function toneColor(tokens: ColorTokens, dark: boolean, tone: Tone): TextStyle {
  switch (tone) {
    // The fixed series hues (src/style/hue-tone.ts): the hand-off's `--cyan` and `--mint`
    // whatever the palette, each ink solved to 4.5:1 on the scheme's surfaces.
    case "cyan":
    case "mint":
      return { color: hueToneColors(tokens, dark, tone).ink };
    // The hand-off's Typography has one dimmed tone, `muted`, in its third ink (`--tx3`);
    // `subtle` is the second ink (`--tx2`) its pages give secondary copy (a hero's lead and
    // eyebrow).
    case "muted":
      return { color: tokens["subtle-foreground"] ?? tokens["muted-foreground"] };
    case "subtle":
      return { color: tokens["muted-foreground"] };
    case "primary":
      return { color: primaryText(tokens) };
    case "destructive":
      return { color: destructiveText(tokens) };
    case "success":
      return { color: tokens["success-text"] ?? tokens.success };
    case "warning":
      return { color: tokens["warning-text"] ?? tokens.warning };
  }
}

// Weight axis: an orthogonal fontWeight layer over the role's own weight. When no
// weight prop is set the role's own weight stands.
export type Weight = "extraBold" | "regular" | "medium" | "semibold" | "bold";

const WEIGHT: Record<Weight, TextStyle["fontWeight"]> = {
  extraBold: "800",
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
};

export function weightStyle(weight: Weight): TextStyle {
  return { fontWeight: WEIGHT[weight] };
}

// Leading axis: an orthogonal line-height layer over the role's own line box. When
// no leading prop is set the role's line height stands.
//
// Why the axis exists: the roles bake a reading line height (`lead` 14/21, `tiny`
// 11/15), which is right for prose and too airy for a STACKED LOCKUP, where two lines
// read as one unit (a wordmark over its tagline, a title over its subtitle). There the
// half-leading of both lines lands between them: 4px under a `lead` line plus 2px over
// a `tiny` one is 6px of dead air that no gap prop can remove, because a Column's gap
// only adds. Since `lineHeight` at a call site is a banned restyle, the tightening has
// to be a semantic prop, so it is one.
export type Leading = "tight" | "natural" | "display" | "single" | "lockup" | "dense" | "compact" | "label" | "caption" | "small" | "strong" | "body" | "relaxed";
const EXACT_LEADING: Record<Exclude<Leading,"tight" | "natural">,number> = {"display": 1.1, "single": 1, "lockup": 1.15, "dense": 1.2, "compact": 1.25, "label": 1.3, "caption": 1.35, "small": 1.4, "strong": 1.45, "body": 1.5, "relaxed": 1.55};

// Cap ratio for `tight`: a line box 1.25x the font size. Chosen as the tightest value
// that still clears Latin descenders + diacritics at every role's size (a 16px line at
// 20px leaves 4px, which "design system"'s g/y need), so it never clips.
const TIGHT_RATIO = 1.25;

// `tight` only ever TIGHTENS: the result is the role's own line height or the capped
// one, whichever is smaller. Without the min, the ratio would LOOSEN the roles whose
// line boxes are already at or below 1.25 (display 56/56 = 1, h1 44/47 = 1.07, h3
// 26/30 = 1.15), so `<Typography display tightLeading>` would silently grow its line
// box to 70. The clamp makes the prop safe on every role, which is what lets it be a
// free-standing axis rather than one that is only valid on some roles.
//
// `natural` is the face's own `normal` line at the role's size (NORMAL_LINE in
// src/style/type-scale.ts, measured in Chromium on the hand-off's faces): the line the
// hand-off's text takes where it sets a size with no ratio (`font:500 11px var(--fm)`, a
// 14 px line in the mono face). The face is the one the text is set in, so the shell
// passes it; a size off the measured table keeps the role's own line.
export function leadingStyle(roleType: TextStyle, leading: Leading, face: TypeFace = "sans"): TextStyle | null {
  const fontSize = roleType.fontSize;
  const current = roleType.lineHeight;
  if (typeof fontSize !== "number" || typeof current !== "number") return null;
  if (leading === "natural") {
    const lineHeight = NORMAL_LINE[face][fontSize];
    return lineHeight == null || lineHeight === current ? null : { lineHeight };
  }
  if (leading !== "tight") return { lineHeight: Math.round(fontSize * EXACT_LEADING[leading] * 100) / 100 };
  const lineHeight = Math.min(current, Math.round(fontSize * (leading === "tight" ? TIGHT_RATIO : 1)));
  return lineHeight === current ? null : { lineHeight };
}

// Decoration axis: an orthogonal text-decoration layer over the role. A single value
// today (underline), so there is no precedence to resolve. It marks an inline text
// link so a link reads as a link without the banned raw `textDecorationLine` style
// shim; when the prop is absent the text carries no decoration. Underline is a Shared
// treatment like the type scale: iOS, Material 3, and the web all underline an inline
// link the same way, so there is nothing to diverge per OS.
export type Decoration = "underline";

export function decorationStyle(decoration: Decoration): TextStyle {
  return { textDecorationLine: decoration };
}

// Numerals axis: an orthogonal figure-width layer over the role. A single value today
// (tabular), so there is no precedence to resolve. Tabular figures give every digit the
// same width, so a column of numbers lines up and a value that updates in place (a live
// metric, a counter, a countdown) holds still as its digits change; the hand-off sets
// its numbers that way. When the prop is absent the face's own proportional figures,
// right for prose, stand. The style itself is the kit's one spelling of tabular figures
// per platform (src/style/numerals.ts: React Native's font variant natively, the CSS
// property on the web, where react-native-web drops the native spelling), so this shell
// carries no platform branch.
export type Numerals = "tabular";


/** A heading and its count/metadata wrap on a shared baseline. */
export const sectionRow: import("react-native").ViewStyle = { flexDirection: "row", gap: 10, alignItems: "baseline", flexWrap: "wrap" };
export const sectionActions: import("react-native").ViewStyle = { marginLeft: "auto" };
export const sectionDescription = (tokens: ColorTokens, compact: boolean): TextStyle => ({
  fontSize: compact ? 11.5 : 12, lineHeight: compact ? 16.1 : 16.8,
  fontWeight: compact ? "600" : "500", color: tokens["muted-foreground"], flexShrink: 1,
});
