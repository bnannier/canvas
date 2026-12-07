import { useEffect, useState, useRef, type ComponentType, type ReactNode } from "react";
import { Linking, type GestureResponderEvent, type ScrollView as NativeScrollView } from "react-native";
import { Icon, type IconName } from "../../atoms/icon/icon.js";
import { View, Text, Pressable, ScrollView, GlassSurface, useFillStyle, useTheme, useMeasuredWidth, widths, useControllableState, innerFill, statusColors, type LayoutStyle } from "../../style/index.js";
import { AnatomyScope, AnatomyPart, useAnatomyPart, withPartLayout } from "../../style/anatomy.js";
import { devWarn } from "../../style/dev-warn.js";
import { useHover } from "../../style/hover.js";
import { WebFrame, WEB_FRAME_EXPECTED } from "../../style/web-frame/web-frame.js";
import type { WebFrameProps } from "../../style/web-frame/web-frame-props.js";
import type { WebPreviewSkin } from "./web-preview.styles.js";
import { allows, loads, normalizeAddress, createHistory, visit, settle, back, forward, canGoBack, canGoForward, bridgeScript, parseBridge, appendLog, levelOf, clock, logName, consoleName } from "./web-preview.logic.js";
import type { ButtonProps } from "../../atoms/button/button.shared.js";
import type { InputProps } from "../../atoms/input/input.shared.js";
import type { TooltipProps } from "../../atoms/tooltip/tooltip.shared.js";
import type { SpinnerProps } from "../../atoms/spinner/spinner.shared.js";
import type { EmptyStateProps } from "../../molecules/empty-state/empty-state.shared.js";

/** One console line. */
export interface WebPreviewLog {
  /** A stable key. Defaults to the line's index. */
  id?: string | number;
  /** The line's text. */
  message: string;
  /** When it was logged: a Date or epoch milliseconds. Drawn as hh:mm:ss on a 24-hour clock. */
  timestamp?: Date | number;
  // Level (pick one; none is a plain line). Precedence: error, then warning.
  /** An error: the error ink and glyph, and "Error" in the line's name. */
  error?: boolean;
  /** A warning: the warning ink and glyph, and "Warning" in the line's name. */
  warning?: boolean;
}

/** One extra toolbar button, drawn after the address field. */
export interface WebPreviewAction {
  /** The glyph. */
  icon: IconName;
  /** The button's name and tooltip. */
  label: string;
  /** Called when the button is pressed. */
  onPress?: (event: GestureResponderEvent) => void;
  /** Takes the button out of use. */
  disabled?: boolean;
  /** Draws the button as on (a maximize toggle). */
  selected?: boolean;
}

export interface WebPreviewProps {
  // Address.
  /** The open address. Omit for uncontrolled use. A new value is a visit Back returns from. */
  url?: string;
  /** The address the preview starts on, uncontrolled. */
  defaultUrl?: string;
  /** Called with the address after every navigation: a typed address, Back, Forward. */
  onUrlChange?: (url: string) => void;

  // Content.
  /** An HTML document to draw in place of loading the address. It runs in an opaque origin. */
  html?: string;
  /** The page's name for assistive technology. Default "Preview". */
  accessibilityLabel?: string;
  /** The app's own page surface (a screenshot, its own web view), in place of the kit's. */
  children?: ReactNode;
  /**
   * The page is still arriving (a tool call writing the document): covers the page area with
   * the spinner and reports it busy.
   */
  streaming?: boolean;

  // Height (default is the ratio).
  /** Width over height of the page area. Default 16 / 10. */
  aspectRatio?: number;
  /** Takes the height its parent gives it (a pane of a split, a Dialog body); wins over `aspectRatio`. */
  grow?: boolean;

  // Chrome.
  /** Removes the toolbar. */
  headerless?: boolean;
  /**
   * Drops the frame's border, corner and pane so the preview runs edge to edge inside a parent
   * surface that already draws them (an Artifact body or a parent panel).
   */
  flush?: boolean;
  /** Draws an "Open in browser" button at the end of the toolbar while the address is http or https. */
  openInBrowser?: boolean;
  /** Extra toolbar buttons, drawn after the address field. */
  actions?: ReadonlyArray<WebPreviewAction>;
  /** Called when the reader reloads the page. */
  onReload?: () => void;

  // Policy.
  /** Runs no scripts in the page. */
  scriptless?: boolean;
  /** The only origins the page may be on ("https://example.com"). Omit to allow any http or https origin. */
  origins?: ReadonlyArray<string>;
  /** Called with an address the policy refused. */
  onBlocked?: (url: string) => void;

