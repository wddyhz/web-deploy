// Auto-extracted deterministic renderer module for ch06_outro (187.55s..219.10s)
import {
    clamp, lerp, seg, win, ease, snap, glide, spring, tween, shake,
    stageSize, setupCanvas, loadFonts,
  } from '../motion.js';
  import { DUR, GLOBAL_OFFSET, T, BEAT, BAR } from './ch06-timeline.js';
  import { loadAudioEnv, sampleAudio } from '../shared/audio-env.js';
  import {
    PAL, createCam3D, drawParticleField3D, drawPulseHorizon,
    drawMinchoHorizontal,
  } from '../shared/kinetic3d.js';
  import {
    buildLowPolyHeartMesh, drawMaretuStageBg, drawLowPolyHeart3D,
    drawPolyHeartShockwave, drawMaretuRings,
  } from '../shared/maretu-heart.js';

export const META = {"key":"ch06","id":"ch06_outro","label":"Ch.06 三段式尾奏 · 落版","globalStart":187.55,"dur":31.55};

export function createRenderer(ctx, W, H, HEART_MESH) {
  function renderFrame(t, frame = {}) {
      const copyT = frame.frameTime ?? t;
      const globalT = GLOBAL_OFFSET + t;
      const au = sampleAudio(globalT);
      const U = Math.min(W, H) / 1080;
  
      const inSilentHold = t >= T.creditsIn;
      const bp = inSilentHold ? 0 : clamp(au.low * 0.70 + au.beatPulse * 0.42, 0, 1.10);
      const lubDub = inSilentHold
        ? 0
        : (Math.exp(-au.beatFrac * 7.5) * 0.058 + Math.exp(-Math.max(0, au.beatFrac - 0.24) * 10) * 0.030)
          * (t >= T.surgeStart && t < T.decayStart ? 1.0 : 0.42 * (1 - seg(t, T.decayStart, T.creditsIn)));
  
      const hitTimes = [T.surgeStart, T.surgeMid, T.surgePeak];
      const [shX, shY, shR] = inSilentHold ? [0, 0, 0] : shake(t, hitTimes, 11 * U, 0.22, 184);
  
      // ══ EXACT HANDOFF FROM CH.05 END (cx=0.50, cy=0.48, scale=192, yaw=0, split=0.05, explode=0.04, fill=0, gridAlpha=0.22) ══
      const heartCx = W * 0.50;
      const heartCy = H * tween(t, [
        [0.0,           0.48],
        [T.surgeStart,  0.48],
        [T.decayStart,  0.47],
        [T.titleIn + 0.8, 0.375, ease.inOutCubic], // Rises serenely above the closing title plate!
        [DUR,           0.375],
      ]);
  
      const heartScale = tween(t, [
        [0.0,             192],                    // Exact ch05 end scale=192!
        [T.surgeStart - 0.3, 184, ease.inOutSine],
        [T.surgeStart + 0.22, 258, snap],          // Hidden Final Surge snaps solid & bold!
        [T.surgeMid,      248, ease.inOutSine],
        [T.surgePeak,     286, snap],              // Final -6.2 dB climax peak!
        [T.decayStart + 0.5, 224, ease.outCubic],
        [T.titleIn + 1.0, 162, ease.inOutCubic],   // Settles gracefully as museum sculpture above title!
        [DUR,             162],
      ]) * U;
  
      const heartYaw = tween(t, [
        [0.0,             0.00],
        [T.surgeStart,   -0.22, ease.inOutSine],
        [T.surgeMid,      0.30, ease.inOutSine],
        [T.surgePeak,    -0.12, ease.inOutSine],
        [T.titleIn,       0.00, ease.inOutCubic],
        [DUR,             0.00],
      ]);
  
      const settle = ease.inOutCubic(seg(t, T.decayStart, T.titleIn + 1.0));
      const heartPitch = Math.sin(t * 0.65) * 0.08 * (1 - settle);
      const heartRoll = shR * 0.48 * (1 - settle);
  
      const heartSplit = tween(t, [
        [0.0,             0.04],                   // Exact ch05 end split=0.04!
        [T.surgeStart - 0.2, 0.00, ease.outCubic],
        [T.surgePeak - 0.04, 0.00],
        [T.surgePeak + 0.24, 0.32, ease.outBack],  // Final quiet tremor split on last peak
        [T.titleIn + 0.6, 0.00, ease.inOutCubic],
        [DUR,             0.00],
      ]);
  
      const heartExplode = tween(t, [
        [0.0,             0.00],                   // Exact ch05 end explode=0.00!
        [T.surgePeak - 0.04, 0.00],
        [T.surgePeak + 0.28, 0.48, ease.outExpo],  // Brief monochrome shard halo on peak!
        [T.decayStart + 1.6, 0.00, ease.inOutCubic],
        [DUR,             0.00],
      ]);
  
      const heartFill = tween(t, [
        [0.0,             0.00],                   // Exact ch05 end fillLevel=0!
        [T.surgeStart - 0.2, 0.00],
        [T.surgeStart + 0.25, 1.00, ease.outExpo], // Snaps solid sculpted silver-gray crystal for final surge!
        [DUR,             1.00],                   // Remains solid scarred low-poly Unknown-Mother-Goose heart on closing card!
      ]);
  
      // Single razor-thin memory scar glowing faintly at final peak, then darkening to hairline ink scar on closing card!
      const peakGlint = win(t, T.surgePeak - 0.05, T.decayStart + 1.5, 0.12, 1.4);
      const crackProg = clamp(seg(t, T.surgePeak - 0.05, T.surgePeak + 0.45) * 0.92);
  
      const gridAlpha = tween(t, [
        [0.0,             0.22],                   // Exact ch05 end gridAlpha=0.22!
        [T.surgeStart + 0.2, 0.56, ease.outCubic],
        [T.decayStart,    0.48],
        [T.creditsIn,     0.14, ease.inOutCubic],  // Whisper-quiet monochrome floor beneath closing plate
        [DUR,             0.14],
      ]);
  
      // ── 1. Pure Monochrome Obsidian-Charcoal MARETU Stage (97% Monochrome — Zero Black Frames!) ──
      ctx.save();
      drawMaretuStageBg(ctx, W, H, U, {
        monochrome: true,
        ashGlow: lerp(0.18 + bp * 0.16, 0.20, settle),
        cx: heartCx + shX, cy: heartCy + shY,
        gridAlpha,
        gridTravel: inSilentHold ? T.creditsIn * 1.4 : t * (t >= T.surgeStart && t < T.decayStart ? 4.8 : 1.4),
        gridRoll: heartRoll,
        gridPitch: 0.03,
        checkerPulse: bp * 0.68,
        crosshairAlpha: lerp(0.45, 0.34, settle),
      });
  
      // ── 2. MARETU Monochrome Concentric Rings (Final Surge Halo → Fades Gently Into Museum Stillness!) ──
      const ringAlpha = win(t, T.surgeStart - 0.3, T.creditsIn + 0.4, 0.55, 2.2) * 0.88;
      if (ringAlpha > 0.01) {
        drawMaretuRings(ctx, heartCx + shX, heartCy + shY, U, {
          time: t, beatPulse: bp,
          radius: lerp(340, 395, seg(t, T.surgeStart, T.surgePeak)),
          chambers: 8,
          spin: lerp(0.68, 0.08, settle),
          ringCount: 3,
          alpha: ringAlpha,
          crimsonPin: peakGlint > 0.25,
        });
      }
  
      // ── 3. Quiet Silver Ash Embers (Seamless from ch05, gently drifting forever through closing hold!) ──
      const eCam = createCam3D({ W, H, pos: [0, 0, 5.0], target: [0, 0, 0], fov: 1.15, cx: heartCx, cy: heartCy });
      drawParticleField3D(ctx, W, H, U, eCam, {
        count: 420, mode: 'embers', progress: t + 3.19,
        beatPulse: bp * 0.25, crimsonFrac: 0.0,
        alpha: lerp(0.78, 0.36, settle), seed: 606,
      });
  
      // ── 4. Monochrome Silver ECG Horizon (Seamless y=0.84H → Rises Gently to Tranquil Flatline at y=0.615H!) ──
      const ecgY = H * lerp(0.84, 0.615, ease.inOutCubic(seg(t, T.decayStart, T.titleIn + 0.6)));
      const ecgFlat = ease.inOutCubic(seg(t, T.decayStart + 1.5, T.creditsIn));
      const ecgAlpha = tween(t, [
        [0.0,           0.48],                     // Exact ch05 end ecgAlpha=0.48!
        [T.surgeStart,  0.22, ease.inOutSine],
        [T.decayStart,  0.34],
        [T.titleIn,     0.42, ease.inOutCubic],
        [DUR,           0.38],
      ]);
      drawPulseHorizon(ctx, W, H, U, {
        y: ecgY, time: GLOBAL_OFFSET + t,
        energy: clamp(au.rms * 0.95 + 0.06) * (1 - ecgFlat),
        flatline: ecgFlat,
        monochrome: true,
        alpha: ecgAlpha,
      });
  
      // ── 5. Hero Scarred 24-Facet Monochrome Low-Poly Heart (With Iconic Detached Splinter Sliver!) ──
      drawLowPolyHeart3D(ctx, W, H, U, HEART_MESH, {
        cx: heartCx + shX, cy: heartCy + shY,
        scale: heartScale, yaw: heartYaw, pitch: heartPitch, roll: heartRoll,
        split: heartSplit, explode: heartExplode,
        spinTime: Math.max(0, t - T.surgePeak) * 0.9,
        crackProg,
        crackColor: peakGlint > 0.2 ? PAL.crimson : '#141720',
        fillLevel: heartFill,
        crimsonMix: 0,
        monochrome: peakGlint < 0.35,
        echoRings: t >= T.surgeStart && t < T.decayStart ? 4 : (inSilentHold ? 0 : 1),
        echoPhase: (t * (t >= T.surgeStart && t < T.decayStart ? 1.05 : 0.35)) % 1,
        beatScale: 1 + lubDub, alpha: 1,
      });
  
      // ── 6. Monochrome Angular Heart Shockwaves on Final Surge Hits! ──
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.surgeStart, t, 1.05, { monochrome: true });
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.surgeMid, t, 0.95, { monochrome: true });
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.surgePeak, t, 1.25, { monochrome: false }); // Last crimson-rimmed ring at final peak!
  
      // ── 7. GRACEFUL MUSEUM CLOSING CREDITS PLATE (D11: Title + Original Author Only, Clean & Phone-Legible!) ──
      const titleRev = ease.outCubic(seg(t, T.titleIn, T.titleIn + 1.45));
      const titleAlpha = ease.outCubic(seg(t, T.titleIn, T.titleIn + 1.15));
      if (titleAlpha > 0.01) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: 'あいしていたのに',
          y: H * 0.725,
          reveal: titleRev,
          alpha: titleAlpha,
          size: 68,
          track: 22,
          slash: seg(t, T.titleIn + 0.55, T.titleIn + 1.85),
          monochrome: true,
          accentColor: 'rgba(216, 222, 234, 0.62)',
        });
      }
  
      const credAlpha = ease.outCubic(seg(t, T.creditsIn - 0.15, T.creditsIn + 1.10));
      if (credAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = credAlpha;
        ctx.font = `300 ${26 * U}px "NotoSerifLocal", "FanWunMingL", serif`;
        ctx.fillStyle = 'rgba(202, 208, 220, 0.86)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Music & Lyrics: MARETU   /   Vocal: 初音ミク', W * 0.5, H * 0.835 + (1 - credAlpha) * 10 * U);
        ctx.restore();
      }
  
      // Minimalist timestamp anchor (fades out softly during the silent closing hold for gallery purity!)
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
