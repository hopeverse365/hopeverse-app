import React from 'react';
import { useNavigate } from 'react-router-dom';
import './NativeWelcome.css';

// iPhone app only: the first screen before sign-in. The website keeps its own landing page.
function NativeWelcome() {
  const navigate = useNavigate();
  return (
    <div className="nw-page">
      <div className="nw-top">
        <img className="nw-icon" src="/app-icon.png" alt="" onError={(e) => { e.target.style.display = 'none'; }} />
        <div className="nw-logo">HopeVerse<span className="hv-365">365</span></div>
        <p className="nw-tag">Start each day with God.</p>
        <ul className="nw-list">
          <li>A verse picked for how you feel</li>
          <li>The full Bible, even offline</li>
          <li>Pray the Rosary, bead by bead</li>
          <li>A Prayer Wall to lift each other up</li>
        </ul>
      </div>
      <div className="nw-actions">
        <button type="button" className="nw-primary" onClick={() => navigate('/auth')}>Create Account</button>
        <button type="button" className="nw-secondary" onClick={() => navigate('/auth?mode=signin')}>Sign In</button>
        <p className="nw-note">Try everything free for 7 days.</p>
        <button type="button" className="nw-help" onClick={() => navigate('/help')}>In crisis? Get help now</button>
      </div>
    </div>
  );
}

export default NativeWelcome;
