import { isNative, openExternal } from './native';
import { hasAppleEntitlement, buyApple, restoreApple } from './iap';

const API = 'https://backend-six-umber-a9178a93vs.vercel.app/api/subscription';
const PAYMENT_LINKS = {
  annual: 'https://buy.stripe.com/dRm00kdn4cVMdrNgRnds402',
  monthly: 'https://buy.stripe.com/cNieVe82K3lcgDZdFbds401',
};
const FLAG_KEY = 'hopeverse_subscribed';
const VERIFIED_KEY = 'hopeverse_verified_uid'; // the account the server last confirmed had paid
const APPLE_KEY = 'hopeverse_apple_active'; // this iPhone's access came from an Apple subscription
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
  // iPhone app: an Apple subscription (or its free trial) unlocks Premium on its own.
  let appleLapsed = false;
  if (isNative) {
    const apple = await hasAppleEntitlement();
    if (apple === true) {
      write(APPLE_KEY, 'yes');
      setSubscribed(true);
      return { active: true, verification: 'verified', source: 'apple' };
    }
    if (apple === false && read(APPLE_KEY)) {
      write(APPLE_KEY, null);
      appleLapsed = true;
    }
  }
  const result = await fetchStatus(user);
  if (!result.active && appleLapsed && !read(VERIFIED_KEY)) {
    // The Apple subscription ended and there's no paid website subscription either.
    setSubscribed(false);
    return result;
  }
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
  if (isNative) await restoreApple();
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

// The Subscribe / Start Free Trial buttons. On the iPhone this shows Apple's payment sheet
// and resolves 'active', 'cancelled' or 'error'; on the website it opens Stripe checkout.
export async function startSubscription(plan, user) {
  if (isNative) {
    const result = await buyApple(plan);
    if (result === 'active') {
      write(APPLE_KEY, 'yes');
      setSubscribed(true);
    }
    return result;
  }
  openExternal(paymentLink(plan, user));
  return 'redirect';
}
