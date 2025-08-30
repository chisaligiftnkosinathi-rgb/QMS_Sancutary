"use client";

import { useEffect, useState } from "react";

interface LogEntry {
  day: number;
  stewardName: string;
  declaration: string;
  sealed: boolean;
  timestamp: string;
}

interface HaloIndicatorProps {
  day: number; // Required: reflects a specific day of consecration
}

const HaloIndicator = ({ day }: HaloIndicatorProps) => {
  const [sealed, setSealed] = useState(false);
  const [stewardName, setStewardName] = useState('');
  const [timestamp, setTimestamp] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem(`ceremonial_log_day_${day}`);
    if (stored) {
      const entry: LogEntry = JSON.parse(stored);
      if (entry.sealed) {
        setSealed(true);
        setStewardName(entry.stewardName);
        setTimestamp(entry.timestamp);
      }
    }
  }, [day]);

  const haloColor = sealed ? '#f59e0b' : '#d1d5db';
  const glow = sealed ? '0 0 12px #fbbf24' : 'none';

  return (
    <div
      style={{
        width: '2rem',
        height: '2rem',
        borderRadius: '50%',
        backgroundColor: haloColor,
        boxShadow: glow,
        display: 'inline-block',
        marginRight: '0.5rem',
        transition: 'all 0.3s ease-in-out',
      }}
      title={
        sealed
          ? `🔥 Sealed by ${stewardName} on ${new Date(timestamp).toLocaleString()}`
          : '⏳ Awaiting consecration'
      }
    />
  );
};

export default HaloIndicator;
