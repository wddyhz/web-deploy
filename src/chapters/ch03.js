// Auto-extracted v2 deterministic renderer for ch03_chorus1
import {
    clamp, lerp, seg, win, ease, snap, glide, spring, tween, pulse, shake, noise1,
    stageSize, setupCanvas, loadFonts,
  } from '../motion.js';
  import { DUR, GLOBAL_OFFSET, T, BEAT, BAR } from './ch03-timeline.js';
  import { loadAudioEnv, sampleAudio } from '../shared/audio-env.js';
  import {
    PAL, createCam3D, drawParticleField3D, drawPulseHorizon, applyNegativeImpact,
    drawMinchoHorizontal, drawMinchoVerticalPlate,
  } from '../shared/kinetic3d.js';
  import {
    buildLowPolyHeartMesh, drawMaretuStageBg, drawLowPolyHeart3D,
    drawImpalingLances, drawReclaimFacetSwirl, drawInfinitePolyHeartCorridor,
    drawPolyHeartShockwave,
  } from '../shared/maretu-heart.js';
  import { heavyLubDub } from '../shared/maretu-scenes.js';

export const META = {"key": "ch03", "id": "ch03_chorus1", "label": "Ch.03 第一段副歌 (80%)", "globalStart": 75.95, "dur": 28.0};

