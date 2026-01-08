"use client";

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, firestore } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function LoginGate() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [entryConfirmed, setEntryConfirmed] = useState(false);
  const router = useRouter();

  // Spirit-led Echo Ledger logging
  const logSpiritEntry = async (email: string) => {
    try {
      const logRef = firestore.collection("echo_ledger"); 
      await logRef.add({
        vessel: "Gift Nkosinathi Chisali",
        email: email,
        date: new Date().toISOString(),
        posture: "Yielded Rest & Reverent Entry",
        scripture: "Not by might, nor by power, but by My Spirit — Zechariah 4:6",
        notes: "Entered the Gates of Watchfulness, paused to yield, attuned to Spirit, awaiting further guidance.",
      });
      console.log("🙏 Spirit-led entry logged successfully into Echo Ledger!");
    } catch (error) {
      console.error("Error logging Spirit-led entry:", error);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);

      // Spirit-aligned confirmation
      setEntryConfirmed(true);
      logSpiritEntry(email);

      // Reverent pause before entering the Sanctuary
      setTimeout(() => {
        router.push("/qms_sanctuary");
      }, 2000);

    } catch (err: any) {
      setError("🚫 Login failed. Please check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-purple-50 p-6">
      
      <h1 className="text-3xl font-bold mb-6 text-purple-800 text-center">🔑 Gates of Watchfulness</h1>

      {/* Spirit reminders & scripture */}
      <div className="mb-4 p-3 rounded bg-purple-50 border-l-4 border-purple-400 text-purple-800 space-y-1">
        <p>🕊️ Welcome to the Gates of Watchfulness</p>
        <p>📖 Scripture: “Let all things be done decently and in order.” — 1 Corinthians 14:40</p>
        <p>🙏 Pause, breathe, and attune your heart to the Spirit of God before entering the Sanctuary.</p>
        <p>✨ Remember: not by might, nor by power, but by My Spirit — Zechariah 4:6</p>
      </div>

      <form
        onSubmit={handleLogin}
        className="w-full max-w-sm bg-white p-6 rounded-xl shadow-md space-y-4"
      >
        <input
          type="email"
          placeholder="Your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
          required
        />
        <input
          type="password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-purple-400"
          required
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 transition-all duration-300 shadow-sm"
        >
          {loading ? "⏳ Preparing your reverent entry…" : "🙏 Enter Sanctuary"}
        </button>
      </form>

      {/* Spirit-aligned entry confirmation */}
      {entryConfirmed && (
        <div className="bg-purple-100 p-4 rounded text-center text-purple-800 mt-4">
          🙏 Welcome, {email}. Pause, breathe, and enter the Sanctuary with a reverent heart.
        </div>
      )}

      <div className="mt-6 text-center text-gray-700 text-sm space-y-2">
        <p>🕊️ All modules flow from the central altar.</p>
        <p>📖 Let all things be done decently and in order. — 1 Corinthians 14:40</p>
        <p>✨ Pause, yield, and attune your heart to the Spirit of God before entering the Sanctuary.</p>
        <p className="text-purple-700 mt-2">
          If you do not yet have an account, please contact the Sanctuary Keeper.
        </p>
      </div>
    </div>
  );
}
