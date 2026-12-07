import { Column } from "@nannier/canvas";
import { ShownOn, shownItems } from "../../ui/shown-on";
import { shows } from "../../core/platforms-shown";
import { Page, PageHeader } from "../../ui/page";
import { Section } from "../../ui/section";
import { P, H3, InlineCode, Rule, BulletList } from "../../ui/prose";
import { CodeBlock } from "../../ui/code-block";
import { PageNav } from "../../ui/page-nav";

const INSTALL = `npm install @nannier/canvas react react-native react-native-svg`;

const OPTIONAL_INSTALL = `# add only the ones whose feature you use
npm install react-native-qrcode-svg react-native-webview expo-audio expo-video react-native-safe-area-context expo-blur expo-glass-effect expo-clipboard`;

const QUICK_START = `import { ThemeProvider, Button } from "@nannier/canvas";

// Wrap the app once in ThemeProvider; it follows the OS appearance by default
// (pass the dark or light boolean to force one). Components are React Native, so
// style them with Canvas's semantic boolean props.
export function App() {
  return (
    <ThemeProvider>
      <Button primary large>Save</Button>
    </ThemeProvider>
  );
}`;

const OVERLAY_HOST = `import { OverlayProvider, ThemeProvider } from "@nannier/canvas";

// One overlay host at the app's root: inside ThemeProvider, outside any scroller.
// It fills the window by default, so menus, popovers and sheets render above the
// whole page in its outlet.
export function App() {
  return (
    <ThemeProvider>
      <OverlayProvider>
        <Screens />
      </OverlayProvider>
    </ThemeProvider>
  );
}`;

const NATIVE_MODAL = `import { Modal } from "react-native";
import {
  Button, Card, CardContent, CardHeader, CardTitle, Column,
  GlassModalBlurTarget, OverlayProvider,
} from "@nannier/canvas";

// Your own React Native Modal, in Drawer's order: the bridge directly inside the
// Modal's content, then an overlay host for the Modal's own window, then the content.
export function ReceiptSent({ open, onClose }) {
  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      accessibilityViewIsModal
    >
      <GlassModalBlurTarget>
        <OverlayProvider separateWindow>
          <Column fill center pad>
            <Card>
              <CardHeader>
                <CardTitle>Receipt sent</CardTitle>
              </CardHeader>
              <CardContent>
                <Button primary onPress={onClose}>Done</Button>
              </CardContent>
            </Card>
          </Column>
        </OverlayProvider>
      </GlassModalBlurTarget>
    </Modal>
  );
}`;

const BLUR_PLANE = `import { View } from "react-native";
import {
  Card, CardContent, GlassBlurPlane, GlassBlurScope, useGlassBlurPlane,
} from "@nannier/canvas";

// A page whose backdrop sits behind its glass: the backdrop is the plane, and the
// card in the scope frosts it on Android, as it frosts the page on iOS and the web.
export function OverBackdrop({ backdrop, children }) {
  const plane = useGlassBlurPlane();
  return (
    <View style={{ flex: 1 }}>
      <GlassBlurPlane plane={plane}>{backdrop}</GlassBlurPlane>
      <GlassBlurScope plane={plane}>
        <Card>
          <CardContent>{children}</CardContent>
        </Card>
      </GlassBlurScope>
    </View>
  );
}`;

const APP_FRAME = `import { GlassSurface, useTheme } from "@nannier/canvas";

// An app's own frame around its sidebar and pages, frosted over the page behind it.
// The style is the frame's whole solid box (shape, shadow, opaque fill): under glass the
// fill gives way to the material, and in solid mode the box renders as it is.
export function Shell({ children }) {
  const { tokens } = useTheme();
  return (
    <GlassSurface frosted style={{ flex: 1, backgroundColor: tokens.card }} role="main">
      {children}
    </GlassSurface>
  );
}`;

const VITE_CONFIG = `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // react-native-web reads these globals.
  define: { __DEV__: "true", global: "globalThis" },
  resolve: {
    // The single line that makes Canvas run in the browser.
    alias: { "react-native": "react-native-web" },
    // Prefer .web.* implementations (react-native-svg ships them).
    extensions: [".web.tsx", ".web.ts", ".web.js", ".tsx", ".ts", ".js"],
  },
  optimizeDeps: {
    include: ["react-native-web", "react-native-svg"],
    esbuildOptions: {
      resolveExtensions: [".web.tsx", ".web.ts", ".web.js", ".tsx", ".ts", ".js"],
    },
  },
});`;

