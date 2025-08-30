"use client"; // Ensure client-side rendering for future interactivity

import { useState } from "react";

type Personnel = {
  name: string;
  role: string;
  auth: string;
  competence: "Low" | "Medium" | "High";
};

export default function PersonnelPage() {
  const [rows, setRows] = useState<Personnel[]>([
    { name: "A. Ndlovu", role: "Quality Manager", auth: "Signatory", competence: "High" },
    { name: "L. Naidoo", role: "Analyst - Inorganics", auth: "Testing", competence: "Medium" },
  ]);

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">👩‍🔬 Personnel</h1>

      <div className="overflow-x-auto rounded-2xl border shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Authorization</th>
              <th className="px-4 py-3">Competence</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{r.name}</td>
                <td className="px-4 py-3">{r.role}</td>
                <td className="px-4 py-3">{r.auth}</td>
                <td className="px-4 py-3">{r.competence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-gray-700">
        Personnel records are maintained for competence and authorization.  
        “Whatever you do, work heartily, as for the Lord and not for men.” — Colossians 3:23
      </p>
    </main>
  );
}
