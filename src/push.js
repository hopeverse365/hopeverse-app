import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';

export function isPushSupported() {
  return typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window;
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}

export async function enablePush(user) {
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
  });

  return { ok: true };
}

export async function disablePush(user) {
  if (!isPushSupported() || !user) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration('/sw.js');
    const subscription = registration && (await registration.pushManager.getSubscription());
    if (subscription) await subscription.unsubscribe();
  } catch (e) {}
  await deleteDoc(doc(db, 'users', user.uid, 'push', 'subscription'));
}
