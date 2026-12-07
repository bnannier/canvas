# Phase 24: Persona → `Persona`

| | |
|---|---|
| shadcn.io page | https://www.shadcn.io/ui/persona |
| shadcn.io facts | `plans/ai-chat/briefs/shadcn/persona.md` |
| Kind | New kit component |
| Canvas exports | `Persona`, `PersonaProps` |
| Tier and directory | atom, `src/atoms/persona/` (it composes only style-layer primitives and `react-native-svg`) |
| Docs page | `components/persona`, new |
| Depends on | none. Its docs entry is filed after `message-branch` and it joins the `c-conversation` card, which is ordering and not a dependency (DECISIONS.md section 9) |
| Unblocks | none |
| Size | L. One atom with no input, but a drawn illustration: five looping states, the change between them, five still poses, and the full tuning harness with evidence on three platforms |
| New capability needed | none. `react-native-svg` is already imported by kit atoms (`src/atoms/avatar/avatar.shared.tsx:3`, `src/atoms/spinner/spinner.styles.tsx:3`) and the loop primitive exists (`src/style/loop.tsx:432`) |

## 1. What the shadcn component does

Parts and anatomy:

- One element carries the image role. Inside it sit a ripple layer and a body layer, both hidden from assistive technology. Component owned.
- The body fills 72% of the box, and 86% when the box is under 56 px. Component owned.

Props:

- `state` picks one of five states: idle, listening, thinking, speaking, asleep. The default is idle. The app owns the value.
- `variant` picks one of six drawings: obsidian, halo, glint, command, mana, opal. The first four draw in the foreground colour, mana and opal in the primary colour. The app owns the value, and changing it needs no remount.
- `onReady` is called once on mount.
- `className` sizes the element. The default box is 64 px square (`size-16`).
- The root reflects the two choices as `data-state` and `data-variant`.
- A `--persona-ink` custom property overrides the ink of one persona, and overriding `--primary` on one persona recolours a primary variant.
- `aria-label` replaces the default name ("Assistant is thinking"). Once it is passed the name is the same in every state.

States and behaviour:

- Idle breathes. Listening shows ripples drawn inward. Thinking churns. Speaking pulses like a voice. Asleep is smaller and dimmer.
- A state change eases over 0.7 s, and over 1.4 s into asleep. The component owns the ease.
- Colours come from the theme's foreground and background. Mana and opal mix the primary with two neighbouring hues, 40 and 80 degrees away, computed with relative colour syntax, so a gray primary gives a gray persona.
- One looping CSS animation of 24 s moves one registered custom property, and every layer derives its motion from it. The listening rings have a keyframe of their own. No script runs per frame.
- A persona that is off screen is not drawn (`content-visibility: auto`). The page recommends a static avatar beside old replies.
- The app maps its own status onto the state: idle while waiting, listening while the microphone records, thinking from send to the first token, speaking while a reply streams or audio plays, asleep when the session is paused or closed. With the AI SDK that is `submitted` to thinking, `streaming` to speaking, anything else to idle.
- A browser without `@property` holds the drawing still and cuts between states.

Accessibility:

- The element has the image role and a name that says the state. The layers are hidden. The name is English, and `aria-label` is how an app localises it.
- A changed accessible name on an image is not announced, so the page tells the app to write the state into a polite live region beside the persona, as its voice chat demo does.
- Reduced motion is honoured: each state holds a still pose (the ripples as rings when listening, the sparks fixed when thinking, asleep smaller and dimmer) and a state change switches at once.
- The element is neither focusable nor interactive.

Composition and dependencies:

- The component is self-contained. The page relates it to Spinner and Avatar. Its demos use Button, Select and Badge, and the voice chat idea relates it to Speech Input and Audio Player.
- It needs no animation library, no canvas and no download. Installing it adds CSS: two keyframes, five `@property` rules and a utility class per layer.
- `useChat` from `@ai-sdk/react` and the recorder are in the examples only.
- The AI Elements equivalent plays Rive files and has load, error, play, pause and stop callbacks, which this version removed.
- Suggested sizes: `size-8` beside a message, `size-16` heading a chat panel, `size-24` to `size-32` for voice chat.

Unverified: what each of the six variants draws; the names of the two keyframes and the five custom properties; the five examples on the page have no readable names.

## 2. What Canvas has today

There is no Persona, and nothing in the kit draws a state illustration. The parts it is built from exist.

- **The loop primitive.** `createLoopChannel` makes a shared clock with a `period` and an optional `shape` (`src/style/loop.tsx:36-47`, `src/style/loop.tsx:98`). `LoopView` binds `opacity`, `scale`, `rotate`, `translateX` and `translateY` to a channel through `LoopTrack` records (`src/style/loop.tsx:159-164`, `src/style/loop.tsx:210-222`). Every transform component of one view must ride one channel with one offset (`src/style/loop.tsx:214-216`); opacity may ride another. On iOS and Android a channel is one linear `Animated.timing` inside `Animated.loop` on the native driver (`src/style/loop-native.ts:45-49`); on the web a view is a compiled CSS keyframe animation (`src/style/loop.tsx:322-380`). The header records why: a loop costs nothing on the JS thread (`src/style/loop.tsx:7-34`).
- **Loop shapes.** `thereAndBack` turns an easing into a seam-free out-and-back cycle and `keyframes` builds a cycle from points (`src/style/motion.ts:64-66`, `src/style/motion.ts:72-84`).
- **The shared-clock pattern.** Skeleton keeps one module-level channel, a use count, and plays or stops it from an effect (`src/atoms/skeleton/skeleton.shared.tsx:177-179`, `src/atoms/skeleton/skeleton.shared.tsx:192-198`). It renders a plain `View` when the loop is off or Reduce Motion is on (`src/atoms/skeleton/skeleton.shared.tsx:189-190`, `src/atoms/skeleton/skeleton.shared.tsx:200`).
- **One-shot transitions.** The kit runs a timed change as `Animated.timing` with `useNativeDriver: supportsNativeDriver`, a `duration` that is 0 under Reduce Motion and a completion callback (`src/organisms/drawer/drawer.shared.tsx:209-211`, `src/style/motion.ts:54`). `useReducedMotion` reads the live preference (`src/style/motion.ts:183-196`).
- **Svg drawing.** A radial bloom is a `RadialGradient` in user space with a stop at full and a stop at zero opacity (`src/molecules/card/card.brand.tsx:57-77`). The Svg sits in a hidden `View`, because React Native Web drops the accessibility props on an Svg, and a gradient id is per instance (`src/atoms/avatar/avatar.shared.tsx:230-250`, `src/atoms/avatar/avatar.shared.tsx:302`). An Svg is never the animated node: a static Svg sits inside an animated view (`src/atoms/spinner/spinner.styles.tsx:40-43`, `src/style/motion.ts:42-46`). The test stub of `react-native-svg` lists `Circle`, `Defs`, `RadialGradient` and `Stop` (`tools/rnw-preload.ts:100-109`).
- **Accent tokens.** `primary`, `primary-foreground`, `ring`, `glow` and the three `featured-*` colours are computed per palette and scheme (`src/style/tokens.ts:432-434`, `src/style/tokens.ts:443-444`, `src/style/tokens.ts:448-451`). `featured-middle` and `featured-end` are the fixed cyan and mint series (`src/style/tokens.ts:282-283`, `src/style/tokens.ts:291-292`), the hues the hand-off's Library hero drifts as radial orbs beside the accent (`tools/v4/handoff/Canvas v4.0.0 Library.dc.html`, lines 112 to 114).
- **A shared dim.** `platformDisabledDim` is the one dimmed opacity for a skin every platform shares (`src/style/ripple.ts:43-47`).
- **Label anatomy on a bare indicator.** Spinner takes its label as `children`, lays it out beside the ring or under it with `stacked`, and moves the role from the bare indicator to the labelled group (`src/atoms/spinner/spinner.shared.tsx:21-56`, `src/atoms/spinner/spinner.shared.tsx:115-116`, `src/atoms/spinner/spinner.shared.tsx:174-192`).
- **Image role and hiding.** QRCode pairs `accessibilityRole="image"` with `role="img"` (`src/atoms/qrcode/qrcode.shared.tsx:166-167`). Icon's `decorative` hides a glyph from assistive technology (`src/atoms/icon/icon.shared.tsx:102-107`).
- **Live regions.** The kit's pair is `accessibilityLiveRegion="polite"` with `aria-live="polite"` on a `Text` (`src/atoms/textarea/textarea.shared.tsx:362`, `src/molecules/alert/alert.shared.tsx:298-300`).
- **Sizing.** A hug root reads `useHugStyle` (`src/style/sizing.ts:150-153`, used at `src/atoms/badge/badge.shared.tsx:371`) and takes `LayoutStyle` (`src/style/sizing.ts:264`).

