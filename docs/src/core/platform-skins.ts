import { Wizard as WizardIOS } from "../../../src/organisms/wizard/wizard.ios.js";
import { Wizard as WizardAndroid } from "../../../src/organisms/wizard/wizard.android.js";
import { Attachment as AttachmentIOS } from "../../../src/molecules/attachment/attachment.ios.js";
import { WebPreview as WebPreviewIOS } from "../../../src/organisms/web-preview/web-preview.ios.js";
import { Artifact as ArtifactIOS } from "../../../src/organisms/artifact/artifact.ios.js";
import { SchemaDisplay as SchemaDisplayIOS } from "../../../src/organisms/schema-display/schema-display.ios.js";
import { AgentCard as AgentCardIOS } from "../../../src/organisms/agent-card/agent-card.ios.js";
import { SandboxRun as SandboxRunIOS } from "../../../src/organisms/sandbox-run/sandbox-run.ios.js";
import { Sandbox as SandboxIOS } from "../../../src/organisms/sandbox/sandbox.ios.js";
import { Commit as CommitIOS } from "../../../src/molecules/commit/commit.ios.js";
import { PackageInfo as PackageInfoIOS } from "../../../src/molecules/package-info/package-info.ios.js";
import { EnvironmentVariables as EnvironmentVariablesIOS } from "../../../src/molecules/environment-variables/environment-variables.ios.js";
import { FlowEditor as FlowEditorIOS } from "../../../src/organisms/flow-editor/flow-editor.ios.js";
import { Attachment as AttachmentAndroid } from "../../../src/molecules/attachment/attachment.android.js";
import { WebPreview as WebPreviewAndroid } from "../../../src/organisms/web-preview/web-preview.android.js";
import { Artifact as ArtifactAndroid } from "../../../src/organisms/artifact/artifact.android.js";
import { SchemaDisplay as SchemaDisplayAndroid } from "../../../src/organisms/schema-display/schema-display.android.js";
import { AgentCard as AgentCardAndroid } from "../../../src/organisms/agent-card/agent-card.android.js";
import { SandboxRun as SandboxRunAndroid } from "../../../src/organisms/sandbox-run/sandbox-run.android.js";
import { Sandbox as SandboxAndroid } from "../../../src/organisms/sandbox/sandbox.android.js";
import { Commit as CommitAndroid } from "../../../src/molecules/commit/commit.android.js";
import { PackageInfo as PackageInfoAndroid } from "../../../src/molecules/package-info/package-info.android.js";
import { EnvironmentVariables as EnvironmentVariablesAndroid } from "../../../src/molecules/environment-variables/environment-variables.android.js";
import { FlowEditor as FlowEditorAndroid } from "../../../src/organisms/flow-editor/flow-editor.android.js";
import { Message as MessageIOS } from "../../../src/molecules/message/message.ios.js";
import { MessageScroller as MessageScrollerIOS } from "../../../src/organisms/message-scroller/message-scroller.ios.js";
import { Chat as ChatIOS, ChatThread as ChatThreadIOS, ChatMessage as ChatMessageIOS, ChatComposer as ChatComposerIOS, Markdown as MarkdownIOS } from "../../../src/organisms/chat/chat.ios.js";
import { Message as MessageAndroid } from "../../../src/molecules/message/message.android.js";
import { MessageScroller as MessageScrollerAndroid } from "../../../src/organisms/message-scroller/message-scroller.android.js";
import { Chat as ChatAndroid, ChatThread as ChatThreadAndroid, ChatMessage as ChatMessageAndroid, ChatComposer as ChatComposerAndroid, Markdown as MarkdownAndroid } from "../../../src/organisms/chat/chat.android.js";
// The registry of components that ship platform skins, ported from the web docs'
// platform-components.ts. The WEB docs preview the iOS and Android skins by importing
// the real `.ios`/`.android` files by LITERAL path (a bare/barrel import only ever
// resolves the web file in a browser bundler). This table is used ONLY on the web
// build (see build-scopes.web.tsx); on a real device Metro resolves these files
// automatically by platform extension, so build-scopes.native.tsx never imports it.

