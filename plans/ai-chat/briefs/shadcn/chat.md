# shadcn.io facts: Chat

Behaviour reference only. Source page: https://www.shadcn.io/ui/chat (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

Chat is the thread of an AI conversation: the person's messages sit in bubbles on the end side, the agent's steps and reply are laid straight on the page, and an input field sits at the bottom. Each question settles near the top when sent and the reply streams into the space below it. It is a recipe: you copy the demo and own the thread. For a transcript without a field use Message Scroller; for a rich composer use Prompt Input.

## Parts and props

### (no parts of its own)

Chat has no props or exports. The thread is a Message Scroller, each turn a Message, the person's words a Bubble, the field an Input Group, the agent's steps a Trace, and code in replies a Code Block.

## States

- busy: true while chat status is submitted or streaming; send and Reset are disabled, Enter does nothing, MessageScrollerContent gets aria-busy; the text field stays editable
- idle: send enabled
- empty: demo shows an Empty state ('What should we build?' with a hint to press send)
- jump button active (content below) / inert and out of tab order (nothing below)
- Trace step: Thinking (open while reasoning streams) folds to Thought when done
- Trace command step: Running until output arrives, then Ran with output in a small Code Block
- Code Block copy button off until the closing fence of the code arrives
- AI SDK status values: submitted, streaming, (ready/error implied)

## Behaviour rules

- Each person turn is a scroll anchor: when a MessageScrollerItem with scrollAnchor is added, the scroller brings it to the top of the thread, 64 px down so the end of the previous turn still shows, and pads the bottom so there is room for the reply. Owner: Message Scroller (component), anchor flag set by the app.
- autoScroll on the provider (off by default; the Usage snippet turns it on, the demo leaves it off): once the reply outgrows the space under the question the thread follows each new line; it stops as soon as the reader scrolls by wheel, finger or keyboard and resumes when they return to the bottom or press the jump button. Without it a long reply runs below the fold and the jump button appears.
- To pin the thread to the bottom like a messaging app: omit scrollAnchor and set autoScroll. To change how much of the previous turn shows: scrollPreviousItemPeek on the provider.
- defaultScrollPosition default is end so a thread mounted with history opens at the bottom; last-anchor opens with the last question in view; start opens at top. Viewport is invisible until the first scroll has run.
- Enter in the field sends; Shift+Enter inserts a newline; the handler calls preventDefault then requestSubmit on the form so Enter and the send button share one path. Enter is ignored during IME composition (native isComposing true or keyCode 229). Owner: app (demo textarea key handler).
- Person's turn fades and rises into place when sent, unless reduced motion is requested. Owner: demo/app.
- Demo field is prefilled with the next scripted message so pressing send plays the conversation; any typed text still gets the next scripted reply, then a fallback line after three turns. Demo only.
- While a reply streams, send and Reset are disabled and the content is aria-busy. App derives busy from status. A stop button can be shown while busy and call stop from useChat.
- Agent turn has no bubble: Trace of steps first, then markdown reply; fenced code goes to a Code Block.
- The plus button's dropdown menu in the demo is layout-only, its items do nothing.
- MessageScroller fills its parent, so the parent must have a height.
- Reset button in the demo restarts the scripted thread (inferred from 'New Thread' header and 'Reset' mentions).

## Keyboard and accessibility

- Transcript viewport is a focusable region named Messages (Tab reaches it).
- Content column has role log: a polite live region reporting added turns (aria-relevant additions).
- Jump-to-end button is inert and leaves the tab order while nothing is below.
- App must supply: a label on the field, an accessible name on every icon-only button, and aria-busy on MessageScrollerContent while streaming.
- Keys with transcript focused: Arrow Up/Down scroll, Page Up/Down scroll by about a screen, Home/End to top/bottom. Tab order: Reset, transcript, step or copy buttons inside, jump button while shown, then field and its buttons.
- Reduced motion: person's turn entrance animation is skipped.

## Composed from

- Message Scroller
- Message
- Bubble
- Input Group
- Trace (demo)
- Code Block (demo)
- Dropdown Menu (demo)
- Empty (demo)
- Tooltip (demo)

## Dependencies

- Base UI (component family) - needed by the installed parts
- @ai-sdk/react useChat - only in the AI SDK example
- Browser: requestSubmit on form, onKeyDown, isComposing/keyCode 229 - demo input handling
- Markdown renderer (TanStack Markdown in the Markdown guide) - optional; demo uses a tiny hand-written parser for paragraphs, lists, bold, inline code, fenced code

## Browser-only mechanisms

- DOM scroll container and scroll keys
- requestSubmit on a form and textarea onKeyDown Enter handling
- isComposing/keyCode 229 IME composition check
- wheel/touch/keyboard scroll detection to release autoscroll
- aria-busy and log live region
- hydration/SSR flash handling (data-pending-scroll)
- CSS-based fade-and-rise animation and prefers-reduced-motion
- Dropdown menu popover (portal) and Tooltip hover

## Data shapes

- type Turn = { id: string; role: 'assistant' | 'user'; text: string }
- AI SDK UI message: { id, role, parts[] } with parts of type reasoning, tool call, text
- useChat returns { messages, status, sendMessage({ text }), stop, regenerate }; status in submitted | streaming | ready | error

## Examples on the page

- [object Object]

## AI Elements equivalent

AI SDK Elements Conversation (components/ai-elements/conversation.tsx). Differences: Conversation wraps StickToBottom (pinned to bottom); Chat anchors each user message and follows with autoScroll. Migration prompt maps Conversation to MessageScrollerProvider autoScroll + MessageScroller, ConversationContent to Viewport + Content, ConversationScrollButton to MessageScrollerButton; ConversationEmptyState, ConversationDownload, messagesToMarkdown kept; use-stick-to-bottom dependency removed.

## Notes

Page ships no file; install adds Message Scroller, Message, Bubble, Input Group. Layout: person turn = Message align end > MessageContent > Bubble align end variant muted. Agent turn = Message > MessageContent with raw markdown. Follow-up anchoring offset is 64 px. No explicit animation timings stated on this page.

## Unverified

- Whether Reset button exact behaviour is a full thread reset (inferred from demo text)
- Exact Trace/Input Group APIs (not on this page)
