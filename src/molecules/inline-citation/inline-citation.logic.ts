export function citationName(host: string, title: string | undefined, link: boolean): string {
  return [host, title, link && "opens in the browser"].filter(Boolean).join(", ");
}

export function citationPanelName(host: string): string {
  return "Source: " + host;
}
