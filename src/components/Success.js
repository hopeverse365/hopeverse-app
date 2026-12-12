import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { confirmCheckout } from '../subscription';

function Success({ user }) {
  const navigate = useNavigate();
  const [state, setState] = useState(user ? 'checking' : 'signed_out');
  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    confirmCheckout(user).then((result) => { if (!cancelled) setState(result); });
    return () => { cancelled = true; };
  }, [user]);
  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '500px', margin: '80px auto', textAlign: 'center' }}>
        {state === 'active' && (
          <>
            <h2>🎉 Subscription Active!</h2>
            <p style={{ marginTop: '20px', lineHeight: '1.6' }}>
              Thank you for subscribing to HopeVerse. You now have unlimited personalized scripture messages.
            </p>
          </>
        )}
        {state === 'checking' && (
          <>
            <h2>Confirming your subscription…</h2>
            <p style={{ marginTop: '20px', lineHeight: '1.6' }}>This usually takes a few seconds.</p>
          </>
        )}
        {state === 'pending' && (
          <>
            <h2>Still confirming</h2>
            <p style={{ marginTop: '20px', lineHeight: '1.6' }}>
              We haven't received confirmation from Stripe yet. If you just paid, it should appear shortly. Open your dashboard and tap "Restore my subscription" in a minute.
            </p>
          </>
        )}
        {state === 'signed_out' && (
          <>
            <h2>Thank you!</h2>
            <p style={{ marginTop: '20px', lineHeight: '1.6' }}>
              Sign in with the email you used at checkout and your subscription will be applied to your account.
            </p>
          </>
        )}
        <button style={{ marginTop: '25px' }} onClick={() => navigate(user ? '/dashboard' : '/auth')}>
          {user ? 'Go to My Dashboard' : 'Sign In'}
        </button>
      </div>
    </div>
  );
}

export default Success;
