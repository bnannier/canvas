// The deep verification screens the native journeys drive (tools/native/flows).
export const JOURNEYS = [
  { route: "/testing/diagnostics", title: "Diagnostics", description: "Candidate runtime identity" },
  { route: "/testing/catalog", title: "Component catalog", description: "Every documented component, rendered in turn" },
  { route: "/testing/control-refs", title: "Control refs", description: "Public refs, focus requests and change callbacks" },
  { route: "/testing/form-autocomplete", title: "Form and autocomplete", description: "Selection, submit, keyboard bands and sheets" },
  { route: "/testing/listbox", title: "Listbox", description: "Single and multiple selection" },
  { route: "/testing/tabs", title: "Tabs", description: "Selection and disabled tabs" },
  { route: "/testing/escape-layers", title: "Overlays", description: "Drawer menus, dialogs and sheets" },
  { route: "/testing/carousel", title: "Carousel", description: "Native paging and the page picker" },
  { route: "/testing/materials", title: "Materials", description: "Glass and solid lifecycle and capture" },
  { route: "/testing/touch-target", title: "Touch targets", description: "Minimum hit areas" },
  { route: "/testing/hover", title: "Hover", description: "Pointer hover states" },
  { route: "/testing/avatar", title: "Avatar", description: "Generated avatar colours" },
  { route: "/testing/flow-editor", title: "FlowEditor", description: "Drag, connect, add, delete, pan and zoom" },
  { route: "/testing/generated-image", title: "GeneratedImage", description: "Placeholder, reveal and error faces" },
  { route: "/testing/chat-motion", title: "Chat motion", description: "Row entrance, typing dots and streaming caret" },
  { route: "/testing/message-scroller", title: "MessageScroller", description: "Anchor, follow, prepend and jump" },
  { route: "/testing/fade-scroller", title: "Attachment scrolling", description: "Snap points and edge fades across surfaces" },
  { route: "/testing/trace", title: "Trace", description: "Running titles, live disclosure and React commits" },
  { route: "/testing/persona", title: "Persona", description: "Five states, their transitions and still poses" },
  { route: "/testing/speech-input", title: "SpeechInput", description: "Listening rings, sizes and Reduce Motion" },
] as const;

export type JourneyRoute = (typeof JOURNEYS)[number]["route"];

/** A journey's title: the menu entry and the page heading both read it, so they always match. */
export function journeyTitle(route: JourneyRoute): string {
  return JOURNEYS.find((journey) => journey.route === route)!.title;
}
