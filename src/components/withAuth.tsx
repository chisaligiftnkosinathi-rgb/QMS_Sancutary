"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const withAuth = (Component: React.FC) => {
  return () => {
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!user) {
        alert("🙏 You must enter reverently. Redirecting to the Login Gate...");
        router.push("/login"); // redirect if not logged in
      }
    }, [user, router]);

    if (!user) return null; // hide content while redirecting
    return <Component />;
  };
};

export default withAuth;
