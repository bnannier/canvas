export const MIC_TEXT = {
  start: "Start voice input",
  stop: "Stop voice input",
  transcribing: "Transcribing",
  blocked: "microphone access is blocked",
  unavailable: "Voice input isn't available",
  allow: "Allow microphone access",
} as const;

export type SpeechStatus = "idle" | "listening" | "processing" | "denied" | "unsupported";

export function speechName(status: SpeechStatus, accessibilityLabel?: string): string {
  switch (status) {
    case "processing": return MIC_TEXT.transcribing;
    case "unsupported": return MIC_TEXT.unavailable;
    case "denied": return `${MIC_TEXT.start}, ${MIC_TEXT.blocked}`;
    case "listening": return MIC_TEXT.stop;
    case "idle": return accessibilityLabel ?? MIC_TEXT.start;
  }
}

export function nextPress(status: SpeechStatus) {
  switch (status) {
    case "idle":
    case "denied": return "start";
    case "listening": return "stop";
    default: return null;
  }
}
