# Phase 30 · FileTree

FileTree displays the files changed in an agent turn. Expansion and selection can each be controlled independently. New folders follow the initial expansion rule. The tree occupies one keyboard tab stop and returns focus to a surviving ancestor when a focused descendant disappears.

The public additions are FileTree, FileTreeProps, FileTreeNode, fileTreeFrom and fileTreeFolders. The helpers convert flat paths to ordered nodes and enumerate folder paths for expand-all. The AI room links the detail page from Agent output. A minor changeset covers the additions.

## Appearance and accessibility

All three entries share the compact row with 24 units of indentation per level. Native rows use the platform target floor. The caret mirrors in RTL and snaps under Reduced Motion. The existing Icon disclosure keeps its half turn.

The status letters and words use Commit's definitions. Light destructive text measured as low as 4.38:1 on the page. Several light status inks also fell below 4.5:1 on an interaction wash. FileTree uses the foreground ink for deleted in light mode and for light hovered or selected status letters. Glyphs use the muted text ink over a wash. Each row keeps its status letter and full accessible name.

## Verification

- All 12 FileTree tests passed with 433 assertions. Coverage includes path normalization and ordering, controlled and uncontrolled state, focus recovery, semantics, keyboard navigation, RTL, reduced motion, material inheritance and contrast.
- Anatomy and all three platform-entry smoke cases passed. Root and tooling TypeScript checks, materials and detail specs passed. The broad run also encountered then-in-progress Artifact shape and smoke registrations and a GeneratedImage axis exception.
- Chrome rendered six visible rows at 390 and 1440 pixels in both schemes and surface modes. The picked row measured 30 pixels high at both widths. At 390 pixels the solid and glass captures were byte-identical within each scheme. Keyboard checks moved from the picked file to its parent, closed and reopened that folder, then entered its first child. The AI room contained a FileTree link. The generated detail page on port 8082 also returned HTTP 200 with tree items.
- Native runtime, maximum system font size, VoiceOver and TalkBack were not observed. Platform-entry smoke tests used React Native Web.

## Whole-kit gzip

Bun 1.4.0 measurements from the integrated build.

| Bundle | Before | With FileTree | Increase |
| --- | ---: | ---: | ---: |
| Web | 372,297 B | 374,583 B | 2,286 B |
| iOS | 373,752 B | 376,079 B | 2,327 B |
| Android | 374,855 B | 377,084 B | 2,229 B |

## Preview

- [Web detail](http://localhost:8082/components/file-tree)
- [AI room](http://localhost:8082/ai)
- [iOS](http://localhost:8790/ios?route=components/file-tree)
- [Android](http://localhost:8790/android?route=components/file-tree)
