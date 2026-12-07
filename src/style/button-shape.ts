// The compact icon button draws the same eight-point corner on each platform.
// Keep these rows independently importable by a Button-only consumer.
export const platformShape = {
  web: { tinyIconButton: 8 },
  ios: { tinyIconButton: 8 },
  android: { tinyIconButton: 8 },
} as const;
