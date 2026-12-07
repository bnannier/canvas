# Phase 05 · Message

The typing signal retains Chat’s three-dot opacity loop. The live shadcn.io Message preview displays a typing caption without those dots. Canvas runs a 1,200 ms loop with 200 ms offsets and no lift. In Chromium the sampled first-dot opacity varied from 0.35 to 0.98 and its animation stopped when Reduce Motion was enabled. Phase 08 owns changes to Chat’s typing treatment.

## Implementation

`Message` lays out one turn and gives its side to every nested Bubble. `MessageGroup` spaces consecutive turns. The app supplies the sender, content, rating, retry and delivery state. The optional Copy button uses the platform Button and shared clipboard feedback. In the AI room, the conversation card renders real Message rows and uses a small decorative Persona for the most recent assistant row.

## Rendered comparison

The live shadcn.io Explore UI preview and the Canvas reference example were inspected in Chromium with the same five turns. The docs use initials for the application-owned avatar slot and Canvas typography, ink and material tokens. Desktop and phone comparisons used 384 px and 305 px content bounds, respectively. Additional Canvas renders used the 1440, 768, 390 and 320 px viewports. The 320 px content test also used a tablet viewport.

| Measurement | shadcn.io | Canvas |
|---|---:|---:|
| Avatar | 32 × 32 | 32 × 32 |
| Avatar to content | 8 px | 8 px |
| Turn spacing in preview | 24 px | 24 px |
| First two turn heights | 40.75 px each | 40.75 px each |
| Delivered turn height | 66.75 px | 66.75 px |
| Two bubbles in the fourth turn at desktop width | 89.5 px | 107.5 px |
| Two bubbles at phone width | 112.25 px | 130.25 px |
| Typing line | 20 px | 20 px |

The last reaction accounts for the 18 px height difference at both widths. Canvas Bubble reserves clearance below its reaction. The reference lets the reaction hang into the gap before the typing line. A second pass identified this difference after the missing reaction and incorrect 32 px turn spacing had been corrected. In RTL the two avatar positions exchanged sides at all three content widths. Source, dark/solid and light/glass web captures were inspected. No screenshots were retained in the repository.

## Checks

- 156 tests passed across Message, Bubble, Chat, anatomy, shell and source rules, and state recipes. The Message tests cover status precedence, disabled Copy, clipboard callback and backend order, feedback reset, failures, focus, layout axes, reduced motion and material inheritance.
- Kit typecheck, docs typecheck and docs platform-skin coverage passed. Targeted ESLint passed. The docs generator produced the live examples and the AI room conversation card rendered on the phone viewport. The phase checker resolved all 104 citations.
- The broader concurrent suite also tested work in other phases. That run passed 840 of 843 tests. Its three failures concerned Attachment’s resolver, touch target and state recipe. The shared release budget and generator checks are tracked with the batch.
- CoreSimulator service was inaccessible and ADB listed no devices. Native material, RTL, VoiceOver and TalkBack remain unverified. Chat integration is scheduled for phase 08.

## Preview

[Web](http://localhost:8081/components/message) · [iOS](http://localhost:8790/ios?route=components/message) · [Android](http://localhost:8790/android?route=components/message)
