import Checklist from "@/components/Checklist";
import { iso9001Clauses } from "@/data/iso9001";

export default function ISO9001Page() {
  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">ISO 9001 — Quality Management</h1>
      <p className="opacity-80">
        Strengthen context, leadership, planning, support, operation, evaluation, and improvement.
      </p>
      <Checklist standard="ISO 9001" clauses={iso9001Clauses} />
    </main>
  );
}
