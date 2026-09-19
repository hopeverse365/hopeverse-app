import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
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
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="loading">Loading HopeVerse...</div>;
  }

  return (
    <Router>
      <PageTracker />
      <audio ref={welcomeAudioRef} src="/audio/welcome-piano.mp3" loop preload="auto" playsInline />
      <Routes>
        <Route path="/help" element={<Help />} />
        <Route path="/success" element={<Success />} />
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
                  <Dashboard user={user} />
                )
              }
            />
            <Route path="/send-scripture" element={<SendScripture user={user} />} />
            <Route path="/prayer-requests" element={<PrayerRequests user={user} />} />
            <Route path="/rosary" element={<RosaryTracker user={user} />} />
            <Route path="/bible" element={<Bible user={user} />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </>
        )}
      </Routes>
    </Router>
  );
}

export default App;
