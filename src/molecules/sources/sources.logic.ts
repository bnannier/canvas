import { urlHost } from "../../style/url-host.js";
import type { SourcesItem } from "./sources.shared.js";

export function sourcesTitle(count: number): string {
  return `Used ${count} ${count === 1 ? "source" : "sources"}`;
}

export function sourceTitle(item: SourcesItem): string {
  return item.title?.trim() || urlHost(item.href);
}

export function sourceKey(item: SourcesItem, index: number): string {
  return item.id == null ? `address:${item.href}:${index}` : `id:${item.id}`;
}
