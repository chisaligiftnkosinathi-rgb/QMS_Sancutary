// src/middleware/consecrationCheck.ts
"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function useConsecrationCheck() {
  const router = useRouter();

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const last = localStorage.getItem("lastConsecrationDate");

    if (last !== today) {
      router.push("/consecration");
    }
  }, [router]);
}
