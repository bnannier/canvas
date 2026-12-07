// The resolvers tools/axes/resolver-sites.ts finds that choose between something other
// than a component's semantic props, keyed `file#name`, with the reason each one is not
// an axis. The characterization (test/axes.test.ts) needs every other site in its
// registry, and the design rule for components on axis tables
// (test/design-rules-source.test.ts) lets these stand in a migrated component.
export const NOT_AXES: Readonly<Record<string, string>> = {
  "src/molecules/generated-image/generated-image.logic.ts#sourceOf": "Encoded data, bytes and a URI are alternative image sources, in precedence order.",
  "src/organisms/web-preview/web-preview.logic.ts#levelOf": "Severity comes from the log entry, with errors taking precedence over warnings.",
  "src/organisms/message-scroller/message-scroller.logic.ts#alignmentOf": "Alignment applies to a scroll command, outside the props of a component.",
  "src/molecules/code-block/code-block.shared.tsx#<anonymous>": "ANSI text-decoration flags combine as parsed data, not public style axes.",
  "src/charts/funnel-chart/funnel-chart.shared.tsx#<anonymous>": "Independent tapered geometry and share data formatting: the tapered branch shows stage conversion, whose denominator follows share; neither flag takes precedence over the other.",
  "src/organisms/data-table/data-table.shared.tsx#widthStyle": "A column descriptor's measured fit/fixed/grow geometry, not a choice between component styling props.",
  "src/atoms/textarea/textarea.styles.ts#field": "The field skin's border by state (an error over focus), not a choice between props.",
  "src/organisms/calendar/calendar.shared.tsx#dayCell": "A day's place in the selected range, computed from dates.",
  "src/organisms/calendar/calendar.styles.ts#dayCellState": "A day cell's fill by state (selected over today).",
  "src/organisms/calendar/calendar.styles.ts#dayLabel": "A day label's ink by state (selected over today).",
  "src/organisms/row-menu/row-menu.styles.ts#rowTextColor": "One item's `destructive` toggle, painted by the skin: there is nothing for it to win over.",
  "src/molecules/code-block/tokenize.ts#<anonymous>": "The tokenizer's context, not props.",
  "src/style/glass-surface/material-resolution.ts#resolveMaterial": "The material's accessibility ladder (Increase Contrast, Reduce Transparency, the surface preference).",
};
