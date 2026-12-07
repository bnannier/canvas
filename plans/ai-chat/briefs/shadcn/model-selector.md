# shadcn.io facts: Model Selector

Behaviour reference only. Source page: https://www.shadcn.io/ui/model-selector (read 2026-12-05; fetched: true). Kind on shadcn.io: **pattern** (a documented composition with no installable file of its own).
Paraphrased notes on anatomy, states and rules. Nothing here is Canvas code or the Canvas look; class names and DOM details are recorded only to show which mechanisms are browser-only.

## Purpose

A pair of small menus in the chat composer that choose the model and the reasoning effort for the next message. Each trigger displays the current value so the setting stays visible. Each menu is a single-choice radio list; the model list is grouped by provider. Use a searchable Combobox for dozens of models.

## Parts and props

### (no props of its own)

Built from Dropdown Menu and Input Group: DropdownMenu, DropdownMenuTrigger (rendered as InputGroupButton), DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, inside an InputGroupAddon block-end.

| Prop | Type | Default | Notes |
|---|---|---|---|
| `DropdownMenuRadioGroup value / onValueChange` | `string / setter` |  | Selected id and its change handler, owned by the app. |
| `DropdownMenuRadioItem closeOnClick` | `boolean` |  | Demo sets it so picking closes the menu. |
| `DropdownMenuRadioItem disabled` | `boolean` |  | Dims and blocks an item (e.g. paid model for free users). |
| `DropdownMenuContent align / width` | `align=start; w-48 model, w-36 effort` |  | Menu alignment and width in the demo. |

## States

- Closed/open for each menu.
- Selected item shows a check (aria-checked).
- Disabled item: dimmed, cannot be picked by pointer or keyboard.
- Send disabled when message empty.

## Behaviour rules

- Model state defaults to the first model (gpt-5); effort defaults to medium; both owned by the app and read at send time.
- Trigger shows current model name with a chevron; effort trigger shows a muted word Effort followed by the value, e.g. Effort Medium.
- Model menu is grouped by provider: label per provider, separators between groups. Effort menu has one Effort label group with low, medium, high.
- Picking an item sets state and closes the menu (closeOnClick); clicking the already checked item keeps it checked, so there is always a selection.
- Persistence between visits is the app's job (localStorage or user settings); validate the saved id against the current list.
- Server side: send model id and effort with each message, e.g. sendMessage({ text }, { body: { effort, model } }); the route looks the id up in an allow-list table with a default fallback and maps effort to provider options (anthropic effort, openai reasoningEffort).
- A disabled item does not block a forged request; server must enforce.
- Provider logos go before the name inside items, aria-hidden, or once beside the provider label.

## Keyboard and accessibility

- Trigger is a button with aria-haspopup and aria-expanded; menu takes its name from the trigger.
- Give each trigger an aria-label naming the setting and value (Model: GPT-5, Effort: Medium).
- Radio items report aria-checked; provider labels name their groups.
- Enter/Space on trigger opens with focus on first item; ArrowDown opens on first, ArrowUp on last. In menu: arrows move with wrap, Home/End jump, Enter/Space picks and closes, Esc closes without change and returns focus to the trigger.
- Typing a letter finds an item by its text.

## Composed from

- Dropdown Menu
- Input Group
- Button (via InputGroupButton)

## Dependencies

- Base UI Menu (via Dropdown Menu), needed by component
- lucide-react icons (ChevronDownIcon, PlusIcon, ArrowUpIcon): demo
- ai, @ai-sdk/anthropic, @ai-sdk/openai (streamText, convertToModelMessages): AI SDK example route only

## Browser-only mechanisms

- Popup menu in a portal with Base UI roving focus and typeahead
- hover/keyboard highlight
- form requestSubmit in the demo
- localStorage persistence suggestion

## Data shapes

- providers: [{ name: string, models: [{ id: string, name: string }] }]; models = flat list of those
- efforts: [{ id: "low"|"medium"|"high", name }]
- Request body: { messages, model: id, effort: "low"|"medium"|"high" }

## Examples on the page

- [object Object]

## AI Elements equivalent

AI SDK Elements Model Selector, which was a searchable list in a Dialog. Migration maps ModelSelector to DropdownMenu, ModelSelectorTrigger to DropdownMenuTrigger, Content to DropdownMenuContent, List to DropdownMenuRadioGroup, Group to DropdownMenuGroup with Label, Item to DropdownMenuRadioItem with closeOnClick, Separator, Shortcut. Search parts (Input, Empty, Dialog) stay on Command or are removed; Logo, LogoGroup, Name unchanged.

## Notes

Wrapper in the demo is max-w-lg and fills the row. Trigger buttons are size sm outline with ms-auto on the model trigger. No search field.

## Unverified

- Placement and side offsets of the menu popup are not specified beyond align start.
