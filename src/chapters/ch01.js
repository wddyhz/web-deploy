// Auto-extracted v2 deterministic renderer for ch01_intro_v1a
import {
    clamp, lerp, seg, win, ease, snap, spring, tween, shake,
    stageSize, setupCanvas, loadFonts,
  } from '../motion.js';
  import { DUR, GLOBAL_OFFSET, T } from './ch01-timeline.js';
  import { loadAudioEnv, sampleAudio } from '../shared/audio-env.js';
  import {
    createCam3D, drawParticleField3D, drawPulseHorizon,
    drawMinchoHorizontal, drawMinchoVerticalPlate,
  } from '../shared/kinetic3d.js';
  import { drawMaretuStageBg } from '../shared/maretu-heart.js';
  import {
    drawAcousticPendulum, drawMusicBoxCorridor3D, drawPlayhouseRoom3D,
    drawDoubleHelixOffering, drawMemoryFilmstrip3D, drawFullScreenCarveScars,
    drawMultiplyingDoorways,
  } from '../shared/maretu-scenes.js';

export const META = {"key": "ch01", "id": "ch01_intro_v1a", "label": "Ch.01 前奏 · 主歌 1A", "globalStart": 0.0, "dur": 43.35};

export function createRenderer(ctx, W, H, HEART_MESH) {
  // 7 Rhythm-Locked Chisel Carve Strikes across 「身体中に 刻みつけよう」 (33.39–38.35s)
    const CARVE_HITS = [
      T.v1aLine3 + 0.08,
      T.v1aLine3 + 0.72,
      T.v1aLine3 + 1.36,
      T.v1aLine3 + 2.02,
      T.v1aLine3 + 2.66,
      T.v1aLine3 + 3.30,
      T.v1aLine3 + 3.96,
    ];
  
    function renderFrame(t, frame = {}) {
      const copyT = frame.frameTime ?? t;
      const globalT = GLOBAL_OFFSET + t;
      const au = sampleAudio(globalT);
      const U = Math.min(W, H) / 1080;
  
      // Gentle half-time energy pulse (ZERO frantic twitching!)
      const bp = clamp(au.low * 0.48 + au.rms * 0.28, 0, 0.85);
      const hitTimes = [T.v1aDrop, ...CARVE_HITS, T.v1aMotto1, T.v1aMotto2, T.v1aMotto3];
      const [shX, shY, shR] = shake(t, hitTimes, 7.5 * U, 0.18, 184);
  
      // ── 1. Pure Monochrome MARETU Architectural Void (98% Black / Charcoal / Silver / Bone!) ──
      const gridAlpha = tween(t, [
        [0.0,            0.12],
        [T.introMelody,  0.26, ease.outCubic],
        [T.introLayer2,  0.42, ease.inOutSine],
        [T.v1aDrop,      0.24, ease.inOutCubic],
        [T.v1aLine2,     0.18],
        [T.v1aLine3,     0.10],
        [T.v1aMotto1,    0.34, ease.inOutCubic],
        [DUR,            0.50, ease.inOutCubic], // Exact monochrome corridor handoff into ch02!
      ]);
  
      ctx.save();
      drawMaretuStageBg(ctx, W, H, U, {
        monochrome: true,
        ashGlow: 0.15 + bp * 0.10,
        cx: W * 0.5 + shX, cy: H * 0.48 + shY,
        gridAlpha,
        gridTravel: t * (t >= T.v1aMotto1 ? 4.8 : (t >= T.introMelody && t < T.introLayer2 ? 3.2 : 1.5)),
        gridRoll: shR * 0.35 * (1 - seg(t, DUR - 0.8, DUR)),
        gridPitch: 0.03,
        checkerPulse: bp * 0.45,
        crosshairAlpha: 0.48,
      });
  
      // ── 2. ACT 1A (0.00–2.60s): Cold Metronome Pendulum & Silver Acoustic Horizon ──
      const a1 = win(t, -0.5, T.introMelody + 0.65, 0.01, 0.70);
      if (a1 > 0.01) {
        drawPulseHorizon(ctx, W, H, U, {
          y: H * 0.52, time: t, energy: clamp(au.rms * 1.15 + 0.06),
          monochrome: true, alpha: a1 * 0.82,
        });
        drawAcousticPendulum(ctx, W, H, U, {
          time: t, energy: clamp(au.rms), alpha: a1,
        });
      }
  
      // ── 3. ACT 1B (2.60–13.04s): Rotating 3D Mechanical Music-Box Pin Drum & Perspective Arches ──
      const a2 = win(t, T.introMelody - 0.35, T.introLayer2 + 0.75, 0.75, 0.85);
      if (a2 > 0.01) {
        drawMusicBoxCorridor3D(ctx, W, H, U, {
          time: t, travel: Math.max(0, t - T.introMelody) * 1.35,
          beatPulse: bp, alpha: a2,
        });
      }
  
      // ── 4. ACT 1C (13.04–23.48s): 3D Architectural Playhouse Room (Table, Empty Chairs, Swinging Lamp!) ──
      const a3 = win(t, T.introLayer2 - 0.45, T.v1aDrop + 0.55, 0.90, 0.75);
      if (a3 > 0.01) {
        drawPlayhouseRoom3D(ctx, W, H, U, {
          progress: seg(t, T.introLayer2 - 0.3, T.introLayer2 + 4.8),
          time: t,
          zoomIn: seg(t, T.v1aDrop - 3.6, T.v1aDrop + 0.3),
          beatPulse: bp, alpha: a3,
        });
      }
  
      // ── 5. VERSE 1A LINE 1 (23.07–28.30s · 「絡めた鼓動 捧げたもの」): 3D Braided Double-Helix Ribbons & Crystal Offering! ──
      const a4 = win(t, T.v1aPickup - 0.15, T.v1aLine2 + 0.55, 0.65, 0.65);
      if (a4 > 0.01) {
        drawDoubleHelixOffering(ctx, W, H, U, {
          time: t, energy: clamp(au.rms * 1.1),
          progress: seg(t, T.v1aPickup, T.v1aLine2 - 0.5),
          alpha: a4,
        });
      }
  
      // ── 6. VERSE 1A LINE 2 (28.30–33.39s · 「忘れないよ あの記憶も」): Curved 3D Flying Monochrome Filmstrip Gallery! ──
      const a5 = win(t, T.v1aLine2 - 0.40, T.v1aLine3 + 0.45, 0.60, 0.55);
      if (a5 > 0.01) {
        const mCam = createCam3D({ W, H, pos: [0, 0.2, 5.2], target: [0, 0, 0], fov: 1.15, cx: W * 0.62, cy: H * 0.48 });
        drawParticleField3D(ctx, W, H, U, mCam, {
          count: 340, mode: 'embers', progress: t - T.v1aLine2 + 1.5,
          beatPulse: bp * 0.25, crimsonFrac: 0.0, alpha: a5 * 0.48, seed: 108,
        });
        drawMemoryFilmstrip3D(ctx, W, H, U, {
          time: t, travel: Math.max(0, t - T.v1aLine2 + 0.8), alpha: a5,
        });
      }
  
      // ── 7. VERSE 1A LINE 3 (33.39–38.35s · 「身体中に 刻みつけよう」): Full-Viewport Chisel Gouges & 「正」 Tally Marks! ──
      const a6 = win(t, T.v1aLine3 - 0.25, T.v1aMotto1 + 0.45, 0.45, 0.55);
      if (a6 > 0.01) {
        ctx.save();
        ctx.translate(shX, shY);
        drawFullScreenCarveScars(ctx, W, H, U, {
          t, hits: CARVE_HITS, alpha: a6,
        });
        ctx.restore();
      }
  
      // ── 8. VERSE 1A LINE 4 (38.35–43.35s · 「もっと もっと もっと」): 1 → 2×2 → 3×3 Multiplying Doorways → Corridor Handoff! ──
      const a7 = win(t, T.v1aMotto1 - 0.25, DUR - 0.02, 0.45, 0.65);
      if (a7 > 0.01) {
        const level = t >= T.v1aMotto3 ? 2 : (t >= T.v1aMotto2 ? 1 : 0);
        drawMultiplyingDoorways(ctx, W, H, U, {
          travel: Math.max(0, t - T.v1aMotto1) * 1.15,
          level, beatPulse: bp, alpha: a7,
        });
      }
  
      // ── 9. Pure Japanese Mincho Subtitles (NO Intro Title/Credits — Starts Strictly at 23.07s!) ──
      if (copyT >= T.v1aPickup && copyT < T.v1aLine2 - 0.15) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: '絡めた鼓動　捧げたもの',
          y: H * 0.855, reveal: seg(t, T.v1aPickup, T.v1aPickup + 0.75),
          alpha: win(t, T.v1aPickup, T.v1aLine2 - 0.15, 0.18, 0.25),
          size: 58, track: 12, slash: seg(t, T.v1aPickup + 0.20, T.v1aPickup + 0.95),
          monochrome: true,
        });
      } else if (copyT >= T.v1aLine2 && copyT < T.v1aLine3 - 0.15) {
        drawMinchoVerticalPlate(ctx, U, {
          x: 78 * U, y: 132 * U, w: 280 * U, h: 806 * U,
          folio: 'CH.01 · MEMORY · 00:28',
          colRight: '忘れないよ',
          colLeft: 'あの記憶も',
          rightReveal: seg(t, T.v1aLine2, T.v1aLine2 + 0.55),
          leftReveal: seg(t, T.v1aLine2 + 0.72, T.v1aLine2 + 1.32),
          ruleProgress: seg(t, T.v1aLine2 + 0.45, T.v1aLine2 + 1.05),
          sealChar: '記',
          sealScale: spring(t - (T.v1aLine2 + 0.95), { freq: 3.2, damp: 0.66 }),
          alpha: win(t, T.v1aLine2, T.v1aLine3 - 0.15, 0.26, 0.24),
          monochrome: true,
        });
      } else if (copyT >= T.v1aLine3 && copyT < T.v1aMotto1 - 0.15) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: '身体中に　刻みつけよう',
          y: H * 0.855, reveal: seg(t, T.v1aLine3, T.v1aLine3 + 0.75),
          alpha: win(t, T.v1aLine3, T.v1aMotto1 - 0.15, 0.18, 0.24),
          size: 60, track: 12, slash: seg(t, T.v1aLine3 + 0.20, T.v1aLine3 + 0.90),
          monochrome: true,
        });
      } else if (copyT >= T.v1aMotto1 && copyT < DUR - 0.25) {
        const shown = copyT >= T.v1aMotto3 ? 'もっと　もっと　もっと' : (copyT >= T.v1aMotto2 ? 'もっと　もっと' : 'もっと');
        drawMinchoHorizontal(ctx, W, H, U, {
          text: shown, y: H * 0.855, reveal: 1,
          alpha: win(t, T.v1aMotto1, DUR - 0.25, 0.12, 0.30),
          size: copyT >= T.v1aMotto3 ? 68 : (copyT >= T.v1aMotto2 ? 64 : 60),
          track: 16, slash: seg(t, T.v1aMotto1, T.v1aMotto3 + 0.35),
          monochrome: true,
        });
      }
  
      ctx.save();
      ctx.fillStyle = 'rgba(184, 192, 207, 0.38)';
      ctx.font = `400 ${12.5 * U}px "ConsolaLocal", monospace`;
      ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
      const mm = String(Math.floor(globalT / 60)).padStart(2, '0');
      const ss = (globalT % 60).toFixed(2).padStart(5, '0');
      ctx.fillText(`${mm}:${ss}  ·  184 BPM`, W - 44 * U, H - 28 * U);
      ctx.restore();
      ctx.restore();
    }

  return renderFrame;
}
