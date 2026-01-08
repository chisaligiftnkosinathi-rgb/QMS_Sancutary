// components/Menorah.tsx
"use client";

import React from "react";
import { motion } from "framer-motion";

export default function Menorah() {
  return (
    <div className="flex items-end justify-center gap-4">
      {[...Array(7)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0.3, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: i * 0.2,
            repeat: Infinity,
            repeatType: "reverse",
            duration: 2,
          }}
          className="w-4 sm:w-5 md:w-6 h-24 sm:h-28 md:h-32 bg-gradient-to-t from-yellow-400 to-yellow-200 rounded-t-full shadow-lg"
          style={{
            backgroundColor: "var(--color-gold)",
          }}
          whileHover={{ scale: 1.1, boxShadow: "0 0 20px var(--color-gold)" }}
        />
      ))}
    </div>
  );
}
