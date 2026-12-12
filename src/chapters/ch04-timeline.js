// chapters/ch04_interlude_v2_pre2/timeline.js — Local clock for Chapter 4 (Monochrome Interlude + Verse 2 + Pre-Chorus 2)
// Global song window: 103.95s .. 141.15s (exact 37.20s = 2,232 frames @ 60fps)

export const BPM = 184;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const FPS = 60;
export const GLOBAL_OFFSET = 103.95;
export const DUR = 37.20; // exact 2,232 frames @ 60fps

export const toLocal = globalSec => +(globalSec - GLOBAL_OFFSET).toFixed(4);
export const revealOn = (hit, dur, reveal = 0) => hit - reveal * dur;

export const T = {
  start:        0.0,              // 103.95s — EXACT handoff from ch03_chorus1 end!
  v2Pickup:     toLocal(109.13),  // 5.18s   「柔らかい指　優しい顔」
  v2Drop:       toLocal(109.57),  // 5.62s   Verse 2 downbeat
  v2Line2:      toLocal(114.27),  // 10.32s  「とられないように　ここにしまおう」
  v2Line3:      toLocal(119.50),  // 15.55s  「あなたはもう　私のもの」
  v2Zutto1:     toLocal(124.34),  // 20.39s  「ずっと　ずっと　ずっと」 (1st)
  v2Zutto2:     toLocal(125.64),  // 21.69s  (2nd)
  v2Zutto3:     toLocal(126.95),  // 23.00s  (3rd)
  pre2Line1:    toLocal(129.97),  // 26.02s  「終わってしまう前に　終わらせよう」
  pre2Line2:    toLocal(134.52),  // 30.57s  「腐りきった　おままごと」
  end:          DUR,              // 37.20s (141.15s) — EXACT pose handoff to ch05_bridge_final_chorus!
};

export const SHOTS = [
  { id: 'c4_interlude_heal', t0: 0.00,       t1: T.v2Drop },
  { id: 'c4_v2_tender',      t0: T.v2Drop,   t1: T.v2Line2 },
  { id: 'c4_v2_vitrine',     t0: T.v2Line2,  t1: T.v2Line3 },
  { id: 'c4_v2_sealed',      t0: T.v2Line3,  t1: T.v2Zutto1 },
  { id: 'c4_v2_zutto',       t0: T.v2Zutto1, t1: T.pre2Line1 },
  { id: 'c4_pre2_end_it',    t0: T.pre2Line1, t1: T.pre2Line2 },
  { id: 'c4_pre2_rot',       t0: T.pre2Line2, t1: DUR },
];

export const HOLDS = [];
export const DROPS = [T.v2Drop];
