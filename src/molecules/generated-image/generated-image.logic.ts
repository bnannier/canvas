const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** Encode in triples, including the zero-filled final group. */
export function bytesToBase64(bytes: Uint8Array): string {
  let encoded = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const bits = (bytes[i]! << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    encoded += alphabet.charAt(bits >>> 18) + alphabet.charAt((bits >>> 12) & 63)
      + (i + 1 < bytes.length ? alphabet.charAt((bits >>> 6) & 63) : "=")
      + (i + 2 < bytes.length ? alphabet.charAt(bits & 63) : "=");
  }
  return encoded;
}

export function dataUri(mediaType: string, value: string): string {
  return value.startsWith("data:") ? value : `data:${mediaType};base64,${value}`;
}

export function sourceOf(base64?: string, bytes?: Uint8Array, src?: string | number, mediaType = "image/png") {
  if (base64) return { uri: dataUri(mediaType, base64) };
  if (bytes?.length) return { uri: dataUri(mediaType, bytesToBase64(bytes)) };
  if (typeof src === "number") return src;
  return src ? { uri: src } : null;
}
