// Auto-extracted v2 deterministic renderer for ch02_v1b_pre1
import {
    clamp, lerp, seg, win, ease, spring, tween, shake,
    stageSize, setupCanvas, loadFonts,
  } from '../motion.js';
  import { DUR, GLOBAL_OFFSET, T } from './ch02-timeline.js';
  import { loadAudioEnv, sampleAudio } from '../shared/audio-env.js';
  import {
    createCam3D, drawParticleField3D, drawPulseHorizon,
    drawMinchoHorizontal, drawMinchoVerticalPlate,
  } from '../shared/kinetic3d.js';
  import {
    buildLowPolyHeartMesh, drawMaretuStageBg, drawLowPolyHeart3D,
    drawMaretuRings,
  } from '../shared/maretu-heart.js';
  import {
    heavyLubDub, drawLabyrinthPortcullis, drawApertureTalons,
    drawEclipseMerger, drawSeveredClockface, drawDriedPlayhouseDesert,
  } from '../shared/maretu-scenes.js';

export const META = {"key": "ch02", "id": "ch02_v1b_pre1", "label": "Ch.02 主歌 1B · 预副歌 1", "globalStart": 43.35, "dur": 32.6};

export function createRenderer(ctx, W, H, HEART_MESH) {
  function renderFrame(t, frame = {}) {
      const copyT = frame.frameTime ?? t;
      const globalT = GLOBAL_OFFSET + t;
      const au = sampleAudio(globalT);
      const U = Math.min(W, H) / 1080;
  
      // Weighty calm energy + natural half-time heartbeat ONLY in final 1.8s when the iconic heart crystallizes!
      const bp = clamp(au.low * 0.48 + au.rms * 0.28, 0, 0.88);
      const hitTimes = [T.v1bLine1 + 0.15, T.v1bLine1 + 1.45, T.v1bLine1 + 2.75, T.fusionHit, T.v1bMotto1, T.v1bMotto2, T.v1bMotto3, T.pre1Line1 + 2.4];
      const [shX, shY, shR] = shake(t, hitTimes, 8.5 * U, 0.18, 184);
  
      // Smooth final 1.6s emergence of the iconic Low-Poly Heart out of the dried playhouse ashes → EXACT Ch.03 t=0.00!
      const heartBirth = ease.inOutCubic(seg(t, DUR - 2.15, DUR - 0.15));
      const ch03Bridge = ease.inOutCubic(seg(t, DUR - 1.25, DUR));
  
      const gridAlpha = tween(t, [
        [0.0,               0.50],                   // Exact handoff from ch01 end (gridAlpha=0.50)!
        [T.v1bLine2,        0.24, ease.inOutCubic],
        [T.v1bLine3,        0.18],
        [T.v1bMotto1,       0.38],
        [T.pre1Line1,       0.18],
        [T.pre1Line2,       0.20],
        [DUR,               0.46, ease.inOutCubic],  // Exact ch03 opening gridAlpha=0.46!
      ]);
  
      // ── 1. Pure Monochrome MARETU Stage (96% Black / Charcoal / Bone — bridges cleanly in last 1.2s into Ch.03!) ──
      ctx.save();
      drawMaretuStageBg(ctx, W, H, U, {
        monochrome: ch03Bridge < 0.35,
        ashGlow: 0.15 + bp * 0.10,
        crimsonGlow: lerp(0.02, 0.14 + bp * 0.26, ch03Bridge),
        cx: W * 0.5 + shX, cy: H * 0.46 + shY,
        gridAlpha,
        gridTravel: t * (t >= T.pre1Line2 ? 1.8 : (t >= T.v1bMotto1 && t < T.pre1Line1 ? 4.4 : 2.6)),
        gridRoll: shR * 0.35 * (1 - ch03Bridge),
        gridPitch: 0.03,
        checkerPulse: bp * 0.55,
        crosshairAlpha: 0.48 * (1 - ch03Bridge),
      });
  
      // ── 2. LINE 1 (0.00–5.75s · 「逃がさないよ あなたのこと」): 3D Labyrinth Iron Portcullis Gates + Sweeping Searchlight! ──
      const a1 = win(t, 0.0, T.v1bLine2 + 0.50, 0.45, 0.65);
      if (a1 > 0.01) {
        drawLabyrinthPortcullis(ctx, W, H, U, {
          time: t,
          gateProgress: seg(t, T.v1bLine1, T.v1bLine2 - 0.5),
          beatPulse: bp, alpha: a1,
        });
      }
  
      // ── 3. LINE 2 (5.75–10.91s · 「とられたくないよ 私のもの」): 8-Blade Origami Aperture Talons + Taut Capture Web! ──
      const a2 = win(t, T.v1bLine2 - 0.40, T.v1bLine3 + 0.50, 0.65, 0.65);
      if (a2 > 0.01) {
        drawApertureTalons(ctx, W, H, U, {
          closeProg: seg(t, T.v1bLine2, T.v1bLine3 - 0.8),
          rot: (t - T.v1bLine2) * 0.32,
          beatPulse: bp, alpha: a2,
        });
      }
  
      // ── 4. LINE 3 (10.91–15.89s · 「ひとつになろう 身も心も」): Total Monochrome Solar Eclipse Merger! ──
      const a3 = win(t, T.v1bLine3 - 0.40, T.v1bMotto1 + 0.55, 0.65, 0.65);
      if (a3 > 0.01) {
        const merge = ease.inOutCubic(seg(t, T.v1bLine3 + 0.15, T.fusionHit));
        const corona = ease.outExpo(seg(t, T.fusionHit - 0.08, T.fusionHit + 0.65));
        drawEclipseMerger(ctx, W, H, U, {
          sep: 1 - merge,
          rot: (t - T.v1bLine3) * 0.9,
          corona, beatPulse: bp, alpha: a3,
        });
      }
  
      // ── 5. LINE 4 (15.89–21.44s · 「もっと もっと もっと」): Accelerating Monochrome Revolver Cylinder & Wave Rings! ──
      const a4 = win(t, T.v1bMotto1 - 0.35, T.pre1Line1 + 0.55, 0.55, 0.65);
      if (a4 > 0.01) {
        const mStage = t >= T.v1bMotto3 ? 1.0 : (t >= T.v1bMotto2 ? 0.65 : 0.35);
        drawMaretuRings(ctx, W * 0.5 + shX, H * 0.46 + shY, U, {
          time: t, beatPulse: bp,
          radius: lerp(260, 410, mStage),
          chambers: t >= T.v1bMotto2 ? 8 : 6,
          spin: lerp(0.45, 1.35, mStage),
          ringCount: 4,
          alpha: a4,
          crimsonPin: t >= T.v1bMotto3,
        });
        // Expanding monochrome wave circles on each 「もっと」 hit!
        for (const mh of [T.v1bMotto1, T.v1bMotto2, T.v1bMotto3]) {
          const u = (t - mh) / 1.1;
          if (u > 0 && u < 1) {
            ctx.save();
            ctx.strokeStyle = `rgba(242, 244, 248, ${Math.pow(1 - u, 1.4) * 0.78 * a4})`;
            ctx.lineWidth = lerp(8, 1.2, u) * U;
            ctx.beginPath(); ctx.arc(W * 0.5, H * 0.46, lerp(60, 960, ease.outExpo(u)) * U, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
        }
      }
  
      // ── 6. PRE-CHORUS 1 LINE 1 (21.44–25.96s · 「終わってしまう前に 終わらせよう」): Monumental Clockface Severed in Half! ──
      const a5 = win(t, T.pre1Line1 - 0.40, T.pre1Line2 + 0.55, 0.60, 0.65);
      if (a5 > 0.01) {
        drawSeveredClockface(ctx, W, H, U, {
          cx: W * 0.60 + shX, cy: H * 0.48 + shY,
          time: t,
          splitProg: seg(t, T.pre1Line1 + 2.15, T.pre1Line2 - 0.2),
          beatPulse: bp, alpha: a5,
        });
      }
  
      // ── 7. PRE-CHORUS 1 LINE 2 (25.96–32.60s · 「乾ききった おままごと」): Parched Cracked Desert + Crumbling Teacup! ──
      const a6 = win(t, T.pre1Line2 - 0.35, DUR - 0.15, 0.60, 1.35);
      if (a6 > 0.01) {
        drawDriedPlayhouseDesert(ctx, W, H, U, {
          crackProg: seg(t, T.pre1Line2, T.pre1Line2 + 2.4),
          crumbleProg: seg(t, T.pre1Line2 + 1.4, DUR - 1.5),
          alpha: a6,
        });
        const dCam = createCam3D({ W, H, pos: [0, 0, 5.2], target: [0, 0, 0], fov: 1.15, cx: W * 0.5, cy: H * 0.46 });
        drawParticleField3D(ctx, W, H, U, dCam, {
          count: 520, mode: 'embers', progress: t - T.pre1Line2 + 1.0,
          beatPulse: bp * 0.2, crimsonFrac: 0.0, alpha: a6 * 0.65, seed: 204,
        });
      }
  
      // ── 8. DRAMATIC FIRST APPEARANCE OF THE ICONIC LOW-POLY HEART (Final 2.1s → Exact Ch.03 Opening Frame!) ──
      if (ch03Bridge > 0.01) {
        drawPulseHorizon(ctx, W, H, U, {
          y: H * 0.46, time: t,
          energy: clamp(au.rms * 1.1 + 0.14),
          crimsonMix: ch03Bridge,
          alpha: ch03Bridge * 0.85,
        });
      }
      if (heartBirth > 0.01) {
        drawLowPolyHeart3D(ctx, W, H, U, HEART_MESH, {
          cx: W * 0.5, cy: H * 0.46,
          scale: lerp(185, 215, heartBirth) * U,
          yaw: lerp(-0.35, 0.0, heartBirth), pitch: 0, roll: 0,
          split: 0, explode: 0,
          fillLevel: ease.inOutCubic(seg(t, DUR - 1.95, DUR - 0.35)),
          crimsonMix: 0,
          monochrome: ch03Bridge < 0.6,
          echoRings: ch03Bridge > 0.25 ? 2 : 0,
          echoPhase: (t * 0.45) % 1,
          beatScale: 1 + heavyLubDub(globalT, 184, 0.55 * ch03Bridge),
          alpha: heartBirth,
        });
      }
  
      // ── 9. Pure Japanese Mincho Subtitles ──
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
