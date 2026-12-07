import type { DropdownItem } from "../../atoms/dropdown/dropdown.js";
import type { OpenInChatItem } from "./open-in-chat.shared.js";

export const OPEN_IN_CHAT_APPS: readonly OpenInChatItem[] = [
  { name: "ChatGPT", url: "https://chatgpt.com/", param: "prompt" },
  { name: "Claude", url: "https://claude.ai/new", param: "q" },
  { name: "T3 Chat", url: "https://t3.chat/new", param: "q" },
  { name: "Scira", url: "https://scira.ai/", param: "q" },
  { name: "v0", url: "https://v0.app", param: "q" },
  { name: "Cursor", url: "https://cursor.com/link/prompt", param: "text" },
];

export function openInChatUrl({ url, param }: OpenInChatItem, prompt: string): string {
  if (!prompt.trim()) return url;
  const hash = url.indexOf("#");
  const address = hash === -1 ? url : url.slice(0, hash);
  const fragment = url.slice(address.length);
  const separator = /[?&]$/.test(address) ? "" : address.includes("?") ? "&" : "?";
  return address + separator + encodeURIComponent(param) + "=" + encodeURIComponent(prompt) + fragment;
}

export function itemsOf(items: readonly OpenInChatItem[], prompt: string): DropdownItem[] {
  return items.map((item, index) => ({
    label: item.label ?? "Open in " + item.name,
    href: openInChatUrl(item, prompt),
    external: true,
    mark: item.mark,
    disabled: item.disabled,
    sectionBefore: item.group !== items[index - 1]?.group ? item.group : undefined,
  }));
}