Why Persona is not an extension of Avatar:

- Avatar is a person's identity: a photo or initials on a hue disc derived from the name (`src/atoms/avatar/avatar.shared.tsx:99-111`, `src/style/identity-hue.ts:13-20`). Persona shows no identity. It shows what an assistant is doing.
- Avatar is a hand-off component held to pixel parity with `K.def('avatar')` (`src/atoms/avatar/avatar.styles.ts:8-15`, `tools/v4/handoff/cv-kit-controls.js:86`). A state axis, eight clocks and a cross-fade on it would put a state machine on a static reference component and add four states to every one of its parity checks.
- Avatar already has about twenty presentation booleans, a presence dot and an optional press (`src/atoms/avatar/avatar.shared.tsx:75-96`, `src/atoms/avatar/avatar.shared.tsx:132-134`). None of them means anything on an animated orb, and `listening` means nothing on a photo.
- Its sizes are discs of 20, 28, 40 and 56 (`src/atoms/avatar/avatar.shared.tsx:145`). Persona's box holds a body plus the room its halo and ripples move in, so the two size axes cannot share a table.

Why it is not an extension of Emblem: Emblem is a static tinted tile holding one Icon or a monogram, on a control glass pane (`src/atoms/emblem/emblem.shared.tsx:9-19`, `src/atoms/emblem/emblem.shared.tsx:183`). It has tones and sizes and no motion (`src/atoms/emblem/emblem.shared.tsx:24-62`). Persona paints its own light, takes no pane and has no icon.

Why it is not Spinner: Spinner is a progress indicator with the progressbar role and one revolving ring (`src/atoms/spinner/spinner.shared.tsx:174-192`). Persona is an image with five named states. It borrows Spinner's label anatomy and nothing else.

## 3. Conversion decisions

One look, the v4 one: an orb of accent light. The base is the accent, two radial blooms in the hero's cyan and mint turn inside it, a halo in the accent's glow sits behind it, rings in the accent's ring colour travel inward when it listens, and sparks in the accent's ink turn inside it when it thinks. The shadcn drawings are not copied.

What of the original cannot be reproduced, said plainly:

- **Parameter easing.** The original interpolates one registered custom property, so a state change bends the running motion. React Native has no animatable custom property. Canvas cross-fades two complete drawings for the length of the ease. During those 700 ms two drawings overlap.
- **Relative colour.** The original derives two neighbour hues from the primary at render time. Canvas uses the palette's existing tokens and adds no colour formula. In the cyan and mint palettes one bloom lands on the base hue (section 12).
- **Skipping off-screen work.** There is no cross-platform visibility primitive. `src/style/in-view.ts:1-12` fires once on scroll-in and cannot pause a loop. A mounted Persona animates wherever it is.
- **Blur.** The hand-off's orbs are blurred radial gradients. Canvas draws soft radial stops with no filter, because a blurred layer inside an animated view is not compositor-only on every platform.
- **Six variants.** One v4 look replaces them.

| shadcn.io | Canvas | Note |
|---|---|---|
| Root element with the image role | `Persona` root `View`, `accessibilityRole="image"` with `role="img"` | Only when it has no caption and is not `decorative` (section 6) |
| Ripple layer | Halo and Ripples layers of a scene | `react-native-svg` shapes inside `LoopView`s |
| Body layer | Body: a clipped disc with two Bloom layers and, when thinking, Sparks | Same |
| `state="idle"` | no state prop | The default |
| `state="listening"` | `listening` | Boolean |
| `state="thinking"` | `thinking` | Boolean |
| `state="speaking"` | `speaking` | Boolean |
| `state="asleep"` | `asleep` | Boolean. Precedence `asleep`, `speaking`, `thinking`, `listening` |
| `variant` (six looks, obsidian, halo, glint and command in foreground, mana and opal in primary) | dropped | The look is the v4 one. Section 12 records the open tone question |
| Variant change without remount | dropped | No variant |
| `onReady` | dropped | Nothing loads. An effect in the app runs at the same moment |
| `className` size, default 64 px; the element fills the box the class gives it | `small`, default, `large`: boxes of 28, 56, 112 | The kit's size booleans. HUG at its own box; no width prop |
| `data-slot="persona"`, `data-state`, `data-variant` | dropped | Tests read the role, the name and `testID` |
| `--persona-ink`, per-persona `--primary` | dropped | The palette comes from `ThemeProvider`; a nested provider recolours a subtree (`src/style/theme.tsx:188-191`) |
| `aria-label` | `accessibilityLabel` | Replaces the whole name. The app owns the state, so it passes the string for the current state |
| Default name per state | built-in English names, "Assistant is idle" through "Assistant is asleep" | Replaced by `accessibilityLabel`; with a caption the caption is read instead (section 6) |
| State change eases 0.7 s, 1.4 s into asleep | a cross-fade of two scenes with a pose ease, 700 ms and 1400 ms | Section 7 |
| Body 72% of the box, 86% under 56 px | the same fractions: bodies of 24, 40 and 80 | Section 5 |
| Foreground and background colours | dropped | No foreground variant |
| Mana and opal hue mixing by relative colour syntax | `primary`, `featured-middle`, `featured-end` | Existing tokens |
| A gray primary gives a gray persona | follows the tokens | An app `tokens` override recolours it |
| One 24 s CSS animation of a registered custom property | eight shared loop channels whose periods all divide 24 000 ms | The whole drawing repeats every 24 s |
| The listening rings' own keyframe | the `ripple` channel, three rings a third of a cycle apart | Section 7 |
| No script per frame | `LoopView` only: native driver, CSS keyframes | Opacity and transforms |
| `content-visibility: auto` | dropped | No equivalent. The docs give the same advice |
| Static avatar beside old replies | docs guidance: `Avatar` on old rows, one `Persona` on the live row | `persona.md` Do and Don't |
| App maps status to state | the same; documented, not built in | DECISIONS.md section 3 item 9 |
| AI SDK mapping (`submitted`, `streaming`) | a docs example passing `thinking` and `speaking` as values | No SDK import |
| Polite live region beside the persona | `children`: a caption the component owns, drawn as a polite live region | Section 6 |
| Layers hidden from assistive technology | every scene sits in one hidden `View` | Avatar's form |
| English name, `aria-label` to localise | `accessibilityLabel`, or a caption in the app's words | |
| `prefers-reduced-motion`: still poses, instant change | `useReducedMotion`: five still drawings, change in one frame | Section 7 |
| Not focusable, not interactive | no `Pressable`, no tab stop, no press prop | |
| Fallback without `@property` | dropped | The loop primitive runs on every supported platform |
| `@property`, CSS keyframes, relative colour, theme variables, media query | `LoopView`, `Animated.timing`, tokens, `useReducedMotion` | The browser mechanisms and their replacements |
| Self-contained; related to Spinner and Avatar | self-contained atom | Section 2 says why it extends neither |
| Demo Button, Select, Badge | the docs playground knobs | Not part of the component |
| Voice chat demo (Speech Input, Audio Player) | not built here | The docs page links `SpeechInput` and `AudioPlayer` once they exist |
| No animation library, canvas or download | none added | |
| CSS installed with the component (two keyframes, five `@property`, a class per layer) | dropped | Nothing to install |
| `@ai-sdk/react` `useChat` | dropped | Example only |
| Recorder | dropped | Example only |
| Rive callbacks of the AI Elements version | dropped | No Rive |
| Suggested sizes 32, 64, 96 to 128 | 28 beside a message, 56 heading a panel, 112 for voice | Section 12 |
| `PersonaState`, `PersonaVariant` types | not exported | Booleans replace both |

