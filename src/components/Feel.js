import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MOODS, getMood, matchFeeling, isCrisis, photoUrl, freshPhoto, moodPhoto } from '../moods';
import { loadSaved, saveVerse, unsaveVerse, safeId } from '../saved';
import { useLang, LangToggle, displayRef } from '../i18n';
import { isSubscribed, startSubscription, restoreSubscription } from '../subscription';
import './Feel.css';
import { isNative } from '../native';
import SubscriptionTerms from './SubscriptionTerms';
import { askAiConsent } from '../aiConsent';
import { aiHeaders } from '../aiHeaders';

const REFLECT_API = 'https://backend-six-umber-a9178a93vs.vercel.app/api/reflect';

// Free-text feelings with no keyword match land here.
const FALLBACK_MOOD = 'peaceful';

// Free users get 3 feelings, counted separately from the 3 free Send Scripture
// messages (hopeverse_sends). Choosing a feeling uses one; "Another verse" is free.
// Like Send Scripture, the count lives in this browser.
const FREE_MOOD_USES = 1;
const MOOD_USES_KEY = 'hopeverse_mood_uses';

function getMoodUses() {
  try { return parseInt(window.localStorage.getItem(MOOD_USES_KEY) || '0', 10) || 0; } catch (e) { return 0; }
}
function addMoodUse() {
  const next = getMoodUses() + 1;
  try { window.localStorage.setItem(MOOD_USES_KEY, String(next)); } catch (e) {}
  return next;
}

