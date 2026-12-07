import { createContext, useContext, type ReactNode } from "react";

const MessageSide = createContext<boolean | undefined>(undefined);

export function MessageSideProvider({ end, children }: { end: boolean; children?: ReactNode }) {
  return <MessageSide.Provider value={end}>{children}</MessageSide.Provider>;
}

export function useMessageSide() {
  return useContext(MessageSide);
}
