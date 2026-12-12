// Auto-extracted deterministic renderer module for ch04_interlude_v2_pre2 (103.95s..141.15s)
import {
    clamp, lerp, seg, win, ease, snap, glide, spring, tween, shake,
    stageSize, setupCanvas, loadFonts,
  } from '../motion.js';
  import { DUR, GLOBAL_OFFSET, T, BEAT, BAR } from './ch04-timeline.js';
  import { loadAudioEnv, sampleAudio } from '../shared/audio-env.js';
  import {
    createCam3D, drawParticleField3D, drawPulseHorizon,
    drawMinchoHorizontal, drawMinchoVerticalPlate,
  } from '../shared/kinetic3d.js';
  import {
    buildLowPolyHeartMesh, drawMaretuStageBg, drawLowPolyHeart3D,
    drawPolyHeartShockwave, drawMaretuRings, drawSpecimenVitrine,
  } from '../shared/maretu-heart.js';

export const META = {"key":"ch04","id":"ch04_interlude_v2_pre2","label":"Ch.04 间奏 · 主歌 2 · 预副歌 2","globalStart":103.95,"dur":37.2};

export function createRenderer(ctx, W, H, HEART_MESH) {
  function renderFrame(t, frame = {}) {
      const copyT = frame.frameTime ?? t;
      const globalT = GLOBAL_OFFSET + t;
      const au = sampleAudio(globalT);
      const U = Math.min(W, H) / 1080;
  
      const bp = clamp(au.low * 0.65 + au.beatPulse * 0.42, 0, 1.05);
      const lubDub = (Math.exp(-au.beatFrac * 7.5) * 0.055 + Math.exp(-Math.max(0, au.beatFrac - 0.24) * 10) * 0.028)
        * (t < T.v2Drop ? 0.55 : 1.0);
  
      const hitTimes = [T.v2Drop, T.v2Line3, T.v2Zutto1, T.v2Zutto2, T.v2Zutto3, T.pre2Line2];
      const [shX, shY, shR] = shake(t, hitTimes, 8.5 * U, 0.20, 184);
  
      // Smooth release of Chorus 1 residual tint across the first 2.2s into pure MARETU monochrome!
      const ch03TailFade = 1 - ease.outCubic(seg(t, 0, 2.2));
  
      // ══ EXACT HANDOFF FROM CH.03 END (cx=0.50, cy=0.49, scale=195, yaw=0.12, split=0.06, explode=0.04, fill=0)
      //    → TO CH.05 START (cx=0.50, cy=0.48, scale=205, yaw=0, split=0, explode=0, fill=0, gridAlpha=0.24) ══
      const heartCx = W * tween(t, [
        [0.0,               0.50],
        [T.v2Line2 - 0.35,  0.50],
        [T.v2Line2 + 0.45,  0.59, ease.inOutCubic], // Shifts right for 「とられないように ここにしまおう」 vertical plate!
        [T.v2Line3 - 0.45,  0.59],
        [T.v2Line3 + 0.38,  0.50, ease.inOutCubic], // Centers tightly inside sealed specimen vitrine!
        [DUR,               0.50],
      ]);
      const heartCy = H * tween(t, [
        [0.0,               0.49],
        [T.v2Drop,          0.47, ease.inOutSine],
        [T.v2Line2 + 0.45,  0.49, ease.inOutCubic],
        [T.v2Line3 + 0.38,  0.47, ease.inOutCubic],
        [DUR,               0.48, ease.inOutCubic], // Exact ch05 start cy=0.48!
      ]);
  
      const heartScale = tween(t, [
        [0.0,               195],                   // Exact ch03 end scale=195!
        [T.v2Drop - 0.2,    218, ease.inOutCubic],
        [T.v2Drop + 0.25,   228, ease.outExpo],
        [T.v2Line2 + 0.4,   202, ease.inOutCubic],  // Fits crisply inside 3D isometric glass vitrine
        [T.v2Line3 + 0.35,  228, ease.inOutCubic],
        [T.v2Zutto1,        224],
        [T.v2Zutto2,        242, snap],
        [T.v2Zutto3,        260, snap],
        [T.pre2Line1 + 0.3, 232, ease.outCubic],
        [T.pre2Line2 + 0.6, 248, ease.inOutSine],
        [DUR,               205, ease.inOutCubic],  // Exact ch05 start scale=205!
      ]) * U;
  
      const heartYaw = tween(t, [
        [0.0,               0.12],                  // Exact ch03 end yaw=0.12!
        [T.v2Drop,         -0.18, ease.inOutSine],
        [T.v2Line2,         0.26, ease.inOutSine],
        [T.v2Line3,        -0.20, ease.inOutSine],
        [T.v2Zutto1,        0.16, ease.inOutSine],
        [T.pre2Line1,      -0.18, ease.inOutSine],
        [T.pre2Line2 + 1.0, 0.20, ease.inOutSine],
        [DUR,               0.00, ease.inOutCubic], // Exact ch05 start yaw=0!
      ]);
  
      const heartPitch = Math.sin(t * 0.68) * 0.08 * (1 - seg(t, DUR - 1.2, DUR));
      const heartRoll = shR * 0.42 * (1 - seg(t, DUR - 0.8, DUR));
  
      // Re-coalesces smoothly from ch03's fractured hollow wireframe (split 0.06, explode 0.04) → solid pale specimen → drains hollow for Bridge!
      const heartSplit = lerp(0.06, 0.00, ease.outCubic(seg(t, 0, 2.2)));
      const heartExplode = lerp(0.04, 0.00, ease.outCubic(seg(t, 0, 2.2)));
  
      const heartFill = tween(t, [
        [0.0,               0.00],                  // Exact ch03 end fillLevel=0!
        [1.2,               0.00],
        [T.v2Drop - 0.1,    1.00, ease.inOutCubic], // Restores facet-by-facet into eerie pristine pale silver!
        [DUR - 1.5,         1.00],
        [DUR,               0.00, ease.inOutCubic], // Empties into stark hollow wireframe for Ch.05 Bridge drop-out!
      ]);
  
      // Corruption & black-ink decay during 「腐りきった おままごと」
      const rotDecay = seg(t, T.pre2Line2 - 0.1, DUR - 1.4) * (1 - seg(t, DUR - 1.3, DUR));
      const crackProg = win(t, T.pre2Line1 + 0.3, DUR - 1.1, 1.3, 0.8) * 0.72;
  
      const gridAlpha = tween(t, [
        [0.0,               0.32],                  // Exact ch03 end gridAlpha=0.32!
        [T.v2Drop,          0.42, ease.inOutSine],
        [T.v2Line2,         0.30],
        [T.v2Zutto1,        0.54],
        [T.pre2Line2,       0.32],
        [DUR,               0.24, ease.inOutCubic], // Exact ch05 start gridAlpha=0.24!
      ]);
  
      // ── 1. Pure Monochrome Charcoal-Silver MARETU Stage (92%+ Monochrome!) ──
      ctx.save();
      drawMaretuStageBg(ctx, W, H, U, {
        monochrome: ch03TailFade < 0.25,
        ashGlow: 0.16 + bp * 0.12 + win(t, T.v2Drop, T.v2Line2, 0.8, 0.8) * 0.08,
        crimsonGlow: lerp(0.02, 0.16, ch03TailFade),
        cx: heartCx + shX, cy: heartCy + shY,
        gridAlpha,
        gridTravel: t * (t >= T.v2Zutto1 && t < T.pre2Line1 ? 4.4 : 2.4),
        gridRoll: heartRoll,
        gridPitch: 0.03,
        checkerPulse: bp * 0.65,
        crosshairAlpha: 0.56 * (1 - ch03TailFade * 0.7),
      });
  
      // ── 2. Quiet Opening ECG Horizon (Seamless from ch03 end y=0.84H, fading gently out!) ──
      if (ch03TailFade > 0.01) {
        drawPulseHorizon(ctx, W, H, U, {
          y: H * 0.84, time: GLOBAL_OFFSET + t,
          energy: clamp(au.rms * 1.1 + 0.12),
          crimsonMix: ch03TailFade,
          alpha: ch03TailFade * 0.48,
        });
      }
  
      // ── 3. Floating Pale Ash Embers (Seamless from ch03 valley → soft eerie snow for 「柔らかい指 優しい顔」!) ──
      const ashSnowAlpha = Math.max(ch03TailFade * 0.85, win(t, T.v2Pickup - 0.5, T.v2Line2 + 0.5, 0.9, 0.9) * 0.70);
      if (ashSnowAlpha > 0.01) {
        const aCam = createCam3D({ W, H, pos: [0, 0, 5.0], target: [0, 0, 0], fov: 1.15, cx: heartCx, cy: heartCy });
        drawParticleField3D(ctx, W, H, U, aCam, {
          count: 460, mode: 'embers', progress: t + 2.75,
          beatPulse: bp * 0.25, crimsonFrac: 0.42 * ch03TailFade, alpha: ashSnowAlpha, seed: 777,
        });
      }
  
      // ── 4. MARETU Surgical Operating-Light / Revolver Ring (Obsessive 「あなたはもう / ずっと ずっと ずっと」!) ──
      const ringAlpha = win(t, T.v2Line3 - 0.4, T.pre2Line1 + 0.4, 0.7, 0.7) * 0.88;
      if (ringAlpha > 0.01) {
        drawMaretuRings(ctx, heartCx + shX, heartCy + shY, U, {
          time: t, beatPulse: bp,
          radius: t >= T.v2Zutto1 ? 375 : 335,
          chambers: 8,
          spin: t >= T.v2Zutto1 ? 0.65 : 0.26,
          ringCount: 3,
          alpha: ringAlpha,
          crimsonPin: t >= T.v2Zutto2,
        });
      }
  
      // ── 5. Hero Monochrome Low-Poly Faceted Heart (Preserved Silver → Rotting Charcoal-Ash!) ──
      drawLowPolyHeart3D(ctx, W, H, U, HEART_MESH, {
        cx: heartCx + shX, cy: heartCy + shY,
        scale: heartScale, yaw: heartYaw, pitch: heartPitch, roll: heartRoll,
        split: heartSplit, explode: heartExplode, spinTime: lerp(5.784, 0, ease.outCubic(seg(t, 0, 2.2))),
        fillLevel: heartFill,
        crimsonMix: 0,
        monochrome: ch03TailFade < 0.08,
        rotDecay,
        crackProg,
        crackColor: t >= T.pre2Line2 ? '#8A1220' : '#0D1017',
        echoRings: t >= T.v2Zutto1 && t < T.pre2Line1 ? 4 : (ch03TailFade > 0.3 ? 0 : 2),
        echoPhase: (t * (t >= T.v2Zutto1 && t < T.pre2Line1 ? 1.05 : 0.42)) % 1,
        beatScale: 1 + lubDub, alpha: 1,
      });
  
      // ── 6. 3D Isometric Glass Specimen Vitrine (Seals around heart on 「ここにしまおう」, cracks on 「腐りきった」!) ──
      const vitrineAlpha = win(t, T.v2Drop + 0.5, DUR - 0.4, 1.2, 1.1);
      if (vitrineAlpha > 0.01) {
        const closeProg = clamp(seg(t, T.v2Drop + 0.5, T.v2Line2 + 0.2) * 0.38 + seg(t, T.v2Line2, T.v2Line3 - 0.5) * 0.62);
        const rotProg = seg(t, T.pre2Line2, DUR - 1.2);
        drawSpecimenVitrine(ctx, W, H, U, {
          cx: heartCx + shX, cy: heartCy + shY,
          closeProg, rotProg,
          yaw: heartYaw * 0.85 + 0.28,
          pitch: 0.16 + Math.sin(t * 0.5) * 0.05,
          size: 1.92,
          alpha: vitrineAlpha,
        });
      }
  
      // ── 7. Crisp Monochrome Shockwaves on 「ずっと ずっと ずっと」 ──
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.v2Drop, t, 0.95, { monochrome: true });
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.v2Zutto1, t, 0.82, { monochrome: true });
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.v2Zutto2, t, 0.82, { monochrome: true });
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.v2Zutto3, t, 0.92, { monochrome: true });
  
      // ── 8. Pure Japanese Mincho Subtitles ──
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
          monochrome: false, accentColor: '#9E1424', // One dried-blood accent rule on 「腐りきった おままごと」!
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
