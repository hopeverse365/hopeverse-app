import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './WelcomeScreen.css';

function WelcomeScreen({ onContinue, audioRef }) {
  const [leaving, setLeaving] = useState(false);
  const navigate = useNavigate();

  const handleReceivePeace = () => {
    const audio = audioRef && audioRef.current;
    if (audio) {
      audio.volume = 0;
      audio.play().catch(() => {});
      let vol = 0;
      const fadeIn = setInterval(() => {
        vol += 0.05;
        if (vol >= 1) {
          vol = 1;
          clearInterval(fadeIn);
        }
        audio.volume = vol;
      }, 150);
    }
    setLeaving(true);
    setTimeout(() => {
      localStorage.setItem('hopeverse_last_welcome', new Date().toDateString());
      if (onContinue) onContinue();
    }, 900);
  };

  return (
    <div className={`welcome-screen ${leaving ? 'welcome-leaving' : ''}`}>
      <h1 className="welcome-heading">HopeVerse</h1>
      <button className="welcome-button" onClick={handleReceivePeace}>
        Receive Today's Peace
      </button>
    </div>
  );
}

export default WelcomeScreen;
