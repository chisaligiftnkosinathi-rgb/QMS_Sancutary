"use client";

import { createContext, useContext, useState, useEffect } from "react";

// 📜 Define the Witness type
type WitnessEntry = {
  id: string;
  timestamp: number;
  category: string;
  description: string;
  by: string; // the user who performed the action
};

// 📜 Context structure
type WitnessContextType = {
  witnesses: WitnessEntry[];
  addWitness: (entry: Omit<WitnessEntry, "id" | "timestamp">) => void;
  clearWitnesses: () => void;
};

// 📜 Create context
const WitnessContext = createContext<WitnessContextType | undefined>(undefined);

export function WitnessProvider({ children }: { children: React.ReactNode }) {
  const [witnesses, setWitnesses] = useState<WitnessEntry[]>([]);

  // Load existing witnesses from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("witness_log");
    if (stored) setWitnesses(JSON.parse(stored));
  }, []);

  // Save witnesses whenever updated
  useEffect(() => {
    localStorage.setItem("witness_log", JSON.stringify(witnesses));
  }, [witnesses]);

  // ✍️ Add a new witness entry
  function addWitness(entry: Omit<WitnessEntry, "id" | "timestamp">) {
    const newEntry: WitnessEntry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      ...entry,
    };
    setWitnesses(prev => [newEntry, ...prev]);
    console.info("🕊️ Witness recorded:", newEntry);
  }

  // 🧹 Clear witnesses
  function clearWitnesses() {
    setWitnesses([]);
    localStorage.removeItem("witness_log");
  }

  return (
    <WitnessContext.Provider value={{ witnesses, addWitness, clearWitnesses }}>
      {children}
    </WitnessContext.Provider>
  );
}

// ✨ Custom hook to use the witness context
export function useWitness() {
  const context = useContext(WitnessContext);
  if (!context)
    throw new Error("useWitness must be used within a WitnessProvider");
  return context;
}
