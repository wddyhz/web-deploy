// Auto-extracted deterministic renderer module for ch05_bridge_final_chorus (141.15s..187.55s)
import {
    clamp, lerp, seg, win, ease, snap, glide, spring, tween, shake, noise1,
    stageSize, setupCanvas, loadFonts,
  } from '../motion.js';
  import { DUR, GLOBAL_OFFSET, T, BEAT, BAR } from './ch05-timeline.js';
  import { loadAudioEnv, sampleAudio } from '../shared/audio-env.js';
  import {
    createCam3D, drawParticleField3D, drawPulseHorizon, applyNegativeImpact,
    drawMinchoHorizontal, drawMinchoVerticalPlate,
  } from '../shared/kinetic3d.js';
  import {
    buildLowPolyHeartMesh, drawMaretuStageBg, drawLowPolyHeart3D,
    drawImpalingLances, drawInsideOutChamber, drawPolyHeartShockwave,
    drawMaretuRings,
  } from '../shared/maretu-heart.js';

export const META = {"key":"ch05","id":"ch05_bridge_final_chorus","label":"Ch.05 桥段 · 终副歌 (100% 反转)","globalStart":141.15,"dur":46.4};

export function createRenderer(ctx, W, H, HEART_MESH) {
  // 10 Intensified Cruciform Lances for Final Chorus 「こうしてやる、裏切り者は。」
    const LANCES = [
      { t: T.fcLine2 + 0.00, angle: -0.46, ox: -18, oy: -28, thick: 9.5 },
      { t: T.fcLine2 + 0.55, angle:  0.48, ox:  22, oy:  20, thick: 8.5 },
      { t: T.fcLine2 + 1.10, angle: -0.20, ox: -10, oy:  44, thick: 8.0 },
      { t: T.fcLine2 + 1.65, angle:  0.72, ox:  28, oy: -38, thick: 9.0 },
      { t: T.fcLine2 + 2.20, angle: -0.82, ox: -24, oy: -10, thick: 8.0 },
      { t: T.fcLine2Mid + 0.00, angle: -0.64, ox: 0, oy: 0, thick: 11.0 },
      { t: T.fcLine2Mid + 0.06, angle:  0.64, ox: 0, oy: 0, thick: 11.0 },
      { t: T.fcLine2Mid + 0.72, angle: -0.32, ox: 20, oy: -16, thick: 8.5 },
      { t: T.fcLine2Mid + 1.42, angle:  0.30, ox: -24, oy: 26, thick: 8.5 },
      { t: T.fcLine2Mid + 2.05, angle: -0.08, ox: 0, oy: -32, thick: 9.5 },
    ];
  
    function renderFrame(t, frame = {}) {
      const copyT = frame.frameTime ?? t;
      const globalT = GLOBAL_OFFSET + t;
      const au = sampleAudio(globalT);
      const U = Math.min(W, H) / 1080;
  
      const bp = clamp(au.low * 0.72 + au.beatPulse * 0.45, 0, 1.15);
      const lubDub = (Math.exp(-au.beatFrac * 7.5) * 0.065 + Math.exp(-Math.max(0, au.beatFrac - 0.24) * 10) * 0.035)
        * (t < T.brCycle3 ? 0.50 : 1.0);
  
      const hitTimes = [T.fcDrop, T.fcLine2, T.fcLine2Mid, T.fcInsideOut, T.fcLine4, T.fcMatrixSplit, T.fcLine5];
      const [shX, shY, shR] = shake(t, hitTimes, 14.5 * U, 0.22, 184);
  
      // ══ 100% SIGNATURE REVERSAL CURVE (D09): Smoothly inverts entire polarity to blinding chalk-white INSIDE the heart! ══
      // Ramps 0 → 1 across 0.42s right as camera plunges inside the split heart on 「入ってきて、私の内側！」,
      // holds inverted through 「愛していた、愛していたのに、」, then dissolves smoothly back to dark obsidian after 「ずっと…。」!
      const invertMix = ease.inOutCubic(seg(t, T.fcInsideOut - 0.06, T.fcInsideOut + 0.36))
        * (1 - ease.inOutCubic(seg(t, T.fcLine5 + 0.30, T.fcLine5 + 1.45)));
      const isInverted = invertMix > 0.5;
      const isBridgeMono = t < T.fcPickup;
  
      // ══ SEAMLESS HANDOFF FROM CH.04 END (cx=0.50, cy=0.48, scale=205, fill=0, gridAlpha=0.24)
      //    → TO CH.06 START (cx=0.50, cy=0.48, scale=192, yaw=0, split=0.05, explode=0.04, fill=0, gridAlpha=0.22) ══
      const heartCx = W * tween(t, [
        [0.0,                  0.50],
        [T.fcInsideOut - 0.15, 0.50],
        [T.fcInsideOut + 0.45, 0.59, ease.inOutCubic], // Frames dark heart right of the inverted vertical 「入ってきて／私の内側！」 plate!
        [T.fcLine4 - 0.42,     0.59],
        [T.fcLine4 + 0.12,     0.50, ease.inOutCubic], // Centers for plunge into inverted 3×3 lock-in chamber!
        [DUR,                  0.50],
      ]);
      const heartCy = H * tween(t, [
        [0.0,                  0.48],
        [T.fcDrop,             0.46, ease.inOutSine],
        [T.fcInsideOut + 0.45, 0.49, ease.inOutCubic],
        [DUR,                  0.48],
      ]);
  
      const baseHeartScale = tween(t, [
        [0.0,                  205],                    // Exact ch04 end scale=205!
        [T.brCycle2,           195, ease.inOutSine],
        [T.brCycle3,           218, ease.inOutCubic],
        [T.brCycle4,           248, ease.inOutSine],
        [T.fcDrop - 0.04,      295, ease.inQuad],       // Tight implosion swell before Final Drop!
        [T.fcDrop + 0.26,      228, ease.outExpo],
        [T.fcLine2 - 0.36,     222, ease.inOutSine],
        [T.fcLine2 + 0.16,     282, snap],
        [T.fcInsideOut - 0.36, 294],
        [T.fcInsideOut + 0.08, 1520, ease.inExpo],      // ★ JAWS OPEN & SWALLOW CAMERA STRAIGHT INSIDE THE HEART!! ★
        [T.fcInsideOut + 0.46, 232, ease.outExpo],      // Emerges INSIDE the inverted chalk-white chamber as dark pulsing core heart!
        [T.fcLine4 - 0.40,     246, ease.inOutSine],
        [T.fcLine4 + 0.18,     1480, ease.inExpo],      // Plunges deeper into the 24-rib inverted chamber → 3×3 matrix!
        [T.fcLine5 - 0.30,     1480],
        [T.fcLine5 + 0.22,     242, ease.outExpo],      // Collapses back into 1 fragile wireframe heart!
        [DUR,                  192, ease.inOutCubic],   // Exact ch06 start scale=192!
      ]) * U;
  
      const heartYaw = tween(t, [
        [0.0,                  0.00],
        [T.brCycle2,           0.32, ease.inOutSine],
        [T.brCycle3,          -0.28, ease.inOutSine],
        [T.fcDrop,             0.00, ease.inOutCubic],
        [T.fcLine2 - 0.4,      0.66, ease.inOutSine],
        [T.fcLine2 + 0.16,    -0.16, snap],
        [T.fcLine2Mid + 0.2,   0.20, snap],
        [T.fcInsideOut + 0.45, 0.00, glide],
        [T.fcLine4 - 0.4,      0.34, ease.inOutSine],
        [T.fcLine5 + 0.3,     -0.22, ease.outCubic],
        [DUR,                  0.00, ease.inOutCubic],  // Exact ch06 start yaw=0!
      ]);
  
      const heartPitch = Math.sin(t * 0.80) * 0.09 * (1 - seg(t, DUR - 1.2, DUR));
      const heartRoll = tween(t, [
        [0.0,                  0.00],
        [T.fcLine2 - 0.3,      0.00],
        [T.fcLine2 + 0.16,    -0.16, snap],
        [T.fcLine2Mid + 0.2,   0.13, snap],
        [T.fcInsideOut + 0.3,  0.00, glide],
        [DUR,                  0.00],
      ]) + shR * 0.50 * (1 - seg(t, DUR - 1.0, DUR));
  
      const heartSplit = tween(t, [
        [0.0,                  0.00],
        [T.fcDrop - 0.02,      0.00],
        [T.fcDrop + 0.24,      0.66, ease.outBack],
        [T.fcLine2 + 0.16,     0.92, snap],
        [T.fcLine2Mid + 0.8,   0.40, ease.outCubic],
        [T.fcInsideOut - 0.08, 1.35, ease.inExpo],      // Rips wide open to swallow viewer into 「私の内側」!
        [T.fcInsideOut + 0.46, 0.00, ease.outCubic],
        [T.fcLine5 - 0.05,     0.00],
        [T.fcLine5 + 0.22,     0.18, ease.outCubic],
        [DUR,                  0.04, ease.inOutCubic],  // Exact ch06 start split=0.04!
      ]);
  
      const heartExplode = tween(t, [
        [0.0,                  0.00],
        [T.fcDrop - 0.01,      0.00],
        [T.fcDrop + 0.30,      0.98, ease.outBack],     // All 25 facets explode into dense in-frame 3D constellation!
        [T.fcLine2 - 0.50,     1.06, ease.inOutSine],
        [T.fcLine2 - 0.02,     0.00, ease.inExpo],      // Slams back together right as Lance 1 strikes!
        [T.fcLine5 - 0.05,     0.00],                   // STAYS 0.00 solid through Impale & Inside-Out Chamber!
        [T.fcLine5 + 0.20,     0.32, ease.outCubic],    // Brief fragile shatter on 「ずっと…。」
        [DUR,                  0.00, ease.inOutCubic],  // Exact ch06 start explode=0.00!
      ]) + (t >= T.fcDrop && t < T.fcLine2 - 0.45 ? bp * 0.14 : 0);
  
      const heartFill = tween(t, [
        [0.0,                  0.00],                   // Exact ch04 end fillLevel=0!
        [T.brCycle2,           0.00],
        [T.brCycle3,           0.48, ease.inOutCubic],  // Slowly crystallizes across the 4 echo cycles!
        [T.brCycle4 + 2.0,     1.00, ease.inOutCubic],
        [T.fcLine5 - 0.15,     1.00],
        [T.fcLine5 + 0.40,     0.00, ease.outCubic],    // Drains back into fragile hollow wireframe for Outro!
        [DUR,                  0.00],
      ]);
  
      const crimsonMix = tween(t, [
        [0.0,                  0.00],                   // Pure monochrome silver throughout the entire Bridge!
        [T.fcLine2Mid,         0.00],
        [T.fcInsideOut + 0.35, 0.85, ease.inOutCubic],  // Deep dark-crimson beating heart core INSIDE the inverted white chamber!
        [T.fcLine5,            0.85],
        [T.fcLine5 + 1.4,      0.00, ease.outCubic],    // Drains cleanly back to monochrome before Ch.06!
        [DUR,                  0.00],
      ]);
  
      const crackProg = t >= T.fcPickup && t < T.fcDrop ? ease.outCubic(seg(t, T.fcPickup, T.fcDrop - 0.08)) : 0;
      const stitchProg = win(t, T.fcLine2Mid + 0.06, T.fcInsideOut - 0.12, 0.72, 0.25, ease.outCubic);
  
      // Hide hero heart cleanly during the 2nd dive into the inverted 3×3 chamber (fcLine4..fcLine5)
      const heroAlpha = (1 - win(t, T.fcInsideOut + 0.04, T.fcInsideOut + 0.32, 0.06, 0.14))
        * (1 - win(t, T.fcLine4 + 0.08, T.fcLine5 - 0.04, 0.16, 0.16));
  
      const chamberAlpha = win(t, T.fcInsideOut + 0.04, T.fcLine5 + 0.55, 0.30, 0.45);
      const matrixMix = spring(t - T.fcMatrixSplit, { freq: 3.4, damp: 0.76 }) * (1 - seg(t, T.fcLine5 - 0.40, T.fcLine5 + 0.05));
      const collapseToOne = seg(t, T.fcLine5 - 0.40, T.fcLine5 + 0.10);
  
      const gridAlpha = tween(t, [
        [0.0,                  0.24],                   // Exact ch04 end gridAlpha=0.24!
        [T.brCycle3,           0.38, ease.inOutSine],
        [T.brCycle4,           0.52, ease.inOutSine],
        [T.fcLine2,            0.78, ease.outCubic],
        [T.fcInsideOut + 0.3,  0.34, ease.inOutCubic],  // Obsidian-ink perspective grid on chalk-white inside-out floor!
        [T.fcLine4,            0.08],
        [DUR,                  0.22, ease.inOutCubic],  // Exact ch06 start gridAlpha=0.22!
      ]);
  
      // ── 1. Stage Background: Pure Monochrome Bridge → Crimson Drop → ★ INVERTED CHALK-WHITE INTERIOR ★ → Monochrome Out ──
      ctx.save();
      drawMaretuStageBg(ctx, W, H, U, {
        monochrome: isBridgeMono || t >= T.fcLine5 + 1.1,
        invertMix,
        ashGlow: 0.14 + bp * 0.14 + seg(t, T.brCycle3, T.fcDrop) * 0.10,
        crimsonGlow: isBridgeMono ? 0.02 : (0.18 + bp * 0.28),
        cx: heartCx + shX, cy: heartCy + shY,
        gridAlpha,
        gridTravel: t * (t >= T.fcLine2 && t < T.fcInsideOut ? 7.6 : (t >= T.brCycle3 ? 4.2 : 1.6)),
        gridRoll: heartRoll,
        gridPitch: t >= T.fcLine2 && t < T.fcInsideOut ? 0.08 : 0.03,
        checkerPulse: bp * 0.75,
        crosshairAlpha: isBridgeMono ? 0.58 : (isInverted ? 0.45 : 0.0),
      });
  
      // ── 2. BRIDGE MONOCHROME RINGS & ORBITING ECHO HEARTS (Smoothly blooms in over 0..0.95s for invisible seam from Ch.04!) ──
      const brOpen = ease.outCubic(seg(t, 0.0, 0.95));
      const brRingAlpha = brOpen * (1 - seg(t, T.fcDrop - 0.15, T.fcDrop + 0.25)) * 0.86;
      if (brRingAlpha > 0.01) {
        drawMaretuRings(ctx, heartCx + shX, heartCy + shY, U, {
          time: t, beatPulse: bp,
          radius: lerp(300, 410, seg(t, T.brCycle1, T.fcDrop)),
          chambers: t >= T.brCycle3 ? 8 : 6,
          spin: lerp(0.18, 0.85, ease.inQuad(seg(t, 0, T.fcDrop))),
          ringCount: 3,
          alpha: brRingAlpha,
          crimsonPin: t >= T.brCycle4 + 2.0,
        });
      }
  
      // Orbiting twin wireframe echo hearts during Bridge Cycles 2–3 (converging into center before Cycle 4!)
      const echoOrbitAlpha = win(t, T.brCycle2 - 0.3, T.brCycle4 + 1.5, 0.9, 1.2);
      if (echoOrbitAlpha > 0.01) {
        const orbitR = lerp(310, 40, ease.inOutCubic(seg(t, T.brCycle3 + 1.0, T.brCycle4 + 1.2))) * U;
        const orbA = (t - T.brCycle2) * 0.58;
        for (let side of [-1, 1]) {
          drawLowPolyHeart3D(ctx, W, H, U, HEART_MESH, {
            cx: heartCx + Math.cos(orbA) * orbitR * side,
            cy: heartCy + Math.sin(orbA) * orbitR * 0.36 * side,
            scale: 122 * U, yaw: orbA * side, pitch: 0.1, roll: 0,
            fillLevel: 0, monochrome: true, alpha: echoOrbitAlpha * 0.56,
          });
        }
      }
  
      // Bridge Cycle 4 Implosion Rush into Final Drop!
      const imp4 = seg(t, T.brCycle4, T.fcDrop);
      if (imp4 > 0.005 && t < T.fcDrop + 0.06) {
        const pCam = createCam3D({ W, H, pos: [0, 0, 4.4], target: [0, 0, 0], fov: 1.15, cx: heartCx, cy: heartCy });
        drawParticleField3D(ctx, W, H, U, pCam, {
          count: 1100, mode: 'implode', progress: imp4, beatPulse: bp,
          crimsonFrac: lerp(0.0, 0.35, seg(t, T.fcPickup - 1.0, T.fcDrop)), alpha: 0.88, seed: 505,
        });
      }
  
      // Bridge Quiet Silver ECG + Outro Quiet Handoff ECG (at y=0.84H matching ch06!)
      const brEcg = brOpen * (1 - seg(t, T.brCycle3 + 1.5, T.brCycle4)) * 0.72;
      const outEcg = seg(t, T.fcLine5 + 1.2, DUR) * 0.48;
      if (brEcg > 0.01) {
        drawPulseHorizon(ctx, W, H, U, { y: heartCy, time: t, energy: clamp(au.rms * 1.15 + 0.1), monochrome: true, alpha: brEcg });
      }
      if (outEcg > 0.01) {
        drawPulseHorizon(ctx, W, H, U, { y: H * 0.84, time: GLOBAL_OFFSET + t, energy: clamp(au.rms * 0.9 + 0.08), monochrome: true, alpha: outEcg });
      }
  
      // Final Drop explosion streaks (fcDrop..fcLine2)
      const exp5Alpha = win(t, T.fcDrop, T.fcLine2 + 0.1, 0.03, 0.35);
      if (exp5Alpha > 0.01) {
        const lt = Math.max(0, t - T.fcDrop);
        const pCam = createCam3D({ W, H, pos: [Math.sin(lt * 0.42) * 4.8, 0.2, Math.cos(lt * 0.42) * 4.8], target: [0, 0, 0], roll: shR * 0.5, fov: 1.15, cx: heartCx + shX, cy: heartCy + shY });
        drawParticleField3D(ctx, W, H, U, pCam, {
          count: 1200, mode: 'explode', progress: lt, speed: 1.2, beatPulse: bp, crimsonFrac: 0.38, alpha: exp5Alpha * 0.88, seed: 522,
        });
      }
  
      // ★ 3. INVERTED CHALK-WHITE INSIDE-OUT HEART CHAMBER (「入ってきて、私の内側！」 → 3×3 Lock-In Matrix!) ★
      if (chamberAlpha > 0.01) {
        const ltIn = Math.max(0, t - T.fcInsideOut);
        const twist =
          spring(t - T.fcInsideOut, { freq: 2.8, damp: 0.70 }) * 0.24 -
          spring(t - T.fcLine4, { freq: 2.8, damp: 0.70 }) * 0.52 +
          spring(t - T.fcMatrixSplit, { freq: 3.0, damp: 0.68 }) * 0.38;
        drawInsideOutChamber(ctx, W, H, U, {
          travel: ltIn * 0.98, twist, beatPulse: bp,
          matrixMix: clamp(matrixMix, 0, 1),
          collapseToOne: clamp(collapseToOne, 0, 1),
          alpha: chamberAlpha,
        });
      }
  
      // Weightless monochrome ash embers fading in cleanly for handoff to ch06_outro!
      const outEmbers = seg(t, T.fcLine5 + 0.8, DUR) * 0.78;
      if (outEmbers > 0.01) {
        const eCam = createCam3D({ W, H, pos: [0, 0, 5.0], target: [0, 0, 0], fov: 1.15, cx: heartCx, cy: heartCy });
        drawParticleField3D(ctx, W, H, U, eCam, {
          count: 420, mode: 'embers', progress: Math.max(0, t - T.fcLine5),
          beatPulse: bp * 0.2, crimsonFrac: 0.0, alpha: outEmbers, seed: 606,
        });
      }
  
      // ── 4. HERO 24-FACET LOW-POLY HEART PROTAGONIST ──
      const preTremor = win(t, T.fcPickup, T.fcDrop, 0.10, 0.02) * 8 * U;
      const tx = preTremor ? (noise1(t * 72, 5) - 0.5) * 2 * preTremor : 0;
      const ty = preTremor ? (noise1(t * 72, 19) - 0.5) * 2 * preTremor : 0;
  
      drawLowPolyHeart3D(ctx, W, H, U, HEART_MESH, {
        cx: heartCx + shX, cy: heartCy + shY,
        scale: baseHeartScale,
        yaw: heartYaw, pitch: heartPitch, roll: heartRoll,
        split: heartSplit, explode: heartExplode,
        spinTime: Math.max(0, t - T.fcDrop),
        crackProg, fillLevel: heartFill, crimsonMix,
        stitchProg,
        monochrome: isBridgeMono || t >= T.fcLine5 + 1.0,
        inverted: isInverted,
        echoRings: t >= T.brCycle3 && t < T.fcLine2 ? 5 : (isInverted ? 3 : 2),
        echoPhase: (t * (t >= T.fcDrop ? 1.18 : 0.55)) % 1,
        beatScale: 1 + lubDub, tremorX: tx, tremorY: ty, alpha: heroAlpha,
      });
  
      // ── 5. Cruciform Lances (Final Chorus 「こうしてやる、裏切り者は。」) ──
      if (t >= T.fcLine2 - 0.02 && t < T.fcInsideOut + 0.18) {
        drawImpalingLances(ctx, heartCx + shX, heartCy + shY, U, LANCES, t, { shatter: seg(t, T.fcInsideOut - 0.30, T.fcInsideOut + 0.10) });
      }
  
      // ── 6. Angular Polygonal Heart Shockwaves! ──
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.brCycle3, t, 0.95, { monochrome: true });
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.fcDrop, t, 1.10);
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.fcLine2Mid, t, 0.80);
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.fcInsideOut + 0.12, t, 1.15, { inverted: true });
  
      // ── 7. Pure Japanese Mincho Subtitles (Automatically inverts to Obsidian Ink on Chalk-White Inside-Out Climax!!) ──
      if (copyT >= T.brCycle1 && copyT < T.brCycle2 - 0.15) {
        drawMinchoHorizontal(ctx, W, H, U, {
          subText: '信じていた', text: copyT >= T.brCycle1 + 1.15 ? '信じていたのに' : '',
          y: H * 0.855, subReveal: seg(t, T.brCycle1, T.brCycle1 + 0.72), reveal: seg(t, T.brCycle1 + 1.15, T.brCycle1 + 1.95),
          alpha: win(t, T.brCycle1, T.brCycle2 - 0.15, 0.22, 0.26), size: 58, track: 13,
          slash: seg(t, T.brCycle1 + 1.15, T.brCycle1 + 2.05), monochrome: true,
        });
      } else if (copyT >= T.brCycle2 && copyT < T.brCycle3 - 0.15) {
        drawMinchoHorizontal(ctx, W, H, U, {
          subText: '（信じていた', text: copyT >= T.brCycle2 + 1.15 ? '信じていたのに）' : '',
          y: H * 0.855, subReveal: seg(t, T.brCycle2, T.brCycle2 + 0.72), reveal: seg(t, T.brCycle2 + 1.15, T.brCycle2 + 1.95),
          alpha: win(t, T.brCycle2, T.brCycle3 - 0.15, 0.22, 0.26) * 0.86, size: 54, track: 13,
          slash: seg(t, T.brCycle2 + 1.15, T.brCycle2 + 2.05), monochrome: true,
        });
      } else if (copyT >= T.brCycle3 && copyT < T.brCycle4 - 0.15) {
        drawMinchoHorizontal(ctx, W, H, U, {
          subText: '愛していた', text: copyT >= T.brCycle3 + 1.15 ? '愛していたのに' : '',
          y: H * 0.855, subReveal: seg(t, T.brCycle3, T.brCycle3 + 0.68), reveal: seg(t, T.brCycle3 + 1.15, T.brCycle3 + 1.90),
          alpha: win(t, T.brCycle3, T.brCycle4 - 0.15, 0.20, 0.24), size: 60, track: 14,
          slash: seg(t, T.brCycle3 + 1.15, T.brCycle3 + 2.00), monochrome: true,
        });
      } else if (copyT >= T.brCycle4 && copyT < T.fcPickup - 0.12) {
        drawMinchoHorizontal(ctx, W, H, U, {
          subText: '（愛していた', text: copyT >= T.brCycle4 + 1.15 ? '愛していたのに）' : '',
          y: H * 0.855, subReveal: seg(t, T.brCycle4, T.brCycle4 + 0.68), reveal: seg(t, T.brCycle4 + 1.15, T.brCycle4 + 1.90),
          alpha: win(t, T.brCycle4, T.fcPickup - 0.12, 0.20, 0.22), size: 58, track: 14,
          slash: seg(t, T.brCycle4 + 1.15, T.brCycle4 + 2.00), monochrome: true,
        });
      } else if (copyT >= T.fcPickup && copyT < T.fcDrop) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: '愛していた。', y: H * 0.825, reveal: seg(t, T.fcPickup, T.fcPickup + 0.50),
          alpha: 1, size: 60, track: 16, slash: seg(t, T.fcPickup + 0.10, T.fcDrop),
        });
      } else if (copyT >= T.fcDrop && copyT < T.fcLine2) {
        drawMinchoHorizontal(ctx, W, H, U, {
          subText: '愛していた。', text: '愛していたのに。', y: H * 0.860,
          subReveal: 1, reveal: seg(t, T.fcDrop, T.fcDrop + 0.48),
          alpha: win(t, T.fcDrop - 0.04, T.fcLine2, 0.04, 0.20),
          size: 66, track: 14, slash: seg(t, T.fcDrop + 0.06, T.fcDrop + 0.56),
        });
      } else if (copyT >= T.fcLine2 && copyT < T.fcInsideOut) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: 'こうしてやる、裏切り者は。', y: H * 0.860,
          reveal: seg(t, T.fcLine2 + 0.05, T.fcLine2 + 0.65),
          alpha: win(t, T.fcLine2, T.fcInsideOut, 0.14, 0.18),
          size: 64, track: 13, slash: seg(t, T.fcLine2 + 0.20, T.fcLine2 + 0.78),
        });
      } else if (copyT >= T.fcInsideOut && copyT < T.fcLine4) {
        // ★ INVERTED CHALK-WHITE EDITORIAL PLATE WITH OBSIDIAN INK & 「内」 SEAL!! ★
        drawMinchoVerticalPlate(ctx, U, {
          x: 78 * U, y: 132 * U, w: 280 * U, h: 806 * U,
          folio: 'CH.05 · INSIDE · 02:53',
          colRight: '入ってきて、',
          colLeft: '私の内側！',
          rightReveal: seg(t, T.fcInsideOut + 0.10, T.fcInsideOut + 0.58),
          leftReveal: seg(t, T.fcInsideOut + 0.76, T.fcInsideOut + 1.32),
          ruleProgress: seg(t, T.fcInsideOut + 0.50, T.fcInsideOut + 0.98),
          sealChar: '内',
          sealScale: spring(t - (T.fcInsideOut + 0.92), { freq: 3.4, damp: 0.64 }),
          alpha: win(t, T.fcInsideOut + 0.08, T.fcLine4, 0.24, 0.22),
          inverted: true,
        });
      } else if (copyT >= T.fcLine4 && copyT < T.fcLine5) {
        drawMinchoHorizontal(ctx, W, H, U, {
          subText: '愛していた、', text: copyT >= T.fcLine4 + 0.70 ? '愛していたのに、' : '',
          y: H * 0.855,
          subReveal: seg(t, T.fcLine4, T.fcLine4 + 0.45),
          reveal: seg(t, T.fcLine4 + 0.70, T.fcLine4 + 1.25),
          alpha: win(t, T.fcLine4, T.fcLine5, 0.16, 0.20),
          size: 64, track: 14, slash: seg(t, T.fcLine4 + 0.65, T.fcLine4 + 1.12),
          inverted: isInverted,
        });
      } else if (copyT >= T.fcLine5 && copyT < DUR - 0.35) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: 'ずっと…。', y: H * 0.495,
          reveal: seg(t, T.fcLine5, T.fcLine5 + 0.42),
          alpha: win(t, T.fcLine5, DUR - 0.35, 0.14, 0.72),
          size: 76, track: 22, slash: seg(t, T.fcLine5 + 0.12, T.fcLine5 + 0.65),
          inverted: isInverted, monochrome: !isInverted,
        });
      }
  
      // Photosensitive-safe single transient negative impact flash ONLY on Final Drop (65+ seconds after Ch.03!)
      const negDrop = t >= T.fcDrop && t < T.fcDrop + 0.20 ? Math.exp(-(t - T.fcDrop) * 14.5) * 0.88 : 0;
      applyNegativeImpact(ctx, W, H, negDrop);
  
      ctx.save();
      ctx.fillStyle = isInverted ? 'rgba(24, 28, 38, 0.46)' : 'rgba(184, 192, 207, 0.40)';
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