const WEB_ENTRY = `import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@nannier/canvas";
// The CSS token layer: plain custom properties, no build step. Carries the
// .dark scheme hook and the [data-platform] skin hook, for the DOM theme
// helpers and any custom CSS you write with var().
import "@nannier/canvas/styles/canvas.css";
import { App } from "./app";
import { useHtmlScheme } from "./use-html-scheme";

function Root() {
  // Keep the RN ThemeProvider in sync with the <html> theme (see the hook below).
  const scheme = useHtmlScheme();
  return (
    <ThemeProvider scheme={scheme}>
      <App />
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(<Root />);`;

const SCHEME_HOOK = `import { useSyncExternalStore } from "react";

// setTheme() toggles <html class="dark">. Mirror that class into the value the
// ThemeProvider consumes, so the React Native components re-theme with the page.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

const getSnapshot = () =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

export function useHtmlScheme(): "light" | "dark" {
  return useSyncExternalStore(subscribe, getSnapshot, () => "light");
}`;

const THEME_API = `import { setTheme, toggleTheme, setSurface, setDensity } from "@nannier/canvas";

setTheme("dark");       // toggles <html class="dark"> (the class the CSS reads) and persists
toggleTheme();          // flips light <-> dark, returns the next theme
setSurface("glass");    // persists, stamps <html data-surface="glass">  (solid is the default)
setDensity("compact");  // persists, stamps <html data-density="compact"> (regular is the default)`;

const TOKEN = `import { token, hsl } from "@nannier/canvas";

// Web only: reads a CSS custom property off <html>, so it reflects the live theme.
// Requires canvas.css to be loaded; on native, theme values come from ThemeProvider.
token("primary");     // "oklch(0.511 0.262 276.966)"
token("radius-md");   // "6px"

// Color tokens are complete oklch colors. The hsl() helper (the name is
// historical) passes them through untouched; give it an alpha for a
// translucent variant, mixed the same way the token layer does it:
hsl("primary", 0.5);  // "color-mix(in oklab, oklch(0.511 0.262 276.966) 50%, transparent)"`;

const BUILDING = `import { Alert, Button, Column, Typography } from "@nannier/canvas";

// Compose existing kit components with their semantic APIs.
export function AccountNotice({ onReview }) {
  return (
    <Alert info title="Review your account">
      <Column snug>
        <Typography small>Keep your contact details up to date.</Typography>
        <Button small onPress={onReview}>Review details</Button>
      </Column>
    </Alert>
  );
}`;

const EXPORTS = [
  {
    path: "@nannier/canvas",
    content:
      "Components, the style foundation (ThemeProvider, useTheme, useResponsive, shadow, alpha, and the View / Text / Pressable / TextInput / ScrollView primitives), and the token / theme utilities. Ships as compiled JavaScript with TypeScript declarations.",
  },
  {
    path: "@nannier/canvas/styles/canvas.css",
    content:
      "The CSS token layer: plain custom properties, plus the .dark scheme hook and the [data-platform] skin hook. Web only, no build step.",
  },
];

