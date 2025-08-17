// pages/index.tsx
import React from "react";
import Menorah from "../components/Menorah";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-white to-yellow-50 text-gray-900 p-6">
      <Menorah />
      <h1 className="mt-6 text-3xl font-bold text-center">
        “The Lord is my light and my salvation — whom shall I fear?”
      </h1>
      <p className="mt-2 text-lg text-gray-700 text-center">Psalm 27:1</p>
    </main>
  );
}
