# Phase 13 · Subagent

The kit exports `Subagent` and `SubagentProps`. One TraceLine represents the run. Its panel shows the model and tool badges, task, nested call list and report, in order. The app maps preliminary output to a running state and supplies the final report or error. The reader can fold a running disclosure and reopen any previously opened nested output.

The AI room links the component from Agent trace. The component page includes six variants, three paired examples, ten anatomy markers, the keyboard table and guidance for preliminary results. A minor changeset covers the two new exports.

## Visual verification

Inspected the live shadcn.io Details example and the Canvas component in Chrome. At 1440 px and 390 px, measured a 12 px gap between content sections, 20 px badges with 12 px labels, and 22.75 px prose line height. The model has a secondary fill and tool names use outlined monospace badges. At 390 px the tool badges wrapped to a second line without page overflow. The model badge measured 179 px wide in Canvas against the recorded 171 px reference width, reflecting the Canvas typeface. The run uses the phase’s bot glyph. The report and task reuse the same text metrics as Reasoning.

Browser keyboard checks opened a call, folded the run and reopened it with Enter. The call remained open. Space opened the failed run and exposed the failed tool call. The desktop and phone detail pages both rendered the anatomy and keyboard sections. A live ticker cycle progressed from busy static text to an expanded busy button when calls arrived, then a folded “Ran” button at completion.

## Verification

The 61 Subagent, Trace, ToolCall and data anatomy tests passed. Subagent’s skin smoke cases passed on both native entries. Material, interaction, docs component usage, platform-skin and navigation registry checks passed. The parent coordinates the integrated type, build, generator and size checks. A concurrent whole-suite run also reported unfinished Task registration and unrelated Chat focus and Button source-location assertions.

Both native openers returned HTTP 502. Device font scaling, device RTL and spoken announcements remain unverified.

## Preview

[Web](http://localhost:8081/components/subagent) · [iOS](http://localhost:8790/ios?route=components/subagent) · [Android](http://localhost:8790/android?route=components/subagent)

With Task excluded from the same built package, adding the Subagent export moved whole-kit gzip from 347,600 to 347,872 B on web, 348,372 to 348,805 B on iOS and 349,415 to 349,751 B on Android.
