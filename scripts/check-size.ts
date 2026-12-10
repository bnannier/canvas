import { readdir, readFile, mkdtemp, mkdir, cp, copyFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { tmpdir } from "node:os";
import { gzipSync } from "node:zlib";
import type { BuildOptions } from "esbuild";

const ROOT = join(import.meta.dir, "..");

// Core (component + pattern + token) CSS budget.
const CORE_MAX_TOTAL_GZIP = 30_720;
const CORE_MAX_FILE_GZIP = 2_048;

// Per-file exceptions to the 2KB rule above. That rule was written when `styles/` held
// ~25 per-component stylesheets (button.css, dialog.css, and so on), where 2KB is a
// generous ceiling for one component's rules. That layer is gone: since "Ship design
// tokens as plain CSS", `styles/` is nine per-concern token files, and they are not
// interchangeable in size. Listing the one structural outlier here keeps the 2KB guard
// live on the other eight (colors.css sits at ~2.0KB, so it still bites) instead of
// raising the global constant, which would blind the check for all nine at once.
const CORE_FILE_GZIP_OVERRIDES: Record<string, number> = {
  // platforms.css is the whole --p-* web hand-off in one file: three complete skin
  // tables (web / iOS 26 / Material 3, ~1,950 declarations) plus the prose naming each
  // group's upstream `*.styles.ts`. Splitting it per platform was considered and
  // rejected. The three tables share so much vocabulary that separate shards gzip to
  // ~18.1KB against ~15.9KB together, so the split costs bytes; no shard lands near 2KB
  // anyway (the smallest is ~5.6KB); canvas.css imports all three regardless ("Link this
  // one file"); `styles/*` is a public export path, so moving the file breaks anyone
  // importing it directly; and the docs and the design mirror flip `data-platform` at
  // runtime, so they need all three loaded at once. Measured at 15,915B gzip, so 20KB
  // leaves roughly the same 1.3x headroom the JS budget carries: enough for more skin
  // tokens, tight enough to catch a doubling. It also trips before the 30KB total does,
  // so a regression names the file rather than the whole layer.
  "styles/tokens/platforms.css": 20_480,
  // colors.css carries the glass MATERIAL family, and the layered glass model (every
  // surface renders through the material, one tint per layer: functional, content,
  // control, dense) adds three rgba tints per scheme to it. Measured at 2,086B gzip
  // after the addition against the 2,048B rule, so the budget went to 2,304B. Dark
  // Factory's mint palette then added a third complete palette block (every semantic
  // role plus its frost tints, beside blush and the one dark palette), measured at
  // 2,403B gzip; 2,688B (2.625KB) leaves about the same headroom again while still
  // tripping well before the file could double.
  "styles/tokens/colors.css": 2_944,
};

// The shipped JavaScript budget: the whole kit, bundled with react / react-native /
// react-native-svg and the optional peers externalized (what a consumer's bundler
// resolves from the outside), minified and gzipped. Raised from 135KB for the
// chart-buildout tier (13 further chart components beyond BarList and
// MetricBreakdown, each ~0.7-1KB gzip): measured 137.4KB gzip with the first two
// landed, so the old cap left no room for the planned roster. 160KB keeps the
// same intent: room for the deliberate growth, tight enough to catch an
// accidental doubling or a dependency creeping into the bundle.
//
// Raised again from 160KB for the GeoMap detail pass. The generated world data
// went from Natural Earth 1:110m land alone to 1:50m land PLUS the 1:50m internal
// country border mesh, on a viewBox widened from 1000 to 2000 units, which took
// src/charts/geo-map/geo-map.world.ts from 5.6KB to 23.8KB gzip and the measured
// bundle from 161.5KB to 180.8KB. The whole increase is one @generated data
// module: it is a pair of string constants with no logic, and it tree-shakes out
// entirely for a consumer who never imports GeoMap. 192KB leaves ~6% headroom over
// the measured figure. That is deliberately more slack than the 160KB cap ended up
// with (1.4%, which meant any addition at all failed CI) and still far under the
// 1.6x an accidental doubling would need.
//
// Raised again from 192KB for the Riskora restyle and the sizing natures, which
// landed in the same week: the themed Text/TextInput primitives and the face
// resolver (~600B), the `shape` token set and the skins that read it, and the
// width contract every field and surface now carries. Measured at 194,710 /
// 194,645 / 196,615B (web / iOS / Android), 7 bytes over the old cap on Android.
// 208KB restores ~6% headroom over the measured figure, the same slack the 192KB
// cap started with.
//
// Raised again from 208KB for the liquid motion foundation: the directional
// selection engine (src/style/liquid-motion.ts, liquid-motion-geometry.ts,
// measured-selection.tsx), the popup material lifecycle (popup-motion.tsx, the
// retained PopupCard in anchored-overlay.tsx, portal activation ordering in
// portal.tsx) and the Tabs/TabBar moving selections. Measured before at 207,745 /
// 208,276 / 210,071B (web / iOS / Android) and after at 212,411 / 212,852 /
// 214,493B, so ~4.5KB gzip on every platform, 1.5KB over the old cap on Android.
// 224KB restores ~7% headroom over the measured figure; the popup consumers that
// follow (Dropdown, Select, Popover, RowMenu, Autocomplete, PhoneInput, Command)
// add imports, not modules, and the remaining moving selections (Navbar, Sidebar,
// Pagination, Calendar, Carousel) are expected inside that slack.
//
// Lowered from 224KB on 2026-09-22, when the liquid motion system, the Entrance
// spring and the Backdrop organism were removed: measured after at 204,074 /
// 204,399 / 206,693B (web / iOS / Android), under even the 208KB cap the foundation
// had displaced. 216KB keeps the same ~7% headroom over the measured figure.
//
// Raised again from 216KB for the AnchoredOverlay audit turn (the owner's P3e and AO-1
// to AO-7 decisions), which gave every anchored card the behaviour it lacked: the
// placement preference (above, beside at the start or end) composed with the layout
// direction and the window's safe area in one resolver, the phone sheet on its window's
// bottom edge, event-driven tracking in place of the per-frame poll (the scroll ancestry
// the kit's scrollers publish, src/style/scroll-ancestry.tsx), the keyboard order bridge
// and the focus a closing card gives back (src/style/use-dialog-focus.ts), the shared
// roving rows of the menus and option lists (src/style/use-row-focus.ts), the native
// screen-reader modality (the window layer's modal cards in portal.tsx) and the focus moves
// that land VoiceOver and TalkBack in a card and back (src/style/accessibility-focus.ts:
// the reveal of the entry row in the card's port, the deferred field focus, the release and
// hand-off on close, from the device check of AO-2). The turn's own
// duplication went first: the dialog trap and the bridge read one set of tab stops, a card
// is placed and tracked from one joined measurement, one native focus move serves entry
// and return, and Dropdown's rows moved into the shared roving rows; Button, Input and
// DataTable, which open no card, measure byte for byte as before. Measured before (at the
// turn's base, a2d90222) at 219,195 / 220,235 / 220,363B (web / iOS / Android) and after
// at 224,125 / 225,644 / 225,756B on main once the turn landed (with main's own link-Text
// ring beside it), 4.9 to 5.4KB on every platform, 4.5KB over the old cap on Android.
// 235KB keeps 6.6% headroom over Android's figure, about the slack the 216KB cap started
// with.
// The GlassSurface audit turn (the native frost's banded rim, the front ripple, the capped
// addon fill, the scrim blur, GS-5's removals) and the Argus component adoption (the frame
// frost, form dialogs, reference cards and the controls' Argus anatomy) landed together on
// 2026-10-14 at 241,587 / 241,767 / 242,314B (web / iOS / Android), 650B over 236KB on
// Android. 248KB keeps 4.8% headroom over Android's figure.
// The v4 Phase 3 kit work (2026-10-27) adds public capability the docs shell and the
// component detail page need: InteractionOverride and AnatomyProvider (pinned states and
// part rects, honoured by every control), Navbar `compact`/`scrolls`/`hrefs`, the Sidebar
// rail markers and current section, DataTable group bands and column weights, CardMedia's
// specimen well, DescriptionList node values, the `chapter` gap, Typography `level`,
// `CodeBlock inline copy`, the Swatch palette picker, Image's point-size tiles and Escape
// on Tooltip and Toast. Measured on bun 1.4.0 at 256,218 / 256,960 / 257,939B (web / iOS /
// Android). 264KB kept 4.8% headroom over Android's figure.
// The v4 component page's looks (2026-10-28, audit/v4-redesign PLAN D19: the DataTable
// reference sheet, the Collapsible reference card, the CodeBlock playground density, the
// ButtonGroup compact density, the Badge disc, tier and marker, the Card corners, densities
// and wells, the Chip token and square looks, the Swatch tiny disc and ring, the Button's
// loading arc and plain link, the anatomy zoom and eleven Typography page roles) measured
// on bun 1.4.0 at 269,055 / 269,946 / 270,859B. 278KB keeps 5.1% headroom over Android's
// figure.
// The v4 Controls parity integration (2026-10-29) restores the hand-off's attached,
// split and stepper ButtonGroup geometry, compound radio layouts, compact switch chip,
// inline menu specimen and exact AvatarMenu. An isolated HEAD build measured
// 281,903 / 282,792 / 283,868B; the first integrated build measured
// 284,987 / 285,966 / 286,778B (web / iOS / Android), +3,084 / +3,174 / +2,910B.
// Largest minified raw contributions are ButtonGroup styles (+3,991B) and shell
// (+1,939B), then Switch styles (+936B): intentional public capability and reference
// motion, with no new bundled dependency. 282KiB leaves modest measured headroom.
// The exact Charts room adds the authored plot frames, detailed compositions and
// pointer/reduced-motion feedback for all27 chart types. With optional peers still
// externalized and no chart library added, the pinned Bun1.4.0 consumer build measures
// 294,347 / 295,368 / 296,549B gzip (web/iOS/Android), about9.7KB over the preceding
// v4 build. 292KiB leaves2.4KB above the largest build; per-import budgets stay fixed.
// Every component's anatomy parts (2026-11-02): each kit component registers the parts
// its docs page numbers with an enclosing AnatomyProvider (useAnatomyPart, AnatomyScope and
// the AnatomyPart wrapper, src/style/anatomy.tsx), so the detail page's Anatomy figure
// numbers every component as the hand-off does, not Button alone. Outside a provider each
// registration is one context read and no node. Its base (8600e5dd) measured 292,894 /
// 293,826 / 294,847B (web / iOS / Android); after, 306,788 / 307,727 / 308,626B, about
// 13.8KB on every platform across some hundred components, with no new dependency. 316KiB
// keeps 4.8% headroom over Android's figure; the per-import budgets below still hold.
// AI phases 01–02, Bun 1.4.0: web 330,329 B, iOS 330,983 B, Android 331,971 B.
// AI phases 03, 04, 24 and 31 integrated: web 340,685 B, iOS 341,304 B, Android 342,244 B.
// Integrated AI components through Confirmation and ChainOfThought, Bun 1.4.0.
// Web 347,514 B, iOS 348,304 B, Android 349,286 B.
// With Subagent and Task: web 348,019 B, iOS 348,995 B, Android 349,976 B.
// With Plan, Queue and Checkpoint: web 350,336 B, iOS 351,017 B, Android 352,160 B.
// With Sources and WebPreview: web 354,614 B, iOS 355,786 B, Android 356,763 B.
// With InlineCitation and Transcription: web 357,449 B, iOS 358,422 B, Android 359,288 B.
// With Suggestions and AudioPlayer: web 359,605 B, iOS 360,878 B, Android 361,797 B.
// With ModelSelector, CodeEditor and Sandbox: web 365,085 B, iOS 366,396 B, Android 367,739 B.
// With ContextMeter, MessageBranch and OpenInChat: web 368,344 B, iOS 370,019 B, Android 370,950 B.
// With Terminal and StackTrace: web 369,498 B, iOS 371,010 B, Android 372,135 B.
// With TestResults and Commit: web 372,239 B, iOS 373,722 B, Android 374,744 B.
// With FileTree, EnvironmentVariables and SandboxRun: web 376,806 B, iOS 378,075 B, Android 379,157 B.
// With GeneratedImage and Artifact: web 378,983 B, iOS 380,363 B, Android 381,288 B.
// With AgentCard and final SandboxRun geometry: web 380,273 B, iOS 381,526 B, Android 382,372 B.
// With SchemaDisplay: web 382,165 B, iOS 383,200 B, Android 384,132 B.
// With FlowEditor updates and VoiceSelector: web 384,419 B, iOS 385,836 B, Android 386,745 B.
// With SpeechInput: web 385,566 B, iOS 386,911 B, Android 387,817 B.
// With MicSelector and picker accessibility updates: web 386,970 B, iOS 388,339 B, Android 389,415 B.
// Final AI release integration restores the flush-editor focus stroke and narrow
// title/description layout: web 386,994 B, iOS 388,411 B, Android 389,482 B.
// The owner's measured whole-kit increase policy is recorded in plans/ai-chat/DECISIONS.md §12.1.
// Animated welcome cards, quoted drafts and inline review: web 388,107 B,
// iOS 389,467 B, Android 390,504 B on the recorded Bun toolchain.
export const JS_MAX_GZIP = 390_504;

export interface JavaScriptBudget {
  label: string;
  entry: string;
  maxGzip: number;
  requiredExports?: readonly string[];
  platform?: "web" | "ios" | "android";
}

// Each fixture imports from the public package name and keeps its component plus
// ThemeProvider exported, so tree shaking measures a usable named-import consumer.
// The complete-kit limit cannot catch dependencies moving into common components.
// Measured with esbuild 0.28.2 under Bun 1.4.0, in web / iOS / Android order:
// Button 3,617 / 3,799 / 3,655B; Input 31,895 / 32,203 / 32,210B;
// DataTable 38,051 / 38,373 / 38,222B; StackedList 50,241 / 49,006 / 50,443B.
// Button was 3,041 / 3,227 / 3,086B before the themed Text/TextInput primitives
// (ThemeProvider `fonts`, src/style/text.tsx + fonts.ts): every consumer now carries
// the face resolver, ~580B gzip, which is the cost of one brand face on every label
// without a fontFamily at any call site. The ceiling moved from 3,584 to 4,096B for
// that deliberate growth; the others keep their headroom.
// Input was 31,895 / 32,203 / 32,210B before the sizing natures (src/style/sizing.ts:
// FILL, the layout-axis context, the hugging-cell warning, the span math) replaced
// the fixed field width; measured after at 31,906 / 32,972 / 32,123B, so every field
// now carries the width contract, ~770B gzip on iOS. The Input ceiling moved from
// 32,768 to 34,816B for that deliberate growth.
// Button was 3,847 / 3,924 / 3,776B before the measure axis (src/style/sizing.ts:
// `MeasureProps`, `stepOf` over the `widths` scale, `measureStyle`) let a Button name
// its own step; measured after at 4,025 / 4,109 / 3,962B, so every Button now carries
// the width scale and the step resolution, ~185B gzip. The Button ceiling moved from
// 4,096 to 4,608B for that deliberate growth.
// Button was 4,025 / 4,109 / 3,962B and Input 31,906 / 32,972 / 32,123B before the
// layered glass model made every control a glass surface of its own (GlassPane in
// src/style/glass-surface: a Button, a field box, a switch track render the material
// under glass). Each of those now carries the material stack a consumer used to pay
// for only with an overlay or a bar: GlassSurface and its platform file, the Chromium
// lens (glass-lens.ts, the SVG displacement filter) on web and Android, the
// accessibility ladder, and the WCAG helpers in color.ts that solve the brand tint.
// Measured after at Button 7,971 / 6,459 / 7,892B, Input 37,077 / 36,430 / 37,164B,
// DataTable 43,027 / 41,643 / 43,111B (its checkbox and buttons are pucks too), so
// ~3.5-4KB gzip on web and Android and ~2.4KB on iOS, where the lens does not ship.
// The ceilings moved to 8,704 / 39,936 / 46,080B for that deliberate growth (7-9%
// headroom over the measured figures); StackedList already carried the stack.
// Button was 8,669 / 6,684 / 8,611B and StackedList 52,665 / 50,954 / 52,755B before
// the liquid motion foundation. Every glass surface now carries the material motion
// seam in GlassBox (glass-surface.shared.tsx: the material rides an Animated.View
// that reads MaterialMotionContext and takes the skin's shadow with it) plus the
// four popup contexts, +345 and +165 minified bytes in the Button consumer, measured
// after at 8,878 / 6,891 / 8,816B (~210B gzip). StackedList also carries the popup
// lifecycle its row menu opens through (usePopupMotion, usePopupPresence, the
// retained PopupCard, portal activation), measured after at 54,536 / 52,879 /
// 54,614B (~1.9KB gzip). The ceilings moved to 9,728 and 58,368B for that
// deliberate growth (9% and 7% headroom); Input and DataTable keep theirs.
// DataTable was 44,393 / 42,523 / 44,474B before the numbered Pagination in its
// footer moved its selected page as a measured liquid surface (MeasuredSelection,
// useLiquidMotion, the travel geometry and the selection springs ride in with the
// Pagination now); measured after at 46,652 / 44,809 / 46,738B (~2.3KB gzip), the
// same motion kernel Tabs, Navbar and Sidebar consumers already carry. The DataTable
// ceiling moved from 46,080 to 50,176B for that deliberate growth (7% headroom).
// Button was 9,188 / 7,242 / 9,130B and StackedList 55,221 / 53,633 / 55,299B before
// the button-to-menu hand-off (src/style/popup-handoff.tsx): every GlassPane reads the
// hand-off context and, inside a Dropdown-class trigger, hides in place on the pane's
// travel and reports its shape; every material paints a second under-fill under a
// hand-off (the trigger's layer cross-fading with its own); and every liquid popup
// paints its material as a sibling of its card (the hand-off's origin frame, the
// shared travel value, the label's fades and the sibling host style in
// anchored-overlay, popup-handoff and popup-motion ride in with StackedList's row
// menu). Measured after at Button 9,557 / 7,603 / 9,496B (~370B gzip) and StackedList
// 56,654 / 54,934 / 56,759B (~1.4KB gzip); Input and DataTable grew by the same ~340B
// for their pucks. The Button ceiling moved from 9,728 to 10,240B and StackedList's
// from 58,368 to 60,416B for that deliberate growth (7% and 6% headroom).
// DataTable was 50,046 / 48,389 / 50,136B before the web lens held one filter
// definition while a popup's material moves: the material motion carries the bounds
// the frame settles at beside the frame, GlassBox hands its layers the radius and
// those bounds through the shape context, and the lens layer takes its mode from them
// (glass-surface.tsx, shared by web and Android), measured after at 50,163 / 48,414 /
// 50,226B (~100B gzip on the lens and frost platforms, ~25B on iOS; Button, Input and
// StackedList grew by the same). The DataTable ceiling moved from 50,176 to 51,200B
// (2% headroom) because 40B of its headroom was left.
// Button measured 10,308 / 8,327 / 10,247B (web / iOS / Android) after the hand-off
// pane learned to paint a clear trigger's veil as its second under-fill on the way
// home (`originFills` in glass-surface.shared.tsx, shared by every platform's surface:
// the web's text-entry fields are clear lenses, and a field's popup now rests over its
// field and deflates back onto it as the field's own material), about 70B gzip on the
// lens and frost platforms over the 10,240B ceiling, which had 0 to 60B of headroom
// left. The Button ceiling moved from 10,240 to 10,752B (4% headroom).
// Every consumer shrank on 2026-09-22 when the liquid motion system went (the
// moving selections, the popup presentation and hand-off, the Entrance spring, the
// material motion seam and the four popup contexts in GlassBox): measured after at
// Button 8,710 / 6,733 / 8,652B, Input 38,033 / 36,919 / 38,114B, DataTable 46,262 /
// 44,522 / 46,347B, StackedList 52,075 / 50,386 / 52,159B. The ceilings moved to
// 9,472 / 39,936 / 49,664 / 55,808B: ~7% headroom over the measured figures for
// Button, DataTable and StackedList (Input keeps the ceiling it never grew into).
// Button was 9,011 / 8,654 / 8,888B before the kit's controls seeded their touch slop
// from the box their skin gives (src/style/touch-target-seed.ts: styleBox, seedSlop and
// the measurement keyed by that box, so a native view hugging a control records the slop
// at its first layout); measured after at 9,481 / 9,113 / 9,336B, ~460B gzip on every
// platform, the web included, where the skins declare no minimum and the hook returns
// nothing but still ships. The seeds left 4B of the web ceiling and the line helper the
// Steps seams share with them took it. The Button ceiling moved from 9,472 to 10,240B
// (8% headroom over the web figure).
// StackedList was 54,447 / 54,013 / 54,230B (web / iOS / Android) before the
// AnchoredOverlay audit turn: its row menu opens through AnchoredOverlay, so it carries
// what the turn gave an anchored card (the placement resolver and the sheet's form-factor
// read, the scroll ancestry, the keyboard order bridge and focus return, the roving rows,
// the native modality and its focus moves; see JS_MAX_GZIP above). Measured after at
// 58,130 / 57,727 / 57,956B on main once the turn landed, ~3.7KB gzip, 2.3KB over the
// 55,808B ceiling, which moved to 61,440B for that deliberate growth (5.7% headroom over
// the web figure).
// Button was 10,152 / 9,765 / 10,036B and DataTable 47,992 / 48,808 / 49,005B (web /
// iOS / Android) before the GlassPane audit turn (the owner's GP-1 decision and GP-3).
// Under glass every pane host now trades its resting border for padding of the same
// width so the material covers its whole solid footprint (`paneStyle`'s trade over each
// side's logical and physical border and padding keys, in glass-pane.tsx), a pane inside
// a kept state border takes concentric corners (`paneShape`), and the Increase Contrast
// border reads each side's own width so it never thins a ring and keeps an underline
// field's state colour (`borderSides` and `contrastBorderFor` in glass-surface.shared.tsx).
// DataTable also carries the helpers that keep absolutely placed children where solid
// puts them (`paneEdges`, `panePlaced`), for its Select, Switch and field. The turn's own
// duplication went first (paneStyle takes GlassBox's `clearedPaint` and walks one side
// table). Measured after at Button 10,746 / 10,373 / 10,638B and DataTable 48,512 /
// 49,464 / 49,685B, ~600B gzip on Button and ~680B on DataTable. The Button ceiling moved
// from 10,240 to 11,520B and DataTable's from 49,664 to 53,248B (7% headroom over the web
// Button and the Android DataTable figures); Input and StackedList keep theirs.
// Input was 39,160 / 39,725 / 39,394B (web / iOS / Android) before the GlassSurface audit
// turn (the owner's GP-1, GS-2, GS-5 and GS-6 decisions and GP-14), 211B under its ceiling on
// iOS after growing into it since the layered glass model set it. Measured at the turn's end
// (ba394657) at 39,477 / 40,423 / 40,072B, +317 / +698 / +678B gzip, by building the fixture
// at each of the turn's commits and reading esbuild's per-module output bytes. Every field
// carries what the turn gave the shared material host and the controls on it:
// - the native frost's specular rim, on iOS and Android only (`SpecularRim` in
//   glass-surface.shared.tsx): drawn in bands under Core Animation's 8192 px shadow limit,
//   its height read in each commit it renders in, the single rim capped at a band; ~1,200B
//   minified, +366 / +376B gzip on iOS and Android, the larger part of the growth there. The
//   web draws no specular rim and tree-shakes it, keeping only its imports (~20B gzip);
// - every GlassBox publishes whether its material renders and every kit Pressable reads it,
//   to draw a borderless Android ripple in front of a frost it does not own
//   (material-behind.tsx and `frontRipple`, GP-14, ~380B minified);
// - a field's addon fill is capped under glass in the browser for the text it carries
//   (`legibleInnerFill` in glass-wash.ts and `inkFill` in text-entry-material.tsx, GS-2,
//   ~440B minified), after the wash helpers' shared search was factored into one
//   (`densestLegible`);
// - the host geometry, which nets out within 60B minified on every platform: GlassBox trades
//   a resting border for padding as GlassPane does, so a GlassSurface host's material covers
//   its whole solid footprint (`borderAsPadding`, `tradedSides` and `paddingSides` moved from
//   glass-pane.tsx into glass-surface.shared.tsx, with the concentric corners and the host's
//   borderCurve in `materialCorners`); the surface's pointerEvents resolve through a
//   registered StyleSheet table (`POINTER`), so box-none and box-only reach the web; the host
//   stays a native view of its own wherever its material renders; and every pane host stays a
//   stacking context of its own under glass. On the web, GS-6's scrim blur adds its value to
//   the frost's table (web-frost.ts, ~6B gzip).
// The first measurement of the turn (e2b2b1ce: 39,460 / 40,079 / 39,709B, 143B over the old
// ceiling on iOS) also counted GS-1's identifying boundary, an off Switch's track painted over
// the frost (`boundaryFill`) and the panes' kept boundary; GS-5 removed both before release
// (-39 / -39 / -37B gzip). The Input ceiling moved from 39,936 to 43,008B at that first
// measurement; the end figure leaves it 2,585B (6.4%) of headroom on iOS, near the 6 to 7
// percent the other ceilings carry, so it stays. Button, DataTable and StackedList grew by up
// to 595, 659 and 486B gzip over the turn and stay inside theirs.
// Argus control adoption (2026-10-14) adds exact avatar metrics, field anatomy,
// toolbar search and utility buttons. Button initially imported every Badge family;
// sharing only the private notification anatomy removed ~1.8KB gzip from that path.
// Measured after that correction (web / iOS / Android): Button 11,626 / 10,780 /
// 11,038B, Input 39,549 / 39,958 / 39,623B, StackedList 61,975 / 61,315 / 61,546B.
// Fixed ceilings become 12,288 / 41,984 / 65,536B respectively (5-6% headroom).
// DataTable and the whole-kit ceilings stay unchanged; all platform fixtures still
// import the public package and keep their real components through tree shaking.
// Fixed ceilings leave room for deliberate growth while catching a heavy import.
// These are independent budgets, not a combined total: shared modules legitimately
// occur in more than one consumer. Changes require a fresh measurement and rationale.
// Original Argus scope/filter pills and inline identity/reference/icon/theme controls
// add curated layout/type data without another dependency. After consolidating the
// unboxed geometry, fresh distribution measures Button at 12,378 / 11,035 / 11,300B
// gzip (web / iOS / Android). Its fixed ceiling is 12,800B (3.4% web headroom).
// The whole-package and all other consumer ceilings stay unchanged.
// The seven authored Card gradient roles put colors.css at 2,800B gzip; its
// dedicated ceiling becomes 2,944B. The overall CSS budget stays unchanged.
// Original Argus Card artwork adds shared compositions and seven palette roles.
// Fresh Android whole-kit gzip is 240,853B; the whole-kit ceiling becomes 241,664B
// (811B headroom). All named-import caps stay fixed.
// The GlassSurface turn and the Argus adoption together put the web Button at 12,877B on
// 2026-10-14 (each was measured under 12,800B alone): its ceiling becomes 13,568B, 5% over.
// Button's attention glow (2026-10-15 to 10-21: `attention`, a red heartbeat halo for an action
// awaiting the human, requested by the Argus owner) is the first atom to animate through the
// kit's loop runtime (LoopView, createLoopChannel, keyframes: loop.js, loop-native.js and their
// two helpers), so every Button consumer now carries it, ~3KB gzip. The glow's first cut also
// read its red through `palette[...]`, which retained the whole ~500-entry record (~2KB gzip)
// in the Button and StackedList bundles; PALETTE_RED_500 in tokens.ts single-sources the hue
// without the record. Measured on bun 1.4.0 with that correction (web / iOS / Android): Button
// 15,571 / 14,595 / 14,786B, StackedList 67,221 / 66,186 / 66,364B (its row menu is Button).
// The Button ceiling moves from 13,568 to 16,384B (5.2% headroom over the web figure) and
// StackedList's from 65,536 to 70,656B (5.1%). Input, DataTable and the whole-kit ceilings stay
// unchanged (the whole kit measures 249,698 / 249,920 / 250,660B under its 253,952B cap).
// Button was 16,187 / 15,210 / 15,669B (web / iOS / Android) before the v4 skin (2026-10-27,
// audit/v4-redesign Phase 2): one intent table (`lookOf`) and the special bodies now serve
// every platform, so the native skins draw `inverse`, `quiet`, the theme choice, identity,
// reference, scope, filter and utility looks they used to drop (+3,008B minified in the
// Android skin module, the bulk of the growth), and the press, lift and glass-safe hover
// came with the hand-off. Trimmed first: Button's count reads the theme's roles instead of
// the status table Badge's notification family needs (-555B gzip), and the glass-safe hover
// moved into the web skin so the native bundles drop the inner-fill helper (-190B on iOS and
// Android). Measured after on bun 1.4.0 at 16,349 / 16,150 / 16,651B. The Button ceiling moves
// from 16,384 to 17,408B (4.5% headroom over the Android figure); the other ceilings stay.
// Input + ThemeProvider: the pinned states (InteractionOverride, read by the shared press,
// hover and focus primitives Input runs on) take iOS from 42,824 to 43,019B, 11B over
// 43,008. Measured on bun 1.4.0 at 42,422 / 43,019 / 42,804B; the ceiling moves to 45,056B
// (4.7% headroom over the iOS figure).
// Button was 16,349 / 16,150 / 16,651B (web / iOS / Android) before the v4 component page's
// looks (2026-10-28, audit/v4-redesign PLAN D19): the web Button draws its own 14 px loading
// arc on the loop runtime in place of ActivityIndicator (+590B minified, the hand-off's
// track-less arc, cv-kit.js line 44), the skins gain a loader seam and the plainLink body
// (+233B), and the theme choice sizes its disc slot. Measured on bun 1.4.0 at 17,427 /
// 17,038 / 17,542B. The Button ceiling moves from 17,408 to 18,432B (5.1% headroom over the
// Android figure); the other ceilings stay.
// StackedList was 69,976 / 69,470 / 70,656B-adjacent (its row menu is Button) before the
// Button's icon slots took the label ink through an ink context (src/style/ink.tsx, PLAN
// D19) and the plain link and loading arc above; measured on bun 1.4.0 at 70,756 / 70,203 /
// 70,678B. The StackedList ceiling moves from 70,656 to 74,752B (5.6% headroom over the web
// figure); the other ceilings stay.
// DataTable + ThemeProvider: the v4 Phase 4 skins (2026-10-27) grew the shared shape table every
// bundle carries (`src/style/platform-shape.ts`: the chart, table, list, tile, disclosure,
// code, media and lane corner roles the hand-off draws) while DataTable's own skin shrank by
// 12B; measured on bun 1.4.0 at 51,766 / 52,860 / 53,266B, 18B over 53,248 on Android, from
// 53,213B before. The ceiling moves to 55,296B (3.8% headroom over the Android figure).
// Input already exceeded its 44KiB cap at the same isolated HEAD baseline:
// 47,342 / 47,548 / 47,624B. Integration measured 47,344 / 47,518 / 47,596B
// (+2 / -30 / -28B). Its only positive raw module changes were the reference tokens
// (+61B) and field halo fallback (+43B), offset by unadjusted inks. Record 47KiB
// for the existing published field, rather than attributing that old gap to Controls.
export const NAMED_IMPORT_BUDGETS: readonly JavaScriptBudget[] = [
  { label: "Button + ThemeProvider", entry: "scripts/size-fixtures/button.ts", maxGzip: 18_432, requiredExports: ["Button", "ThemeProvider"] },
  { label: "Input + ThemeProvider", entry: "scripts/size-fixtures/input.ts", maxGzip: 48_128, requiredExports: ["Input", "ThemeProvider"] },
  { label: "DataTable + ThemeProvider", entry: "scripts/size-fixtures/data-table.ts", maxGzip: 55_296, requiredExports: ["DataTable", "ThemeProvider"] },
  { label: "StackedList + ThemeProvider", entry: "scripts/size-fixtures/stacked-list.ts", maxGzip: 74_752, requiredExports: ["StackedList", "ThemeProvider"] },
];

export interface JavaScriptSize extends JavaScriptBudget {
  raw: number;
  gzip: number;
  exceeded: boolean;
}

// The small structural result type lets tests exercise failed/empty builds
// independently of the bundler's complete result shape.
export type BundleBuilder = (options: BuildOptions) => Promise<{
  success: boolean;
  outputs: readonly Pick<Blob, "arrayBuffer">[];
  logs: readonly unknown[];
}>;

// A pinned esbuild release provides supported conditional exports and extension
// ordering. Bun's build API accepts but ignores resolveExtensions, so it cannot
// measure Metro's platform files. This budgets distribution code, not an APK or
// a Metro application bundle; stock Metro runtime checks remain separate.
export const bundleJavaScript: BundleBuilder = async (options) => {
  const { build } = await import("esbuild");
  const result = await build(options);
  return { success: result.errors.length === 0, outputs: (result.outputFiles ?? []).map((file) => new Blob([file.contents])), logs: result.errors };
};

interface FileSize {
  path: string;
  raw: number;
  gzip: number;
}

async function collectCSSFiles(dir: string): Promise<string[]> {
  const files: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await collectCSSFiles(full)));
    else if (entry.name.endsWith(".css")) files.push(full);
  }
  return files;
}

