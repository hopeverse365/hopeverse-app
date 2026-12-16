import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { PRAYERS, MYSTERIES, todaysMystery } from './rosaryContent';
import RosaryBeads from './RosaryBeads';
import './FullRosary.css';
import { tapFeedback } from '../native';

function dateStr(d) {
  return d.toISOString().slice(0, 10);
}

function buildSequence(mysteryKey, who) {
  const mystery = MYSTERIES[mysteryKey];
  const intention = who && who.trim() ? who.trim() : null;
  const steps = [];

  steps.push({ kind: 'intro', beadIndex: -1, mysteryKey, intention });
  steps.push({ kind: 'prayer', beadIndex: -1, prayers: ['signOfCross', 'apostlesCreed'] });

  let beadIndex = 0;
  steps.push({ kind: 'prayer', beadIndex: beadIndex++, prayers: ['ourFather'] });
  for (let i = 0; i < 3; i++) steps.push({ kind: 'prayer', beadIndex: beadIndex++, prayers: ['hailMary'] });
  steps.push({ kind: 'prayer', beadIndex: beadIndex - 1, prayers: ['gloryBe'] });

  mystery.decades.forEach((decade) => {
    steps.push({ kind: 'meditation', beadIndex, decade });
    steps.push({ kind: 'prayer', beadIndex: beadIndex++, prayers: ['ourFather'], decadeTitle: decade.title });
    for (let i = 0; i < 10; i++) steps.push({ kind: 'prayer', beadIndex: beadIndex++, prayers: ['hailMary'], decadeTitle: decade.title });
    steps.push({ kind: 'prayer', beadIndex: beadIndex - 1, prayers: ['gloryBe', 'fatima'] });
  });

  steps.push({ kind: 'prayer', beadIndex: beadIndex - 1, prayers: ['hailHolyQueen'] });
  steps.push({ kind: 'done', beadIndex: beadIndex - 1, intention });
  return steps;
}

async function recordCompletion(uid) {
  const ref = doc(db, 'users', uid, 'streaks', 'rosary');
  const today = dateStr(new Date());
  const yesterday = dateStr(new Date(Date.now() - 86400000));
  const snap = await getDoc(ref);
  const data = snap.exists() ? snap.data() : { lastCompletedDate: null, currentStreak: 0, longestStreak: 0 };

  if (data.lastCompletedDate === today) {
    return { currentStreak: data.currentStreak, longestStreak: data.longestStreak, alreadyCountedToday: true };
  }

  const currentStreak = data.lastCompletedDate === yesterday ? data.currentStreak + 1 : 1;
  const longestStreak = Math.max(data.longestStreak || 0, currentStreak);

  await setDoc(ref, { lastCompletedDate: today, currentStreak, longestStreak });
  return { currentStreak, longestStreak, alreadyCountedToday: false };
}

function FullRosary({ user, onExit }) {
  const navigate = useNavigate();
  const [screen, setScreen] = useState('select'); // select | pray
  const [mysteryKey, setMysteryKey] = useState(todaysMystery());
  const [who, setWho] = useState('');
  const [stepIndex, setStepIndex] = useState(0);
  const [streakResult, setStreakResult] = useState(null);

  const steps = useMemo(() => (screen === 'pray' ? buildSequence(mysteryKey, who) : []), [screen, mysteryKey, who]);
  const step = steps[stepIndex];
  const isDone = step && step.kind === 'done';

  useEffect(() => {
    if (isDone && user) {
      recordCompletion(user.uid).then(setStreakResult).catch(() => {});
    }
  }, [isDone, user]);

  const begin = () => {
    setStepIndex(0);
    setScreen('pray');
  };

  const advance = useCallback(() => {
    tapFeedback();
    setStepIndex((i) => Math.min(i + 1, steps.length - 1));
  }, [steps.length]);

  const goBack = useCallback(() => {
    setStepIndex((i) => Math.max(i - 1, 0));
  }, []);

  if (screen === 'select') {
    return (
      <div className="rosary-select">
        <h2 className="rosary-select-heading">Choose Today's Mystery</h2>
        <p className="rosary-select-sub">Today's traditional Mystery is highlighted, but you may pray any of the four.</p>
        <div className="rosary-mystery-grid">
          {Object.keys(MYSTERIES).map((key) => (
            <button
              key={key}
              className={`rosary-mystery-btn ${mysteryKey === key ? 'selected' : ''} ${todaysMystery() === key ? 'today' : ''}`}
              onClick={() => setMysteryKey(key)}
            >
              {key}
              {todaysMystery() === key && <span className="rosary-today-tag">Today</span>}
            </button>
          ))}
        </div>
        <div className="rosary-select-who">
          <label>Praying for someone or something today? (optional)</label>
          <input type="text" value={who} onChange={(e) => setWho(e.target.value)} placeholder="A name, a need, an intention..." />
        </div>
        <button className="rosary-begin-btn" onClick={begin}>Begin the {mysteryKey} Mysteries</button>
        <span className="rosary-back-link" onClick={onExit}>&larr; Back</span>
      </div>
    );
  }

  return (
    <div className="rosary-pray">
      <span className="rosary-back-link" onClick={onExit}>&larr; Exit</span>
      <RosaryBeads activeBeadIndex={step.beadIndex} onTapCurrent={advance} />

      <div className="rosary-pray-content" onClick={!isDone ? advance : undefined}>
        {step.kind === 'intro' && (
          <>
            <p className="rosary-intro-title">The {mysteryKey} Mysteries</p>
            {step.intention && <p className="rosary-intro-intention">Offered today for {step.intention}</p>}
            <p className="rosary-hint">Tap anywhere, or a bead, to begin</p>
          </>
        )}
        {step.kind === 'meditation' && (
          <>
            <p className="rosary-decade-title">{step.decade.title}</p>
            <p className="rosary-decade-ref">{step.decade.ref}</p>
            <p className="rosary-decade-meditation">{step.decade.meditation}</p>
            <p className="rosary-hint">Tap to continue</p>
          </>
        )}
        {step.kind === 'prayer' && (
          <>
            {step.decadeTitle && <p className="rosary-decade-tag">{step.decadeTitle}</p>}
            {step.prayers.map((p) => (
              <div key={p} className="rosary-prayer-block">
                <p className="rosary-prayer-label">{PRAYERS[p].label}</p>
                <p className="rosary-prayer-text">{PRAYERS[p].text}</p>
              </div>
            ))}
          </>
        )}
        {step.kind === 'done' && (
          <>
            <p className="rosary-intro-title">Amen.</p>
            {step.intention && <p className="rosary-intro-intention">Held today for {step.intention}</p>}
            {streakResult && (
              <p className="rosary-streak">
                {streakResult.currentStreak > 1
                  ? `${streakResult.currentStreak}-day streak`
                  : 'First day of your streak'}
              </p>
            )}
            <button className="rosary-begin-btn" onClick={() => navigate('/dashboard')}>Return to Dashboard</button>
          </>
        )}
      </div>

      {!isDone && (
        <div className="rosary-pray-nav">
          {stepIndex > 0 && <button onClick={(e) => { e.stopPropagation(); goBack(); }}>Back</button>}
        </div>
      )}
    </div>
  );
}

export default FullRosary;
