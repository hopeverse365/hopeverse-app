// Helpers for the iPhone app (built with Capacitor). On the website every
// function here does nothing, so the web app behaves exactly as before.
import { Capacitor } from '@capacitor/core';

export const isNative = Capacitor.isNativePlatform();

// Payment pages open in an in-app Safari sheet instead of replacing the app.
export async function openExternal(url) {
  if (!isNative) {
    window.location.href = url;
    return;
  }
  const { Browser } = await import('@capacitor/browser');
  await Browser.open({ url, presentationStyle: 'popover' });
}

// A light tap feel, used on the rosary beads. No-op on the web.
export async function tapFeedback() {
  if (!isNative) return;
  try {
    const { Haptics, ImpactStyle } = await import('@capacitor/haptics');
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch (e) {}
}

// Runs `callback` whenever the app comes back to the front (for example after
// paying in the Safari sheet), and when the Safari sheet closes.
export async function onAppResume(callback) {
  if (!isNative) return () => {};
  const { App } = await import('@capacitor/app');
  const { Browser } = await import('@capacitor/browser');
  const a = await App.addListener('resume', callback);
  const b = await Browser.addListener('browserFinished', callback);
  return () => { a.remove(); b.remove(); };
}
