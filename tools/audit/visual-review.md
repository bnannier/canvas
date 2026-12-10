# Visual handoff for Canvas

Product and Engineering run this workflow while the UI is being specified and
built. Keep one record with the ticket. Run the command on its JSON representation
at each handoff and after each correction.

```sh
bun run audit:visual-handoff /path/to/record.json
```

The command reads the record and prints one JSON decision with the owner, next
action and ordered skills. Exit 1 means work remains, 0 means complete, and 2
means the input could not be processed. The command can be replayed offline.

## What each agent owns

| Owner | Skills, in order | Work before handoff |
| --- | --- | --- |
| Product | Impeccable → break-ui | Walk the primary action in the current screen, reference or proposed flow. Decide what should happen and define an observable normal case and a realistic stress case. Set the affected runtimes and the ticket's review requirement. |
| Engineering | Impeccable → redesign-existing-projects → expo-design-system → break-ui | On the first working render, critique the primary action and hierarchy. Check optical alignment, trace defects to the owning layout, component, token or skin, and exercise the agreed cases. Fix and rerun failures here. For a shared fix, include an affected consumer in the cases. |
| Design | Impeccable | Resolve a conflict with the approved visual reference. Record the resulting reference decision in the brief. |
| Independent Quality | Impeccable → break-ui | When the ticket requires independent review, inspect the same candidate and cases under a separate actor identity. Record the reviewer's own observations. |

The local checks above define the procedure for all agents. Installed skills and
these pinned readings supply examples and techniques. [Impeccable](https://github.com/pbakaus/impeccable/blob/d94baf8aebc4a470f0e81cddcb0795d7bf4b76a8/plugin/skills/impeccable/SKILL.md) · [break-ui](https://github.com/emilkowalski/skills/blob/f2a50de0df80919bea4a498af1c7d2b38bce5ebf/skills/break-ui/SKILL.md) · [redesign-existing-projects](https://github.com/bnannier/ClaudeSkills/blob/6bacc461705790a2bf1edaf6db093cf1e57f17f3/skills/redesign-existing-projects/SKILL.md#layout) · [expo-design-system](https://github.com/expo/skills/blob/1223b9b2e3e2081f6728369472601990515d9c58/plugins/expo/skills/expo-design-system/SKILL.md#self-critique-pass).

## Product brief

Start with `{}` for an empty ticket. Product fills in `brief` before Engineering
takes ownership. Use `self` when the delivery policy allows engineering sign-off
and `independent` when it calls for a separate reviewer. Freeze the setups,
including relevant width, scheme, palette, surface, text size and interaction
state. Add named cases for additional consumers, motion or accessibility when
they are part of the change. Each case runs on each listed platform.

This example describes the empty-thread welcome cards on the Chat component page.

```json
{
  "brief": {
    "route": "/components/chat",
    "reference": "plans/ai-chat/assistant-experience.md, section 1, sha256:a99933796a1d73826fb484860454aad03c7e2da18157dadc71197526d388c200",
    "platforms": ["web", "ios", "android"],
    "review": "self",
    "cases": {
      "normal": {
        "setup": "Empty Release readiness thread, 600-unit parent, English, dark violet solid, default text size",
        "action": "Select Plan release checks",
        "expected": "The editable composer contains the full prompt and the thread stays empty until Send."
      },
      "stress": {
        "setup": "Empty Release readiness thread, 320-unit parent, English, dark violet solid. Browser zoom 200%, iOS content size accessibilityLarge, Android font scale 2.0.",
        "action": "Select Identify the acceptance criteria",
        "expected": "The label and arrow remain visible, and the editable composer contains the full prompt."
      }
    }
  }
}
```

Use a versioned design reference or record the intended user task for a
reference-free review. Honor the scoped [AI hand-off](../../plans/ai-chat/HANDOFF.md)
where applicable. A required reference that cannot be inspected is a blocked check.

## Engineering and Quality evidence

Set `candidate` to the identifier of the exact build being exercised, such as a
content fingerprint that includes local edits. Use the returned `key` for the
current brief and candidate. Add observations under `engineering`, then under
`quality` if required. Each section has an actor ID and a map of results. This
example shows one result in an Engineering section.

```json
{
  "actor": "engineer-17",
  "key": "<key returned by the command>",
  "results": {
    "web/stress": {
      "outcome": "fail",
      "evidence": "At 320 px with enlarged text the trailing arrow clips; selecting the wrapped card fills the composer."
    }
  }
}
```

Inspect each affected runtime directly. Use the [Lookout rubric](../../lookout.rubric.md)
for visible defects and the [motion workflow](../../AGENTS.md#motion-v4-reference-timing-and-verification)
for moving states. Record what appeared and what the action did. Keep screenshots
temporary. After a code or brief change, update the candidate or brief and
recapture against the new key. A previous passing result belongs to its original key.

## Routing rules

The checker validates the brief and candidate, then evaluates Engineering's
results first. Independent Quality becomes eligible once Engineering has passed
every cell. Within the current stage, the first applicable outcome below wins.
Within an outcome, platform order is web, iOS, Android. Case order is
`normal`, `stress`, then remaining case IDs in lexical order.

| Recorded outcome | Next action |
| --- | --- |
| `product-question` | Product resolves what the action should do and updates the brief. |
| `design-conflict` | Design resolves the reference and records the decision. |
| `fail` | Engineering repairs the implementation and retests the candidate. |
| `blocked` | The agent performing that stage recovers the missing runtime, reference or evidence, then repeats the check. |
| Missing cell or stale evidence | The agent performing that stage captures the requested case. |
| Every required cell passed | Start independent Quality if required, otherwise return `complete`. |

Visual judgment enters the record as an outcome backed by an observation. For
the same record, routing uses the same rules regardless of who reruns the command
or how the JSON properties are ordered.
