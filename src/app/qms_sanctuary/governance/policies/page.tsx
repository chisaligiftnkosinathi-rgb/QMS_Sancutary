"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function PoliciesPage() {
  return (
    <motion.div
      className="space-y-10"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
    >
      {/* Title */}
      <section className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-blue-900">📜 Policies & Procedures — Governance Gate</h2>
        <p className="italic text-gray-600">
          “Write the vision and make it plain on tablets.” — Habakkuk 2:2
        </p>
        <p className="text-sm text-gray-700 mt-2">
          These are the established decrees that preserve order, accountability, and divine structure within the Sanctuary QMS.
        </p>
      </section>

      {/* Policy Table */}
      <div className="overflow-x-auto bg-white shadow-md rounded-2xl border border-gold">
        <table className="w-full border-collapse">
          <thead className="bg-blue-900 text-white text-left">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">Policy Name</th>
              <th className="p-3">Purpose</th>
              <th className="p-3">Effective Date</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {[
              {
                id: 1,
                name: "Document Control Policy",
                purpose: "Ensure all records and scrolls are reviewed, approved, and maintained decently and in order.",
                date: "2025-10-11",
              },
              {
                id: 2,
                name: "Training & Competence Policy",
                purpose: "Ensure every vessel is equipped, trained, and established in excellence and truth.",
                date: "2025-10-11",
              },
              {
                id: 3,
                name: "Nonconformance & Correction Policy",
                purpose: "Provide a pathway for restoration and correction — grace aligned with truth.",
                date: "2025-10-11",
              },
            ].map((p) => (
              <tr key={p.id} className="border-b hover:bg-gray-50">
                <td className="p-3">{p.id}</td>
                <td className="p-3 font-semibold">{p.name}</td>
                <td className="p-3 text-gray-700">{p.purpose}</td>
                <td className="p-3 text-gray-500">{p.date}</td>
                <td className="p-3">
                  <Button variant="outline" className="text-sm w-full">
                    View Scroll
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add New Policy */}
      <Card className="bg-white border-2 border-gold shadow-md">
        <CardContent className="p-6 text-center space-y-4">
          <h3 className="text-xl font-semibold text-blue-900">✍️ Add New Policy</h3>
          <p className="text-gray-600">
            Record a new decree or revision. Each policy added becomes a sealed scroll in the Sanctuary Archive.
          </p>
          <Button variant="outline" className="bg-blue-900 text-white hover:bg-gold hover:text-blue-900">
            Create Policy Scroll
          </Button>
        </CardContent>
      </Card>

      {/* Reflection */}
      <div className="text-center text-gray-700 mt-10 italic">
        “Policies are the rails upon which excellence travels — ensuring holiness in every operation.”
      </div>
    </motion.div>
  );
}
