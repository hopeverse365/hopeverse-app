import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Success() {
  const navigate = useNavigate();
  useEffect(() => {
    try { window.localStorage.setItem('hopeverse_subscribed', 'yes'); } catch (e) {}
  }, []);
  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '500px', margin: '80px auto', textAlign: 'center' }}>
        <h2>🎉 Subscription Active!</h2>
        <p style={{ marginTop: '20px', lineHeight: '1.6' }}>
          Thank you for subscribing to HopeVerse. You now have unlimited personalized scripture messages.
        </p>
        <button style={{ marginTop: '25px' }} onClick={() => navigate('/dashboard')}>Go to My Dashboard</button>
      </div>
    </div>
  );
}

export default Success;
