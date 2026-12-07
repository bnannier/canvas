# shadcn.io facts: Prompt Input

Behaviour reference only. Source page: https://www.shadcn.io/ui/prompt-input (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

The chat composer at the bottom of an agent chat. It has a growing textarea, attached files shown as chips above the text, a plus button to attach files, model and effort menus, and a send button that becomes a stop button while a reply streams. Enter sends and Shift+Enter inserts a newline. It is a recipe you copy and own, not a packaged component.

## Parts and props

### (no parts of its own)

The page says Prompt Input has no props or exports of its own. It is a form wrapping Input Group parts: InputGroup, InputGroupTextarea, InputGroupAddon (align block-start for attachment chips, block-end for the action row), InputGroupButton, plus Attachment (size sm) chips and Dropdown Menu single-choice menus.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `InputGroupButton (send)` | `aria-label Send; pill; size icon-sm; variant default; type submit; disabled when text is empty` |  | Demo send button. Stays a submit button in the stop state. |
| `InputGroupButton (attach)` | `variant outline; pill; size icon-sm; plus icon` |  | Opens the hidden multiple-file input (aria-label Attach files). |
| `InputGroupTextarea` | `aria-label Message; className p-3; onChange/onKeyDown/value` |  | Controlled textarea. Floor min-h-16 with field-sizing-content growth; cap with a max height class, then it scrolls. |

## States

- Empty text with no files: send button disabled and skipped by Tab (in the first demo, which requires text).
- Idle/ready: send shows an up arrow, aria-label Send.
- Busy (AI SDK status submitted or streaming): same submit button shows a square and aria-label Stop; the submit handler stops the reply instead of sending; Enter does nothing.
- Has attachments: chips appear in a block-start addon above the textarea, each with a remove button.
- Paste-and-drop demo: files alone can be sent without text.
- IME composing: Enter ignored.

## Behaviour rules

- Enter without Shift in the textarea cancels the newline and calls requestSubmit on the form, so it passes the same empty-text check as the button. Owner: app's key handler (Input Group has no send-on-Enter).
- Shift+Enter inserts a newline (browser default).
- Enter is ignored while an input method is composing (nativeEvent.isComposing true or keyCode 229) and while a reply streams.
- Submit handler: preventDefault, if text non-empty (or files present in paste/drop demo) call onSend with trimmed text, then clear the text and attachment list. Owner: app.
- While busy, the submit handler calls stop() instead of sending. The button must remain type submit, because switching it to type button re-renders before the default action and the same click would then submit the draft.
- Same element retains focus when it flips from Send to Stop.
- Plus button clicks a hidden multiple-file input. Each picked file becomes an Attachment chip (size sm) in the block-start addon; the input's value is reset after reading so the same file can be re-picked.
- First demo keeps only file names; the paste-and-drop demo keeps File objects in state so chips show sizes and a line under the field totals them on send.
- Paste on the textarea: if the clipboard holds files, cancel the paste and add them to the same list; plain text still pastes normally.
- Drop on the form: dragover default is canceled to allow the drop; dropped files join the same list.
- Each chip has a remove button labeled Remove plus the file name.
- Model and effort menus sit in the block-end addon between plus and send; the model trigger has ms-auto to push the group to the end. Each is a single-choice Dropdown Menu; the model menu is grouped by provider. Selection lives in app state, read at send time.
- Demo simulates streaming for two seconds after each send.
- AI SDK: show stop while useChat status is submitted or streaming; sendMessage({files, text}) accepts a FileList (build via DataTransfer from kept File objects); a message with files and no text is allowed.
- Textarea growth: CSS field-sizing where supported; otherwise fixed minimum and scrolls, or JS resets height to auto then to scrollHeight.

## Keyboard and accessibility

- Textarea has aria-label Message (placeholder is not a label).
- Icon buttons are named: Attach files, Send or Stop, Remove <filename>. Model and effort triggers are named with setting and value, e.g. Model: GPT-5.
- File input has the hidden attribute so Tab and screen readers skip it.
- Tab order: remove buttons of attachments, textarea, plus button, both menu triggers, send button (skipped while disabled). Shift+Tab reverses.
- Menu keys are those of Dropdown Menu.

## Composed from

- Input Group
- Attachment
- Dropdown Menu
- Button (via InputGroupButton)

## Dependencies

- lucide-react icons (ArrowUpIcon, PlusIcon etc.), needed by demo
- Base UI Dropdown Menu through the shadcn.io Dropdown Menu, needed by the menus
- @ai-sdk/react useChat: example only
- Browser APIs: File, FileList, DataTransfer, hidden file input, form requestSubmit, clipboard paste event, drag and drop events, KeyboardEvent.isComposing/keyCode 229, CSS field-sizing: used by the demos

## Browser-only mechanisms

- form element with requestSubmit and native submit button semantics
- hidden <input type=file multiple>
- paste event with clipboardData files
- dragover/drop events on the form
- KeyboardEvent isComposing / keyCode 229 IME guard
- CSS field-sizing-content auto-growing textarea
- DataTransfer to build FileList
- Dropdown menu portals
- focus ring / Tab order

## Data shapes

- text: string state; canSend = text.trim().length > 0
- attachments: first demo = file names; paste/drop demo = File[] (name, size, type)
- model id and effort id strings (see Model Selector)
- AI SDK chat status: submitted | streaming (busy); sendMessage({ files: FileList, text })

## Examples on the page

- [object Object]
- [object Object]

## AI Elements equivalent

AI SDK Elements PromptInput (components/ai-elements/prompt-input.tsx). A migration prompt keeps every export: PromptInput, PromptInputTextarea (InputGroupTextarea p-3), PromptInputActionMenuTrigger (outline pill icon-sm with PlusIcon), PromptInputSubmit (default pill icon-sm, ArrowUpIcon idle, spinner and stop icons for other statuses), PromptInputHeader (Attachment size sm with remove), PromptInputSelect, PromptInputHoverCard, tab parts, provider, attachment state, command parts.

## Notes

No props of its own. Textarea has a minimum height (min-h-16). Wrapper is full width of its container. Demo ties send enablement to non-empty trimmed text. AI Elements' status values (submitted/streaming plus idle/error spinner/stop icons) are mentioned in the migration prompt only.

## Unverified

- Exact AI SDK Elements export list beyond those named in the migration prompt.
- Exact pixel sizes (only size tokens icon-sm, sm are stated).
