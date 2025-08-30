import { useState } from 'react';

interface LogEntry {
  day: number;
  stewardName: string;
  declaration: string;
  sealed: boolean;
  timestamp: string;
}

const CeremonialLog = () => {
  const [logEntry, setLogEntry] = useState<LogEntry>({
    day: 1,
    stewardName: '',
    declaration: '',
    sealed: false,
    timestamp: '',
  });

  const [showScroll, setShowScroll] = useState(false);

  const sealDeclaration = () => {
    const sealedEntry: LogEntry = {
      ...logEntry,
      sealed: true,
      timestamp: new Date().toISOString(),
    };

    localStorage.setItem(`ceremonial_log_day_${sealedEntry.day}`, JSON.stringify(sealedEntry));
    setLogEntry(sealedEntry);
  };

  const getSealedEntries = (): LogEntry[] => {
    const entries: LogEntry[] = [];

    for (let i = 1; i <= 30; i++) {
      const stored = localStorage.getItem(`ceremonial_log_day_${i}`);
      if (stored) {
        entries.push(JSON.parse(stored));
      }
    }

    return entries;
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'serif', backgroundColor: '#fdf6e3' }}>
      <h2 style={{ color: '#7c3aed' }}>Day {logEntry.day} – Gate of Obedience</h2>

      <label>Steward Name:</label>
      <input
        type="text"
        value={logEntry.stewardName}
        onChange={(e) => setLogEntry({ ...logEntry, stewardName: e.target.value })}
        style={{ width: '100%', marginBottom: '1rem' }}
      />

      <label>Declaration:</label>
      <textarea
        value={logEntry.declaration}
        onChange={(e) => setLogEntry({ ...logEntry, declaration: e.target.value })}
        rows={5}
        style={{ width: '100%', marginBottom: '1rem' }}
      />

      <button
        onClick={sealDeclaration}
        disabled={logEntry.sealed}
        style={{
          backgroundColor: '#dc2626',
          color: 'white',
          padding: '0.5rem 1rem',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        {logEntry.sealed ? '🔥 Sealed in Fire' : 'Seal My Obedience'}
      </button>

      {logEntry.sealed && (
        <p style={{ marginTop: '1rem', color: '#065f46' }}>
          🔥 Declaration sealed. Heaven bears witness. <br />
          ⏳ {new Date(logEntry.timestamp).toLocaleString()}
        </p>
      )}

      <button
        onClick={() => setShowScroll(true)}
        style={{
          backgroundColor: '#2563eb',
          color: 'white',
          padding: '0.5rem 1rem',
          border: 'none',
          marginTop: '1rem',
          cursor: 'pointer',
        }}
      >
        View Past Declarations
      </button>

      {showScroll && (
        <div style={{ marginTop: '2rem' }}>
          <h3 style={{ color: '#7c3aed' }}>🔥 Scroll of Remembrance</h3>
          {getSealedEntries().map((entry) => (
            <div key={entry.day} style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#fef3c7' }}>
              <strong>Day {entry.day}</strong><br />
              Steward: {entry.stewardName}<br />
              Declaration: {entry.declaration}<br />
              Sealed: {entry.sealed ? '✅' : '❌'}<br />
              Timestamp: {new Date(entry.timestamp).toLocaleString()}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CeremonialLog;
