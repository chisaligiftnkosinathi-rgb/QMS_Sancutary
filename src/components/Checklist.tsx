"use client";

import { useEffect, useMemo, useState } from "react";

type Question = { id: string; text: string };
type Clause = {
  id: string;
  clause: string;
  title: string;
  intent: string;
  questions: Question[];
};

type Props = {
  standard: "ISO 17025" | "ISO 9001";
  clauses: Clause[];
};

type Answer = "Yes" | "Partial" | "No" | "N/A";

export default function Checklist({ standard, clauses }: Props) {
  const storageKey = useMemo(() => `checklist:${standard}`, [standard]);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});

  // Load saved answers from localStorage (offline-friendly)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setAnswers(JSON.parse(raw));
    } catch {}
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(answers));
    } catch {}
  }, [answers, storageKey]);

  const setAnswer = (qid: string, value: Answer) =>
    setAnswers((prev) => ({ ...prev, [qid]: value }));

  const stats = useMemo(() => {
    const qids = clauses.flatMap((c) => c.questions.map((q) => q.id));
    const total = qids.length;
    const yes = qids.filter((q) => answers[q] === "Yes").length;
    const partial = qids.filter((q) => answers[q] === "Partial").length;
    const no = qids.filter((q) => answers[q] === "No").length;
    const na = qids.filter((q) => answers[q] === "N/A").length;
    return { total, yes, partial, no, na };
  }, [answers, clauses]);

  return (
    <div className="space-y-6">
      <header className="rounded-2xl p-4 border shadow-sm">
        <h2 className="text-xl font-semibold">{standard} Clause Checklist</h2>
        <p className="text-sm opacity-80">
          Progress: Yes {stats.yes} · Partial {stats.partial} · No {stats.no} · N/A {stats.na} · Total {stats.total}
        </p>
      </header>

      <div className="grid gap-4">
        {clauses.map((c) => (
          <section key={c.id} className="rounded-2xl p-4 border bg-white shadow-sm">
            <h3 className="text-lg font-semibold">
              {standard} {c.clause} — {c.title}
            </h3>
            <p className="text-sm opacity-80 mb-3">{c.intent}</p>

            <div className="space-y-3">
              {c.questions.map((q) => (
                <div key={q.id} className="rounded-xl p-3 border">
                  <p className="text-sm mb-2">{q.text}</p>
                  <div className="flex gap-2">
                    {(["Yes", "Partial", "No", "N/A"] as Answer[]).map((opt) => {
                      const active = answers[q.id] === opt;
                      return (
                        <button
                          key={opt}
                          onClick={() => setAnswer(q.id, opt)}
                          className={`px-3 py-1 rounded-full border text-sm ${active ? "font-semibold shadow" : "opacity-80"}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <footer className="text-xs opacity-70">
        Saved locally for offline use. Later we can sync to a database (SQLite/Prisma).
      </footer>
    </div>
  );
}
