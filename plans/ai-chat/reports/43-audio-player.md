# Phase 43 · AudioPlayer

AudioPlayer plays inline recordings through the optional `expo-audio` peer or exposes the same transport to an app-owned player. It accepts URL, bundled asset and base64 sources. The app can share one position with Transcription and seek through either control. Slider now accepts `valueText` so assistive technology receives elapsed time and duration.

## Recording and reference

The docs sample is an original synthesis of the six Voice card phrases with the local meSpeak/eSpeak synthesizer. Each phrase was synthesized separately, the sample counts supplied the transcript boundaries, and FFmpeg encoded the joined audio to AAC. The recording lasts 11.44 seconds. The docs bundle the recording for native and web. The separate base64 example plays a synthesized “Hi.”

The shadcn reference's measured control row is 32 px tall, with 4 px gaps, 32 px buttons and 16 px glyphs. Canvas uses those dimensions on web. The transport takes its width from its parent. Its background comes from the surrounding message or card, and its buttons and ranges use Canvas platform parts.

## Browser review

Chrome played the real recording in the docs, advanced past one second, paused and resumed. Selecting the last transcript phrase while paused moved the displayed time to 0:09. Playback continued beyond 0:10. Selecting the second phrase during playback moved the clock to 0:02 while Pause remained available. The base64 greeting loaded a duration of 0.864 seconds and entered its playing state. In the AI room, the Voice card advanced from 0:05 to 0:06 and highlighted “I trimmed the silence.” Pressing L on the detail page moved the seek value to 0:10.

| Test surface | Observed result |
| --- | --- |
| 240 px control row | Play, seek, elapsed time, duration and mute fit without overflow |
| 320 and 480 px control rows | Skip buttons appeared. The row stayed 32 px tall without overflow |
| 390 px phone viewport, light solid and dark solid | The docs playground allocated 285 × 32 px to the transport |
| 1280 px desktop viewport, light glass and dark glass | The docs playground allocated 635 × 32 px to the transport |

## Verification

The phase's 11-file focused run passed all 635 tests, including 17 dedicated player, logic and Slider tests. The optional peer fallback, app-owned requests, imperative handle, clock reporting, seek feedback suppression, loop completion, scoped keyboard controls, appearance at width thresholds, coarse-pointer volume, disabled state, platform entry mounts and anatomy registration have automated coverage. Root and docs typechecks, navigation, API, materials, docs component usage and third-party notices checks passed. The integrated interaction and skin inventories still reported outstanding entries from concurrent phases at the time of this check. The final integrated run belongs to the parent.

The native runtime and assistive speech remain unverified. The Android device list was empty and CoreSimulatorService refused the connection. Native base64 playback has no device confirmation.

The parent measured these intermediate whole-kit gzip sizes with Bun 1.4.0.

| Platform | Without AudioPlayer | With AudioPlayer | Increase |
| --- | ---: | ---: | ---: |
| Web | 357,870 B | 359,605 B | 1,735 B |
| iOS | 358,783 B | 360,878 B | 2,095 B |
| Android | 359,688 B | 361,797 B | 2,109 B |

## Preview

- [AudioPlayer](http://localhost:8081/components/audio-player)
- [Transcription with a player](http://localhost:8081/components/transcription/withaplayer)
- [AI room Voice card](http://localhost:8081/ai)
- [iOS preview](http://localhost:8790/ios?route=components/audio-player)
- [Android preview](http://localhost:8790/android?route=components/audio-player)
