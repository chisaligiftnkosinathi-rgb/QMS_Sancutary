"use client";

import { usePathname } from "next/navigation";

export default function PageBanner() {
  const pathname = usePathname();

  if (pathname === "/qms_sanctuary") {
    return (
      <div className="bg-gradient-to-r from-gold/20 to-white rounded-xl p-4 mb-6 text-center shadow">
        ✨ You are now within the Sanctuary — Melos Prime ✨
      </div>
    );
  }

  if (pathname === "/qms_home") {
    return (
      <div className="bg-gradient-to-r from-blue-100 to-white rounded-xl p-4 mb-6 text-center shadow">
        🏛 Quality Governance & Management — QMS Home
      </div>
    );
  }

  return null;
}
