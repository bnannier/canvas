import type { Locator } from "@playwright/test";
import { DETAIL_SPECS } from "../../docs/src/core/data/detail-specs";
import { gotoDocs } from "../support/docs";
import { expect, test } from "../support/fixtures";

// Every component page's Anatomy figure numbers the parts its legend lists, as the
// hand-off's does (Component.dc.html `_measure`): each kit component registers its parts
// with the AnatomyProvider (src/style/anatomy.tsx), and the section draws a marker for
// every part it measured and dims the rest. Before every component registered its parts,
// only Button's figure carried numbers.
//
// A part listed below is one the page's specimen does not draw, so the legend dims it: the
// component registers it once it is drawn (test/anatomy-parts-*.test.tsx pins that), but
// the docs demo, its first example and the spec's anatomy props, leave it out. Each one is
// a gap in the specimen's data or presentation, not in the registry; drawing it means
// changing that specimen.
const UNDRAWN: Record<string, Record<string, string>> = {
  "action-sheet": Object.fromEntries(["Scrim", "Sheet", "Title", "Action", "Destructive action", "Cancel"].map((p) => [p, "the specimen shows the trigger: the embedded sheet takes its height from a parent and the stage gives it none"])),
  "audio-player": { Volume: "the specimen leaves showVolume off" },
  drawer: Object.fromEntries(["Scrim", "Panel", "Header", "Body", "Footer"].map((p) => [p, "the specimen shows the trigger: the embedded drawer takes its height from a parent and the stage gives it none"])),
  command: Object.fromEntries(["Panel", "Search field", "Group label", "Item", "Active item", "Footer hints"].map((p) => [p, "the specimen shows the trigger; the bare card overflows the stage"])),
  calendar: { "Event dot": "the first example passes no events" },
  chart: { Legend: "the single-series demo draws no legend" },
  "range-area-chart": { Legend: "RangeAreaChart draws no legend; its band is named by `label`" },
  chat: { Avatar: "the reference conversation passes no providerIcon" },
  "description-lists": { Action: "the first example has no item with `update`" },
  dialog: { Body: "the form dialog ignores `withBody` and the example passes no children", Actions: "the example passes no footer" },
  "drag-drop": { "Lifted item": "drawn only during a drag", "Drop indicator": "drawn only during a drag" },
  dropdown: { "Section label": "the first example's items have no label", Shortcut: "the first example's items have no shortcut", "Destructive item": "the first example has no destructive item" },
  feeds: { Connector: "the default `activity` lead draws no connector line" },
  "generated-image": { Placeholder: "the specimen has a picture and is idle", Error: "the picture loads successfully" },
  input: { "Helper or error": "Input has no message line; it is Field's" },
  "phone-input": { Error: "`error` is a state; the message line is Field's" },
  listbox: { "Detail line": "the first example has no `detail` items" },
  "mic-selector": { Level: "the first example supplies no level", Panel: "the device picker starts closed" },
  "model-selector": { Menu: "the menu starts closed", "Section label": "the group headings are inside the menu", Item: "the model choices are inside the menu" },
  "open-in-chat": { Menu: "the menu starts closed", Item: "the destinations are inside the menu" },
  "package-info": { Change: "the Anatomy specimen's Change axis starts at default", Dependencies: "the first example supplies no dependencies", Content: "the first example supplies no children" },
  popover: { Trigger: "the inline specimen omits the trigger" },
  radio: { Description: "the first example passes no description" },
  sidebar: { "Section label": "the first example's sections are untitled", Footer: "the first example has no footer or account" },
  sparkline: { Fill: "the default bar strip has no wash; Fill is the `line` variant's" },
  "speech-input": { Ring: "the button starts idle; the ring animates while listening with motion enabled" },
  "stacked-bar": { Total: "StackedBar draws no total" },
  tabs: { Badge: "the first example's tabs carry no badge" },
  "voice-selector": { Panel: "the voice picker starts closed", Preview: "the first example supplies no onPreview callback" },
  "web-preview": { "Console line": "the console starts closed and the specimen has no log lines" },
};

// A desktop window, where the figure's stage is wide enough for a Navbar to show its links
// (in a narrower stage it folds them into its menu button, and the legend dims them).
const DESKTOP = { width: 1440, height: 900 };
const ANATOMY = '[data-detail-section="an"]';
const PLAYGROUND = '[data-detail-section="pg"]';

async function expectAnatomy(section: Locator, slug: string, undrawn: readonly string[]) {
  const expected = DETAIL_SPECS[slug].anatomy.parts.flatMap((part, i) => (undrawn.includes(part) ? [] : [String(i + 1)]));
  await expect.poll(() => section.evaluate((root) => ({
    marks: [...root.querySelectorAll("[data-anatomy-mark]")].map((mark) => mark.getAttribute("data-anatomy-mark")).sort((a, b) => Number(a) - Number(b)),
    dimmed: [...root.querySelectorAll('[data-anatomy-shown="false"]')].map((row) => row.getAttribute("data-anatomy-part")).sort(),
  }))).toEqual({ marks: expected, dimmed: [...undrawn].sort() });
}

for (const slug of Object.keys(DETAIL_SPECS)) {
  test(`${slug}: the anatomy figure numbers every part it draws`, async ({ page }) => {
    await gotoDocs(page, `/components/${slug}`, { viewport: DESKTOP });
    const section = page.locator(ANATOMY);
    await section.scrollIntoViewIfNeeded();
    await expectAnatomy(section, slug, Object.keys(UNDRAWN[slug] ?? {}));
  });
}

