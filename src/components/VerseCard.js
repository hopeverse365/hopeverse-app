import React, { useRef, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { readVerseCard } from '../verseCard';
import { photoUrl, SCENES } from '../moods';
import { translate } from '../i18n';
import './Feel.css';
import './VerseCard.css';

// Public page someone opens from a "Send Scripture" message. No login needed.
function VerseCard() {
  const navigate = useNavigate();
  const location = useLocation();
  const card = readVerseCard(location.hash);
  const lang = card ? card.lang : 'en';
  const t = (key, vars) => translate(lang, key, vars);
  const audioRef = useRef(null);
  const fadeRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => clearInterval(fadeRef.current), []);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    clearInterval(fadeRef.current);
    if (!audio.paused) {
      audio.pause();
      return;
    }
    audio.volume = 0;
    audio.play().then(() => {
      fadeRef.current = setInterval(() => {
        audio.volume = Math.min(1, audio.volume + 0.05);
        if (audio.volume >= 1) clearInterval(fadeRef.current);
      }, 120);
    }).catch(() => {});
  };

  return (
    <div className="feel-page card-page" lang={lang}>
      <div className="feel-bg" style={{ backgroundImage: `url(${photoUrl(card ? card.photo : SCENES.sunset)})` }} />
      <div className="feel-shade" />
      {/* The button follows what the audio is really doing (the phone can pause it too). */}
      <audio
        ref={audioRef}
        loop
        preload="none"
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source src="/audio/welcome-piano.m4a" type="audio/mp4" />
        <source src="/audio/welcome-piano.mp3" type="audio/mpeg" />
      </audio>

      <header className="feel-header card-header">
        <div className="feel-logo" onClick={() => navigate('/')}>HopeVerse<span className="hv-365">365</span></div>
      </header>

      <main className="feel-main card-main">
        {card ? (
          <article className="feel-card card-card">
            {card.to && <p className="feel-card-mood">{t('card.for', { name: card.to })}</p>}
            <blockquote className="feel-verse">&ldquo;{card.verse}&rdquo;</blockquote>
            {card.reference && <p className="feel-ref">{card.reference}</p>}
            <div className="feel-rule" />
            {card.from && <p className="card-from">{t('card.from', { name: card.from })}</p>}
            <button className={`card-music ${playing ? 'playing' : ''}`} onClick={toggleMusic} aria-pressed={playing}>
              <span className="card-music-icon" aria-hidden="true">{playing ? '❚❚' : '▶'}</span>
              {playing ? t('card.pause') : t('card.play')}
            </button>
          </article>
        ) : (
          <p className="card-invalid">{t('card.invalid')}</p>
        )}

        <div className="card-cta">
          <p>{t('card.cta')}</p>
          <button onClick={() => navigate('/')}>{t('card.ctaButton')}</button>
        </div>
      </main>
    </div>
  );
}

export default VerseCard;
