"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";

type ScrollEntry = {
  id: number;
  timestamp: string;
  note: string;
};

type ScrollContextType = {
  scrolls: ScrollEntry[];
  addScroll: (note?: string) => void;
  clearScrolls: () => void;
};

const ScrollContext = createContext<ScrollContextType | undefined>(undefined);

// Spirit-led: Namespace for Sanctuary storage
const STORAGE_KEY = "melos_qms_sanctuary_seals";

// Helper: Format timestamp in human-readable form
export function formatTimestamp(ts: string) {
  return new Date(ts).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export const ScrollProvider = ({ children }: { children: ReactNode }) => {
  const [scrolls, setScrolls] = useState<ScrollEntry[]>([]);

  // Load scrolls from localStorage with mercy and error handling
  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setScrolls(JSON.parse(raw));
      } catch {
        console.warn("Sanctuary scrolls corrupted, initializing empty scrolls.");
        setScrolls([]);
      }
    }
  }, []);

  // Persist scrolls in order
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scrolls));
  }, [scrolls]);

  // Seal a new scroll with love and mercy
  function addScroll(note = "Sealed by the vessel") {
    const entry: ScrollEntry = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      note,
    };
    setScrolls(prev => [entry, ...prev]);
  }

  // Clear all scrolls
  function clearScrolls() {
    setScrolls([]);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <ScrollContext.Provider value={{ scrolls, addScroll, clearScrolls }}>
      {children}
    </ScrollContext.Provider>
  );
};

// Hook for Sanctuary pages
export function useScrolls() {
  const context = useContext(ScrollContext);
  if (!context) throw new Error("useScrolls must be used within a ScrollProvider");
  return context;
}