## 4. Canvas API

```ts
import type { ReactNode } from "react";
import type { LayoutStyle } from "../../style/sizing.js";

export interface PersonaProps {
  /**
   * State. The assistant hears the user: rings travel inward to the body.
   * Pass none of the four for idle, a slow breath. Precedence when several are
   * passed: `asleep`, `speaking`, `thinking`, `listening`.
   */
  listening?: boolean;
  /** State. The assistant is working on a reply: the body churns and sparks turn inside it. */
  thinking?: boolean;
  /** State. A reply is streaming or audio is playing: the body pulses like a voice. */
  speaking?: boolean;
  /** State. The session is paused or closed: smaller, dimmer and almost still. Wins over the other three. */
  asleep?: boolean;

  /** Size. A 28 point box, the size that fits a message's avatar gutter. */
  small?: boolean;
  /** Size. A 112 point box for a voice screen. Wins over `small`. The default box is 56. */
  large?: boolean;

  /**
   * The visible status caption ("Listening", "Thinking"). Persona owns its type and
   * its place beside the drawing, and renders it as a polite live region, so a
   * change of state is spoken on the web and Android. With a caption the drawing is
   * hidden from assistive technology and the caption is the name.
   */
  children?: ReactNode;
  /** Puts the caption under the drawing, centred, instead of beside it. */
  stacked?: boolean;

  /**
   * Hides the drawing from assistive technology. For a Persona that sits beside
   * text which already says the state, such as a message row. No effect with a caption.
   */
  decorative?: boolean;
  /**
   * Replaces the spoken name of a bare Persona. The default is "Assistant is idle",
   * "Assistant is listening", "Assistant is thinking", "Assistant is speaking" or
   * "Assistant is asleep". Pass the string for the current state to localise it.
   * Ignored with a caption, which is then the name.
   */
  accessibilityLabel?: string;

  /** Layout-only style for the root. Persona hugs its box. */
  style?: LayoutStyle;
  /** E2E hook forwarded to the root element. */
  testID?: string;
}

export declare function Persona(props: PersonaProps): ReactNode;
```

```tsx
<Persona />
<Persona thinking />
<Persona large stacked listening>Listening</Persona>

// The app owns the state. Values may be false.
<Persona small decorative thinking={status === "submitted"} speaking={status === "streaming"} />
```

Rules of the API:

- **Sizing nature: HUG.** The root is the box, or the box and its caption. It takes no width, and `style` is `LayoutStyle`.
- **State axis.** `stateOf(props)` is a first-match resolver in `persona.shared.tsx`: `asleep`, then `speaking`, then `thinking`, then `listening`, else `"idle"`. A paused session overrides everything. Output wins over work in progress, because an app that sets `thinking` on send and `speaking` on the first token may leave both on. Listening is the weakest signal.
- **Size axis.** `sizeOf(props)`: `large`, then `small`, else `"base"`, Spinner's order (`src/atoms/spinner/spinner.shared.tsx:69-73`). There is no `tiny`: at 20 the drawing has no room for a halo.
- The state booleans are values the app controls and may be passed `false` (DECISIONS.md section 3 item 4). The size and layout booleans are style booleans.
- No `variant`, no colour prop, no `onReady`, no press prop. No `description`: the caption is one short status word, and a second line belongs to the surface the Persona sits in.
- `Persona` sets no busy accessibility state. It is an image, and the row or thread that holds it carries `busy` (DECISIONS.md section 3 item 10).

## 5. Anatomy and look

Anatomy, back to front. The docs anatomy names four parts: Halo, Ripples, Body, Label.

1. **Halo.** A box-sized Svg with one `RadialGradient` circle in `glow`: full opacity from the centre to the body's edge, zero at the box edge.
2. **Ripples** (listening only). Three box-sized Svgs, each one stroked `Circle` in `ring`, inset by half its stroke.
3. **Body.** A `View` of the body diameter, centred, `borderRadius: 9999`, `overflow: "hidden"`, filled `primary`. The same circle radius Avatar and Spinner use (`src/atoms/avatar/avatar.shared.tsx:318`, `src/atoms/spinner/spinner.styles.tsx:137`).
4. **Bloom A and Bloom B**, inside the Body. Each is a body-sized Svg with one off-centre radial gradient that fades to transparent, in `featured-middle` and `featured-end`, in the form of Card's blooms (`src/molecules/card/card.brand.tsx:83-86`). Turning the layer about the body's centre makes the bloom orbit.
5. **Sparks** (thinking only), inside the Body. Three body-sized Svgs, each one small `Circle` in `primary-foreground`, off centre at its own radius.
6. **Label** (with `children`). The caption `Text`.

Layers 1 to 5 are one scene. A scene is absolutely positioned in the box, and all scenes sit inside one `View` hidden from assistive technology.

Measured geometry (2026-12-06). The later hand-off supersedes the original 28/56/112 avatar-based proposal throughout this phase. See [the desktop and phone measurements](../briefs/shadcn/measured/persona.md).

| Part | Reference | Canvas |
|---|---|---|
| Box | Sizes preview at both 1280 and 390: 32, 48, 64, 96 and 128 square. The default is 64. | The three API steps expose the measured minimum, default and maximum: 32, 64, 128. |
| Body | 86% for a box under 56 px, otherwise 72%, centered | 27.52, 46.08 and 92.16, centered |
| Insets and boundary | Scene fills the box; zero margin, padding and border | Same |
| Caption | Voice demo uses 14/20 regular muted text, 20 px below the orb; the sizes legend is 8 px below | Stacked status uses 14/20 regular muted with a 20-point gap. Inline uses the 8-point specimen gap. |
| Drawing | Six reference drawings | One v4 palette orb, as specified by the Canvas phase. |

The drawing's own numbers (bloom centres and radius, ring stroke, spark size and orbit, every amplitude and opacity) are not metrics. They are judged by eye, live in the tuning table and get their starting values in section 7.

Colours, all tokens, so all five palettes and both schemes follow without a branch:

| Layer | Token | Source |
|---|---|---|
| Body base | `primary` | `src/style/tokens.ts:432` |
| Bloom A | `featured-middle` | `src/style/tokens.ts:450` |
| Bloom B | `featured-end` | `src/style/tokens.ts:451` |
| Halo | `glow` (the accent at 50% dark, 40% light) | `src/style/tokens.ts:444`, `src/style/tokens.ts:271-274` |
| Ripples | `ring` (the accent at 35% dark, 28% light) | `src/style/tokens.ts:443` |
| Sparks | `primary-foreground` | `src/style/tokens.ts:434` |
| Caption | `foreground` | Spinner's label |
| Asleep dim | `platformDisabledDim()` as an opacity | `src/style/ripple.ts:43-47` |