async function fetchReflection(feeling, text, reference, lang) {
  if (feeling && !askAiConsent()) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const resp = await fetch(REFLECT_API, {
      method: 'POST',
      headers: await aiHeaders(),
      body: JSON.stringify({ feeling, verse: text, reference, lang }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (resp.ok) {
      const data = await resp.json();
      if (data && data.reflection) return data.reflection;
    }
  } catch (e) {}
  return null;
}

function Feel({ user }) {
  const navigate = useNavigate();
  const { lang, t } = useLang();
  const [params, setParams] = useSearchParams();
  const [moodKey, setMoodKey] = useState(() => (getMood(params.get('mood')) ? params.get('mood') : null));
  const [verseIndex, setVerseIndex] = useState(0);
  const [feelingInput, setFeelingInput] = useState('');
  const [feeling, setFeeling] = useState(''); // the free text that produced the current result
  const [aiReflection, setAiReflection] = useState(null);
  const [reflecting, setReflecting] = useState(false);
  const [crisis, setCrisis] = useState(false);
  const [saved, setSaved] = useState(new Set());
  const [shared, setShared] = useState(false);
  const [usesLeft, setUsesLeft] = useState(() => Math.max(0, FREE_MOOD_USES - getMoodUses()));
  const [paywall, setPaywall] = useState(false);
  const [restoreMessage, setRestoreMessage] = useState('');
  const countedInitial = useRef(false);
  const [introPhoto] = useState(() => freshPhoto());

  const mood = getMood(moodKey);
  const verse = mood ? mood.verses[verseIndex % mood.verses.length] : null;
  const verseText = verse ? verse.text[lang] : '';
  const verseRef = verse ? displayRef(verse.book, verse.chapter, verse.verse, lang) : '';
  const verseId = verse ? safeId(verse.book, verse.chapter, verse.verse) : null;
  const isSaved = verseId ? saved.has(verseId) : false;

  // Arriving with ?mood= (e.g. from a dashboard chip) uses one of the free feelings.
  useEffect(() => {
    if (countedInitial.current || !moodKey || isSubscribed()) return;
    countedInitial.current = true;
    if (getMoodUses() >= FREE_MOOD_USES) {
      setMoodKey(null);
      setParams({}, { replace: true });
      setPaywall(true);
      return;
    }
    setUsesLeft(Math.max(0, FREE_MOOD_USES - addMoodUse()));
  }, [moodKey, setParams]);

  useEffect(() => {
    if (!user) return;
    loadSaved(user).then((items) => setSaved(new Set(items.map((i) => i.id)))).catch(() => {});
  }, [user]);

  // Free-text results get a reflection written for the person's own words;
  // the hand-written one is the fallback if that is slow or fails.
  useEffect(() => {
    if (!feeling || !verseText) return undefined;
    let cancelled = false;
    setAiReflection(null);
    setReflecting(true);
    fetchReflection(feeling, verseText, verseRef, lang).then((text) => {
      if (cancelled) return;
      setAiReflection(text);
      setReflecting(false);
    });
    return () => { cancelled = true; };
  }, [feeling, verseText, verseRef, lang]);

  const showMood = (key, index, freeText) => {
    if (!isSubscribed()) {
      if (getMoodUses() >= FREE_MOOD_USES) {
        setPaywall(true);
        setMoodKey(null);
        setFeeling('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setUsesLeft(Math.max(0, FREE_MOOD_USES - addMoodUse()));
    }
    countedInitial.current = true;
    setMoodKey(key);
    setVerseIndex(index);
    setFeeling(freeText || '');
    setShared(false);
    setParams(key ? { mood: key } : {}, { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChip = (key) => {
    setCrisis(false);
    const m = getMood(key);
    showMood(key, Math.floor(Math.random() * m.verses.length), '');
  };

  const handleFreeText = (e) => {
    e.preventDefault();
    const text = feelingInput.trim();
    if (!text) return;
    setCrisis(isCrisis(text));
    const m = matchFeeling(text) || getMood(FALLBACK_MOOD);
    showMood(m.key, Math.floor(Math.random() * m.verses.length), text);
  };

  const handleAnother = () => {
    setVerseIndex((i) => i + 1);
    setShared(false);
  };

  const toggleSave = () => {
    if (!user || !verse) return;
    const next = new Set(saved);
    if (isSaved) {
      next.delete(verseId);
      setSaved(next);
      unsaveVerse(user, verseId).catch(() => setSaved((prev) => new Set(prev).add(verseId)));
    } else {
      next.add(verseId);
      setSaved(next);
      saveVerse(user, { book: verse.book, chapter: verse.chapter, verse: verse.verse, text: verseText, mood: mood.key, lang }).catch(() => {
        setSaved((prev) => { const s = new Set(prev); s.delete(verseId); return s; });
      });
    }
  };

  const handleSubscribe = async (plan) => {
    if ((await startSubscription(plan, user)) === 'active') setPaywall(false);
  };

  const handleRestore = async () => {
    setRestoreMessage(t('sub.restoreChecking'));
    const result = await restoreSubscription(user);
    setRestoreMessage(result === 'restored' ? '' : t(result === 'not_found' ? 'sub.restoreNotFound' : 'sub.restoreTryAgain'));
    if (result === 'restored') setPaywall(false);
  };

  const handleShare = async () => {
    const text = `“${verseText}”\n— ${verseRef}\n\n${t('share.footer')}`;
    try {
      if (isNative) {
        const { Share } = await import('@capacitor/share');
        await Share.share({ text });
        return;
      }
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setShared(true);
    } catch (e) {}
  };

  const reflection = feeling ? (aiReflection || (reflecting ? null : verse && verse.reflection[lang])) : verse && verse.reflection[lang];
  const bg = photoUrl(mood ? moodPhoto(mood, verseIndex) : introPhoto);

  return (
    <div className="feel-page">
      <div key={bg} className="feel-bg" style={{ backgroundImage: `url(${bg})` }} />
      <div className="feel-shade" />

      <header className="feel-header">
        <div className="feel-logo" onClick={() => navigate('/dashboard')}>HopeVerse<span className="hv-365">365</span></div>
        <nav className="feel-nav">
          <a onClick={() => navigate('/dashboard')}>{t('nav.home')}</a>
          <a onClick={() => navigate('/saved')}>{t('nav.saved')}</a>
          <LangToggle />
        </nav>
      </header>

      <main className="feel-main">
        {paywall && (
          <article className="feel-card feel-paywall">
            <h2 className="feel-paywall-title">{t('feel.limitTitle')}</h2>
            <p className="feel-paywall-copy">{t('feel.limitCopy')}</p>
            <div className="feel-paywall-actions">
              <button className="feel-paywall-primary" onClick={() => handleSubscribe('annual')} data-track-conversion>{t('feel.subAnnual')}</button>
              <button onClick={() => handleSubscribe('monthly')} data-track-conversion>{t('feel.subMonthly')}</button>
            </div>
            <p className="feel-paywall-note">{t('feel.subNote')}</p>
            <SubscriptionTerms />
            <p className="feel-paywall-note">{t('sub.restoreAsk')} <a onClick={handleRestore}>{t('sub.restore')}</a></p>
            {restoreMessage && <p className="feel-paywall-note">{restoreMessage}</p>}
          </article>
        )}

        {!mood && !paywall && (
          <div className="feel-intro">
            <p className="feel-eyebrow">{t('feel.eyebrow')}</p>
            <h1 className="feel-title">{t('feel.title')}</h1>
          </div>
        )}

        {crisis && (
          <div className="feel-crisis">
            {t('feel.crisis')}{' '}
            <a onClick={() => navigate('/help')}>{t('feel.crisisLink')}</a>
          </div>
        )}

        {mood && verse && (
          <article className="feel-card" key={`${mood.key}-${verseIndex}`}>
            <p className="feel-card-mood">{feeling ? `“${feeling}”` : mood.phrase[lang]}</p>
            <blockquote className="feel-verse">&ldquo;{verseText}&rdquo;</blockquote>
            <p className="feel-ref">{verseRef}</p>
            <div className="feel-rule" />
            <p className={`feel-reflection ${reflection ? '' : 'pending'}`}>
              {reflection || t('feel.writing')}
            </p>
            <div className="feel-actions">
              {user && (
                <button className={`feel-action ${isSaved ? 'saved' : ''}`} onClick={toggleSave} aria-pressed={isSaved}>
                  <span className="feel-heart" aria-hidden="true">{isSaved ? '♥' : '♡'}</span>
                  {isSaved ? t('feel.saved') : t('feel.save')}
                </button>
              )}
              <button className="feel-action" onClick={handleAnother}>{t('feel.another')}</button>
              <button className="feel-action" onClick={handleShare}>{shared ? t('feel.copied') : t('feel.share')}</button>
            </div>
          </article>
        )}

        <section className="feel-picker">
          {mood && <p className="feel-picker-label">{t('feel.elseLabel')}</p>}
          {!isSubscribed() && !paywall && <p className="feel-left">{t('feel.left', { n: usesLeft })}</p>}
          <div className="feel-chips">
            {MOODS.map((m) => (
              <button
                key={m.key}
                className={`feel-chip ${m.key === moodKey && !feeling ? 'active' : ''}`}
                onClick={() => handleChip(m.key)}
              >
                {m.label[lang]}
              </button>
            ))}
          </div>
          <form className="feel-form" onSubmit={handleFreeText}>
            <input
              type="text"
              maxLength={200}
              value={feelingInput}
              onChange={(e) => setFeelingInput(e.target.value)}
              placeholder={t('feel.placeholder')}
              aria-label={t('feel.inputLabel')}
            />
            <button type="submit" disabled={!feelingInput.trim()}>{t('feel.find')}</button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default Feel;
