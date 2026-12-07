# shadcn.io facts: Canvas

Behaviour reference only. Source page: https://www.shadcn.io/ui/canvas (read 2026-12-05; fetched: true). Kind on shadcn.io: **component**.
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A dotted, pannable and zoomable board holding draggable node cards joined by curved edges, for laying out agent workflows that branch and join. Node and edge lists live in app state and are rendered as children; no flow library. When steps are linear, the page suggests Plan or Trace instead.

## Parts and props

### Canvas

Root board: application region named Canvas; handles pan, zoom, selection, fit view, connection state. Fills its parent; 16rem minimum height.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` |  | Selected node id ("" for none), controlled. |
| `defaultValue` | `string` | "" | Node selected initially. |
| `onValueChange` | `(value: string) => void` |  | Called with selected id or "" when cleared. |
| `fitView` | `boolean` | true | Scale and center to show every node once measured; never zooms in past 100%. |
| `fitViewPadding` | `number` | 0.1 | Room around nodes as share of view. |
| `maxZoom` | `number` | 2 | Max zoom. |
| `minZoom` | `number` | 0.25 | Min zoom. |
| `onConnect` | `(connection: { source: string; target: string }) => void` |  | Called when output connected to another node's input by drag or keyboard; app adds the edge. |
| `panOnScroll` | `boolean` | false | Wheel pans; pinch or Ctrl/Cmd+wheel zooms. Otherwise wheel zooms around pointer. |
| `className` | `string` |  | Merged classes. |

### CanvasNode

A positioned, draggable, focusable card (rendered as button-like group) with input handle on inline start and output handle on inline end.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `id` | `string` |  | Unique id within canvas; edges reference it. |
| `x` | `number` | 0 | Starting x from inline start, canvas units; copied on first render and later changes ignored. |
| `y` | `number` | 0 | Starting y from top. |
| `position` | `{ x: number; y: number }` |  | Controlled position; update it in onPositionChange. |
| `onPositionChange` | `(position: {x,y}) => void` |  | Called on every drag step and arrow key move. |
| `draggable` | `boolean` | true | Whether node can be dragged and arrow-moved. |
| `handles` | `{ source: boolean; target: boolean }` | both true | target = input (inline start), source = output (inline end). |
| `size` | `"default" \| "sm"` | "sm" | Card size. |
| `className` | `string` |  | Merged classes (e.g. width). |

### CanvasNodeHeader

Card header slot of a node.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `string` |  | Card title. |
| `description` | `string` |  | Card description. |
| `className` | `string` |  | Merged classes. |

### CanvasNodeTitle

Node title; also the node's accessible name (falls back to id).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### CanvasNodeDescription

Node subtitle text.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### CanvasNodeAction

Action slot in header (e.g. settings button).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Forwarded. |

### CanvasNodeContent

Body of the node.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### CanvasNodeFooter

Footer of the node (e.g. timing).

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### CanvasEdge

SVG curved edge from source output to target input; draws nothing if a node is missing; hidden from assistive tech.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `source` | `string` |  | Source node id. |
| `target` | `string` |  | Target node id. |
| `type` | `CanvasEdgeType (default \| animated \| temporary)` | "default" | animated runs a dot source to target (stops with reduced motion; dot rests at edge midpoint); temporary is dashed for a not-yet-made link. |
| `className` | `string` |  | Merged classes. |

### CanvasConnection

The in-progress connection line shown while dragging from an output handle.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `className` | `string` |  | Merged classes. |

### CanvasPanel

Overlay that stays fixed while view pans and zooms; pressing it never starts a pan; wheel over it scrolls the panel/page rather than zooming.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `position` | `CanvasPanelPosition (four corners or top/bottom center, logical start/end)` | "top-start" | Placement over the canvas. |
| `className` | `string` |  | Merged classes. |

### CanvasControls

Zoom in, zoom out, fit view and lock buttons; accepts custom children.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | "vertical" | Button direction. |
| `position` | `CanvasPanelPosition` | "bottom-start" | Placement. |
| `showFitView` | `boolean` | true | Show fit view button. |
| `showInteractive` | `boolean` | true | Show lock button: stops nodes being moved, selected or connected; view still pans/zooms. |
| `showZoom` | `boolean` | true | Show zoom in/out buttons. |
| `className` | `string` |  | Merged classes. |

### CanvasToolbar

Floating toolbar inside a node, shown while its node is selected; keeps its size at any zoom.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `isVisible` | `boolean` |  | Shows it regardless of selection (false hides it). |
| `position` | `"bottom" \| "top"` | "bottom" | Side of node. |
| `className` | `string` |  | Merged classes. |

## States

- Node selected (ring drawn, toolbar shown) vs unselected; selection single, id string or ""
- Node focused
- Node hidden until all nodes are measured
- Connection pending: started from an output; inputs light up and join tab order; cancelled by Escape, lock or pressing the output again
- Locked (interactive off): nodes cannot move, select or connect; pan/zoom still work; lock button aria-pressed
- Edge types: default, animated, temporary
- Toolbar data-state open/closed
- Controls orientation horizontal/vertical
- Reduced motion: animated edge dot rests at midpoint
- RTL: layout mirrors, x counts from inline start
- Handles per node: output-only, input-only, both
- Controlled vs uncontrolled position and selection

## Behaviour rules

- Dragging the board pans (component).
- Wheel or trackpad pinch zooms around the pointer between minZoom 0.25 and maxZoom 2; panOnScroll flips this (wheel pans; Ctrl/Cmd or pinch zooms). No touch pinch zoom.
- fitView runs once when the first nodes are measured; nodes added later may land outside view until Fit view or key 0.
- Node x/y are copied on first render and later changes ignored; to move nodes from app code pass position and update it in onPositionChange (app owns controlled position).
- onPositionChange fires on each drag step and arrow key with {x, y}.
- Drag from output handle and drop anywhere on another node connects; or press output handle then another node's input handle. onConnect receives {source, target}; app must add the edge to its list and may dedupe.
- Selection: click or Enter/Space selects a node, again clears it; click on board or Escape clears; locked canvas selects nothing. Canvas owns selection unless value is passed.
- Keyboard: arrow keys move a focused node 10 units (Shift 50); on the canvas they pan; + and - zoom around view center, 0 fits all, Escape clears selection and cancels pending connection.
- Measures each node with ResizeObserver so edges follow size changes; view moved via CSS variables --canvas-x, --canvas-y, --canvas-zoom.
- Live region announces each move, each new connection, and a cancelled pending connection.
- Add node/edge: keep lists in app state, render one child per entry; an edge whose node is missing draws nothing.
- Panels stay fixed while view moves; toolbar follows selected node and Duplicate/Delete are app handlers.
- Controls lock button toggles interactivity and cancels a waiting connection.

## Keyboard and accessibility

- Canvas is an application region named Canvas; hidden line lists shortcuts
- Each node is a focusable group named by CanvasNodeTitle or id
- Handles are buttons; keyboard connect via Enter/Space on output then input; input handles join tab order only while a connection is pending
- Polite live region for moves, connections and cancellations
- Zoom, fit view and lock buttons are labeled; lock uses aria-pressed
- Edges hidden from assistive technology; page advises describing flow in text
- Tab order follows render order: canvas, nodes, inner buttons, output handle, controls, panels
- Keys: Tab, arrows, Shift+arrow, Enter, Space, +, -, 0, Escape
- Reduced motion stops animated edge dot
- RTL supported via dir

## Composed from

- Card (each node)
- Button (controls, toolbar actions)
- Badge (in demo nodes)
- Plan / Trace (alternatives, not composed)

## Dependencies

- ResizeObserver (component)
- Pointer events (component)
- SVG for edges (component)
- CSS variables for view transform (component)
- No React Flow / @xyflow/react; AI SDK Elements version uses React Flow
- Base UI (component)

## Browser-only mechanisms

- Pointer-event drag/pan and wheel zoom, trackpad pinch
- ResizeObserver node measurement
- CSS-variable transform of the whole view
- SVG paths and an SVG animated dot along path
- CSS dotted/grid background (--canvas-dot, --canvas-grid)
- Focus order / tab stops and keyboard shortcuts
- Logical (inline-start) RTL positioning via dir
- Hidden-from-AT DOM attributes and live region
- Fixed overlay panels over the board with wheel passthrough

## Data shapes

- Node: { id: string, x: number, y: number } plus children content
- Position: { x: number; y: number }
- Edge: { source: string; target: string; type?: 'default'|'animated'|'temporary' }
- Connection params: { source: string; target: string }
- Handles: { source: boolean; target: boolean }
- Selected id: string (empty = none)

## Examples on the page

- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements canvas (React Flow based): Canvas with nodes/edges/nodeTypes/edgeTypes, Node*, Edge.Animated/Temporary, Connection, Controls, Panel, Toolbar. Here: CanvasNode/CanvasEdge children, parts prefixed Canvas, positions top-start etc., fitViewPadding replaces fitViewOptions.padding. Not carried over: edge selection/deletion, edge labels, arrowheads, box selection, multi-select, grid snapping, minimap, top/bottom or multiple handles, touch pinch zoom. Defaults differ: drag pans (not box select), wheel zooms (not pans).

## Notes

Must be given a height or it falls to 16rem minimum; nodes are positioned, not stacked, so add no height. Node default size is sm. Demo node width set by class (w-56). Move step 10 units, 50 with Shift. Fit view never zooms above 100%. Toolbar and CanvasEdge are listed in anatomy with handle and panel.

## Unverified

- Exact CanvasPanelPosition value list beyond four corners and top/bottom center (page says position takes four corners or middle of top/bottom edge)
- Toolbar data-state doc text mentions 'shown' prop but the prop is isVisible
- Animation duration of edge dot not stated
- Install command not visible (requires sign-in)
