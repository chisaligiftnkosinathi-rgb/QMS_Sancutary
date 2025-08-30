// pages/induction.js
import { useState } from 'react';

export default function InductionGate() {
  const [scroll, setScroll] = useState({
    name: '',
    role: '',
    testimony: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/induct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...scroll,
          date: new Date().toISOString(),
        }),
      });
      alert('🕊️ Induction scroll received. Welcome, steward of legacy.');
    } catch (err) {
      alert('⚠️ Induction failed. Please check your scroll and try again.');
    }
  };

  return (
    <div style={{
      fontFamily: 'Cinzel',
      background: '#f5f0e6',
      padding: '2rem',
      borderRadius: '12px',
      boxShadow: '0 0 12px rgba(0,0,0,0.1)'
    }}>
      <h1 style={{ textAlign: 'center', marginBottom: '1rem' }}>
        🕊️ Steward Induction Gate
      </h1>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <input
          required
          placeholder="Name of Steward"
          value={scroll.name}
          onChange={e => setScroll({ ...scroll, name: e.target.value })}
          style={{ padding: '0.5rem', fontSize: '1rem' }}
        />
        <input
          required
          placeholder="Calling or Role"
          value={scroll.role}
          onChange={e => setScroll({ ...scroll, role: e.target.value })}
          style={{ padding: '0.5rem', fontSize: '1rem' }}
        />
        <textarea
          required
          placeholder="Testimony of Obedience"
          value={scroll.testimony}
          onChange={e => setScroll({ ...scroll, testimony: e.target.value })}
          style={{ padding: '0.5rem', fontSize: '1rem', height: '120px' }}
        />
        <button type="submit" style={{
          backgroundColor: '#6b4f3b',
          color: '#fff',
          padding: '0.75rem',
          fontSize: '1rem',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer'
        }}>
          Enter the Sanctuary
        </button>
      </form>
    </div>
  );
}
