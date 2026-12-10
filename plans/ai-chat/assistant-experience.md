# Canvas AI chat implementation plan

## Scope and ownership

Canvas owns the interaction and presentation on web, iOS and Android. The host supplies project facts, transports chat messages, looks up authorized files, controls model availability and commits document edits. A second consumer should be able to demonstrate every interaction using an in-memory adapter and its own vocabulary. The docs examples are that consumer during development. Argus adoption follows verification against the local Canvas checkout.

The five decisions from the design interview define acceptance. The empty thread includes all three entry points. All five composer tools remain discoverable. A review reveals progress and findings as work happens. Messages use quiet typography and contextual actions. Passage selection supports both follow-up questions and inline edit review.

## 1. Deliver a working passage and welcome flow

**Implementation in this change.** ChatThread accepts project welcome data, a recommended step and starter prompts. It uses the shared, responsive prompt cards for the recommended step and alternatives and delivers the chosen prompt to the host. ChatComposer accepts a controlled quote with the source message ID and a snapshot of its text. Removing a quote keeps the draft. Sent messages can retain the snapshot. A message can carry a proposed replacement and a proposal ID. Chat places Accept and Dismiss next to the proposal and blocks acceptance when the supplied original differs from the displayed passage.

**Try it.** Open Chat, select a starter, edit it and send. Switch the scenario to Review a passage. Quote the requirement, type a question and send. Enter new wording and choose Suggest wording. Dismiss the first revision, then accept a second one. Check that the previously sent quote still contains the earlier wording.

**Boundary.** This first slice addresses a host-supplied passage. The example uses a deterministic proposal. Arbitrary selections, document revisions and model-generated edits enter in the following phases. The host must validate proposal ID and document revision atomically on write, even after Canvas has checked the displayed text.

## 2. Select text and anchor changes in a document

Start with the shared Markdown renderer and the standalone Markdown, ChatMessage and Artifact surfaces. Trace the source offsets through headings, list markers, inline emphasis, links rendered as text, code and repeated paragraphs. Add a reusable passage identity containing document ID, revision, block identity and selection range. Define whether offsets index UTF-16 code units and test emoji, combining marks and duplicate text. Retain the exact selected excerpt.

Provide a keyboard-accessible Quote action and a touch-accessible passage picker. Investigate native selection callbacks and native contextual menus before committing to a selection implementation. Route platform-specific selection through the platform entry points. Keep source mapping and quote staging shared. On selection, focus the draft and preserve existing text, attachments, and quote snapshot. A stale anchor can still be quoted. An edit to it requires a refreshed proposal. Acceptance targets exactly one occurrence. Verify remounts, failed saves, retries and two proposals based on the same revision.

## 3. Finish the composer and transcript

Build the shared composer toolbar around the existing attachment chip, SpeechInput and ModelSelector. Add an accessible project-file mention picker backed by a host search callback. Keep the quote action reachable from the composer and from the passage. Test a slow lookup returning after a newer query, no matches, permission denial, canceled dictation, and insertion at the current caret. Allow all five tools on narrow containers using a second wrapping row. Measure inside a drawer as well as on a full page. Preserve keyboard focus and minimum touch targets.

Reuse the assistant layout and Markdown grammar for paragraphs, lists, headings, quotes and code. Keep the user turn in a subtle bubble and the assistant response on the page. Add one compact, labeled menu for Copy, Quote and Retry. Offer actions only when the host provides the capability. Check keyboard navigation, touch dismissal, copy feedback, streaming and read-only history. Compare the same text at phone, side-panel and desktop widths in both schemes.

## 4. Stream a review and keep results on Stop

Compose Trace, ToolCall, Plan, Sources and MessageScroller around host-supplied run, step and finding IDs. The collapsed line reports actual progress, such as Reviewing screen 3 of 6. Expand it to inspect steps without moving the reading position. Each finding appears once and links back to a host-resolved screen. Hide the jump action at the tail. When the reader scrolls away, preserve position and expose Jump to latest. Returning to the tail resumes following.

Use the existing Stop callback for cancellation. The host freezes completed steps, partial text and findings, marks the run stopped and discards late events by run ID. Starting a second run must not append late output from the first. Exercise an error after one finding, stop before first token, repeated stop, old events after retry, and a reader browsing an earlier finding when the run completes.

## 5. Exercise every AI playground

Each AI component page pairs its normal usage with another authored scenario. The playground uses the same source for the rendered controls and the copyable JSX. Share the selected scenario in the URL and restore its knob defaults when switching. Use the catalog, rather than a manually counted subset, to check coverage across web and both native builds. The seven section overview cards provide shorter hands-on paths through a conversation, trace, output, audio, workflow and code.

Verification has three levels: validate every generated scenario and its prop wiring, exercise the main chat and edit workflows with interaction tests, and inspect live renders using pointer, keyboard and native touch. For scenarios that play audio, dictate, open external apps or inspect a preview, verify the result on a device with that capability. Keep captures temporary. Record outcomes and unresolved failures as text. Recheck long labels, small panels, large text, reduced motion and focus return after action menus or sheets close.

## 6. Adopt in Argus and compare real workflows

Inventory Argus chat entry points from their navigation routes, including Plan project, drawers, wizards and resumed sessions. For each one, trace draft state, transport, file source, model selection, event subscription, cancellation and persisted plan format. Adapt those values to Canvas. Save stable IDs and quote snapshots with the thread. Preserve old conversations that have neither a quote nor a proposal. Roll out the planning workflow first. Verify refresh, thread switching, stopped reviews, stale edits, and save failure before migrating other routes.

The end-to-end fixture starts an existing project, stages a suggested task, adds a file mention, switches model, receives a six-screen review, scrolls away, follows a finding, stops, quotes a requirement and accepts or dismisses a change. Compare visible results across web, iOS and Android, report any untested device paths, and verify that Argus uses its local Canvas build.

## First delivery verification

- All 44 AI component routes returned HTML containing the scenario switch. The catalog regression check loads the web, iOS and Android example modules and compares the compiled playground source with its authored example for all 132 route/platform combinations.
- The interaction suite exercises project starter selection, quoted draft submission and removal, quote snapshots after source changes, and both proposal decisions. It also verifies that stale proposals cannot be accepted and that a busy thread disables review actions.
- The kit and docs type-check. The package builds, the public API manifest includes ChatQuote, and the named-import size gates pass. The measured Android whole-kit gzip ceiling increased from 389,482 to 390,504 bytes including animated prompt cards. The other two measurements are 388,107 bytes on web and 389,467 on iOS.
- Both native docs bundles were served by Metro. On-device touch and visual inspection remain open. The session had no connected Android device, no reachable iOS simulator service, and could not launch the desktop browser test engines. Server-rendered HTML and component tests do not establish visual parity.
