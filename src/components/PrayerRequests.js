import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  collection, addDoc, query, orderBy, limit, onSnapshot,
  updateDoc, doc, arrayUnion, arrayRemove, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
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

function PrayerRequests({ user }) {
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
          <div className="logo">HopeVerse</div>
          <nav>
            <a href="#" onClick={() => navigate('/dashboard')}>Dashboard</a>
          </nav>
        </div>
      </header>
      <div className="container">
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
            <button type="submit" disabled={submitting}>{submitting ? 'Sharing...' : 'Share Prayer Request'}</button>
          </form>
        </div>

        <div className="pw-wall">
          <h3 className="pw-wall-heading">Community Prayer Wall</h3>
          {requests === null && <p className="pw-loading">Loading prayer requests...</p>}
          {requests && requests.length === 0 && <p className="pw-loading">No prayer requests yet — be the first to share.</p>}
          {requests && requests.map((req) => {
            const prayed = (req.prayedByUids || []).includes(user && user.uid);
            const count = (req.prayedByUids || []).length;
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
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
export default PrayerRequests;
