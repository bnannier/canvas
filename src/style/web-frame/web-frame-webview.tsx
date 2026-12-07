import type { ComponentType } from "react";
import type { WebViewProps } from "react-native-webview";
import { View } from "react-native";
import type { WebFrameProps } from "./web-frame-props.js";

declare const require: (id: string) => unknown;
let Peer: ComponentType<WebViewProps> | undefined;
try {
  const mod = require("react-native-webview") as { WebView: ComponentType<WebViewProps> };
  Peer = mod.WebView;
} catch { /* Native apps can omit the page surface. */ }

function nativeFrame(WebView: ComponentType<WebViewProps>) {
  return function NativeFrame(p: WebFrameProps) {
    return <View accessibilityLabel={p.label} style={{ flex: 1 }}>
      <WebView source={p.html !== undefined ? { html: p.html, baseUrl: "about:blank" } : { uri: p.uri! }}
        injectedJavaScriptBeforeContentLoaded={p.scriptless ? undefined : p.script}
        injectedJavaScriptBeforeContentLoadedForMainFrameOnly javaScriptEnabled={!p.scriptless}
        // A nonmatching peer whitelist delegates to the system URL opener. Route every
        // scheme through our gate instead, so a refused scheme never leaves the app.
        originWhitelist={["*"]} onShouldStartLoadWithRequest={req => {
          if (req.isTopFrame === false || p.allows(req.url)) return true;
          p.onBlocked(req.url);
          return false;
        }}
        incognito sharedCookiesEnabled={false} thirdPartyCookiesEnabled={false} domStorageEnabled={false}
        allowFileAccess={false} allowFileAccessFromFileURLs={false} allowUniversalAccessFromFileURLs={false}
        setSupportMultipleWindows={false} geolocationEnabled={false} allowsInlineMediaPlayback mediaPlaybackRequiresUserAction
        onMessage={e => p.onMessage(e.nativeEvent.data)} onNavigationStateChange={state => { if (state.loading) p.onNavigate(state.url); }}
        onLoad={event => p.onNavigate(event.nativeEvent.url)}
        onLoadStart={p.onLoadStart} onLoadEnd={p.onLoadEnd} onError={e => p.onError(e.nativeEvent.description)}
        onHttpError={e => p.onError(String(e.nativeEvent.statusCode) + " " + e.nativeEvent.description)} />
    </View>;
  };
}

export const WebFrame = Peer ? nativeFrame(Peer) : null;