for (const { slug, name, openUndrawn } of [
  { slug: "model-selector", name: "Model: GPT-5", openUndrawn: [] },
  { slug: "open-in-chat", name: "Open in chat", openUndrawn: [] },
  { slug: "voice-selector", name: "Voice, Alloy", openUndrawn: ["Preview"] },
  { slug: "mic-selector", name: "Microphone, Studio Condenser", openUndrawn: ["Level"] },
]) {
  test(`${slug}: opening and dismissing the picker updates its anatomy`, async ({ page }) => {
    await gotoDocs(page, `/components/${slug}`, { viewport: DESKTOP });
    const section = page.locator(ANATOMY);
    const trigger = section.getByRole("button", { name, exact: true });
    const closedUndrawn = Object.keys(UNDRAWN[slug]);

    await expectAnatomy(section, slug, closedUndrawn);
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expectAnatomy(section, slug, openUndrawn);
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expectAnatomy(section, slug, closedUndrawn);
  });
}

test("package-info: the change badge follows the Change axis", async ({ page }) => {
  await gotoDocs(page, "/components/package-info", { viewport: DESKTOP });
  const section = page.locator(ANATOMY);
  const changes = page.locator(PLAYGROUND).getByRole("radiogroup", { name: "Change" });
  await changes.getByRole("radio", { name: "minor", exact: true }).click();
  await expectAnatomy(section, "package-info", ["Dependencies", "Content"]);
  await changes.getByRole("radio", { name: "default", exact: true }).click();
  await expectAnatomy(section, "package-info", ["Change", "Dependencies", "Content"]);
});

test("generated-image: anatomy follows the picture through loading and error states", async ({ page }) => {
  await gotoDocs(page, "/components/generated-image", { viewport: DESKTOP });
  const section = page.locator(ANATOMY);
  const status = page.locator(PLAYGROUND).getByRole("radiogroup", { name: "Status" });
  await expectAnatomy(section, "generated-image", ["Placeholder", "Error"]);
  await status.getByRole("radio", { name: "running", exact: true }).click();
  await expectAnatomy(section, "generated-image", ["Image", "Error"]);
  await status.getByRole("radio", { name: "error", exact: true }).click();
  await expectAnatomy(section, "generated-image", ["Placeholder", "Image"]);
  await status.getByRole("radio", { name: "default", exact: true }).click();
  await expectAnatomy(section, "generated-image", ["Placeholder", "Error"]);
});

test("web-preview: opening an empty console leaves its Console line dimmed", async ({ page }) => {
  await gotoDocs(page, "/components/web-preview", { viewport: DESKTOP });
  const section = page.locator(ANATOMY);
  await section.getByRole("button", { name: "Console, 0 lines", exact: true }).click();
  await expect(section.getByRole("log")).toBeVisible();
  await expectAnatomy(section, "web-preview", ["Console line"]);
});

test("audio-player: enabling and disabling the volume slider updates its anatomy", async ({ page }) => {
  await gotoDocs(page, "/components/audio-player", { viewport: DESKTOP });
  const section = page.locator(ANATOMY);
  const volume = page.locator(PLAYGROUND).getByRole("switch", { name: "showVolume", exact: true });
  await volume.click();
  await expectAnatomy(section, "audio-player", []);
  await volume.click();
  await expectAnatomy(section, "audio-player", ["Volume"]);
});

test("speech-input: the ring follows listening and Reduced Motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await gotoDocs(page, "/components/speech-input", { viewport: DESKTOP });
  const section = page.locator(ANATOMY);
  await section.getByRole("button", { name: "Start voice input", exact: true }).click();
  await expectAnatomy(section, "speech-input", []);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expectAnatomy(section, "speech-input", ["Ring"]);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expectAnatomy(section, "speech-input", []);
  await section.getByRole("button", { name: "Stop voice input", exact: true }).click();
  await expectAnatomy(section, "speech-input", ["Ring"]);
});

test("input-otp: the caret follows prerendered autofocus, blur and refocus", async ({ page }) => {
  await gotoDocs(page, "/components/input-otp", { viewport: DESKTOP });
  const section = page.locator(ANATOMY);
  await section.scrollIntoViewIfNeeded();
  const input = section.getByRole("textbox", { name: "One-time code" });
  const mark = section.locator('[data-anatomy-mark="3"]');
  const legend = section.locator('[data-anatomy-part="Caret"]');

  // The browser focuses the prerendered input before its onFocus listener hydrates.
  // The caret must reflect that initial focus without requiring a second focus event.
  await expect(input).toBeFocused();
  await expect(mark).toHaveCount(1);
  await expect(legend).toHaveAttribute("data-anatomy-shown", "true");

  await input.blur();
  await expect(input).not.toBeFocused();
  await expect(mark).toHaveCount(0);
  await expect(legend).toHaveAttribute("data-anatomy-shown", "false");

  await input.focus();
  await expect(input).toBeFocused();
  await expect(mark).toHaveCount(1);
  await expect(legend).toHaveAttribute("data-anatomy-shown", "true");
});

test("every undrawn part is a part its spec lists", () => {
  for (const [slug, parts] of Object.entries(UNDRAWN)) for (const part of Object.keys(parts)) expect(DETAIL_SPECS[slug]?.anatomy.parts).toContain(part);
});
