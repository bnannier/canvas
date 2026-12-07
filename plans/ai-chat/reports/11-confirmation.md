# Phase 11 · Confirmation

Confirmation and ConfirmationProps ship from the root package. The inline question uses each platform’s Button, puts Deny first, and leaves the decision and tool execution to its parent. The AI room includes the question below the trace. The detail page demonstrates both sending states, an optional reason, and replacement with a running or denied ToolCall. The example restores focus to Ask again after either answer.

## Browser comparison

Clicked Send message on the shadcn.io reference to reveal the pending question. Its group was named by its title, its terminal icon was hidden, and focus landed on Deny. At both 1280 and 390 px the reference kept its 28 px buttons next to the copy. The phase specifies Canvas’s 32 px small buttons, its 28 px icon well, and a 220 px copy basis that moves the actions below the copy on narrower parents.

| Canvas viewport and appearance | Question frame | Action layout |
|---|---|---|
| 1440 px, light solid | 795 × 62 px | Deny and Approve beside the text, 8 px apart |
| 390 px, light solid | 285 × 106 px | Both buttons below the text, aligned at the end |
| 390 px, dark mint glass | 285 × 106 px | Same geometry, with the web in-page content surface resolving to its solid skin |

In Chrome, opening the focus example placed focus on Deny. Tab moved to Approve and Space answered. Enter approved the swap example, focus landed on Ask again, and asking again focused Deny. Space then replaced the question with the denied line. While a denial was sending, both buttons exposed disabled and only Deny exposed busy. With RTL applied to the group, Deny appeared on the right and Tab still moved to Approve. Screenshots were inspected outside Git.

## Verification

The eight component tests passed, including zero-argument callbacks, sending precedence, disabled behavior, group and action names, opt-in autofocus, hosted content order, the result swap and web material fallback. Anatomy and the three platform skin mounts passed. The combined docs, axes and navigation checks passed 68 tests. Public API, material inventory, interactions, docs component use, skin and nav registry checks, detail-spec derivation, and both typechecks passed.

The broader 14-file run recorded 853 passes and seven failures during concurrent integration. Three checklist cases exceeded their five-second timeout, three checks saw the Plan entry before its registration was complete, and the state-recipe audit reported the Chat thread focus recipe. It reported no Confirmation violation.

The phase coordinator’s integrated Bun 1.4.0 measurement through Confirmation and ChainOfThought was 347,514 B web, 348,304 B iOS and 349,286 B Android. These totals cover multiple changes.

Both native preview openers returned HTTP 502. No Android device was attached and CoreSimulator was unavailable. Native material rendering, device touch targets, the largest system font scale, VoiceOver and TalkBack remain unverified.

## Preview

[Web](http://localhost:8081/components/confirmation) · [iOS](http://localhost:8790/ios?route=components/confirmation) · [Android](http://localhost:8790/android?route=components/confirmation)
