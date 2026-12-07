import type { CommandItem } from "../command/command.js";
import type { VoiceSelectorVoice } from "./voice-selector.shared.js";

export function voiceDetail(voice: VoiceSelectorVoice) {
  return [voice.gender, voice.accent, voice.age, voice.description]
    .map(part => part?.trim()).filter(Boolean).join(" · ") || undefined;
}

export function voiceMatches(voice: VoiceSelectorVoice, query: string) {
  const needle = query.trim().toLowerCase();
  return [voice.label, voice.value, voice.gender, voice.accent, voice.age, voice.description, ...(voice.keywords ?? [])]
    .some(part => part?.toLowerCase().includes(needle));
}

export function voiceGroups(voices: readonly VoiceSelectorVoice[], query: string, value?: string) {
  const groups = new Map<string | undefined, { heading?: string; items: (CommandItem & { id: string })[] }>();
  for (const voice of voices) {
    let group = groups.get(voice.group);
    if (!group) {
      group = { heading: voice.group, items: [] };
      groups.set(voice.group, group);
    }
    if (voiceMatches(voice, query)) group.items.push({
      id: voice.value, label: voice.label, description: voiceDetail(voice), shortcut: voice.shortcut, checked: value === voice.value,
    });
  }
  return [...groups.values()].filter(group => group.items.length);
}

export function previewName(voice: { label: string }, playing: boolean) {
  return `${playing ? "Pause" : "Play"} ${voice.label}`;
}

export function triggerName(purpose: string, chosen: string | undefined, placeholder: string) {
  return [...new Set([purpose, chosen ?? placeholder].filter(Boolean))].join(", ");
}