function report(
  label: string,
  files: FileSize[],
  maxTotal: number,
  maxFile: number,
  overrides: Record<string, number> = {},
): boolean {
  const budgetFor = (path: string) => overrides[path] ?? maxFile;
  const totalRaw = files.reduce((s, f) => s + f.raw, 0);
  const totalGzip = files.reduce((s, f) => s + f.gzip, 0);

  console.log(`\n${label}`);
  console.log("=".repeat(label.length) + "\n");
  console.log(`${"File".padEnd(50)} ${"Raw".padStart(8)} ${"Gzip".padStart(8)}`);
  console.log("-".repeat(68));

  const oversized: FileSize[] = [];
  for (const f of files) {
    const flag = f.gzip > budgetFor(f.path) ? " !" : "";
    console.log(`${f.path.padEnd(50)} ${(f.raw + "B").padStart(8)} ${(f.gzip + "B").padStart(8)}${flag}`);
    if (f.gzip > budgetFor(f.path)) oversized.push(f);
  }

  console.log("-".repeat(68));
  console.log(`${"Total".padEnd(50)} ${(totalRaw + "B").padStart(8)} ${(totalGzip + "B").padStart(8)}`);
  console.log(`Budget: ${maxTotal}B gzip total, ${maxFile}B gzip per file`);
  for (const [path, budget] of Object.entries(overrides)) {
    console.log(`  except ${path}: ${budget}B gzip (justified in check-size.ts)`);
  }

  let failed = false;
  if (totalGzip > maxTotal) {
    console.log(`\n${label} total gzip ${totalGzip}B exceeds budget ${maxTotal}B`);
    failed = true;
  }
  if (oversized.length) {
    console.log(`\n${oversized.length} ${label} file(s) exceed their per-file budget:`);
    for (const f of oversized) console.log(`  ${f.path} (${f.gzip}B > ${budgetFor(f.path)}B)`);
    failed = true;
  }

  // An override whose file was renamed or deleted is dead config: the file itself would
  // fall back to the default and fail loudly, but the stale entry would sit here reading
  // as a live exemption. Catch it here rather than at the next person to read the table.
  const known = new Set(files.map((f) => f.path));
  const stale = Object.keys(overrides).filter((path) => !known.has(path));
  if (stale.length) {
    console.log(`\n${stale.length} per-file budget override(s) name a file that no longer exists:`);
    for (const path of stale) console.log(`  ${path}`);
    failed = true;
  }
  return failed;
}

