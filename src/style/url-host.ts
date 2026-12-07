/** Read a display host without requiring a URL implementation on native. */
export function urlHost(url: string): string {
  const value = url.trim();
  const authority = value.replace(/^[a-z][a-z\d+.-]*:\/\//i, "").split(/[/?#]/, 1)[0] ?? "";
  const host = authority.slice(authority.lastIndexOf("@") + 1).replace(/:\d+$/, "").replace(/^www\./i, "");
  return host && !/\s/.test(host) ? host.toLowerCase() : value;
}
