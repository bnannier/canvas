# Phase 36 · AgentCard

AgentCard describes an agent before it runs. Its optional sections show plain-text instructions, tools with expandable input schemas and a highlighted output schema. The Accordion owns the open set, with controlled, default-open and single-open forms. CodeBlock caps both schema displays at 14 lines. Header actions use the shared Button. The selected toggle now exposes its pressed state on the web and its selected accessibility state on native.

The AI room and its Agent output card link to the new page. The page includes a team, an avatar, JSON output, disabled and single-open tools, and a controlled Expand all example. The public API exports AgentCard and its three types. The minor changeset covers this addition.

## Verification

All 11 focused tests passed. The seven-part anatomy check and web, iOS and Android entry smoke tests passed, as did the shape, type-floor, shell, documentation structure and platform-reference checks. All 45 checklist tests passed with a 40-second timeout. Kit TypeScript, material inventory, interactions inventory and platform-skin registration passed. The state audit accepts the disabled recipe. Focus and press on the tool triggers belong to Accordion. An earlier aggregate audit run also reported an independent Artifact recipe finding.

Chromium on port 9222 rendered the docs detail route on port 8081. In each platform preview, clicking a tool opened it and Space closed it. The light solid preview copied the complete indented search schema to the system clipboard. The controlled action changed from Expand all to Collapse all. At 375 px, the name and model shortened and the trailing count remained visible. The page fit the viewport. The inset-grouped list and open JSON schema were inspected in the dark iOS browser preview. Native device rendering and VoiceOver/TalkBack were not observed.

## Whole-kit gzip

Pinned Bun 1.4.0 isolated snapshots from release-size integration, in bytes.

| Build | Before | With AgentCard | Increase |
|---|---:|---:|---:|
| Web | 379,246 | 380,273 | 1,027 |
| iOS | 380,661 | 381,526 | 865 |
| Android | 381,459 | 382,372 | 913 |

## Preview

- [Web](http://localhost:8081/components/agent-card)
- [iOS](http://localhost:8790/ios?route=components/agent-card)
- [Android](http://localhost:8790/android?route=components/agent-card)
