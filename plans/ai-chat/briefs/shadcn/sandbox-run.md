# shadcn.io facts: Sandbox Run

Behaviour reference only. Source page: https://www.shadcn.io/ui/sandbox-run (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Displays code an AI agent already ran in a sandbox, as a collapsible card: a header with the file name and a status badge (Running, Completed, Error) over tabs for code, console output, files and so on. Nothing runs in the page. The header folds the card so a finished run can step aside for the reply under it.

## Parts and props

### SandboxRun

Root; a Collapsible. Starts open.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` |  | Controlled open. |
| `defaultOpen` | `boolean` | true | Initial open (Ark default false, here true). |
| `onOpenChange` | `(open: boolean, eventDetails) => void` |  |  |
| `disabled` | `boolean` | false |  |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### SandboxRunHeader

Button trigger with title and badge; data-state mirrors state.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `state` | `SandboxRunState` |  | Run status shown as a badge; accepts running, completed, error and AI SDK tool states. |
| `title` | `string` |  | What ran, such as Code execution or analyze.py. |
| `nativeButton` | `boolean` | true |  |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### SandboxRunContent

Collapsible panel.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `disableAnimation` | `boolean` |  | No height animation. |
| `hiddenUntilFound` | `boolean` | false |  |
| `keepMounted` | `boolean` | false |  |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### SandboxRunTabs

Tabs root.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string \| null` |  | Controlled tab. |
| `defaultValue` | `string` | 0 |  |
| `onValueChange` | `(value: string) => void` |  | Called with tab value. |
| `orientation` | `horizontal \| vertical` | horizontal |  |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### SandboxRunTabsBar

Row holding the tab list and trailing buttons such as copy or download (icon buttons need aria-label).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  |  |

### SandboxRunTabsList

Tablist.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `activateOnFocus` | `boolean` | false |  |
| `loopFocus` | `boolean` | true |  |
| `variant` | `default \| line` | line |  |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### SandboxRunTabsTrigger

Tab.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` |  | Tab value. |
| `disabled` | `boolean` |  |  |
| `nativeButton` | `boolean` | true |  |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

### SandboxRunTabContent

Tab panel for the same value.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` |  | Matches trigger. |
| `keepMounted` | `boolean` | false |  |
| `render` | `ReactElement \| function` |  |  |
| `className` | `string` |  |  |

## States

- Badge states: running (pulsing dot), completed (check), error (cross).
- AI SDK tool states mapped: input-streaming -> Pending; running or input-available -> Running; approval-requested -> Awaiting approval; approval-responded -> Responded; completed or output-available -> Completed; error or output-error -> Error; output-denied -> Denied.
- Open or closed (starts open).
- Selected tab.
- Error run shows traceback in a destructive Code Block (States demo).

## Behaviour rules

- Header toggles the whole card. Owner: component, or app via open and onOpenChange.
- Closing a finished run when the reply starts keeps the answer in view; header still shows result; leave failed runs open.
- Header takes a tool part's state directly. While output-available has preliminary true, pass running instead, otherwise badge says Completed over a still-streaming console. Owner: app.
- A run whose chat stopped mid-call stays input-available and keeps saying Running, so app should pass error.
- Switch state only when the run ends; stream console lines into the tab as they arrive (Streaming demo: a line every 700 ms).
- Include only tabs the run has content for; open on the tab that answers the question via defaultValue.
- Code tab uses Code Block with useHighlightedCode (rounded-none border-0 to sit flush); the component itself does not highlight.
- Pulsing dot stops for reduced motion.

## Keyboard and accessibility

- Header is a button with aria-expanded named by title then badge word (analyze.py Completed); badge icon and dot aria-hidden.
- No announcement of state change; reader must return to the header.
- Tablist, tab and tabpanel roles; only selected tab in tab order.
- Tab: header, selected tab, bar buttons, then panel. Arrow Left and Right move and activate with wrap; Home and End jump; Enter or Space toggles header or shows tab.
- Code Block in a panel is a tab stop so arrows scroll long code.
- Icon buttons in the bar need aria-label.
- Reduced motion respected for pulsing dot.

## Composed from

- Collapsible
- Tabs
- Badge
- Code Block
- Message (related)
- Agent (related)
- Button (copy in bar)

## Dependencies

- Base UI Collapsible and Tabs (component itself)
- Badge (component itself)
- Code Block and useHighlightedCode (examples)
- AI SDK tool part types (example only)
- Clipboard for the copy button in the Files demo (example only)

## Browser-only mechanisms

- CSS pulsing dot animation with prefers-reduced-motion
- Collapsible height animation
- hiddenUntilFound find-in-page
- Native pre scroll focus
- Tab key order and aria-expanded on a DOM button

## Data shapes

- runCode tool part: input { filename, code, ... }, output holding printed text; state as AI SDK states; preliminary flag on streamed outputs.
- SandboxRunState union as listed in states.
- Files tab content: list of written files (summary.csv, chart.png) in the demo.

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements Sandbox (components/ai-elements/sandbox.tsx). Renamed: Sandbox to SandboxRun, SandboxHeader to SandboxRunHeader, SandboxContent to SandboxRunContent, SandboxTabs to SandboxRunTabs, SandboxTabsBar to SandboxRunTabsBar, SandboxTabsList to SandboxRunTabsList, SandboxTabsTrigger to SandboxRunTabsTrigger, SandboxTabContent to SandboxRunTabContent. Props unchanged.

## Notes

Content appears under a bordered card; Code Block inside should have rounded-none border-0. Streaming demo cadence 700 ms. Starts open by default.

## Unverified

- Badge colors per state are not stated except destructive for error traceback block.
- SandboxRunState exact type literal list is inferred from the state table.
- Output and Files tab markup is demo-only, not documented as parts.
