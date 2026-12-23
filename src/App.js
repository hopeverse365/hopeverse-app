import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import { trackPageview, trackReturningUser } from './analytics';
import LandingPage from './components/LandingPage';
import BackButton from './components/BackButton';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import SendScripture from './components/SendScripture';
import PrayerRequests from './components/PrayerRequests';
import Help from './components/Help';
import Success from './components/Success';
import WelcomeScreen from './components/WelcomeScreen';
import RosaryTracker from './components/RosaryTracker';
import Bible from './components/Bible';
import Feel from './components/Feel';
import Saved from './components/Saved';
import VerseCard from './components/VerseCard';
import { LangProvider } from './i18n';
import { syncSubscription, isSubscribed, SUBSCRIPTION_CHANGED } from './subscription';
import TrialGate from './components/TrialGate';
import NativeTabBar from './components/NativeTabBar';
import NativeWelcome from './components/NativeWelcome';
import { isNative, onAppResume } from './native';
import { listenForReminderTaps } from './push';
import './App.css';

function PageTracker() {
  const location = useLocation();
  useEffect(() => {
    trackPageview();
  }, [location.pathname]);
  useEffect(() => {
    trackReturningUser();
  }, []);
  return null;
}

// iPhone app only: open the right page when a reminder is tapped, and re-check
// the subscription when someone comes back from paying in the Safari sheet.
function NativeBridge({ user }) {
  const navigate = useNavigate();
  useEffect(() => {
    if (!isNative) return undefined;
    let stopTaps = () => {};
    listenForReminderTaps(navigate).then((stop) => { stopTaps = stop; });
    import('@capacitor/splash-screen').then(({ SplashScreen }) => SplashScreen.hide()).catch(() => {});
    import('@capacitor/status-bar').then(({ StatusBar, Style }) => StatusBar.setStyle({ style: Style.Dark })).catch(() => {});
    document.documentElement.classList.add('hv-native');
    // No pinch-zoom in the app (the website keeps it).
    const vp = document.querySelector('meta[name=viewport]');
    if (vp) vp.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
    return () => stopTaps();
  }, [navigate]);
  useEffect(() => {
    if (!isNative || !user) return undefined;
    let stop = () => {};
    onAppResume(() => syncSubscription(user)).then((s) => { stop = s; });
    return () => stop();
  }, [user]);
  return null;
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);
  const welcomeAudioRef = useRef(null);
  // iPhone app: the whole app needs a subscription or Apple's free trial. 'checking' until the
  // first check after sign-in finishes, so paying people never see the trial screen flash.
  const [access, setAccess] = useState(isNative ? 'checking' : 'open');

  useEffect(() => {
    if (!isNative) return undefined;
    const update = () => setAccess((a) => (a === 'checking' ? a : isSubscribed() ? 'open' : 'locked'));
    window.addEventListener(SUBSCRIPTION_CHANGED, update);
    return () => window.removeEventListener(SUBSCRIPTION_CHANGED, update);
  }, []);

  useEffect(() => {
    onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const lastSeen = localStorage.getItem('hopeverse_last_welcome');
        const today = new Date().toDateString();
        setShowWelcome(lastSeen !== today);
        const checked = syncSubscription(currentUser);
        if (isNative) {
          const done = () => setAccess(isSubscribed() ? 'open' : 'locked');
          // Don't keep someone waiting forever if the App Store or server is slow.
          Promise.race([checked, new Promise((r) => setTimeout(r, 8000))]).then(done, done);
        }
      } else if (isNative) {
        setAccess('checking');
      }
      setLoading(false);
    });
  }, []);

  if (loading || (user && access === 'checking')) {
    return <div className="loading">Loading HopeVerse...</div>;
  }

  return (
    <LangProvider>
      <Router>
        <PageTracker />
        <NativeBridge user={user} />
        <BackButton user={user} />
        {isNative && user && access === 'open' && !showWelcome && <NativeTabBar />}
        {/* One shared player: started from the welcome screen, controlled on the dashboard. */}
      <audio ref={welcomeAudioRef} loop preload={showWelcome ? 'auto' : 'metadata'} playsInline>
        <source src="/audio/welcome-piano.m4a" type="audio/mp4" />
        <source src="/audio/welcome-piano.mp3" type="audio/mpeg" />
      </audio>
        <Routes>
          <Route path="/help" element={<Help />} />
          <Route path="/success" element={<Success user={user} />} />
          <Route path="/card" element={<VerseCard />} />
          {user && access === 'locked' ? (
            <Route path="*" element={<TrialGate user={user} />} />
          ) : !user ? (
            <>
              <Route path="/" element={isNative ? <NativeWelcome /> : <LandingPage />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="*" element={<Navigate to="/" />} />
            </>
          ) : (
            <>
              <Route
                path="/dashboard"
                element={
                  showWelcome ? (
                    <WelcomeScreen onContinue={() => setShowWelcome(false)} audioRef={welcomeAudioRef} />
                  ) : (
                    <Dashboard user={user} audioRef={welcomeAudioRef} />
                  )
                }
              />
              <Route path="/send-scripture" element={<SendScripture user={user} />} />
              <Route path="/prayer-requests" element={<PrayerRequests user={user} />} />
              <Route path="/rosary" element={<RosaryTracker user={user} />} />
              <Route path="/bible" element={<Bible user={user} />} />
              <Route path="/feel" element={<Feel user={user} />} />
              <Route path="/saved" element={<Saved user={user} />} />
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </>
          )}
        </Routes>
      </Router>
    </LangProvider>
  );
}

export default App;
