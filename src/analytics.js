const TRACK_URL = 'https://backend-six-umber-a9178a93vs.vercel.app/api/track';

function send(type, props) {
  try {
    const payload = JSON.stringify({
      domain: window.location.hostname,
      path: window.location.pathname,
      type,
      ...(props ? { props } : {}),
    });
    fetch(TRACK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      credentials: 'omit',
      keepalive: true,
    }).catch(() => {}); // offline is fine; never surface an error for analytics
  } catch (e) {}
}

export function trackPageview() {
  send('pageview');
}

export function trackConversion() {
  send('conversion');
}

export function trackMessageCreated(source) {
  send('message_created', { source });
}

export function trackAccountCreated() {
  send('account_created');
}

// Fires once per browser session for someone who has visited before.
export function trackReturningUser() {
  try {
    const visitedBefore = window.localStorage.getItem('hopeverse_has_visited');
    window.localStorage.setItem('hopeverse_has_visited', 'yes');
    if (visitedBefore && !window.sessionStorage.getItem('hopeverse_returning_sent')) {
      window.sessionStorage.setItem('hopeverse_returning_sent', 'yes');
      send('returning_user');
    }
  } catch (e) {}
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-track-conversion]')) {
      trackConversion();
    }
  });
}
