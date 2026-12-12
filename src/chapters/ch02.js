// Auto-extracted deterministic renderer module for ch02_v1b_pre1 (43.35s..75.95s)
import {
    clamp, lerp, seg, win, ease, snap, glide, spring, tween, shake,
    stageSize, setupCanvas, loadFonts,
  } from '../motion.js';
  import { DUR, GLOBAL_OFFSET, T, BEAT, BAR } from './ch02-timeline.js';
  import { loadAudioEnv, sampleAudio } from '../shared/audio-env.js';
  import {
    createCam3D, drawParticleField3D, drawPulseHorizon,
    drawMinchoHorizontal, drawMinchoVerticalPlate,
  } from '../shared/kinetic3d.js';
  import {
    buildLowPolyHeartMesh, drawMaretuStageBg, drawLowPolyHeart3D,
    drawPolyHeartShockwave, drawMaretuRings, drawClosingCage,
  } from '../shared/maretu-heart.js';

export const META = {"key":"ch02","id":"ch02_v1b_pre1","label":"Ch.02 主歌 1B · 预副歌 1","globalStart":43.35,"dur":32.6};

export function createRenderer(ctx, W, H, HEART_MESH) {
  function renderFrame(t, frame = {}) {
      const copyT = frame.frameTime ?? t;
      const globalT = GLOBAL_OFFSET + t;
      const au = sampleAudio(globalT);
      const U = Math.min(W, H) / 1080;
  
      const bp = clamp(au.low * 0.68 + au.beatPulse * 0.42, 0, 1.08);
      const lubDub = (Math.exp(-au.beatFrac * 7.5) * 0.058 + Math.exp(-Math.max(0, au.beatFrac - 0.24) * 10) * 0.030)
        * (t >= T.pre1Line2 + 3.0 ? 0.55 : 1.0);
  
      const hitTimes = [T.v1bLine1 + 0.40, T.v1bLine2 + 0.20, T.fusionHit, T.v1bMotto1, T.v1bMotto2, T.v1bMotto3, T.pre1Line2];
      const [shX, shY, shR] = shake(t, hitTimes, 9.5 * U, 0.20, 184);
  
      // ══ SEAMLESS HANDOFF FROM CH.01 (cx=0.50W, cy=0.46H, scale=235U) → TO CH.03 (cx=0.50W, cy=0.46H, scale=215U!) ══
      const heartCx = W * tween(t, [
        [0.0,               0.50],
        [T.pre1Line1 - 0.4, 0.50],
        [T.pre1Line1 + 0.35,0.59, ease.inOutCubic], // Shifts right for 「終わってしまう前に」 vertical editorial plate!
        [T.pre1Line2 - 0.45,0.59],
        [T.pre1Line2 + 0.35,0.50, ease.inOutCubic], // Centers cleanly for 「乾ききった おままごと」 → Ch.03!
        [DUR,               0.50],
      ]);
      const heartCy = H * tween(t, [
        [0.0,               0.46],
        [T.pre1Line1 + 0.35,0.48, ease.inOutCubic],
        [T.pre1Line2 + 0.35,0.46, ease.inOutCubic],
        [DUR,               0.46],
      ]);
  
      const heartScale = tween(t, [
        [0.0,               235],
        [T.v1bLine1 + 0.6,  220, ease.outCubic],
        [T.v1bLine2 + 0.5,  248, ease.inOutCubic],
        [T.v1bLine3 + 0.4,  196, ease.inOutCubic],  // Scales down slightly while twin heart emerges!
        [T.fusionHit,       268, snap],             // Collides & blooms on 「ひとつになろう」 fusion!
        [T.v1bMotto1,       244, ease.outCubic],
        [T.v1bMotto2,       266, snap],
        [T.v1bMotto3,       288, snap],
        [T.pre1Line1 + 0.3, 224, glide],
        [T.pre1Line2 + 0.4, 242, ease.inOutSine],
        [DUR,               215, ease.inOutCubic],  // EXACT ch03_chorus1 t=0 scale (215U)!
      ]) * U;
  
      const heartYaw = tween(t, [
        [0.0,               0.00],
        [T.v1bLine2,       -0.22, ease.inOutSine],
        [T.v1bLine3,        0.18, ease.inOutSine],
        [T.fusionHit,       0.00, ease.outExpo],
        [T.v1bMotto3,      -0.20, ease.inOutSine],
        [T.pre1Line1 + 0.4, 0.24, ease.inOutSine],
        [T.pre1Line2 + 0.5, 0.00, ease.inOutCubic],
        [DUR,               0.00],                  // EXACT ch03_chorus1 t=0 yaw=0!
      ]);
  
      // Smoothly blend the final 0.8s into ch03's exact opening mood (subtle crimson glow + ECG horizon!)
      const ch03Bridge = ease.inOutCubic(seg(t, DUR - 1.15, DUR));
      const heartPitch = Math.sin(t * 0.72) * 0.08 * (1 - ch03Bridge);
      const heartRoll = shR * 0.42 * (1 - ch03Bridge);
  
      // Twin Heart Separation for 「ひとつになろう 身も心も」 (splits out symmetrically & slams into 1!)
      const twinSep = win(t, T.v1bLine3 - 0.1, T.fusionHit + 0.05, 0.95, 0.22, ease.inOutCubic);
      const twinOffset = twinSep * 225 * U;
  
      // Desiccation (chalk-dry brittle cracks) during 「乾ききった おままごと」, settling smoothly into ch03!
      const desiccate = win(t, T.pre1Line2, DUR - 0.15, 1.4, 0.85, ease.inOutCubic);
      const crackProg = win(t, T.pre1Line1 + 0.4, T.pre1Line2 + 1.8, 1.2, 0.9) * 0.55;
  
      const gridAlpha = tween(t, [
        [0.0,               0.46],
        [T.v1bLine2,        0.54],
        [T.v1bLine3,        0.36],
        [T.v1bMotto1,       0.58],
        [T.pre1Line1,       0.32],
        [T.pre1Line2,       0.26],
        [DUR,               0.46, ease.inOutCubic], // EXACT ch03_chorus1 t=0 gridAlpha=0.46!
      ]);
  
      // ── 1. Monochrome MARETU Stage (95% Black / Charcoal / Silver, bridging cleanly in last 1.1s to Ch.03!) ──
      ctx.save();
      drawMaretuStageBg(ctx, W, H, U, {
        monochrome: ch03Bridge < 0.35,
        ashGlow: 0.15 + bp * 0.14,
        crimsonGlow: lerp(0.02, 0.14 + bp * 0.26, ch03Bridge),
        cx: heartCx + shX, cy: heartCy + shY,
        gridAlpha,
        gridTravel: t * (t >= T.pre1Line2 ? 1.8 : (t >= T.v1bMotto1 ? 4.4 : 3.0)),
        gridRoll: heartRoll,
        gridPitch: 0.03,
        checkerPulse: bp * 0.72,
        crosshairAlpha: 0.62 * (1 - ch03Bridge),
      });
  
      // ── 2. MARETU Concentric Revolver / Surgical Rings (Line 2 Possessive Ring & Motto Surge!) ──
      const ringAlpha = Math.max(
        win(t, T.v1bLine2 - 0.3, T.v1bLine3 + 0.3, 0.55, 0.55) * 0.86,
        win(t, T.v1bMotto1 - 0.3, T.pre1Line1 + 0.3, 0.45, 0.55) * 0.82,
      );
      if (ringAlpha > 0.01) {
        drawMaretuRings(ctx, heartCx + shX, heartCy + shY, U, {
          time: t, beatPulse: bp,
          radius: t >= T.v1bMotto1 ? 370 : 320,
          chambers: 8,
          spin: t >= T.v1bMotto1 ? -0.62 : 0.38,
          ringCount: 3,
          alpha: ringAlpha,
          crimsonPin: t >= T.v1bMotto2,
        });
      }
  
      // ── 3. Dry Ash Dust Particles during 「乾ききった おままごと」 ──
      const dryAshAlpha = win(t, T.pre1Line2 - 0.2, DUR - 0.3, 0.8, 0.8);
      if (dryAshAlpha > 0.01) {
        const dCam = createCam3D({ W, H, pos: [0, 0, 5.2], target: [0, 0, 0], fov: 1.15, cx: heartCx, cy: heartCy });
        drawParticleField3D(ctx, W, H, U, dCam, {
          count: 640, mode: 'embers', progress: t - T.pre1Line2 + 1.0,
          beatPulse: bp * 0.2, crimsonFrac: 0.0, alpha: dryAshAlpha * 0.72, seed: 202,
        });
      }
  
      // ── 4. Seamless Bridge ECG Horizon Rising into Ch.03 Opening Frame! ──
      if (ch03Bridge > 0.01) {
        drawPulseHorizon(ctx, W, H, U, {
          y: heartCy, time: t,
          energy: clamp(au.rms * 1.1 + 0.14),
          crimsonMix: ch03Bridge,
          alpha: ch03Bridge * 0.85,
        });
      }
  
      // ── 5. Hero Monochrome Low-Poly Heart (plus Twin Wireframe Heart during 「ひとつになろう」!) ──
      if (twinSep > 0.01) {
        // Second hollow bone-white wireframe heart rushing in from the left to fuse!
        drawLowPolyHeart3D(ctx, W, H, U, HEART_MESH, {
          cx: heartCx - twinOffset + shX, cy: heartCy + shY,
          scale: heartScale * 0.94, yaw: -heartYaw - 0.25, pitch: -heartPitch, roll: -0.06 * twinSep,
          split: 0, explode: 0, fillLevel: 0.0,
          crimsonMix: 0, monochrome: true,
          echoRings: 1, echoPhase: (t * 0.7) % 1,
          beatScale: 1 + lubDub, alpha: clamp(twinSep * 1.4, 0, 0.92),
        });
      }
  
      drawLowPolyHeart3D(ctx, W, H, U, HEART_MESH, {
        cx: heartCx + twinOffset + shX, cy: heartCy + shY,
        scale: heartScale, yaw: heartYaw, pitch: heartPitch, roll: heartRoll,
        split: 0, explode: 0, fillLevel: 1.0,
        crimsonMix: 0, monochrome: ch03Bridge < 0.6,
        crackProg, desiccate,
        echoRings: t >= T.v1bMotto1 && t < T.pre1Line1 ? 4 : 2,
        echoPhase: (t * (t >= T.v1bMotto1 && t < T.pre1Line1 ? 1.05 : 0.45)) % 1,
        beatScale: 1 + lubDub, alpha: 1,
      });
  
      // ── 6. Closing Monochrome Architectural Cage Bars (「逃がさないよ / とられたくないよ」) ──
      const cageAlpha = win(t, T.v1bLine1 - 0.1, T.v1bLine3 + 0.35, 0.55, 0.60);
      if (cageAlpha > 0.01) {
        const clampProg = clamp(seg(t, T.v1bLine1, T.v1bLine2 + 0.8) * 0.85 + seg(t, T.v1bLine2, T.v1bLine3 - 0.4) * 0.15);
        drawClosingCage(ctx, W, H, U, {
          cx: heartCx + shX, cy: heartCy + shY,
          clampProg: clampProg * (1 - seg(t, T.v1bLine3 - 0.35, T.v1bLine3 + 0.25)),
          beatPulse: bp, alpha: cageAlpha,
        });
      }
  
      // ── 7. Crisp Monochrome Shockwaves on Fusion & 「もっと」 Strikes! ──
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.fusionHit, t, 1.0, { monochrome: true });
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.v1bMotto1, t, 0.82, { monochrome: true });
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.v1bMotto2, t, 0.82, { monochrome: true });
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.v1bMotto3, t, 0.92, { monochrome: true });
  
      // ── 8. Pure Japanese Mincho Subtitles (Monochrome Silver Accent Rules!) ──
      if (copyT >= T.v1bLine1 && copyT < T.v1bLine2 - 0.15) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: '逃がさないよ　あなたのこと',
          y: H * 0.855, reveal: seg(t, T.v1bLine1, T.v1bLine1 + 0.72),
          alpha: win(t, T.v1bLine1, T.v1bLine2 - 0.15, 0.16, 0.22),
          size: 58, track: 12, slash: seg(t, T.v1bLine1 + 0.18, T.v1bLine1 + 0.90),
          monochrome: true,
        });
      } else if (copyT >= T.v1bLine2 && copyT < T.v1bLine3 - 0.15) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: 'とられたくないよ　私のもの',
          y: H * 0.855, reveal: seg(t, T.v1bLine2, T.v1bLine2 + 0.78),
          alpha: win(t, T.v1bLine2, T.v1bLine3 - 0.15, 0.16, 0.22),
          size: 56, track: 11, slash: seg(t, T.v1bLine2 + 0.18, T.v1bLine2 + 0.95),
          monochrome: true,
        });
      } else if (copyT >= T.v1bLine3 && copyT < T.v1bMotto1 - 0.15) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: 'ひとつになろう　身も心も',
          y: H * 0.855, reveal: seg(t, T.v1bLine3, T.v1bLine3 + 0.75),
          alpha: win(t, T.v1bLine3, T.v1bMotto1 - 0.15, 0.16, 0.22),
          size: 58, track: 12, slash: seg(t, T.v1bLine3 + 0.18, T.v1bLine3 + 0.92),
          monochrome: true,
        });
      } else if (copyT >= T.v1bMotto1 && copyT < T.pre1Line1 - 0.18) {
        const shown = copyT >= T.v1bMotto3 ? 'もっと　もっと　もっと' : (copyT >= T.v1bMotto2 ? 'もっと　もっと' : 'もっと');
        drawMinchoHorizontal(ctx, W, H, U, {
          text: shown, y: H * 0.855, reveal: 1,
          alpha: win(t, T.v1bMotto1, T.pre1Line1 - 0.18, 0.12, 0.26),
          size: copyT >= T.v1bMotto3 ? 68 : (copyT >= T.v1bMotto2 ? 64 : 60),
          track: 16, slash: seg(t, T.v1bMotto1, T.v1bMotto3 + 0.35),
          monochrome: true,
        });
      } else if (copyT >= T.pre1Line1 && copyT < T.pre1Line2 - 0.15) {
        drawMinchoVerticalPlate(ctx, U, {
          x: 78 * U, y: 132 * U, w: 280 * U, h: 806 * U,
          folio: 'CH.02 · SEVER · 01:04',
          colRight: '終わってしまう前に',
          colLeft: '終わらせよう',
          rightReveal: seg(t, T.pre1Line1, T.pre1Line1 + 0.65),
          leftReveal: seg(t, T.pre1Line1 + 0.90, T.pre1Line1 + 1.50),
          ruleProgress: seg(t, T.pre1Line1 + 0.55, T.pre1Line1 + 1.15),
          sealChar: '終',
          sealScale: spring(t - (T.pre1Line1 + 1.10), { freq: 3.2, damp: 0.66 }),
          alpha: win(t, T.pre1Line1, T.pre1Line2 - 0.15, 0.24, 0.24),
          monochrome: true,
        });
      } else if (copyT >= T.pre1Line2 && copyT < DUR - 0.45) {
        drawMinchoHorizontal(ctx, W, H, U, {
          subText: '乾ききった',
          text: copyT >= T.pre1Line2 + 1.05 ? 'おままごと' : '',
          y: H * 0.858,
          subReveal: seg(t, T.pre1Line2, T.pre1Line2 + 0.65),
          reveal: seg(t, T.pre1Line2 + 1.05, T.pre1Line2 + 1.75),
          alpha: win(t, T.pre1Line2, DUR - 0.45, 0.18, 0.55),
          size: 64, track: 16, slash: seg(t, T.pre1Line2 + 1.05, T.pre1Line2 + 1.85),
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
