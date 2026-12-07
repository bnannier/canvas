# Phase 15 · Plan

The public molecule `Plan` accepts the full checklist in `steps`. Its types are `PlanProps` and `PlanItem`. A step with no flags is complete. Plan resolves the other flags with Trace’s existing precedence, pairs each state with a marker and accessible name, and counts only completed steps. The current step keeps its dot when streaming stops. The app owns the enclosing line’s running and error state.

The plan opens while any step remains unfinished, including failed steps. It folds when the last one completes unless the reader has made a choice, the initial `defaultOpen` is set, or the app controls `open`. Text and action children appear below the checklist. The AI room links to the detail page from the agent trace card. Examples cover failure and recovery, stopping mid-plan, translation, disabling the trigger, and approval.

## Reference and browser review

Chrome 158 on the live shadcn Plan page showed a 20 px disclosure row. The recorded reference has 20 px step rows, an 8 px list gap, a 24 px indent from the disclosure to a step, and 14/22.75 rationale text. Canvas uses the existing Trace geometry and the shared rationale typography. The measured prose line height takes precedence over the phase draft’s 21 px estimate.

At 390 and 1440 px, Canvas rendered 20 px disclosure and step rows in light/solid and dark/glass. The first step began 24 px inward and 28 px below the disclosure. Neither width overflowed horizontally. Inspection of the phone specimen showed the check, current dot, and empty pending circles aligned before their labels. At desktop width Space folded the disclosure and Enter reopened it. Activating “Regenerate types” completed the failed plan and folded it to “Fixed the build, 2 of 2 done.” The AI room exposed a link to `/components/plan`.

## Verification

The focused Plan behavior and logic, platform smoke and anatomy suites passed 505 tests. They cover error priority and busy gating, all four state names and marker mappings, counts and translations, automatic and controlled disclosure, persistent reader choice, disabled tab order, rationale/action children, identical solid and glass markup, and all seven anatomy parts. All three platform entries mounted. Broader suites during concurrent integration reported other phases’ pending state recipe, type-floor and registration work. The parent session owns generated files, final repository validation and whole-kit size measurement.

The iOS and Android preview openers both returned HTTP 502 because no device was booted. Native font scaling, device interaction and screen-reader speech remain unverified.

Adding Plan on the same pinned build moved whole-kit gzip from 348,066 to 348,683 B on web, 348,999 to 349,570 B on iOS and 350,051 to 350,596 B on Android.

## Preview

[Web](http://localhost:8081/components/plan) · [iOS](http://localhost:8790/ios?route=components/plan) · [Android](http://localhost:8790/android?route=components/plan)
