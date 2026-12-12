// Auto-extracted v2 deterministic renderer for ch05_bridge_final_chorus
import {
    clamp, lerp, seg, win, ease, snap, glide, spring, tween, shake, noise1,
    stageSize, setupCanvas, loadFonts,
  } from '../motion.js';
  import { DUR, GLOBAL_OFFSET, T } from './ch05-timeline.js';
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
  import {
    heavyLubDub, drawRainPondRipples3D, drawRecedingGhostDoorways,
  } from '../shared/maretu-scenes.js';

export const META = {"key": "ch05", "id": "ch05_bridge_final_chorus", "label": "Ch.05 桥段 · 终副歌 (100% 反转)", "globalStart": 141.15, "dur": 46.4};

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
  
      const bp = clamp(au.low * 0.65 + au.beatPulse * 0.35, 0, 1.05);
      // Natural heavy 92 BPM half-time heartbeat ONLY once heart returns in Bridge Cycle 3 → Final Chorus!
      const lubDub = heavyLubDub(globalT, 184, t >= T.fcDrop && t < T.fcLine5 ? 0.95 : (t >= T.brCycle4 ? 0.55 : 0));
  
      const hitTimes = [T.fcDrop, T.fcLine2, T.fcLine2Mid, T.fcInsideOut, T.fcLine4, T.fcMatrixSplit, T.fcLine5];
      const [shX, shY, shR] = shake(t, hitTimes, 13.5 * U, 0.22, 184);
  
      // ★ 100% SIGNATURE REVERSAL CURVE (D09): Inside-Out Blinding Chalk-White Chamber on 「入ってきて、私の内側！」 ★
      const invertMix = ease.inOutCubic(seg(t, T.fcInsideOut - 0.06, T.fcInsideOut + 0.36))
        * (1 - ease.inOutCubic(seg(t, T.fcLine5 + 0.30, T.fcLine5 + 1.45)));
      const isInverted = invertMix > 0.5;
      const isBridgeMono = t < T.fcPickup;
  
      // Hero Heart ONLY reassembles dramatically in Bridge Cycle 3 (t >= 12.0s) and dissolves back into quiet rain-ash by DUR!
      const heartRebirth = ease.inOutCubic(seg(t, T.brCycle3 + 0.6, T.brCycle4 + 0.4));
      const outDissolve = 1 - ease.inOutCubic(seg(t, T.fcLine5 + 0.9, DUR - 0.15));
  
      const heartCx = W * tween(t, [
        [0.0,                  0.50],
        [T.fcInsideOut - 0.15, 0.50],
        [T.fcInsideOut + 0.45, 0.59, ease.inOutCubic],
        [T.fcLine4 - 0.42,     0.59],
        [T.fcLine4 + 0.12,     0.50, ease.inOutCubic],
        [DUR,                  0.50],
      ]);
      const heartCy = H * tween(t, [
        [0.0,                  0.46],
        [T.fcInsideOut + 0.45, 0.49, ease.inOutCubic],
        [DUR,                  0.48],
      ]);
  
      const baseHeartScale = tween(t, [
        [0.0,                  180],
        [T.brCycle3,           195],
        [T.brCycle4,           242, ease.inOutCubic],
        [T.fcDrop - 0.04,      292, ease.inQuad],
        [T.fcDrop + 0.26,      228, ease.outExpo],
        [T.fcLine2 - 0.36,     222, ease.inOutSine],
        [T.fcLine2 + 0.16,     282, snap],
        [T.fcInsideOut - 0.36, 294],
        [T.fcInsideOut + 0.08, 1520, ease.inExpo],      // ★ JAWS OPEN & SWALLOW CAMERA STRAIGHT INSIDE!! ★
        [T.fcInsideOut + 0.46, 232, ease.outExpo],
        [T.fcLine4 - 0.40,     246, ease.inOutSine],
        [T.fcLine4 + 0.18,     1480, ease.inExpo],
        [T.fcLine5 - 0.30,     1480],
        [T.fcLine5 + 0.22,     235, ease.outExpo],
        [DUR,                  175, ease.inOutCubic],
      ]) * U;
  
      const heartYaw = tween(t, [
        [0.0,                  0.00],
        [T.brCycle3,          -0.45],
        [T.fcDrop,             0.00, ease.inOutCubic],
        [T.fcLine2 - 0.4,      0.66, ease.inOutSine],
        [T.fcLine2 + 0.16,    -0.16, snap],
        [T.fcLine2Mid + 0.2,   0.20, snap],
        [T.fcInsideOut + 0.45, 0.00, glide],
        [T.fcLine4 - 0.4,      0.34, ease.inOutSine],
        [DUR,                  0.00, ease.inOutCubic],
      ]);
  
      const heartPitch = Math.sin(t * 0.72) * 0.08 * (1 - seg(t, DUR - 1.2, DUR));
      const heartRoll = tween(t, [
        [0.0,                  0.00],
        [T.fcLine2 - 0.3,      0.00],
        [T.fcLine2 + 0.16,    -0.16, snap],
        [T.fcLine2Mid + 0.2,   0.13, snap],
        [T.fcInsideOut + 0.3,  0.00, glide],
        [DUR,                  0.00],
      ]) + shR * 0.48 * (1 - seg(t, DUR - 1.0, DUR));
  
      const heartSplit = tween(t, [
        [0.0,                  0.00],
        [T.fcDrop - 0.02,      0.00],
        [T.fcDrop + 0.24,      0.66, ease.outBack],
        [T.fcLine2 + 0.16,     0.92, snap],
        [T.fcLine2Mid + 0.8,   0.40, ease.outCubic],
        [T.fcInsideOut - 0.08, 1.35, ease.inExpo],
        [T.fcInsideOut + 0.46, 0.00, ease.outCubic],
        [T.fcLine5 - 0.05,     0.00],
        [T.fcLine5 + 0.25,     0.22, ease.outCubic],
        [DUR,                  0.10, ease.inOutCubic],
      ]);
  
      const heartExplode = tween(t, [
        [0.0,                  0.95],                   // Starts scattered as rising shards in Bridge Cycle 3, pulls tightly together into solid heart by Cycle 4!
        [T.brCycle3 + 0.4,     0.95],
        [T.brCycle4 + 0.8,     0.00, ease.outExpo],
        [T.fcDrop - 0.01,      0.00],
        [T.fcDrop + 0.30,      0.98, ease.outBack],
        [T.fcLine2 - 0.50,     1.06, ease.inOutSine],
        [T.fcLine2 - 0.02,     0.00, ease.inExpo],
        [T.fcLine5 - 0.05,     0.00],
        [T.fcLine5 + 0.25,     0.38, ease.outCubic],
        [DUR,                  0.55, ease.inOutCubic],
      ]) + (t >= T.fcDrop && t < T.fcLine2 - 0.45 ? bp * 0.12 : 0);
  
      const heartFill = tween(t, [
        [0.0,                  0.00],
        [T.brCycle3 + 1.2,     0.00],
        [T.brCycle4 + 1.4,     1.00, ease.inOutCubic],
        [T.fcLine5 - 0.15,     1.00],
        [T.fcLine5 + 0.45,     0.00, ease.outCubic],
        [DUR,                  0.00],
      ]);
  
      const crimsonMix = tween(t, [
        [0.0,                  0.00],
        [T.fcLine2Mid,         0.00],
        [T.fcInsideOut + 0.35, 0.85, ease.inOutCubic],
        [T.fcLine5,            0.85],
        [T.fcLine5 + 1.4,      0.00, ease.outCubic],
        [DUR,                  0.00],
      ]);
  
      const crackProg = t >= T.fcPickup && t < T.fcDrop ? ease.outCubic(seg(t, T.fcPickup, T.fcDrop - 0.08)) : 0;
      const stitchProg = win(t, T.fcLine2Mid + 0.06, T.fcInsideOut - 0.12, 0.72, 0.25, ease.outCubic);
  
      const heroAlpha = heartRebirth * outDissolve
        * (1 - win(t, T.fcInsideOut + 0.04, T.fcInsideOut + 0.32, 0.06, 0.14))
        * (1 - win(t, T.fcLine4 + 0.08, T.fcLine5 - 0.04, 0.16, 0.16));
  
      const chamberAlpha = win(t, T.fcInsideOut + 0.04, T.fcLine5 + 0.55, 0.30, 0.45);
      const matrixMix = spring(t - T.fcMatrixSplit, { freq: 3.4, damp: 0.76 }) * (1 - seg(t, T.fcLine5 - 0.40, T.fcLine5 + 0.05));
      const collapseToOne = seg(t, T.fcLine5 - 0.40, T.fcLine5 + 0.10);
  
      const gridAlpha = tween(t, [
        [0.0,                  0.14],                   // Exact ch04 end handoff gridAlpha=0.14!
        [T.brCycle3,           0.22],
        [T.brCycle4,           0.48, ease.inOutCubic],
        [T.fcLine2,            0.78, ease.outCubic],
        [T.fcInsideOut + 0.3,  0.34, ease.inOutCubic],
        [T.fcLine4,            0.08],
        [DUR,                  0.18, ease.inOutCubic],  // Exact ch06 start gridAlpha=0.18!
      ]);
  
      // ── 1. Stage Background: Pure Monochrome Rain-Pond Bridge → Crimson Drop → ★ CHALK-WHITE INSIDE-OUT ★ → Quiet Out ──
      ctx.save();
      drawMaretuStageBg(ctx, W, H, U, {
        monochrome: isBridgeMono || t >= T.fcLine5 + 1.1,
        invertMix,
        ashGlow: 0.14 + bp * 0.12,
        crimsonGlow: isBridgeMono ? 0.02 : (0.18 + bp * 0.26),
        cx: heartCx + shX, cy: heartCy + shY,
        gridAlpha,
        gridTravel: t * (t >= T.fcLine2 && t < T.fcInsideOut ? 7.4 : (t >= T.brCycle4 ? 4.4 : 1.2)),
        gridRoll: heartRoll,
        gridPitch: t >= T.fcLine2 && t < T.fcInsideOut ? 0.08 : 0.03,
        checkerPulse: bp * 0.70,
        crosshairAlpha: isBridgeMono ? 0.22 : (isInverted ? 0.45 : 0.0),
      });
  
      // ── 2. BRIDGE CYCLE 1 (0.00–7.5s · 「信じていた 信じていたのに」): Pitch-Black Mirror Pond with Falling Silver Rain Ripples! ──
      const pondFadeOut = 1 - seg(t, T.brCycle3 - 0.6, T.brCycle3 + 0.8);
      if (pondFadeOut > 0.01) {
        // Exact horizon line matches ch04 end pixel-for-pixel at t=0.00s; ripples bloom smoothly over 0.0..0.85s!
        ctx.save();
        ctx.strokeStyle = `rgba(218, 224, 236, ${0.34 * pondFadeOut})`;
        ctx.lineWidth = 1.2 * U;
        ctx.beginPath(); ctx.moveTo(0, H * 0.42); ctx.lineTo(W, H * 0.42); ctx.stroke();
        ctx.restore();
        const pondAlpha = ease.outCubic(seg(t, 0.0, 0.85)) * pondFadeOut;
        if (pondAlpha > 0.01) drawRainPondRipples3D(ctx, W, H, U, { time: t, alpha: pondAlpha });
      }
  
      // ── 3. BRIDGE CYCLE 2 (6.77–12.5s · 「（信じていた 信じていたのに）」): Twin Ghostly Lit Doorways Receding Into Endless Mist! ──
      const doorAlpha = win(t, T.brCycle2 - 0.6, T.brCycle3 + 1.4, 1.0, 1.2);
      if (doorAlpha > 0.01) {
        drawRecedingGhostDoorways(ctx, W, H, U, {
          time: t, drift: seg(t, T.brCycle2, T.brCycle3 + 0.8), alpha: doorAlpha,
        });
      }
  
      // ── 4. BRIDGE CYCLE 4 (17.23–23.20s): Accelerating 8-Chamber Revolver Ring & Implosion Vortex Into Final Drop! ──
      const brRingAlpha = win(t, T.brCycle3 + 1.8, T.fcDrop + 0.25, 1.4, 0.35) * 0.86;
      if (brRingAlpha > 0.01) {
        drawMaretuRings(ctx, heartCx + shX, heartCy + shY, U, {
          time: t, beatPulse: bp,
          radius: lerp(320, 410, seg(t, T.brCycle4, T.fcDrop)),
          chambers: 8, spin: lerp(0.35, 0.95, ease.inQuad(seg(t, T.brCycle4, T.fcDrop))),
          ringCount: 3, alpha: brRingAlpha, crimsonPin: t >= T.brCycle4 + 2.5,
        });
      }
      const imp4 = seg(t, T.brCycle4, T.fcDrop);
      if (imp4 > 0.005 && t < T.fcDrop + 0.06) {
        const pCam = createCam3D({ W, H, pos: [0, 0, 4.4], target: [0, 0, 0], fov: 1.15, cx: heartCx, cy: heartCy });
        drawParticleField3D(ctx, W, H, U, pCam, {
          count: 1100, mode: 'implode', progress: imp4, beatPulse: bp,
          crimsonFrac: lerp(0.0, 0.35, seg(t, T.fcPickup - 1.0, T.fcDrop)), alpha: 0.88, seed: 505,
        });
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
  
      // ★ 5. INVERTED CHALK-WHITE INSIDE-OUT HEART CHAMBER (「入ってきて、私の内側！」 → White 3×3 Lock-In Matrix!) ★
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
  
      // Quiet monochrome rain-ash & horizon fading cleanly in at DUR for seamless handoff to Ch.06 Outro!
      const outQuiet = ease.inOutCubic(seg(t, T.fcLine5 + 0.8, DUR));
      if (outQuiet > 0.01) {
        drawRainPondRipples3D(ctx, W, H, U, { time: t - T.fcLine5, alpha: outQuiet * 0.85 });
        const eCam = createCam3D({ W, H, pos: [0, 0, 5.0], target: [0, 0, 0], fov: 1.15, cx: W * 0.5, cy: H * 0.48 });
        drawParticleField3D(ctx, W, H, U, eCam, {
          count: 380, mode: 'embers', progress: Math.max(0, t - T.fcLine5),
          beatPulse: 0, crimsonFrac: 0.0, alpha: outQuiet * 0.72, seed: 606,
        });
      }
  
      // ── 6. HERO 24-FACET LOW-POLY HEART (Dramatically Reassembled in Bridge Cycle 3 → Final Chorus Climax!) ──
      const preTremor = win(t, T.fcPickup, T.fcDrop, 0.10, 0.02) * 8 * U;
      const tx = preTremor ? (noise1(t * 72, 5) - 0.5) * 2 * preTremor : 0;
      const ty = preTremor ? (noise1(t * 72, 19) - 0.5) * 2 * preTremor : 0;
  
      if (heroAlpha > 0.005) {
        drawLowPolyHeart3D(ctx, W, H, U, HEART_MESH, {
          cx: heartCx + shX, cy: heartCy + shY,
          scale: baseHeartScale,
          yaw: heartYaw, pitch: heartPitch, roll: heartRoll,
          split: heartSplit, explode: heartExplode,
          spinTime: t < T.fcDrop ? (T.brCycle4 + 0.8 - t) * 0.65 : Math.max(0, t - T.fcDrop),
          crackProg, fillLevel: heartFill, crimsonMix,
          stitchProg,
          monochrome: isBridgeMono || t >= T.fcLine5 + 1.0,
          inverted: isInverted,
          echoRings: t >= T.fcDrop && t < T.fcLine2 ? 5 : (isInverted ? 3 : 0),
          echoPhase: (t * 0.95) % 1,
          beatScale: 1 + lubDub, tremorX: tx, tremorY: ty, alpha: heroAlpha,
        });
      }
  
      // ── 7. Cruciform Lances & Shockwaves (Final Chorus) ──
      if (t >= T.fcLine2 - 0.02 && t < T.fcInsideOut + 0.18) {
        drawImpalingLances(ctx, heartCx + shX, heartCy + shY, U, LANCES, t, { shatter: seg(t, T.fcInsideOut - 0.30, T.fcInsideOut + 0.10) });
      }
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.fcDrop, t, 1.10);
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.fcLine2Mid, t, 0.80);
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.fcInsideOut + 0.12, t, 1.15, { inverted: true });
  
      // ── 8. Pure Japanese Mincho Subtitles ──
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
