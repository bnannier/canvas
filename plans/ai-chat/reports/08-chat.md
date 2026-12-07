# Phase 08 · Chat

ChatThread now uses MessageScroller for following and focus, MessageScrollerItem for stable row identity, and the platform Message for each nonterminal turn. The user bubble, saved files, activity disclosure and typing line share their kit components. The terminal transcript retains its mono drawing. The new `ChatMessageData.body` accepts app-owned parts directly below message text, across the row’s available width. The Chat exports, send and stop behavior, action guards and ticket-question flow remain compatible.

The public Message skin uses 12/16 names with horizontal padding. Chat keeps its identity line inside its own content column to retain the v4 11/14 text, exact gap and width of painted siblings. Saved files use the same Chat-specific Attachment appearance as staged files. Message and Chat share one typing animation, with Chat's own 13/18 label. The default thread retains its 16-point padding and 14-point gap. Assistant and terminal scrollports share their geometry between platform builds.

## Verification

- 900 tests passed in the focused integration run spanning Chat, the five constituent components, tail-following, the platform registry, anatomy, sizing, shape and touch targets. The new tests exercise body-only and streaming updates, disclosure content, item counts, import boundaries, appended identities, caret visibility and motion tracks. The state audit’s 45 tests passed after the Chat recipe moved to its drawn composer boundary.
- Root and docs TypeScript checks passed during Chat integration. A later whole-repository rerun found missing type imports in the concurrent WebPreview implementation. Five local Argus consumers and their imported dependencies typechecked against this checkout's emitted package declarations. These covered LiveWorkPanel, ChannelConversation, ProjectClarificationDialog, ProjectPlanView and PlanningWizard. An Argus application build with the candidate installed and device interaction checks were not run.
- Chromium opened the build disclosure in the new variant at 1280 and 390 px. The output remained readable in the three-up and mobile examples. The template, Data page and MessageScroller docs rendered. In the motion fixture a foreground appended row sampled at .415 opacity and 9.36 px displacement before settling at full opacity and zero displacement. The caret was 7 × 14 and React commits stayed at 101 over 1.5 seconds. Prepend and replacement controls worked.
- The template uses the Data page’s 400 ms, 16 px entrance. The template reference uses 350 ms and 12 px. Existing history stays still when the thread opens. The streaming caret sits on the next line below Markdown, and the Responding indicator retains its accessible busy status. Activity summaries now use Trace's 14/20 type and native touch floors. The terminal row gap is 12, including before pending. Removing the empty list changes the empty-state and pending-line vertical placement.
- The full before/after capture matrix, device material and assistive-technology runs remain outstanding. The native entry tests use the web renderer. The batch owner measures the three platform gzip budgets with the pinned Bun version; an isolated phase-only delta was not measured in this session.

## Preview

| Surface | Web | iOS | Android |
|---|---|---|---|
| In a thread | [Web](http://localhost:8081/components/chat/inathread) | [iOS](http://localhost:8790/ios?route=components/chat/inathread) | [Android](http://localhost:8790/android?route=components/chat/inathread) |
| Chat template | [Web](http://localhost:8081/templates/chat) | [iOS](http://localhost:8790/ios?route=templates/chat) | [Android](http://localhost:8790/android?route=templates/chat) |
| MessageScroller | [Web](http://localhost:8081/components/message-scroller) | [iOS](http://localhost:8790/ios?route=components/message-scroller) | [Android](http://localhost:8790/android?route=components/message-scroller) |
