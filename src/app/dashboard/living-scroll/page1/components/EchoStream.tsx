// EchoStream Component 
import React, { useEffect, useState } from "react";

interface Reflection {
  id: number;
  text: string;
  timestamp: string;
}

const EchoStream: React.FC = () => {
  const [reflections, setReflections] = useState<Reflection[]>([]);

  // Spirit-led: Simulated initial feed (will later connect to Firestore)
  useEffect(() => {
    const initialReflections: Reflection[] = [
      { id: 1, text: "The Word touched my heart deeply today.", timestamp: "2025-10-24 08:00" },
      { id: 2, text: "I feel renewed understanding of salvation.", timestamp: "2025-10-24 09:15" },
      { id: 3, text: "The reflection question opened my eyes to prayer.", timestamp: "2025-10-24 10:30" }
    ];
    setReflections(initialReflections);
  }, []);

  return (
    <div className="p-6 bg-amber-50 border border-amber-200 rounded-lg shadow-md mt-6">
      <h3 className="text-xl font-semibold mb-4">Echo Stream</h3>
      <ul className="space-y-3 max-h-60 overflow-y-auto">
        {reflections.map((ref) => (
          <li key={ref.id} className="p-3 bg-white border border-amber-100 rounded-md">
            <p className="text-md italic">"{ref.text}"</p>
            <p className="text-sm text-amber-600 mt-1">{ref.timestamp}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default EchoStream;
