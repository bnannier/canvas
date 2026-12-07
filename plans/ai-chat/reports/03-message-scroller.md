# Phase 03 · MessageScroller

December 6, 2026. The new organism provides the transcript viewport, measurable rows, an optional jump button and a three-command ref. The shared follow module supplies the existing Chat tolerance and release rule. Chat continues using its existing scroll hook.

The scroller reserves room below appended anchors, measures prepended history on web and delegates native history restoration to ScrollView. A stable store retains scroll state outside React. The jump button and spacer subscribe separately. Direct rows can contain arbitrary kit components. Reading-position sampling runs only when requested.

## Verification

- The 17 focused logic, engine and rendered-host tests passed with 71 assertions. Coverage includes fragment order, edges, follow, release and resume, anchor hold and spacer shrinkage, delayed content size during a prepend, opening choices, a pending permalink, change-only reading position, announcements and keyboard focus after a jump.
- Source typechecking and targeted ESLint passed. The phase adds the component detail page, AI showcase, public API and material entries, keyboard and anatomy data, interaction evidence, a smoke journey, and a minor changeset.
- The broader targeted run initially passed 802 of 804 tests. The pending combined axes fixture and the AI room’s hard-coded phase-01 component list accounted for the two failures. The regenerated axes suite subsequently passed. Shared integration aligned the AI navigation and room order and confirmed the room and detail presentation suites pass.
- Chromium 158 on the live harness opened at the end of a 614 px transcript in a 280 px viewport. At widths of 1280 and 390 px a ten-row prepend at the start preserved the old first row to 0.5 px. The appended question settled 63.5 px below the viewport top. After 24 streamed updates and after pressing the jump button the gap to the end was 0 px. Focus returned to the transcript. These checks used Reduced Motion. The shipped detail page rendered its playground, anatomy, keyboard rows, scroll commands and active jump buttons. The AI room rendered the conversation card.
- The iOS preview service reported no booted device. CoreSimulator access was unavailable and adb listed no Android devices. Native platform entries ran in the unit suite. Actual native scroll motion, VoiceOver, TalkBack and spoken output remain unverified.

## Package size

Pinned whole-package measurements from integration, in gzip bytes. The phase-03 export measurement includes shared helper changes present in the integration snapshot.

| Platform | Phase 02 baseline | Phase 03 exports | Change |
| --- | ---: | ---: | ---: |
| Web | 330329 | 335522 | +5193 |
| iOS | 330983 | 336024 | +5041 |
| Android | 331971 | 336928 | +4957 |

## Preview

- [Web](http://localhost:8081/components/message-scroller)
- [iOS](http://localhost:8790/ios?route=components/message-scroller)
- [Android](http://localhost:8790/android?route=components/message-scroller)
