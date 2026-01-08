"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import HaloIndicator from "@/components/HaloIndicator";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Feedback = {
  id: string;
  customer: string;
  type: "Complaint" | "Suggestion" | "Praise";
  details: string;
  status: "New" | "Reviewed" | "Resolved";
  rating: number; // ⭐ new
  dateReceived: string;
};

export default function CustomerFeedbackPage() {
  const storageKey = "feedback:records";
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);

  // Load stored records
  useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    if (raw) setFeedbacks(JSON.parse(raw));
  }, []);

  // Persist to storage
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(feedbacks));
  }, [feedbacks]);

  // Spirit-led auto-review
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    setFeedbacks(prev =>
      prev.map(f =>
        f.status === "New" && f.dateReceived < today
          ? { ...f, status: "Reviewed" }
          : f
      )
    );
  }, []);

  const addFeedback = () => {
    const newFeedback: Feedback = {
      id: crypto.randomUUID(),
      customer: "",
      type: "Complaint",
      details: "",
      status: "New",
      rating: 3,
      dateReceived: new Date().toISOString().slice(0, 10),
    };
    setFeedbacks([newFeedback, ...feedbacks]);
  };

  const isFeedbackValid = (f: Feedback) => f.customer && f.details && f.rating > 0;

  // Sanctified CSV export
  const exportToCSV = (feedbacks: Feedback[]) => {
    const header = [
      ["🏛 Sanctuary Feedback Register"],
      ["Sanctified Export —", new Date().toLocaleString()],
      [""],
      ["ID", "Customer", "Type", "Details", "Status", "Rating", "Date Received"],
    ];

    const body = feedbacks.map(f => [
      f.id,
      f.customer,
      f.type,
      f.details,
      f.status,
      f.rating.toString(),
      f.dateReceived,
    ]);

    const footer = [
      [""],
      ["✨ Sanctified Seal: Melos Prime Sanctuary"],
      ["📜 “Commit your work to the Lord, and your plans will be established.” — Proverbs 16:3"],
      ["Soli Deo Gloria — To God Alone Be The Glory"],
    ];

    const csv = [...header, ...body, ...footer].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sanctified_feedback_register.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="p-8 space-y-6 max-w-6xl mx-auto">
      <nav className="text-sm text-gray-500 mb-4">
        <Link href="/qms_sanctuary" className="underline hover:text-purple-700">
          🏛 Sanctuary
        </Link>{" "}
        / Customer Feedback
      </nav>

      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">💬 Customer Feedback</h1>
        <HaloIndicator day={7} />
      </div>

      <p className="text-gray-600">
        Honor and document feedback to improve service in reverence to Christ.  
        “Whatever you do, work heartily, as for the Lord.” — Colossians 3:23
      </p>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center gap-3 mt-2">
        <button
          onClick={addFeedback}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          + Add Feedback
        </button>
        <button
          onClick={() => exportToCSV(feedbacks)}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          📄 Export CSV
        </button>
        <Link
          href="/qms_sanctuary"
          className="text-sm underline text-purple-700 hover:text-purple-900"
        >
          ← Back to Sanctuary
        </Link>
      </div>

      {/* Feedback Table */}
      <div className="overflow-x-auto rounded-2xl border mt-6">
        <table className="w-full border-collapse border text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-3 py-2">Customer</th>
              <th className="border px-3 py-2">Type</th>
              <th className="border px-3 py-2">Details</th>
              <th className="border px-3 py-2">Status</th>
              <th className="border px-3 py-2">Rating ⭐</th>
              <th className="border px-3 py-2">Date Received</th>
              <th className="border px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {feedbacks.map(f => (
              <tr key={f.id} className="hover:bg-gray-50">
                <td className="border px-3 py-2">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={f.customer}
                    placeholder="Customer Name"
                    onChange={e =>
                      updateFeedback(feedbacks, setFeedbacks, f.id, {
                        customer: e.target.value,
                      })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <select
                    className="w-full border rounded px-2 py-1"
                    value={f.type}
                    onChange={e =>
                      updateFeedback(feedbacks, setFeedbacks, f.id, {
                        type: e.target.value as Feedback["type"],
                      })
                    }
                  >
                    <option>Complaint</option>
                    <option>Suggestion</option>
                    <option>Praise</option>
                  </select>
                </td>
                <td className="border px-3 py-2">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={f.details}
                    placeholder="Feedback Details"
                    onChange={e =>
                      updateFeedback(feedbacks, setFeedbacks, f.id, {
                        details: e.target.value,
                      })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <StatusBadge status={f.status} />
                </td>
                <td className="border px-3 py-2">
                  <select
                    className="border rounded px-2 py-1"
                    value={f.rating}
                    onChange={e =>
                      updateFeedback(feedbacks, setFeedbacks, f.id, {
                        rating: Number(e.target.value),
                      })
                    }
                  >
                    {[1, 2, 3, 4, 5].map(n => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="border px-3 py-2">
                  <input
                    type="date"
                    className="w-full border rounded px-2 py-1"
                    value={f.dateReceived}
                    onChange={e =>
                      updateFeedback(feedbacks, setFeedbacks, f.id, {
                        dateReceived: e.target.value,
                      })
                    }
                  />
                </td>
                <td className="border px-3 py-2 space-x-2">
                  <button
                    className="text-green-600 hover:underline"
                    onClick={() => {
                      if (!isFeedbackValid(f)) {
                        alert("🙏 Please fill all required fields before updating.");
                        return;
                      }
                      alert(`Feedback for "${f.customer}" updated.`);
                    }}
                  >
                    Update
                  </button>
                  <button
                    className="text-red-600 hover:underline"
                    onClick={() => removeFeedback(feedbacks, setFeedbacks, f.id)}
                  >
                    Archive
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 📈 Sanctified Chart */}
      {feedbacks.length > 0 && (
        <SanctifiedTrend feedbacks={feedbacks} />
      )}

      <p className="text-sm italic text-gray-500 mt-4">
        ✨ “Commit your work to the Lord, and your plans will be established.” — Proverbs 16:3
      </p>
    </main>
  );
}

/* === Helpers === */
function updateFeedback(feedbacks: Feedback[], setFeedbacks: (v: Feedback[]) => void, id: string, patch: Partial<Feedback>) {
  setFeedbacks(feedbacks.map(f => (f.id === id ? { ...f, ...patch } : f)));
}

function removeFeedback(feedbacks: Feedback[], setFeedbacks: (v: Feedback[]) => void, id: string) {
  setFeedbacks(feedbacks.filter(f => f.id !== id));
}

function StatusBadge({ status }: { status: Feedback["status"] }) {
  const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium";
  const styles =
    status === "New"
      ? "bg-red-100 text-red-800"
      : status === "Reviewed"
      ? "bg-amber-100 text-amber-800"
      : "bg-emerald-100 text-emerald-800";
  return <span className={`${base} ${styles}`}>{status}</span>;
}

/* === Sanctified Chart Component === */
function SanctifiedTrend({ feedbacks }: { feedbacks: Feedback[] }) {
  const data = trendData(feedbacks);
  const avg = averageRating(feedbacks);

  return (
    <div className="relative bg-white border rounded-2xl p-4 shadow-sm mt-6 overflow-hidden">
      {avg >= 4.5 && (
        <div className="absolute inset-0 bg-gradient-to-r from-purple-200 via-yellow-100 to-pink-200 blur-2xl opacity-60 animate-pulse pointer-events-none"></div>
      )}

      <h2 className="text-lg font-semibold text-purple-700 mb-2 relative z-10">
        📈 Sanctuary Satisfaction Trend
      </h2>
      <p className="text-gray-600 text-sm mb-4 relative z-10">
        “From glory to glory, being transformed into His image.” — 2 Corinthians 3:18
      </p>

      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="average"
            stroke={avg >= 4.5 ? "#a855f7" : "#6366f1"}
            strokeWidth={3}
            dot={{ r: 5, fill: "#a855f7" }}
            activeDot={{ r: 7 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/* === Chart Data Utils === */
function averageRating(feedbacks: Feedback[]) {
  if (feedbacks.length === 0) return 0;
  const total = feedbacks.reduce((sum, f) => sum + f.rating, 0);
  return total / feedbacks.length;
}

function trendData(feedbacks: Feedback[]) {
  const byDate: Record<string, Feedback[]> = {};
  feedbacks.forEach(f => {
    if (!byDate[f.dateReceived]) byDate[f.dateReceived] = [];
    byDate[f.dateReceived].push(f);
  });
  return Object.entries(byDate)
    .map(([date, arr]) => ({
      date,
      average: averageRating(arr),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
