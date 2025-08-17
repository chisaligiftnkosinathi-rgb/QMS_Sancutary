"use client";

import { AltarProvider } from "@/context/altar-context";

export default function ClientWrapper({ children }: { children: React.ReactNode }) {
  return <AltarProvider>{children}</AltarProvider>;
}
