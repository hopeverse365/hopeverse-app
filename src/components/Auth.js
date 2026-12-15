import React, { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { getAuth } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { trackAccountCreated } from '../analytics';
import './Auth.css';

// Plain-English messages instead of raw Firebase codes.
function friendlyError(err) {
  const code = (err && err.code) || '';
  if (['auth/invalid-login-credentials', 'auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found'].includes(code)) {
    return 'That email or password is not right. Please try again, or tap "Forgot password?" below.';
  }
  if (code === 'auth/invalid-email') return 'Please enter a valid email address.';
  if (code === 'auth/email-already-in-use') return 'An account with this email already exists. Tap "Sign in" below.';
  if (code === 'auth/weak-password') return 'Please choose a password with at least 6 characters.';
  if (code === 'auth/too-many-requests') return 'Too many tries. Please wait a few minutes and try again.';
  if (code === 'auth/network-request-failed') return 'No internet connection. Please check your connection and try again.';
  if (code === 'auth/missing-email') return 'Please enter your email address first.';
  return 'Something went wrong. Please try again.';
}

function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  // /auth?mode=signin opens straight on Sign In (the landing page's "Sign In" buttons use it).
  const [isSignUp, setIsSignUp] = useState(
    () => new URLSearchParams(window.location.search).get('mode') !== 'signin'
  );
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const auth = getAuth();
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
        trackAccountCreated();
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      // Preserve "subscribe now" intent from the landing page (?next=subscribe) through signup,
      // so the Dashboard can send them straight to checkout instead of just showing the app.
      const params = new URLSearchParams(window.location.search);
      navigate(params.get('next') === 'subscribe' ? '/dashboard?subscribe=1' : '/dashboard');
    } catch (err) {
      setError(friendlyError(err));
    }
  };
  const handleForgot = async () => {
    setError('');
    setNotice('');
    if (!email) { setError('Type your email above, then tap "Forgot password?" again.'); return; }
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err) {
      if (err && err.code === 'auth/invalid-email') { setError(friendlyError(err)); return; }
    }
    // Same message either way, so the app never reveals which emails have accounts.
    setNotice('If an account exists for that email, we sent a link to reset your password. Check your inbox.');
  };
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-heading">{isSignUp ? 'Create Account' : 'Sign In'}</h2>
        {error && <div className="auth-error" role="alert">{error}</div>}
        {notice && <div className="auth-notice" role="status">{notice}</div>}
        <form onSubmit={handleSubmit}>
          {isSignUp && (
            <div className="auth-field">
              <label>Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
          )}
          <div className="auth-field">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck="false" required />
          </div>
          <div className="auth-field">
            <label>Password</label>
            <div className="auth-password-wrap">
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck="false" required />
              <button type="button" className="auth-show-password" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          <button type="submit" className="auth-submit">{isSignUp ? 'Create Account' : 'Sign In'}</button>
        </form>
        {!isSignUp && (
          <div className="auth-toggle auth-forgot"><a onClick={handleForgot}>Forgot password?</a></div>
        )}
        <div className="auth-toggle">
          {isSignUp ? (
            <span>Already have an account? <a onClick={() => { setError(''); setNotice(''); setIsSignUp(false); }}>Sign in</a></span>
          ) : (
            <span>Need an account? <a onClick={() => { setError(''); setNotice(''); setIsSignUp(true); }}>Create one</a></span>
          )}
        </div>
      </div>
    </div>
  );
}
export default Auth;