// ---- Shipped JavaScript budget --------------------------------------------------
export async function measureBundle(
  root: string,
  budget: JavaScriptBudget,
  external: string[],
  build: BundleBuilder = bundleJavaScript,
): Promise<JavaScriptSize> {
  const entry = join(root, budget.entry);
  if (!existsSync(entry)) throw new Error(`${budget.label}: missing ${budget.entry}`);
  const built = await build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    logLevel: "silent",
    minify: true,
    platform: budget.platform && budget.platform !== "web" ? "neutral" : "browser",
    format: "esm",
    external,
    ...(budget.platform && budget.platform !== "web" ? {
      conditions: ["react-native"],
      // Match Metro's platform-first source selection within the native entry.
      resolveExtensions: [`.${budget.platform}.js`, ".native.js", ".js", ".json", ".ts", ".tsx"],
    } : {}),
  });
  if (!built.success) {
    throw new Error(`${budget.label}: bundle failed\n${built.logs.map(String).join("\n")}`);
  }
  // These fixtures contain JavaScript only and do not split chunks. Measuring
  // just the first output after that changes would hide uncounted shipped bytes.
  if (built.outputs.length !== 1) {
    throw new Error(`${budget.label}: expected one JavaScript output, received ${built.outputs.length}`);
  }
  const bytes = new Uint8Array(await built.outputs[0].arrayBuffer());
  if (bytes.length === 0) throw new Error(`${budget.label}: JavaScript output is empty`);
  if (budget.requiredExports) {
    let scan: ReturnType<Bun.Transpiler["scan"]>;
    try {
      scan = new Bun.Transpiler({ loader: "js" }).scan(new TextDecoder().decode(bytes));
    } catch {
      throw new Error(`${budget.label}: bundle contains invalid JavaScript or unbound exports`);
    }
    const missing = budget.requiredExports.filter((name) => !scan.exports.includes(name));
    if (missing.length) throw new Error(`${budget.label}: bundle lost required exports: ${missing.join(", ")}`);
  }
  const raw = bytes.length;
  const gzip = gzipSync(bytes).length;
  return { ...budget, raw, gzip, exceeded: gzip > budget.maxGzip };
}

