"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Login from "@/components/Login";

export default function LoginGate() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      // User is logged in, redirect to Sanctuary
      router.push("/qms_sanctuary");
    }
  }, [user, loading, router]);

  if (loading) {
    return <p className="text-center mt-20">🙏 Checking your credentials...</p>;
  }

  if (!user) {
    // User is not logged in, show the Login form
    return <Login />;
  }

  return null; // While redirecting
}
// Note: This page redirects authenticated users to /qms_sanctuary and shows the login form to unauthenticated users.