const API = 'https://backend-six-umber-a9178a93vs.vercel.app/api/subscription';
const PAYMENT_LINKS = {
  annual: 'https://buy.stripe.com/dRm00kdn4cVMdrNgRnds402',
  monthly: 'https://buy.stripe.com/cNieVe82K3lcgDZdFbds401',
};
const TRIAL_DAYS = 7;
const FLAG_KEY = 'hopeverse_subscribed';
const VERIFIED_KEY = 'hopeverse_verified_uid'; // the account the server last confirmed had paid
const GRACE_KEY = 'hopeverse_legacy_grace_until';
const GRACE_MS = 30 * 24 * 60 * 60 * 1000;
export const SUBSCRIPTION_CHANGED = 'hopeverse-subscription-changed';

function read(key) {
  try { return window.localStorage.getItem(key); } catch (e) { return null; }
}
function write(key, value) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch (e) {}
}

// The features read this synchronously; it is a cache of the server's answer, refreshed on sign-in.
export function isSubscribed() {
  return read(FLAG_KEY) === 'yes';
}

function setSubscribed(value) {
  if (isSubscribed() === value) return;
  write(FLAG_KEY, value ? 'yes' : null);
  window.dispatchEvent(new Event(SUBSCRIPTION_CHANGED));
}

// Everything free-forever (Bible, Rosary, Prayer Wall) is only free for the first 7 days
// after signup; after that, it's subscribers only, same as Send Scripture and Feel always were.
export function isTrialActive(user) {
  const created = user && user.metadata && user.metadata.creationTime;
  if (!created) return false; // no signup date on record, don't give free access by accident
  const ageMs = Date.now() - new Date(created).getTime();
  return ageMs < TRIAL_DAYS * 24 * 60 * 60 * 1000;
}

export function hasFullAccess(user) {
  return isSubscribed() || isTrialActive(user);
}

// The uid tells the webhook which account paid, even if the card's email is different.
export function paymentLink(plan, user) {
  const params = new URLSearchParams();
  if (user) {
    params.set('client_reference_id', user.uid);
    if (user.email) params.set('prefilled_email', user.email);
  }
  const query = params.toString();
  return PAYMENT_LINKS[plan] + (query ? '?' + query : '');
}

async function fetchStatus(user) {
  try {
    const token = await user.getIdToken();
    const resp = await fetch(API, { headers: { Authorization: 'Bearer ' + token } });
    if (!resp.ok) return { active: false, verification: 'temporary' };
    return await resp.json();
  } catch (e) {
    return { active: false, verification: 'temporary' };
  }
}

// Asks the server and updates this browser. Access only goes away on a definite "not paid"
// from Stripe, never because the check itself failed.
export async function syncSubscription(user) {
  const result = await fetchStatus(user);
  if (result.active) {
    write(VERIFIED_KEY, user.uid);
    write(GRACE_KEY, null);
    setSubscribed(true);
  } else if (result.verification === 'verified' && isSubscribed()) {
    if (read(VERIFIED_KEY)) {
      // The server confirmed this browser's subscription before, so it has really ended
      // (or a different account signed in here).
      write(VERIFIED_KEY, null);
      setSubscribed(false);
    } else {
      // Unlocked before verification existed. They may have paid with a different email, so
      // they get time to sort it out instead of being locked out today.
      const graceUntil = parseInt(read(GRACE_KEY) || '0', 10);
      if (!graceUntil) write(GRACE_KEY, String(Date.now() + GRACE_MS));
      else if (Date.now() > graceUntil) {
        write(GRACE_KEY, null);
        setSubscribed(false);
      }
    }
  }
  return result;
}

// "Restore my subscription": the same check, plus the answer for the person who asked.
export async function restoreSubscription(user) {
  const result = await syncSubscription(user);
  if (result.active) return 'restored';
  if (result.verification === 'verified') return 'not_found';
  // Stripe isn't connected yet, so nobody can be checked: keep the old behavior for now
  // rather than turn away someone who really paid. syncSubscription re-checks them later.
  if (result.verification === 'not_configured') {
    setSubscribed(true);
    return 'restored';
  }
  return 'try_again';
}

// After checkout: the webhook can land a few seconds after Stripe sends them back here.
export async function confirmCheckout(user, attempts = 8, delayMs = 2500) {
  for (let i = 0; i < attempts; i++) {
    const result = await syncSubscription(user);
    if (result.active) return 'active';
    if (result.verification === 'not_configured') {
      setSubscribed(true);
      return 'active';
    }
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  return 'pending';
}