export async function measureJavaScript(root = ROOT, build: BundleBuilder = bundleJavaScript): Promise<JavaScriptSize[]> {
  if (!existsSync(join(root, "dist", "index.js"))) {
    throw new Error("dist/index.js not found. Run `bun run build` before checking size budgets.");
  }
  const metadata = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
  const nativeEntry = metadata.exports?.["."]?.["react-native"];
  if (typeof nativeEntry !== "string" || !existsSync(join(root, nativeEntry))) {
    throw new Error("Built react-native package entry not found. Run `bun run build` before checking size budgets.");
  }
  // Required and optional peers belong to the consuming application. Read the
  // published metadata so new peers cannot accidentally creep into measured JS.
  const external = Object.keys(metadata.peerDependencies);
  const sizes: JavaScriptSize[] = [];

  // Copy the real build and metadata into an ordinary consumer's node_modules,
  // so package exports resolve as they do for an app. This also avoids measuring
  // package self-reference special cases; the export/parse gate protects against
  // the invalid, tiny self-reference output previously observed with Bun 1.4.
  const consumer = await mkdtemp(join(tmpdir(), "canvas-size-consumer-"));
  try {
    const packageDir = join(consumer, "node_modules", metadata.name);
    await mkdir(packageDir, { recursive: true });
    await copyFile(join(root, "package.json"), join(packageDir, "package.json"));
    await cp(join(root, "dist"), join(packageDir, "dist"), { recursive: true });
    for (const budget of NAMED_IMPORT_BUDGETS) {
      const source = await readFile(join(root, budget.entry), "utf8");
      const scan = new Bun.Transpiler({ loader: "ts" }).scan(source);
      if (scan.imports.length !== 1 || scan.imports[0].path !== metadata.name) {
        throw new Error(`${budget.label}: fixture must import only from the public package root ${metadata.name}`);
      }
      const target = join(consumer, budget.entry);
      await mkdir(dirname(target), { recursive: true });
      await copyFile(join(root, budget.entry), target);
    }
    for (const platform of ["web", "ios", "android"] as const) {
      sizes.push(await measureBundle(root, {
        label: `${platform} whole kit`, platform,
        entry: platform === "web" ? "dist/index.js" : nativeEntry,
        maxGzip: JS_MAX_GZIP,
      }, external, build));
      for (const budget of NAMED_IMPORT_BUDGETS) {
        sizes.push(await measureBundle(consumer, { ...budget, platform, label: `${platform} ${budget.label}` }, external, build));
      }
    }
  } finally {
    await rm(consumer, { recursive: true, force: true });
  }
  return sizes;
}