Skins and platforms. No platform ships an assistant-presence control, so the look is the web look everywhere: `iosSkin = webSkin` and `androidSkin = webSkin`, as Avatar does (`src/atoms/avatar/avatar.styles.ts:56-57`). The skin holds the colour readers, the caption type and the dim. The entries inject no part, so Persona is not registered in `docs/src/core/platform-skins.ts` (the rule at `docs/src/core/platform-skins.ts:62`). The native machinery still applies: the loops run on the native driver.

Solid and glass. Persona paints its own light in every mode, as an identity disc does (`tools/materials/manifest.ts:13`). It mounts no `GlassSurface` and no `GlassPane`, and the tree under `<ThemeProvider glass>` is identical to the solid tree. Its materials role is `inherited`.

Docs record. Persona is not in the hand-off, so its section, spec and card are declared in `tools/v4/repository-components.ts` (`tools/v4/repository-components.ts:21-27`, `tools/v4/repository-components.ts:41-49`) and its platform row in `PLATFORM-REFERENCES.md` is `Shared` (section 8).

## 6. Behaviour

State machine. The component keeps one piece of state: which scenes are mounted.

| From | Event | To |
|---|---|---|
| resting(s) | resolved state becomes t | changing(s, t): scene t mounts above scene s and the transition of section 7 starts |
| changing(s, t) | the transition's completion callback reports `finished` | resting(t): scene s unmounts |
| changing(s, t) | resolved state becomes u | the running transition is stopped and set to its end, scene s unmounts, then changing(t, u) starts |
| any | Reduce Motion turns on | scenes render their still poses and the loop clocks are released; a later change is resting to resting in one frame |
| any | unmount | the running transition is stopped and the clocks are released |

At most two scenes are ever mounted. A change of size does not start a transition: the scenes re-render at the new box.

Keyboard:

| Keys | Effect |
|---|---|
| Tab · Shift+Tab | Skips Persona. It has no tab stop and no key handling |

Focus. Persona never takes focus and never moves it.

Pointer and touch. No hover, press or drag. The root sets `pointerEvents: "none"` on the drawing so a press reaches whatever the Persona overlaps. It needs no touch target.

Roles, names and announcements:

| Form | Root | Drawing | Caption |
|---|---|---|---|
| Bare | `accessibilityRole="image"`, `role="img"`, `accessibilityLabel` = the name | hidden (`aria-hidden`, `accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`) | none |
| `decorative` | no role, no name | hidden | none |
| With `children` | no role, no name | hidden | `Text` with `accessibilityLiveRegion="polite"` and `aria-live="polite"` |

- The name of a bare Persona is `accessibilityLabel`, else "Assistant is idle", "Assistant is listening", "Assistant is thinking", "Assistant is speaking" or "Assistant is asleep" for the resolved state.
- How state is announced. A changed name on an image is not spoken on any platform, which is the original's limit too. The announced form is the caption: on the web and Android its live region speaks the new text when the app changes it with the state. The app writes the words, with tense for state (DECISIONS.md section 3 item 10).
- iOS has no live region. VoiceOver reads the caption, or the bare name, when the user reaches it, and does not speak a change on its own. Section 12 gives the follow-up.
- Persona does not call `AccessibilityInfo.announceForAccessibility`. It is empty on the web and would repeat the live region on Android.
- In a message row the Persona is `decorative`: the row's own text says the state (`plans/ai-chat/briefs/foundation-api.md:823`).

## 7. Motion

Every moving thing is a `LoopView` track: opacity, scale or rotate. No layout property, colour, radius or Svg attribute is animated, and React renders nothing per frame. The state change is one `Animated.timing`.

### The clocks

Eight module-level channels, created once from the table and shared by every Persona on the screen. Each has a use count; a scene plays the clocks it binds from an effect and releases them on unmount, Skeleton's pattern (`src/atoms/skeleton/skeleton.shared.tsx:192-198`). Every period divides 24 000 ms, so the whole drawing repeats on the 24 s loop of the original, and a scene that mounts late joins in phase because a view mounted against a playing channel takes its delay from the channel's wall-clock start (`src/style/loop.tsx:27-30`).

| Clock | Period (ms) | Shape | Used by |
|---|---|---|---|
| `drift` | 24000 | linear | bloom orbit in idle, listening, speaking |
| `breath` | 4000 | `thereAndBack(Easing.inOut(Easing.ease))` | idle and listening body and halo |
| `sleep` | 8000 | `thereAndBack(Easing.inOut(Easing.ease))` | asleep body |
| `ripple` | 2400 | linear | listening rings. 2.4 s is the hand-off's `pulse` period (`tools/v4/handoff/Canvas v4.0.0 Templates.dc.html`, line 207) |
| `churn` | 3000 | linear | thinking blooms and spark orbits |
| `flicker` | 1500 | `thereAndBack(Easing.inOut(Easing.ease))` | thinking body and spark twinkle |
| `voiceSlow` | 960 | `thereAndBack(Easing.inOut(Easing.ease))` | speaking swell |
| `voiceFast` | 600 | `keyframes([[0, 0], [0.22, 1], [1, 0]])` | speaking beat and halo: a quick attack and a long decay |

A linear channel takes no `shape`, so the file never names `Easing.linear`, which the source rules reserve (`test/design-rules-source.test.ts:182-191`). No file of the component contains `Animated.loop(` or a numeric `duration:` literal (the 100 to 700 ms rule reads `duration:` followed by digits, `test/design-rules-source.test.ts:148-160`). No file contains a numeric `strokeWidth` either: the kit allows one icon stroke and flags any `strokeWidth` written as a number outside `src/charts/` (`test/design-rules-source.test.ts:107-118`), so the ring stroke is a table value under its own key (`ringStroke`) and is passed as `strokeWidth={drawing.ringStroke[size]}`.

Scene structure, which keeps one transform channel per view:

```
Scene
  Aura      Animated.View, transition opacity
    Halo    LoopView: scale and opacity
    Ring k  LoopView: scale and opacity          (listening)
  Figure    Animated.View, transition opacity
    Swell   LoopView: scale
      Beat  LoopView: scale                       (speaking)
        Disc  View, clipped circle in primary
          Bloom A, Bloom B   LoopView: rotate
          Spark k            LoopView: rotate and opacity   (thinking)
```

### The five states

Starting values. The harness settles them, and the settled values are the table. Tracks read `[from, to]` over the clock's 0 to 1; a rotation reads degrees.

**Idle: breathing.**

| Layer | Moves | Clock | Track | Offset |
|---|---|---|---|---|
| Swell | scale | `breath` | 1 to 1.04 | 0 |
| Halo | scale | `breath` | 0.82 to 0.9 | 0 |
| Halo | opacity | `breath` | 0.35 to 0.6 | 0 |
| Bloom A | rotate | `drift` | 0 to 360 | 0 |
| Bloom B | rotate | `drift` | 360 to 0 | 0.5 |

**Listening: ripples drawn inward.**

| Layer | Moves | Clock | Track | Offset |
|---|---|---|---|---|
| Swell | scale | `breath` | 1 to 1.02 | 0 |
| Halo | scale | `breath` | 0.82 to 0.86 | 0 |
| Halo | opacity | `breath` | 0.25 to 0.4 | 0 |
| Ring 1, 2, 3 | scale | `ripple` | 1 to the body fraction (box edge to body edge) | 0, 1/3, 2/3 |
| Ring 1, 2, 3 | opacity | `ripple` | 0 at 0, 0.9 at 0.25, 0 at 1 | 0, 1/3, 2/3 |
| Bloom A, Bloom B | rotate | `drift` | as idle | 0, 0.5 |

A ring is invisible at both ends of its cycle, so the sawtooth wrap of the linear clock (`src/style/loop.tsx:384-388`) is never seen.

**Thinking: churning.**

