export default function PersonnelPage() {
  const rows = [
    { name: "A. Ndlovu", role: "Quality Manager", auth: "Signatory", competence: "High" },
    { name: "L. Naidoo", role: "Analyst - Inorganics", auth: "Testing", competence: "Medium" },
  ];
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">👩‍🔬 Personnel</h1>
      <div className="overflow-x-auto rounded-2xl border">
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
              <tr key={r.name} className="border-t">
                <td className="px-4 py-3">{r.name}</td>
                <td className="px-4 py-3">{r.role}</td>
                <td className="px-4 py-3">{r.auth}</td>
                <td className="px-4 py-3">{r.competence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
