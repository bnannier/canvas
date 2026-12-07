import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { layoutEntrances } from "./entrance-layout.ts";
import { AccessibilityInfo } from "react-native";
import { FlowEditor, type FlowEdge, type FlowNode } from "../src/organisms/flow-editor/flow-editor.tsx";
import { flowAnnouncement, flowNodeStatus, flowEdgeStatus, flowEdgePointAt, flowEdgeTrack, flowPanKey, fitFlowCamera, flowArrowHead, flowBounds, flowCanConnect, flowEdgeGeometry, flowFreeSpot, flowKeyMove, flowNodeAt, snapFlowPoint, FLOW_NODE_HEIGHT, FLOW_NODE_WIDTH } from "../src/organisms/flow-editor/flow-editor.logic.ts";
import { ThemeProvider } from "../src/style/theme.tsx";

const nodes: FlowNode[] = [
  { id: "product", label: "Product", description: "Requirements", x: 0, y: 0 },
  { id: "design", label: "Design", x: 240, y: 0 },
];
const edges: FlowEdge[] = [{ id: "pd", from: "product", to: "design", label: "Ready" }];
afterEach(cleanup);

it("serializes diagonal arrowheads at fixed precision across server and browser math", () => {
  const back = flowEdgeGeometry({ id: "build", label: "Build", x: 432, y: 0 }, { id: "design", label: "Design", x: 216, y: 0 });
  const path = flowArrowHead(back.tip, back.angle);
  expect(path).toBe("M 216 32 L 211.403 40.951 L 206.081 33.693 Z");
  expect(flowArrowHead(back.tip, back.angle + Number.EPSILON)).toBe(path);
});

it("flow editor reports moves, connections, additions and deletions without owning the graph", () => {
  const move = mock(() => {});
  const connect = mock(() => {});
  const add = mock(() => {});
  const remove = mock(() => {});
  const view = render(<ThemeProvider><FlowEditor label="Workflow" nodes={nodes} edges={[]} testID="flow"
    palette={[{ id: "review", label: "Review" }]}
    onMoveNode={move} onConnect={connect} onAddNode={add} onDelete={remove} /></ThemeProvider>);
  const card = view.getByTestId("flow-node-product");
  expect(card.getAttribute("aria-label")).toBe("Product, Requirements. Incoming: none. Outgoing: none.");
  fireEvent.keyDown(card, { key: "ArrowRight" });
  expect(move).toHaveBeenCalledWith("product", { x: 24, y: 0 });
  fireEvent.keyDown(card, { key: "Delete" });
  expect(remove).toHaveBeenCalledWith({ kind: "node", id: "product" });
  fireEvent.click(view.getByRole("button", { name: "Add Review" }));
  expect(add).toHaveBeenCalledTimes(1);
  expect((add.mock.calls[0] as unknown[])[0]).toBe("review");
  // Nothing moved: the graph is the application's.
  expect(view.getByTestId("flow-node-product")).toBeTruthy();
  expect(connect).not.toHaveBeenCalled();
});

it("flow editor read only drops the toolbar and the ports", () => {
  const view = render(<ThemeProvider><FlowEditor readOnly label="Workflow" nodes={nodes} edges={edges} testID="flow" /></ThemeProvider>);
  expect(view.queryByTestId("flow-toolbar")).toBeNull();
  expect(view.queryByTestId("flow-node-product-port")).toBeNull();
  expect(view.getByLabelText("Workflow")).toBeTruthy();
  // The decorative SVG sits under a RN host that translates accessibility hiding
  // for the browser, while the node labels still expose the graph's relationships.
  expect(view.getByTestId("flow-drawing").getAttribute("aria-hidden")).toBe("true");
  expect(view.getByTestId("flow-node-product").getAttribute("aria-label")).toContain("Outgoing: Product to Design, label: Ready");
});

it("flow editor geometry snaps, hit tests, fits and routes edges", () => {
  expect(snapFlowPoint({ x: 13, y: 37 })).toEqual({ x: 24, y: 48 });
  expect(flowNodeAt(nodes, { x: 250, y: 10 })?.id).toBe("design");
  expect(flowNodeAt(nodes, { x: 200, y: 10 })).toBeNull();
  expect(flowKeyMove(nodes[0], "ArrowUp")).toEqual({ x: 0, y: -24 });
  expect(flowKeyMove(nodes[0], "a")).toBeNull();
  expect(flowCanConnect(nodes, edges, "product", "design")).toBe(false);
  expect(flowCanConnect(nodes, edges, "design", "product")).toBe(true);
  expect(flowCanConnect(nodes, edges, "design", "missing")).toBe(false);
  const spot = flowFreeSpot(nodes, { x: FLOW_NODE_WIDTH / 2, y: FLOW_NODE_HEIGHT / 2 });
  expect(nodes.some((n) => Math.abs(n.x - spot.x) < FLOW_NODE_WIDTH && Math.abs(n.y - spot.y) < FLOW_NODE_HEIGHT)).toBe(false);
  // A small graph keeps its true size and is centred.
  const cam = fitFlowCamera(nodes, [], 1000, 600);
  expect(cam.k).toBe(1);
  expect(cam.tx + (240 + FLOW_NODE_WIDTH) / 2).toBeCloseTo(500);
  // The bounds take in a backward edge's loop below the cards: the cubic's lowest point (t =
  // 0.5) lies a quarter of the way from its ends at the port height to its control points 1.6
  // card heights down, which clears the cards.
  const loop = flowBounds(nodes, [{ id: "dp", from: "design", to: "product" }])!.height;
  expect(loop).toBeCloseTo(0.25 * (FLOW_NODE_HEIGHT / 2) + 0.75 * FLOW_NODE_HEIGHT * 1.6, 5);
  expect(loop).toBeGreaterThan(FLOW_NODE_HEIGHT);
  expect(flowBounds(nodes)!.height).toBe(FLOW_NODE_HEIGHT);
  // A backward edge loops below both cards.
  const back = flowEdgeGeometry(nodes[1], nodes[0]);
  expect(back.d).toContain(`${FLOW_NODE_HEIGHT * 1.6}`);
  expect(back.tip).toEqual({ x: 0, y: FLOW_NODE_HEIGHT / 2 });
});

