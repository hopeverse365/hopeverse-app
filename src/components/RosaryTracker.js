import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QuickReflection from './QuickReflection';
import FullRosary from './FullRosary';
import './RosaryChoice.css';

function RosaryTracker({ user }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('choice'); // choice | quick | full

  if (mode === 'quick') return <QuickReflection onExit={() => setMode('choice')} />;
  if (mode === 'full') return <FullRosary user={user} onExit={() => setMode('choice')} />;

  return (
    <div className="rosary-choice-page">
      <span className="rosary-back" onClick={() => navigate('/dashboard')}>&larr; Dashboard</span>
      <h2 className="rosary-choice-heading">A Moment of Prayer</h2>
      <p className="rosary-choice-sub">Choose how you'd like to pray today.</p>

      <div className="rosary-choice-cards">
        <div className="rosary-choice-card" onClick={() => setMode('quick')}>
          <h3>Quick Reflection</h3>
          <p>A short, guided moment of stillness — about 2 minutes.</p>
        </div>
        <div className="rosary-choice-card" onClick={() => setMode('full')}>
          <h3>The Full Rosary</h3>
          <p>The traditional prayer, all four Mysteries, prayed bead by bead.</p>
        </div>
      </div>
    </div>
  );
}

export default RosaryTracker;
