import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadSaved, unsaveVerse } from '../saved';
import { getMood, photoUrl, freshPhoto } from '../moods';
import { useLang, LangToggle, displayRef } from '../i18n';
import './Feel.css';
import './Saved.css';

function Saved({ user }) {
  const navigate = useNavigate();
  const { lang, t } = useLang();
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);
  const [photo] = useState(() => freshPhoto());

  useEffect(() => {
    if (!user) return;
    loadSaved(user).then(setItems).catch(() => { setItems([]); setError(true); });
  }, [user]);

  const handleRemove = (item) => {
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    unsaveVerse(user, item.id).catch(() => setItems((prev) => [item, ...prev]));
  };

  return (
    <div className="feel-page">
      <div className="feel-bg" style={{ backgroundImage: `url(${photoUrl(photo)})` }} />
      <div className="feel-shade saved-shade" />

      <header className="feel-header">
        <div className="feel-logo" onClick={() => navigate('/dashboard')}>HopeVerse<span className="hv-365">365</span></div>
        <nav className="feel-nav">
          <a onClick={() => navigate('/dashboard')}>{t('nav.home')}</a>
          <a onClick={() => navigate('/feel')}>{t('nav.feel')}</a>
          <LangToggle />
        </nav>
      </header>

      <main className="feel-main">
        <div className="feel-intro">
          <p className="feel-eyebrow">{t('saved.eyebrow')}</p>
          <h1 className="feel-title">{t('saved.title')}</h1>
        </div>

        {items === null && <p className="saved-empty">{t('saved.loading')}</p>}
        {error && <p className="saved-empty">{t('saved.error')}</p>}
        {items && items.length === 0 && !error && (
          <div className="saved-empty">
            <p>{t('saved.empty')}</p>
            <button onClick={() => navigate('/feel')}>{t('saved.findOne')}</button>
          </div>
        )}

        <div className="saved-list">
          {items && items.map((item) => {
            const mood = item.mood && getMood(item.mood);
            const ref = displayRef(item.book, item.chapter, item.verse, lang);
            return (
              <article key={item.id} className="saved-card" lang={item.lang || 'en'}>
                {mood && <p className="saved-mood">{mood.label[lang]}</p>}
                <blockquote className="saved-text">&ldquo;{item.text}&rdquo;</blockquote>
                <div className="saved-footer">
                  <span className="saved-ref">{ref}</span>
                  <button className="saved-remove" onClick={() => handleRemove(item)} aria-label={`${t('saved.remove')} ${ref}`}>
                    <span aria-hidden="true">&#9829;</span> {t('saved.remove')}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default Saved;
