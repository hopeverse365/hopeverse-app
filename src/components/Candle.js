import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, query, orderBy, limit, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

// A candle burns for a day after it is lit.
export const CANDLE_HOURS = 24;

export function isBurning(ts) {
  if (!ts) return true; // just lit; the server timestamp has not come back yet
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  return Date.now() - date.getTime() < CANDLE_HOURS * 3600 * 1000;
}

// Pexels video 27376833 by Alyona Nagel (Pexels License: free commercial use, no
// attribution required), cropped and looped. A burned-out candle stays drawn, since
// the footage has no unlit frame.
export function Flame({ lit = true, small = false }) {
  if (!lit) {
    return (
      <span className={`candle out ${small ? 'small' : ''}`} aria-hidden="true">
        <span className="candle-wick" />
        <span className="candle-body"><span className="candle-drip" /></span>
      </span>
    );
  }
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <span className={`candle-photo ${small ? 'small' : ''}`} aria-hidden="true">
      <video src="/candle/candle-flame.mp4" poster="/candle/candle-flame.jpg" autoPlay={!reduceMotion} loop muted playsInline preload={reduceMotion ? 'none' : 'auto'} />
    </span>
  );
}

// Light a candle for an intention. Each lighting asks where it goes:
// "Keep Private" (only you see it; the default every time) or "Share on Prayer Wall".
// Private candles live in users/{uid}/candles; shared ones are prayer wall posts
// with kind: 'candle'.
function Candle({ user }) {
  const [intention, setIntention] = useState('');
  const [visibility, setVisibility] = useState('private');
  const [name, setName] = useState('');
  const [lighting, setLighting] = useState(false);
  const [justLit, setJustLit] = useState(null);
  const [error, setError] = useState('');
  const [mine, setMine] = useState([]);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'users', user.uid, 'candles'), orderBy('createdAt', 'desc'), limit(20));
    getDocs(q).then((snap) => {
      setMine(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((c) => isBurning(c.createdAt)));
    }).catch(() => {});
  }, [user]);

  const handleLight = async (e) => {
    e.preventDefault();
    const text = intention.trim();
    if (!user || !text || lighting) return;
    setLighting(true);
    setError('');
    try {
      if (visibility === 'public') {
        await addDoc(collection(db, 'prayerRequests'), {
          kind: 'candle',
          title: text,
          details: '',
          authorUid: user.uid,
          authorName: name.trim() || 'A member of the community',
          createdAt: serverTimestamp(),
          prayedByUids: [],
        });
      } else {
        const ref = await addDoc(collection(db, 'users', user.uid, 'candles'), { intention: text, createdAt: serverTimestamp() });
        setMine((prev) => [{ id: ref.id, intention: text, createdAt: null }, ...prev]);
      }
      setJustLit({ text, visibility });
      setIntention('');
      setVisibility('private');
    } catch (err) {
      setError('Your candle could not be lit just now. Please try again.');
    }
    setLighting(false);
  };

  return (
    <div className="card candle-card">
      <div className="candle-intro">
        <Flame />
        <div>
          <h2>Light a Candle</h2>
          <p>Hold someone or something in prayer. Your candle burns for {CANDLE_HOURS} hours.</p>
        </div>
      </div>

      {justLit && (
        <p className="candle-confirm">
          Your candle is lit for &ldquo;{justLit.text}&rdquo;
          {justLit.visibility === 'public' ? ' and shared on the Prayer Wall.' : '. Only you can see it.'}
        </p>
      )}

      <form onSubmit={handleLight}>
        <div className="form-group">
          <label htmlFor="candle-intention">Who or what is this candle for?</label>
          <input
            id="candle-intention"
            type="text"
            maxLength={120}
            placeholder="A name, a need, a hope..."
            value={intention}
            onChange={(e) => { setIntention(e.target.value); setJustLit(null); }}
            required
          />
        </div>

        <div className="candle-choice" role="radiogroup" aria-label="Who can see this candle">
          <button
            type="button"
            role="radio"
            aria-checked={visibility === 'private'}
            className={visibility === 'private' ? 'active' : ''}
            onClick={() => setVisibility('private')}
          >
            <strong>Keep Private</strong>
            <span>Only you will see it</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={visibility === 'public'}
            className={visibility === 'public' ? 'active' : ''}
            onClick={() => setVisibility('public')}
          >
            <strong>Share on Prayer Wall</strong>
            <span>The community can pray with you</span>
          </button>
        </div>

        {visibility === 'public' && (
          <div className="form-group">
            <label htmlFor="candle-name">Your Name (optional — leave blank to stay anonymous)</label>
            <input id="candle-name" type="text" maxLength={60} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        )}

        <button type="submit" className="candle-light-btn" disabled={lighting || !intention.trim()}>
          {lighting ? 'Lighting...' : 'Light Candle'}
        </button>
        {error && <p className="candle-error">{error}</p>}
      </form>

      {mine.length > 0 && (
        <div className="candle-mine">
          <h3>Your private candles</h3>
          {mine.map((c) => (
            <div key={c.id} className="candle-mine-row">
              <Flame small />
              <span>{c.intention}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Candle;
