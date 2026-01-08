import React, { useEffect, useState } from "react";
import scriptureData from "../data/scripturePage1.json";

const ScrollPane: React.FC = () => {
  const [scripture, setScripture] = useState<string>("");

  useEffect(() => {
    // Spirit-led: Load the Scripture from the consecrated JSON
    setScripture(scriptureData.scripture);
  }, []);

  return (
    <div className="p-6 bg-amber-50 border border-amber-200 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">{scriptureData.title}</h2>
      <p className="text-lg italic mb-6">{scripture}</p>
      <div className="mt-4">
        <h3 className="text-xl font-semibold mb-2">Reflection Question:</h3>
        <p className="text-md">{scriptureData.reflectionQuestions[0].question}</p>
      </div>
    </div>
  );
};

export default ScrollPane;
