# Running one Canvas AI phase

Work on the phase named in your assignment. Use its phase file, its shadcn facts and measurements, the relevant shared Canvas decisions, and the repository's AGENTS.md. Read existing dependency APIs directly from the checkout. Each phase gets a fresh session.

Implement the component through its normal entry points, add its usage docs and tests, verify it in the browser, and write a phase report under `plans/ai-chat/reports/`. Record device and screen-reader checks only when observed. Use the local docs on port 8081 and Chrome's loopback debugging endpoint on 9222. Temporary captures belong outside Git.

The AI room is `/ai`. Finish the component and its Markdown page before registering new exports and docs routes. Insert new AI rows in phase order among the components already registered. The next registered component's `after` points to the new predecessor. The AI showcase cards live in `docs/src/sections/ai.tsx`; the flat AI grid has no `groupNames`. Preserve concurrent edits. Coordinate with the parent if two phases touch the same lines.

The docs generator renders bullet lists for mappings. Custom guidance sections go after Do & Don’t. Markdown tables in component pages fail validation, and shared copy must pass the native platform-name checks. Tell the parent when generator inputs are ready. The parent runs the central generators, integrates the homepage hero, and measures each whole-kit budget increase with Bun 1.4.0. Use focused checks while generation is underway. Once verification is complete, send the report and finish the session. Commits, publishing and new CI runs require a separate request.
