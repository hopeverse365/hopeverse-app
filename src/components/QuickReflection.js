import React, { useRef, useState } from 'react';
import './RosaryTracker.css';

function buildSteps(who) {
  const name = who && who.trim() ? who.trim() : 'this person';
  return [
    { text: 'Begin in stillness. Let your shoulders soften, and take one slow breath.' },
    { text: 'Lord, I bring You this moment, and I bring You this day.' },
    { text: 'Be still, and know that I am God.', ref: 'Psalm 46:10' },
    { text: 'The LORD is my shepherd, I lack nothing.', ref: 'Psalm 23:1' },
    { text: 'Cast all your anxiety on Him, because He cares for you.', ref: '1 Peter 5:7' },
    { text: `Hold ${name} in your heart.` },
    { text: 'The prayer of a righteous person is powerful and effective.', ref: 'James 5:16' },
    { text: 'Come to me, all you who are weary and burdened, and I will give you rest.', ref: 'Matthew 11:28' },
    { text: 'Give thanks for this moment of peace.' },
    { text: 'Amen.' },
  ];
}

const SWIPE_THRESHOLD = 40;

function QuickReflection({ onExit }) {
  const [who, setWho] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [fading, setFading] = useState(false);
  const dragStartY = useRef(null);

  const steps = buildSteps(who);
  const total = steps.length;
  const isLast = currentStep === total - 1;

  const advance = () => {
    if (isLast || fading) return;
    setFading(true);
    setTimeout(() => {
      setCurrentStep((s) => Math.min(s + 1, total - 1));
      setFading(false);
    }, 280);
  };

  const goBack = () => {
    if (currentStep === 0 || fading) return;
    setFading(true);
    setTimeout(() => {
      setCurrentStep((s) => Math.max(s - 1, 0));
      setFading(false);
    }, 280);
  };

  const handleTouchStart = (e) => {
    dragStartY.current = e.touches[0].clientY;
  };
  const handleTouchEnd = (e) => {
    if (dragStartY.current === null) return;
    const delta = dragStartY.current - e.changedTouches[0].clientY;
    if (delta > SWIPE_THRESHOLD) advance();
    else if (delta < -SWIPE_THRESHOLD) goBack();
    dragStartY.current = null;
  };
  const handleMouseDown = (e) => {
    dragStartY.current = e.clientY;
  };
  const handleMouseUp = (e) => {
    if (dragStartY.current === null) return;
    const delta = dragStartY.current - e.clientY;
    if (delta > SWIPE_THRESHOLD) advance();
    else if (delta < -SWIPE_THRESHOLD) goBack();
    dragStartY.current = null;
  };

  const progressPct = (currentStep / (total - 1)) * 100;
  const step = steps[currentStep];

  return (
    <div className="rosary-page">
      <span className="rosary-back" onClick={onExit}>&larr; Back</span>

      <div className="rosary-topbar">
        <div className="rosary-prompt">Who or what is this time of reflection for today?</div>
        <input
          className="rosary-input"
          type="text"
          placeholder="Type a name, a need, or a moment..."
          value={who}
          onChange={(e) => setWho(e.target.value)}
        />
        {who.trim() && <div className="rosary-who-echo">Reflecting for {who.trim()}</div>}
      </div>

      <div
        className="rosary-strand"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
      >
        <div className="rosary-line">
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${progressPct}%`,
              background: '#565148',
              transition: 'height 0.5s ease',
            }}
          />
        </div>
        <div className="rosary-steps">
          <div
            className="rosary-step"
            style={{
              opacity: fading ? 0 : 1,
              transform: fading ? 'translateY(-14px)' : 'translateY(0)',
            }}
          >
            <div className="rosary-dot" />
            <p className="rosary-step-text">{step.text}</p>
            {step.ref && <p className="rosary-step-ref">{step.ref}</p>}
          </div>
        </div>
      </div>

      <div className="rosary-footer">
        {isLast ? (
          <>
            <div className="rosary-hint">You have reached the end of this reflection.</div>
            <button className="rosary-continue" onClick={onExit}>Return to Menu</button>
          </>
        ) : (
          <>
            <div className="rosary-hint">Swipe up to continue</div>
            <div className="rosary-progress">{currentStep + 1} / {total}</div>
            <button className="rosary-continue" onClick={advance} disabled={fading}>Continue</button>
          </>
        )}
      </div>
    </div>
  );
}

export default QuickReflection;
