"use client";

import { useState, useEffect } from "react";
import HaloIndicator from "@/components/HaloIndicator";

type Feedback = {
  id: string;
  customer: string;
  type: "Complaint" | "Suggestion" | "Praise";
  details: string;
  status: "New" | "Reviewed" | "Resolved";
  dateReceived: string;
};

export default function CustomerFeedbackPage() {
  const storageKey = "feedback:records";
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    if (raw) setFeedbacks(JSON.parse(raw));
  }, []);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(feedbacks));
  }, [feedbacks]);

  const addFeedback = () => {
    const newFeedback: Feedback = {
      id: crypto.randomUUID(),
      customer: "",
      type: "Complaint",
      details: "",
      status: "New",
      dateReceived: new Date().toISOString().slice(0, 10),
    };
    setFeedbacks([newFeedback, ...feedbacks]);
  };

  return (
    <main className="p-8 space-y-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold">💬 Customer Feedback</h1>

      <HaloIndicator day={7} />

      <p className="text-gray-600">
        Document and honor customer feedback to improve our service and glorify God. 
        “Whatever you do, work heartily, as for the Lord.” — Colossians 3:23
      </p>

      <button
        onClick={addFeedback}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        + Add Feedback
      </button>

      <div className="overflow-x-auto rounded-2xl border mt-6">
        <table className="w-full border-collapse border text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-3 py-2">Customer</th>
              <th className="border px-3 py-2">Type</th>
              <th className="border px-3 py-2">Details</th>
              <th className="border px-3 py-2">Status</th>
              <th className="border px-3 py-2">Date Received</th>
              <th className="border px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {feedbacks.map((f) => (
              <tr key={f.id}>
                <td className="border px-3 py-2">
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={f.customer}
                    placeholder="Customer Name"
                    onChange={(e) =>
                      updateFeedback(feedbacks, setFeedbacks, f.id, { customer: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <select
                    className="w-full border rounded px-2 py-1"
                    value={f.type}
                    onChange={(e) =>
                      updateFeedback(feedbacks, setFeedbacks, f.id, { type: e.target.value as Feedback["type"] })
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
                    onChange={(e) =>
                      updateFeedback(feedbacks, setFeedbacks, f.id, { details: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2">
                  <select
                    className="w-full border rounded px-2 py-1"
                    value={f.status}
                    onChange={(e) =>
                      updateFeedback(feedbacks, setFeedbacks, f.id, { status: e.target.value as Feedback["status"] })
                    }
                  >
                    <option>New</option>
                    <option>Reviewed</option>
                    <option>Resolved</option>
                  </select>
                </td>
                <td className="border px-3 py-2">
                  <input
                    type="date"
                    className="w-full border rounded px-2 py-1"
                    value={f.dateReceived}
                    onChange={(e) =>
                      updateFeedback(feedbacks, setFeedbacks, f.id, { dateReceived: e.target.value })
                    }
                  />
                </td>
                <td className="border px-3 py-2 space-x-2">
                  <button
                    className="text-green-600 hover:underline"
                    onClick={() => alert(`Updating feedback for ${f.customer || "record"}`)}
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

      <p className="text-sm italic text-gray-500">
        ✨ “Commit your work to the Lord, and your plans will be established.” — Proverbs 16:3
      </p>
    </main>
  );
}

// Helpers
function updateFeedback(feedbacks: Feedback[], setFeedbacks: (v: Feedback[]) => void, id: string, patch: Partial<Feedback>) {
  setFeedbacks(feedbacks.map((f) => (f.id === id ? { ...f, ...patch } : f)));
}

function removeFeedback(feedbacks: Feedback[], setFeedbacks: (v: Feedback[]) => void, id: string) {
  setFeedbacks(feedbacks.filter((f) => f.id !== id));
}