export async function checkSize(root = ROOT): Promise<boolean> {
  const metadata = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
  const expectedBun = metadata.packageManager?.replace(/^bun@/, "");
  if (!expectedBun || Bun.version !== expectedBun) {
    throw new Error(`Size budgets require the recorded toolchain ${metadata.packageManager ?? "(missing packageManager)"}; running bun@${Bun.version}.`);
  }
  const files = await collectCSSFiles(join(root, "styles"));
  const sizes: FileSize[] = [];
  for (const file of files) {
    const content = await readFile(file);
    sizes.push({ path: relative(root, file), raw: content.length, gzip: gzipSync(content).length });
  }
  sizes.sort((a, b) => b.gzip - a.gzip);
  const cssFailed = report("Core CSS", sizes, CORE_MAX_TOTAL_GZIP, CORE_MAX_FILE_GZIP, CORE_FILE_GZIP_OVERRIDES);

  const jsSizes = await measureJavaScript(root);
  console.log("\nJavaScript\n==========\n");
  console.log(`${"Consumer".padEnd(32)} ${"Raw".padStart(10)} ${"Gzip".padStart(10)} ${"Budget".padStart(10)}`);
  for (const size of jsSizes) {
    console.log(`${size.label.padEnd(32)} ${(size.raw + "B").padStart(10)} ${(size.gzip + "B").padStart(10)} ${(size.maxGzip + "B").padStart(10)}${size.exceeded ? " !" : ""}`);
    if (size.exceeded) console.log(`  ${size.label} gzip ${size.gzip}B exceeds budget ${size.maxGzip}B`);
  }
  console.log("Required and optional peer dependencies are externalized in every JavaScript measurement.");

  const grandRaw = sizes.reduce((s, f) => s + f.raw, 0);
  const grandGzip = sizes.reduce((s, f) => s + f.gzip, 0);
  console.log(`\nCSS grand total (informational): ${grandRaw}B raw, ${grandGzip}B gzip`);
  const passed = !cssFailed && !jsSizes.some((size) => size.exceeded);
  if (passed) console.log("\nSize check passed.");
  return passed;
}

if (import.meta.main) {
  try {
    if (!await checkSize()) process.exitCode = 1;
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
