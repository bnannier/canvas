# Canvas AI phase checklist

All 46 phases are implemented. The AI room links to 45 component pages. Prompt Input is documented on the Chat page. Each phase links to its implementation plan and browser verification report. The reports identify outstanding native-device and assistive-technology checks.

- [x] 01 · [Trace](phases/01-trace.md) — [Browser verification](reports/01-trace-current.md)
- [x] 02 · [Code Block](phases/02-code-block.md) — [Browser verification](reports/02-code-block.md)
- [x] 03 · [Message Scroller](phases/03-message-scroller.md) — [Browser verification](reports/03-message-scroller.md)
- [x] 04 · [Bubble](phases/04-bubble.md) — [Browser verification](reports/04-bubble.md)
- [x] 05 · [Message](phases/05-message.md) — [Browser verification](reports/05-message.md)
- [x] 06 · [Attachment](phases/06-attachment.md) — [Browser verification](reports/06-attachment.md)
- [x] 07 · [Prompt Input](phases/07-prompt-input.md) — [Browser verification](reports/07-prompt-input.md)
- [x] 08 · [Chat](phases/08-chat.md) — [Browser verification](reports/08-chat.md)
- [x] 09 · [Reasoning](phases/09-reasoning.md) — [Browser verification](reports/09-reasoning.md)
- [x] 10 · [Tool](phases/10-tool.md) — [Browser verification](reports/10-tool.md)
- [x] 11 · [Confirmation](phases/11-confirmation.md) — [Browser verification](reports/11-confirmation.md)
- [x] 12 · [Chain of Thought](phases/12-chain-of-thought.md) — [Browser verification](reports/12-chain-of-thought.md)
- [x] 13 · [Subagent](phases/13-subagent.md) — [Browser verification](reports/13-subagent.md)
- [x] 14 · [Task](phases/14-task.md) — [Browser verification](reports/14-task.md)
- [x] 15 · [Plan](phases/15-plan.md) — [Browser verification](reports/15-plan.md)
- [x] 16 · [Queue](phases/16-queue.md) — [Browser verification](reports/16-queue.md)
- [x] 17 · [Checkpoint](phases/17-checkpoint.md) — [Browser verification](reports/17-checkpoint.md)
- [x] 18 · [Sources](phases/18-sources.md) — [Browser verification](reports/18-sources.md)
- [x] 19 · [Inline Citation](phases/19-inline-citation.md) — [Browser verification](reports/19-inline-citation.md)
- [x] 20 · [Suggestion](phases/20-suggestion.md) — [Browser verification](reports/20-suggestion.md)
- [x] 21 · [Model Selector](phases/21-model-selector.md) — [Browser verification](reports/21-model-selector.md)
- [x] 22 · [Context](phases/22-context.md) — [Browser verification](reports/22-context.md)
- [x] 23 · [Message Branch](phases/23-message-branch.md) — [Browser verification](reports/23-message-branch.md)
- [x] 24 · [Persona](phases/24-persona.md) — [Browser verification](reports/24-persona.md)
- [x] 25 · [Open in Chat](phases/25-open-in-chat.md) — [Browser verification](reports/25-open-in-chat.md)
- [x] 26 · [Terminal](phases/26-terminal.md) — [Browser verification](reports/26-terminal.md)
- [x] 27 · [Stack Trace](phases/27-stack-trace.md) — [Browser verification](reports/27-stack-trace.md)
- [x] 28 · [Test Results](phases/28-test-results.md) — [Browser verification](reports/28-test-results.md)
- [x] 29 · [Commit](phases/29-commit.md) — [Browser verification](reports/29-commit.md)
- [x] 30 · [File Tree](phases/30-file-tree.md) — [Browser verification](reports/30-file-tree.md)
- [x] 31 · [Package Info](phases/31-package-info.md) — [Browser verification](reports/31-package-info.md)
- [x] 32 · [Environment Variables](phases/32-environment-variables.md) — [Browser verification](reports/32-environment-variables.md)
- [x] 33 · [Sandbox Run](phases/33-sandbox-run.md) — [Browser verification](reports/33-sandbox-run.md)
- [x] 34 · [Generated Image](phases/34-generated-image.md) — [Browser verification](reports/34-generated-image.md)
- [x] 35 · [Artifact](phases/35-artifact.md) — [Browser verification](reports/35-artifact.md)
- [x] 36 · [Agent](phases/36-agent.md) — [Browser verification](reports/36-agent.md)
- [x] 37 · [Schema Display](phases/37-schema-display.md) — [Browser verification](reports/37-schema-display.md)
- [x] 38 · [Code Editor](phases/38-code-editor.md) — [Browser verification](reports/38-code-editor.md)
- [x] 39 · [Canvas](phases/39-canvas.md) — [Browser verification](reports/39-canvas.md)
- [x] 40 · [Web Preview](phases/40-web-preview.md) — [Browser verification](reports/40-web-preview.md)
- [x] 41 · [Sandbox](phases/41-sandbox.md) — [Browser verification](reports/41-sandbox.md)
- [x] 42 · [Transcription](phases/42-transcription.md) — [Browser verification](reports/42-transcription.md)
- [x] 43 · [Audio Player](phases/43-audio-player.md) — [Browser verification](reports/43-audio-player.md)
- [x] 44 · [Voice Selector](phases/44-voice-selector.md) — [Browser verification](reports/44-voice-selector.md)
- [x] 45 · [Speech Input](phases/45-speech-input.md) — [Browser verification](reports/45-speech-input.md)
- [x] 46 · [Mic Selector](phases/46-mic-selector.md) — [Browser verification](reports/46-mic-selector.md)

## Integration checks

At the phase implementation checkpoint, the repository suite passed 10,059 tests with 8 skipped and 0 failures. TypeScript, lint, package verification and generated documentation checks passed. All 45 linked routes returned their component pages. In Chromium, the AI room fit both 320 px and 1440 px without horizontal overflow.

## Whole-kit size

The final integration build with pinned Bun 1.4.0 measured these gzip sizes. The flush-editor focus stroke and narrow title/description layout add 67 bytes to the whole-kit maximum, under the owner's measured-increase policy in DECISIONS §12.1. All named-import and CSS limits remain in force.

| Web | iOS | Android |
| ---: | ---: | ---: |
| 386,994 bytes | 388,411 bytes | 389,482 bytes |
