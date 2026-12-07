import { useRef } from "react";
import { useControllableState } from "./use-controllable-state.js";

export interface LiveDisclosureOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  live?: boolean;
  running?: boolean;
}
/** Follow work until the reader chooses; controlled values always win. */
export function useLiveDisclosure(options: LiveDisclosureOptions): [boolean, (next: boolean) => void] {
  const initial = useRef(options.defaultOpen ?? false).current;
  const [choice, setChoice] = useControllableState<boolean | undefined>(options.open, undefined, next => { if (next !== undefined) options.onOpenChange?.(next); });
  return [choice ?? ((!!options.live && !!options.running) || initial), setChoice];
}