import { Switch as SwitchIOS } from "../../../src/atoms/switch/switch.ios.js";
import { Switch as SwitchAndroid } from "../../../src/atoms/switch/switch.android.js";
import { Button as ButtonIOS } from "../../../src/atoms/button/button.ios.js";
import { Button as ButtonAndroid } from "../../../src/atoms/button/button.android.js";
import { Checkbox as CheckboxIOS } from "../../../src/atoms/checkbox/checkbox.ios.js";
import { Checkbox as CheckboxAndroid } from "../../../src/atoms/checkbox/checkbox.android.js";
import { Radio as RadioIOS, RadioGroup as RadioGroupIOS } from "../../../src/atoms/radio/radio.ios.js";
import { Radio as RadioAndroid, RadioGroup as RadioGroupAndroid } from "../../../src/atoms/radio/radio.android.js";
import { Input as InputIOS } from "../../../src/atoms/input/input.ios.js";
import { Input as InputAndroid } from "../../../src/atoms/input/input.android.js";
import { Textarea as TextareaIOS } from "../../../src/atoms/textarea/textarea.ios.js";
import { Textarea as TextareaAndroid } from "../../../src/atoms/textarea/textarea.android.js";
import { ButtonGroup as ButtonGroupIOS } from "../../../src/atoms/button-group/button-group.ios.js";
import { ButtonGroup as ButtonGroupAndroid } from "../../../src/atoms/button-group/button-group.android.js";
import { Select as SelectIOS } from "../../../src/atoms/select/select.ios.js";
import { Select as SelectAndroid } from "../../../src/atoms/select/select.android.js";
import { Autocomplete as AutocompleteIOS } from "../../../src/atoms/autocomplete/autocomplete.ios.js";
import { Autocomplete as AutocompleteAndroid } from "../../../src/atoms/autocomplete/autocomplete.android.js";
import { OpenInChat as OpenInChatIOS } from "../../../src/molecules/open-in-chat/open-in-chat.ios.js";
import { ModelSelector as ModelSelectorIOS } from "../../../src/molecules/model-selector/model-selector.ios.js";
import { ContextMeter as ContextMeterIOS } from "../../../src/molecules/context-meter/context-meter.ios.js";
import { Dropdown as DropdownIOS } from "../../../src/atoms/dropdown/dropdown.ios.js";
import { OpenInChat as OpenInChatAndroid } from "../../../src/molecules/open-in-chat/open-in-chat.android.js";
import { ModelSelector as ModelSelectorAndroid } from "../../../src/molecules/model-selector/model-selector.android.js";
import { ContextMeter as ContextMeterAndroid } from "../../../src/molecules/context-meter/context-meter.android.js";
import { Dropdown as DropdownAndroid } from "../../../src/atoms/dropdown/dropdown.android.js";
import { InlineCitation as InlineCitationIOS } from "../../../src/molecules/inline-citation/inline-citation.ios.js";
import { Popover as PopoverIOS } from "../../../src/atoms/popover/popover.ios.js";
import { Suggestion as SuggestionAndroid, Suggestions as SuggestionsAndroid } from "../../../src/molecules/suggestions/suggestions.android.js";
import { InlineCitation as InlineCitationAndroid } from "../../../src/molecules/inline-citation/inline-citation.android.js";
import { Popover as PopoverAndroid } from "../../../src/atoms/popover/popover.android.js";
import { Tooltip as TooltipIOS } from "../../../src/atoms/tooltip/tooltip.ios.js";
import { Tooltip as TooltipAndroid } from "../../../src/atoms/tooltip/tooltip.android.js";
import { RowMenu as RowMenuIOS } from "../../../src/organisms/row-menu/row-menu.ios.js";
import { RowMenu as RowMenuAndroid } from "../../../src/organisms/row-menu/row-menu.android.js";
import { Dialog as DialogIOS } from "../../../src/organisms/dialog/dialog.ios.js";
import { Dialog as DialogAndroid } from "../../../src/organisms/dialog/dialog.android.js";
import { AlertDialog as AlertDialogIOS } from "../../../src/molecules/alert-dialog/alert-dialog.ios.js";
import { AlertDialog as AlertDialogAndroid } from "../../../src/molecules/alert-dialog/alert-dialog.android.js";
import { Alert as AlertIOS } from "../../../src/molecules/alert/alert.ios.js";
import { Alert as AlertAndroid } from "../../../src/molecules/alert/alert.android.js";
import { Spinner as SpinnerIOS } from "../../../src/atoms/spinner/spinner.ios.js";
import { Spinner as SpinnerAndroid } from "../../../src/atoms/spinner/spinner.android.js";
import { TabBar as TabBarIOS } from "../../../src/organisms/tab-bar/tab-bar.ios.js";
import { TabBar as TabBarAndroid } from "../../../src/organisms/tab-bar/tab-bar.android.js";
import { Tabs as TabsIOS } from "../../../src/organisms/tabs/tabs.ios.js";
import { Tabs as TabsAndroid } from "../../../src/organisms/tabs/tabs.android.js";
import { Steps as StepsIOS } from "../../../src/organisms/steps/steps.ios.js";
import { Steps as StepsAndroid } from "../../../src/organisms/steps/steps.android.js";
import { Navbar as NavbarIOS } from "../../../src/organisms/navbars/navbars.ios.js";
import { Navbar as NavbarAndroid } from "../../../src/organisms/navbars/navbars.android.js";
import { Sidebar as SidebarIOS } from "../../../src/organisms/sidebar/sidebar.ios.js";
import { Sidebar as SidebarAndroid } from "../../../src/organisms/sidebar/sidebar.android.js";
import { Calendar as CalendarIOS } from "../../../src/organisms/calendar/calendar.ios.js";
import { Calendar as CalendarAndroid } from "../../../src/organisms/calendar/calendar.android.js";
import { Board as BoardIOS } from "../../../src/organisms/board/board.ios.js";
import { Board as BoardAndroid } from "../../../src/organisms/board/board.android.js";
// Avatar and AvatarGroup alias the web skin on both platforms, so they are the web build
// by construction and stay out of the tables; only the pill's menu differs per OS.
import { AvatarMenu as AvatarMenuIOS } from "../../../src/atoms/avatar/avatar.ios.js";
import { AvatarMenu as AvatarMenuAndroid } from "../../../src/atoms/avatar/avatar.android.js";
import { Breadcrumb as BreadcrumbIOS, BreadcrumbItem as BreadcrumbItemIOS } from "../../../src/atoms/breadcrumb/breadcrumb.ios.js";
import { Breadcrumb as BreadcrumbAndroid, BreadcrumbItem as BreadcrumbItemAndroid } from "../../../src/atoms/breadcrumb/breadcrumb.android.js";
import { Slider as SliderIOS } from "../../../src/atoms/slider/slider.ios.js";
import { Slider as SliderAndroid } from "../../../src/atoms/slider/slider.android.js";
import { Progress as ProgressIOS } from "../../../src/atoms/progress/progress.ios.js";
import { Progress as ProgressAndroid } from "../../../src/atoms/progress/progress.android.js";
import { Accordion as AccordionIOS } from "../../../src/molecules/accordion/accordion.ios.js";
import { Accordion as AccordionAndroid } from "../../../src/molecules/accordion/accordion.android.js";
import { ActionSheet as ActionSheetIOS } from "../../../src/organisms/action-sheet/action-sheet.ios.js";
import { ActionSheet as ActionSheetAndroid } from "../../../src/organisms/action-sheet/action-sheet.android.js";
import { ActionPanel as ActionPanelIOS } from "../../../src/molecules/action-panels/action-panels.ios.js";
import { MessageBranch as MessageBranchIOS } from "../../../src/molecules/message-branch/message-branch.ios.js";
import { Checkpoint as CheckpointIOS } from "../../../src/molecules/checkpoint/checkpoint.ios.js";
import { Confirmation as ConfirmationIOS } from "../../../src/molecules/confirmation/confirmation.ios.js";
import { ActionPanel as ActionPanelAndroid } from "../../../src/molecules/action-panels/action-panels.android.js";
import { MessageBranch as MessageBranchAndroid } from "../../../src/molecules/message-branch/message-branch.android.js";
import { Checkpoint as CheckpointAndroid } from "../../../src/molecules/checkpoint/checkpoint.android.js";
import { Confirmation as ConfirmationAndroid } from "../../../src/molecules/confirmation/confirmation.android.js";
import { Card as CardIOS, CardMedia as CardMediaIOS, CardTitle as CardTitleIOS } from "../../../src/molecules/card/card.ios.js";
import { Card as CardAndroid, CardMedia as CardMediaAndroid, CardTitle as CardTitleAndroid } from "../../../src/molecules/card/card.android.js";
import { DescriptionList as DescriptionListIOS } from "../../../src/molecules/description-lists/description-lists.ios.js";
import { DescriptionList as DescriptionListAndroid } from "../../../src/molecules/description-lists/description-lists.android.js";
import { Field as FieldIOS } from "../../../src/molecules/field/field.ios.js";
import { Field as FieldAndroid } from "../../../src/molecules/field/field.android.js";
import { EmptyState as EmptyStateIOS } from "../../../src/molecules/empty-state/empty-state.ios.js";
import { EmptyState as EmptyStateAndroid } from "../../../src/molecules/empty-state/empty-state.android.js";
import { Feed as FeedIOS } from "../../../src/molecules/feeds/feeds.ios.js";
import { Feed as FeedAndroid } from "../../../src/molecules/feeds/feeds.android.js";
import { Form as FormIOS } from "../../../src/molecules/form/form.ios.js";
import { Form as FormAndroid } from "../../../src/molecules/form/form.android.js";
import { GridList as GridListIOS } from "../../../src/molecules/grid-lists/grid-lists.ios.js";
import { GridList as GridListAndroid } from "../../../src/molecules/grid-lists/grid-lists.android.js";
import { MediaObject as MediaObjectIOS } from "../../../src/molecules/media-objects/media-objects.ios.js";
import { MediaObject as MediaObjectAndroid } from "../../../src/molecules/media-objects/media-objects.android.js";
import { PhoneInput as PhoneInputIOS } from "../../../src/molecules/phone-input/phone-input.ios.js";
import { PhoneInput as PhoneInputAndroid } from "../../../src/molecules/phone-input/phone-input.android.js";
import { StackedList as StackedListIOS } from "../../../src/molecules/stacked-lists/stacked-lists.ios.js";
import { StackedList as StackedListAndroid } from "../../../src/molecules/stacked-lists/stacked-lists.android.js";
import { Stats as StatsIOS } from "../../../src/molecules/stats/stats.ios.js";
import { Stats as StatsAndroid } from "../../../src/molecules/stats/stats.android.js";
import { Command as CommandIOS } from "../../../src/organisms/command/command.ios.js";
import { Command as CommandAndroid } from "../../../src/organisms/command/command.android.js";
import { DataTable as DataTableIOS } from "../../../src/organisms/data-table/data-table.ios.js";
import { DataTable as DataTableAndroid } from "../../../src/organisms/data-table/data-table.android.js";
import { Drawer as DrawerIOS } from "../../../src/organisms/drawer/drawer.ios.js";
import { Drawer as DrawerAndroid } from "../../../src/organisms/drawer/drawer.android.js";
import { FilterPanel as FilterPanelIOS } from "../../../src/organisms/filter-panel/filter-panel.ios.js";
import { FilterPanel as FilterPanelAndroid } from "../../../src/organisms/filter-panel/filter-panel.android.js";
import { Stepper as StepperIOS } from "../../../src/atoms/stepper/stepper.ios.js";
import { Stepper as StepperAndroid } from "../../../src/atoms/stepper/stepper.android.js";
import { InputOTP as InputOTPIOS } from "../../../src/atoms/input-otp/input-otp.ios.js";
import { InputOTP as InputOTPAndroid } from "../../../src/atoms/input-otp/input-otp.android.js";
import { Collapsible as CollapsibleIOS } from "../../../src/molecules/collapsible/collapsible.ios.js";
import { Collapsible as CollapsibleAndroid } from "../../../src/molecules/collapsible/collapsible.android.js";
import { Carousel as CarouselIOS } from "../../../src/organisms/carousel/carousel.ios.js";
import { Carousel as CarouselAndroid } from "../../../src/organisms/carousel/carousel.android.js";
import { Toast as ToastAndroid, ToastProvider as ToastProviderAndroid, useToast as useToastAndroid } from "../../../src/organisms/toast/toast.android.js";
import { Chip as ChipAndroid } from "../../../src/atoms/chip/chip.android.js";
import { DragDropProvider as DragDropProviderIOS, DropZone as DropZoneIOS, Draggable as DraggableIOS, DragHandle as DragHandleIOS, ReorderControls as ReorderControlsIOS } from "../../../src/organisms/drag-drop/drag-drop.ios.js";
import { DragDropProvider as DragDropProviderAndroid, DropZone as DropZoneAndroid, Draggable as DraggableAndroid, DragHandle as DragHandleAndroid, ReorderControls as ReorderControlsAndroid } from "../../../src/organisms/drag-drop/drag-drop.android.js";
import { DashboardGrid as DashboardGridIOS } from "../../../src/organisms/dashboard-grid/dashboard-grid.ios.js";
import { DashboardGrid as DashboardGridAndroid } from "../../../src/organisms/dashboard-grid/dashboard-grid.android.js";
// MetricBreakdown's iOS build injects the iOS Chip, which aliases the web skin, over the
// charts' shared skin, so it is the web build there and stays out of the ios table; its
// Android build injects the Material 3 Chip.
import { MetricBreakdown as MetricBreakdownAndroid } from "../../../src/charts/metric-breakdown/metric-breakdown.android.js";
import { GeoMap as GeoMapIOS } from "../../../src/charts/geo-map/geo-map.ios.js";
import { GeoMap as GeoMapAndroid } from "../../../src/charts/geo-map/geo-map.android.js";
import { CodeEditor as CodeEditorIOS } from "../../../src/molecules/code-editor/code-editor.ios.js";
import { VoiceSelector as VoiceSelectorIOS } from "../../../src/organisms/voice-selector/voice-selector.ios.js";
import { MicSelector as MicSelectorIOS } from "../../../src/organisms/mic-selector/mic-selector.ios.js";
import { SpeechInput as SpeechInputIOS } from "../../../src/molecules/speech-input/speech-input.ios.js";
import { AudioPlayer as AudioPlayerIOS } from "../../../src/molecules/audio-player/audio-player.ios.js";
import { Video as VideoIOS } from "../../../src/atoms/video/video.ios.js";
import { CodeEditor as CodeEditorAndroid } from "../../../src/molecules/code-editor/code-editor.android.js";
import { VoiceSelector as VoiceSelectorAndroid } from "../../../src/organisms/voice-selector/voice-selector.android.js";
import { MicSelector as MicSelectorAndroid } from "../../../src/organisms/mic-selector/mic-selector.android.js";
import { SpeechInput as SpeechInputAndroid } from "../../../src/molecules/speech-input/speech-input.android.js";
import { AudioPlayer as AudioPlayerAndroid } from "../../../src/molecules/audio-player/audio-player.android.js";
import { Video as VideoAndroid } from "../../../src/atoms/video/video.android.js";

