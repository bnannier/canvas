# Phase template

Every file in `plans/ai-chat/phases/` follows this template exactly: same headings, same
order, no extra top-level sections. A phase converts ONE shadcn.io AI component into Canvas.
It must be executable by an engineer (or an agent) who has read only this file, its facts
file `plans/ai-chat/briefs/shadcn/<slug>.md`, the three briefs in `plans/ai-chat/briefs/`,
`plans/ai-chat/DECISIONS.md`, the phase files it depends on, and `CLAUDE.md`.

Rules for writing a phase:

- Cite the code. Every statement about what Canvas has today carries `path:line`. Open the
  file before you cite it. Never name a helper, prop, token, glyph, script or test you have
  not seen in the source.
- The shadcn.io component is the BEHAVIOUR reference (anatomy, states, interaction rules,
  accessibility). It is never the code or the look: its source is DOM, Tailwind and Base UI,
  and the look of every Canvas component comes from the v4 hand-off vocabulary.
- Write the API in the kit's grammar: flat boolean props on axes with a stated precedence,
  text through `children` and `description`, no string enums for style or status, no `style`
  restyling, `LayoutStyle` at most. Data the app owns arrives as plain typed objects.
- One codebase: React Native primitives only, no DOM, no raw CSS, no `Platform.OS` branch in
  a shared shell, no `.web.tsx` fork. A browser-only mechanism in the source component gets
  a cross-platform replacement, named in section 3.
- Say what is decided, not what could be done. Where a real choice is open, give the
  recommended decision and the reason in section 12.
- Follow `plans/ai-chat/DECISIONS.md`. Use its export names for every other phase's
  components. Do not restate the briefs or the decisions; point to the section.
- Plain prose. No filler, no sales language, no em dashes. A phase is as long as its
  component needs: a small card is short, a foundation is long.

---

# Phase NN: <shadcn name> → <Canvas export name(s)>

| | |
|---|---|
| shadcn.io page | <url> |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/<slug>.md` |
| Kind | one of: New kit component / Extension of `<Existing>` / Recomposition of `<Existing>` / Gap analysis of `<Existing>` |
| Canvas exports | every new or changed public name, components and types |
| Tier and directory | for example `src/molecules/trace/` |
| Docs page | `components/<slug>`, new or existing |
| Depends on | phase numbers whose exports or shared pieces this imports, each with the reason; `none` otherwise |
| Unblocks | phase numbers that need this one |
| Size | S, M or L, with one line of why |
| New capability needed | none, or the optional peer or native module this needs |

## 1. What the shadcn component does

Purpose in two or three sentences. Then: its parts, its states, every behaviour rule (one
rule per bullet, stating who owns the state: the component or the app), keyboard and
accessibility, the data it consumes. Paraphrase; never paste its source. End with an
`Unverified` list for anything the page did not confirm.

## 2. What Canvas has today

What already covers part of this job, with `path:line`: components, props, internal pieces,
tests that pin current behaviour, docs that describe it. State plainly what is missing.

## 3. Conversion decisions

A mapping table: each shadcn part, prop, state and behaviour → its Canvas form (a prop, a
slot, a data field, an existing component), or `dropped` with the reason. Then, in prose:
the export names and why; one component with slots versus several parts; who owns each
piece of state; each browser-only mechanism and its cross-platform replacement.

## 4. Canvas API

A TypeScript sketch of every public prop and data type, with JSDoc summaries. The boolean
axes and their precedence. Controlled and uncontrolled state. Callbacks. The sizing nature
(FILL or HUG, and the measure axis if it applies).

## 5. Anatomy and look

The anatomy parts (the names a docs AnatomyProvider numbers). The metrics, in tokens and
type roles from `briefs/kit-parts.md`: fills, inks, hairlines, radii, gaps, paddings, icon
sizes. The skin per platform (web; iOS; Android) under design-language rule 4: the web look
everywhere unless the platform ships a real control for this job. Solid and glass: the
material layer, inner fills, what stays unpainted. Whether the v4 hand-off draws this
component (cite the `K.def` line) or it is drawn from the hand-off vocabulary, and how the
parity tooling records that.

## 6. Behaviour

The interaction rules and state machine. Streaming rules where the component shows live
output. The keyboard map. Focus management. Roles, labels, live regions. Pointer versus
touch. The phone presentation where an overlay is involved.

## 7. Motion

What animates, on which machinery (the loop primitive, `Animated` with the native driver),
with which period, delay and curve and where those numbers live. Behaviour under Reduce
Motion. The tuning-harness obligation if the effect is judged by eye.

## 8. Work breakdown

Ordered steps, each naming the files it creates or changes: kit source (shared shell, skins,
platform entries, logic), exports, the API, materials, interactions and skins registries,
the component `.md` and its examples, the generators to run, the tests, the changeset.
Follow the checklist in `briefs/kit-conventions.md`.

## 9. Chat integration

How this part appears inside `Chat`, `ChatThread`, `ChatMessage` or `ChatComposer` (a data
field, a slot, an internal replacement), or `not applicable` with the reason.

## 10. Tests and verification

The unit tests to add and what each pins. The focused commands to run. The visual matrix to
check by eye (web, iOS, Android; light and dark; solid and glass; phone and desktop widths)
and the docs route to open.

## 11. Acceptance criteria

A checklist a reviewer can tick, covering behaviour, API grammar, platforms, materials,
accessibility, motion, docs, registries and tests.

## 12. Risks and open questions

Each with the recommended decision and its reason.