| Layer | Moves | Clock | Track | Offset |
|---|---|---|---|---|
| Swell | scale | `flicker` | 1 to 1.03 | 0 |
| Halo | scale | `flicker` | 0.82 to 0.88 | 0 |
| Halo | opacity | `flicker` | 0.35 to 0.55 | 0 |
| Bloom A | rotate | `churn` | 0 to 360 | 0 |
| Bloom B | rotate | `churn` | 720 to 0 | 0 |
| Spark 1, 2, 3 | rotate | `churn` | 0 to 360, 360 to 0, 0 to 360 | 0, 1/3, 2/3 |
| Spark 1, 2, 3 | opacity | `flicker` | 0.35 to 1 | 0, 1/3, 2/3 |

The sparks orbit at 0.3, 0.45 and 0.6 of the body radius.

**Speaking: a voice-like pulse.**

| Layer | Moves | Clock | Track | Offset |
|---|---|---|---|---|
| Swell | scale | `voiceSlow` | 1 to 1.06 | 0 |
| Beat | scale | `voiceFast` | 1 to 1.08 | 0 |
| Halo | scale | `voiceFast` | 0.86 to 1 | 0 |
| Halo | opacity | `voiceFast` | 0.55 to 1 | 0 |
| Bloom A, Bloom B | rotate | `drift` | as idle | 0, 0.5 |

Swell and Beat are nested, so the body's scale is their product. 960 and 600 share no short common period: the pulse repeats every 4.8 s, which reads as speech and not as a metronome. The largest body scale is 1.145, inside the box at every size (0.86 times 1.145 is under 1).

**Asleep: dimmed.**

| Layer | Moves | Clock | Track | Offset |
|---|---|---|---|---|
| Swell | scale | `sleep` | 1 to 1.02 | 0 |
| Bloom A, Bloom B | none | none | fixed at 0 and 180 degrees | none |
| Halo | none | none | not drawn | none |

Smaller and dimmer are not part of the scene. They are the pose, below.

### The change between states

- **Machinery.** One `Animated.Value` per transition, 0 to 1, run by `Animated.timing` with `useNativeDriver: supportsNativeDriver`, Drawer's form (`src/organisms/drawer/drawer.shared.tsx:209-211`). The same code runs on the three platforms, so the shell reads no platform.
- **Fade-over.** The incoming scene mounts above the outgoing one. Its Aura and Figure take the value as opacity. The outgoing Aura takes the value inverted (`interpolate` 1 to 0). The outgoing Figure stays opaque underneath, so the body never turns translucent and the page never shows through it. At 1 the outgoing scene unmounts.
- **Pose.** One `Animated.View` wraps the scene stack and carries a second value: 0 awake, 1 asleep. It maps to scale 1 to `asleepScale` (0.86) and opacity 1 to the skin's dim. The dim lives here because a scene that fades over another cannot also be half transparent.
- **Durations.** `settle` 700 ms for every change, `settleAsleep` 1400 ms into asleep, from the facts file. Both live in the table and are read as `duration: reduced ? 0 : PERSONA_MOTION.settle`. Easing `Easing.inOut(Easing.ease)`.
- **Group opacity.** Aura, Figure and the pose wrapper set `needsOffscreenAlphaCompositing`, so overlapping layers fade as one image on Android. Section 12.
- **A change during a change** follows the state machine of section 6: the running one ends at once.

### Reduce Motion

No clock is played and no scene renders a `LoopView`: each layer is a plain `View` with a fixed opacity and transform, Skeleton's form (`src/atoms/skeleton/skeleton.shared.tsx:200`). A state change takes one frame. The five stills are different drawings, not one drawing at five phases:

| State | Body scale | Halo (scale, opacity) | Rings | Sparks | Pose |
|---|---|---|---|---|---|
| idle | 1 | 0.82, 0.45 | none | none | awake |
| listening | 1 | 0.82, 0.3 | two, at scale 1 and 0.86, opacity 0.5 and 0.9 | none | awake |
| thinking | 1 | 0.82, 0.45 | none | three, at 0, 120 and 240 degrees, opacity 1 | awake |
| speaking | 1.12 | 1, 1 | none | none | awake |
| asleep | 1 | not drawn | none | none | asleep: 0.86 and the dim |

### The tuning table

`src/atoms/persona/persona.motion.ts` holds `PERSONA_MOTION` and nothing else (DECISIONS.md section 7, `plans/ai-chat/DECISIONS.md:478-487`): `clocks`, `voice` (the `voiceFast` points), `settle`, `settleAsleep`, `asleepScale`, `drawing` (bloom centres, radius and fade; `ringStroke` per size; spark radius per size and the three orbits), one record per state with the tracks above, and `stills`. No public prop reads it. The skin module is not a tuning source.

### Tuning harness

Persona's states are judged by eye, so the whole procedure applies (`plans/ai-chat/DECISIONS.md:488-492`).

