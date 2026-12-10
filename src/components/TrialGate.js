import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { hasFullAccess, paymentLink } from '../subscription';
import { openExternal } from '../native';

// Wraps a route that used to be free forever (Bible, Rosary, Prayer Wall) so it's only free
// for the first 7 days after signup, then requires a subscription — same spirit as the cap
// Send Scripture and Feel already had, just time-based instead of count-based since these
// features have no per-use cost to gate against.
function TrialGate({ user, children }) {
  const navigate = useNavigate();
  const [billing, setBilling] = useState('annual');

  if (hasFullAccess(user)) return children;

  return (
    <div className="container" style={{ paddingTop: '60px' }}>
      <div className="card" style={{ textAlign: 'center' }}>
        <h2 style={{ color: '#f2ede4' }}>Your free trial has ended</h2>
        <p style={{ marginTop: '15px', lineHeight: '1.6' }}>
          Subscribe to keep using HopeVerse &mdash; the Bible, Rosary, and Prayer Wall included.
        </p>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '14px', marginTop: '20px' }}>
          <span
            onClick={() => setBilling('monthly')}
            style={{ fontSize: '0.72rem', letterSpacing: '1.5px', textTransform: 'uppercase', cursor: 'pointer', color: billing === 'monthly' ? '#f2ede4' : '#55503f' }}
          >
            Monthly
          </span>
          <span
            onClick={() => setBilling(billing === 'monthly' ? 'annual' : 'monthly')}
            style={{ width: '38px', height: '20px', border: '1px solid #3a3a3a', borderRadius: '20px', position: 'relative', cursor: 'pointer', display: 'inline-block' }}
          >
            <span style={{ position: 'absolute', top: '2px', left: billing === 'annual' ? '20px' : '2px', width: '14px', height: '14px', borderRadius: '50%', background: '#f2ede4', transition: 'left 0.3s ease' }} />
          </span>
          <span
            onClick={() => setBilling('annual')}
            style={{ fontSize: '0.72rem', letterSpacing: '1.5px', textTransform: 'uppercase', cursor: 'pointer', color: billing === 'annual' ? '#f2ede4' : '#55503f' }}
          >
            Annual
          </span>
        </div>
        <div style={{ marginTop: '10px', fontSize: '1.3rem', color: '#f2ede4' }}>
          {billing === 'annual' ? <>$49.99<span style={{ fontSize: '0.8rem' }}>/year</span></> : <>$7.99<span style={{ fontSize: '0.8rem' }}>/month</span></>}
        </div>
        <button
          style={{ marginTop: '20px' }}
          onClick={() => { openExternal(paymentLink(billing, user)); }}
          data-track-conversion
        >
          Subscribe
        </button>
        <p style={{ marginTop: '20px' }}>
          <a href="#" onClick={(e) => { e.preventDefault(); navigate('/dashboard'); }}>Back to Dashboard</a>
        </p>
      </div>
    </div>
  );
}

export default TrialGate;
