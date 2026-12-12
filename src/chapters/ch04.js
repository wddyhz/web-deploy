// Auto-extracted v2 deterministic renderer for ch04_interlude_v2_pre2
import {
    clamp, lerp, seg, win, ease, spring, tween, shake,
    stageSize, setupCanvas, loadFonts,
  } from '../motion.js';
  import { DUR, GLOBAL_OFFSET, T } from './ch04-timeline.js';
  import { loadAudioEnv, sampleAudio } from '../shared/audio-env.js';
  import {
    createCam3D, drawParticleField3D, drawPulseHorizon,
    drawMinchoHorizontal, drawMinchoVerticalPlate,
  } from '../shared/kinetic3d.js';
  import {
    buildLowPolyHeartMesh, drawMaretuStageBg, drawLowPolyHeart3D,
  } from '../shared/maretu-heart.js';
  import {
    drawSilkVeilMask, drawNestedSpecimenVault3D, drawSurgicalLampSpecimen,
    drawInfinityCorridor3D, drawSeveredClockface, drawRottedPlayhouseInk,
  } from '../shared/maretu-scenes.js';

export const META = {"key": "ch04", "id": "ch04_interlude_v2_pre2", "label": "Ch.04 间奏 · 主歌 2 · 预副歌 2", "globalStart": 103.95, "dur": 37.2};

