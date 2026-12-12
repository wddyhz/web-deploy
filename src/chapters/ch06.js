// Auto-extracted v2 deterministic renderer for ch06_outro
import {
    clamp, lerp, seg, win, ease, snap, tween, shake,
    stageSize, setupCanvas, loadFonts,
  } from '../motion.js';
  import { DUR, GLOBAL_OFFSET, T } from './ch06-timeline.js';
  import { loadAudioEnv, sampleAudio } from '../shared/audio-env.js';
  import {
    PAL, createCam3D, drawParticleField3D, drawPulseHorizon,
    drawMinchoHorizontal,
  } from '../shared/kinetic3d.js';
  import {
    buildLowPolyHeartMesh, drawMaretuStageBg, drawLowPolyHeart3D,
    drawPolyHeartShockwave,
  } from '../shared/maretu-heart.js';
  import {
    drawRainPondRipples3D, drawPlayhouseRoom3D, drawSeveredClockface,
    drawEclipseMerger, drawInfinityCorridor3D, drawNestedSpecimenVault3D,
  } from '../shared/maretu-scenes.js';

export const META = {"key": "ch06", "id": "ch06_outro", "label": "Ch.06 尾奏闪回 · 落版", "globalStart": 187.55, "dur": 31.55};

export function createRenderer(ctx, W, H, HEART_MESH) {
  function renderFrame(t, frame = {}) {
      const globalT = GLOBAL_OFFSET + t;
      const au = sampleAudio(globalT);
      const U = Math.min(W, H) / 1080;
  
      const inSilentHold = t >= T.creditsIn;
      const bp = inSilentHold ? 0 : clamp(au.low * 0.55 + au.rms * 0.25, 0, 0.90);
      const hitTimes = [T.surgeStart, T.surgeStart + 2.0, T.surgeStart + 4.0, T.surgeStart + 6.0, T.surgePeak];
      const [shX, shY, shR] = inSilentHold ? [0, 0, 0] : shake(t, hitTimes, 9.5 * U, 0.20, 184);
  
      const settle = ease.inOutCubic(seg(t, T.decayStart, T.titleIn + 1.0));
      const gridAlpha = tween(t, [
        [0.0,              0.18],                    // Exact ch05 end gridAlpha=0.18!
        [T.surgeStart,     0.42, ease.outCubic],
        [T.decayStart,     0.32],
        [T.creditsIn,      0.14, ease.inOutCubic],
        [DUR,              0.14],
      ]);
  
      // ── 1. Pure Monochrome Obsidian-Charcoal MARETU Stage (98% Monochrome!) ──
      ctx.save();
      drawMaretuStageBg(ctx, W, H, U, {
        monochrome: true,
        ashGlow: lerp(0.15 + bp * 0.14, 0.20, settle),
        cx: W * 0.5 + shX, cy: H * 0.46 + shY,
        gridAlpha,
        gridTravel: inSilentHold ? T.creditsIn * 1.3 : t * (t >= T.surgeStart && t < T.decayStart ? 4.4 : 1.1),
        gridRoll: shR * 0.35 * (1 - settle),
        gridPitch: 0.03,
        checkerPulse: bp * 0.55,
        crosshairAlpha: lerp(0.32, 0.34, settle),
      });
  
      // ── 2. STAGE 6A (0.00–8.10s · Quiet Aftermath): Seamless Mirror Pond Rain Ripples & Drifting Ash Snow (NO bouncy heart!) ──
      const quietPond = win(t, -0.5, T.surgeStart + 0.55, 0.01, 0.70);
      if (quietPond > 0.01) {
        drawRainPondRipples3D(ctx, W, H, U, { time: t + 3.19, alpha: quietPond * 0.85 });
      }
  
      // Quiet silver ash embers continuing smoothly from Ch.05 end through closing credits hold!
      const eCam = createCam3D({ W, H, pos: [0, 0, 5.0], target: [0, 0, 0], fov: 1.15, cx: W * 0.5, cy: H * 0.48 });
      drawParticleField3D(ctx, W, H, U, eCam, {
        count: 380, mode: 'embers', progress: t + 3.19,
        beatPulse: bp * 0.15, crimsonFrac: 0.0,
        alpha: lerp(0.72, 0.34, settle), seed: 606,
      });
  
      // ── 3. STAGE 6B (8.10–18.55s · Hidden Final Surge): Rapid Monochrome Flashback Montage of the Whole Song's Motifs! ──
      // Flash 1 (8.10–10.10s): Playhouse Room & Swinging Lamp
      const m1 = win(t, T.surgeStart - 0.15, T.surgeStart + 2.25, 0.30, 0.35);
      if (m1 > 0.01) {
        drawPlayhouseRoom3D(ctx, W, H, U, { progress: 1, time: t * 1.4, zoomIn: 0.45, beatPulse: bp, alpha: m1 });
      }
      // Flash 2 (10.10–12.10s): Severed Monochrome Gothic Clockface
      const m2 = win(t, T.surgeStart + 1.95, T.surgeStart + 4.25, 0.30, 0.35);
      if (m2 > 0.01) {
        drawSeveredClockface(ctx, W, H, U, {
          cx: W * 0.5 + shX, cy: H * 0.46 + shY,
          time: t * 1.8, splitProg: seg(t, T.surgeStart + 2.4, T.surgeStart + 3.8),
          beatPulse: bp, alpha: m2,
        });
      }
      // Flash 3 (12.10–14.10s): Total Monochrome Solar Eclipse
      const m3 = win(t, T.surgeStart + 3.95, T.surgeStart + 6.25, 0.30, 0.35);
      if (m3 > 0.01) {
        const m = ease.outExpo(seg(t, T.surgeStart + 4.0, T.surgeStart + 5.1));
        drawEclipseMerger(ctx, W, H, U, { sep: 1 - m, rot: t * 1.5, corona: m, beatPulse: bp, alpha: m3 });
      }
      // Flash 4 (14.10–16.30s): 3D Infinity (∞) + Nested Specimen Vault
      const m4 = win(t, T.surgeStart + 5.95, T.surgePeak + 0.15, 0.30, 0.45);
      if (m4 > 0.01) {
        drawInfinityCorridor3D(ctx, W, H, U, { time: t * 1.3, travel: t * 2.1, echoes: 3, beatPulse: bp, alpha: m4 * 0.85 });
        drawNestedSpecimenVault3D(ctx, W, H, U, {
          cx: W * 0.5, cy: H * 0.46, closeProg: 1.0, yaw: t * 0.9, pitch: 0.22, alpha: m4 * 0.72,
        });
      }
  
      // ── 4. FINAL PEAK & TRANQUIL MUSEUM CLOSING CARD (16.10–31.55s): Scarred Heart Emerges → 100% STILL (ZERO Jitter!) ──
      const heartIn = ease.outExpo(seg(t, T.surgePeak - 0.95, T.surgePeak - 0.05));
      const heartCy = H * tween(t, [
        [0.0,             0.46],
        [T.decayStart,    0.46],
        [T.titleIn + 0.8, 0.375, ease.inOutCubic],
        [DUR,             0.375],
      ]);
      const heartScale = tween(t, [
        [0.0,             240],
        [T.surgePeak,     280, snap],
        [T.decayStart + 0.6, 218, ease.outCubic],
        [T.titleIn + 1.0, 162, ease.inOutCubic],
        [DUR,             162],
      ]) * U;
      const heartSplit = tween(t, [
        [0.0,             0.00],
        [T.surgePeak - 0.04, 0.00],
        [T.surgePeak + 0.24, 0.32, ease.outBack],
        [T.titleIn + 0.6, 0.00, ease.inOutCubic],
        [DUR,             0.00],
      ]);
      const heartExplode = tween(t, [
        [0.0,             0.00],
        [T.surgePeak - 0.04, 0.00],
        [T.surgePeak + 0.28, 0.46, ease.outExpo],
        [T.decayStart + 1.8, 0.00, ease.inOutCubic],
        [DUR,             0.00],
      ]);
      const peakGlint = win(t, T.surgePeak - 0.05, T.decayStart + 1.5, 0.12, 1.4);
      const crackProg = clamp(seg(t, T.surgePeak - 0.05, T.surgePeak + 0.45) * 0.92);
  
      // Calm tranquil monochrome flatline emerging smoothly beneath the final scarred heart
      const ecgAlpha = ease.inOutCubic(seg(t, T.decayStart, T.titleIn + 0.4)) * 0.42;
      if (ecgAlpha > 0.01) {
        drawPulseHorizon(ctx, W, H, U, {
          y: H * 0.615, time: GLOBAL_OFFSET + t,
          energy: clamp(au.rms * 0.7) * (1 - ease.inOutCubic(seg(t, T.decayStart + 1.2, T.creditsIn))),
          flatline: ease.inOutCubic(seg(t, T.decayStart + 1.2, T.creditsIn)),
          monochrome: true, alpha: ecgAlpha,
        });
      }
  
      if (heartIn > 0.01) {
        drawLowPolyHeart3D(ctx, W, H, U, HEART_MESH, {
          cx: W * 0.5 + shX, cy: heartCy + shY,
          scale: heartScale,
          yaw: lerp(-0.18, 0, settle), pitch: 0, roll: shR * 0.35 * (1 - settle),
          split: heartSplit, explode: heartExplode,
          spinTime: Math.max(0, t - T.surgePeak) * 0.85,
          crackProg,
          crackColor: peakGlint > 0.2 ? PAL.crimson : '#141720',
          fillLevel: 1.0, crimsonMix: 0,
          monochrome: peakGlint < 0.35,
          echoRings: 0,
          beatScale: 1.0, // 100% STILL & SERENE — ZERO twitching!
          alpha: heartIn,
        });
      }
  
      drawPolyHeartShockwave(ctx, W * 0.5, H * 0.46, U, T.surgePeak, t, 1.25, { monochrome: false });
  
      // ── 5. GRACEFUL MUSEUM CLOSING CREDITS PLATE (D11) ──
      const titleRev = ease.outCubic(seg(t, T.titleIn, T.titleIn + 1.45));
      const titleAlpha = ease.outCubic(seg(t, T.titleIn, T.titleIn + 1.15));
      if (titleAlpha > 0.01) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: 'あいしていたのに',
          y: H * 0.725, reveal: titleRev, alpha: titleAlpha,
          size: 68, track: 22, slash: seg(t, T.titleIn + 0.55, T.titleIn + 1.85),
          monochrome: true, accentColor: 'rgba(216, 222, 234, 0.62)',
        });
      }
      const credAlpha = ease.outCubic(seg(t, T.creditsIn - 0.15, T.creditsIn + 1.10));
      if (credAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = credAlpha;
        ctx.font = `300 ${26 * U}px "NotoSerifLocal", "FanWunMingL", serif`;
        ctx.fillStyle = 'rgba(202, 208, 220, 0.86)';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('Music & Lyrics: MARETU   /   Vocal: 初音ミク', W * 0.5, H * 0.835 + (1 - credAlpha) * 10 * U);
        ctx.restore();
      }
  
      const tsAlpha = 0.38 * (1 - ease.outCubic(seg(t, T.titleIn, T.creditsIn + 0.6)));
      if (tsAlpha > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(184, 192, 207, ${tsAlpha})`;
        ctx.font = `400 ${12.5 * U}px "ConsolaLocal", monospace`;
        ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
        const mm = String(Math.floor(globalT / 60)).padStart(2, '0');
        const ss = (globalT % 60).toFixed(2).padStart(5, '0');
        ctx.fillText(`${mm}:${ss}  ·  184 BPM`, W - 44 * U, H - 28 * U);
        ctx.restore();
      }
      ctx.restore();
    }

  return renderFrame;
}
