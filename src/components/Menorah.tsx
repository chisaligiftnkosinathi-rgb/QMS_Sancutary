// components/Menorah.tsx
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
          className="w-4 h-24 bg-gradient-to-t from-yellow-600 to-yellow-300 rounded-t-full shadow-lg"
        />
      ))}
    </div>
  );
}
