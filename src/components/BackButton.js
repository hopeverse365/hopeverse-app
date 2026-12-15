import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './BackButton.css';
import { isNative } from '../native';
import { TABS } from './NativeTabBar';

// A clear way back on every inner page. In the iPhone app there's no browser back arrow,
// so this is the only obvious way out of a page besides the header links.
const HIDE_ON = ['/', '/dashboard'];

function BackButton({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  // iPhone app: tab pages use the bottom tab bar; other pages get a small Back button at the top.
  const isTab = TABS.some((tab) => tab.path === location.pathname);
  const hidden = HIDE_ON.includes(location.pathname) || (isNative && isTab && !!user);

  // Leave room at the bottom of the page so the button never covers the last buttons.
  useEffect(() => {
    if (hidden) return undefined;
    if (isNative) {
      // Room at the top for the small Back button.
      const prevTop = document.body.style.paddingTop;
      document.body.style.paddingTop = 'calc(52px + env(safe-area-inset-top, 0px))';
      return () => { document.body.style.paddingTop = prevTop; };
    }
    const prev = document.body.style.paddingBottom;
    document.body.style.paddingBottom = 'calc(64px + env(safe-area-inset-bottom, 0px))';
    return () => { document.body.style.paddingBottom = prev; };
  }, [hidden]);

  if (hidden) return null;

  const home = user ? '/dashboard' : '/';
  const goBack = () => {
    // If the page was opened directly (nothing to go back to), go Home instead.
    if (window.history.state && window.history.state.idx > 0) navigate(-1);
    else navigate(home);
  };

  if (isNative) {
    return (
      <button type="button" className="hv-back-top" onClick={goBack} aria-label="Go back">
        <span aria-hidden="true">‹</span> Back
      </button>
    );
  }

  return (
    <nav className="hv-backbar" aria-label="Page navigation">
      <button type="button" className="hv-back-btn" onClick={goBack} aria-label="Go back">
        <span aria-hidden="true">‹</span> Back
      </button>
      <button type="button" className="hv-home-btn" onClick={() => navigate(home)}>
        Home
      </button>
    </nav>
  );
}

export default BackButton;
