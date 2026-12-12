// chapters/ch06_outro/timeline.js — Local clock for Chapter 6 (3-Stage Monochrome Outro & Graceful Credits Hold)
// Global song window: 187.55s .. 219.10s (exact 31.55s = 1,893 frames @ 60fps)

export const BPM = 184;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const FPS = 60;
export const GLOBAL_OFFSET = 187.55;
export const DUR = 31.55; // exact 1,893 frames @ 60fps

export const toLocal = globalSec => +(globalSec - GLOBAL_OFFSET).toFixed(4);
export const revealOn = (hit, dur, reveal = 0) => hit - reveal * dur;

export const T = {
  start:        0.0,              // 187.55s — EXACT handoff from ch05_bridge_final_chorus!
  surgeStart:   toLocal(195.65),  // 8.10s   Stage 2: Hidden Final Surge (monochrome structural spasm!)
  surgeMid:     toLocal(200.87),  // 13.32s  Mid-surge shockwave
  surgePeak:    toLocal(204.80),  // 17.25s  Final peak (-6.2 dB) — last heartbeat crack!
  decayStart:   toLocal(206.10),  // 18.55s  Stage 3: 5s tranquil exhale into monochrome stillness
  titleIn:      toLocal(209.60),  // 22.05s  Title 「あいしていたのに」 fades in gracefully
  creditsIn:    toLocal(210.80),  // 23.25s  8.3s silent tail starts — original credits settle cleanly
  holdStart:    toLocal(211.20),  // 23.65s  HOLDS start (exact alignment with master timeline 211.2..219.1s!)
  end:          DUR,              // 31.55s (219.10s)
};

export const SHOTS = [
  { id: 'c6_outro_quiet',   t0: 0.00,         t1: T.surgeStart },
  { id: 'c6_outro_surge',   t0: T.surgeStart, t1: T.decayStart },
  { id: 'c6_outro_decay',   t0: T.decayStart, t1: T.holdStart },
  { id: 'c6_outro_credits', t0: T.holdStart,  t1: DUR },
];

export const HOLDS = [[T.holdStart, DUR]];
export const DROPS = [T.surgeStart, T.surgePeak];
