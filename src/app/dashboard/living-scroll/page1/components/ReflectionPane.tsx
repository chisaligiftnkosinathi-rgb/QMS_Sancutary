import React, { useState } from "react";

interface ReflectionPaneProps {
  onSaveReflection?: (reflection: string) => void; // Spirit-flow capture
}

const ReflectionPane: React.FC<ReflectionPaneProps> = ({ onSaveReflection }) => {
  const [reflection, setReflection] = useState<string>("");

  const handleSave = () => {
    if (reflection.trim() === "") return;
    // Spirit-led: call parent handler or future Firestore integration
    if (onSaveReflection) onSaveReflection(reflection);
    alert("Reflection consecrated and recorded. 🕊️"); // Temporary confirmation
    setReflection(""); // Reset after consecration
  };

  return (
    <div className="p-6 bg-white border border-amber-200 rounded-lg shadow-md mt-6">
      <h3 className="text-xl font-semibold mb-4">Spirit-Led Reflection</h3>
      <textarea
        className="w-full p-4 border border-amber-300 rounded-md resize-none h-40"
        placeholder="Write your prayers, insights, or reflections here..."
        value={reflection}
        onChange={(e) => setReflection(e.target.value)}
      />
      <button
        onClick={handleSave}
        className="mt-4 px-6 py-2 bg-amber-500 text-white font-semibold rounded-md hover:bg-amber-600"
      >
        Consecrate Reflection
      </button>
    </div>
  );
};

export default ReflectionPane;