1. **Reference first.** Record the original's five states and two changes (idle to thinking, speaking to asleep) from the shadcn.io page with the tuning-harness skill's recorder. The capture is temporary and local and is never committed. It is the reference for the character of the motion only; the drawing and the colours are Canvas's.
2. **Card.** Add `### persona-states` under `## References` in `tools/native/liquid-motion.md` (the section's rule is at `tools/native/liquid-motion.md:860-868`) and a `references` entry in `.tuning-harness.json` with the keys every entry there has (`name: "persona-states"`, `what`, `run`, `strips`, `card: "tools/native/liquid-motion.md#persona-states"`) and `"strips": []`, as the prose card `claude-desktop-chat` has, because the captures are never committed. The card's items, from the facts file:
   1. Idle breathes: slow, continuous, no stop.
   2. Listening: rings travel inward to the body, never outward.
   3. Thinking: the inside of the body turns visibly faster than in idle, and sparks move in it.
   4. Speaking: the pulse is irregular like a voice, not a steady beat.
   5. Asleep: smaller, dimmer, almost still.
   6. A state change eases over 0.7 s and into asleep over 1.4 s, with no cut, no flash and no see-through body.
   7. No seam anywhere in 24 s.
   8. Under Reduce Motion: five still drawings that can be told apart, and a change in one frame.
   9. The five palettes in both schemes draw from the accent.
   10. At 28 points each state still reads.
3. **Harness route.** `/testing/persona`, the inner loop: the five states at the three sizes, a control that steps and a control that jumps between states, a live Reduce Motion readout, palette and scheme drivers, and one row of twelve small Personas for the shared clocks.
4. **Config.** In `.tuning-harness.json` add `src/atoms/persona/persona.motion.ts` to `sources` and `/testing/persona` to `harness.routes`.
5. **Evidence.** Rows in a new section of `tools/native/liquid-motion.md`, in the version 2 columns (`tools/native/liquid-motion.md:1329-1337`): harness rows while tuning, then shipped-surface rows on `/components/persona` for the web (dark and light, violet and one other palette), the iOS simulator and the Android emulator, each recorded for a full 24 s and across both changes. `matches` is written only on a shipped-surface row, from a blind comparison with the card. A card item that cannot be matched goes to the owner as a decision.

## 8. Work breakdown

Phases land in number order, so `message-branch` is filed and the `c-conversation` card exists.

1. **Table.** Create `src/atoms/persona/persona.motion.ts` with `PERSONA_MOTION` (section 7).
2. **Logic.** Create `src/atoms/persona/persona.logic.ts`, pure and kit-internal: `BOX` and `bodyDiameter(size)`; the default names; `tracksFor(state, size)` returning track descriptors that name a clock by key; `stillFor(state, size)`. It imports the table and no React Native.
3. **Scene.** Create `src/atoms/persona/persona.scene.tsx`, kit-internal: the eight channels built from `PERSONA_MOTION.clocks`, their use counts and the hook that plays and releases them; the layer components (Halo, Ring, Disc, Bloom, Spark), each a hidden `View` holding one Svg, with gradient ids from `useId` plus the scene key; `PersonaScene`, which renders `LoopView`s from `tracksFor`, or plain `View`s from `stillFor` when motion is reduced. It exports the channel record for tests. Import only names the stub lists (`tools/rnw-preload.ts:100-109`). Each ring's `strokeWidth` reads `PERSONA_MOTION.drawing.ringStroke`, never a number (section 7).
4. **Shell.** Create `src/atoms/persona/persona.shared.tsx`: `PersonaProps`, the exported resolvers `stateOf` and `sizeOf`, `PersonaSkin`, and `createPersona(skin)`. It owns the state machine, the two `Animated.Value`s, the roles and names of section 6, the caption layout (Spinner's row and column, `src/atoms/spinner/spinner.shared.tsx:115-116`), `useHugStyle` on the root and the anatomy parts through `useAnatomyPart` (`src/style/anatomy.tsx:90`), each on a plain host `View` of the newest scene (the rule at `src/atoms/spinner/spinner.shared.tsx:186-188`): Halo on the halo's host, Ripples on one plain `View` that wraps the three rings, Body on the disc's host, Label on the caption `Text`. `stateOf` and `sizeOf` are the only first-match chains on props in the directory: any other `if (p.x) return` chain or ternary chain on props is a resolver site that `test/axes.test.ts` requires in the registry (`tools/axes/resolver-sites.ts:1-15`), so the box and body sizes are looked up by the resolved size key. No module in the directory may read `Platform.OS` or import a platform file (`test/design-rules-shells.test.ts:28-41`, `test/design-rules-shells.test.ts:115-128`).
5. **Skin.** Create `src/atoms/persona/persona.styles.ts`: `webSkin` with the colour readers of section 5, the caption type and `dim: platformDisabledDim()`; `iosSkin = webSkin` and `androidSkin = webSkin`.
6. **Entries.** Create `persona.tsx`, `persona.ios.tsx` and `persona.android.tsx`, three thin entry files: each exports `Persona = createPersona(<skin>)` with its JSDoc, and `persona.tsx` exports the type.
7. **Barrel.** Add `export * from "./persona/persona.js";` to `src/atoms/index.ts`, in alphabetical place between the `pagination` line and the `popover` line (`src/atoms/index.ts:22-23`).
8. **Docs page.** Create `src/atoms/persona/persona.md` in Spinner's section order (`## Usage`, `## Variants`, `## Do & Don't`): variants Listening, Thinking, Speaking, Asleep, Small, Large, With caption, Stacked, Decorative in a message (a `Message` whose `avatar` is `<Persona small decorative thinking />`), Follows a chat status (the two state values from one `status` string). Do: one live Persona per thread, on the newest reply. Don't: a Persona on every old row, where an `Avatar` belongs; a hand-composed caption beside it.
9. **Docs registry.** `docs/src/core/data/components.ts`: add `{ slug: "persona", name: "Persona", category: "Atoms" },` directly after the `message-branch` row and before the `flow-editor` row (`docs/src/core/data/components.ts:11`). No `stageAlign`: the default centres a naturally sized atom (`docs/src/core/data/types.ts:20-26`).
10. **Nav.** `docs/src/data/nav.config.json`, the "Surfaces & data" group, after the `message-branch` entry and before `board` (`docs/src/data/nav.config.json:498-502`): `{ "slug": "persona", "label": "Persona", "icon": "sparkles" }`. `sparkles` is a kit glyph (`src/atoms/icon/icon.glyphs.ts:1697`).
11. **Live scope.** `docs/src/core/live-scope.ts`: add `Persona` to the kit import and to the scope object, where `Spinner` is (`docs/src/core/live-scope.ts:88`).
12. **Repository component.** In `REPOSITORY_COMPONENTS` (`tools/v4/repository-components.ts:41-49`), directly after the `message-branch` entry and before `"flow-editor"`:

    ```ts
    persona: {
      section: "Surfaces & data",
      after: "message-branch",
      props: "PersonaProps",
      tier: "atom",
      spec: {
        k: "children=Listening;@State:listening|-|thinking|speaking|asleep;@Size:-|small|large;stacked?;decorative?",
        an: ["Halo", "Ripples", "Body", "Label"],
        kb: "none",
      },
    },
    ```

    The State axis starts on `listening` (an axis starts on its first option, `docs/src/ui/detail/knobs.ts:72-76`) so the page's first drawing shows all four parts. `-` is idle. `kb: "none"` is the hand-off's empty table, so `REPOSITORY_KEYBOARD` gains no row. No `w`: anything but `"fill"` is a hug page (`tools/v4/derive-detail-specs.ts:290`). No `st`: there is no hover, focus or disabled state.
13. **Showcase card.** In `REPOSITORY_CARDS`, on the `c-conversation` card (declared in `plans/ai-chat/phases/03-message-scroller.md:1001-1008`), append `"persona"` to `links` and `"Persona"` to `groupNames`. In `ConversationCard` in `docs/src/sections/data.tsx`, phase 05 wraps every reply row in a `Message` with an `Avatar small` (`plans/ai-chat/phases/05-message.md:571-574`), and phase 03's demo reads `value` and `active` from `useShowcaseDemo` (`plans/ai-chat/phases/03-message-scroller.md:1027-1028`). Add `Persona` to the kit import and, on the last reply row of `CONVERSATION_TURN` only, pass `<Persona small decorative speaking={active && value < 3} />` as the avatar in place of the `Avatar` (the value the scroller's `streaming` reads). Every other row keeps its `Avatar`, which is this page's own Do: one live Persona on the newest reply. Both are 28 points, so the row does not move. Nothing else in the card changes.
14. **Platform reference.** `PLATFORM-REFERENCES.md`, beside the chat row: `| persona | Shared | Built | (none: iOS has no assistant-presence control; Siri's edge glow and orb are system surfaces an app cannot place) | (none: Material 3 has no assistant-presence or voice-state component; its loading indicator shows progress, not a state) | [persona (Web)](https://www.shadcn.io/ui/persona) (shadcn.io Persona: the behaviour reference; the drawing is the v4 accent orb) |`.
15. **Public API.** `tools/api/manifest.ts`, in the form of Spinner's rows (`tools/api/manifest.ts:126-127`): `Persona: { kind: "component", docs: "components/persona" }` and `PersonaProps: { kind: "type", docs: "components/persona" }`. Then `bun run check:api --write-snapshot` and `bun run check:api`.
16. **Materials.** `tools/materials/manifest.ts`, in the form of Spinner's entry (`tools/materials/manifest.ts:51`): `{"name": "Persona", "tier": "atoms", "family": "persona", "docsRoute": "components/persona", "roles": ["inherited"], "target": "I state illustration: an accent orb painted like an identity disc in every mode.", "unpaintedVariants": "No pane, wash or rim in any state; the caption is ink in content.", "verification": ["inherited-composition", "semantic-state"]}`.
17. **Interactions.** `tools/interactions/registry.ts`: add `"persona"` to `inventory` (`tools/interactions/registry.ts:3-6`) and one evidence row: `{ id: "persona-live-caption", components: ["persona"], layer: "unit-web", file: "test/persona.test.tsx", test: "a caption is a polite live region and the drawing beside it is hidden" }`.
18. **State recipes.** `e2e/support/state-recipes.ts`, in the form of Spinner's (`e2e/support/state-recipes.ts:2231`): `persona: { static: true, reason: "A state illustration: it takes no input." },`. Persona does not import `useHover`, so the hover list at `tools/audit/state-recipes.test.ts:152` is unchanged.
19. **Audit plan.** `tools/audit/plan-specifics.ts`: `{ slug: "persona", families: ["feedback", "media-identity"], native: "shared", specifics: ["state precedence asleep, speaking, thinking, listening; none is idle", "sizes large over small", "the caption is a live region and hides the drawing", "five still drawings under reduced motion", "one shared set of clocks; nothing renders per frame"] }` (the families at `tools/audit/plan-specifics.ts:12-25`).
20. **Axes.** `tools/axes/registry.ts`: import `stateOf as personaState, sizeOf as personaSize` from `../../src/atoms/persona/persona.shared.tsx` beside the Spinner import (`tools/axes/registry.ts:61`), and add, in the form of `Spinner.size` (`tools/axes/registry.ts:384`): `subject({ id: "Persona.state", components: ["Persona"], pages: ["persona"], resolver: "src/atoms/persona/persona.shared.tsx#stateOf", members: ["asleep", "speaking", "thinking", "listening"], resolve: personaState })` and `subject({ id: "Persona.size", components: ["Persona"], pages: ["persona"], resolver: "src/atoms/persona/persona.shared.tsx#sizeOf", members: SIZES_LARGE_FIRST, resolve: personaSize })`. Then `bun run axes:record`.
21. **Harness.** Create `smoke/src/testing/persona.tsx` (`PersonaBody`), `smoke/src/app/testing/persona.tsx` and `docs/src/app/(home)/testing/persona.tsx` in the form of the FlowEditor trio (`docs/src/app/(home)/testing/flow-editor.tsx:1-11`), and add `{ route: "/testing/persona", title: "Persona", description: "Five states, the change between them and the still poses" }` after the last row of `smoke/src/catalog/journeys.ts` (`smoke/src/catalog/journeys.ts:15` is the model). `tools/native/shared-fixtures.test.ts` holds them together: the smoke body may import only `react` and `@nannier/canvas` (`tools/native/shared-fixtures.test.ts:12-30`), the smoke route must import it (`:32-33`), and the journeys list must equal the fixture list (`:47-50`). The docs route is checked only for the fixtures named at `:35`, so add `"persona"` to that array after `"flow-editor"`. Then the card, the config and the evidence rows of section 7.
22. **Tests.** Section 10.
23. **Generated references.** `bun run v4:specs`, `bun tools/v4/derive-showcase.ts` (the card change of step 13), `bun run docs:gen` and `bun run agent-docs:gen`, the order of DECISIONS.md section 9.
24. **Size.** Build and measure the three bundles against `JS_MAX_GZIP` (`scripts/check-size.ts:153`). Raise it only if the kit crosses it, with the measured figures in the file's own comment form. `NAMED_IMPORT_BUDGETS` is untouched.
25. **Changeset.** Create `.changeset/persona.md`, `"@nannier/canvas": minor`: "Add Persona, a new public atom: an animated presence for an assistant with five states (idle, listening, thinking, speaking, asleep) in three sizes. It draws in the active palette's accent, runs on shared compositor loops, eases between states, holds a still drawing per state under Reduced Motion, and can carry a caption that announces the state. Minor justification: one new public component (Persona) with its type (PersonaProps), which conversation and voice screens place beside a reply or at the head of a panel."
26. **Verify** (section 10) and commit with the repository's author identity.

## 9. Chat integration

Nothing in Chat changes in this phase. Chat does not import Persona, and no Chat prop or `ChatMessageData` field is added.

A Persona reaches a thread as a `body` row (DECISIONS.md section 4.7, `plans/ai-chat/DECISIONS.md:397-403`), for example the waiting row of a voice turn:

```tsx
{ id: "presence", role: "assistant", content: "", body: <Persona thinking>Thinking</Persona> }
```

The existing node slots also accept one with no change to their types: a message's `providerIcon` (`src/organisms/chat/chat.shared.tsx:80`), `pendingIcon` (`src/organisms/chat/chat.shared.tsx:131`) and `emptyState` (`src/organisms/chat/chat.shared.tsx:133`) are `ReactNode`s, and `Message`'s `avatar` is one too (`plans/ai-chat/briefs/foundation-api.md:710`). This phase changes none of them and none of their defaults.

## 10. Tests and verification

**`test/persona.test.tsx`** (a new file, web entry, inside `ThemeProvider`):

- State: `asleep speaking thinking listening` together resolves to asleep; each pair resolves by the precedence; none is idle; a `false` value is off.
- Size: `large small` together is the 112 box; the three boxes and the three body diameters.
- Bare: the root has the image role and the default name of each state; `accessibilityLabel` replaces it; the drawing is hidden.
- `decorative`: no role, no name, the drawing hidden.
- Caption, titled exactly "a caption is a polite live region and the drawing beside it is hidden": the `Text` carries `aria-live="polite"`, the root has no image role, and a re-render with a new state and caption changes the text in place.
- `stacked` puts the caption in the column layout.
- Nothing is focusable: no tab stop and no button or link role in the tree.
- Change: after a new state two scenes are mounted; when the timing completes one is; a second change before completion still leaves at most two.
- Reduce Motion (the spy of `test/reduced-motion.test.tsx:20`): no node carries an animation, the five stills serialise to five different trees, and a change leaves one scene at once.
- Shared clocks: two Personas in one state share one compiled animation (the rule `test/loop.test.tsx:216` pins for the primitive); the channels play while one is mounted and stop after the last unmounts.
- Materials: the tree under `<ThemeProvider glass>` equals the solid tree and holds no material node.

**`test/persona-logic.test.ts`** (a new file):

- Every clock period divides 24 000.
- Every track has a rising input range from 0 to 1. A scale or opacity track on a linear clock ends where it starts or is zero-opacity at both ends, and a rotation spans a multiple of 360, so nothing seams.
- For every state and size the body diameter times the largest scale, and the halo's largest scale, stay inside the box.
- `stillFor` differs for every pair of states.

**`test/persona-look.test.ts`** (a new file): for both schemes and the five palettes, the skin reads `primary`, `featured-middle`, `featured-end`, `glow`, `ring` and `primary-foreground` from `colorsFor`, and the body holds 3:1 against `background` with `contrastRatio` (`src/style/color.ts:179`).

**Existing suites to extend.** `test/skins-smoke.test.tsx`: `{ name: "Persona", dir: "atoms/persona", file: "persona", props: { listening: true }, children: "Listening" }` in the form of Spinner's row (`test/skins-smoke.test.tsx:168`). `test/anatomy-parts-data.test.tsx`: `<Persona listening>Listening</Persona>` registers `["Body", "Halo", "Label", "Ripples"]`, in a case beside Chat's (`test/anatomy-parts-data.test.tsx:52-58`), with `Persona` imported from `../src/atoms/persona/persona.tsx` beside the other imports.

**Focused commands.**

```bash
bun test ./test/persona.test.tsx ./test/persona-logic.test.ts ./test/persona-look.test.ts
bun test ./test/skins-smoke.test.tsx ./test/anatomy-parts-data.test.tsx ./test/axes.test.ts ./test/loop.test.tsx
bun test ./test/design-rules-shells.test.ts ./test/design-rules-source.test.ts
bun test ./test/docs-showcase.test.ts ./test/docs-library.test.ts ./test/detail-presentation.test.ts ./test/docs-platform-content.test.ts
bun test ./tools/audit/state-recipes.test.ts ./tools/native/shared-fixtures.test.ts
bun run check:api && bun run check:materials && bun run check:interactions && bun run v4:specs:check
bun run check:docs-components
bun run --cwd docs check:skins && bun run --cwd docs check:nav
bun run typecheck && bun run --cwd docs typecheck
```

Once: `bun run docs:gen:check`, `bun run agent-docs:gen:check`, the build and `bun run check-size`. No CI run.

**By eye**, at `/components/persona`, the `c-conversation` card on the Data page and `/testing/persona`:

| What | Where |
|---|---|
| Each state for a full 24 s, no seam | web, iOS simulator, Android emulator |
| Idle to thinking, thinking to speaking, speaking to asleep, asleep to idle; then three changes in one second | all three |
| The five still drawings, and Reduce Motion toggled while a state runs | all three |
| The five palettes in dark and light | web |
| Solid and glass, which must match | web and iOS |
| 28, 56 and 112, bare, with a caption, stacked | all three |
| A caption change read by a screen reader | web (VoiceOver or NVDA), Android (TalkBack); iOS to confirm the documented limit |
| Twelve small Personas scrolling in a list, frame rate held | iOS and Android |
| 390 and 1440 wide, and a right-to-left run for the caption's side | web |

The report ends with the Preview block for `components/persona`.

## 11. Acceptance criteria

- [ ] `Persona` and `PersonaProps` are exported from `@nannier/canvas`; the logic, scene and motion modules are not public.
- [ ] The API has no string enum, no colour prop, no `variant`, no press prop and no `style` beyond `LayoutStyle`.
- [ ] State resolves `asleep`, `speaking`, `thinking`, `listening`, else idle. Size resolves `large`, `small`, else 56.
- [ ] Each state is the drawing of its table in section 7, built only from `LoopView` opacity, scale and rotate tracks.
- [ ] Every Persona shares one set of clocks, which play only while one is mounted, and React renders nothing per frame.
- [ ] A state change fades the new drawing over the old in 700 ms, 1400 ms into asleep, with the body never see-through, and at most two drawings mounted.
- [ ] Under Reduce Motion no loop runs, each state is its own still drawing, and a change takes one frame.
- [ ] Every colour is a token; the five palettes and both schemes need no branch.
- [ ] A bare Persona is an image named for its state; `decorative` hides it; a caption is a polite live region and hides the drawing. Nothing is focusable.
- [ ] One look on the web, iOS and Android; no material node in solid or glass; `PLATFORM-REFERENCES.md` has the `Shared` row.
- [ ] `PERSONA_MOTION` in `src/atoms/persona/persona.motion.ts` is the only place the drawing's judged numbers live; that file is the tuning source; the card, the harness route, the config and the harness and shipped-surface evidence rows exist.
- [ ] `components/persona` renders with its playground and anatomy; `persona` is declared after `message-branch` and before `flow-editor` in `REPOSITORY_COMPONENTS` and `ENTRIES`; `c-conversation` links it.
- [ ] API, materials, interactions, state recipes, audit plan and axes registries each have their entry and their check passes.
- [ ] The focused commands of section 10 pass; the changeset is a minor naming only `@nannier/canvas`.

## 12. Risks and open questions

1. **One look instead of six variants.** Recommended: ship the one v4 look. A foreground-ink form is the only variant with a plausible use (a monochrome product), and it would be a `neutral` tone boolean reading `foreground` and `muted-foreground`. Add it when an app asks, not now.
2. **Sizes.** 28, 56 and 112 replace the original's suggested 32, 64 and 96 to 128. 28 and 56 are hand-off Avatar discs, so a Persona and an Avatar swap in one slot; 112 is not a hand-off avatar metric and is a new size (DECISIONS.md section 6 asks for it to be named here). Recommended: accept 112 as twice the 56 disc. The alternative is the original's 64 default, which lines up with nothing in the kit.
3. **`settleAsleep` is 1400 ms.** The 100 to 700 ms rule covers functional transitions (`test/design-rules-source.test.ts:148-160`), and its check reads only literal `duration:` numbers, so it does not see a table value. Recommended: keep 1400 as part of the illustration, named in the table. If the owner reads it as a functional transition, set it to 700.
4. **Cyan and mint palettes.** `featured-middle` is hue 205 and `featured-end` hue 165 in every palette (`src/style/tokens.ts:282-283`), so in the cyan palette Bloom A, and in the mint palette Bloom B, sits on the base hue and differs from it in lightness only. Judge both in the harness. If the churn does not read, the fix is two palette-relative hues (the accent's hue plus 40 and plus 80, as the original mixes them), which are new tokens and an owner decision. Recommended: ship on the existing tokens.
5. **The change is a cross-fade, not a bend of the running motion.** Two bodies of slightly different scale overlap for the length of the ease and can show a soft double edge. The harness judges it against card item 6. If it shows, shorten nothing: bring the two states' Swell amplitudes closer.
6. **iOS speaks no state change.** VoiceOver has no live region, the same limit Alert and Textarea have today. A fix exists inside the kit's rules: `AccessibilityInfo.announceForAccessibility`, the call two kit modules already make (`src/charts/shared/chart-inspect.tsx:126`, `src/organisms/drag-drop/drag-drop.shared.tsx:228`). Recommended: ship without it; not in this plan. If it is added, it takes the form phases 23, 34, 35 and 39 use: a `persona.accessibility.ts` listed in `PLATFORM_MECHANISMS` (`test/design-rules-shells.test.ts:100-113`) that calls `AccessibilityInfo.announceForAccessibility` on iOS only, so Android's live region does not speak twice.
7. **No pause off screen.** A Persona in a long `ScrollView` animates while hidden. On the native driver and as CSS keyframes that is cheap, not free. The docs say one live Persona per thread. Not measured.
8. **Android group opacity.** No kit source sets `needsOffscreenAlphaCompositing` today, so its cost and its effect on a view that holds natively driven children are unverified. Without it the incoming scene's blooms and base fade as separate layers and the mix is slightly wrong for 700 ms. Check on a device before the evidence row.
9. **The caption is owned by Persona.** The original tells the app to write a live region beside the component. Canvas puts the text through the component ("Components own their label anatomy"). An app that already has a status line of its own passes `decorative` and no caption.
10. **Precedence.** `asleep`, `speaking`, `thinking`, `listening` is this phase's choice; the original has one value and no conflict. An app with barge-in that wants listening to win while audio plays passes `speaking={false}`.
11. **Light scheme.** `ring` is the accent at 28% and `glow` at 40% on a light page (`src/style/tokens.ts:271-274`). If the rings do not read at 28 points, stroke them in `primary` and keep the opacity track. A by-eye call, recorded in the evidence row.
12. **Asleep is dim by design.** At the shared dim the body can fall under 3:1 against the page. The state is carried by the name or the caption, never by the dimness alone.
13. **Web transition driver.** On the web the 700 ms fade runs on Animated's JS driver, as Drawer's does. It is one opacity per frame for under a second, and the loops stay CSS.
14. **Bundle size.** Estimated at 3 to 4 KB gzip per platform build (tables, eight channels, five layer components). An estimate until step 24 measures it.
15. **The showcase scene.** Step 13 swaps one `Avatar` for a Persona on the newest reply row, in a line, as DECISIONS.md section 9 allows a joining phase. Phases 06 to 23 also edit that scene; if the reply rows no longer carry an `avatar` when this phase lands, the step adds only the link and the group name and leaves the scene, which is the same rule.
16. **Own state words.** Rule 1.4 of the authoring rules keeps `running` for a unit of work and `streaming` for content still arriving, and allows a word of the component's own only when none fits. `listening`, `thinking`, `speaking` and `asleep` are kept: `speaking` also covers audio playing, which is not content arriving, and `thinking` is the wait before the first token, which is neither a run the app tracks nor a stream. Because Persona does not take `running` or `streaming`, it sets no busy state (section 4); the row or thread carries it.

Not verified while planning: nothing was built, run or measured. The starting values of section 7 are untested numbers. Not checked: how the docs anatomy view treats a part only one state renders (step 12 avoids the question by starting on `listening`); whether a clipped disc with rotating Svg children clips cleanly on Android at 28 points; whether twelve Personas hold frame rate on a low-end Android device; the original's per-variant drawings, which the facts file also marks unverified.
