"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function GovernancePage() {
  return (
    <motion.div
      className="space-y-10"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
    >
      {/* Governance Gate Intro */}
      <section className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-blue-900">🏛 Governance Gate — QMS Sanctuary</h2>
        <p className="italic text-gray-600">
          “Let all things be done decently and in order.” — 1 Corinthians 14:40
        </p>
        <p className="text-sm text-gray-700 mt-2">
          Here you oversee structure, compliance, and divine order within the QMS realm.
        </p>
      </section>

      {/* Governance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* Quality Manual */}
        <Card className="hover:shadow-xl transition">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold mb-2">📘 Quality Manual</h3>
            <p className="text-gray-600 mb-4">
              Review the guiding document for all QMS processes — the law and grace of order.
            </p>
            <Link
              href="/qms_sanctuary/governance/manual"
              className="w-full inline-block text-center px-4 py-2 border border-blue-900 rounded-xl text-blue-900 hover:bg-blue-900 hover:text-white transition"
            >
              Open Manual
            </Link>
          </CardContent>
        </Card>

        {/* Policies & Procedures */}
        <Card className="hover:shadow-xl transition">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold mb-2">📜 Policies & Procedures</h3>
            <p className="text-gray-600 mb-4">
              Access the written standards of conduct and process within the Kingdom QMS.
            </p>
            <Link
              href="/qms_sanctuary/governance/policies"
              className="w-full inline-block text-center px-4 py-2 border border-blue-900 rounded-xl text-blue-900 hover:bg-blue-900 hover:text-white transition"
            >
              View Policies
            </Link>
          </CardContent>
        </Card>

        {/* Internal Audits */}
        <Card className="hover:shadow-xl transition">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold mb-2">🔍 Internal Audits</h3>
            <p className="text-gray-600 mb-4">
              Examine every gate and door — ensure faithfulness and transparency in all operations.
            </p>
            <Link
              href="/qms_sanctuary/governance/audits"
              className="w-full inline-block text-center px-4 py-2 border border-blue-900 rounded-xl text-blue-900 hover:bg-blue-900 hover:text-white transition"
            >
              Enter Audit Records
            </Link>
          </CardContent>
        </Card>

        {/* Nonconformances */}
        <Card className="hover:shadow-xl transition">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold mb-2">⚠️ Nonconformances</h3>
            <p className="text-gray-600 mb-4">
              Record and resolve deviations with grace and precision — restoring order where broken.
            </p>
            <Link
              href="/qms_sanctuary/governance/ncrs"
              className="w-full inline-block text-center px-4 py-2 border border-blue-900 rounded-xl text-blue-900 hover:bg-blue-900 hover:text-white transition"
            >
              Record NCR
            </Link>
          </CardContent>
        </Card>

        {/* Management Review */}
        <Card className="hover:shadow-xl transition">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold mb-2">👑 Management Review</h3>
            <p className="text-gray-600 mb-4">
              Evaluate performance and alignment — ensuring every system pleases the King.
            </p>
            <Link
              href="/qms_sanctuary/governance/management-review"
              className="w-full inline-block text-center px-4 py-2 border border-blue-900 rounded-xl text-blue-900 hover:bg-blue-900 hover:text-white transition"
            >
              Review Sessions
            </Link>
          </CardContent>
        </Card>

        {/* Reports & Records */}
        <Card className="hover:shadow-xl transition">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold mb-2">📊 Reports & Records</h3>
            <p className="text-gray-600 mb-4">
              Access sealed scrolls of QMS performance, outcomes, and continuous improvement.
            </p>
            <Link
              href="/qms_sanctuary/governance/reports"
              className="w-full inline-block text-center px-4 py-2 border border-blue-900 rounded-xl text-blue-900 hover:bg-blue-900 hover:text-white transition"
            >
              View Reports
            </Link>
          </CardContent>
        </Card>

      </div>

      {/* Closing Reflection */}
      <div className="text-center text-gray-700 mt-10 italic">
        “Governance is the altar of alignment — where excellence meets obedience.”
      </div>
    </motion.div>
  );
}
