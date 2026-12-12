// Auto-extracted deterministic renderer module for ch01_intro_v1a (0s..43.35s)
import {
    clamp, lerp, seg, win, ease, snap, glide, spring, tween, shake,
    stageSize, setupCanvas, loadFonts,
  } from '../motion.js';
  import { DUR, GLOBAL_OFFSET, T, BEAT, BAR } from './ch01-timeline.js';
  import { loadAudioEnv, sampleAudio } from '../shared/audio-env.js';
  import {
    createCam3D, drawParticleField3D, drawPulseHorizon,
    drawMinchoHorizontal, drawMinchoVerticalPlate,
  } from '../shared/kinetic3d.js';
  import {
    buildLowPolyHeartMesh, drawMaretuStageBg, drawLowPolyHeart3D,
    drawPolyHeartShockwave, drawMaretuRings, drawBraidedHeartbeat,
  } from '../shared/maretu-heart.js';

export const META = {"key":"ch01","id":"ch01_intro_v1a","label":"Ch.01 前奏 · 主歌 1A","globalStart":0,"dur":43.35};

export function createRenderer(ctx, W, H, HEART_MESH) {
  function renderFrame(t, frame = {}) {
      const copyT = frame.frameTime ?? t;
      const globalT = GLOBAL_OFFSET + t;
      const au = sampleAudio(globalT);
      const U = Math.min(W, H) / 1080;
  
      const bp = clamp(au.low * 0.65 + au.beatPulse * 0.42, 0, 1.05);
      const lubDub = (Math.exp(-au.beatFrac * 7.5) * 0.055 + Math.exp(-Math.max(0, au.beatFrac - 0.24) * 10) * 0.028)
        * (t < T.introMelody ? 0.5 : 1.0);
  
      const carveHits = [T.v1aLine3 + 0.15, T.v1aLine3 + 1.05, T.v1aLine3 + 1.95, T.v1aLine3 + 2.85, T.v1aLine3 + 3.75];
      const hitTimes = [T.v1aDrop, ...carveHits, T.v1aMotto1, T.v1aMotto2, T.v1aMotto3];
      const [shX, shY, shR] = shake(t, hitTimes, 8.5 * U, 0.20, 184);
  
      // ══ CONTINUOUS ONE-TAKE MONOCHROME LOW-POLY HEART TRAJECTORY ══
      // Ends at EXACT ch02 opening handoff: cx=0.50W, cy=0.46H, scale=235U, yaw=0, roll=0, fill=1, gridAlpha=0.46!
      const heartCx = W * tween(t, [
        [0.0,            0.50],
        [T.v1aLine2 - 0.35, 0.50],
        [T.v1aLine2 + 0.40, 0.59, ease.inOutCubic], // Shifts cleanly right for 「忘れないよ」 vertical editorial plate!
        [T.v1aLine3 - 0.45, 0.59],
        [T.v1aLine3 + 0.30, 0.50, ease.inOutCubic], // Centers tightly for 「身体中に 刻みつけよう」!
        [DUR,            0.50],
      ]);
  
      const heartCy = H * tween(t, [
        [0.0,            0.48],
        [T.introMelody,  0.47, ease.inOutSine],
        [T.v1aDrop,      0.46, ease.inOutSine],
        [T.v1aLine2 + 0.35, 0.49, ease.inOutCubic],
        [T.v1aLine3 + 0.30, 0.46, ease.inOutCubic],
        [DUR,            0.46],
      ]);
  
      const heartScale = tween(t, [
        [0.0,            132],
        [T.introMelody,  168, ease.outCubic],
        [T.introLayer2,  196, ease.inOutSine],
        [T.v1aDrop - 0.35, 246, ease.inOutCubic],
        [T.v1aDrop + 0.22, 218, ease.outExpo],      // Crisp Verse 1A drop recoil
        [T.v1aLine2,     224, ease.inOutSine],
        [T.v1aLine3 - 0.35, 218],
        [T.v1aLine3 + 0.25, 266, snap],             // Close-up for carving into facets!
        [T.v1aMotto1 - 0.15, 262],
        [T.v1aMotto1 + 0.18, 248, ease.outExpo],    // 1st 「もっと」
        [T.v1aMotto2,    266, snap],                // 2nd 「もっと」
        [T.v1aMotto3,    286, snap],                // 3rd 「もっと」 peak!
        [DUR,            235, ease.inOutCubic],     // Exact handoff to ch02_v1b_pre1!
      ]) * U;
  
      const heartYaw = tween(t, [
        [0.0,            -0.28],
        [T.introMelody,   0.00, ease.outCubic],
        [T.introLayer2,   0.38, ease.inOutSine],
        [T.v1aDrop,       0.00, ease.inOutCubic],
        [T.v1aLine2,     -0.26, ease.inOutSine],
        [T.v1aLine3,      0.24, ease.inOutSine],
        [T.v1aMotto1,    -0.08, ease.inOutSine],
        [T.v1aMotto3,     0.12, ease.inOutSine],
        [DUR,             0.00, ease.inOutCubic],   // Exact handoff yaw=0!
      ]);
  
      const heartPitch = Math.sin(t * 0.65) * 0.08 * (1 - seg(t, DUR - 1.2, DUR));
      const heartRoll = shR * 0.45 * (1 - seg(t, DUR - 0.8, DUR));
  
      // Facet-by-facet crystallization across pure visual Intro (0 → 1.0 by 23s!)
      const heartFill = tween(t, [
        [0.0,             0.00],                    // Begins as stark floating monochrome wireframe!
        [T.introMelody,   0.00],
        [T.introLayer2,   0.52, ease.inOutCubic],   // Lower half crystallizes into solid ash-silver facets
        [T.v1aDrop - 0.4, 1.00, ease.inOutCubic],   // 100% solid sculpted low-poly heart on Verse 1A drop!
        [DUR,             1.00],
      ]);
  
      // Carved scars etched across the facets during 「身体中に 刻みつけよう」 (fades gracefully at Motto end)
      const carveScars = seg(t, T.v1aLine3 + 0.10, T.v1aMotto1 - 0.25) * (1 - seg(t, DUR - 1.5, DUR));
  
      const gridAlpha = tween(t, [
        [0.0,            0.16],
        [T.introMelody,  0.34, ease.outCubic],
        [T.introLayer2,  0.50, ease.inOutSine],
        [T.v1aDrop,      0.44],
        [T.v1aLine2,     0.28, ease.inOutSine],
        [T.v1aLine3,     0.42, ease.inOutSine],
        [DUR,            0.46, ease.inOutCubic],    // Exact handoff gridAlpha=0.46!
      ]);
  
      // ── 1. Pure Monochrome MARETU Stage (96% Black / Charcoal / Ash-Silver / Bone!) ──
      ctx.save();
      drawMaretuStageBg(ctx, W, H, U, {
        monochrome: true,
        ashGlow: 0.14 + bp * 0.14 + seg(t, T.introLayer2, T.v1aDrop) * 0.06,
        cx: heartCx + shX, cy: heartCy + shY,
        gridAlpha,
        gridTravel: t * (t < T.introLayer2 ? 1.4 : 2.8),
        gridRoll: heartRoll,
        gridPitch: 0.03,
        checkerPulse: bp * 0.7,
        crosshairAlpha: 0.55 + seg(t, T.introMelody, T.v1aDrop) * 0.25,
      });
  
      // ── 2. MARETU Iconic Monochrome Concentric Surgical / Revolver Rings (Intro + Motto Escalation!) ──
      const ringAlpha = Math.max(
        win(t, T.introMelody - 0.2, T.v1aDrop + 0.6, 0.8, 0.9) * 0.85,
        win(t, T.v1aMotto1 - 0.4, DUR - 0.04, 0.5, 0.9) * 0.78,
      );
      if (ringAlpha > 0.01) {
        drawMaretuRings(ctx, heartCx + shX, heartCy + shY, U, {
          time: t, beatPulse: bp,
          radius: lerp(300, 385, seg(t, T.introLayer2, T.v1aDrop)),
          chambers: 6,
          spin: t >= T.v1aMotto1 ? 0.55 : (t >= T.introLayer2 ? 0.34 : 0.18),
          ringCount: 3,
          alpha: ringAlpha,
          crimsonPin: t >= T.v1aMotto2, // Single subtle pin mark on 2nd 「もっと」!
        });
      }
  
      // ── 3. Intro Quiet Silver ECG Horizon (0..23.48s) ──
      const introEcg = (1 - seg(t, T.v1aDrop - 0.2, T.v1aDrop + 0.5)) * 0.72;
      if (introEcg > 0.01) {
        drawPulseHorizon(ctx, W, H, U, {
          y: heartCy, time: t,
          energy: clamp(au.rms * 1.15 + 0.08),
          monochrome: true,
          alpha: introEcg,
        });
      }
  
      // ── 4. Verse 1A Line 1: Braided Twin Heartbeat Strands (「絡めた鼓動 捧げたもの」) ──
      const braidAlpha = win(t, T.v1aPickup - 0.1, T.v1aLine2 + 0.2, 0.55, 0.65);
      if (braidAlpha > 0.01) {
        drawBraidedHeartbeat(ctx, W, H, U, {
          time: t, energy: clamp(au.rms * 1.25),
          cy: heartCy,
          braidTight: ease.inOutCubic(seg(t, T.v1aDrop, T.v1aLine2 - 0.5)),
          crimsonThread: 0.45, // One razor-thin muted crimson pulse thread intertwined with silver!
          alpha: braidAlpha,
        });
      }
  
      // ── 5. Verse 1A Line 2: Orbiting Monochrome Memory Dust (「忘れないよ あの記憶も」) ──
      const memAlpha = win(t, T.v1aLine2 - 0.3, T.v1aLine3 + 0.3, 0.6, 0.6);
      if (memAlpha > 0.01) {
        const mCam = createCam3D({ W, H, pos: [0, 0.4, 5.2], target: [0, 0, 0], fov: 1.15, cx: heartCx, cy: heartCy });
        drawParticleField3D(ctx, W, H, U, mCam, {
          count: 540, mode: 'embers', progress: t - T.v1aLine2 + 2.0,
          beatPulse: bp * 0.4, crimsonFrac: 0.0, alpha: memAlpha * 0.72, seed: 101,
        });
      }
  
      // ── 6. Hero 24-Facet Monochrome Low-Poly Heart ──
      const echoRings = t >= T.v1aMotto1 ? 4 : (t >= T.introLayer2 ? 3 : 2);
      drawLowPolyHeart3D(ctx, W, H, U, HEART_MESH, {
        cx: heartCx + shX, cy: heartCy + shY,
        scale: heartScale, yaw: heartYaw, pitch: heartPitch, roll: heartRoll,
        split: 0, explode: 0, fillLevel: heartFill,
        crimsonMix: 0, monochrome: true,
        carveScars,
        echoRings, echoPhase: (t * (t >= T.v1aMotto1 ? 1.1 : 0.45)) % 1,
        beatScale: 1 + lubDub, alpha: 1,
      });
  
      // ── 7. Monochrome Angular Heart Shockwaves on Drops & 「もっと」 Strikes! ──
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.v1aDrop, t, 1.0, { monochrome: true });
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.v1aMotto1, t, 0.85, { monochrome: true });
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.v1aMotto2, t, 0.85, { monochrome: true });
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.v1aMotto3, t, 0.95, { monochrome: true });
  
      // ── 8. Pure Japanese Mincho Subtitles (ZERO Intro Title/Credits — Starts Strictly at 23.07s!) ──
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
          text: shown,
          y: H * 0.855, reveal: 1,
          alpha: win(t, T.v1aMotto1, DUR - 0.25, 0.12, 0.30),
          size: copyT >= T.v1aMotto3 ? 68 : (copyT >= T.v1aMotto2 ? 64 : 60),
          track: 16, slash: seg(t, T.v1aMotto1, T.v1aMotto3 + 0.35),
          monochrome: true,
        });
      }
  
      // Minimalist monochrome timestamp anchor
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
