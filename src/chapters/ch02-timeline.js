// chapters/ch02_v1b_pre1/timeline.js — Local clock for Chapter 2 (Monochrome Verse 1B + Pre-Chorus 1)
// Global song window: 43.35s .. 75.95s (exact 32.60s = 1,956 frames @ 60fps)

export const BPM = 184;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const FPS = 60;
export const GLOBAL_OFFSET = 43.35;
export const DUR = 32.60; // exact 1,956 frames @ 60fps

export const toLocal = globalSec => +(globalSec - GLOBAL_OFFSET).toFixed(4);
export const revealOn = (hit, dur, reveal = 0) => hit - reveal * dur;

export const T = {
  start:        0.0,              // 43.35s — exact handoff from ch01_intro_v1a
  v1bLine1:     toLocal(43.95),   // 0.60s  「逃がさないよ　あなたのこと」
  v1bLine2:     toLocal(49.10),   // 5.75s  「とられたくないよ　私のもの」
  v1bLine3:     toLocal(54.26),   // 10.91s 「ひとつになろう　身も心も」
  fusionHit:    toLocal(57.20),   // 13.85s Twin hearts collide & fuse into one!
  v1bMotto1:    toLocal(59.24),   // 15.89s 「もっと　もっと　もっと」 (1st)
  v1bMotto2:    toLocal(60.54),   // 17.19s (2nd)
  v1bMotto3:    toLocal(61.85),   // 18.50s (3rd)
  pre1Line1:    toLocal(64.79),   // 21.44s 「終わってしまう前に　終わらせよう」
  pre1Line2:    toLocal(69.31),   // 25.96s 「乾ききった　おままごと」
  end:          DUR,              // 32.60s (75.95s) — EXACT pose handoff to ch03_chorus1!
};

export const SHOTS = [
  { id: 'c2_cage_trap',     t0: 0.00,       t1: T.v1bLine2 },
  { id: 'c2_possess_ring',  t0: T.v1bLine2, t1: T.v1bLine3 },
  { id: 'c2_twin_fusion',   t0: T.v1bLine3, t1: T.v1bMotto1 },
  { id: 'c2_motto_surge',   t0: T.v1bMotto1, t1: T.pre1Line1 },
  { id: 'c2_pre1_end_it',   t0: T.pre1Line1, t1: T.pre1Line2 },
  { id: 'c2_pre1_dry_play', t0: T.pre1Line2, t1: DUR },
];

export const HOLDS = [];
export const DROPS = [T.fusionHit];
