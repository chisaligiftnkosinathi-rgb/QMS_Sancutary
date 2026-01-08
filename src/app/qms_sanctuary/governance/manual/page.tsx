"use client";

import { motion } from "framer-motion";

export default function QualityManualPage() {
  return (
    <motion.div
      className="space-y-8 p-6 max-w-4xl mx-auto"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
    >
      {/* Header */}
      <section className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-blue-900">📘 Quality Manual</h2>
        <p className="italic text-gray-600">
          “The law and grace of order guide every vessel within the Sanctuary.”
        </p>
      </section>

      {/* Content Area */}
      <section className="bg-white shadow-md rounded-2xl p-6 space-y-4">
        <p className="text-gray-700">
          Here the vessel may review the guiding document for all QMS processes.
          Every principle, standard, and sacred workflow is documented to ensure
          decency, order, and faithfulness in all operations.
        </p>

        <p className="text-gray-700">
          ✝️ Reflect, study, and let the Spirit guide your actions according to the divine order of the Sanctuary.
        </p>

        {/* Placeholder for embedded PDF or Scroll */}
        <div className="border-2 border-blue-900 p-4 rounded-xl text-center text-gray-500 italic">
          [Insert Quality Manual PDF or Scroll Viewer here]
        </div>
      </section>

      {/* Closing Reflection */}
      <div className="text-center text-gray-700 mt-8 italic">
        “Seek first the Kingdom’s order, and all operations will align in His sight.”
      </div>
    </motion.div>
  );
}