for (const key of ["Delete", "Backspace"]) {
  it(`flow editor handles ${key} once at the focused node, independently of controlled selection`, () => {
    const remove = mock(() => {});
    const view = render(<ThemeProvider><FlowEditor label="Workflow" nodes={nodes} edges={[]}
      selected={{ kind: "node", id: "design" }} onSelectionChange={() => {}} onDelete={remove} testID="flow" /></ThemeProvider>);
    const card = view.getByTestId("flow-node-product");
    fireEvent.focus(card);
    fireEvent.keyDown(card, { key });
    expect(remove.mock.calls).toEqual([[{ kind: "node", id: "product" }]]);
    remove.mockClear();
    fireEvent.keyDown(view.getByTestId("flow-canvas"), { key });
    expect(remove.mock.calls).toEqual([[{ kind: "node", id: "design" }]]);
  });
}

it("flow editor background selection uses the current callback after a rerender", () => {
  const first = mock(() => {});
  const latest = mock(() => {});
  const ui = (onSelectionChange: typeof first) => <ThemeProvider><FlowEditor label="Workflow" nodes={nodes} edges={[]}
    selected={{ kind: "node", id: "product" }} onSelectionChange={onSelectionChange} testID="flow" /></ThemeProvider>;
  const view = render(ui(first));
  view.rerender(ui(latest));
  const canvas = view.getByTestId("flow-canvas");
  fireEvent.mouseDown(canvas, { clientX: 600, clientY: 400, button: 0 });
  fireEvent.mouseUp(canvas, { clientX: 600, clientY: 400, button: 0 });
  expect(first).not.toHaveBeenCalled();
  expect(latest.mock.calls).toEqual([[null]]);
});

it("a card can name who acts on it and say why it needs attention, in its accessible name too", () => {
  const view = render(<ThemeProvider><FlowEditor label="Workflow" testID="flow" edges={[]} nodes={[
    { id: "design", label: "Design", description: "Design review", agent: "Product Designer · 2 skills", x: 0, y: 0 },
    { id: "verify", label: "Quality", agent: "No agent", attention: "no agent can run this step", x: 240, y: 0 },
    { id: "plain", label: "Plain", x: 480, y: 0 },
  ]} /></ThemeProvider>);
  expect(view.getByTestId("flow-node-design").getAttribute("aria-label")).toBe("Design, Design review, Product Designer · 2 skills. Incoming: none. Outgoing: none.");
  expect(view.getByText("Product Designer · 2 skills")).toBeTruthy();
  expect(view.queryByTestId("flow-node-design-attention")).toBeNull();
  expect(view.getByTestId("flow-node-verify").getAttribute("aria-label")).toBe("Quality, No agent, needs attention: no agent can run this step. Incoming: none. Outgoing: none.");
  expect(view.getByTestId("flow-node-verify-attention")).toBeTruthy();
  expect(view.getByTestId("flow-node-plain").getAttribute("aria-label")).toBe("Plain. Incoming: none. Outgoing: none.");
});

it("flow editor pans with the arrow keys and clears the selection on Escape", () => {
  const select = mock(() => {});
  const view = render(<ThemeProvider><FlowEditor label="Workflow" nodes={nodes} edges={edges}
    defaultSelected={{ kind: "node", id: "product" }} onSelectionChange={select} testID="flow" /></ThemeProvider>);
  const canvas = view.getByTestId("flow-canvas"), card = view.getByTestId("flow-node-product");
  fireEvent.keyDown(canvas, { key: "ArrowRight" });
  expect(card.style.transform).toContain("translateX(-24px)");
  fireEvent.keyDown(card, { key: "Escape" });
  fireEvent.keyDown(canvas, { key: "Escape" });
  expect(select.mock.calls).toEqual([[null]]);
  expect(["ArrowLeft", "ArrowUp", "ArrowDown", "Tab"].map(flowPanKey)).toEqual([{ dx: 1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }, null]);
});

