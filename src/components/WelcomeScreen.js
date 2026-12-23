import React, { useState } from 'react';
import { isNative } from '../native';
import { useNavigate } from 'react-router-dom';
import { photoUrl, freshPhoto } from '../moods';

// Sunsets and shorelines suit the welcome moment best.
const WELCOME_PHOTOS = [29260541, 21820342, 38409470, 28242039, 7213314, 19248218];
import { useLang, LangToggle } from '../i18n';
import './WelcomeScreen.css';

function WelcomeScreen({ onContinue, audioRef }) {
  const [leaving, setLeaving] = useState(false);
  const navigate = useNavigate();
  const { t } = useLang();
  const [photo] = useState(() => freshPhoto(WELCOME_PHOTOS));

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
      <div className="welcome-bg" style={{ backgroundImage: `url(${photoUrl(photo)})` }} />
      <div className="welcome-shade" />
      <LangToggle className="welcome-lang" />
      <p className="welcome-brand">HopeVerse<span className="hv-365">365</span></p>
      <h1 className="welcome-heading">{t('welcome.heading1')}<br />{t('welcome.heading2')}</h1>
      <p className="welcome-subtext">{t('welcome.sub')}</p>
      <button className="welcome-button" onClick={handleReceivePeace}>
        {t('welcome.button')}
      </button>
      <p className="welcome-microcopy">{isNative ? '' : t('welcome.micro')}</p>
    </div>
  );
}

export default WelcomeScreen;
