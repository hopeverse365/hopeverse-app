import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuth, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { isPushSupported, enablePush, disablePush } from '../push';
import './Dashboard.css';

const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
const isStandalone = typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches;

const DAILY = [
  { v: 'The LORD is my shepherd, I lack nothing.', r: 'Psalm 23:1' },
  { v: 'For I know the plans I have for you, declares the LORD, plans to prosper you and not to harm you, plans to give you hope and a future.', r: 'Jeremiah 29:11' },
  { v: 'Trust in the LORD with all your heart and lean not on your own understanding.', r: 'Proverbs 3:5' },
  { v: 'I can do all this through him who gives me strength.', r: 'Philippians 4:13' },
  { v: 'Be strong and courageous. Do not be afraid; do not be discouraged, for the LORD your God will be with you wherever you go.', r: 'Joshua 1:9' },
  { v: 'The LORD is close to the brokenhearted and saves those who are crushed in spirit.', r: 'Psalm 34:18' },
  { v: 'Come to me, all you who are weary and burdened, and I will give you rest.', r: 'Matthew 11:28' },
];

const DAILY_INSPIRATION = [
  { v: 'Fall seven times, stand up eight.', r: 'Japanese Proverb' },
  { v: 'The best way out is always through.', r: 'Robert Frost' },
  { v: 'What lies behind us and what lies before us are tiny matters compared to what lies within us.', r: 'Ralph Waldo Emerson' },
  { v: 'Turn your wounds into wisdom.', r: 'Oprah Winfrey' },
  { v: 'The only way to do great work is to love what you do.', r: 'Steve Jobs' },
  { v: 'Every day is a chance to begin again.', r: 'Unknown' },
  { v: 'You are stronger than you think, and more capable than you know.', r: 'Unknown' },
];

function getSavedMode() {
  try { return window.localStorage.getItem('hopeverse_quote_mode') === 'inspiration' ? 'inspiration' : 'scripture'; } catch (e) { return 'scripture'; }
}

