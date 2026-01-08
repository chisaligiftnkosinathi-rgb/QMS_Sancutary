// src/components/Resources.tsx
"use client";

import { motion } from "framer-motion";

export default function Resources() {
  const resources = [
    "Scriptures and Scrolls",
    "Guides and Manuals",
    "Divine Tools for Vessels",
  ];

  return (
    <div className="sanctuary-section bg-gradient-to-t from-yellow-50 to-yellow-100">
      <h3 className="sanctuary-heading text-yellow-800 mb-4">💎 Treasury Resources</h3>

      <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 text-gray-700">
        {resources.map((item, i) => (
          <motion.li
            key={i}
            className="p-3 bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.2 }}
          >
            {item}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
