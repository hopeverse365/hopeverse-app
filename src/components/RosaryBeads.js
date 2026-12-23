import React, { useMemo } from 'react';

// A real rosary's shape. From the bottom up: the crucifix, a large bead (Our
// Father), three small beads (Hail Marys), a large bead (Glory Be + the first
// decade's Our Father), then the centre medal. The loop holds the five decades
// of ten small beads, with a large bead between each decade (54 loop beads).
// Bead numbers match the order they are prayed in FullRosary (0 to 58).

const VIEW_W = 320;
const VIEW_H = 470;
const CX = 160;
const LOOP_CY = 150;
const LOOP_R = 124;
const GAP_DEG = 26; // opening at the bottom of the loop where the medal sits
const MEDAL_Y = LOOP_CY + LOOP_R + 14;
const SMALL = 6;
const LARGE = 9.5;

function buildTail() {
  // index 0 = large bead just above the crucifix, 4 = large bead under the medal
  const ys = [404, 380, 362, 344, 318];
  return ys.map((y, i) => ({ x: CX, y, size: i === 0 || i === 4 ? LARGE : SMALL }));
}

function buildLoop() {
  // 54 beads: 10 small, then a large bead, four times, then a last 10 small.
  const n = 54;
  const sweep = 360 - GAP_DEG;
  const start = 90 + GAP_DEG / 2; // 90 = straight down; angles grow clockwise on screen
  const out = [];
  for (let j = 0; j < n; j++) {
    const a = ((start + (sweep * (j + 0.5)) / n) * Math.PI) / 180;
    out.push({ x: CX + LOOP_R * Math.cos(a), y: LOOP_CY + LOOP_R * Math.sin(a), size: j % 11 === 10 ? LARGE : SMALL });
  }
  return out;
}

function RosaryBeads({ activeBeadIndex, onTapCurrent }) {
  const beads = useMemo(() => [...buildTail(), ...buildLoop()], []);
  const crossActive = activeBeadIndex === -1;
  const loopStartX = CX + LOOP_R * Math.cos(((90 + GAP_DEG / 2) * Math.PI) / 180);

  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="rosary-svg" role="img" aria-label="Rosary: the glowing bead shows where you are">
      <defs>
        <radialGradient id="rb-wood" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#8a6a48" />
          <stop offset="60%" stopColor="#5b412a" />
          <stop offset="100%" stopColor="#3a2818" />
        </radialGradient>
        <radialGradient id="rb-gold" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fff1b8" />
          <stop offset="45%" stopColor="#e2bd4f" />
          <stop offset="100%" stopColor="#9c7a1e" />
        </radialGradient>
        <radialGradient id="rb-glow">
          <stop offset="0%" stopColor="#ffe38a" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#ffe38a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rb-cross" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6dd8a" />
          <stop offset="100%" stopColor="#b08d2c" />
        </linearGradient>
      </defs>

      {/* chain */}
      <g stroke="#8c7444" strokeWidth="1.4" fill="none" opacity="0.75">
        <circle cx={CX} cy={LOOP_CY} r={LOOP_R}
          strokeDasharray={`${(2 * Math.PI * LOOP_R * (360 - GAP_DEG)) / 360} ${2 * Math.PI * LOOP_R}`}
          transform={`rotate(${90 + GAP_DEG / 2} ${CX} ${LOOP_CY})`} />
        <path d={`M ${loopStartX} ${LOOP_CY + LOOP_R * Math.cos((GAP_DEG / 2) * Math.PI / 180)} L ${CX} ${MEDAL_Y - 8}`} />
        <path d={`M ${2 * CX - loopStartX} ${LOOP_CY + LOOP_R * Math.cos((GAP_DEG / 2) * Math.PI / 180)} L ${CX} ${MEDAL_Y - 8}`} />
        <line x1={CX} y1={MEDAL_Y + 9} x2={CX} y2={414} />
      </g>

      {/* centre medal (glows for the closing prayer) */}
      <g>
        {activeBeadIndex >= 59 && <circle cx={CX} cy={MEDAL_Y} r="30" fill="url(#rb-glow)" className="rb-pulse" />}
        <ellipse cx={CX} cy={MEDAL_Y} rx="9" ry="11" fill="url(#rb-gold)" stroke="#7a5f16" strokeWidth="1" />
        <ellipse cx={CX} cy={MEDAL_Y} rx="5.5" ry="7" fill="none" stroke="#7a5f16" strokeWidth="0.8" opacity="0.8" />
      </g>

      {/* crucifix */}
      <g onClick={crossActive ? onTapCurrent : undefined} style={{ cursor: crossActive ? 'pointer' : 'default' }}>
        {crossActive && <circle cx={CX} cy={440} r="34" fill="url(#rb-glow)" className="rb-pulse" />}
        <rect x={CX - 4} y={414} width="8" height="52" rx="2.5" fill="url(#rb-cross)" opacity={crossActive || activeBeadIndex >= 0 ? 1 : 0.6} />
        <rect x={CX - 17} y={428} width="34" height="8" rx="2.5" fill="url(#rb-cross)" opacity={crossActive || activeBeadIndex >= 0 ? 1 : 0.6} />
      </g>

      {/* beads */}
      {beads.map((b, i) => {
        const isActive = i === activeBeadIndex;
        const isDone = i < activeBeadIndex;
        return (
          <g key={i} onClick={isActive ? onTapCurrent : undefined} style={{ cursor: isActive ? 'pointer' : 'default' }}>
            {isActive && <circle cx={b.x} cy={b.y} r={b.size + 16} fill="url(#rb-glow)" className="rb-pulse" />}
            {isActive && <circle cx={b.x} cy={b.y} r="24" fill="transparent" />}
            <circle
              cx={b.x}
              cy={b.y}
              r={isActive ? b.size + 2.5 : b.size}
              fill={isDone || isActive ? 'url(#rb-gold)' : 'url(#rb-wood)'}
              stroke={isActive ? '#fff6d0' : isDone ? '#8c6d18' : '#2a1c10'}
              strokeWidth={isActive ? 1.5 : 0.8}
            />
          </g>
        );
      })}
    </svg>
  );
}

export default RosaryBeads;
export const TOTAL_BEADS = 59; // 5 tail + 54 loop
