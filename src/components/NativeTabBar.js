import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLang } from '../i18n';
import { tapFeedback } from '../native';
import './NativeTabBar.css';

// iPhone app only: the bottom tab bar, like any iPhone app. Replaces the website's top links.
export const TABS = [
  { path: '/dashboard', icon: '⌂', key: 'home', label: { en: 'Home', es: 'Inicio' } },
  { path: '/feel', icon: '♡', key: 'feel', label: { en: 'Feel', es: 'Sentir' } },
  { path: '/bible', icon: '\u{1F4D6}', key: 'bible', label: { en: 'Bible', es: 'Biblia' } },
  { path: '/prayer-requests', icon: '\u{1F64F}', key: 'prayers', label: { en: 'Prayers', es: 'Oración' } },
  { path: '/rosary', icon: '✝', key: 'rosary', label: { en: 'Rosary', es: 'Rosario' } },
];

function NativeTabBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang } = useLang();

  useEffect(() => {
    const prev = document.body.style.paddingBottom;
    document.body.style.paddingBottom = 'calc(64px + env(safe-area-inset-bottom, 0px))';
    return () => { document.body.style.paddingBottom = prev; };
  }, []);

  return (
    <nav className="hv-tabbar" aria-label="Main">
      {TABS.map((tab) => {
        const active = location.pathname === tab.path;
        return (
          <button
            key={tab.key}
            type="button"
            className={'hv-tab' + (active ? ' active' : '')}
            aria-current={active ? 'page' : undefined}
            onClick={() => { tapFeedback(); if (!active) navigate(tab.path); else window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          >
            <span className="hv-tab-icon" aria-hidden="true">{tab.icon}</span>
            <span className="hv-tab-label">{tab.label[lang] || tab.label.en}</span>
          </button>
        );
      })}
    </nav>
  );
}

export default NativeTabBar;
