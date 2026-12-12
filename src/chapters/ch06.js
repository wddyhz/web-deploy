// Auto-extracted v2 deterministic renderer for ch06_outro
import {
    clamp, lerp, seg, win, ease, tween, shake,
    stageSize, setupCanvas, loadFonts,
  } from '../motion.js';
  import { DUR, GLOBAL_OFFSET, T } from './ch06-timeline.js';
  import { loadAudioEnv, sampleAudio } from '../shared/audio-env.js';
  import {
    createCam3D, drawParticleField3D, drawPulseHorizon,
    drawMinchoHorizontal,
  } from '../shared/kinetic3d.js';
  import {
    buildLowPolyHeartMesh, drawMaretuStageBg, drawPolyHeartShockwave,
  } from '../shared/maretu-heart.js';
  import {
    cleanScene, drawRainPondRipples3D, drawPlayhouseRoom3D,
    drawClockworkHorizon3D, drawEclipseMerger, drawInfinityCorridor3D,
    drawFallenBrokenHeartEnding,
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
        [T.decayStart,     0.28],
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
  
      // ── 2. STAGE 6A (0.00–8.06s · Quiet Aftermath): Seamless Mirror Pond Rain Ripples & Drifting Ash (Zero Overlap!) ──
      const quietPond = cleanScene(t, -1.0, T.surgeStart - 0.04, 0.01, 0.38);
      if (quietPond > 0.01) {
        drawRainPondRipples3D(ctx, W, H, U, { time: t + 3.19, alpha: quietPond * 0.85 });
      }
  
      const eCam = createCam3D({ W, H, pos: [0, 0, 5.0], target: [0, 0, 0], fov: 1.15, cx: W * 0.5, cy: H * 0.48 });
      drawParticleField3D(ctx, W, H, U, eCam, {
        count: 380, mode: 'embers', progress: t + 3.19,
        beatPulse: bp * 0.15, crimsonFrac: 0.0,
        alpha: lerp(0.72, 0.32, settle), seed: 606,
      });
  
      // ── 3. STAGE 6B (8.10–16.85s · Hidden Final Surge): Clean Non-Overlapping Monochrome Flashback Montage! ──
      // Flash 1 (8.10–10.06s): Playhouse Room & Swinging Lamp
      const m1 = cleanScene(t, T.surgeStart + 0.02, T.surgeStart + 1.96, 0.18, 0.18);
      if (m1 > 0.01) {
        drawPlayhouseRoom3D(ctx, W, H, U, { progress: 1, time: t * 1.4, zoomIn: 0.45, beatPulse: bp, alpha: m1 });
      }
      // Flash 2 (10.10–12.06s): Full-Width Interlocking Clockwork Hall
      const m2 = cleanScene(t, T.surgeStart + 2.02, T.surgeStart + 3.96, 0.18, 0.18);
      if (m2 > 0.01) {
        drawClockworkHorizon3D(ctx, W, H, U, {
          time: t * 1.6, splitProg: seg(t, T.surgeStart + 2.3, T.surgeStart + 3.7), beatPulse: bp, alpha: m2,
        });
      }
      // Flash 3 (12.10–14.06s): Total Monochrome Solar Eclipse
      const m3 = cleanScene(t, T.surgeStart + 4.02, T.surgeStart + 5.96, 0.18, 0.18);
      if (m3 > 0.01) {
        const m = ease.outExpo(seg(t, T.surgeStart + 4.05, T.surgeStart + 5.15));
        drawEclipseMerger(ctx, W, H, U, { sep: 1 - m, rot: t * 1.5, corona: m, beatPulse: bp, alpha: m3 });
      }
      // Flash 4 (14.10–16.70s): Full-Bleed Sculptural 3D Infinity (∞) Corridor
      const m4 = cleanScene(t, T.surgeStart + 6.02, T.surgePeak - 0.45, 0.18, 0.24);
      if (m4 > 0.01) {
        drawInfinityCorridor3D(ctx, W, H, U, { time: t * 1.3, travel: t * 2.1, echoes: 3, beatPulse: bp, alpha: m4 });
      }
  
      // ── 4. PERMANENTLY SHATTERED BROKEN-HEART ENDING (16.85–31.55s): NEVER Heals Back Together! ──
      // Shards burst cleanly at the final peak (17.25s), then fall gently under gravity to rest permanently scattered
      // across the silent horizontal flatline (y = 0.615H) beneath an empty hollow wireframe ghost of the heart!
      const horizonY = H * 0.615;
      const ecgAlpha = ease.inOutCubic(seg(t, T.surgePeak + 0.1, T.decayStart + 1.2)) * 0.44;
      if (ecgAlpha > 0.01) {
        drawPulseHorizon(ctx, W, H, U, {
          y: horizonY, time: GLOBAL_OFFSET + t,
          energy: clamp(au.rms * 0.7) * (1 - ease.inOutCubic(seg(t, T.decayStart + 0.8, T.creditsIn))),
          flatline: ease.inOutCubic(seg(t, T.decayStart + 0.8, T.creditsIn)),
          monochrome: true, alpha: ecgAlpha,
        });
      }
  
      const brokenAlpha = ease.outCubic(seg(t, T.surgePeak - 0.35, T.surgePeak + 0.05));
      if (brokenAlpha > 0.01) {
        const fallProg = seg(t, T.surgePeak + 0.35, T.titleIn + 1.10);
        const peakGlint = win(t, T.surgePeak - 0.05, T.decayStart + 1.6, 0.12, 1.5);
        drawFallenBrokenHeartEnding(ctx, W, H, U, HEART_MESH, {
          fallProg,
          horizonY,
          cx: W * 0.5 + shX * (1 - settle),
          cyStart: H * 0.41 + shY * (1 - settle),
          scale: 245,
          peakGlint,
          alpha: brokenAlpha,
        });
      }
  
      drawPolyHeartShockwave(ctx, W * 0.5, H * 0.41, U, T.surgePeak, t, 1.25, { monochrome: false });
  
      // ── 5. GRACEFUL MUSEUM CLOSING CREDITS PLATE (D11) ──
      const titleRev = ease.outCubic(seg(t, T.titleIn, T.titleIn + 1.45));
      const titleAlpha = ease.outCubic(seg(t, T.titleIn, T.titleIn + 1.15));
      if (titleAlpha > 0.01) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: 'あいしていたのに',
          y: H * 0.735, reveal: titleRev, alpha: titleAlpha,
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
        ctx.fillText('Music & Lyrics: MARETU   /   Vocal: 初音ミク', W * 0.5, H * 0.845 + (1 - credAlpha) * 10 * U);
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
