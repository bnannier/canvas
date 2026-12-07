import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, mock } from "bun:test";
import { WebFrame } from "../src/style/web-frame/web-frame-webview.tsx";

afterEach(cleanup);
it("maps page sources, scripts, permissions, navigation gates and peer notifications", () => {
  if (!WebFrame) throw new Error("Missing test peer");
  const p = { label: "Pricing", script: "script()", uri: "https://example.com", scriptless: false,
    allows: (url: string) => url === "https://example.com", onBlocked: mock(), onMessage: mock(), onLoadStart: mock(), onLoadEnd: mock(), onError: mock(), onNavigate: mock() };
  const v = render(<WebFrame {...p} />);
  const views = (globalThis as unknown as { __webViews: { props: Record<string, unknown>; emit(name: string, payload: unknown): unknown }[] }).__webViews;
  const handle = views[0]!;
  expect(handle.props.source).toEqual({ uri: p.uri });
  expect(handle.props.injectedJavaScriptBeforeContentLoaded).toBe(p.script);
  expect(handle.props.allowFileAccess).toBe(false);
  expect(handle.props.sharedCookiesEnabled).toBe(false);
  expect(handle.props.setSupportMultipleWindows).toBe(false);
  expect(handle.emit("onShouldStartLoadWithRequest", { url: "https://example.com" })).toBe(true);
  expect(handle.emit("onShouldStartLoadWithRequest", { url: "tel:123", isTopFrame: true })).toBe(false);
  expect(p.onBlocked).toHaveBeenCalledWith("tel:123");
  handle.emit("onMessage", { nativeEvent: { data: "message" } });
  expect(p.onMessage).toHaveBeenCalledWith("message");
  handle.emit("onNavigationStateChange", { url: p.uri, loading: true });
  expect(p.onNavigate).toHaveBeenCalledWith(p.uri);
  v.rerender(<WebFrame {...p} html="<p>Pricing</p>" scriptless />);
  expect(handle.props.source).toEqual({ html: "<p>Pricing</p>", baseUrl: "about:blank" });
  expect(handle.props.javaScriptEnabled).toBe(false);
  expect(handle.props.injectedJavaScriptBeforeContentLoaded).toBeUndefined();
});
