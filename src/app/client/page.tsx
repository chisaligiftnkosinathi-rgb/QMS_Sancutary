"use client";

import { useEffect, useState } from "react";
import type { SessionUser } from "@/types/auth";

export default function ClientPage() {
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const res = await fetch("/api/session");
      const sessionUser: SessionUser | null = await res.json();
      setUser(sessionUser);
    };
    fetchUser();
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Client Portal</h1>
      <p>
        Welcome{user ? `, ${user.name}` : ""}. Download reports, view certificates, and leave feedback.
      </p>
    </div>
  );
}
