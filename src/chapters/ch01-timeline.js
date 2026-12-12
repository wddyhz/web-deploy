// chapters/ch01_intro_v1a/timeline.js — Local clock for Chapter 1 (Pure Monochrome Intro + Verse 1A)
// Global song window: 0.00s .. 43.35s (exact 43.35s = 2,601 frames @ 60fps)

export const BPM = 184;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const FPS = 60;
export const GLOBAL_OFFSET = 0.0;
export const DUR = 43.35; // exact 2,601 frames @ 60fps

export const toLocal = globalSec => +(globalSec - GLOBAL_OFFSET).toFixed(4);
export const revealOn = (hit, dur, reveal = 0) => hit - reveal * dur;

export const T = {
  introStart:   0.0,
  introMelody:  2.60,     // Bar 3 downbeat: organ / synth melody + MARETU rings bloom
  introLayer2:  13.04,    // Full percussion & momentum build (pure visual, NO intro title!)
  v1aPickup:    23.07,    // 「絡めた鼓動　捧げたもの」
  v1aDrop:      23.48,    // Verse 1A downbeat
  v1aLine2:     28.30,    // 「忘れないよ　あの記憶も」
  v1aLine3:     33.39,    // 「身体中に　刻みつけよう」
  v1aMotto1:    38.35,    // 「もっと　もっと　もっと」 (1st hit)
  v1aMotto2:    39.65,    // 2nd 「もっと」
  v1aMotto3:    40.95,    // 3rd 「もっと」
  end:          DUR,      // 43.35s — exact pose handoff to ch02_v1b_pre1
};

export const SHOTS = [
  { id: 'c1_intro_pulse',  t0: 0.00,       t1: T.introMelody },
  { id: 'c1_intro_rings',  t0: T.introMelody, t1: T.introLayer2 },
  { id: 'c1_intro_build',  t0: T.introLayer2, t1: T.v1aDrop },
  { id: 'c1_v1a_braid',    t0: T.v1aDrop,  t1: T.v1aLine2 },
  { id: 'c1_v1a_memory',   t0: T.v1aLine2, t1: T.v1aLine3 },
  { id: 'c1_v1a_carve',    t0: T.v1aLine3, t1: T.v1aMotto1 },
  { id: 'c1_v1a_motto',    t0: T.v1aMotto1, t1: DUR },
];

export const HOLDS = [];
export const DROPS = [T.v1aDrop];
