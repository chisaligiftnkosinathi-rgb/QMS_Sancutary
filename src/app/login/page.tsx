"use client";

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      alert(`🙏 Welcome, ${email}. You may now enter the Sanctuary reverently.`);
      router.push("/qms_sanctuary");
    } catch (err: any) {
      setError("🚫 Invalid credentials, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-purple-50 p-6">
      <h1 className="text-3xl font-bold mb-6 text-purple-800 text-center">🔑 Sanctuary Login</h1>

      <form
        onSubmit={handleLogin}
        className="w-full max-w-md bg-white p-6 rounded-xl shadow-md space-y-4"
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
          className="w-full bg-purple-600 text-white p-3 rounded hover:bg-purple-700 transition"
        >
          {loading ? "⏳ Entering Sanctuary..." : "🙏 Enter Sanctuary"}
        </button>
      </form>

      <div className="mt-6 text-center text-gray-700 text-sm space-y-2">
        <p>🕊️ All modules flow from the central altar.</p>
        <p>Let all things be done decently and in order. — 1 Corinthians 14:40</p>
        <p className="text-purple-700 mt-2">
          If you do not yet have an account, please contact the Sanctuary Keeper.
        </p>
      </div>
    </div>
  );
}
