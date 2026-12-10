import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import { trackPageview, trackReturningUser } from './analytics';
import LandingPage from './components/LandingPage';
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
import TrialGate from './components/TrialGate';
import { LangProvider } from './i18n';
import { syncSubscription } from './subscription';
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

  useEffect(() => {
    onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const lastSeen = localStorage.getItem('hopeverse_last_welcome');
        const today = new Date().toDateString();
        setShowWelcome(lastSeen !== today);
        syncSubscription(currentUser);
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="loading">Loading HopeVerse...</div>;
  }

  return (
    <LangProvider>
      <Router>
        <PageTracker />
        <NativeBridge user={user} />
        {/* One shared player: started from the welcome screen, controlled on the dashboard. */}
      <audio ref={welcomeAudioRef} loop preload={showWelcome ? 'auto' : 'metadata'} playsInline>
        <source src="/audio/welcome-piano.m4a" type="audio/mp4" />
        <source src="/audio/welcome-piano.mp3" type="audio/mpeg" />
      </audio>
        <Routes>
          <Route path="/help" element={<Help />} />
          <Route path="/success" element={<Success user={user} />} />
          <Route path="/card" element={<VerseCard />} />
          {!user ? (
            <>
              <Route path="/" element={<LandingPage />} />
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
              <Route path="/prayer-requests" element={<TrialGate user={user}><PrayerRequests user={user} /></TrialGate>} />
              <Route path="/rosary" element={<TrialGate user={user}><RosaryTracker user={user} /></TrialGate>} />
              <Route path="/bible" element={<TrialGate user={user}><Bible user={user} /></TrialGate>} />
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
