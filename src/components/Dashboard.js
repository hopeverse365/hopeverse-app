import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuth, signOut } from 'firebase/auth';
import { isPushSupported, enablePush, disablePush, savePushPrefs, loadPushState, DEFAULT_REMINDER_TIMES } from '../push';
import { isNative } from '../native';
import DeleteAccount from './DeleteAccount';
import { manageAppleSubscription } from '../iap';
import SubscriptionTerms from './SubscriptionTerms';
import { MOODS, PHOTO_POOL, photoUrl, freshPhoto } from '../moods';
import { safeId, saveVerse, unsaveVerse, loadSaved } from '../saved';
import { CATEGORIES, dashboardPool, loadCategories, storeCategories, loadPosition, storePosition } from '../dailyContent';
import { useLang, LangToggle, displayRef } from '../i18n';
import ReminderTimes from './ReminderTimes';
import { isSubscribed, startSubscription, restoreSubscription, SUBSCRIPTION_CHANGED } from '../subscription';
import './Dashboard.css';

const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
const isStandalone = isNative || (typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches);

// Subscriptions from before custom times were sent at 13:00 UTC; show that in local time.
function legacyReminderTime() {
  const d = new Date();
  d.setUTCHours(13, 0, 0, 0);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const DASH_MOODS = ['anxious', 'lonely', 'grateful', 'weary', 'afraid', 'hopeful'];

const LINKS = [
  { key: 'feel', path: '/feel' },
  { key: 'saved', path: '/saved' },
  { key: 'bible', path: '/bible' },
  { key: 'send', path: '/send-scripture' },
  { key: 'candle', path: '/prayer-requests' },
  { key: 'prayers', path: '/prayer-requests' },
  { key: 'rosary', path: '/rosary' },
  { key: 'help', path: '/help' },
];

function Dashboard({ user, audioRef }) {
  const navigate = useNavigate();
  const auth = getAuth();
  const { lang, t } = useLang();
  const [subscribed, setSubscribed] = useState(isSubscribed);
  const [restoreMessage, setRestoreMessage] = useState('');
  const [categories, setCategories] = useState(loadCategories);
  const [billing, setBilling] = useState('annual');
  const [pushOn, setPushOn] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushMessage, setPushMessage] = useState('');
  const [reminderTimes, setReminderTimes] = useState(DEFAULT_REMINDER_TIMES);
  const [savedIds, setSavedIds] = useState(new Set());
  const [position, setPosition] = useState(loadPosition);
  const [heroPhoto, setHeroPhoto] = useState(() => ({ id: freshPhoto(), previous: null }));
  const pendingPhoto = useRef(null);
  const [musicOn, setMusicOn] = useState(() => Boolean(audioRef && audioRef.current && !audioRef.current.paused));
  const advanced = useRef(false);

  // The server's answer can arrive after the first render.
  useEffect(() => {
    const sync = () => setSubscribed(isSubscribed());
    window.addEventListener(SUBSCRIPTION_CHANGED, sync);
    return () => window.removeEventListener(SUBSCRIPTION_CHANGED, sync);
  }, []);

  // Opening the dashboard moves the rotation on, so the next visit shows something new.
  useEffect(() => {
    if (advanced.current) return;
    advanced.current = true;
    storePosition(position + 1);
  }, [position]);

  // The music button follows the shared player (it may already be playing from the welcome screen).
  useEffect(() => {
    const audio = audioRef && audioRef.current;
    if (!audio) return undefined;
    const sync = () => setMusicOn(!audio.paused);
    audio.addEventListener('play', sync);
    audio.addEventListener('pause', sync);
    sync();
    return () => {
      audio.removeEventListener('play', sync);
      audio.removeEventListener('pause', sync);
    };
  }, [audioRef]);

  useEffect(() => {
    if (!user) return;
    loadPushState(user).then((state) => {
      setPushOn(state.on);
      if (state.on) {
        const times = state.times;
        setReminderTimes(Array.isArray(times) && times.length ? times : [legacyReminderTime()]);
      }
    }).catch(() => {});
    loadSaved(user).then((items) => setSavedIds(new Set(items.map((i) => i.id)))).catch(() => {});
  }, [user]);

  // Notifications follow the language and content mix chosen here.
  useEffect(() => {
    if (!user || !pushOn) return;
    savePushPrefs(user, { lang, categories }).catch(() => {});
  }, [user, pushOn, lang, categories]);

  const handleTimesChange = async (next) => {
    const previous = reminderTimes;
    setReminderTimes(next);
    setPushMessage('');
    try {
      await savePushPrefs(user, { times: next });
    } catch (e) {
      setReminderTimes(previous);
      setPushMessage('dash.timesError');
    }
  };

  const handleTogglePush = async () => {
    if (pushBusy) return;
    setPushBusy(true);
    setPushMessage('');
    if (pushOn) {
      await disablePush(user);
      setPushOn(false);
    } else {
      const result = await enablePush(user, { times: reminderTimes, lang, categories });
      if (result.ok) {
        setPushOn(true);
      } else if (result.reason === 'denied') {
        setPushMessage('dash.pushBlocked');
      } else {
        setPushMessage('dash.pushNotSupported');
      }
    }
    setPushBusy(false);
  };

  const chooseCategory = (cat) => {
    const next = [cat];
    setCategories(next);
    storeCategories(next);
  };

  const pool = dashboardPool(categories);
  const item = pool[((position % pool.length) + pool.length) % pool.length];
  const isVerse = item.kind === 'scripture';
  const itemText = item.text[lang];
  const itemSource = isVerse ? displayRef(item.book, item.chapter, item.verse, lang) : item.by;

  // The photo swaps once it has loaded, so the old one stays up instead of a dark gap.
  const changePhoto = () => {
    const next = freshPhoto(PHOTO_POOL.filter((id) => id !== heroPhoto.id));
    pendingPhoto.current = next;
    const image = new Image();
    image.onload = () => {
      if (pendingPhoto.current !== next) return;
      setHeroPhoto((current) => ({ id: next, previous: current.id }));
    };
    image.src = photoUrl(next);
  };

  const handleAnother = () => {
    setPosition(position + 1);
    storePosition(position + 2);
    changePhoto();
  };

  const toggleMusic = () => {
    const audio = audioRef && audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.volume = 1;
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };
  const verseId = isVerse ? safeId(item.book, item.chapter, item.verse) : null;
  const verseSaved = verseId ? savedIds.has(verseId) : false;

  const toggleSaveVerse = () => {
    if (!isVerse) return;
    const next = new Set(savedIds);
    if (verseSaved) {
      next.delete(verseId);
      setSavedIds(next);
      unsaveVerse(user, verseId).catch(() => setSavedIds((prev) => new Set(prev).add(verseId)));
    } else {
      next.add(verseId);
      setSavedIds(next);
      saveVerse(user, { book: item.book, chapter: item.chapter, verse: item.verse, text: itemText, lang }).catch(() => {
        setSavedIds((prev) => { const s = new Set(prev); s.delete(verseId); return s; });
      });
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const handleSubscribe = async () => {
    await startSubscription(billing, user);
    setSubscribed(isSubscribed());
  };

  // Someone who clicked "Skip the trial — Subscribe Now" on the landing page arrives here
  // right after creating their account, via /dashboard?subscribe=1. Send them straight to
  // checkout instead of making them find the subscribe button themselves.
  useEffect(() => {
    if (subscribed) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('subscribe') === '1') {
      startSubscription(billing, user);
    }
  }, []);

  const handleRestore = async () => {
    setRestoreMessage(t('sub.restoreChecking'));
    const result = await restoreSubscription(user);
    setRestoreMessage(result === 'restored' ? '' : t(result === 'not_found' ? 'sub.restoreNotFound' : 'sub.restoreTryAgain'));
    setSubscribed(isSubscribed());
  };

  return (
    <div className="dash-page">
      <div className="dash-hero">
        {heroPhoto.previous && <div className="dash-hero-bg still" style={{ backgroundImage: `url(${photoUrl(heroPhoto.previous)})` }} />}
        <div key={heroPhoto.id} className="dash-hero-bg" style={{ backgroundImage: `url(${photoUrl(heroPhoto.id)})` }} />
        <div className="dash-hero-shade" />
        <header className="dash-header">
          <div className="dash-logo">HopeVerse<span className="hv-365">365</span></div>
          <nav className="dash-nav">
            {!isNative && <a onClick={() => navigate('/feel')}>{t('nav.feel')}</a>}
            {!isNative && <a onClick={() => navigate('/saved')}>{t('nav.saved')}</a>}
            {!isNative && <a onClick={() => navigate('/bible')}>{t('nav.bible')}</a>}
            {!isNative && <a onClick={() => navigate('/send-scripture')}>{t('nav.send')}</a>}
            {!isNative && <a onClick={() => navigate('/prayer-requests')}>{t('nav.prayers')}</a>}
            {!isNative && <a onClick={() => navigate('/rosary')}>{t('nav.rosary')}</a>}
            {!isNative && <a onClick={() => navigate('/help')}>{t('nav.help')}</a>}
            {!isNative && <a onClick={handleLogout}>{t('nav.logout')}</a>}
            <LangToggle />
          </nav>
        </header>

        <section className="dash-verse-section">
          <div className="dash-categories" role="radiogroup" aria-label={t('cat.label')}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`dash-category ${categories.includes(cat) ? 'active' : ''}`}
                role="radio"
                aria-checked={categories.includes(cat)}
                onClick={() => chooseCategory(cat)}
              >
                {t(`cat.${cat}`)}
              </button>
            ))}
          </div>
          <p className="dash-verse" lang={lang}>&ldquo;{itemText}&rdquo;</p>
          {itemSource && itemSource !== 'Unknown' && <p className="dash-verse-ref">{itemSource}</p>}
          <div className="dash-verse-actions">
            {isVerse && (
              <button className={`dash-save ${verseSaved ? 'saved' : ''}`} onClick={toggleSaveVerse} aria-pressed={verseSaved}>
                <span aria-hidden="true">{verseSaved ? '♥' : '♡'}</span> {verseSaved ? t('dash.saved') : t('dash.save')}
              </button>
            )}
            <button className="dash-save" onClick={handleAnother}>
              <span aria-hidden="true">&#8635;</span> {t('dash.another')}
            </button>
            {audioRef && (
              <button className={`dash-save ${musicOn ? 'saved' : ''}`} onClick={toggleMusic} aria-pressed={musicOn}>
                <span aria-hidden="true">&#9834;</span> {musicOn ? t('dash.musicPause') : t('dash.musicPlay')}
              </button>
            )}
          </div>
        </section>
      </div>

      <section className="dash-feel">
        <h2 className="dash-feel-heading">{t('dash.feelHeading')}</h2>
        <div className="dash-feel-chips">
          {MOODS.filter((m) => DASH_MOODS.includes(m.key)).map((m) => (
            <button key={m.key} className="dash-feel-chip" onClick={() => navigate(`/feel?mood=${m.key}`)}>{m.label[lang]}</button>
          ))}
          <button className="dash-feel-chip more" onClick={() => navigate('/feel')}>{t('dash.moreFeelings')}</button>
        </div>
      </section>

      <section className="dash-reminders">
        {isIOS && !isStandalone ? (
          <p className="dash-reminders-note">{t('dash.iosNote')}</p>
        ) : isPushSupported() ? (
          <div className="dash-reminders-row">
            <span className="dash-reminders-label">{t('dash.reminder')}</span>
            <span className={`dash-mode-track ${pushBusy ? 'busy' : ''}`} onClick={handleTogglePush}>
              <span className={`dash-mode-thumb ${pushOn ? 'right' : ''}`} />
            </span>
          </div>
        ) : (
          <p className="dash-reminders-note">{t('dash.pushUnsupported')}</p>
        )}
        {pushOn && (
          <div className="dash-reminder-times">
            <p className="dash-reminders-note">{t('dash.remindAt')}</p>
            <ReminderTimes times={reminderTimes} onChange={handleTimesChange} />
          </div>
        )}
        {pushMessage && <p className="dash-reminders-note">{t(pushMessage)}</p>}
      </section>

      <section className="dash-links">
        {LINKS.map((link) => (
          <div key={link.key} className="dash-link-row" onClick={() => navigate(link.path)}>
            <span className="dash-link-title">{t(`link.${link.key}.title`)}</span>
            <span className="dash-link-desc">{t(`link.${link.key}.desc`)}</span>
          </div>
        ))}
      </section>

      <section className="dash-subscribe">
        {subscribed ? (
          <div className="dash-subscribe-active">
            {isNative ? 'Your HopeVerse subscription is active. Thank you.' : t('sub.active')}
            {isNative && (
              <p className="dash-restore"><a onClick={() => manageAppleSubscription()}>Manage or cancel subscription</a></p>
            )}
          </div>
        ) : (
          <div>
            <h2 className="dash-subscribe-heading">{t('sub.heading')}</h2>
            <p className="dash-subscribe-copy">{t('sub.copy')}</p>

            <div className="dash-billing-switch">
              <span
                className={`dash-mode-label ${billing === 'monthly' ? 'active' : ''}`}
                onClick={() => setBilling('monthly')}
              >
                {t('sub.monthly')}
              </span>
              <span
                className="dash-mode-track"
                onClick={() => setBilling(billing === 'monthly' ? 'annual' : 'monthly')}
              >
                <span className={`dash-mode-thumb ${billing === 'annual' ? 'right' : ''}`} />
              </span>
              <span
                className={`dash-mode-label ${billing === 'annual' ? 'active' : ''}`}
                onClick={() => setBilling('annual')}
              >
                {t('sub.annual')}
              </span>
            </div>

            {billing === 'annual' ? (
              <div className="dash-price-block">
                <div className="dash-price-badge">{t('sub.badge')}</div>
                <div className="dash-price-amount">$69.99<span>{t('sub.perYear')}</span></div>
                <div className="dash-price-sub">{t('sub.annualSub')}</div>
              </div>
            ) : (
              <div className="dash-price-block">
                <div className="dash-price-amount">$9.99<span>{t('sub.perMonth')}</span></div>
              </div>
            )}

            <p className="dash-subscribe-transparency">
              {billing === 'annual' ? t('sub.annualNote') : t('sub.monthlyNote')}
            </p>
            <button className="dash-subscribe-button" onClick={handleSubscribe} data-track-conversion>
              {billing === 'annual' ? t('sub.annualButton') : t('sub.monthlyButton')}
            </button>
            <SubscriptionTerms />
            <p className="dash-subscribe-note">{t('sub.priceNote')}</p>
            <p className="dash-restore">
              {t('sub.restoreAsk')} <a onClick={handleRestore}>{t('sub.restore')}</a>
            </p>
            {restoreMessage && <p className="dash-restore">{restoreMessage}</p>}
          </div>
        )}
      </section>

      {isNative && (
        <section className="dash-account">
          <p className="dash-account-email">Signed in as {user?.email}</p>
          <button className="dash-account-signout" onClick={handleLogout}>{t('nav.logout')}</button>
        </section>
      )}

      <DeleteAccount user={user} />
    </div>
  );
}

export default Dashboard;