it("exposes card details, running state and allowed ports", () => {
  const graph = [{ ...nodes[0], entry: true, running: true, detail: 0 }, { ...nodes[1], exit: true, pending: true }];
  const view = render(<ThemeProvider><FlowEditor label="Workflow" nodes={graph} edges={[]} testID="flow" /></ThemeProvider>);
  expect(view.queryByTestId("flow-node-product-input")).toBeNull();
  expect(view.queryByTestId("flow-node-design-port")).toBeNull();
  expect(view.getByTestId("flow-node-product").getAttribute("aria-busy")).toBe("true");
  expect(view.getByTestId("flow-node-design").hasAttribute("aria-busy")).toBe(false);
  expect(view.getByTestId("flow-node-product").getAttribute("aria-label")).toStartWith("Product, 0, Requirements.");
  fireEvent.click(view.getByLabelText(/Connect to/));
  layoutEntrances(view.container, { width: 160, height: 80 });
  expect(view.queryByRole("option", { name: "Product" })).toBeNull();
  expect(view.getByRole("option", { name: "Design" })).toBeTruthy();
  expect(flowCanConnect(graph, [], "design", "product")).toBe(false);
  expect(flowCanConnect(graph, [], "product", "design")).toBe(true);
  expect(flowNodeStatus({ running: true, pending: true, error: true })).toBe("error");
  expect(flowEdgeStatus({ running: true, pending: true })).toBe("running");
});

it("read only shows zoom and fit only when asked", () => {
  const view = render(<ThemeProvider><FlowEditor readOnly showZoom label="Workflow" nodes={nodes} edges={edges} testID="flow" /></ThemeProvider>);
  expect(Array.from(view.getByTestId("flow-toolbar").querySelectorAll('[role="button"],button')).map(el => el.getAttribute("aria-label") || el.textContent)).toEqual(["Zoom out", "Zoom in", "Fit"]);
});

it("flow editor announces an edit once the graph shows it", () => {
  const tree = (x: number) => <ThemeProvider><FlowEditor label="Workflow" testID="flow"
    nodes={[{ ...nodes[0], x }]} edges={[]} onMoveNode={() => {}} /></ThemeProvider>;
  const view = render(tree(0));
  const move = () => fireEvent.keyDown(view.getByTestId("flow-node-product"), { key: "ArrowRight" });
  const region = view.getByTestId("flow-announcement");
  move();
  view.rerender(tree(0));
  expect(region.textContent).toBe("");
  move();
  view.rerender(tree(24));
  expect(region.textContent).toBe("Product moved right");
  const first = region.firstChild;
  move();
  view.rerender(tree(48));
  expect(region.textContent).toBe("Product moved right");
  expect(region.firstChild).not.toBe(first);
});

it("announces only completed additions, connections, moves and removals", () => {
  const graph = { nodes, edges }, disconnected = { nodes, edges: [] }, one = { nodes: nodes.slice(0, 1), edges: [] };
  expect(flowAnnouncement({ kind: "add" }, one, graph)).toBe("Added Design");
  expect(flowAnnouncement({ kind: "connect", from: "product", to: "design" }, disconnected, graph)).toBe("Connected Product to Design");
  expect(flowAnnouncement({ kind: "delete", selection: { kind: "edge", id: "pd" } }, graph, disconnected)).toBe("Removed the connection from Product to Design");
  expect(flowAnnouncement({ kind: "delete", selection: { kind: "node", id: "design" } }, graph, one)).toBe("Removed Design");
  expect(flowAnnouncement({ kind: "move", id: "product" }, graph, { nodes: [{ ...nodes[0], x: 1 }], edges: [] })).toBe("Product moved");
  expect(flowAnnouncement({ kind: "move", id: "product" }, graph, graph)).toBeNull();
});

it("samples the drawn cubic and rests the running edge dot under Reduce Motion", async () => {
  const [from, to] = nodes, track = flowEdgeTrack(from, to);
  expect(track.xs.length).toBe(17);
  expect(track.xs[0]).toBe(from.x + FLOW_NODE_WIDTH);
  expect(track.xs[16]).toBe(to.x);
  expect(flowEdgePointAt(from, to, 0.5)).toEqual(flowEdgeGeometry(from, to).label);
  const setting = spyOn(AccessibilityInfo, "isReduceMotionEnabled");
  try {
    for (const reduced of [false, true]) {
      setting.mockResolvedValue(reduced);
      const view = render(<ThemeProvider glass><FlowEditor readOnly label="Workflow" nodes={nodes}
        edges={[{ ...edges[0], running: true }]} testID="flow" /></ThemeProvider>);
      await waitFor(() => expect(view.getByTestId("flow-run-pd").className.includes("animationKeyframes")).toBe(!reduced));
      expect(view.queryAllByTestId("glass-material")).toHaveLength(0);
      if (reduced) expect(view.getByTestId("flow-run-pd").style.transform).toContain(`translateX(${track.xs[4]}px)`);
      view.unmount();
    }
  } finally { setting.mockRestore(); }
});