  // Console.
  /** Draws the console under the page. */
  console?: boolean;
  /** Whether the console is open. Omit for uncontrolled use. */
  consoleOpen?: boolean;
  /** Whether the console starts open, uncontrolled. Default false. */
  defaultConsoleOpen?: boolean;
  /** Called with the new open state when the toggle is pressed, in both modes. */
  onConsoleOpenChange?: (open: boolean) => void;
  /** The lines to draw, oldest first. Omit to let the preview keep the lines it captures. */
  logs?: ReadonlyArray<WebPreviewLog>;
  /** Called with each line the preview captures from the page. */
  onLog?: (log: WebPreviewLog) => void;
  /** Called when Clear is pressed. With `logs`, the Clear button is drawn only when this is given. */
  onClearLogs?: () => void;

  // Words.
  /** Default "Address". */
  addressLabel?: string;
  /** Default "Back". */
  backLabel?: string;
  /** Default "Forward". */
  forwardLabel?: string;
  /** Default "Reload". */
  reloadLabel?: string;
  /** Default "Open in browser". */
  openLabel?: string;
  /** Default "Console". */
  consoleLabel?: string;
  /** Default "Clear console". */
  clearLabel?: string;
  /** Default "Warning". */
  warningLabel?: string;
  /** Default "Error". */
  errorLabel?: string;
  /** The notice's title where no page surface exists. Default "Preview unavailable". */
  unavailableLabel?: string;

  /** E2E hook forwarded to the root element. */
  testID?: string;
  /** Composition within a parent only, never a restyle hook and never a width: the parent layout container provides the bounds. */
  style?: LayoutStyle;
}

interface WebPreviewParts {
  Button: ComponentType<ButtonProps>;
  Input: ComponentType<InputProps>;
  Tooltip: ComponentType<TooltipProps>;
  Spinner: ComponentType<SpinnerProps>;
  EmptyState: ComponentType<EmptyStateProps>;
  Frame?: ComponentType<WebFrameProps> | null;
}

