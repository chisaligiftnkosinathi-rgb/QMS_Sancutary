import Checklist from "@/components/Checklist";
import { iso17025Clauses } from "@/data/iso17025";

export default function ISO17025Page() {
  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">ISO/IEC 17025 — Laboratory Excellence</h1>
      <p className="opacity-80">
        Align your lab with impartiality, traceability, validated methods, MU, and validity of results.
      </p>
      <Checklist standard="ISO 17025" clauses={iso17025Clauses} />
    </main>
  );
}
