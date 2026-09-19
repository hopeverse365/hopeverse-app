import React, { useMemo } from 'react';

// Authentic layout: a loop of 55 beads (5 decades of 1 large "Our Father" bead
// + 10 small "Hail Mary" beads) with a tail of 4 beads (1 large + 3 small)
// hanging down to a crucifix, matching a real rosary's physical structure.

const VIEW_W = 320;
const VIEW_H = 460;
const LOOP_CX = 160;
const LOOP_CY = 180;
const LOOP_R = 128;
const GAP_DEG = 34; // gap at the bottom of the loop where the tail attaches
const TAIL_TOP_Y = LOOP_CY + LOOP_R - 4;
const TAIL_BOTTOM_Y = 430;

function buildLoopPositions() {
  const positions = [];
  const sweep = 360 - GAP_DEG;
  const startAngle = 90 + GAP_DEG / 2; // degrees, 90 = straight down
  const n = 55;
  for (let i = 0; i < n; i++) {
    const angle = startAngle + (sweep * i) / (n - 1);
    const rad = (angle * Math.PI) / 180;
    const x = LOOP_CX + LOOP_R * Math.cos(rad);
    const y = LOOP_CY + LOOP_R * Math.sin(rad);
    const isLarge = i % 11 === 0;
    positions.push({ x, y, size: isLarge ? 8 : 5 });
  }
  return positions;
}

function buildTailPositions() {
  // 4 beads between the loop join and the crucifix, evenly spaced, large first (nearest loop)
  const positions = [];
  const n = 4;
  for (let i = 0; i < n; i++) {
    const t = (i + 1) / (n + 1);
    const y = TAIL_TOP_Y + (TAIL_BOTTOM_Y - TAIL_TOP_Y - 30) * t;
    positions.push({ x: LOOP_CX, y, size: i === 0 ? 8 : 5 });
  }
  return positions;
}

function RosaryBeads({ activeBeadIndex, onTapCurrent }) {
  const loopBeads = useMemo(buildLoopPositions, []);
  const tailBeads = useMemo(buildTailPositions, []);
  const allBeads = useMemo(() => [...tailBeads, ...loopBeads], [tailBeads, loopBeads]);

  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="rosary-svg" role="img" aria-label="Rosary progress">
      {/* connecting chain */}
      <circle cx={LOOP_CX} cy={LOOP_CY} r={LOOP_R} fill="none" stroke="#2a2a2a" strokeWidth="1.5"
        strokeDasharray={`${2 * Math.PI * LOOP_R * (360 - GAP_DEG) / 360} ${2 * Math.PI * LOOP_R}`}
        transform={`rotate(${90 + GAP_DEG / 2} ${LOOP_CX} ${LOOP_CY})`}
      />
      <line x1={LOOP_CX} y1={TAIL_TOP_Y} x2={LOOP_CX} y2={TAIL_BOTTOM_Y - 30} stroke="#2a2a2a" strokeWidth="1.5" />

      {/* crucifix */}
      <g
        onClick={activeBeadIndex === -1 ? onTapCurrent : undefined}
        style={{ cursor: activeBeadIndex === -1 ? 'pointer' : 'default' }}
      >
        {activeBeadIndex === -1 && <circle cx={LOOP_CX} cy={TAIL_BOTTOM_Y - 8} r="26" fill="transparent" />}
        <line x1={LOOP_CX} y1={TAIL_BOTTOM_Y - 30} x2={LOOP_CX} y2={TAIL_BOTTOM_Y + 18} stroke={activeBeadIndex === -1 ? '#f2ede4' : '#4a463e'} strokeWidth="2" />
        <line x1={LOOP_CX - 12} y1={TAIL_BOTTOM_Y - 8} x2={LOOP_CX + 12} y2={TAIL_BOTTOM_Y - 8} stroke={activeBeadIndex === -1 ? '#f2ede4' : '#4a463e'} strokeWidth="2" />
        {activeBeadIndex === -1 && <circle cx={LOOP_CX} cy={TAIL_BOTTOM_Y - 8} r="20" fill="none" stroke="#f2ede4" strokeWidth="1" opacity="0.4" />}
      </g>

      {/* beads */}
      {allBeads.map((b, i) => {
        const isActive = i === activeBeadIndex;
        const isDone = i < activeBeadIndex;
        return (
          <g key={i} onClick={isActive ? onTapCurrent : undefined} style={{ cursor: isActive ? 'pointer' : 'default' }}>
            {isActive && <circle cx={b.x} cy={b.y} r="22" fill="transparent" />}
            {isActive && <circle cx={b.x} cy={b.y} r={b.size + 9} fill="none" stroke="#f2ede4" strokeWidth="1" opacity="0.5" />}
            <circle
              cx={b.x}
              cy={b.y}
              r={b.size}
              fill={isDone ? '#f2ede4' : isActive ? '#cfc9bd' : '#3a3733'}
              stroke={isDone || isActive ? 'none' : '#4a463e'}
              strokeWidth="1"
            />
          </g>
        );
      })}
    </svg>
  );
}

export default RosaryBeads;
export const TOTAL_BEADS = 59; // 4 tail + 55 loop
