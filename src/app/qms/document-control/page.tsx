export default function DocumentControlPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">📂 Document Control</h1>
      <p className="text-gray-700">
        Upload and manage SOPs, manuals, and certificates. <br />
        “Let all things be done decently and in order.” — 1 Corinthians 14:40
      </p>

      <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
        + Upload Document
      </button>

      <table className="w-full border-collapse border mt-6 text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-3 py-2 text-left">Name</th>
            <th className="border px-3 py-2">Type</th>
            <th className="border px-3 py-2">Version</th>
            <th className="border px-3 py-2">Status</th>
            <th className="border px-3 py-2">Last Updated</th>
            <th className="border px-3 py-2">Expiry</th>
            <th className="border px-3 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border px-3 py-2">Quality Manual</td>
            <td className="border px-3 py-2">Manual</td>
            <td className="border px-3 py-2">V1</td>
            <td className="border px-3 py-2">Approved</td>
            <td className="border px-3 py-2">2025-08-01</td>
            <td className="border px-3 py-2">2026-08-01</td>
            <td className="border px-3 py-2 space-x-2">
              <button className="text-blue-600 hover:underline">View</button>
              <button className="text-green-600 hover:underline">Update</button>
              <button className="text-red-600 hover:underline">Archive</button>
            </td>
          </tr>
          <tr>
            <td className="border px-3 py-2">Calibration SOP</td>
            <td className="border px-3 py-2">SOP</td>
            <td className="border px-3 py-2">V2</td>
            <td className="border px-3 py-2">Pending</td>
            <td className="border px-3 py-2">2025-07-20</td>
            <td className="border px-3 py-2">2026-07-20</td>
            <td className="border px-3 py-2 space-x-2">
              <button className="text-blue-600 hover:underline">View</button>
              <button className="text-green-600 hover:underline">Update</button>
              <button className="text-red-600 hover:underline">Archive</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