function Dashboard({ user }) {
  const navigate = useNavigate();
  const auth = getAuth();
  const [subscribed, setSubscribed] = useState(() => {
    try { return window.localStorage.getItem('hopeverse_subscribed') === 'yes'; } catch (e) { return false; }
  });
  const [quoteMode, setQuoteMode] = useState(getSavedMode);
  const [billing, setBilling] = useState('annual');
  const [pushOn, setPushOn] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushMessage, setPushMessage] = useState('');

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, 'users', user.uid, 'push', 'subscription')).then((snap) => {
      setPushOn(snap.exists());
    });
  }, [user]);

  const handleTogglePush = async () => {
    if (pushBusy) return;
    setPushBusy(true);
    setPushMessage('');
    if (pushOn) {
      await disablePush(user);
      setPushOn(false);
    } else {
      const result = await enablePush(user);
      if (result.ok) {
        setPushOn(true);
      } else if (result.reason === 'denied') {
        setPushMessage('Notifications were blocked. You can turn them back on in your browser/phone settings.');
      } else {
        setPushMessage('Notifications are not supported in this browser.');
      }
    }
    setPushBusy(false);
  };
  const today = new Date();
  const dayIndex = today.getFullYear() + today.getMonth() * 31 + today.getDate();
  const activeSet = quoteMode === 'inspiration' ? DAILY_INSPIRATION : DAILY;
  const verse = activeSet[dayIndex % activeSet.length];

  const handleModeChange = (mode) => {
    setQuoteMode(mode);
    try { window.localStorage.setItem('hopeverse_quote_mode', mode); } catch (e) {}
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const handleSubscribe = () => {
    window.location.href = billing === 'annual'
      ? 'https://buy.stripe.com/dRm00kdn4cVMdrNgRnds402'
      : 'https://buy.stripe.com/cNieVe82K3lcgDZdFbds401';
  };

  const handleRestore = () => {
    try { window.localStorage.setItem('hopeverse_subscribed', 'yes'); } catch (e) {}
    setSubscribed(true);
  };

  return (
    <div className="dash-page">
      <header className="dash-header">
        <div className="dash-logo">HopeVerse</div>
        <nav className="dash-nav">
          <a onClick={() => navigate('/bible')}>Bible</a>
          <a onClick={() => navigate('/send-scripture')}>Send Scripture</a>
          <a onClick={() => navigate('/prayer-requests')}>Prayers</a>
          <a onClick={() => navigate('/rosary')}>Rosary</a>
          <a onClick={() => navigate('/help')}>Get Help</a>
          <a onClick={handleLogout}>Logout</a>
        </nav>
      </header>

      <section className="dash-verse-section">
        <div className="dash-mode-switch">
          <span
            className={`dash-mode-label ${quoteMode === 'scripture' ? 'active' : ''}`}
            onClick={() => handleModeChange('scripture')}
          >
            Scripture
          </span>
          <span
            className="dash-mode-track"
            onClick={() => handleModeChange(quoteMode === 'scripture' ? 'inspiration' : 'scripture')}
          >
            <span className={`dash-mode-thumb ${quoteMode === 'inspiration' ? 'right' : ''}`} />
          </span>
          <span
            className={`dash-mode-label ${quoteMode === 'inspiration' ? 'active' : ''}`}
            onClick={() => handleModeChange('inspiration')}
          >
            Inspiration
          </span>
        </div>
        <p className="dash-verse">&ldquo;{verse.v}&rdquo;</p>
        <p className="dash-verse-ref">{verse.r}</p>
      </section>

      <section className="dash-reminders">
        {isIOS && !isStandalone ? (
          <p className="dash-reminders-note">
            To enable daily reminders on iPhone, first add HopeVerse to your Home Screen (Share &rarr; Add to Home Screen), then open it from there.
          </p>
        ) : isPushSupported() ? (
          <div className="dash-reminders-row">
            <span className="dash-reminders-label">Daily Verse Reminder</span>
            <span className={`dash-mode-track ${pushBusy ? 'busy' : ''}`} onClick={handleTogglePush}>
              <span className={`dash-mode-thumb ${pushOn ? 'right' : ''}`} />
            </span>
          </div>
        ) : (
          <p className="dash-reminders-note">Notifications aren't supported in this browser.</p>
        )}
        {pushMessage && <p className="dash-reminders-note">{pushMessage}</p>}
      </section>

      <section className="dash-links">
        <div className="dash-link-row" onClick={() => navigate('/bible')}>
          <span className="dash-link-title">Bible</span>
          <span className="dash-link-desc">Read and search the full Bible, and save your favorite verses.</span>
        </div>
        <div className="dash-link-row" onClick={() => navigate('/send-scripture')}>
          <span className="dash-link-title">Send Scripture</span>
          <span className="dash-link-desc">Send a personalized scripture with music and a photo to someone you love.</span>
        </div>
        <div className="dash-link-row" onClick={() => navigate('/prayer-requests')}>
          <span className="dash-link-title">Prayer Requests</span>
          <span className="dash-link-desc">Create prayer requests and share them with your community.</span>
        </div>
        <div className="dash-link-row" onClick={() => navigate('/rosary')}>
          <span className="dash-link-title">Rosary</span>
          <span className="dash-link-desc">A quiet, guided moment of reflection.</span>
        </div>
        <div className="dash-link-row" onClick={() => navigate('/help')}>
          <span className="dash-link-title">Get Help Now</span>
          <span className="dash-link-desc">Crisis and addiction hotlines — free, confidential, 24/7. One tap to call.</span>
        </div>
      </section>

      <section className="dash-subscribe">
        {subscribed ? (
          <div className="dash-subscribe-active">Active subscription — unlimited personalized scriptures. Thank you.</div>
        ) : (
          <div>
            <h2 className="dash-subscribe-heading">Go Unlimited</h2>
            <p className="dash-subscribe-copy">You get 3 free messages. Subscribe for unlimited personalized scriptures.</p>

            <div className="dash-billing-switch">
              <span
                className={`dash-mode-label ${billing === 'monthly' ? 'active' : ''}`}
                onClick={() => setBilling('monthly')}
              >
                Monthly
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
                Annual
              </span>
            </div>

            {billing === 'annual' ? (
              <div className="dash-price-block">
                <div className="dash-price-badge">Save 48%</div>
                <div className="dash-price-amount">$49.99<span>/year</span></div>
                <div className="dash-price-sub">that's just $4.17/month</div>
              </div>
            ) : (
              <div className="dash-price-block">
                <div className="dash-price-amount">$7.99<span>/month</span></div>
              </div>
            )}

            <p className="dash-subscribe-transparency">
              {billing === 'annual'
                ? 'Best value. Cancel anytime. No hidden fees.'
                : 'True $7.99 Month-to-Month Peace. Cancel anytime with one tap. No hidden annual traps.'}
            </p>
            <button className="dash-subscribe-button" onClick={handleSubscribe} data-track-conversion>
              {billing === 'annual' ? 'Subscribe — Best Value' : 'Subscribe for $7.99/month'}
            </button>
            <p className="dash-subscribe-note">
              Price shown reflects current pricing and may change in the future. Existing subscribers will always be notified in advance of any change.
            </p>
            <p className="dash-restore">
              Already subscribed on this device before? <a onClick={handleRestore}>Restore my subscription</a>
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
