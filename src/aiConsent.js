// Apple asks apps to say clearly, and get a yes, before personal details go to
// an outside AI service. We ask once; the answer is remembered on this device.
// If the person says no, the app falls back to its own verse library.
const KEY = 'hopeverse_ai_ok';

export function hasAiConsent() {
  try { return window.localStorage.getItem(KEY) === 'yes'; } catch (e) { return false; }
}

export function askAiConsent() {
  if (hasAiConsent()) return true;
  let ok = false;
  try {
    ok = window.confirm(
      'To write a personal message, HopeVerse sends the words you type (names, occasion and details) ' +
      'to our AI provider, Anthropic. They are used only to write your message and are not used for ads. ' +
      'Allow this? If you choose Cancel, we will use a verse from our library instead.'
    );
  } catch (e) { ok = false; }
  if (ok) { try { window.localStorage.setItem(KEY, 'yes'); } catch (e) {} }
  return ok;
}
