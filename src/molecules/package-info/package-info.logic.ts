export const CHANGE_WORDS = {
  major: "Major",
  minor: "Minor",
  patch: "Patch",
  added: "Added",
  removed: "Removed",
} as const;

type Change = keyof typeof CHANGE_WORDS;
const TONES = { major: "error", minor: "warning", patch: "success", added: "info", removed: "neutral" } as const;

export function changeTone(change: Change) {
  return TONES[change];
}

export function versionPhrase(current?: string, next?: string) {
  if (current && next) return `${current} to ${next}`;
  return current || next || null;
}
