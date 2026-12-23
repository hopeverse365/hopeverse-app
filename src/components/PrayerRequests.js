import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  collection, addDoc, query, orderBy, limit, onSnapshot,
  updateDoc, doc, arrayUnion, arrayRemove, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import Candle, { Flame, isBurning } from './Candle';
import './PrayerRequests.css';

function timeAgo(ts) {
  if (!ts) return '';
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  const secs = Math.floor((Date.now() - date.getTime()) / 1000);
  if (secs < 60) return 'just now';
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
  return `${Math.floor(secs / 86400)}d ago`;
}

// Apple requires community posts to have a way to report and block, and a
// basic filter. Hidden posts and blocked people are remembered on this device.
const HIDDEN_KEY = 'hopeverse_hidden_posts';
const BLOCKED_KEY = 'hopeverse_blocked_authors';
const BAD_WORDS = ['fuck', 'shit', 'bitch', 'cunt', 'nigger', 'faggot', 'whore', 'slut', 'porn', 'dick', 'pussy', 'asshole', 'bastard', 'retard'];
function readSet(key) {
  try { return new Set(JSON.parse(window.localStorage.getItem(key) || '[]')); } catch (e) { return new Set(); }
}
function writeSet(key, set) {
  try { window.localStorage.setItem(key, JSON.stringify([...set])); } catch (e) {}
}
function hasBadWords(text) {
  const lower = text.toLowerCase();
  return BAD_WORDS.some((w) => new RegExp(`\\b${w}`).test(lower));
}

function PrayerRequests({ user }) {
  const [hidden, setHidden] = useState(() => readSet(HIDDEN_KEY));
  const [blocked, setBlocked] = useState(() => readSet(BLOCKED_KEY));
  const [formError, setFormError] = useState('');

  const reportPost = (req) => {
    const next = new Set(hidden); next.add(req.id); setHidden(next); writeSet(HIDDEN_KEY, next);
    const subject = encodeURIComponent('Report a Prayer Wall post');
    const body = encodeURIComponent(`Post ID: ${req.id}\nTitle: ${req.title}\n\nWhat is wrong with this post?\n`);
    window.location.href = `mailto:contact@authenticliving365.com?subject=${subject}&body=${body}`;
  };
  const blockAuthor = (req) => {
    if (!req.authorUid) return;
    const next = new Set(blocked); next.add(req.authorUid); setBlocked(next); writeSet(BLOCKED_KEY, next);
  };

  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [requests, setRequests] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'prayerRequests'), orderBy('createdAt', 'desc'), limit(50));
    const unsub = onSnapshot(q, (snap) => {
      setRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    }, () => setRequests([]));
    return unsub;
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!user) return;
    setFormError('');
    if (hasBadWords(`${title} ${details} ${authorName}`)) {
      setFormError('Please keep posts kind and free of offensive language.');
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'prayerRequests'), {
        title: title.trim(),
        details: details.trim(),
        authorUid: user.uid,
        authorName: authorName.trim() || 'A member of the community',
        createdAt: serverTimestamp(),
        prayedByUids: [],
      });
      setTitle('');
      setDetails('');
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
    }
    setSubmitting(false);
  };

  const togglePray = async (req) => {
    if (!user) return;
    const ref = doc(db, 'prayerRequests', req.id);
    const alreadyPrayed = (req.prayedByUids || []).includes(user.uid);
    try {
      await updateDoc(ref, {
        prayedByUids: alreadyPrayed ? arrayRemove(user.uid) : arrayUnion(user.uid),
      });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
    }
  };

  return (
    <div>
      <header>
        <div className="header-content">
          <div className="logo">HopeVerse<span className="hv-365">365</span></div>
          <nav>
            <a href="#" onClick={() => navigate('/dashboard')}>Dashboard</a>
          </nav>
        </div>
      </header>
      <div className="container">
        <Candle user={user} />

        <div className="card">
          <h2>Prayer Requests</h2>
          <p>Share what's on your heart, and stand in prayer with others in the community.</p>
          <form onSubmit={handleCreate} style={{ marginTop: '20px' }}>
            <div className="form-group">
              <label>Prayer Title</label>
              <input type="text" placeholder="What are you praying for?" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Prayer Details</label>
              <textarea placeholder="Share more details..." value={details} onChange={(e) => setDetails(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Your Name (optional — leave blank to stay anonymous)</label>
              <input type="text" placeholder="Your name" value={authorName} onChange={(e) => setAuthorName(e.target.value)} />
            </div>
            {formError && <p style={{ color: '#e88' }}>{formError}</p>}
            <p style={{ fontSize: 12, opacity: 0.6, margin: '6px 0 10px' }}>Posts are public to HopeVerse members. Please be kind: offensive posts are removed and their authors blocked.</p>
            <button type="submit" disabled={submitting}>{submitting ? 'Sharing...' : 'Share Prayer Request'}</button>
          </form>
        </div>

        <div className="pw-wall">
          <h3 className="pw-wall-heading">Community Prayer Wall</h3>
          {requests === null && <p className="pw-loading">Loading prayer requests...</p>}
          {requests && requests.length === 0 && <p className="pw-loading">No prayer requests yet — be the first to share.</p>}
          {requests && requests.filter((req) => !hidden.has(req.id) && !(req.authorUid && blocked.has(req.authorUid))).map((req) => {
            const prayed = (req.prayedByUids || []).includes(user && user.uid);
            const count = (req.prayedByUids || []).length;
            if (req.kind === 'candle') {
              return (
                <div key={req.id} className="pw-card pw-candle">
                  <Flame small lit={isBurning(req.createdAt)} />
                  <div className="pw-candle-body">
                    <span className="pw-card-meta">{req.authorName} lit a candle &middot; {timeAgo(req.createdAt)}</span>
                    <span className="pw-card-title">{req.title}</span>
                    <button className={`pw-pray-btn ${prayed ? 'active' : ''}`} onClick={() => togglePray(req)}>
                      🙏 {prayed ? 'Praying' : 'Pray with them'} {count > 0 ? `(${count})` : ''}
                    </button>
                    {req.authorUid !== (user && user.uid) && (
                      <span style={{ marginLeft: 12, fontSize: 12, opacity: 0.6, cursor: 'pointer', textDecoration: 'underline' }} onClick={() => reportPost(req)}>Report</span>
                    )}
                  </div>
                </div>
              );
            }
            return (
              <div key={req.id} className="pw-card">
                <div className="pw-card-header">
                  <span className="pw-card-title">{req.title}</span>
                  <span className="pw-card-meta">{req.authorName} &middot; {timeAgo(req.createdAt)}</span>
                </div>
                <p className="pw-card-details">{req.details}</p>
                <button className={`pw-pray-btn ${prayed ? 'active' : ''}`} onClick={() => togglePray(req)}>
                  🙏 {prayed ? 'Praying' : 'Pray for this'} {count > 0 ? `(${count})` : ''}
                </button>
                {req.authorUid !== (user && user.uid) && (
                  <div style={{ marginTop: 8, fontSize: 12, opacity: 0.6 }}>
                    <span style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => reportPost(req)}>Report</span>
                    {req.authorUid && (
                      <span style={{ cursor: 'pointer', textDecoration: 'underline', marginLeft: 14 }} onClick={() => blockAuthor(req)}>Block this person</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
export default PrayerRequests;