export default function IntegrationScreen() {
  return (
    <Page>
      <Column loose>
        <PageHeader
          title="Integration"
          description="Consume Canvas, a universal React Native UI kit, on native and on the web."
        />

        <Section title="Installation">
          <P muted>
            Canvas is published as <InlineCode>@nannier/canvas</InlineCode> and lists{" "}
            <InlineCode>react</InlineCode>, <InlineCode>react-native</InlineCode>, and{" "}
            <InlineCode>react-native-svg</InlineCode> as peer dependencies.
          </P>
          <CodeBlock code={INSTALL} />
        </Section>

        <Rule />

        <Section title="Optional peers">
          <P muted>
            These back specific features. Skip any you don't use; Canvas still works and degrades gracefully.
          </P>
          <P muted>
            <InlineCode>react-native-qrcode-svg</InlineCode>: renders the <InlineCode>QRCode</InlineCode> component;
            without it, <InlineCode>QRCode</InlineCode> shows an empty labeled frame.
          </P>
          <P muted>
            Install <InlineCode>react-native-webview</InlineCode> and rebuild to show pages inline in a native <InlineCode>WebPreview</InlineCode>. Apps without it show the address and an Open in browser action.
          </P>
          <P muted>
            Install <InlineCode>expo-audio</InlineCode> and rebuild to play recordings inside <InlineCode>AudioPlayer</InlineCode>. Apps that already own playback can connect the controls through callbacks.
          </P>
          <P muted>
            <InlineCode>expo-video</InlineCode>: plays clips in the <InlineCode>Video</InlineCode> component (a native
            module: rebuild the app after installing it). Without it, <InlineCode>Video</InlineCode> keeps its size and
            poster in a labeled frame.
          </P>
          <P muted>
            <InlineCode>expo-glass-effect</InlineCode>: native Liquid Glass for eligible functional surfaces on supported
            iOS 26+. Without it, shared rendering uses available frost or the complete opaque solid skin.
          </P>
          <P muted>
            <InlineCode>expo-blur</InlineCode>: static frost on iOS, including content below iOS 26 Liquid Glass
            {shows("android") ? ", and supported legacy Android frost" : ""}. The browser frost is built in and does not
            need this peer.
          </P>
          <ShownOn platform="android">
          <P muted>
            Android capture module: Canvas ships it in <InlineCode>@nannier/canvas</InlineCode> itself, Android 12+
            capture and frost for Expo SDK 57 native builds, sampling a safe live backdrop: the page behind an overlay
            or a native Modal (see Overlay hosting). Expo autolinks it when you rebuild the native app (Expo Go cannot
            load it), and it binds through <InlineCode>expo-modules-core</InlineCode>, which every Expo app provides.
            An app on an older SDK, or one that does not want it, leaves it out with{" "}
            <InlineCode>{'"expo": { "autolinking": { "exclude": ["@nannier/canvas"] } }'}</InlineCode> in its
            package.json. Capture runs only while needed. Missing or unsafe material restores the complete opaque solid
            skin.
          </P>
          </ShownOn>
          <P muted>
            <InlineCode>react-native-safe-area-context</InlineCode>: safe-area insets for the overlays that use them
            (Drawer, sheets); without it, they fall back to fixed insets.
          </P>
          <P muted>
            <InlineCode>expo-clipboard</InlineCode>: backs the <InlineCode>CodeBlock</InlineCode> copy chip on native;
            the web covers copy with <InlineCode>navigator.clipboard</InlineCode> either way.
          </P>
          <CodeBlock code={OPTIONAL_INSTALL} />
        </Section>

        <Rule />

        <Section title="Quick start">
          <P muted>
            Wrap the app once in <InlineCode>ThemeProvider</InlineCode> and use the components. This is the whole usage
            API, and it is the same code on every platform Canvas supports, the component props never change per platform. On
            native (Expo or React Native CLI) it is all you need beyond your normal RN bundler; the web adds two setup
            steps, the <InlineCode>react-native-web</InlineCode> alias and <InlineCode>canvas.css</InlineCode>, shown
            below.
          </P>
          <CodeBlock code={QUICK_START} />
        </Section>

        <Rule />

        <Section title="Overlay hosting">
          <P muted>
            Mount one <InlineCode>OverlayProvider</InlineCode> inside <InlineCode>ThemeProvider</InlineCode> at the
            app's root, outside any scroller. It fills the window by default, and menus, selects, popovers and other
            floating content render above the whole page in its outlet, placed against the window. Without one, they
            render inline where they are declared.
            {shows("android")
              ? " On Android, with Canvas's capture module linked, the root provider's page content is also the capture plane that glass overlays and native modals sample for their frost; a provider that does not fill its window has none, and glass there keeps its solid skin."
              : ""}
            <InlineCode>AppFrame</InlineCode> mounts this host for you, inside the safe-area context and around its
            padded frame, so an app built on it needs no provider of its own.
          </P>
          <CodeBlock code={OVERLAY_HOST} />
          <P muted>
            Code that measures against the outlet reads the nearest host with <InlineCode>useOverlayHost</InlineCode>,
            which returns its <InlineCode>OverlayHost</InlineCode>, or null when no provider is mounted. The host
            measures its outlet in window coordinates and the visible part of the window, and reports when its layout
            changes.
          </P>
          {/* The modal bridge and the blur planes exist for Android's capture module alone; iOS
              and the web need neither, so a build that does not show Android leaves them out. */}
          <ShownOn platform="android">
          <H3>Native modals</H3>
          <P muted>
            A React Native <InlineCode>Modal</InlineCode> is a native window of its own on Android, outside the root
            provider's page. <InlineCode>GlassModalBlurTarget</InlineCode> is the bridge that hands that page to the
            Modal, so the glass inside it frosts the page behind the Modal. Canvas <InlineCode>Drawer</InlineCode> and{" "}
            <InlineCode>ActionSheet</InlineCode> use it already. An app hosting its own Modal wraps the Modal's
            content in it; it renders no view of its own.
          </P>
          <CodeBlock code={NATIVE_MODAL} />
          <BulletList
            subtle
            items={[
              "Put it directly inside the Modal's content, outside the Modal's own `OverlayProvider separateWindow`, which gives the menus and popovers inside the Modal a host in its window",
              "It frosts on Android 12 or newer in an Expo SDK 57 native build that links Canvas's capture module, under an app-root `OverlayProvider` that fills the window. iOS (Liquid Glass and its frost) and the web (a backdrop filter) need no plane, so there it provides nothing, as it does on Android with no root provider: the Modal's surfaces render as they would without it",
              "It belongs only in a Modal. Placed in the main window, around page content or in a react-native-screens or expo-router modal screen (which shares the main window on Android), it hands its surfaces the plane they sit inside, which can never be sampled: the capture module reports that once the frost has mounted, and every surface under the bridge then takes its complete solid skin (until the report, they show a tint with no blur)",
              "On Android a Modal's frost samples the outermost `OverlayProvider`'s page content only. It leaves out what is stacked above the page: the root outlet's toasts and pinned cards, any Modal beneath (a drawer opened from a drawer frosts the page, not the first drawer) and the Modal's own scrim and surfaces. iOS and the web blur the whole stack behind the Modal",
            ]}
          />
          <H3>Blur planes</H3>
          <P muted>
            A glass surface in the page has no plane of its own on Android: the window's plane contains it, and a
            frost may not sample a plane that holds it, so it keeps its solid skin. A page whose backdrop sits
            behind its glass (a gradient behind a frosted panel) can make that backdrop the plane.{" "}
            <InlineCode>useGlassBlurPlane</InlineCode> makes one, <InlineCode>GlassBlurPlane</InlineCode> wraps the
            backdrop it captures, and <InlineCode>GlassBlurScope</InlineCode> offers it to the surfaces inside it.
            <InlineCode>GlassBlurPlaneHandle</InlineCode> is the plane's type, and{" "}
            <InlineCode>GlassBlurPlaneProps</InlineCode> and <InlineCode>GlassBlurScopeProps</InlineCode> type the two
            components. The Canvas docs frame their pages this way.
          </P>
          <CodeBlock code={BLUR_PLANE} />
          <BulletList
            subtle
            items={[
              "The plane fills its parent, as a backdrop does, and takes no touches; keep the backdrop inside it and the surfaces that frost it outside it",
              "Scope only the surfaces that sit directly over the backdrop: every glass surface inside the scope frosts the plane, including those nested in a scoped card, so content with glass of its own belongs outside it",
              "It frosts on Android 12 or newer in an Expo SDK 57 native build that links Canvas's capture module. Without it, and on iOS and the web (whose materials need no plane), both render their children only, and the surfaces render as they would without them",
              "A surface placed inside its own plane can never sample it: the capture module refuses that plane and the surface keeps its solid skin",
            ]}
          />
          </ShownOn>
          <H3>App frames</H3>
          <P muted>
            Every kit surface paints its own material, so an app needs glass of its own only for the frame it draws
            around its pages: Dark Factory's frosted shell, which no kit component draws, since shells stay in the
            app. <InlineCode>GlassSurface</InlineCode> is the host the kit's surfaces render through, and an app frame
            takes its material from it instead of painting a blur or a translucent fill of its own.{" "}
            <InlineCode>frosted</InlineCode> gives the shell's frost, <InlineCode>tint</InlineCode> overrides its
            fill, and <InlineCode>layer</InlineCode> (a <InlineCode>GlassLayer</InlineCode>) picks one of the four
            layers of the glass model; <InlineCode>GlassSurfaceProps</InlineCode> types the rest.
          </P>
          <CodeBlock code={APP_FRAME} />
          <BulletList
            subtle
            items={shownItems([
              "Pass the frame's whole solid box as its style: under glass the fill gives way to the material and a resting border becomes padding of the same width, so the frame keeps its size; in solid mode, and under Reduce Transparency or Increase Contrast, the box renders as it is",
              "Use it for the frame only: a card, list, dialog or field inside it is a kit component, which already takes the material of its own layer",
              { on: "android", item: "On Android a frame in the page has no plane of its own and keeps its solid box, unless its backdrop is made a blur plane (above)" },
            ])}
          />
          <H3>Accessibility</H3>
          <P muted>
            {shows("android") ? "The bridge adds nothing to the accessibility tree: the Modal's content reaches screen readers and the keyboard exactly as without it. " : ""}
            A Modal's own semantics stay yours to give: its{" "}
            <InlineCode>onRequestClose</InlineCode> for the system back action and the Escape key, and{" "}
            <InlineCode>accessibilityViewIsModal</InlineCode> so VoiceOver ignores the page behind it, as Drawer and
            ActionSheet set them. Reduce Transparency and Increase Contrast give every surface inside the Modal its
            opaque skin, as they do in the page.
          </P>
        </Section>

        <Rule />

        <Section title="Web setup: react-native-web">
          <P muted>
            The component code above does not change on the web; this is build configuration only. In the browser Canvas
            runs through react-native-web, so alias <InlineCode>react-native</InlineCode> to{" "}
            <InlineCode>react-native-web</InlineCode> in your bundler. Here is a Vite config (Metro and webpack take the
            same alias). <InlineCode>canvas.css</InlineCode> needs no plugin: it is plain CSS that any bundler resolves
            (next section).
          </P>
          <CodeBlock code={VITE_CONFIG} />
        </Section>

        <Rule />

        <Section title="Theming on the web">
          <P muted>
            Components theme themselves through <InlineCode>ThemeProvider</InlineCode> (they read the active scheme's
            tokens with <InlineCode>useTheme</InlineCode>). On the web you also import the CSS token layer so the DOM
            theme helpers and any custom CSS you write stay in sync. The helpers toggle attributes on{" "}
            <InlineCode>&lt;html&gt;</InlineCode>; a small hook mirrors the <InlineCode>.dark</InlineCode> class back into
            the provider so the React Native components follow the page.
          </P>
          <CodeBlock code={WEB_ENTRY} />
          <H3>The scheme-sync hook</H3>
          <CodeBlock code={SCHEME_HOOK} />
          <H3>Theme, surface, density helpers</H3>
          <P muted>
            <InlineCode>setTheme</InlineCode> and <InlineCode>toggleTheme</InlineCode> toggle the{" "}
            <InlineCode>.dark</InlineCode> class to update the CSS color tokens. <InlineCode>setSurface</InlineCode> and
            <InlineCode>setDensity</InlineCode> persist preferences and set the CSS handoff attributes for material mode,
            page backdrop, and supported card/table spacing. Read the choices back
            (<InlineCode>getSurface</InlineCode>, <InlineCode>getDensity</InlineCode>) and sync them into your{" "}
            <InlineCode>ThemeProvider</InlineCode> and component props, the way the hook above syncs the scheme. All four
            are web-only (they touch <InlineCode>document</InlineCode> and <InlineCode>localStorage</InlineCode>).
          </P>
          <CodeBlock code={THEME_API} />
        </Section>

        <Rule />

        <Section title="Reading tokens (web)">
          <P muted>
            <InlineCode>token()</InlineCode> reads the live computed value of a CSS custom property off{" "}
            <InlineCode>document.documentElement</InlineCode>, so it reflects the current theme. It needs{" "}
            <InlineCode>canvas.css</InlineCode> loaded and is web-only; on native, read theme values from{" "}
            <InlineCode>useTheme()</InlineCode> instead.
          </P>
          <CodeBlock code={TOKEN} />
        </Section>

        <Rule />

        <Section title="Building on Canvas">
          <P>
            Compose existing Canvas components and use their semantic boolean props.
            Use Row, Column, Container, and Grid for arrangement. If a component lacks
            a real functional capability, extend it in the kit so every consumer gets
            the same behavior, accessibility, and platform skin.
          </P>
          <CodeBlock code={BUILDING} />
        </Section>

        <Rule />

        <Section title="Package exports">
          {EXPORTS.map((e) => (
            <Column key={e.path} tight>
              <P>
                <InlineCode>{e.path}</InlineCode>
              </P>
              <P muted>{e.content}</P>
            </Column>
          ))}
        </Section>

        <PageNav />
      </Column>
    </Page>
  );
}
