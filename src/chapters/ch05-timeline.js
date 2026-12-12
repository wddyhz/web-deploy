// chapters/ch05_bridge_final_chorus/timeline.js — Local clock for Chapter 5 (Monochrome Bridge + 100% Inside-Out Final Chorus)
// Global song window: 141.15s .. 187.55s (exact 46.40s = 2,784 frames @ 60fps)

export const BPM = 184;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const FPS = 60;
export const GLOBAL_OFFSET = 141.15;
export const DUR = 46.40; // exact 2,784 frames @ 60fps

export const toLocal = globalSec => +(globalSec - GLOBAL_OFFSET).toFixed(4);
export const revealOn = (hit, dur, reveal = 0) => hit - reveal * dur;

export const T = {
  start:         0.0,              // 141.15s — EXACT handoff from ch04_interlude_v2_pre2!
  brCycle1:      toLocal(142.72),  // 1.57s   「信じていた　信じていたのに」
  brCycle2:      toLocal(147.92),  // 6.77s   「（信じていた　信じていたのに）」
  brCycle3:      toLocal(153.14),  // 11.99s  「愛していた　愛していたのに」
  brCycle4:      toLocal(158.38),  // 17.23s  「（愛していた　愛していたのに）」
  fcPickup:      toLocal(163.62),  // 22.47s  「愛していた。」
  fcDrop:        toLocal(164.35),  // 23.20s  FINAL CHORUS DROP — 「愛していたのに。」
  fcLine2:       toLocal(168.68),  // 27.53s  「こうしてやる、裏切り者は。」
  fcLine2Mid:    toLocal(171.30),  // 30.15s  Angle flip + violent X-stitches
  fcInsideOut:   toLocal(173.93),  // 32.78s  ★ 100% SIGNATURE REVERSAL: 「入ってきて、私の内側！」 ★
  fcLine4:       toLocal(179.11),  // 37.96s  「愛していた、愛していたのに、」 (inside inverted white chamber!)
  fcMatrixSplit: toLocal(181.72),  // 40.57s  3×3 Obsidian-and-Crimson lock-in matrix on stark white!
  fcLine5:       toLocal(184.36),  // 43.21s  「ずっと…。」 (dissolves smoothly back into obsidian stillness!)
  end:           DUR,              // 46.40s (187.55s) — EXACT pose handoff to ch06_outro!
};

export const SHOTS = [
  { id: 'c5_br_believe_1',   t0: 0.00,        t1: T.brCycle2 },
  { id: 'c5_br_believe_2',   t0: T.brCycle2,  t1: T.brCycle3 },
  { id: 'c5_br_love_lift',   t0: T.brCycle3,  t1: T.brCycle4 },
  { id: 'c5_br_implode',     t0: T.brCycle4,  t1: T.fcDrop },
  { id: 'c5_fc_shatter',     t0: T.fcDrop,    t1: T.fcLine2 },
  { id: 'c5_fc_impale',      t0: T.fcLine2,   t1: T.fcInsideOut },
  { id: 'c5_fc_inside_out',  t0: T.fcInsideOut, t1: T.fcLine4 },
  { id: 'c5_fc_inv_matrix',  t0: T.fcLine4,   t1: T.fcLine5 },
  { id: 'c5_fc_dissolve',    t0: T.fcLine5,   t1: DUR },
];

export const HOLDS = [];
export const DROPS = [T.fcDrop, T.fcInsideOut];
