import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteUser, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { collection, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { disablePush } from '../push';
import { isNative } from '../native';

// Lets someone permanently delete their HopeVerse account and personal data
// (Apple requires this in any app that lets people create an account).
// Prayer Wall posts stay up, since other people may have prayed over them.
async function deletePersonalData(user) {
  const quietly = (p) => p.catch(() => {});
  for (const name of ['highlights', 'candles']) {
    try {
      const snap = await getDocs(collection(db, 'users', user.uid, name));
      await Promise.all(snap.docs.map((d) => quietly(deleteDoc(d.ref))));
    } catch (e) {}
  }
  await Promise.all([
    quietly(deleteDoc(doc(db, 'users', user.uid, 'streaks', 'rosary'))),
    quietly(deleteDoc(doc(db, 'users', user.uid, 'push', 'subscription'))),
  ]);
}

function DeleteAccount({ user }) {
  const navigate = useNavigate();
  const [step, setStep] = useState('closed'); // closed | confirm | password | busy
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const run = async () => {
    setStep('busy');
    setMessage('');
    try {
      if (password) {
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
      }
      try { await disablePush(user); } catch (e) {}
      await deletePersonalData(user);
      await deleteUser(user);
      try { window.localStorage.clear(); } catch (e) {}
      navigate('/');
    } catch (err) {
      if (err && err.code === 'auth/requires-recent-login') {
        setStep('password');
        setMessage('For your safety, please enter your password to confirm.');
      } else if (err && (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential')) {
        setStep('password');
        setMessage('That password did not match. Please try again.');
      } else {
        setStep('confirm');
        setMessage('Something went wrong. Please try again, or email contact@authenticliving365.com.');
      }
    }
  };

  const box = { maxWidth: 520, margin: '40px auto 30px', padding: '0 20px', textAlign: 'center', fontSize: 14, opacity: 0.85 };
  const link = { textDecoration: 'underline', cursor: 'pointer' };
  const button = { margin: '12px 6px 0', padding: '10px 18px', borderRadius: 8, border: '1px solid #b44', background: '#b44', color: '#fff', cursor: 'pointer' };
  const plain = { ...button, background: 'transparent', color: 'inherit', border: '1px solid #777' };

  if (step === 'closed') {
    return (
      <div style={box}>
        <a style={link} onClick={() => setStep('confirm')}>Delete my account</a>
      </div>
    );
  }

  return (
    <div style={box}>
      <p><strong>Delete your HopeVerse account?</strong></p>
      <p style={{ marginTop: 8, lineHeight: 1.5 }}>
        This permanently removes your account, saved verses, candles and reminders. It cannot be undone.
        {isNative
          ? 'If you have a subscription, cancel it first in Settings > Apple Account > Subscriptions, or Apple will keep billing you.'
          : 'If you have a paid subscription, cancel it first using the link in your Stripe receipt email, or email contact@authenticliving365.com and we will cancel it for you.'}
      </p>
      {step === 'password' && (
        <input
          type="password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ marginTop: 12, padding: 10, borderRadius: 8, width: '100%', maxWidth: 280 }}
        />
      )}
      {message && <p style={{ marginTop: 10 }}>{message}</p>}
      <div>
        <button style={plain} onClick={() => { setStep('closed'); setMessage(''); setPassword(''); }} disabled={step === 'busy'}>Keep my account</button>
        <button style={button} onClick={run} disabled={step === 'busy' || (step === 'password' && !password)}>
          {step === 'busy' ? 'Deleting...' : 'Delete forever'}
        </button>
      </div>
    </div>
  );
}

export default DeleteAccount;
