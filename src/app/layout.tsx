"use client";

import "./globals.css";
import "./lighting.css";
import NavBar from "@/components/NavBar";
import PageBanner from "@/components/PageBanner";
import { AuthProvider } from "@/context/AuthContext";
import { WitnessProvider } from "@/context/WitnessContext";
import { ScrollProvider } from "@/context/ScrollContext"; // 👈 Spirit-led addition
import { usePathname } from "next/navigation";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();

  return (
    <html lang="en">
      <body className="bg-gray-50">
        <AuthProvider>
          <WitnessProvider>
            <ScrollProvider> {/* Spirit-led: all scrolls now accessible */}
              <NavBar />
              <main className="pt-20 p-6">
                {/* Spirit-led: Only show PageBanner if not Sanctuary root */}
                {path !== "/qms_sanctuary" && <PageBanner />}
                {children}
              </main>
            </ScrollProvider>
          </WitnessProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
