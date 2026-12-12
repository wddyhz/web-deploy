// chapters/ch03_chorus1/timeline.js — Local clock for Chapter 3 (First Chorus · Seamless MARETU Heart Metamorphosis)
// Global song window: 75.95s .. 103.95s (exact 28.00s = 1,680 frames @ 60fps)

export const BPM = 184;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const FPS = 60;
export const GLOBAL_OFFSET = 75.95;
export const DUR = 28.0; // exact 1,680 frames @ 60fps

export const toLocal = globalSec => +(globalSec - GLOBAL_OFFSET).toFixed(4);
export const revealOn = (hit, dur, reveal = 0) => hit - reveal * dur;

export const T = {
  vacuumStart:  0.0,              // 75.95s  Act 1: Beating lone heart in vacuum (-21.4 dB)
  vocalPickup:  toLocal(77.44),   // 1.49s   「愛していた。」 crimson crack splits heart + implosion
  drop1:        toLocal(78.26),   // 2.31s   Act 2: DROP — heart shatters into halves & 34 3D heart-shards
  line2:        toLocal(82.67),   // 6.72s   Act 3: Whip-tilt into crack — cruciform lances impale traitor heart
  line2Mid:     toLocal(85.28),   // 9.33s   Angle flip + crimson surgical X-stitches stapling chasm
  line3:        toLocal(87.85),   // 11.90s  Act 4: Hollow empty heart tearing crimson feelings back inside
  line4:        toLocal(93.14),   // 17.19s  Act 5A: Zoom-through refilled heart → 22-layer infinite heart tunnel
  matrixSplit:  toLocal(95.75),   // 19.80s  Act 5B: Smooth 3×3 obsessive multiplying heart matrix
  line5:        toLocal(98.35),   // 22.40s  Act 6: All hearts collapse back into 1 fragile cracked heart
  razorSilence: toLocal(98.95),   // 23.00s  0.18s cardiac arrest flatline freeze (-29.2 dB)
  crashTag:     toLocal(99.13),   // 23.18s  Act 7A: Giant heart-shaped shockwave detonation (-3.4 dB)
  valley:       toLocal(101.20),  // 25.25s  Act 7B: Weightless embers + quiet hollow breathing heart (-18 dB)
  end:          DUR,              // 28.00s  (103.95s)
};

export const SHOTS = [
  { id: 'h1_crack_vacuum',   t0: 0.00,       t1: T.drop1 },
  { id: 'h2_heart_shatter',  t0: T.drop1,    t1: T.line2 },
  { id: 'h3_impale_stitch',  t0: T.line2,    t1: T.line3 },
  { id: 'h4_hollow_reclaim', t0: T.line3,    t1: T.line4 },
  { id: 'h5_heart_corridor', t0: T.line4,    t1: T.line5 },
  { id: 'h6_cardiac_freeze', t0: T.line5,    t1: T.crashTag },
  { id: 'h7_burst_exhale',   t0: T.crashTag, t1: DUR },
];

export const HOLDS = [];
export const DROPS = [T.drop1, T.crashTag];
