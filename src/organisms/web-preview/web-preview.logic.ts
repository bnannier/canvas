import type { WebPreviewLog } from "./web-preview.shared.js";

export const CONSOLE_LIMIT = 200;
const MESSAGE_LIMIT = 2000;

export function normalizeAddress(text: string) {
  const value = text.trim();
  if (!value || value.startsWith("/")) return value;
  if (/^(localhost|(?:\d{1,3}\.){3}\d{1,3}|\[[\da-f:.]+\])(?=[:/?#]|$)/i.test(value)) return "http://" + value;
  if (/^[a-z][\w+.-]*:/i.test(value) && !/^[\w.-]+:\d+(?:[/?#]|$)/.test(value)) return value;
  return "https://" + value;
}

export function originOf(address: string) {
  try {
    const url = new URL(address);
    if (url.protocol === "http:" || url.protocol === "https:") return url.origin;
  } catch { /* Relative addresses have no standalone origin. */ }
  return null;
}

export function loads(address: string, origins?: readonly string[]) {
  const origin = originOf(address);
  return origin !== null && (!origins || origins.includes(origin));
}

export function allows(address: string, origins?: readonly string[]) {
  return address === "about:blank" || loads(address, origins);
}

export function createHistory(url: string) { return { entries: [url], index: 0 }; }
type History = ReturnType<typeof createHistory>;
export function visit(history: History, url: string) {
  if (history.entries[history.index] === url) return history;
  return { entries: [...history.entries.slice(0, history.index + 1), url], index: history.index + 1 };
}
export function settle(history: History, url: string) {
  return { ...history, entries: history.entries.map((entry, i) => i === history.index ? url : entry) };
}
export function canGoBack(h: History) { return h.index > 0; }
export function canGoForward(h: History) { return h.index + 1 < h.entries.length; }
export function back(h: History) { return canGoBack(h) ? { ...h, index: h.index - 1 } : h; }
export function forward(h: History) { return canGoForward(h) ? { ...h, index: h.index + 1 } : h; }

/** The native web view runs this before document scripts. Keep the page's original console intact. */
export function bridgeScript(token: string) {
  return `(function () {
    function format(value) {
      if (typeof value === "string") return value;
      try { return JSON.stringify(value) || String(value); } catch (_) { return String(value); }
    }
    function send(level, message) {
      try {
        var data = JSON.stringify({token:${JSON.stringify(token)},level:level,message:message.slice(0,${MESSAGE_LIMIT})});
        if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(data);
        else window.parent.postMessage(data, "*");
      } catch (_) {}
    }
    ["log","info","debug","warn","error"].forEach(function (method) {
      var original = console[method];
      console[method] = function () {
        try { send(method === "warn" || method === "error" ? method : "log", Array.prototype.map.call(arguments, format).join(" ")); }
        finally { if (original) original.apply(console, arguments); }
      };
    });
    window.addEventListener("error", function (event) { send("error", String(event.error || event.message)); });
    window.addEventListener("unhandledrejection", function (event) { send("error", String(event.reason)); });
  })(); true;`;
}

export function withBridge(html: string, token: string) {
  const script = '<script>' + bridgeScript(token).replace(/<\/script/gi, '<\\/script') + '</script>';
  const head = /<head(?:\s[^>]*)?>/i.exec(html) ?? /^\s*<!doctype[^>]*>/i.exec(html);
  const index = head ? head.index + head[0].length : 0;
  return html.slice(0, index) + script + html.slice(index);
}

export function parseBridge(text: string, token: string): WebPreviewLog | null {
  if (typeof text !== "string" || text.length > MESSAGE_LIMIT * 6 + token.length + 128) return null;
  try {
    const data = JSON.parse(text);
    if (data?.token !== token || typeof data.message !== "string" || !["log", "warn", "error"].includes(data.level)) return null;
    return { message: data.message.slice(0, MESSAGE_LIMIT), timestamp: Date.now(),
      ...(data.level === "warn" && { warning: true }), ...(data.level === "error" && { error: true }) };
  } catch { return null; }
}

export function appendLog(lines: readonly WebPreviewLog[], line: WebPreviewLog) {
  return [...lines.slice(1 - CONSOLE_LIMIT), line];
}
export function levelOf(line: WebPreviewLog) {
  if (line.error) return "error";
  if (line.warning) return "warning";
  return "plain";
}
export function clock(timestamp?: Date | number) {
  if (timestamp === undefined) return "";
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return "";
  return [date.getHours(), date.getMinutes(), date.getSeconds()].map(n => String(n).padStart(2, "0")).join(":");
}
export function logName(line: WebPreviewLog, words: { error: string; warning: string }) {
  const level = levelOf(line);
  const message = level === "plain" ? line.message : words[level] + ": " + line.message;
  return [message, clock(line.timestamp)].filter(Boolean).join(", ");
}
export function consoleName(label: string, count: number) {
  return label + ", " + count + (count === 1 ? " line" : " lines");
}
