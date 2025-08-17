// src/app/consecration/page.tsx
"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function ConsecrationPage() {
  const router = useRouter();

  const handleConsecrate = () => {
    const today = new Date().toISOString().split("T")[0];
    localStorage.setItem("lastConsecrationDate", today);
    router.push("/dashboard");
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen text-center p-6">
      <h1 className="text-2xl font-bold mb-4">🙏 Daily Consecration</h1>
      <p className="mb-6">
        “This is the day the Lord has made; we will rejoice and be glad in it.”
        (Psalm 118:24)
      </p>
      <Button onClick={handleConsecrate} className="px-6 py-3 text-lg">
        Give Thanks & Enter Sanctuary
      </Button>
    </div>
  );
}
