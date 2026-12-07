# Phase 40 · WebPreview

WebPreview provides address history, a page area and an optional console. The web uses the owner-selected framed address and Open in browser action. Native builds use the guarded `react-native-webview` peer when installed. The kit dependency is optional, and both development manifests pin the docs SDK’s 13.16.1 version. Applications can supply their own page surface or stream logs to a controlled console.

## Browser and reference review

Chrome rendered the live shadcn preview at 547 × 384 px. The reference has a 14 px frame corner, 28 px navigation controls and a trailing console disclosure. Canvas uses the same corner and navigation-button size. Its compact field measured 38 px high. Canvas uses its own typefaces, surfaces and URL-field globe. Its page area follows the supplied ratio or its parent’s height. On the web the notice and its open action occupy that area.

Chrome rendered the local docs in the following configurations. A typed address normalized to HTTPS, Back and Forward changed the displayed address, and Escape restored the current value. The Console button exposed the expanded state when pressed. The document width matched the viewport in each measurement.

| Viewport | Scheme and surface | Frame width × height |
| --- | --- | --- |
| 390 px | Dark glass | 285 × 273 px |
| 768 px | Light glass | 651 × 502 px |
| 1280 px | Light solid | 635 × 492 px |
| 1440 px | Dark solid | 795 × 592 px |

The 285 px frame retained its fallback action while omitting the optional toolbar actions. Temporary captures stayed outside Git. The address uses Input’s text-direction behavior. Input now forwards `blurOnSubmit` so Enter keeps focus in the address field.

## Verification

All 11 component, logic and native-adapter tests passed. They cover normalization, the origin policy, controlled and uncontrolled history, opening an external URL, opaque-document source configuration, preserving the page’s console methods, token validation, capped capture, native callbacks, reload, failure, names, disclosure state and flush rendering. The three platform entry smoke cases and anatomy case passed. The role, interaction, material and optional-peer metadata checks passed. Targeted ESLint completed without findings.

The native peer’s own whitelist delegates unmatched URLs to the system browser. The adapter routes all schemes to the request callback so Canvas can reject a scheme without opening another app. The adapter tests exercise that mapping using a peer double. Native cookie isolation, injection timing, redirects on a device, gestures, VoiceOver and TalkBack still require a rebuilt native app. CoreSimulator was unavailable to this session, and adb reported no connected device.

Integrated checks run while other phases were entering the tree reported incomplete unrelated entries and audit timeouts. The parent owns the final generators, package validation and combined gate. The parent measured these whole-kit gzip sizes with the pinned build.

| Build | Without WebPreview | With WebPreview | Increase |
| --- | ---: | ---: | ---: |
| Web | 350,763 B | 354,614 B | 3,851 B |
| iOS | 351,559 B | 355,786 B | 4,227 B |
| Android | 352,668 B | 356,763 B | 4,095 B |

## Preview

- [WebPreview](http://localhost:8081/components/web-preview)
- [Console](http://localhost:8081/components/web-preview/console)
- [Allowed origins](http://localhost:8081/components/web-preview/allowedorigins)
- [AI room](http://localhost:8081/ai)
- [iOS](http://localhost:8790/ios?route=components/web-preview)
- [Android](http://localhost:8790/android?route=components/web-preview)
