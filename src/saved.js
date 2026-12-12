import { collection, getDocs, doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

// Saved verses live in users/{uid}/highlights, the same place the Bible reader
// stores highlights, so saving a verse anywhere shows it highlighted there too.

export function safeId(book, chapter, verse) {
  return `${book.replace(/\s+/g, '_')}_${chapter}_${verse}`;
}

export async function loadSaved(user) {
  const snap = await getDocs(collection(db, 'users', user.uid, 'highlights'));
  const items = [];
  snap.forEach((d) => items.push({ id: d.id, ...d.data() }));
  const time = (x) => (x.createdAt && x.createdAt.toMillis ? x.createdAt.toMillis() : 0);
  return items.sort((a, b) => time(b) - time(a));
}

export function saveVerse(user, { book, chapter, verse, text, mood, lang }) {
  const data = { book, chapter: Number(chapter), verse: String(verse), text, createdAt: serverTimestamp() };
  if (mood) data.mood = mood;
  if (lang) data.lang = lang;
  return setDoc(doc(db, 'users', user.uid, 'highlights', safeId(book, chapter, verse)), data);
}

export function unsaveVerse(user, id) {
  return deleteDoc(doc(db, 'users', user.uid, 'highlights', id));
}
