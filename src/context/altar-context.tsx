"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ALTAR_EVENT, AltarState, getDefaultAltar, loadAltar, saveAltar } from "@/lib/altar";

type AltarContextValue = {
  state: AltarState;
  consecrate: (section: keyof AltarState) => void;
  clear: (section: keyof AltarState) => void;
  resetAll: () => void;
};

const AltarContext = createContext<AltarContextValue | null>(null);

export function AltarProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AltarState>(getDefaultAltar());

  useEffect(() => {
    setState(loadAltar());

    const onCustom = (e: Event) => {
      const detail = (e as CustomEvent).detail as AltarState | undefined;
      if (detail) setState(detail);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === "melos:altar:v1") setState(loadAltar());
    };

    window.addEventListener(ALTAR_EVENT, onCustom as EventListener);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(ALTAR_EVENT, onCustom as EventListener);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const value = useMemo<AltarContextValue>(() => ({
    state,
    consecrate: (section) => {
      const next = { ...state, [section]: true };
      setState(next);
      saveAltar(next);
    },
    clear: (section) => {
      const next = { ...state, [section]: false };
      setState(next);
      saveAltar(next);
    },
    resetAll: () => {
      const next = getDefaultAltar();
      setState(next);
      saveAltar(next);
    },
  }), [state]);

  return <AltarContext.Provider value={value}>{children}</AltarContext.Provider>;
}

export function useAltar() {
  const ctx = useContext(AltarContext);
  if (!ctx) throw new Error("useAltar must be used within AltarProvider");
  return ctx;
}
