import React, { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { startSubscription, restoreSubscription } from '../subscription';
import { appleTrialEligible } from '../iap';
import SubscriptionTerms from './SubscriptionTerms';
import DeleteAccount from './DeleteAccount';
import './TrialGate.css';

// iPhone app: the whole app needs an active subscription (or Apple's 7-day free trial).
// Shown right after sign-up/sign-in to anyone who has neither.
const PLANS = {
  annual: { label: 'Yearly', price: '$69.99 a year', sub: 'just $5.83 a month', badge: 'SAVE 42%' },
  monthly: { label: 'Monthly', price: '$9.99 a month', sub: 'cancel anytime' },
};

function TrialGate({ user }) {
  const [plan, setPlan] = useState('annual');
  const [eligible, setEligible] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    appleTrialEligible().then((e) => { if (e === false) setEligible(false); });
  }, []);

  const start = async () => {
    setBusy(true);
    setMessage('');
    const result = await startSubscription(plan, user);
    setBusy(false);
    if (result === 'error') setMessage('That didn’t go through. Please try again.');
  };

  const restore = async () => {
    setMessage('Checking your subscription…');
    const result = await restoreSubscription(user);
    if (result !== 'restored') setMessage(result === 'not_found' ? 'No subscription found for this Apple Account.' : 'We couldn’t check right now. Please try again in a minute.');
  };

  const chosen = PLANS[plan];
  return (
    <div className="gate-page">
      <div className="gate-card">
        <div className="gate-logo">HopeVerse<span className="hv-365">365</span></div>
        <h1 className="gate-title">{eligible ? 'Try HopeVerse 365 free for 7 days' : 'Continue with HopeVerse'}</h1>
        <ul className="gate-list">
          <li>Daily verse and encouragement</li>
          <li>The full Bible, Rosary and Prayer Wall</li>
          <li>A verse for every feeling</li>
          <li>Personal scriptures to send to people you love</li>
        </ul>
        <div className="gate-plans">
          {Object.entries(PLANS).map(([key, p]) => (
            <button key={key} type="button" className={'gate-plan' + (plan === key ? ' selected' : '')} onClick={() => setPlan(key)}>
              {p.badge && <span className="gate-plan-badge">{p.badge}</span>}
              <span className="gate-plan-label">{p.label}</span>
              <span className="gate-plan-price">{p.price}</span>
              <span className="gate-plan-sub">{p.sub}</span>
            </button>
          ))}
        </div>
        <button type="button" className="gate-start" onClick={start} disabled={busy} data-track-conversion>
          {busy ? 'Opening…' : eligible ? 'Start 7-Day Free Trial' : 'Subscribe'}
        </button>
        <p className="gate-note">
          {eligible
            ? `$0 today. After 7 days, ${chosen.price}. Cancel anytime before then in Settings and you pay nothing.`
            : `${chosen.price}. Cancel anytime in Settings.`}
        </p>
        {message && <p className="gate-note">{message}</p>}
        <p className="gate-note"><button type="button" className="gate-link" onClick={restore}>Restore purchases</button>
          {' · '}<button type="button" className="gate-link" onClick={() => signOut(auth)}>Sign out</button></p>
        <SubscriptionTerms />
        <DeleteAccount user={user} />
      </div>
    </div>
  );
}

export default TrialGate;
