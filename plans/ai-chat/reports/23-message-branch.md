# Phase 23 · MessageBranch

MessageBranch shows regenerated replies or edited prompts one version at a time. Its Previous and Next buttons stop at the ends by default and wrap with `loop`. A visited version retains local state. Unvisited versions mount on demand. Apps can control the index, translate the labels and count, and use the enclosing Message to align the selector with its sender. The Conversation card in the AI room links to the new page.

## Reference and browser checks

The live shadcn.io selector measured 92 × 24 px. Canvas uses a 24 px `tinyIcon` Button with an 8 px corner and a 12 px chevron, a 2 px gap, and a 40 px minimum for the 12/16 medium count. The two parts of the branch sit 8 px apart. A first Chrome comparison measured the selector at 90.48 px with the Canvas typeface. Giving the count its measured minimum brought the selector to 92 px while leaving space for translations and larger text.

In Chrome, the web, iOS and Android playground skins each displayed the 92 × 24 px selector at 390 and 1440 px, in light and dark, with solid and glass surfaces. In all 24 combinations, two presses on Previous reached “1 of 3” and disabled Previous. Two Enter presses on Next returned to “3 of 3”, disabled Next and moved keyboard focus to Previous. The edited prompt’s selector aligned with the trailing edge of its bubble column at both widths. The rendered AI room link pointed to the MessageBranch route.

The browser screenshots were temporary. The platform skins were exercised in Chrome. Physical-device rendering, VoiceOver, TalkBack and the largest system text size were not observed.

## Automated verification

All 12 MessageBranch logic and rendering tests passed. They cover empty and single-version branches, translation, controlled and uncontrolled selection, silent clamping after removal, append, looping, lazy mounting, preservation of expanded content, hiding inactive content from accessibility, focus transfer, RTL chevrons, inherited material and platform announcements. The component passed the five-part anatomy and three platform smoke cases. Root and docs TypeScript checks passed on the initial integrated snapshot. A later root check saw the concurrent Commit entries before their factory export was available. Shared checks also reported work-in-progress entries for other phases.

## Bundle size

The integration run measured whole-kit export deltas with Bun 1.4.0. These measurements preceded the final count-width and silent-clamp refinements.

| Build | Before export | With MessageBranch | Increase |
|---|---:|---:|---:|
| Web | 366,083 B | 367,620 B | 1,537 B |
| iOS | 367,990 B | 369,410 B | 1,420 B |
| Android | 369,048 B | 370,331 B | 1,283 B |

## Preview

[Web](http://localhost:8081/components/message-branch) · [iOS](http://localhost:8790/ios?route=components/message-branch) · [Android](http://localhost:8790/android?route=components/message-branch)
