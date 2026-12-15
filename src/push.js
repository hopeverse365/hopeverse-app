import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';
import { isNative } from './native';
import { dailyPool, dayIndex } from './dailyContent';
import { displayRef } from './i18n';

export function isPushSupported() {
  if (isNative) return true;
  return typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window;
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}

export const MAX_REMINDER_TIMES = 10;
export const DEFAULT_REMINDER_TIMES = ['08:00'];

function userTimeZone() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; }
}

// Reminder times are stored as 24h "HH:MM" in the user's own time zone; the
// backend checks every 15 minutes which ones have arrived. Only the UI shows AM/PM.
// `lang` and `categories` choose the language and content mix of the notifications.
export async function savePushPrefs(user, prefs) {
  if (isNative) return saveNativePrefs(prefs);
  const data = { ...prefs, timeZone: userTimeZone() };
  if (data.times) data.times = data.times.slice(0, MAX_REMINDER_TIMES);
  await setDoc(doc(db, 'users', user.uid, 'push', 'subscription'), data, { merge: true });
}

export async function enablePush(user, { times = DEFAULT_REMINDER_TIMES, lang = 'en', categories = ['scripture'] } = {}) {
  if (isNative) return enableNative({ times, lang, categories });
  if (!isPushSupported() || !user) return { ok: false, reason: 'unsupported' };

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return { ok: false, reason: 'denied' };

  const registration = await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;

  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(process.env.REACT_APP_VAPID_PUBLIC_KEY),
  });

  const raw = subscription.toJSON();
  await setDoc(doc(db, 'users', user.uid, 'push', 'subscription'), {
    endpoint: raw.endpoint,
    keys: raw.keys,
    times: times.slice(0, MAX_REMINDER_TIMES),
    timeZone: userTimeZone(),
    lang,
    categories,
  });

  return { ok: true };
}

export async function disablePush(user) {
  if (isNative) return disableNative();
  if (!isPushSupported() || !user) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration('/sw.js');
    const subscription = registration && (await registration.pushManager.getSubscription());
    if (subscription) await subscription.unsubscribe();
  } catch (e) {}
  await deleteDoc(doc(db, 'users', user.uid, 'push', 'subscription'));
}

// Whether reminders are on, and at what times, for the dashboard to show.
export async function loadPushState(user) {
  if (isNative) {
    const prefs = readNativePrefs();
    if (prefs) scheduleNative(prefs).catch(() => {}); // keep the next weeks filled in
    return prefs ? { on: true, times: prefs.times } : { on: false };
  }
  const snap = await getDoc(doc(db, 'users', user.uid, 'push', 'subscription'));
  if (!snap.exists()) return { on: false };
  return { on: true, times: snap.data().times };
}

// ---- iPhone app: reminders are scheduled on the phone itself ----
// They arrive at the chosen times even with no internet, and need no server.
// iOS keeps at most 64 waiting notifications, so we fill in the coming days up
// to that limit and top them up every time the app is opened.

const NATIVE_KEY = 'hopeverse_native_reminders';
const MAX_PENDING = 60;
const TITLES = {
  en: { verse: 'Your verse for today', quote: 'Your words for today', later: 'A word for this moment' },
  es: { verse: 'Tu versículo de hoy', quote: 'Tus palabras para hoy', later: 'Una palabra para este momento' },
};

function readNativePrefs() {
  try { return JSON.parse(window.localStorage.getItem(NATIVE_KEY) || 'null'); } catch (e) { return null; }
}

function writeNativePrefs(prefs) {
  try {
    if (prefs) window.localStorage.setItem(NATIVE_KEY, JSON.stringify(prefs));
    else window.localStorage.removeItem(NATIVE_KEY);
  } catch (e) {}
}

function sourceOf(item, lang) {
  return item.kind === 'scripture' ? displayRef(item.book, item.chapter, item.verse, lang) : item.by;
}

async function scheduleNative(prefs) {
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  const pending = await LocalNotifications.getPending();
  if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });

  const lang = prefs.lang === 'es' ? 'es' : 'en';
  const pool = dailyPool(prefs.categories && prefs.categories.length ? prefs.categories : ['scripture']);
  const times = [...(prefs.times || DEFAULT_REMINDER_TIMES)].sort().slice(0, MAX_REMINDER_TIMES);
  const notifications = [];
  const now = new Date();
  for (let day = 0; notifications.length < MAX_PENDING && day < 60; day += 1) {
    times.forEach((hhmm, index) => {
      if (notifications.length >= MAX_PENDING) return;
      const [h, m] = hhmm.split(':').map(Number);
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, h, m, 0, 0);
      if (at <= now) return;
      const item = pool[(dayIndex(at) + index) % pool.length];
      notifications.push({
        id: day * 100 + index + 1,
        title: index > 0 ? TITLES[lang].later : (item.kind === 'scripture' ? TITLES[lang].verse : TITLES[lang].quote),
        body: sourceOf(item, lang) && sourceOf(item, lang) !== 'Unknown' ? `"${item.text[lang]}" — ${sourceOf(item, lang)}` : `"${item.text[lang]}"`,
        schedule: { at, allowWhileIdle: true },
        extra: { url: index === 0 ? '/dashboard' : '/feel' },
      });
    });
  }
  if (notifications.length) await LocalNotifications.schedule({ notifications });
}

async function saveNativePrefs(prefs) {
  const current = readNativePrefs();
  if (!current) return; // reminders are off; nothing to update
  const next = { ...current, ...prefs };
  if (next.times) next.times = next.times.slice(0, MAX_REMINDER_TIMES);
  writeNativePrefs(next);
  await scheduleNative(next);
}

async function enableNative({ times, lang, categories }) {
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  let perm = await LocalNotifications.checkPermissions();
  if (perm.display !== 'granted') perm = await LocalNotifications.requestPermissions();
  if (perm.display !== 'granted') return { ok: false, reason: 'denied' };
  const prefs = { times: times.slice(0, MAX_REMINDER_TIMES), lang, categories };
  writeNativePrefs(prefs);
  await scheduleNative(prefs);
  return { ok: true };
}

async function disableNative() {
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  writeNativePrefs(null);
  const pending = await LocalNotifications.getPending();
  if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
}

// Tapping a reminder opens the page it points to.
export async function listenForReminderTaps(navigate) {
  if (!isNative) return () => {};
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  const handle = await LocalNotifications.addListener('localNotificationActionPerformed', (action) => {
    const url = action.notification && action.notification.extra && action.notification.extra.url;
    if (url) navigate(url);
  });
  return () => handle.remove();
}
