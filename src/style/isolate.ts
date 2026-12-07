/** Keep a path or numeric stat left-to-right inside any paragraph direction. */
export function isolate(text: string): string {
  return `\u2066${text}\u2069`;
}
