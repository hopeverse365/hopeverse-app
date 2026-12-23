import React from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div>
      <header>
        <div className="header-content">
          <div className="logo">HopeVerse<span className="hv-365">365</span></div>
          <nav>
            <a href="/help" onClick={(e) => { e.preventDefault(); navigate('/help'); }}>Get Help Now</a>
            <button className="lp-nav-signin" onClick={() => navigate('/auth?mode=signin')}>Sign In</button>
            <button onClick={() => navigate('/auth')}>Get Started</button>
          </nav>
        </div>
      </header>
      <div className="hero">
        <h1>Find Hope in Scripture, Every Day</h1>
        <p className="lp-hero-sub">
          Send personalized scripture to someone you love, receive daily encouragement,
          share prayer requests, and take a quiet moment with the Rosary.
        </p>
        <div className="lp-cta">
          <button className="lp-btn-primary" onClick={() => navigate('/auth')}>Get Started Free</button>
        </div>
        <p className="lp-signin-line">
          Already have an account?{' '}
          <a href="/auth?mode=signin" onClick={(e) => { e.preventDefault(); navigate('/auth?mode=signin'); }}>Sign in</a>
        </p>
        <p className="lp-cta-note">Free to use. Premium has a 7-day free trial.</p>
        <p className="lp-help-line">
          In crisis or need someone to talk to? <a href="/help" onClick={(e) => { e.preventDefault(); navigate('/help'); }}>Get help right now</a>
        </p>
      </div>
      <div className="container">
        <div className="lp-features">
          <div className="lp-feature">
            <div className="lp-feature-icon">📨</div>
            <h3>Send Scripture</h3>
            <p>Create personalized bible messages for anyone. Include music and photos.</p>
          </div>
          <div className="lp-feature">
            <div className="lp-feature-icon">📅</div>
            <h3>Daily Encouragement</h3>
            <p>A new scripture every day to lift you up.</p>
          </div>
          <div className="lp-feature">
            <div className="lp-feature-icon">🙏</div>
            <h3>Prayer Requests</h3>
            <p>Create prayer requests and share them with your community.</p>
          </div>
          <div className="lp-feature">
            <div className="lp-feature-icon">📿</div>
            <h3>Rosary</h3>
            <p>A quiet, guided moment of reflection.</p>
          </div>
        </div>
        <div className="lp-pricing">
          <h2>Simple, Honest Pricing</h2>
          <p className="lp-pricing-intro">Try it first. Upgrade only if you want more.</p>
          <div className="lp-pricing-grid">
            <div className="lp-plan">
              <div className="lp-plan-name">Free</div>
              <div className="lp-plan-price">$0<span> always</span></div>
              <p className="lp-plan-desc">The Bible, Rosary, Prayer Wall, candles and a daily verse. Free forever, no card needed.</p>
            </div>
            <div className="lp-plan">
              <div className="lp-plan-name">Premium</div>
              <div className="lp-plan-price">$9.99<span>/month</span></div>
              <div className="lp-plan-or">or</div>
              <div className="lp-plan-price">
                $69.99<span>/year</span>
                <span className="lp-plan-badge">Save 42%</span>
              </div>
              <p className="lp-plan-desc">Unlimited personalized scriptures to send and a verse for every feeling. 7 days free, then billed automatically. Cancel anytime.</p>
              <button className="lp-btn-secondary" style={{ marginTop: '12px' }} onClick={() => navigate('/auth?next=subscribe')}>
                Start 7-Day Free Trial
              </button>
            </div>
          </div>
          <p className="lp-pricing-note">Creating an account is free. Premium starts with 7 free days; cancel before they end and you pay nothing.</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <h2>Join thousands finding hope through scripture</h2>
          <p style={{ marginTop: '20px', color: '#666' }}>
            HopeVerse brings meaningful scripture exactly when you need it.
          </p>
          <button style={{ marginTop: '20px' }} onClick={() => navigate('/auth')}>Start Your Journey</button>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;
