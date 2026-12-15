// Headers for the AI requests (Send Scripture, How I Feel). The server counts each
// signed-in account's daily use, so it needs the person's sign-in token.
import { auth } from './firebase';

export async function aiHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  try {
    const u = auth.currentUser;
    if (u) headers.Authorization = 'Bearer ' + (await u.getIdToken());
  } catch (e) {}
  return headers;
}
