"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function QMSLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="text-center mt-20 text-gray-700">
        <p>🚪 You must login to enter the Sanctuary.</p>
        <Link href="/login" className="text-purple-700 underline mt-4 inline-block">
          🔑 Return to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header */}
      <header className="flex justify-between items-center border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-purple-800">🕊️ QMS Sanctuary</h1>
        <nav className="space-x-4">
          <Link href="/qms_sanctuary" className="text-gray-700 hover:text-purple-700">
            🏛 Sanctuary Home
          </Link>
          <Link href="/logout" className="text-gray-700 hover:text-red-600">
            🚪 Logout
          </Link>
        </nav>
      </header>

      {/* Holy Content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="text-center text-gray-500 mt-10 text-sm space-y-2">
        <p>🕊️ Guided by ISO 17025 & ISO 9001 principles.</p>
        <p>💡 Safety, accuracy, and integrity are the pillars of the Sanctuary.</p>
        <p className="text-purple-700 font-semibold">
          ✝️ Soli Deo Gloria — To God Alone Be The Glory
        </p>
      </footer>
    </div>
  );
}