export function createRenderer(ctx, W, H, HEART_MESH) {
  function renderFrame(t, frame = {}) {
      const copyT = frame.frameTime ?? t;
      const globalT = GLOBAL_OFFSET + t;
      const au = sampleAudio(globalT);
      const U = Math.min(W, H) / 1080;
  
      const bp = clamp(au.low * 0.48 + au.rms * 0.28, 0, 0.85);
      const hitTimes = [T.v2Line2 + 0.35, T.v2Line3, T.v2Zutto1, T.v2Zutto2, T.v2Zutto3, T.pre2Line1 + 2.0, T.pre2Line2];
      const [shX, shY, shR] = shake(t, hitTimes, 7.5 * U, 0.18, 184);
  
      // Smooth release of Chorus 1 residual wireframe heart across 0..4.2s into pure monochrome narrative scenes!
      const ch03TailFade = 1 - ease.outCubic(seg(t, 0, 2.4));
      const heartDissolve = 1 - ease.inOutCubic(seg(t, 0.8, 4.4));
      const bridgeHorizon = ease.inOutCubic(seg(t, DUR - 1.45, DUR));
  
      const gridAlpha = tween(t, [
        [0.0,               0.32],                   // Exact ch03 end gridAlpha=0.32!
        [T.v2Drop,          0.16, ease.inOutCubic],
        [T.v2Line2,         0.20],
        [T.v2Zutto1,        0.30],
        [T.pre2Line1,       0.18],
        [DUR,               0.14, ease.inOutCubic],  // Exact ch05 Bridge mirror-pond handoff gridAlpha=0.14!
      ]);
  
      // ── 1. Pure Monochrome MARETU Stage (96% Black / Charcoal / Silver!) ──
      ctx.save();
      drawMaretuStageBg(ctx, W, H, U, {
        monochrome: ch03TailFade < 0.25,
        ashGlow: 0.14 + bp * 0.10,
        crimsonGlow: lerp(0.02, 0.16, ch03TailFade),
        cx: W * 0.5 + shX, cy: H * 0.48 + shY,
        gridAlpha,
        gridTravel: t * (t >= T.v2Zutto1 && t < T.pre2Line1 ? 4.2 : 1.6),
        gridRoll: shR * 0.32 * (1 - bridgeHorizon),
        gridPitch: 0.03,
        checkerPulse: bp * 0.45,
        crosshairAlpha: 0.46 * (1 - ch03TailFade * 0.8) * (1 - bridgeHorizon * 0.6),
      });
  
      // ── 2. Seamless Opening Interlude Handoff from Ch.03 (0..4.4s): Shattered Wireframe Heart Gently Dissolving Into Snow! ──
      if (ch03TailFade > 0.01) {
        drawPulseHorizon(ctx, W, H, U, {
          y: H * 0.84, time: GLOBAL_OFFSET + t,
          energy: clamp(au.rms * 1.1 + 0.12),
          crimsonMix: ch03TailFade, alpha: ch03TailFade * 0.48,
        });
      }
      const snowAlpha = Math.max(ch03TailFade * 0.85, win(t, 0, T.v2Line2 + 0.5, 0.01, 0.9) * 0.52);
      if (snowAlpha > 0.01) {
        const aCam = createCam3D({ W, H, pos: [0, 0, 5.0], target: [0, 0, 0], fov: 1.15, cx: W * 0.5, cy: H * 0.48 });
        drawParticleField3D(ctx, W, H, U, aCam, {
          count: 420, mode: 'embers', progress: t + 2.75,
          beatPulse: bp * 0.2, crimsonFrac: 0.42 * ch03TailFade, alpha: snowAlpha, seed: 777,
        });
      }
      if (heartDissolve > 0.01) {
        drawLowPolyHeart3D(ctx, W, H, U, HEART_MESH, {
          cx: W * 0.5, cy: H * 0.49,
          scale: lerp(195, 165, 1 - heartDissolve) * U,
          yaw: lerp(0.12, 0.45, 1 - heartDissolve), pitch: 0.007, roll: 0,
          split: lerp(0.06, 0.22, 1 - heartDissolve),
          explode: lerp(0.04, 0.28, 1 - heartDissolve),
          spinTime: 5.784 + t * 0.35,
          fillLevel: 0.0, crimsonMix: 0,
          monochrome: ch03TailFade < 0.08,
          echoRings: 0, beatScale: 1.0, alpha: heartDissolve,
        });
      }
  
      // ── 3. VERSE 2 LINE 1 (5.18–10.32s · 「柔らかい指 優しい顔」): Flowing Silk Ribbons & Minimalist Closed-Eye Mask! ──
      const a1 = win(t, T.v2Pickup - 0.85, T.v2Line2 + 0.55, 1.1, 0.70);
      if (a1 > 0.01) {
        drawSilkVeilMask(ctx, W, H, U, {
          time: t, progress: seg(t, T.v2Pickup - 0.5, T.v2Line2 - 1.2), alpha: a1,
        });
      }
  
      // ── 4. VERSE 2 LINE 2 (10.32–15.55s · 「とられないように ここにしまおう」): 4 Nested 3D Steel-Glass Specimen Vaults! ──
      const a2 = win(t, T.v2Line2 - 0.45, T.v2Line3 + 0.60, 0.70, 0.70);
      if (a2 > 0.01) {
        drawNestedSpecimenVault3D(ctx, W, H, U, {
          cx: W * 0.60 + shX, cy: H * 0.48 + shY,
          closeProg: seg(t, T.v2Line2, T.v2Line3 - 0.65),
          yaw: 0.28 + Math.sin(t * 0.45) * 0.22,
          pitch: 0.20 + Math.cos(t * 0.35) * 0.06,
          alpha: a2,
        });
      }
  
      // ── 5. VERSE 2 LINE 3 (15.55–20.39s · 「あなたはもう 私のもの」): Overhead 8-Lamp Surgical Light + Ownership Caliper! ──
      const a3 = win(t, T.v2Line3 - 0.45, T.v2Zutto1 + 0.55, 0.65, 0.65);
      if (a3 > 0.01) {
        drawSurgicalLampSpecimen(ctx, W, H, U, {
          time: t, lockProg: seg(t, T.v2Line3, T.v2Line3 + 1.8),
          beatPulse: bp, alpha: a3,
        });
      }
  
      // ── 6. VERSE 2 LINE 4 (20.39–26.02s · 「ずっと ずっと ずっと」): Sculptural 3D Spinning Infinity (∞) in Mirror Corridor! ──
      const a4 = win(t, T.v2Zutto1 - 0.40, T.pre2Line1 + 0.55, 0.60, 0.65);
      if (a4 > 0.01) {
        const echoes = t >= T.v2Zutto3 ? 4 : (t >= T.v2Zutto2 ? 2.5 : 1);
        drawInfinityCorridor3D(ctx, W, H, U, {
          time: t, travel: Math.max(0, t - T.v2Zutto1) * 1.45,
          echoes, beatPulse: bp, alpha: a4,
        });
      }
  
      // ── 7. PRE-CHORUS 2 LINE 1 (26.02–30.57s · 「終わってしまう前に 終わらせよう」): Giant Monochrome Clockface Severed! ──
      const a5 = win(t, T.pre2Line1 - 0.40, T.pre2Line2 + 0.55, 0.60, 0.65);
      if (a5 > 0.01) {
        drawSeveredClockface(ctx, W, H, U, {
          cx: W * 0.50 + shX, cy: H * 0.45 + shY,
          time: -t * 1.25,
          splitProg: seg(t, T.pre2Line1 + 1.8, T.pre2Line2 - 0.15),
          beatPulse: bp, alpha: a5,
        });
      }
  
      // ── 8. PRE-CHORUS 2 LINE 2 (30.57–37.20s · 「腐りきった おままごと」): Warped Melting Playhouse & Charcoal Ink Rot! ──
      const a6 = win(t, T.pre2Line2 - 0.40, DUR - 0.15, 0.65, 1.35);
      if (a6 > 0.01) {
        drawRottedPlayhouseInk(ctx, W, H, U, {
          rotProg: seg(t, T.pre2Line2, DUR - 1.5),
          time: t, alpha: a6,
        });
      }
  
      // Seamless Mirror-Pond Horizon rising across the final 1.45s to match Ch.05 Bridge frame 0.00s!
      if (bridgeHorizon > 0.01) {
        ctx.save();
        ctx.strokeStyle = `rgba(218, 224, 236, ${0.34 * bridgeHorizon})`;
        ctx.lineWidth = 1.2 * U;
        ctx.beginPath(); ctx.moveTo(0, H * 0.42); ctx.lineTo(W, H * 0.42); ctx.stroke();
        ctx.restore();
      }
  
      // ── 9. Pure Japanese Mincho Subtitles ──
      if (copyT >= T.v2Pickup && copyT < T.v2Line2 - 0.15) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: '柔らかい指　優しい顔',
          y: H * 0.855, reveal: seg(t, T.v2Pickup, T.v2Pickup + 0.78),
          alpha: win(t, T.v2Pickup, T.v2Line2 - 0.15, 0.18, 0.24),
          size: 58, track: 13, slash: seg(t, T.v2Pickup + 0.18, T.v2Pickup + 0.95),
          monochrome: true,
        });
      } else if (copyT >= T.v2Line2 && copyT < T.v2Line3 - 0.15) {
        drawMinchoVerticalPlate(ctx, U, {
          x: 78 * U, y: 132 * U, w: 280 * U, h: 806 * U,
          folio: 'CH.04 · ENCASE · 01:54',
          colRight: 'とられないように',
          colLeft: 'ここにしまおう',
          rightReveal: seg(t, T.v2Line2, T.v2Line2 + 0.65),
          leftReveal: seg(t, T.v2Line2 + 0.85, T.v2Line2 + 1.48),
          ruleProgress: seg(t, T.v2Line2 + 0.55, T.v2Line2 + 1.15),
          sealChar: '蔵',
          sealScale: spring(t - (T.v2Line2 + 1.05), { freq: 3.2, damp: 0.66 }),
          alpha: win(t, T.v2Line2, T.v2Line3 - 0.15, 0.24, 0.24),
          monochrome: true,
        });
      } else if (copyT >= T.v2Line3 && copyT < T.v2Zutto1 - 0.15) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: 'あなたはもう　私のもの',
          y: H * 0.855, reveal: seg(t, T.v2Line3, T.v2Line3 + 0.75),
          alpha: win(t, T.v2Line3, T.v2Zutto1 - 0.15, 0.16, 0.22),
          size: 58, track: 13, slash: seg(t, T.v2Line3 + 0.18, T.v2Line3 + 0.92),
          monochrome: true,
        });
      } else if (copyT >= T.v2Zutto1 && copyT < T.pre2Line1 - 0.18) {
        const shown = copyT >= T.v2Zutto3 ? 'ずっと　ずっと　ずっと' : (copyT >= T.v2Zutto2 ? 'ずっと　ずっと' : 'ずっと');
        drawMinchoHorizontal(ctx, W, H, U, {
          text: shown, y: H * 0.855, reveal: 1,
          alpha: win(t, T.v2Zutto1, T.pre2Line1 - 0.18, 0.12, 0.26),
          size: copyT >= T.v2Zutto3 ? 68 : (copyT >= T.v2Zutto2 ? 64 : 60),
          track: 16, slash: seg(t, T.v2Zutto1, T.v2Zutto3 + 0.35),
          monochrome: true,
        });
      } else if (copyT >= T.pre2Line1 && copyT < T.pre2Line2 - 0.15) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: '終わってしまう前に　終わらせよう',
          y: H * 0.855, reveal: seg(t, T.pre2Line1, T.pre2Line1 + 0.88),
          alpha: win(t, T.pre2Line1, T.pre2Line2 - 0.15, 0.16, 0.24),
          size: 52, track: 10, slash: seg(t, T.pre2Line1 + 0.20, T.pre2Line1 + 1.05),
          monochrome: true,
        });
      } else if (copyT >= T.pre2Line2 && copyT < DUR - 0.45) {
        drawMinchoHorizontal(ctx, W, H, U, {
          subText: '腐りきった',
          text: copyT >= T.pre2Line2 + 1.05 ? 'おままごと' : '',
          y: H * 0.858,
          subReveal: seg(t, T.pre2Line2, T.pre2Line2 + 0.65),
          reveal: seg(t, T.pre2Line2 + 1.05, T.pre2Line2 + 1.75),
          alpha: win(t, T.pre2Line2, DUR - 0.45, 0.18, 0.55),
          size: 64, track: 16, slash: seg(t, T.pre2Line2 + 1.05, T.pre2Line2 + 1.85),
          monochrome: false, accentColor: '#9E1424',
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
