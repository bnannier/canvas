# Phase 39: Canvas → `FlowEditor`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/canvas |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/canvas.md` |
| Kind | Gap analysis of `FlowEditor` |
| Canvas exports | No new export. Changed: `FlowEditor` (behaviour), and the public types `FlowNode` (gains `running`, `error`, `pending`, `detail`, `entry`, `exit`), `FlowEdge` (gains `running`, `pending`) and `FlowEditorProps` (gains `showZoom`). Kit-internal, not public: `flowNodeStatus`, `flowEdgeStatus`, `flowEdgePointAt`, `flowEdgeTrack`, `flowPanKey`, `flowAnnouncement`, `FlowRequest` (logic), `FLOW_EDGE_RUNNING` (motion table), `EdgeRunDot` (dot), `announcesDirectly` (mechanism file) |
| Tier and directory | organism, `src/organisms/flow-editor/` (unchanged) |
| Docs page | `components/flow-editor`, existing (updated) |
| Depends on | 01 (the running treatment `RunningText` and its table `TRACE_RUNNING` for a running card's title) |
| Unblocks | none |
| Size | M: eight backward-compatible fields and one prop on an existing organism, a new loop judged by eye with its harness evidence, two keyboard rules and announcements; no new component |
| New capability needed | none |

## 1. What the shadcn component does

shadcn.io's Canvas is a dotted board the reader pans and zooms, holding node cards joined by curved edges, for agent workflows that branch and join. The app keeps the node and edge lists in its own state and renders one child per entry; the board owns the view, the selection and the connection being drawn. For a linear run the page points to Plan or Trace instead.

**Parts.** `Canvas` (the board), `CanvasNode` (a positioned card with an input handle on the inline start and an output handle on the inline end), `CanvasNodeHeader`, `CanvasNodeTitle`, `CanvasNodeDescription`, `CanvasNodeAction`, `CanvasNodeContent`, `CanvasNodeFooter` (the card's anatomy), `CanvasEdge` (a curve between two nodes), `CanvasConnection` (the line drawn while a connection is dragged), `CanvasPanel` (an overlay fixed over the board), `CanvasControls` (zoom, fit and lock buttons), `CanvasToolbar` (a floating toolbar on the selected node).

**States.** Selected node (one id or none) or none; a focused node; nodes hidden until all are measured; a connection pending from an output handle; locked (interactivity off); edge kinds default, animated and temporary; toolbar open or closed; controls horizontal or vertical; reduced motion; right to left; per-node handles (input only, output only, both); controlled or uncontrolled position and selection.

**Behaviour rules.**

- Dragging the board pans the view. The component owns the view.
- The wheel and a trackpad pinch zoom about the pointer between 0.25 and 2; `panOnScroll` makes the wheel pan and Ctrl or Cmd with the wheel zoom. There is no touch pinch.
- `fitView` fits every node once, when the first nodes are measured, and never zooms past 100 percent; nodes added later can land outside the view until Fit or the 0 key.
- A node's `x` and `y` are read once; the app that wants to move nodes passes `position` and updates it from `onPositionChange`. The app owns a controlled position, the component an uncontrolled one.
- `onPositionChange` fires on every drag step and every arrow-key move.
- A connection is made by dragging from an output handle onto another node, or by pressing an output handle and then another node's input handle. `onConnect({ source, target })` reports it; the app adds the edge and may drop duplicates. The app owns the edge list.
- A click, Enter or Space selects a node and the same again clears it; a click on the board or Escape clears it; a locked board selects nothing. The component owns the selection unless `value` is passed.
- Arrow keys move a focused node 10 units, 50 with Shift; on the board they pan. `+` and `-` zoom about the view's centre, `0` fits, Escape clears the selection and cancels a pending connection.
- Each node is measured, so edges follow a node's size.
- A polite live region announces each move, each new connection and each cancelled connection.
- An edge whose node is missing draws nothing.
- Panels stay put while the view moves; the toolbar follows the selected node and its actions (Duplicate, Delete) are app handlers.
- The lock button turns interactivity off and cancels a waiting connection; the view still pans and zooms.
- An animated edge runs a dot from source to target; under reduced motion the dot rests at the edge's midpoint. A temporary edge is dashed.

**Keyboard and accessibility.** The board is an application region named Canvas, with a hidden line listing the shortcuts. Each node is a focusable group named by its title, or its id. Handles are buttons; input handles join the tab order only while a connection is pending. Zoom, fit and lock buttons are labelled and the lock button reports pressed. Edges are hidden from assistive technology and the page advises describing the flow in text. Tab order follows render order. Keys: Tab, arrows, Shift with arrows, Enter, Space, `+`, `-`, `0`, Escape.

**Data.** A node `{ id, x, y }` with its content as children; a position `{ x, y }`; an edge `{ source, target, type? }`; connection parameters `{ source, target }`; handles `{ source, target }`; a selected id string, empty for none.

**Unverified.**

- The exact list of panel positions beyond the four corners and the middles of the top and bottom edges.
- The toolbar's data-state text names a `shown` prop where the prop table says `isVisible`.
- The animated dot's duration.
- The install command (behind a sign-in) and the eight examples, which the facts file records only as `[object Object]`.

## 2. What Canvas has today

`FlowEditor` already owns this job (DECISIONS section 2, "No `Canvas`"). It is a node-graph editor whose graph is always controlled: it draws the `nodes` and `edges` it is given and reports intent (`src/organisms/flow-editor/flow-editor.shared.tsx:58-76`).

- **Props.** `label`, `nodes`, `edges`, `palette`, `selected`, `defaultSelected`, `onSelectionChange`, `onMoveNode`, `onConnect`, `onAddNode`, `onDelete`, `readOnly`, `freePlacement`, `testID` (`src/organisms/flow-editor/flow-editor.shared.tsx:80-109`). Selection is controlled or uncontrolled through `useControllableState` (`src/organisms/flow-editor/flow-editor.shared.tsx:144`) and is a node or an edge (`src/organisms/flow-editor/flow-editor.logic.ts:59`).
- **Data.** `FlowNode` has `id`, `label`, `description`, `agent` (a third line), `attention` (a warning mark that joins the name), `x`, `y` (`src/organisms/flow-editor/flow-editor.logic.ts:22-36`). `FlowEdge` has `id`, `from`, `to`, `label`, `rework` (drawn dashed) (`src/organisms/flow-editor/flow-editor.logic.ts:39-48`). A card is a fixed 176 by 64 (`src/organisms/flow-editor/flow-editor.logic.ts:62-63`).
- **View.** The camera is the shared pure module `src/style/view-camera.ts` (zoom about a point `:58`, zoom by a factor `:68`, pan `:75`, the SVG matrix `:107`). The view fits the graph through resizes and when the first nodes arrive, until the user pans or zooms (`src/organisms/flow-editor/flow-editor.shared.tsx:147-149`, `:168-174`, `:259-264`), never enlarging past zoom 1 (`src/organisms/flow-editor/flow-editor.logic.ts:220-230`) with 48 px around the graph (`src/organisms/flow-editor/flow-editor.logic.ts:76`). Zoom is held to 0.25 to 2 (`src/organisms/flow-editor/flow-editor.logic.ts:70`). The wheel zooms about the pointer on the web (`src/organisms/flow-editor/flow-editor.shared.tsx:180-188`, through `src/style/use-wheel.ts:52-56`); one finger pans past the slop and two fingers pinch on every platform (`src/organisms/flow-editor/flow-editor.shared.tsx:215-249`).
- **Editing.** A card drags with a live position and reports once on release, snapped to the 24 grid unless `freePlacement` (`src/organisms/flow-editor/flow-editor.shared.tsx:150-151`, `:410-415`; `src/organisms/flow-editor/flow-editor.logic.ts:65`, `:85-88`). A focused card moves one grid step per arrow key and deletes on Delete or Backspace (`src/organisms/flow-editor/flow-editor.shared.tsx:514-519`, `src/organisms/flow-editor/flow-editor.logic.ts:233-239`). Dragging from a card's output port onto another card connects them (`src/organisms/flow-editor/flow-editor.shared.tsx:423-428`, `:491-512`), and the dashed line follows the finger (`src/organisms/flow-editor/flow-editor.shared.tsx:372-378`). A duplicate or dangling connection is never reported (`src/organisms/flow-editor/flow-editor.logic.ts:252-255`). The toolbar holds the palette, From and To selects with Connect or Disconnect (the keyboard path to an edge), Delete, zoom out, zoom in and Fit (`src/organisms/flow-editor/flow-editor.shared.tsx:311-334`). `readOnly` drops the toolbar, the ports and the drags and keeps pan, zoom and selection (`src/organisms/flow-editor/flow-editor.shared.tsx:103`, `:311`, `:475`, `:550`).
- **Drawing.** One `react-native-svg` layer under the camera holds the dot grid, the edges with arrowheads and the line being dragged (`src/organisms/flow-editor/flow-editor.shared.tsx:350-380`); a rework edge is dashed 6 4 (`src/organisms/flow-editor/flow-editor.shared.tsx:367`); an edge with a missing end draws nothing (`src/organisms/flow-editor/flow-editor.shared.tsx:359-360`). Edge labels are capsules placed by the camera (`src/organisms/flow-editor/flow-editor.shared.tsx:382-401`). Cards are absolutely placed Views scaled by the camera (`src/organisms/flow-editor/flow-editor.shared.tsx:526-527`).
- **Accessibility.** The canvas is focusable, named by `label`, with a hint for its gestures and keys (`src/organisms/flow-editor/flow-editor.shared.tsx:339-341`); it takes `+`, `-`, `0`, Delete and Backspace (`src/organisms/flow-editor/flow-editor.shared.tsx:270-279`). The drawing is hidden from assistive technology (`src/organisms/flow-editor/flow-editor.shared.tsx:345-349`); each card is a focusable button whose name carries its lines and its incoming and outgoing connections (`src/organisms/flow-editor/flow-editor.shared.tsx:281-295`, `:526-545`), with selected and pressed states and named move and delete actions (`src/organisms/flow-editor/flow-editor.shared.tsx:520-541`). Focusing a card selects it (`src/organisms/flow-editor/flow-editor.shared.tsx:542`).
- **Look.** One web skin on every platform; the iOS and Android entries inject only their Button and Select (`src/organisms/flow-editor/flow-editor.styles.ts:6-20`, `:119-120`; `src/organisms/flow-editor/flow-editor.ios.tsx:9`, `src/organisms/flow-editor/flow-editor.android.tsx:9`).
- **Registries.** `REPOSITORY_COMPONENTS["flow-editor"]` and its keyboard rows (`tools/v4/repository-components.ts:43-55`), the `c-flow-editor` card (`tools/v4/repository-components.ts:83-92`, `docs/src/sections/data.tsx:749-765`), the API entries (`tools/api/manifest.ts:310-316`), the materials entry (`tools/materials/manifest.ts:92`), the interactions row (`tools/interactions/registry.ts:17`), the audit plan (`tools/audit/plan-specifics.ts:280-291`), the state recipe (`e2e/support/state-recipes.ts:2478-2485`), the skins smoke row (`test/skins-smoke.test.tsx:259-270`), the three-up registration (`docs/src/core/platform-skins.ts:3-4`), the `Shared` platform row (`PLATFORM-REFERENCES.md:115`), the harness (`smoke/src/testing/flow-editor.tsx:22-58`) and its evidence (`tools/native/liquid-motion.md:1733-1740`).
- **Tests.** `test/flow-editor.test.tsx:21-123` pins reporting without owning the graph, read only, geometry, the Delete key at the focused card, background selection and the agent and attention lines; `test/flow-editor-relationships.test.tsx:56-183` pins the relationship names on all three entries.

**Missing.** Run state on a card (running, failed, waiting) and a short trailing value; an edge that shows work passing along it and an edge not yet made; a card that takes no input or gives no output; zoom and fit buttons on a read-only board; panning and clearing the selection from the keyboard; spoken results of edits. Section 3 classifies each, and the rest of the facts file.

## 3. Conversion decisions

Each facts item is **covered** (cited), a **gap** (proposed in section 4, with its size), or **dropped** (out of scope, with the reason).

| shadcn item | Canvas form | Verdict |
|---|---|---|
| Purpose: a pannable, zoomable board of cards joined by curves for branching agent workflows | `FlowEditor` | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:58-76` |
| Node and edge lists in app state, one child per entry | `nodes` and `edges` arrays, always controlled; data, not children (DECISIONS 3.2) | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:83-86` |
| Linear runs belong in Plan or Trace | the docs page says so and points to `Plan` and `Trace` | covered by docs text (section 8, step 12) |
| `Canvas` root, application region named Canvas | focusable viewport named by the required `label` | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:339-341`; no `application` role (section 12, item 13) |
| Root fills its parent, 16 rem minimum | FILL root, 360 minimum, viewport 320 | covered, `src/organisms/flow-editor/flow-editor.styles.ts:54-59` |
| `value`, `defaultValue`, `onValueChange` (a node id, "" for none) | `selected`, `defaultSelected`, `onSelectionChange` with a node or edge, `null` for none | covered under the shipped names, `src/organisms/flow-editor/flow-editor.shared.tsx:89-94` |
| `fitView`, once on first measure, never past 100 percent | fits on layout, on resize and on first nodes until the user moves the view; never past zoom 1 | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:147-149`, `src/organisms/flow-editor/flow-editor.logic.ts:220-230`; no off switch (section 12, item 8) |
| `fitViewPadding` (share of the view) | fixed 48 px | dropped: a tuning number, not an app choice, `src/organisms/flow-editor/flow-editor.logic.ts:76` |
| `minZoom`, `maxZoom` (0.25, 2) | fixed 0.25 to 2 | covered at the same values, `src/organisms/flow-editor/flow-editor.logic.ts:70`; dropped as props |
| `onConnect({ source, target })` | `onConnect(from, to)`, duplicates refused before reporting | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:97-98`, `src/organisms/flow-editor/flow-editor.logic.ts:252-255` |
| `panOnScroll` | none: the wheel zooms | dropped for now (section 12, item 5) |
| `className` on every part | none | dropped: no styling escape hatch (CLAUDE.md) |
| `CanvasNode`, positioned, draggable, focusable | a card per `FlowNode`, placed by the camera, a focusable button | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:526-545` |
| Node `id` | `FlowNode.id` | covered, `src/organisms/flow-editor/flow-editor.logic.ts:24` |
| Node `x`, `y` read once (uncontrolled position) | positions are always controlled | dropped: the graph is the app's (section 12, item 4) |
| Node `position` (controlled) | `FlowNode.x`, `y` | covered, `src/organisms/flow-editor/flow-editor.logic.ts:33-35` |
| `onPositionChange` per drag step and per arrow key | `onMoveNode(id, point)` on release and per arrow key | covered, per step dropped (section 12, item 4), `src/organisms/flow-editor/flow-editor.shared.tsx:410-421` |
| Node `draggable` | the app ignores `onMoveNode` for a card and it returns to its place on release | dropped as a field: the controlled graph covers it, `tools/native/liquid-motion.md:1740` |
| Node `handles: { source, target }` | `entry` (no input port, no incoming edge) and `exit` (no output port, no outgoing edge) | **gap**, S |
| Node `size` (`default`, `sm`) | one card size | dropped: a fixed-shape card (section 12, item 2) |
| `CanvasNodeHeader` with `title`, `description` | `FlowNode.label`, `description` | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:546-547` |
| `CanvasNodeTitle` as the accessible name, falling back to the id | `label` is required and leads the name | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:292-295` |
| `CanvasNodeDescription` | `FlowNode.description` | covered, `src/organisms/flow-editor/flow-editor.logic.ts:28` |
| `CanvasNodeAction` (a settings button in the header) | none in the card; an app acts on the controlled selection beside the editor | dropped (section 12, item 3) |
| `CanvasNodeContent` (free content, a model badge in the demo) | `agent` third line; `attention` mark | partly covered, `src/organisms/flow-editor/flow-editor.logic.ts:29-32`; free content dropped (section 12, item 2) |
| `CanvasNodeFooter` (timing) | `FlowNode.detail`, a short trailing value on the title row | **gap**, S |
| Run state of a node (the demo's running and failed agents) | `FlowNode.running`, `error`, `pending` (DECISIONS 3.3) | **gap**, S, reuses phase 01's running treatment |
| `CanvasEdge` from output to input | `FlowEdge` drawn as an S-curve or a loop with an arrowhead | covered, `src/organisms/flow-editor/flow-editor.logic.ts:127-139` |
| Edge draws nothing when a node is missing | skipped in drawing, hit testing, bounds and names | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:359-360`, `:286-287` |
| Edge hidden from assistive technology | the drawing and the labels are hidden; the cards name every connection | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:345-349`, `:396-397`, `:281-291` |
| Edge `type="default"` | an edge with no flag | covered |
| Edge `type="animated"` (a dot from source to target, resting at the midpoint under reduced motion) | `FlowEdge.running` | **gap**, M (a loop judged by eye) |
| Edge `type="temporary"` (dashed, not yet made) | `FlowEdge.pending` | **gap**, S |
| `CanvasConnection` (the line while dragging) | the dashed path from the output port | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:372-378` |
| `CanvasPanel` and its `position` | none | dropped (section 12, item 3) |
| Panel press never pans, wheel passes through | none | dropped with the panel |
| `CanvasControls` zoom in and out | toolbar Zoom out and Zoom in | covered when editable, `src/organisms/flow-editor/flow-editor.shared.tsx:330-331` |
| `CanvasControls` fit view | toolbar Fit | covered when editable, `src/organisms/flow-editor/flow-editor.shared.tsx:332` |
| Controls on a board nobody edits | none: `readOnly` drops the toolbar | **gap**, S: `showZoom` |
| `CanvasControls` lock (`showInteractive`, pressed state) | `readOnly`, which the app binds to its own kit `Switch` or `Button` | dropped as a built-in control: the app owns edit state, `src/organisms/flow-editor/flow-editor.shared.tsx:103` |
| `orientation`, controls `position` | a toolbar row above the viewport that wraps | dropped: placement is the layout's, `src/organisms/flow-editor/flow-editor.styles.ts:55` |
| `showFitView`, `showZoom` (hide built-ins) | always present when editable | dropped as off switches: a flat boolean cannot switch a default off (DECISIONS 3.4) |
| Controls custom children | none | dropped: the app places its own controls beside the editor |
| `CanvasToolbar` on the selected node, `isVisible`, `position`, keeps its size at any zoom | the editor toolbar's Delete acts on the selection | Delete covered, `src/organisms/flow-editor/flow-editor.shared.tsx:329`; the floating toolbar dropped (section 12, item 3) |
| Duplicate and Delete as app handlers | `onDelete(selection)`; duplicate is the app's action beside the editor | Delete covered, `src/organisms/flow-editor/flow-editor.shared.tsx:101-102` |
| State: one selected node or none | one node or edge, or `null` | covered and wider |
| State: a focused node | a focusable card; focus also selects | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:542` |
| State: nodes hidden until measured | not needed: cards are a fixed size | dropped: nothing to measure, `src/organisms/flow-editor/flow-editor.logic.ts:62-63` |
| State: connection pending from an output handle | the pointer drag holds `link`; the keyboard path is the From and To selects | covered differently, `src/organisms/flow-editor/flow-editor.shared.tsx:152-153`, `:322-328` |
| Pending connection: input handles light up and join the tab order | only the dragging card's output port turns `primary`; inputs stay drawn as they are and never take focus | covered differently, `src/organisms/flow-editor/flow-editor.shared.tsx:554`, `src/organisms/flow-editor/flow-editor.styles.ts:99-100`; ports stay out of the tab order (section 12, item 6) |
| Pending connection cancelled by pressing the output again, by Escape or by the lock | a drag released anywhere but on another card reports nothing | covered differently, `src/organisms/flow-editor/flow-editor.shared.tsx:424-428`; no keyboard-pending connection exists to cancel |
| State: locked | `readOnly` | covered; a read-only board keeps selection (section 12, item 9) |
| State: edge kinds | none, `running`, `pending`; `rework` stays | proposed |
| State: toolbar open or closed | no floating toolbar | dropped |
| State: controls orientation | dropped | see above |
| State: reduced motion, dot at the midpoint | a still dot at the midpoint, or a quarter along when the edge has a label | **gap** with the running edge (section 12, item 11) |
| State: right to left, `x` from the inline start | content coordinates, ports left and right | dropped (section 12, item 7) |
| State: handles per node | `entry`, `exit` | **gap**, S |
| State: controlled or uncontrolled position and selection | position controlled only; selection either | covered, section 12, item 4 |
| Rule: dragging the board pans | one finger past the slop pans | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:227-234` |
| Rule: wheel or trackpad pinch zooms about the pointer, 0.25 to 2 | wheel zoom about the pointer; a trackpad pinch arrives as a wheel event | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:180-188`, `src/style/use-wheel.ts:22-31` |
| Rule: no touch pinch | two fingers pinch on every platform | covered and wider, `src/organisms/flow-editor/flow-editor.shared.tsx:219-220` |
| Rule: nodes added later may land outside the view until Fit or 0 | the view refits until the user moves it; Fit and 0 refit | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:255-258`, `:275` |
| Rule: drag from an output and drop on another node connects | the same | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:424-428` |
| Rule: press an output, then an input handle | From and To selects with Connect | covered differently, `src/organisms/flow-editor/flow-editor.shared.tsx:322-328`; ports stay out of the tab order (section 12, item 6) |
| Rule: the app adds the edge and may dedupe | reporting only; duplicates are refused first | covered |
| Rule: click, Enter or Space selects, again clears | press or focus selects; Enter or Space selects | covered for selecting, `src/organisms/flow-editor/flow-editor.shared.tsx:470-473`, `:515`; the toggle dropped because focus selects |
| Rule: click on the board clears | a tap on the background clears, or selects the edge under it | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:235-242` |
| Rule: Escape clears the selection | none | **gap**, S |
| Rule: arrow keys move a focused node, 10 units, 50 with Shift | one grid step (24) | covered at the grid step, `src/organisms/flow-editor/flow-editor.logic.ts:233-239`; the Shift step dropped (section 12, item 10) |
| Rule: arrow keys on the board pan | none | **gap**, S |
| Rule: `+`, `-` about the centre, `0` fits | the same | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:251-254`, `:273-275` |
| Rule: Escape cancels a pending connection | no keyboard-pending connection exists | dropped with the handle buttons |
| Rule: nodes measured so edges follow size | fixed size; edges follow live drag positions | covered by fixed geometry, `src/organisms/flow-editor/flow-editor.shared.tsx:296` |
| Rule: a live region announces moves, connections and cancellations | none | **gap**, S (moves, connections, additions and removals) |
| Rule: panels stay put while the view moves | dropped with the panel | |
| Rule: the lock button cancels a waiting connection | dropped with the lock button | |
| Rule: an animated dot stops under reduced motion | the running edge's still dot | **gap** with `running` |
| A11y: hidden line listing the shortcuts | the canvas's accessibility hint | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:340`; its text gains the new keys |
| A11y: each node a focusable group named by its title | a focusable button named by its lines and connections, with selected and pressed states | covered and wider, `src/organisms/flow-editor/flow-editor.shared.tsx:526-533` |
| A11y: handles are buttons; inputs join Tab while pending | the output port is not focusable; the toolbar is the keyboard path | covered differently, `src/organisms/flow-editor/flow-editor.shared.tsx:553-559` |
| A11y: polite live region | none today | **gap** (above) |
| A11y: labelled zoom, fit and lock buttons; lock pressed | Zoom out and Zoom in by `accessibilityLabel`, Fit by its text | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:330-332` |
| A11y: edges hidden, describe the flow in text | hidden; the cards' names describe every connection | covered and wider |
| A11y: tab order follows render order | toolbar, canvas, cards | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:311-344`, `:404-432` |
| A11y: keys Tab, arrows, Shift arrows, Enter, Space, `+`, `-`, `0`, Escape | all but Shift arrows and Escape today; Escape proposed | see the rows above |
| A11y: reduced motion stops the dot | proposed with `running` | **gap** |
| A11y: right to left via `dir` | dropped | section 12, item 7 |
| Composed from Card | the card is the skin's own fill, hairline, corner and shade | covered by the skin, `src/organisms/flow-editor/flow-editor.styles.ts:70-86` |
| Composed from Button | the toolbar's platform `Button` | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:112-115` |
| Composed from Badge (demo nodes) | none in a card | dropped: run state is ink and words, not a badge |
| Plan and Trace as alternatives | `Plan` (phase 15) and `Trace` (phase 01) named on the docs page | covered by docs text |
| Dependency: ResizeObserver | the viewport's `onLayout` | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:168-174`; per-node measurement not needed |
| Dependency: pointer events | `PanResponder` on the background, the cards, the ports and the palette | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:215-249`, `:466-512`, `:580-598` |
| Dependency: SVG | `react-native-svg` | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:3` |
| Dependency: CSS variables for the view | the camera's matrix on the SVG group and transforms on the cards | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:356`, `:527` |
| Dependency: no React Flow | no graph library | covered |
| Dependency: Base UI | none | dropped |
| Browser-only: pointer drag, pan, wheel zoom, trackpad pinch | `PanResponder` everywhere; the wheel through the kit's web-capability hook, a no-op natively | covered, `src/style/use-wheel.ts:1-19` |
| Browser-only: ResizeObserver | `onLayout` | covered |
| Browser-only: CSS-variable transform | camera matrix and View transforms | covered |
| Browser-only: SVG paths and an animated dot along a path | SVG paths; the dot is a `LoopView` whose translate tracks sample the curve | **gap** for the dot, section 7 |
| Browser-only: CSS dotted grid | an SVG pattern of dots | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:351-357` |
| Browser-only: focus order and shortcuts | `focusable` and `onKeyDown`, which React Native Web forwards and native ignores; native gets accessibility actions | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:341`, `:534-542` |
| Browser-only: logical RTL positioning | dropped | section 12, item 7 |
| Browser-only: hidden DOM attributes and a live region | `accessibilityElementsHidden`, `importantForAccessibility`, `aria-hidden`; the live pair and an iOS announcement | covered for hiding; the region is a **gap** |
| Browser-only: fixed panels with wheel passthrough | dropped with the panel | |
| Data: node `{ id, x, y }` plus children | `FlowNode` with typed lines | covered |
| Data: position `{ x, y }` | `FlowPoint` | covered, `src/organisms/flow-editor/flow-editor.logic.ts:79-82` |
| Data: edge `{ source, target, type? }` | `FlowEdge { id, from, to, label?, rework?, running?, pending? }` | covered, with the proposed fields |
| Data: connection params | `onConnect(from, to)` | covered |
| Data: handles | `entry`, `exit` | proposed |
| Data: selected id string | `FlowSelection` or `null` | covered |
| Examples on the page | unreadable in the facts file | not compared (section 1, Unverified) |
| AI Elements extras not carried by shadcn.io: edge selection and deletion, edge labels, arrowheads, grid snapping, touch pinch | all already in `FlowEditor` | covered, `src/organisms/flow-editor/flow-editor.shared.tsx:240-241`, `:382-401`, `:368`; `src/organisms/flow-editor/flow-editor.logic.ts:85-88` |
| AI Elements extras: box selection, multi-select, minimap, multiple handles | none | dropped: not in the shadcn.io component either |
| Note: node width by class (`w-56`) | fixed card width | dropped with `className` |
| Note: the anatomy lists the toolbar, the edge, the handle and the panel | anatomy parts `Toolbar`, `Canvas`, `Node`, `Port`, `Edge`, `Edge label`; no panel | covered, `tools/v4/repository-components.ts:48`; the panel dropped (section 12, item 3) |
| Note: fit never zooms past 100 percent | the same | covered |

**Names.** No new export, and no alias for `Canvas` (DECISIONS section 2). The new fields use the family's words: `running`, `error`, `pending` for run state (DECISIONS 3.3) with no prop meaning done; `detail` for a short trailing value (DECISIONS 3.5); `entry` and `exit` for the two ends of a flow, each switching a port off, because a flat boolean cannot switch a default off (DECISIONS 3.4) and `handles={{ source: false }}` is an options bag for what is one fact about the card; `showZoom` after `showJump` (phase 03), a boolean that switches built-in controls on.

**One component.** The shadcn parts stay data and props on one organism (DECISIONS 3.1, 3.2): a card is a fixed shape (title, description, agent line, attention, detail, run state), so it takes fields, not children.

**Who owns what.** The app owns the graph, every run state and every position; `FlowEditor` owns the view, the drag in progress, the toolbar's From and To, the uncontrolled selection, the announcement text and the dot's loop.

**Browser-only mechanisms.** The animated dot becomes a `LoopView` with translate tracks sampled along the edge's cubic (section 7). The live region becomes the kit's live pair on the web and Android and an announcement on iOS, through a listed mechanism file (section 6).

## 4. Canvas API

Only the additions are new; the existing members are shown so the sketch is complete. Every existing member keeps its meaning.

```ts
/** One step of a workflow or flow: a card on the canvas. */
export interface FlowNode {
  /** Stable id, unique within the editor. */
  id: string;
  /** The card's title. Write the state in its words: "Running the tests", "Ran the tests". */
  label: string;
  /** A muted second line under the title. */
  description?: string;
  /** Who acts on this card, as a compact third line. */
  agent?: string;
  /** Why this card needs attention; shows a warning mark and joins the card's accessible name. */
  attention?: string;
  /** New. A short trailing value on the title row, such as a duration ("2.1s") or a count. Joins the accessible name after the title. */
  detail?: string | number;
  /** New. The step's work is in progress: the title pulses and the card is busy to assistive technology. */
  running?: boolean;
  /** New. The step failed: the title takes the destructive ink. Say so in `label`. */
  error?: boolean;
  /** New. The step has not started: the title takes the faded ink. */
  pending?: boolean;
  /** New. Where the flow starts: no input port, and no edge may end at this card. */
  entry?: boolean;
  /** New. Where the flow ends: no output port, and no edge may start at this card. */
  exit?: boolean;
  /** Top-left corner in content units. */
  x: number;
  y: number;
}

/** A directed connection from one node's output port to another node's input port. */
export interface FlowEdge {
  /** Stable id, unique within the editor. */
  id: string;
  from: string;
  to: string;
  /** Text drawn at the middle of the edge, such as its condition. */
  label?: string;
  /** Draw the edge dashed: a path that returns work upstream. */
  rework?: boolean;
  /** New. Work is passing along this edge now: a dot travels from source to target. Both cards name the connection with ", running". */
  running?: boolean;
  /** New. A connection not made yet, such as one an agent proposes: drawn dashed in the faded ink. Both cards name it with ", pending". */
  pending?: boolean;
}

export interface FlowEditorProps {
  /** Accessible name of the canvas, such as "Workflow version 3". */
  label: string;
  /** The cards, controlled. */
  nodes: FlowNode[];
  /** The connections, controlled. */
  edges: FlowEdge[];
  /** Kinds of node the user can add; omit for no palette. */
  palette?: FlowPaletteItem[];
  /** Controlled selection; null selects nothing. Omit for uncontrolled use. */
  selected?: FlowSelection | null;
  /** Initial selection for uncontrolled use. */
  defaultSelected?: FlowSelection | null;
  /** Fired when the selection changes, in both modes, including Escape clearing it. */
  onSelectionChange?: (selection: FlowSelection | null) => void;
  /** A card was moved to a new top-left corner (snapped unless `freePlacement`). */
  onMoveNode?: (id: string, point: FlowPoint) => void;
  /** The user asked for an edge between two cards. Never called into an `entry` card or out of an `exit` card. */
  onConnect?: (from: string, to: string) => void;
  /** The user asked to add a node of a palette kind with its top-left corner at `point`. */
  onAddNode?: (paletteId: string, point: FlowPoint) => void;
  /** The user asked to delete the selected node or edge. */
  onDelete?: (selection: FlowSelection) => void;
  /** Show the graph without editing: no toolbar edits, drags or ports; pan, zoom and selection stay. */
  readOnly?: boolean;
  /** New. On a `readOnly` canvas, show the zoom out, zoom in and Fit buttons above it. An editable canvas always shows them in its toolbar. */
  showZoom?: boolean;
  /** Place cards exactly where they are dropped instead of on the grid. */
  freePlacement?: boolean;
  /** E2E hook forwarded to the root element. */
  testID?: string;
}
```

`FlowPaletteItem`, `FlowPoint` and `FlowSelection` are unchanged (`src/organisms/flow-editor/flow-editor.logic.ts:51-59`, `:79-82`).

**Axes.** A card's run state: `error`, then `running`, then `pending`; none is done (DECISIONS 3.3). An edge's run state: `running`, then `pending`. `rework` is orthogonal to both: a pending rework edge takes the pending dash and ink, a running rework edge keeps its 6 4 dash and carries the dot. `entry` and `exit` are orthogonal; a card with both has no ports. `showZoom` matters only with `readOnly`.

**State.** Unchanged: the graph and every new field are the app's, passed in on each render; selection stays controlled or uncontrolled. `showZoom` and the run fields are plain values the app may pass `false`.

**Callbacks.** Unchanged in shape. Escape calls `onSelectionChange(null)`; the toolbar and port drop never call `onConnect` into an `entry` or out of an `exit` card.

**Sizing.** Unchanged: FILL (`src/organisms/flow-editor/flow-editor.styles.ts:54`), no measure axis.

**Examples.**

```tsx
<FlowEditor readOnly showZoom label="Agent run"
  nodes={[
    { id: "plan", label: "Planned the change", detail: "4s", entry: true, x: 0, y: 48 },
    { id: "lint", label: "Failed to lint", detail: "1 error", error: true, x: 240, y: 0 },
    { id: "fix", label: "Fixing button.tsx", agent: "Code agent", running: true, x: 480, y: 48 },
    { id: "test", label: "Run the tests", pending: true, exit: true, x: 720, y: 48 },
  ]}
  edges={[
    { id: "a", from: "plan", to: "lint" },
    { id: "b", from: "lint", to: "fix", running: true },
    { id: "c", from: "fix", to: "test", pending: true },
  ]} />
```

```tsx
<FlowEditor label="Support flow" nodes={graph.nodes} edges={graph.edges}
  onConnect={(from, to) => setGraph({ ...graph, edges: [...graph.edges, { id: `${from}-${to}`, from, to }] })}
  onMoveNode={(id, point) => setGraph({ ...graph, nodes: graph.nodes.map((n) => (n.id === id ? { ...n, ...point } : n)) })} />
// graph.nodes: { id: "in", label: "Ticket received", entry: true, ... }, { id: "out", label: "Resolved", exit: true, ... }
```

## 5. Anatomy and look

**Anatomy parts.** Unchanged: `Toolbar`, `Canvas`, `Node`, `Port`, `Edge`, `Edge label` (`tools/v4/repository-components.ts:48`, marked at `src/organisms/flow-editor/flow-editor.shared.tsx:193-203`). The detail and the running dot are not numbered: the Anatomy figure renders the Usage example, which shows neither, and adding a part means a new transparent mark in `anatomyMarks` for a part the figure would not draw (`src/organisms/flow-editor/flow-editor.shared.tsx:609-630`).

**Metrics.** The hand-off draws no flow editor; the existing skin and the hand-off vocabulary (`briefs/kit-parts.md` sections 5.1 to 5.4) give every value.

| Part | Metric | Source |
|---|---|---|
| Title ink, done | `foreground`, 600 13/18, unchanged | `src/organisms/flow-editor/flow-editor.styles.ts:87` |
| Title ink, running | `foreground` inside `RunningText` (the opacity loop of `TRACE_RUNNING`) | phase 01, section 7 |
| Title ink, error | `destructiveText(t)` | `src/style/destructive-text.ts:5-7`; phase 01's error title |
| Title ink, pending | `subtle-foreground` | the card's description ink, `src/organisms/flow-editor/flow-editor.styles.ts:88`; phase 01's pending title |
| Title row | row, centred, title shrinks first (`flexShrink: 1`, `minWidth: 0`), 8 apart | hand-off Collapsible trigger gap 8 (`tools/v4/handoff/cv-kit-data.js:42`), the gap phase 01 gives a line's title and detail |
| Detail | `MONO_FONT` 12 on the title's 18 px line, 400, `subtle-foreground`, `tabularNums()`, `flexShrink: 0` | `src/style/mono.ts:17`, `src/style/numerals.ts:24`; hand-off Feed time, mono 12 `--tx3` (`tools/v4/handoff/cv-kit-data.js:32`) |
| Attention clearance | with `attention`, the title row ends 8 earlier (`marginEnd: 8`), the mark's own width, so a detail clears the mark | `src/organisms/flow-editor/flow-editor.styles.ts:91` |
| Ports | the input dot is not drawn on an `entry` card, the output dot not on an `exit` card | `src/organisms/flow-editor/flow-editor.shared.tsx:550-561` |
| Pending edge | `subtle-foreground` stroke 1.5, dashed 4 4, arrowhead in the same ink; selected: `primary` 2.5, still dashed | resting width `src/organisms/flow-editor/flow-editor.styles.ts:103`; the 4 4 dash of the line being dragged, `src/organisms/flow-editor/flow-editor.shared.tsx:377` |
| Running dot | a 6 px disc (`borderRadius: 9999`) in `primary`, centred on the curve, scaled by the camera like the ports | hand-off Badge status dot 6 (`tools/v4/handoff/cv-kit-controls.js:93`); the selected edge's ink, `src/organisms/flow-editor/flow-editor.styles.ts:103` |
| Dot layer | between the SVG drawing and the edge labels, so a label capsule covers a passing dot; `pointerEvents="none"`, hidden from assistive technology | the label hiding, `src/organisms/flow-editor/flow-editor.shared.tsx:396-397` |
| Read-only zoom row | the editable toolbar's style and its three ghost Buttons, nothing else | `src/organisms/flow-editor/flow-editor.styles.ts:55`, `src/organisms/flow-editor/flow-editor.shared.tsx:330-332` |
| Live region | absolute at the viewport's top-left, 1 by 1, `overflow: "hidden"`, text ink `"transparent"`, `pointerEvents="none"` | section 12, item 12 |

No new corner (the dot is the pill, 9999, which the corner rules accept for every component, `tools/tokens/corner-rules.ts:15`; FlowEditor's role row, `tools/tokens/shape-roles.ts:433`, lists only `card` and `tile` and needs no new role) and no text under 12 px, so `tools/tokens/shape-roles.ts` and `tools/tokens/type-roles.ts` gain nothing.

**Skins.** Unchanged under design-language rule 4: no platform ships a node-graph editor (`PLATFORM-REFERENCES.md:115`), so `iosSkin` and `androidSkin` stay the web skin (`src/organisms/flow-editor/flow-editor.styles.ts:119-120`) and the entries keep injecting only `Button` and `Select`. The read-only zoom row uses the injected `Button`, so it keeps each platform's shape.

**Materials.** Unchanged roles (`tools/materials/manifest.ts:92`): the well and cards are static, the toolbar controls their own. The dot, the pending dash, the detail and the status inks are ink, never material, in solid and glass alike.

**Parity.** No `K.def`; the component stays declared in `tools/v4/repository-components.ts:43-49`.

## 6. Behaviour

**Run state.** Each card resolves its state with `flowNodeStatus(node)` (`error`, `running`, `pending`, or none) and each edge with `flowEdgeStatus(edge)` (`running`, `pending`, or none). The app sets them on every render; the editor derives nothing from the graph (DECISIONS 3.9). A running card's host carries `accessibilityState.busy` and `aria-busy`, beside its existing selected and pressed states (`src/organisms/flow-editor/flow-editor.shared.tsx:532-533`). `error` and `pending` set no state and rest on the label's words (DECISIONS 3.10).

**Names.** A card's name gains the detail after the title: `${label}, ${detail}` and then the existing parts (`src/organisms/flow-editor/flow-editor.shared.tsx:292-295`); a card with no detail keeps today's name exactly. A connection's description in both cards gains ", running" or ", pending" after ", rework" (`src/organisms/flow-editor/flow-editor.shared.tsx:288`), from a word table, so an unflagged edge keeps today's text.

**Entry and exit.** `flowCanConnect` also refuses `to` when that card is `entry` and `from` when that card is `exit`. It already guards the port drop and the Connect button (`src/organisms/flow-editor/flow-editor.shared.tsx:327`, `:427`). The From select lists every card that is not `exit`, the To select every card that is not `entry`. An edge the app passes anyway is drawn as today: the graph is the app's.

**Running edge.** While an edge is `running` and both ends exist, a dot travels its curve from the output port to the input port and starts again. When either end card is being dragged the edge draws no dot until release, because the curve changes every frame. Under Reduce Motion the dot stands still at the curve's midpoint, or at a quarter of the way along when the edge has a label, since the label capsule covers the midpoint (`src/organisms/flow-editor/flow-editor.logic.ts:115`).

**Read-only zoom.** With `readOnly` and `showZoom`, the toolbar row renders with only Zoom out, Zoom in and Fit; without `showZoom` a read-only editor renders no toolbar, as today (`test/flow-editor.test.tsx:43-46` stays true).

**Announcements.** Every time the editor reports a request (`onMoveNode`, `onConnect`, `onAddNode`, `onDelete`), it keeps that request. When the next `nodes` and `edges` show it carried out, it announces the result once and forgets it; a request the app refuses is never spoken, and a newer request replaces an older one. The words, composed by `flowAnnouncement(request, before, after)`:

| Request | Shown when | Spoken |
|---|---|---|
| Arrow key or accessibility move | that card's `x` or `y` changed | "Product moved right" (left, right, up, down) |
| Drag move | that card's `x` or `y` changed | "Product moved" |
| Connect | an edge `from` to `to` appeared | "Connected Product to Design" |
| Add | a card id appeared that was not there | "Added Review" |
| Delete a card | that card's id is gone | "Removed Product" |
| Delete an edge or Disconnect | that edge's id is gone | "Removed the connection from Product to Design" |

On the web and Android the text sits in a live pair, `accessibilityLiveRegion="polite"` with `aria-live="polite"` (the form at `src/molecules/alert/alert.shared.tsx:299-300`), and is keyed by a counter so the same words twice are spoken twice. iOS has no live region (`node_modules/react-native/Libraries/Components/View/ViewAccessibility.d.ts:236-245`), so a new mechanism file, `src/organisms/flow-editor/flow-editor.accessibility.ts`, exports `announcesDirectly = Platform.select({ ios: true, default: false })` and the shell then also calls `AccessibilityInfo.announceForAccessibility(text)`, the call `src/organisms/drag-drop/drag-drop.shared.tsx:227-229` makes. React Native Web's call is empty (`node_modules/react-native-web/dist/exports/AccessibilityInfo/index.js:79`), and Android would speak twice, so only iOS calls it.

**Keyboard.** The canvas (`src/organisms/flow-editor/flow-editor.shared.tsx:270-279`) and the cards (`src/organisms/flow-editor/flow-editor.shared.tsx:514-519`):

| Key | Where | Effect | Today or new |
|---|---|---|---|
| Tab, Shift+Tab | everywhere | toolbar controls, the canvas, each card in order | today |
| Enter, Space | a card | selects it | today |
| Arrow keys | an editable card | move it one grid step | today |
| Arrow keys | the canvas, or a card of a read-only editor | pan the view one grid step at the current zoom; the arrow names the way the view travels | new |
| Delete, Backspace | a card, or the canvas | remove the card, or the selection | today |
| `+`, `-` | the canvas | zoom about the centre | today |
| `0` | the canvas | fit the graph | today |
| Escape | the canvas or a card | clear the selection (`onSelectionChange(null)`) | new |

A card never handles Escape, so the key bubbles to the canvas handler, which already skips only the keys a card prevented (`src/organisms/flow-editor/flow-editor.shared.tsx:271-272`, pinned by `test/flow-editor.test.tsx:82-95`). A read-only card does not prevent the arrow keys (`src/organisms/flow-editor/flow-editor.shared.tsx:516`), so they reach the canvas and pan. A keyboard pan sets the user-moved flag, so a resize no longer refits (`src/organisms/flow-editor/flow-editor.shared.tsx:149`). The canvas hint (`src/organisms/flow-editor/flow-editor.shared.tsx:340`) becomes "Drag to pan, pinch or use the wheel to zoom. Arrow keys pan, plus and minus zoom, 0 fits the graph, Escape clears the selection."

**Focus.** Unchanged: focusing a card selects it, and Escape leaves focus where it is.

**Roles.** Unchanged: cards are buttons, the drawing and labels are hidden; the dot layer is hidden the same way. On iOS and Android the cards keep their named actions; no new action is added, because Escape and canvas panning have screen-reader equivalents already (selection follows focus, and a screen reader moves between cards without the view).

**Pointer and touch.** Unchanged. The dot takes no input.

**Overlays.** None new; the toolbar's `Select` already becomes a sheet on a phone through its own part.

## 7. Motion

**Running dot.** One module-level channel, `createLoopChannel({ period: FLOW_EDGE_RUNNING.period })` with no shape, the sawtooth a travelling layer wraps on (`src/style/loop.tsx:36-47`). Each running edge renders `EdgeRunDot`: an absolutely placed View carrying the camera (translate by `tx`, `ty`, scale by `k`, origin top left, as the cards do at `src/organisms/flow-editor/flow-editor.styles.ts:84`) around a `LoopView` whose `translateX` and `translateY` tracks share that channel and offset (`src/style/loop.tsx:210-222`). The tracks are the curve sampled at 17 points, `inputRange` 0 to 1 in sixteenths and `outputRange` the sample coordinates less half the dot (`flowEdgeTrack`, section 8). The frames run on the native driver on iOS and Android and as CSS keyframes on the web (`src/style/loop.tsx:7-34`); React renders nothing while the dot travels. Panning and zooming change only the outer View's transform, so the tracks are not rebuilt. `EdgeRunDot` counts in and out from an effect and plays the channel on the first and stops it on the last, the pattern of `src/atoms/skeleton/skeleton.shared.tsx:177-200`; every dot shares one phase.

**Numbers.** `src/organisms/flow-editor/flow-editor.motion.ts` holds only `export const FLOW_EDGE_RUNNING = { period: 1400 } as const;`. The starting value is the hand-off's travelling loop, `indet` at 1.4 s (`tools/v4/handoff/cv-kit-overlays.js:59`); its curve is not taken, because a dot along a path reads as flow at constant speed. The name `period` is outside the 100 to 700 ms transition rule (`test/design-rules-source.test.ts:135-160`), and no `Easing.linear` is written (`test/design-rules-source.test.ts:182-191`).

**Running title.** `RunningText` and `TRACE_RUNNING` from phase 01, unchanged; a running card joins the shared title channel every running line uses (DECISIONS section 7).

**Reduce Motion.** Read live with `useReducedMotion()` (`src/style/motion.ts:183`). The dot renders as a plain View at its rest point and joins no channel; `RunningText` renders plain (phase 01, section 7). State stays readable in the words and the ink.

**Tuning harness.** The dot is an effect judged by eye. Add `src/organisms/flow-editor/flow-editor.motion.ts` to `.tuning-harness.json` `sources`; write a card in `tools/native/liquid-motion.md` under a new heading after the FlowEditor section (`tools/native/liquid-motion.md:1733`). It has no platform reference, as the 2026-11-08 FlowEditor card had none; its items are: one dot per running edge travels from source to target along the drawn curve at a steady speed and wraps; all dots share a phase; the dot stays on the curve while the view pans and zooms; no dot while an end card is dragged, back on release; under Reduce Motion a still dot at the midpoint, or a quarter along under a label; nothing runs on the JS thread between frames. Record a harness row on `/testing/flow-editor` and a shipped-surface row on `components/flow-editor` before a push.

## 8. Work breakdown

Follow `briefs/kit-conventions.md` section 14.2; this is an extension, so steps 2 to 5 (barrel, new page, registration, a new repository entry) do not apply.

1. **Logic.** In `src/organisms/flow-editor/flow-editor.logic.ts`:
   - Add `detail`, `running`, `error`, `pending`, `entry`, `exit` to `FlowNode` and `running`, `pending` to `FlowEdge`, with the JSDoc of section 4.
   - Add `flowNodeStatus(node)`, a first-match chain `if (node.error) return "error"; if (node.running) return "running"; if (node.pending) return "pending"; return null;`, and `flowEdgeStatus(edge)` (`running`, then `pending`). Their return type is a local union, not exported from the entries.
   - Extend `flowCanConnect` (`src/organisms/flow-editor/flow-editor.logic.ts:252-255`) with the `entry` and `exit` refusals.
   - Add `flowEdgePointAt(from, to, t)` (the cubic at `t`, through `cubicAt`, `src/organisms/flow-editor/flow-editor.logic.ts:107-110`), `FLOW_EDGE_TRACK_SAMPLES = 16` and `flowEdgeTrack(from, to)` returning `{ inputRange, xs, ys }`.
   - Add `flowPanKey(key)`: `{ dx, dy }` in grid steps for the four arrows (ArrowRight gives `dx: -1`, so the content slides left and the view travels right), `null` otherwise.
   - Add the internal `FlowRequest` union (move with an optional direction, connect, add, delete) and `flowAnnouncement(request, before, after): string | null` with the table of section 6, the direction words in one table.
2. **Motion table.** Create `src/organisms/flow-editor/flow-editor.motion.ts` holding only `FLOW_EDGE_RUNNING` (section 7).
3. **Dot.** Create `src/organisms/flow-editor/flow-editor.running.tsx`: the module-level channel from `FLOW_EDGE_RUNNING`, the count, and `EdgeRunDot({ from, to, labelled, camera, style })`, which renders the camera View and either the `LoopView` with the two tracks or, under Reduce Motion, a plain View at `flowEdgePointAt(from, to, labelled ? 0.25 : 0.5)`. It imports `LoopView`, `createLoopChannel`, `useReducedMotion` from `../../style/index.js` and keeps no number of its own.
4. **Accessibility mechanism.** Create `src/organisms/flow-editor/flow-editor.accessibility.ts` exporting `announcesDirectly` (section 6). Add it to `PLATFORM_MECHANISMS` (`test/design-rules-shells.test.ts:100-113`) with "iOS has no live region, so FlowEditor announces the result of an edit; the web and Android read the live pair".
5. **Skin.** In `src/organisms/flow-editor/flow-editor.styles.ts` add to `FlowEditorSkin` and `webSkin`: `nodeTitleRow`, `nodeTitleRowAttention`, `nodeTitleCell`, `nodeDetail(t)`, `edgeDot(t)`, `edgeDotLayer`, `liveRegion`, `liveText`; change `nodeLabel(t)` to `nodeLabel(t, state)` with the inks of section 5 read from a table keyed by state; change `edge(t, selected)` to `edge(t, selected, pending)` returning `{ stroke, width, dash }`. Update every caller: the palette ghost card's title (`src/organisms/flow-editor/flow-editor.shared.tsx:435`) passes no state (the done ink), `edgeStyle` (`:305`) passes the edge's pending status, and the line being dragged (`:376`) passes `false` and keeps its own `"4 4"`. Export `FLOW_EDGE_DOT = 6` beside `FLOW_PORT_OFFSET` (`src/organisms/flow-editor/flow-editor.styles.ts:122-123`). Update the header comment (`:6-20`). The iOS and Android aliases stay.
6. **Shell.** In `src/organisms/flow-editor/flow-editor.shared.tsx`:
   - Card (`:526-562`): the title row with `RunningText` (imported from `../../molecules/trace/trace.running.js`, `running={flowNodeStatus(node) === "running"}`, `style={skin.nodeTitleCell}`) around the label and the detail after it; `busy` in `accessibilityState` and `aria-busy`; the input port only without `entry`, the output port only without `exit`; give the input port `testID={p.testID ? `${p.testID}-input` : undefined}`, the form of the output port's (`:558`).
   - Names (`:281-295`): the detail and the edge words of section 6.
   - Edges (`:358-371`): the dash and ink from `skin.edge(t, selected, pending)`; a pending edge's dash wins over `rework`.
   - Dots: after the drawing View (`:381`) and before the labels (`:382`), an `EdgeRunDot` per running edge whose ends exist and neither is `drag.id`, with `testID={testID ? `${testID}-run-${edge.id}` : undefined}` on the dot.
   - Toolbar (`:311-334`): render when `!readOnly || showZoom`; in read-only render only the three zoom Buttons. Filter the From options without `exit` cards and the To options without `entry` cards (`:301`).
   - Canvas keys (`:270-279`): Escape selects `null` when something is selected; the arrows pan through `panViewCameraBy` (`src/style/view-camera.ts:75`) by `flowPanKey(key)` times `FLOW_GRID * camera.k`, setting `userCamera.current`. Update the hint (`:340`).
   - Requests: a `useRef<FlowRequest | null>` set wherever a callback is called (`:266`, `:268`, `:325`, `:327`, `:414`, `:419`, `:422`, `:427`); a ref of the previous graph; an effect on `[nodes, edges]` that runs `flowAnnouncement`, stores the text with a counter in state, and calls `AccessibilityInfo.announceForAccessibility` when `announcesDirectly`. Render the live View inside the viewport, after the cards, with `testID={testID ? `${testID}-announcement` : undefined}`.
   - Props: destructure `showZoom = false`.
7. **Entries.** No change: the three entries re-export the same names (`src/organisms/flow-editor/flow-editor.tsx:7-9`).
8. **Axes.** In `tools/axes/registry.ts` import `flowNodeStatus` and `flowEdgeStatus` from `../../src/organisms/flow-editor/flow-editor.logic.ts` beside the organism imports (`tools/axes/registry.ts:82-91`), and add, in the form of `Feed.lead` (`tools/axes/registry.ts:492`): `subject({ id: "FlowNode.status", components: ["FlowEditor"], pages: ["flow-editor"], resolver: "src/organisms/flow-editor/flow-editor.logic.ts#flowNodeStatus", members: ["error", "running", "pending"], resolve: flowNodeStatus, notes: ["A field of each `nodes` item, not a FlowEditor prop."] })` and the same for `FlowEdge.status` with `members: ["running", "pending"]`. Write the skin's ink and dash choices as tables so the resolver scan (`test/axes.test.ts:98-113`) finds only these two. `bun run axes:record`.
9. **Repository entry.** In `tools/v4/repository-components.ts` change the `flow-editor` spec's `k` to `"label=Delivery workflow;readOnly?;freePlacement?;showZoom?"` (`:48`) and its keyboard rows (`:54`) to: `["Tab · Shift+Tab", "Moves between the toolbar, the canvas and each card"]`, `["Arrow keys", "Move the focused card one grid step; on the canvas, pan the view"]`, `["Delete · Backspace", "Removes the selected card or edge"]`, `["+ · -", "Zooms the canvas in or out"]`, `["0", "Fits the whole graph in view"]`, `["Escape", "Clears the selection"]`. No new entry, no card. `bun run v4:specs`. The `c-flow-editor` card (`tools/v4/repository-components.ts:83-92`) and its demo (`docs/src/sections/data.tsx:749-765`) stay as they are, so `bun tools/v4/derive-showcase.ts` is not needed.
10. **Materials.** In `tools/materials/manifest.ts:92` change `unpaintedVariants` to "Edges, labels, the running dot, the pending dash and the dot grid are ink, never material." `bun run check:materials`.
11. **Interactions and audit.** Add to `tools/interactions/registry.ts` after `:17`: `{ id: "flow-editor-view-keyboard", components: ["flow-editor"], layer: "unit-web", file: "test/flow-editor.test.tsx", test: "flow editor pans with the arrow keys and clears the selection on Escape" }`. Append to the `flow-editor` specifics (`tools/audit/plan-specifics.ts:284-290`): "run state is the app's: `error`, `running`, `pending` on a card, `running` and `pending` on an edge, with the state in the label's words", "an `entry` card takes no incoming edge and an `exit` card gives none", "the result of every reported edit is announced once the graph shows it", "a read-only canvas shows zoom and Fit only with `showZoom`". The state recipe (`e2e/support/state-recipes.ts:2478-2485`) is unchanged: the new buttons are kit Buttons, given no `disabled`, so the read-only zoom row adds no disabled signal (`tools/audit/interaction-signals.ts:36-46`). No module in the directory reads `useHover`, before or after, so the hover list (`tools/audit/state-recipes.test.ts:152`) is unchanged; `RunningText` sits in another component's directory, which the signal reader does not follow. `bun run check:interactions` and `bun test ./tools/audit/state-recipes.test.ts`.
12. **Page.** In `src/organisms/flow-editor/flow-editor.md`: add to the intro (`:1-5`) that a card and an edge can show an agent run, and that a linear run reads better as a `Plan` or a `Trace`. Add three variants after "Free placement" (`:54-62`) and before `## Do & Don't` (`:64`), so the existing examples keep their numbers: **Run status** (the first example of section 4), **Entry and exit cards** (a small editable support flow with `entry` and `exit`, a `Stateful` graph as in Usage), **Zoom controls when read only** (`readOnly showZoom`, the Read only graph). Add a Do and Don't group after "Say what an edge means" (`:66-82`) and before `## Accessibility` (`:84`), **Say the state in the title**: Do, a running card labelled "Running the tests"; Don't, a running card labelled "Tests". Rewrite the Accessibility section (`:84-88`) for Escape, canvas panning, the busy state, the edge words and the announcements, and add a short "Run state" section after "Who acts on a card" (`:90-92`). Examples follow `.agents/skills/canvas-example-style`, pass no style and name no mobile platform.
13. **Harness.** In `smoke/src/testing/flow-editor.tsx` add driver buttons (`testID` `flow-run`, `flow-zoom`): Run toggles `running` on the `product-design` edge and the `design` card and `pending` on `engineering-done`; Zoom toggles `showZoom`, which shows with Read only. No new route.
14. **Tuning.** `.tuning-harness.json` and the card and rows of section 7.
15. **Tests.** Section 10, including the skins smoke row (`test/skins-smoke.test.tsx:259-270`): give node `b` `running: true, detail: "2.1s"` and the edge `running: true`.
16. **Generate.** `bun run docs:gen`, then `bun run agent-docs:gen`.
17. **API.** No new name, and the snapshot records names only (`test/fixtures/public-api.json:170-176`): `bun run check:api` passes with no `--write-snapshot`.
18. **Size.** Build and measure the three bundles before and after against `JS_MAX_GZIP` (DECISIONS section 10); raise it only when crossed, with the figures, in the file's comment form.
19. **Changeset.** Create `.changeset/flow-editor-run-state.md`, `"@nannier/canvas": minor`: "FlowEditor shows an agent run: a card takes `running`, `error` and `pending` (the title pulses, turns destructive or fades, and a running card is busy to assistive technology) and a short trailing `detail`; an edge takes `running` (a dot travels it, still under Reduce Motion) and `pending` (dashed, not yet made). A card marked `entry` takes no incoming edge and one marked `exit` gives none. `showZoom` puts zoom and Fit above a read-only canvas. The arrow keys pan the focused canvas, Escape clears the selection, and the result of every edit is announced. Minor justification: new user-visible options on FlowEditor (FlowNode `running`, `error`, `pending`, `detail`, `entry`, `exit`; FlowEdge `running`, `pending`; `showZoom`)."
20. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

A board can sit in a turn as a `body` row (DECISIONS 4.7), for an agent showing the workflow it will run:

```tsx
const messages: ChatMessageData[] = [
  { id: "m1", role: "user", content: "Fix the lint error and run the tests." },
  { id: "m2", role: "assistant", content: "Here is the plan. I am fixing the lint error now.", body: (
    <FlowEditor readOnly showZoom label="Agent plan" nodes={planNodes} edges={planEdges} />
  ) },
];
```

`body` renders in the row's stretching content column (86 percent of the thread in the default layout, the reading column less the 4 px inset in `assistant`, the full width in `terminal`; phase 08, section 5), so the FILL root spans it; the root keeps its 360 minimum height (`src/organisms/flow-editor/flow-editor.styles.ts:54`). Inside a scrolling thread the board's one-finger pan and the web wheel zoom take gestures the thread would otherwise scroll with (`src/organisms/flow-editor/flow-editor.shared.tsx:218`, `:180-188`); section 12, item 5 records it. Nothing in Chat changes in this phase.

## 10. Tests and verification

**`test/flow-editor.test.tsx`** (extend; web entry inside `ThemeProvider`, state through `aria-*`):

- "flow editor shows card run state in the title and marks a running card busy": `aria-busy="true"` on the running card only; an error and a pending card have no busy state; a card with `detail` renders it and is named "Fix, 2.1s. Incoming: none. Outgoing: none."; a card without one keeps today's name.
- "flow editor keeps entry cards out of incoming connections and exit cards out of outgoing ones": no `flow-node-in-input` on the entry card, no `flow-node-out-port` on the exit card; `flowCanConnect` refuses both directions; the To select does not list the entry card.
- "flow editor pans with the arrow keys and clears the selection on Escape" (the interactions row of step 11): ArrowRight on the canvas shifts every card's transform by one grid step to the left; Escape on the canvas and on a card calls `onSelectionChange(null)`; Escape with nothing selected calls nothing.
- "read only shows zoom and fit only when asked": no toolbar without `showZoom`; with it, Zoom out, Zoom in and Fit and no Connect, Delete or palette entry.
- "flow editor announces an edit once the graph shows it": an ArrowRight on a card, then a rerender with the moved card, puts "Product moved right" in `flow-announcement`; a rerender that ignores the move says nothing; the same move twice yields two keyed nodes.
- "a running edge draws a still dot under Reduce Motion": with `AccessibilityInfo.isReduceMotionEnabled` resolving true (the spy in `test/reduced-motion.test.tsx:20`), the `flow-run-<edge id>` dot's class has no `animationKeyframes`, and with false it has one, the assertion form of `test/spinner-motion.test.tsx:25-29`.
- Logic: `flowNodeStatus` with all three flags gives `error`; `flowEdgeStatus` with both gives `running`; `flowEdgeTrack` starts at the output port and ends at the input port with 17 samples; `flowEdgePointAt(…, 0.5)` equals the label point; `flowPanKey` for the four arrows and `null` for others; `flowAnnouncement` for every row of the section 6 table and for a refused request.
- Materials: under `<ThemeProvider glass>` the tree with running and pending edges holds no material node beyond today's.

**`test/flow-editor-relationships.test.tsx`** (extend): "names running and pending connections at both endpoints", in the form of `test/flow-editor-relationships.test.tsx:56-66`.

**Existing suites.** `test/skins-smoke.test.tsx` (step 15), `test/design-rules-shells.test.ts` (the mechanism file), `test/axes.test.ts` with the refreshed fixture.

**Focused commands.**

```bash
bun test ./test/flow-editor.test.tsx ./test/flow-editor-relationships.test.tsx ./test/skins-smoke.test.tsx
bun test ./test/axes.test.ts ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts ./test/design-rules-shape.test.ts ./test/design-rules-type-floors.test.ts
bun test ./test/touch-target-coverage.test.ts ./test/platform-references.test.ts ./test/native-roles.test.ts
bun test ./test/detail-specs.test.ts ./test/detail-presentation.test.ts ./test/docs-library.test.ts ./test/docs-showcase.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/audit/checklists.test.ts ./tools/docgen/doc-structure.test.ts ./tools/native/shared-fixtures.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run --cwd docs check:skins
bun run typecheck
```

Once per phase: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, `bun run --cwd docs typecheck` (the harness edit), the build and `check-size`.

**By eye.** `components/flow-editor` (its Run status, Entry and exit cards and Zoom controls when read only examples), the `c-flow-editor` card on the Data page (unchanged) and `/testing/flow-editor`:

- Web, iOS, Android; light and dark; solid and glass (identical); 390 and 1440 wide; the five palettes for the dot and the destructive title.
- The dot for three full cycles at zoom 0.25, 1 and 2, while panning, while dragging an end card, with Reduce Motion toggled mid-run.
- A pending edge against the dot grid, which shares its ink at 0.35 alpha (`src/organisms/flow-editor/flow-editor.shared.tsx:353`).
- A long title beside a detail and an attention mark.
- VoiceOver on iOS, TalkBack on Android and a web screen reader: one announcement per arrow move, connect and delete, none for a refused move.

The report ends with the Preview block for `components/flow-editor`.

## 11. Acceptance criteria

- [ ] No new export; `FlowNode`, `FlowEdge` and `FlowEditorProps` gain exactly the fields of section 4, each with JSDoc; existing graphs render and are named exactly as before.
- [ ] A card's run state resolves `error`, `running`, `pending`; only `running` sets busy; the inks are `destructiveText`, the running treatment and `subtle-foreground`.
- [ ] An edge resolves `running` before `pending`; a pending edge is dashed 4 4 in the faded ink; `rework` combines as section 4 states.
- [ ] `entry` and `exit` remove a port and are refused by the port drop, the Connect button and the From and To lists.
- [ ] A running dot travels on one shared native or CSS loop, is hidden from assistive technology, skips a dragged edge, and stands still under Reduce Motion at the midpoint or, under a label, a quarter along.
- [ ] The new kit-internal modules `src/organisms/flow-editor/flow-editor.motion.ts`, `flow-editor.running.tsx` and `flow-editor.accessibility.ts`, and the new helpers in `flow-editor.logic.ts`, are imported by path only: the three entries re-export nothing new, and none is in `src/style/index.ts`, `src/style/public.ts` or the package root.
- [ ] `FLOW_EDGE_RUNNING` in `flow-editor.motion.ts` is the only place the period lives; that file is a tuning source with its card and harness and shipped-surface rows.
- [ ] `showZoom` shows only zoom out, zoom in and Fit on a read-only canvas, in the platform Button.
- [ ] Arrow keys on the canvas pan; Escape clears the selection; the hint and the keyboard table say so.
- [ ] Each reported edit is announced once when the graph shows it, by the live pair on the web and Android and by `announceForAccessibility` on iOS only; `flow-editor.accessibility.ts` is in `PLATFORM_MECHANISMS`.
- [ ] No material node is added in solid or glass; the materials text names the dot and the dash as ink.
- [ ] `FlowNode.status` and `FlowEdge.status` are in the axes registry and `test/fixtures/axes.json` is refreshed.
- [ ] The repository spec, its keyboard rows, the interactions row, the audit specifics and the docs page are updated; `bun run v4:specs:check` and `bun run docs:gen:check` pass.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **Dependency correction.** DECISIONS section 2 lists phase 39 with no dependency. A running card uses phase 01's `RunningText`, so this phase depends on 01, which lands first. Recommended: keep the dependency; a second pulse for cards would break "every running line uses that one treatment" (DECISIONS section 7).
2. **No free node content.** shadcn.io's node has header, action, content and footer slots and two sizes, measured live. Recommended: do not build it. A card here is a fixed shape (DECISIONS 3.2), and variable cards would need per-card measurement and a size in every geometry function (`src/organisms/flow-editor/flow-editor.logic.ts:91-94`, `:184-190`, `:197-218`, `:242-250`), an L change, for content that would scale with the zoom and break the 10 px floor at 0.25. The fields proposed here (detail, run state) cover what the shadcn demos put in a card for an agent run; revisit when an app needs more.
3. **No floating node toolbar, node action or panel.** Recommended: not built. Actions on the selection belong beside the editor, driven by the controlled `selected` (`src/organisms/flow-editor/flow-editor.md:39`); a panel over the viewport covers cards on a phone. If a later need is real, the kit form is `actions?: readonly FlowEditorAction[]` on the toolbar (DECISIONS 3.12), not a floating part.
4. **Positions stay controlled and report on release.** Recommended: keep. Uncontrolled positions would make the editor own the graph, and per-step reports would make every app re-render the graph on every frame of a drag; the editor already draws the live drag itself (`src/organisms/flow-editor/flow-editor.shared.tsx:150-151`).
5. **No `panOnScroll`, and the wheel always zooms.** Recommended: not now. It needs a horizontal delta in `WheelGesture` (`src/style/use-wheel.ts:22-31`), a hook GeoMap shares. The sharper problem is section 9: on the web a board in a scrolling page or thread takes the wheel (`src/organisms/flow-editor/flow-editor.shared.tsx:180-188`) and on a phone one finger (`src/organisms/flow-editor/flow-editor.shared.tsx:218`). The right later fix is a mode where only a pinch or Ctrl with the wheel zooms and one finger scrolls the page; it is an owner decision because it changes today's default.
6. **The keyboard path to a connection stays the toolbar.** shadcn.io makes ports buttons. Recommended: keep From and To; tabbing to two ports per card doubles the stops, and the toolbar already covers Disconnect, which ports cannot.
7. **No right-to-left mirroring.** Coordinates are the app's content and ports are drawn left in, right out (`src/organisms/flow-editor/flow-editor.logic.ts:90-94`). Mirroring would flip every graph an app stored. Recommended: not built; an app that wants a right-to-left flow lays it out so. Revisit with a `mirrored` boolean if a right-to-left consumer appears.
8. **Always on with no off switch.** Fitting until the user moves the view, wheel zoom on the web, and focus selecting a card. Recorded as DECISIONS 3.4 asks; no change proposed.
9. **A read-only board still selects.** shadcn.io's locked board selects nothing. Recommended: keep; selection on a read-only board drives a detail panel (`src/organisms/flow-editor/flow-editor.md:39`) and the `c-flow-editor` card depends on it (`docs/src/sections/data.tsx:762`).
10. **No Shift step.** shadcn.io moves 10 units, 50 with Shift. Here a step is the 24 grid. Recommended: no Shift step; a 120-unit jump is coarse on a 24 grid, and Fit and zoom cover long trips. A one-line addition to `flowKeyMove` if users ask.
11. **The dot rests a quarter along under a label.** shadcn.io rests it at the midpoint, where this kit draws the label capsule. Recommended: a quarter along for a labelled edge only, so the state stays visible. The alternative, drawing the dot over the label, hides the label's text.
12. **The hidden live region is unproven.** The kit has no visually hidden helper. The plan is a 1 by 1 clipped box with transparent text; that it is read by TalkBack and web screen readers, and that remounting it with a key repeats identical words, are not verified. If either fails, the fallback is a visible status line under the canvas in the caption type, which costs a row of height. Check on devices in the harness before the docs row.
13. **No `application` role.** shadcn.io marks the board an application region. React Native has no such role on iOS and Android, and on the web it would switch screen readers out of browse mode for the whole board. Recommended: keep the focusable named canvas with its hint.
14. **Edge `error` is not added.** A failed hand-off is shown on the card that failed. Recommended: leave it out until an app needs an edge-level failure.
15. **The period is a starting value.** 1400 ms is the hand-off's `indet` loop, not a measured dot speed; the harness decides it, and a long edge's dot moves faster than a short one's at a fixed period. If long edges read as frantic, a later change can scale the period with the curve's length per edge, giving each edge its own channel.
16. **English words.** The new announcement and edge words are composed in English, as the existing names and actions are (`src/organisms/flow-editor/flow-editor.shared.tsx:288-294`, `:521-522`). Recommended: accept; `<part>Label` props for FlowEditor's words (DECISIONS section 3, item 5) are a separate change, not in this plan.
17. **`showZoom` shares shadcn.io's name with the opposite default.** There it hides built-in buttons; here it shows them on a read-only board, after `showJump` (phase 03). Recommended: keep the kit grammar; the docs say what it does.
18. **Not checked.** Whether `e2e/visual/pixel-digests.json:444-453` changes (the page's first stage is unchanged, so it should not); whether the variant route for a repository page is `components/flow-editor/<variantSlug>` as it is for hand-off pages, so the shipped-surface evidence row may cite the page itself; whether `AxisSubject` accepts a data item, not props, as its `resolve` argument (`valueFormOf` resolves a description item, `tools/axes/registry.ts:485-490`, which suggests it does); and the size of the change against the ceiling, which is measured in step 18.