export function createWebPreview(skin: WebPreviewSkin, parts: WebPreviewParts) {
  const { Button, Input, Tooltip, Spinner, EmptyState } = parts;
  const Frame = parts.Frame === undefined ? WebFrame : parts.Frame;
  return function WebPreview(p: WebPreviewProps) {
    const theme = useTheme();
    const { tokens } = theme;
    const fill = useFillStyle("WebPreview");
    const measure = useMeasuredWidth();
    const extraButtons = !measure.measured || measure.width >= widths.xs;
    const [address, change] = useControllableState(p.url, p.defaultUrl ?? "", p.onUrlChange);
    const [open, setOpen] = useControllableState(p.consoleOpen, p.defaultConsoleOpen ?? false, p.onConsoleOpenChange);
    const [history, setHistory] = useState(() => createHistory(address));
    const [draft, setDraft] = useState(address);
    const [invalid, setInvalid] = useState(false);
    const [source, setSource] = useState(address);
    const [generation, nextGeneration] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [captured, setCaptured] = useState<WebPreviewLog[]>([]);
    const [token] = useState(() => Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2));
    const [script] = useState(() => bridgeScript(token));
    const firstLoad = useRef(true);
    const pending = useRef<{ history: typeof history; native: boolean } | null>(null);
    const lastAddress = useRef(address);
    const previousHtml = useRef(p.html);
    const scroll = useRef<NativeScrollView>(null);
    const follows = useRef(true);
    const hover = useHover();
    const framePart = useAnatomyPart("Frame");
    const toolbarPart = useAnatomyPart("Toolbar");
    const backPart = useAnatomyPart("Back");
    const forwardPart = useAnatomyPart("Forward");
    const reloadPart = useAnatomyPart("Reload");
    const addressPart = useAnatomyPart("Address");
    const pagePart = useAnatomyPart("Page");
    const togglePart = useAnatomyPart("Console toggle");
    const linePart = useAnatomyPart("Console line");
    const label = p.accessibilityLabel ?? "Preview";
    const openLabel = p.openLabel ?? "Open in browser";
    const reloadLabel = p.reloadLabel ?? "Reload";
    const consoleLabel = p.consoleLabel ?? "Console";
    const lines = p.logs ?? captured;
    const hasUrl = loads(address, p.origins);
    const live = !!Frame && p.children == null && (p.html !== undefined || hasUrl);
    const words = { error: p.errorLabel ?? "Error", warning: p.warningLabel ?? "Warning" };
    const busy = !!p.streaming || (live && loading);
    const band = innerFill(theme, "muted", "faint");
    const muted = tokens["muted-foreground"];

    devWarn(!Frame && WEB_FRAME_EXPECTED && p.children == null, "[canvas] <WebPreview />: install react-native-webview and rebuild the app to display the page inline.");
    function resetPage() {
      firstLoad.current = true;
      setCaptured([]);
      setError(null);
      setLoading(false);
    }
    useEffect(() => {
      if (lastAddress.current !== address) {
        lastAddress.current = address;
        const requested = pending.current;
        pending.current = null;
        const matched = requested?.history.entries[requested.history.index] === address;
        setHistory(h => matched ? requested.history : visit(h, address));
        setDraft(address);
        setInvalid(false);
        if (!matched || !requested.native) {
          resetPage();
          setSource(address);
          nextGeneration(n => n + 1);
        } else setCaptured([]);
      }
      if (previousHtml.current !== p.html) {
        previousHtml.current = p.html;
        setSource(address);
        resetPage();
      }
    }, [address, p.html]);

    function navigate(next: typeof history, native = false) {
      const url = next.entries[next.index]!;
      if (url === address) return;
      pending.current = { history: next, native };
      change(url);
    }
    function reload() {
      if (!live) return;
      resetPage();
      setSource(address);
      nextGeneration(n => n + 1);
      p.onReload?.();
    }
    function restore() { setDraft(address); setInvalid(false); }
    function commit() {
      const url = normalizeAddress(draft);
      if (url === address) { restore(); reload(); return; }
      if (!(url.startsWith("/") && !url.startsWith("//")) && !loads(url, p.origins)) {
        setInvalid(true);
        p.onBlocked?.(url);
        return;
      }
      setDraft(url);
      setInvalid(false);
      navigate(visit(history, url));
    }
    function browse() {
      if (hasUrl) void Linking.openURL(address).catch(() => setError("Unable to open this address."));
    }
    function toolbarButton(action: WebPreviewAction) {
      return <Tooltip key={action.label} label={action.label}><Button ghost compactIcon icon
        accessibilityLabel={action.label} selected={action.selected} disabled={action.disabled}
        onPress={action.onPress} iconLeft={<Icon {...{ [action.icon]: true }} decorative size={16} color={muted} />} /></Tooltip>;
    }
    const contents = <>
      {!p.headerless && <View {...toolbarPart} style={[skin.toolbar, { backgroundColor: band, borderColor: tokens.border }]}>
        <AnatomyPart part={backPart}>{toolbarButton({ icon: "arrowLeft", label: p.backLabel ?? "Back", disabled: !canGoBack(history), onPress: () => navigate(back(history)) })}</AnatomyPart>
        <AnatomyPart part={forwardPart}>{toolbarButton({ icon: "arrowRight", label: p.forwardLabel ?? "Forward", disabled: !canGoForward(history), onPress: () => navigate(forward(history)) })}</AnatomyPart>
        <AnatomyPart part={reloadPart}>{toolbarButton({ icon: "refreshCw", label: reloadLabel, disabled: !live, onPress: reload })}</AnatomyPart>
        <View {...addressPart} style={{ flex: 1, minWidth: 0 }}><Input compact leadingIcon icon="globe"
          accessibilityLabel={p.addressLabel ?? "Address"} value={draft} error={invalid} keyboardType="url" inputMode="url"
          autoCorrect={false} autoCapitalize="none" returnKeyType="go" blurOnSubmit={false} onSubmitEditing={commit}
          onChangeText={value => { setDraft(value); setInvalid(false); }} onBlur={restore}
          onKeyPress={e => { if (e.nativeEvent.key === "Escape") restore(); }} /></View>
        {extraButtons && p.actions?.map(toolbarButton)}
        {extraButtons && p.openInBrowser && hasUrl && toolbarButton({ icon: "externalLink", label: openLabel, onPress: browse })}
      </View>}
      <View {...pagePart} accessibilityState={{ busy }} aria-busy={busy}
        style={[p.grow ? skin.grow : { aspectRatio: p.aspectRatio ?? 16 / 10 }, { backgroundColor: (tokens["surface-sunken"] ?? tokens.background), overflow: "hidden" }]}>
        {p.children ?? (error !== null ? <View style={skin.notice}><EmptyState compact icon={<Icon circleAlert decorative />} title={p.unavailableLabel ?? "Preview unavailable"}
          description={error} actionLabel={live ? reloadLabel : openLabel} onAction={live ? reload : browse} /></View>
          : live && Frame ? <Frame key={generation} uri={loads(source, p.origins) ? source : hasUrl ? address : undefined} html={p.html} label={label}
            script={script} scriptless={!!p.scriptless} allows={url => allows(url, p.origins)} onBlocked={url => p.onBlocked?.(url)}
            onLoadStart={() => setLoading(true)} onLoadEnd={() => { firstLoad.current = false; setLoading(false); }}
            onError={reason => { setError(reason); setLoading(false); }}
            onNavigate={url => {
              if (url === "about:blank" || url === address || !loads(url, p.origins)) return;
              navigate(firstLoad.current ? settle(history, url) : visit(history, url), true);
            }}
            onMessage={text => {
              const line = parseBridge(text, token);
              if (!line || p.scriptless) return;
              if (p.logs === undefined) setCaptured(old => appendLog(old, line));
              p.onLog?.(line);
            }} />
          : (address || p.html !== undefined) ? <View style={skin.notice}><EmptyState compact icon={<Icon globe decorative />}
            title={p.unavailableLabel ?? "Preview unavailable"} description={address || undefined}
            actionLabel={hasUrl ? openLabel : undefined} onAction={hasUrl ? browse : undefined} /></View> : null)}
        {busy && <View aria-hidden importantForAccessibility="no-hide-descendants" style={[skin.overlay, { backgroundColor: (tokens["surface-sunken"] ?? tokens.background) }]}><Spinner /></View>}
      </View>
      {p.console && <>
        <View style={[skin.consoleBar, { backgroundColor: band, borderColor: tokens.border }]}>
          <Pressable {...togglePart} {...hover.target} accessibilityRole="button" accessibilityLabel={consoleName(consoleLabel, lines.length)}
            aria-expanded={open} accessibilityState={{ expanded: open }} onPress={() => { follows.current = true; setOpen(!open); }}
            style={[skin.toggle, { minHeight: Math.max(36, skin.minTarget ?? 0), backgroundColor: hover.hovered ? innerFill(theme, "secondary") : undefined }]}>
            <Text style={[skin.mono, { color: muted }]}>{consoleLabel} {lines.length}</Text>
            <Icon {...(open ? { chevronUp: true } : { chevronDown: true })} decorative size={16} color={muted} />
          </Pressable>
          {open && (!p.logs || p.onClearLogs) && toolbarButton({ icon: "trash2", label: p.clearLabel ?? "Clear console",
            onPress: () => { setCaptured([]); p.onClearLogs?.(); } })}
        </View>
        {open && <ScrollView ref={scroll} role="log" tabIndex={0} accessibilityLiveRegion="polite" style={[skin.list, { backgroundColor: band }]}
          contentContainerStyle={skin.lines} scrollEventThrottle={16}
          onScroll={({ nativeEvent: e }) => { follows.current = e.contentOffset.y + e.layoutMeasurement.height >= e.contentSize.height - 2; }}
          onContentSizeChange={() => { if (follows.current) scroll.current?.scrollToEnd({ animated: false }); }}>
          {lines.map((line, i) => {
            const level = levelOf(line);
            const color = level === "plain" ? tokens.foreground : statusColors(tokens, level).ink;
            return <View key={line.id ?? i} {...(i === 0 ? linePart : undefined)} accessible accessibilityLabel={logName(line, words)} style={skin.line}>
              {!!clock(line.timestamp) && <Text style={[skin.mono, { color: muted }]}>{clock(line.timestamp)}</Text>}
              {level !== "plain" && <Icon {...(level === "warning" ? { alertTriangle: true } : { circleAlert: true })} size={14} color={color} decorative />}
              <Text style={[skin.mono, { color, flexShrink: 1 }]}>{level === "plain" ? line.message : words[level] + ": " + line.message}</Text>
            </View>;
          })}
        </ScrollView>}
      </>}
    </>;
    return <AnatomyScope><View {...framePart} role="group" accessibilityLabel={label} testID={p.testID}
      onLayout={withPartLayout(framePart, measure.onLayout)} style={[fill, p.grow && skin.grow, p.style]}>
      {p.flush ? contents : <GlassSurface layer="content" style={[skin.frame, p.grow && skin.grow, { backgroundColor: tokens.card, borderColor: tokens.border }]}>{contents}</GlassSurface>}
    </View></AnatomyScope>;
  };
}