export function createRenderer(ctx, W, H, HEART_MESH) {
  // 8 Cruciform Lances slamming straight into the traitor's faceted heart on every 2 beats of Act 3!
    const LANCES = [
      { t: T.line2 + 0.00, angle: -0.42, ox: -16, oy: -24, thick: 9.0 },
      { t: T.line2 + 0.65, angle:  0.46, ox:  22, oy:  18, thick: 8.0 },
      { t: T.line2 + 1.30, angle: -0.18, ox:  -8, oy:  42, thick: 7.5 },
      { t: T.line2 + 1.96, angle:  0.74, ox:  28, oy: -38, thick: 8.5 },
      { t: T.line2Mid + 0.00, angle: -0.64, ox: 0, oy: 0, thick: 10.0 },
      { t: T.line2Mid + 0.06, angle:  0.64, ox: 0, oy: 0, thick: 10.0 },
      { t: T.line2Mid + 0.98, angle: -0.28, ox: 18, oy: -14, thick: 7.5 },
      { t: T.line2Mid + 1.96, angle:  0.26, ox: -22, oy: 28, thick: 7.5 },
    ];
  
    function renderFrame(t, frame = {}) {
      const copyT = frame.frameTime ?? t;
      const globalT = GLOBAL_OFFSET + t;
      const au = sampleAudio(globalT);
      const U = Math.min(W, H) / 1080;
  
      const inFreeze = t >= T.razorSilence && t < T.crashTag;
      const bp = inFreeze ? 0 : clamp(au.low * 0.72 + au.beatPulse * 0.45, 0, 1.15);
  
      // Weighty, natural half-time heartbeat (92 BPM = 1.53 beats/s instead of frantic 184 BPM jitter; dead-still in freeze!)
      const lubDub = inFreeze
        ? 0
        : heavyLubDub(globalT, 184, t < T.drop1 ? 0.55 : (t >= T.valley ? 0.35 : 0.95));
  
      const hitTimes = [T.drop1, T.line2, T.line2 + 1.30, T.line2Mid, T.line3, T.line4, T.matrixSplit, T.crashTag];
      const [shX, shY, shR] = inFreeze ? [0, 0, 0] : shake(t, hitTimes, 14 * U, 0.22, 184);
  
      // ═══════════════════════════════════════════════════════════════════════
      // CONTINUOUS ONE-TAKE 24-FACET LOW-POLY HEART TRAJECTORY (ZERO stiff wipes!)
      // ═══════════════════════════════════════════════════════════════════════
      const heartCx = W * tween(t, [
        [0.0,           0.50],
        [T.line3 - 0.36,0.50],
        [T.line3 + 0.36,0.60, ease.inOutCubic],
        [T.line4 - 0.44,0.60],
        [T.line4 + 0.08,0.50, ease.inOutCubic],
        [DUR,           0.50],
      ]);
      const heartCy = H * tween(t, [
        [0.0,           0.46],
        [T.line3 - 0.36,0.46],
        [T.line3 + 0.36,0.50, ease.inOutCubic],
        [T.line4,       0.49],
        [DUR,           0.49],
      ]);
  
      const baseHeartScale = tween(t, [
        [0.0,           215],
        [T.vocalPickup, 240, ease.inOutSine],
        [T.drop1 - 0.04,288, ease.inQuad],        // Swells tightly right before shattering!
        [T.drop1 + 0.26,225, ease.outExpo],       // Clean recoil as 24 facets explode into 3D space!
        [T.line2 - 0.38,220, ease.inOutSine],
        [T.line2 + 0.16,278, snap],               // Whip-push into re-clamped split heart for Act 3 impale!
        [T.line2Mid,    292, ease.inOutSine],
        [T.line3 - 0.42,290],
        [T.line3 + 0.30,224, glide],              // Smooth pull-out to reveal hollowed wireframe heart & swirl!
        [T.line4 - 0.46,238, ease.inOutSine],
        [T.line4 + 0.18,1450, ease.inExpo],       // SEAMLESS ZOOM-THROUGH straight through the refilled crimson heart!!
        [T.line5 - 0.35,1450],
        [T.line5 + 0.16,245, ease.outExpo],       // Collapses back into 1 fragile wireframe heart!
        [T.razorSilence,222, ease.outCubic],
        [T.crashTag,    222, ease.linear],
        [T.crashTag+0.2,268, ease.outExpo],
        [T.valley,      236, ease.inOutSine],
        [DUR,           195, ease.outCubic],
      ]) * U;
  
      // Smooth 3D yaw & pitch orbit so you genuinely feel the 3D faceted crystal volume!
      const heartYaw = tween(t, [
        [0.0,            0.00],
        [T.drop1,        0.06, ease.inOutSine],
        [T.line2 - 0.4,  0.62, ease.inOutSine],   // Sweeps 3D orbit while facets explode & spin!
        [T.line2 + 0.15,-0.12, snap],
        [T.line2Mid,    -0.18, ease.inOutSine],
        [T.line2Mid+0.2, 0.18, snap],
        [T.line3 + 0.25, 0.00, glide],
        [T.line4 - 0.5,  0.34, ease.inOutSine],
        [T.line4,        0.00, ease.outCubic],
        [T.crashTag,     0.00],
        [T.valley,      -0.42, ease.outCubic],
        [DUR,            0.12, ease.inOutSine],
      ]);
  
      const heartPitch = inFreeze ? 0 : Math.sin(t * 0.85) * 0.10;
  
      const heartRoll = tween(t, [
        [0.0,           0.00],
        [T.line2 - 0.32,0.00],
        [T.line2 + 0.16,-0.15, snap],
        [T.line2Mid-0.1,-0.13],
        [T.line2Mid+0.2, 0.11, snap],
        [T.line3 - 0.38, 0.10],
        [T.line3 + 0.28, 0.00, glide],
        [DUR,           0.00],
      ]) + shR * 0.55;
  
      // Seamless transition between Whole (0) → Split Halves → Facet-by-Facet 3D Explosion → Re-clamped Split → Hollow → Explode → Exhale!
      const heartSplit = tween(t, [
        [0.0,           0.00],
        [T.drop1 - 0.02,0.00],
        [T.drop1 + 0.25,0.62, ease.outBack],
        [T.line2 - 0.35,0.68],
        [T.line2 + 0.15,0.88, snap],              // Wide jagged split exposed for impaling & stitching!
        [T.line2Mid,    0.82, ease.inOutSine],
        [T.line2Mid+0.8,0.34, ease.outCubic],     // Surgical X-stitches yank the halves violently together!
        [T.line3 - 0.30,0.34],
        [T.line3 + 0.25,0.00, ease.inOutCubic],   // Fuses cleanly into hollow wireframe heart!
        [T.crashTag,    0.00],
        [T.crashTag+0.2,0.75, ease.outBack],
        [T.valley,      0.45],
        [DUR,           0.06, ease.outCubic],
      ]);
  
      // TRUE FACET-BY-FACET 3D EXPLOSION: the exact 24 heart triangles blast outward in Act 2 and pull smoothly back in before Act 3!
      const heartExplode = tween(t, [
        [0.0,           0.00],
        [T.drop1 - 0.01,0.00],
        [T.drop1 + 0.30,0.92, ease.outBack],      // ALL 25 HEART FACETS BLAST INTO A DENSE IN-FRAME 3D CONSTELLATION!!
        [T.line2 - 0.55,1.02, ease.inOutSine],
        [T.line2 - 0.02,0.00, ease.inExpo],       // Facets SLAM BACK TOGETHER into split halves right as Lance 1 strikes!!
        [T.crashTag,    0.00],
        [T.crashTag+0.28,1.18, ease.outExpo],     // Dramatic supernova facet wreath framing 「ずっと…。」!
        [T.valley,      1.04, ease.inOutSine],
        [DUR,           0.04, ease.outCubic],     // Gently re-coalesces into quiet breathing wireframe heart!
      ]) + (t >= T.drop1 && t < T.line2 - 0.45 ? bp * 0.14 : 0);
  
      // Facet fill level (1 = solid Unknown-Mother-Goose grayscale low-poly heart → 0 = hollow wireframe in Act 4 → refills facet-by-facet 0→1!)
      const heartFill = tween(t, [
        [0.0,           1.00],
        [T.line3 - 0.32,1.00],
        [T.line3 + 0.12,0.00, ease.inCubic],      // Completely drained to crisp white wireframe triangulation!
        [T.line4 - 0.44,1.00, ease.inOutCubic],   // Refills facet-by-facet bottom → top with crimson light!
        [T.line5 - 0.15,1.00],
        [T.line5 + 0.15,0.00, ease.outCubic],     // Hollow stark wireframe for 「ずっと…。」
        [T.crashTag,    0.00],
        [T.crashTag+0.1,1.00, ease.outExpo],
        [T.valley + 0.2,0.75],
        [DUR,           0.00, ease.outCubic],
      ]);
  
      const crimsonMix = tween(t, [
        [0.0,           0.00],                    // Pure monochrome sculpted ash-silver/white (Unknown Mother-Goose!)
        [T.line2Mid,    0.00],
        [T.line3 - 0.1, 0.96, ease.inOutCubic],   // Refills blazing arterial crimson in Act 4!
        [DUR,           0.94],
      ]);
  
      const crackProg = t < T.drop1
        ? ease.outCubic(seg(t, T.vocalPickup, T.drop1 - 0.10))
        : (t >= T.line5 && t < T.crashTag ? 1.0 : 0.0);
      const stitchProg = win(t, T.line2Mid + 0.08, T.line3 + 0.05, 0.72, 0.34, ease.outCubic);
  
      const heroAlpha = 1 - win(t, T.line4 + 0.06, T.line5 - 0.05, 0.16, 0.16);
      const corridorAlpha = win(t, T.line4 - 0.20, T.line5 + 0.25, 0.28, 0.28);
      const matrixMix = spring(t - T.matrixSplit, { freq: 3.4, damp: 0.76 }) * (1 - seg(t, T.line5 - 0.42, T.line5 + 0.05));
      const collapseToOne = seg(t, T.line5 - 0.42, T.line5 + 0.10);
  
      // ── 1. Background: Opaque Obsidian + MARETU Perspective Checkerboard Floor ──
      const gridAlpha = tween(t, [
        [0.0,           0.46],
        [T.drop1,       0.32],
        [T.line2,       0.78, ease.outCubic],
        [T.line3,       0.18, ease.inOutCubic],
        [T.line4,       0.06],
        [T.line5,       0.10],
        [T.valley,      0.24],
        [DUR,           0.32],
      ]);
  
      ctx.save();
      drawMaretuStageBg(ctx, W, H, U, {
        crimsonGlow: inFreeze ? 0.06 : 0.14 + bp * 0.26 + (t >= T.line3 && t < T.line4 ? 0.14 : 0),
        cx: heartCx + shX, cy: heartCy + shY,
        gridAlpha,
        gridTravel: inFreeze ? T.razorSilence * 4.5 : t * (t >= T.line2 && t < T.line3 ? 7.2 : 3.2),
        gridRoll: heartRoll,
        gridPitch: t >= T.line2 && t < T.line3 ? 0.08 : 0.03,
        checkerPulse: bp,
      });
  
      // ── 2. Behind-Heart Kinetics: Implosion (1B), ECG Horizon (1 & 6 & 7B), Facet Swirl (4), Poly-Heart Tunnel (5) ──
      const imp1 = seg(t, T.vocalPickup, T.drop1);
      if (imp1 > 0.005 && t < T.drop1 + 0.05) {
        const pCam = createCam3D({ W, H, pos: [0, 0, 4.4], target: [0, 0, 0], roll: 0, fov: 1.15, cx: heartCx, cy: heartCy });
        drawParticleField3D(ctx, W, H, U, pCam, {
          count: 950, mode: 'implode', progress: imp1, beatPulse: bp, crimsonFrac: 0.36, alpha: 0.9, seed: 111,
        });
      }
  
      const ecgAlpha1 = 1 - seg(t, T.drop1, T.drop1 + 0.35);
      const ecgAlpha6 = win(t, T.line5 - 0.12, T.crashTag + 0.05, 0.20, 0.05);
      const ecgAlpha7 = seg(t, T.valley + 0.2, T.valley + 1.1) * 0.48;
      const ecgA = Math.max(ecgAlpha1 * 0.85, ecgAlpha6 * 0.96, ecgAlpha7);
      if (ecgA > 0.01) {
        drawPulseHorizon(ctx, W, H, U, {
          y: ecgAlpha7 > 0.1 && t > T.valley ? H * 0.84 : heartCy,
          time: inFreeze ? T.razorSilence : t,
          energy: inFreeze ? 0 : clamp(au.rms * 1.35 + (t >= T.vocalPickup && t < T.drop1 ? 0.6 : 0.15)),
          flatline: inFreeze ? 1 : 0,
          alpha: ecgA,
        });
      }
  
      // Act 2 background velocity streaks accompanying the 24 exploding heart facets!
      const exp2Alpha = win(t, T.drop1, T.line2 + 0.1, 0.03, 0.35);
      if (exp2Alpha > 0.01) {
        const lt2 = Math.max(0, t - T.drop1);
        const pCam2 = createCam3D({ W, H, pos: [Math.sin(lt2 * 0.4) * 4.8, 0.2, Math.cos(lt2 * 0.4) * 4.8], target: [0, 0, 0], roll: shR * 0.5, fov: 1.15, cx: heartCx + shX, cy: heartCy + shY });
        drawParticleField3D(ctx, W, H, U, pCam2, {
          count: 1100, mode: 'explode', progress: lt2, speed: 1.15, beatPulse: bp, crimsonFrac: 0.34, alpha: exp2Alpha * 0.85, seed: 222,
        });
      }
  
      // Act 4 swirling triangular facets & ribbons refilling the hollowed wireframe heart!
      const swirlAlpha = win(t, T.line3 - 0.28, T.line4 + 0.08, 0.45, 0.35);
      if (swirlAlpha > 0.01) {
        drawReclaimFacetSwirl(ctx, heartCx + shX, heartCy + shY, U, {
          count: 880, progress: Math.max(0, t - T.line3 + 0.4), beatPulse: bp, alpha: swirlAlpha,
        });
      }
  
      // Act 5 infinite 22-layer angular polygonal heart tunnel → smooth 3×3 obsessive faceted heart matrix!
      if (corridorAlpha > 0.01) {
        const lt5 = Math.max(0, t - T.line4);
        const twist =
          spring(t - T.line4, { freq: 2.6, damp: 0.72 }) * 0.28 -
          spring(t - (T.line4 + BAR), { freq: 2.6, damp: 0.72 }) * 0.56 +
          spring(t - T.matrixSplit, { freq: 2.8, damp: 0.70 }) * 0.40;
        drawInfinitePolyHeartCorridor(ctx, W, H, U, {
          travel: lt5 * 0.95, twist, beatPulse: bp,
          matrixMix: clamp(matrixMix, 0, 1),
          collapseToOne: clamp(collapseToOne, 0, 1),
          alpha: corridorAlpha,
        });
      }
  
      // Act 7 supernova particles → weightless floating embers in decompression valley
      if (t >= T.crashTag) {
        const lt7 = t - T.crashTag;
        const vMix = seg(t, T.valley, T.valley + 0.75);
        const pCam7 = createCam3D({ W, H, pos: [Math.sin(lt7 * 0.3) * 4.8, 0, Math.cos(lt7 * 0.3) * 4.8], target: [0, 0, 0], roll: shR * 0.6, fov: 1.15, cx: heartCx + shX, cy: heartCy + shY });
        if (vMix < 0.98) {
          drawParticleField3D(ctx, W, H, U, pCam7, {
            count: 1400, mode: 'explode', progress: lt7 * 1.15, speed: 1.35, beatPulse: bp, crimsonFrac: 0.44, alpha: 1 - vMix, seed: 701,
          });
        }
        if (vMix > 0.01) {
          drawParticleField3D(ctx, W, H, U, pCam7, {
            count: 480, mode: 'embers', progress: Math.max(0, t - T.valley), beatPulse: bp * 0.3, crimsonFrac: 0.42, alpha: vMix * 0.85, seed: 777,
          });
        }
      }
  
      // ── 3. THE UNIFIED 24-FACET 3D LOW-POLY GEOMETRIC HEART PROTAGONIST ──
      const preTremor = win(t, T.vocalPickup, T.drop1, 0.10, 0.02) * 7 * U;
      const tx = preTremor ? (noise1(t * 72, 3) - 0.5) * 2 * preTremor : 0;
      const ty = preTremor ? (noise1(t * 72, 17) - 0.5) * 2 * preTremor : 0;
      const echoRings = (t >= T.drop1 && t < T.line2) ? 5 : (t >= T.line3 && t < T.line4 ? 3 : (t < T.drop1 ? 2 : 0));
      const echoPhase = (t * (t < T.drop1 ? 0.45 : 1.15)) % 1;
  
      drawLowPolyHeart3D(ctx, W, H, U, HEART_MESH, {
        cx: heartCx + shX, cy: heartCy + shY,
        scale: baseHeartScale,
        yaw: heartYaw, pitch: heartPitch, roll: heartRoll,
        split: heartSplit, explode: heartExplode,
        spinTime: t >= T.crashTag ? (t - T.crashTag) * 1.2 : Math.max(0, t - T.drop1),
        crackProg, fillLevel: heartFill, crimsonMix,
        stitchProg, echoRings, echoPhase,
        beatScale: 1 + lubDub, tremorX: tx, tremorY: ty, alpha: heroAlpha,
      });
  
      // ── 4. Act 3 Cruciform Lances Impaling the Split Low-Poly Heart ──
      if (t >= T.line2 - 0.02 && t < T.line3 + 0.35) {
        drawImpalingLances(ctx, heartCx + shX, heartCy + shY, U, LANCES, t, { shatter: seg(t, T.line3 - 0.38, T.line3 + 0.22) });
      }
  
      // ── 5. Angular Polygonal Heart Shockwave Bursts on Drops! ──
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.drop1, t, 1.05);
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.line2Mid, t, 0.78);
      drawPolyHeartShockwave(ctx, heartCx, heartCy, U, T.crashTag, t, 1.15);
  
      // ── 6. Acclaimed Pure Japanese Mincho Subtitles ──
      if (copyT >= T.vocalPickup && copyT < T.drop1) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: '愛していた。',
          y: H * 0.825, reveal: seg(t, T.vocalPickup, T.vocalPickup + 0.50),
          alpha: 1, size: 58, track: 16, slash: seg(t, T.vocalPickup + 0.12, T.drop1),
        });
      } else if (copyT >= T.drop1 && copyT < T.line2) {
        drawMinchoHorizontal(ctx, W, H, U, {
          subText: '愛していた。',
          text: '愛していたのに。',
          y: H * 0.860, subReveal: 1, reveal: seg(t, T.drop1, T.drop1 + 0.50),
          alpha: win(t, T.drop1 - 0.05, T.line2, 0.05, 0.20),
          size: 66, track: 14, slash: seg(t, T.drop1 + 0.06, T.drop1 + 0.56),
        });
      } else if (copyT >= T.line2 && copyT < T.line3) {
        drawMinchoHorizontal(ctx, W, H, U, {
          text: 'こうしてやる、裏切り者は。',
          y: H * 0.860, reveal: seg(t, T.line2 + 0.05, T.line2 + 0.65),
          alpha: win(t, T.line2, T.line3, 0.14, 0.20),
          size: 64, track: 13, slash: seg(t, T.line2 + 0.20, T.line2 + 0.78),
        });
      } else if (copyT >= T.line3 && copyT < T.line4) {
        drawMinchoVerticalPlate(ctx, U, {
          x: 78 * U, y: 132 * U, w: 280 * U, h: 806 * U,
          folio: 'CH.03 · RECLAIM · 01:27',
          colRight: '返してくれ',
          colLeft: '私の想いを。',
          rightReveal: seg(t, T.line3, T.line3 + 0.48),
          leftReveal: seg(t, T.line3 + 0.72, T.line3 + 1.24),
          ruleProgress: seg(t, T.line3 + 0.50, T.line3 + 0.94),
          sealChar: '還',
          sealScale: spring(t - (T.line3 + 0.86), { freq: 3.4, damp: 0.64 }),
          alpha: win(t, T.line3, T.line4, 0.26, 0.22),
        });
      } else if (copyT >= T.line4 && copyT < T.line5) {
        drawMinchoHorizontal(ctx, W, H, U, {
          subText: '愛していた、',
          text: copyT >= T.line4 + 0.72 ? '愛していたのに、' : '',
          y: H * 0.855,
          subReveal: seg(t, T.line4, T.line4 + 0.46),
          reveal: seg(t, T.line4 + 0.72, T.line4 + 1.28),
          alpha: win(t, T.line4, T.line5, 0.18, 0.20),
          size: 64, track: 14, slash: seg(t, T.line4 + 0.66, T.line4 + 1.12),
        });
      } else if (copyT >= T.line5 && copyT < T.valley + 0.30) {
        const isCrash = copyT >= T.crashTag;
        drawMinchoHorizontal(ctx, W, H, U, {
          text: 'ずっと…。',
          y: H * 0.495,
          reveal: seg(t, T.line5, T.line5 + 0.36),
          alpha: isCrash ? (1 - seg(t, T.valley, T.valley + 0.26)) : 1,
          size: isCrash ? 86 : 72,
          track: isCrash ? 26 : 20,
          slash: isCrash ? seg(t, T.crashTag, T.crashTag + 0.32) : 0,
        });
      }
  
      // ── 7. Photosensitive-Safe Negative Proof Flash strictly on the 2 Peak Drops (20.87s apart!) ──
      const neg1 = t >= T.drop1 && t < T.drop1 + 0.22 ? Math.exp(-(t - T.drop1) * 14.0) * 0.92 : 0;
      const neg2 = t >= T.crashTag && t < T.crashTag + 0.20 ? Math.exp(-(t - T.crashTag) * 14.5) * 0.90 : 0;
      applyNegativeImpact(ctx, W, H, Math.max(neg1, neg2));
  
      // Minimalist timestamp anchor
      ctx.save();
      ctx.fillStyle = 'rgba(184, 192, 207, 0.42)';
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
