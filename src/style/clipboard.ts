import { useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo } from "react-native";
import { devWarn } from "./dev-warn.js";

// expo-clipboard is an OPTIONAL peer: consumers who never render a copy chip (or
// only target the web, where navigator.clipboard covers it) skip the install.
// Guarded literal require, mirroring qrcode.shared.tsx.
declare const require: (id: string) => unknown;
interface ExpoClipboardModule {
  setStringAsync?: (text: string) => Promise<unknown>;
}
let ExpoClipboard: ExpoClipboardModule | undefined;
try {
  // Directly in the try block: an intervening `if` makes Metro treat this as
  // a REQUIRED dependency. See src/style/glass-surface/material-runtime.ts.
  ExpoClipboard = require("expo-clipboard") as ExpoClipboardModule;
} catch {
  ExpoClipboard = undefined;
}

/** Start the write in the press handler, while browser user activation is available. */
export function writeClipboard(text: string): Promise<boolean> | null {
  try {
    if (typeof ExpoClipboard?.setStringAsync === "function") {
      return Promise.resolve(ExpoClipboard.setStringAsync(text)).then(result => result !== false, () => false);
    }
    if (typeof navigator !== "undefined" && typeof navigator.clipboard?.writeText === "function") {
      return Promise.resolve(navigator.clipboard.writeText(text)).then(() => true, () => false);
    }
    return null;
  } catch {
    return Promise.resolve(false);
  }
}

export const COPY_FEEDBACK_MS = 2000;
export const COPY_WORDS = { copied: "Copied", failed: "Copy failed" } as const;

/** Show immediate feedback, then report a refusal if the caller did not handle the copy. */
export function useCopy(owner: string) {
  const [state, setState] = useState<"idle" | keyof typeof COPY_WORDS>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const attempt = useRef(0);

  useEffect(() => () => {
    attempt.current += 1;
    clearTimeout(timer.current);
    timer.current = undefined;
  }, []);

  const copy = useCallback((text: string, handled: boolean) => {
    const currentAttempt = ++attempt.current;
    const pending = writeClipboard(text);
    const unavailable = pending === null && !handled;
    devWarn(
      unavailable,
      `[canvas] <${owner} />: no clipboard backend is available (install the optional expo-clipboard peer for native copy) and no onCopy handler is set.`,
    );

    function feedback(next: keyof typeof COPY_WORDS) {
      clearTimeout(timer.current);
      setState(next);
      AccessibilityInfo.announceForAccessibility?.(COPY_WORDS[next]);
      timer.current = setTimeout(() => {
        timer.current = undefined;
        setState("idle");
      }, COPY_FEEDBACK_MS);
    }

    feedback(unavailable ? "failed" : "copied");
    if (!handled) {
      void pending?.then((wrote) => {
        if (!wrote && currentAttempt === attempt.current) feedback("failed");
      });
    }
  }, [owner]);

  return { state, copy };
}
