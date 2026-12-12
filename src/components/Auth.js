import React, { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getAuth } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { trackAccountCreated } from '../analytics';
import './Auth.css';
function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  // /auth?mode=signin opens straight on Sign In (the landing page's "Sign In" buttons use it).
  const [isSignUp, setIsSignUp] = useState(
    () => new URLSearchParams(window.location.search).get('mode') !== 'signin'
  );
  const [error, setError] = useState('');
  const auth = getAuth();
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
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
      setError(err.message);
    }
  };
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-heading">{isSignUp ? 'Create Account' : 'Sign In'}</h2>
        {error && <div className="auth-error">{error}</div>}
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
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoCapitalize="none" autoCorrect="off" spellCheck="false" required />
          </div>
          <button type="submit" className="auth-submit">{isSignUp ? 'Create Account' : 'Sign In'}</button>
        </form>
        <div className="auth-toggle">
          {isSignUp ? (
            <span>Already have an account? <a onClick={() => { setError(''); setIsSignUp(false); }}>Sign in</a></span>
          ) : (
            <span>Need an account? <a onClick={() => { setError(''); setIsSignUp(true); }}>Create one</a></span>
          )}
        </div>
      </div>
    </div>
  );
}
export default Auth;
