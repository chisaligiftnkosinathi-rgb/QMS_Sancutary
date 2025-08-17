// src/lib/altar.ts
export type AltarState = {
  qms: boolean;
  mantle: boolean;
  fire: boolean;
  resources: boolean;
};

const ALTAR_KEY = "melos:altar:v1";
export const ALTAR_EVENT = "altar-change";

export function getDefaultAltar(): AltarState {
  return { qms: false, mantle: false, fire: false, resources: false };
}

export function loadAltar(): AltarState {
  if (typeof window === "undefined") return getDefaultAltar();
  try {
    const raw = window.localStorage.getItem(ALTAR_KEY);
    return raw ? { ...getDefaultAltar(), ...JSON.parse(raw) } : getDefaultAltar();
  } catch {
    return getDefaultAltar();
  }
}

export function saveAltar(state: AltarState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ALTAR_KEY, JSON.stringify(state));
  window.dispatchEvent(new CustomEvent(ALTAR_EVENT, { detail: state }));
}