export const PLATFORM_SKINS: Record<"ios" | "android", Record<string, unknown>> = {
  ios: {
    Artifact: ArtifactIOS,
    SchemaDisplay: SchemaDisplayIOS,
    AgentCard: AgentCardIOS,
    SandboxRun: SandboxRunIOS,
    CodeEditor: CodeEditorIOS,
    VoiceSelector: VoiceSelectorIOS,
    MicSelector: MicSelectorIOS,
    SpeechInput: SpeechInputIOS,
    AudioPlayer: AudioPlayerIOS,
    Video: VideoIOS, Switch: SwitchIOS, Button: ButtonIOS, Checkbox: CheckboxIOS, Radio: RadioIOS, RadioGroup: RadioGroupIOS,
    Input: InputIOS, Textarea: TextareaIOS, ButtonGroup: ButtonGroupIOS, Select: SelectIOS,
    Autocomplete: AutocompleteIOS, Dropdown: DropdownIOS, ModelSelector: ModelSelectorIOS, OpenInChat: OpenInChatIOS, ContextMeter: ContextMeterIOS, InlineCitation: InlineCitationIOS, Popover: PopoverIOS, Tooltip: TooltipIOS,
    RowMenu: RowMenuIOS, Dialog: DialogIOS, Wizard: WizardIOS, FlowEditor: FlowEditorIOS, AlertDialog: AlertDialogIOS, Alert: AlertIOS,
    Spinner: SpinnerIOS, TabBar: TabBarIOS, Tabs: TabsIOS, Steps: StepsIOS,
    Navbar: NavbarIOS, Sidebar: SidebarIOS, Calendar: CalendarIOS,
    AvatarMenu: AvatarMenuIOS,
    Breadcrumb: BreadcrumbIOS, Slider: SliderIOS, Progress: ProgressIOS,
    Accordion: AccordionIOS, ActionSheet: ActionSheetIOS,
    MessageBranch: MessageBranchIOS,
    Checkpoint: CheckpointIOS,
    Confirmation: ConfirmationIOS, ActionPanel: ActionPanelIOS, Card: CardIOS, CardMedia: CardMediaIOS, CardTitle: CardTitleIOS, DescriptionList: DescriptionListIOS,
    EmptyState: EmptyStateIOS, Field: FieldIOS, Feed: FeedIOS, Form: FormIOS,
    GridList: GridListIOS, MediaObject: MediaObjectIOS, PhoneInput: PhoneInputIOS, StackedList: StackedListIOS, Stats: StatsIOS,
    Attachment: AttachmentIOS, Commit: CommitIOS, PackageInfo: PackageInfoIOS, EnvironmentVariables: EnvironmentVariablesIOS, WebPreview: WebPreviewIOS, Sandbox: SandboxIOS,
    Message: MessageIOS,
    MessageScroller: MessageScrollerIOS,
    Chat: ChatIOS, ChatThread: ChatThreadIOS, ChatMessage: ChatMessageIOS, ChatComposer: ChatComposerIOS, Markdown: MarkdownIOS, Command: CommandIOS, DataTable: DataTableIOS, Drawer: DrawerIOS, FilterPanel: FilterPanelIOS,
    Stepper: StepperIOS, InputOTP: InputOTPIOS, Collapsible: CollapsibleIOS,
    Carousel: CarouselIOS,
    Board: BoardIOS, BreadcrumbItem: BreadcrumbItemIOS,
    DragDropProvider: DragDropProviderIOS, DropZone: DropZoneIOS, Draggable: DraggableIOS, DragHandle: DragHandleIOS, ReorderControls: ReorderControlsIOS,
    DashboardGrid: DashboardGridIOS, GeoMap: GeoMapIOS,
  },
  android: {
    Artifact: ArtifactAndroid,
    SchemaDisplay: SchemaDisplayAndroid,
    AgentCard: AgentCardAndroid,
    SandboxRun: SandboxRunAndroid,
    CodeEditor: CodeEditorAndroid,
    VoiceSelector: VoiceSelectorAndroid,
    MicSelector: MicSelectorAndroid,
    SpeechInput: SpeechInputAndroid,
    AudioPlayer: AudioPlayerAndroid,
    Video: VideoAndroid, Switch: SwitchAndroid, Button: ButtonAndroid, Checkbox: CheckboxAndroid, Radio: RadioAndroid, RadioGroup: RadioGroupAndroid,
    Input: InputAndroid, Textarea: TextareaAndroid, ButtonGroup: ButtonGroupAndroid, Select: SelectAndroid,
    Autocomplete: AutocompleteAndroid, Dropdown: DropdownAndroid, ModelSelector: ModelSelectorAndroid, OpenInChat: OpenInChatAndroid, ContextMeter: ContextMeterAndroid, InlineCitation: InlineCitationAndroid, Popover: PopoverAndroid, Tooltip: TooltipAndroid,
    RowMenu: RowMenuAndroid, Dialog: DialogAndroid, Wizard: WizardAndroid, FlowEditor: FlowEditorAndroid, AlertDialog: AlertDialogAndroid, Alert: AlertAndroid,
    Spinner: SpinnerAndroid, TabBar: TabBarAndroid, Tabs: TabsAndroid, Steps: StepsAndroid,
    Navbar: NavbarAndroid, Sidebar: SidebarAndroid, Calendar: CalendarAndroid,
    AvatarMenu: AvatarMenuAndroid,
    Breadcrumb: BreadcrumbAndroid, Slider: SliderAndroid, Progress: ProgressAndroid,
    Accordion: AccordionAndroid, ActionSheet: ActionSheetAndroid,
    MessageBranch: MessageBranchAndroid,
    Checkpoint: CheckpointAndroid,
    Confirmation: ConfirmationAndroid, ActionPanel: ActionPanelAndroid, Card: CardAndroid, CardMedia: CardMediaAndroid, CardTitle: CardTitleAndroid, DescriptionList: DescriptionListAndroid,
    EmptyState: EmptyStateAndroid, Field: FieldAndroid, Feed: FeedAndroid, Form: FormAndroid,
    GridList: GridListAndroid, MediaObject: MediaObjectAndroid, PhoneInput: PhoneInputAndroid, StackedList: StackedListAndroid, Stats: StatsAndroid,
    Suggestions: SuggestionsAndroid, Suggestion: SuggestionAndroid,
    Attachment: AttachmentAndroid, Commit: CommitAndroid, PackageInfo: PackageInfoAndroid, EnvironmentVariables: EnvironmentVariablesAndroid, WebPreview: WebPreviewAndroid, Sandbox: SandboxAndroid,
    Message: MessageAndroid,
    MessageScroller: MessageScrollerAndroid,
    Chat: ChatAndroid, ChatThread: ChatThreadAndroid, ChatMessage: ChatMessageAndroid, ChatComposer: ChatComposerAndroid, Markdown: MarkdownAndroid, Command: CommandAndroid, DataTable: DataTableAndroid, Drawer: DrawerAndroid, FilterPanel: FilterPanelAndroid,
    Stepper: StepperAndroid, InputOTP: InputOTPAndroid, Collapsible: CollapsibleAndroid,
    Carousel: CarouselAndroid, Toast: ToastAndroid, ToastProvider: ToastProviderAndroid, useToast: useToastAndroid,
    Chip: ChipAndroid,
    Board: BoardAndroid, BreadcrumbItem: BreadcrumbItemAndroid,
    DragDropProvider: DragDropProviderAndroid, DropZone: DropZoneAndroid, Draggable: DraggableAndroid, DragHandle: DragHandleAndroid, ReorderControls: ReorderControlsAndroid,
    DashboardGrid: DashboardGridAndroid, MetricBreakdown: MetricBreakdownAndroid, GeoMap: GeoMapAndroid,
  },
};
