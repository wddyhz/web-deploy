// shared/maretu-heart.js — Low-Poly Faceted Geometric Heart × MARETU High-Contrast Kinetic Engine
// Inspired by the crisp architectural low-poly faceted heart silhouette (sharp triangular facets + detached
// lower-left splinter sliver) fused with MARETU's stark obsidian / ash-gray / bone-white / arterial-crimson palette
// and seamless one-take transitions (ZERO stiff wipe bars!).

import { clamp, lerp, ease, hash } from '../motion.js';
import { PAL, createCam3D, rotX, rotY, rotZ } from './kinetic3d.js';

// ── Exact Sharp Angular Low-Poly Heart Outer Contour (10 crisp geometric vertices, y+ = DOWN in 2D) ──
export const POLY_HEART_OUTLINE = [
  [ 0.00, -0.46], // 0: sharp top center cleft
  [ 0.34, -0.84], // 1: right upper-inner crown
  [ 0.78, -0.78], // 2: right upper-outer peak
  [ 1.00, -0.42], // 3: right upper cheek
  [ 0.96,  0.00], // 4: right mid flank
  [ 0.56,  0.54], // 5: right lower taper
  [ 0.00,  1.06], // 6: sharp bottom point
  [-0.56,  0.54], // 7: left lower taper
  [-0.96,  0.00], // 8: left mid flank
  [-1.00, -0.42], // 9: left upper cheek
  [-0.78, -0.78], // 10: left upper-outer peak
  [-0.34, -0.84], // 11: left upper-inner crown
];

// Trace the crisp angular polygonal heart contour cleanly at (cx, cy, r)
export function tracePolyHeartPath(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < POLY_HEART_OUTLINE.length; i++) {
    const [vx, vy] = POLY_HEART_OUTLINE[i];
    const x = cx + vx * r, y = cy + vy * r;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
}

// ── Shared 3D Vertex & Facet Topology (used by BOTH Hero 3D Heart & Mini 2D Matrix Hearts!) ──
const HEART_VERTS_3D = [
  [ 0.00, -0.46,  0.14], // 0: top cleft
  [ 0.34, -0.84,  0.12], // 1: R crown inner
  [ 0.78, -0.78,  0.02], // 2: R crown outer
  [ 1.00, -0.42, -0.04], // 3: R cheek
  [ 0.96,  0.00, -0.02], // 4: R mid
  [ 0.56,  0.54,  0.04], // 5: R lower
  [ 0.00,  1.06,  0.02], // 6: bottom apex
  [-0.56,  0.54,  0.04], // 7: L lower
  [-0.96,  0.00, -0.02], // 8: L mid
  [-1.00, -0.42, -0.04], // 9: L cheek
  [-0.78, -0.78,  0.02], // 10: L crown outer
  [-0.34, -0.84,  0.12], // 11: L crown inner

  // Jagged interior center fault seam vertices (splits cleanly between Left & Right halves!)
  [-0.06, -0.14,  0.34], // 12: upper-mid fault
  [ 0.07,  0.18,  0.32], // 13: center fault
  [-0.05,  0.56,  0.22], // 14: lower-mid fault

  // Sculpted interior shoulder ridges giving authentic origami/crystal facet depth!
  [ 0.52, -0.40,  0.28], // 15: R upper ridge
  [ 0.48,  0.08,  0.24], // 16: R mid ridge
  [-0.52, -0.40,  0.28], // 17: L upper ridge
  [-0.48,  0.08,  0.24], // 18: L mid ridge
];

const HEART_FACETS_RAW = [
  // RIGHT HALF (12 crisp triangular facets)
  { v: [0, 1, 15],   side:  1, tone: 0.76 },
  { v: [1, 2, 15],   side:  1, tone: 0.62 },
  { v: [2, 3, 15],   side:  1, tone: 0.86 },
  { v: [3, 4, 15],   side:  1, tone: 0.48 },
  { v: [4, 16, 15],  side:  1, tone: 0.34 },
  { v: [0, 15, 12],  side:  1, tone: 0.52 },
  { v: [12, 15, 16], side:  1, tone: 0.66 },
  { v: [12, 16, 13], side:  1, tone: 0.28 },
  { v: [4, 5, 16],   side:  1, tone: 0.58 },
  { v: [13, 16, 5],  side:  1, tone: 0.40 },
  { v: [13, 5, 14],  side:  1, tone: 0.50 },
  { v: [14, 5, 6],   side:  1, tone: 0.30 },

  // LEFT HALF (12 crisp triangular facets)
  { v: [0, 17, 11],  side: -1, tone: 0.56 },
  { v: [11, 17, 10], side: -1, tone: 0.72 },
  { v: [10, 17, 9],  side: -1, tone: 0.88 },
  { v: [9, 17, 8],   side: -1, tone: 0.38 },
  { v: [8, 17, 18],  side: -1, tone: 0.48 },
  { v: [0, 12, 17],  side: -1, tone: 0.32 },
  { v: [12, 18, 17], side: -1, tone: 0.60 },
  { v: [12, 13, 18], side: -1, tone: 0.44 },
  { v: [8, 18, 7],   side: -1, tone: 0.68 },
  { v: [13, 7, 18],  side: -1, tone: 0.34 },
  { v: [13, 14, 7],  side: -1, tone: 0.54 },
  { v: [14, 6, 7],   side: -1, tone: 0.42 },
];

const SLIVER_VERTS_3D = [
  [-0.98, 0.22, 0.06],
  [-0.56, 0.66, 0.08],
  [-0.14, 1.18, 0.04],
];

// Fast crisp 2D miniature low-poly faceted heart (matches hero mesh 1:1, including detached splinter sliver!)
export function drawMiniFacetedHeart(ctx, cx, cy, r, U, { isCrimson = false, alpha = 1, rot = 0 } = {}) {
  if (r <= 2 || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(alpha);
  ctx.translate(cx, cy);
  if (rot) ctx.rotate(rot);

  const drawTri = (p0, p1, p2, tone, isSliver = false) => {
    ctx.beginPath();
    ctx.moveTo(p0[0] * r, p0[1] * r);
    ctx.lineTo(p1[0] * r, p1[1] * r);
    ctx.lineTo(p2[0] * r, p2[1] * r);
    ctx.closePath();
    if (isCrimson || isSliver) {
      const rr = Math.round(lerp(115, 242, tone));
      const gg = Math.round(lerp(10, 34, tone));
      const bb = Math.round(lerp(22, 54, tone));
      ctx.fillStyle = `rgb(${rr}, ${gg}, ${bb})`;
    } else {
      const gv = Math.round(lerp(62, 240, tone));
      ctx.fillStyle = `rgb(${gv}, ${gv + 2}, ${gv + 6})`;
    }
    ctx.fill();
    ctx.strokeStyle = isCrimson ? 'rgba(242, 244, 248, 0.36)' : 'rgba(10, 12, 18, 0.38)';
    ctx.lineWidth = Math.max(0.7, 0.9 * U);
    ctx.stroke();
  };

  for (const f of HEART_FACETS_RAW) {
    drawTri(HEART_VERTS_3D[f.v[0]], HEART_VERTS_3D[f.v[1]], HEART_VERTS_3D[f.v[2]], f.tone, false);
  }
  drawTri(
    [SLIVER_VERTS_3D[0][0] - 0.06, SLIVER_VERTS_3D[0][1] + 0.04],
    [SLIVER_VERTS_3D[1][0] - 0.06, SLIVER_VERTS_3D[1][1] + 0.04],
    [SLIVER_VERTS_3D[2][0] - 0.06, SLIVER_VERTS_3D[2][1] + 0.04],
    0.82, true,
  );
  ctx.restore();
}

// ── Exact 24-Facet 3D Low-Poly Geometric Heart Mesh + Iconic Detached Lower-Left Splinter Sliver! ──
export function buildLowPolyHeartMesh() {
  const V = HEART_VERTS_3D;
  const raw = HEART_FACETS_RAW;
  const sliverVerts = SLIVER_VERTS_3D;

  const makeFacet = (pts3, side, tone, idx, isSliver = false) => {
    const c = [
      (pts3[0][0] + pts3[1][0] + pts3[2][0]) / 3,
      (pts3[0][1] + pts3[1][1] + pts3[2][1]) / 3,
      (pts3[0][2] + pts3[1][2] + pts3[2][2]) / 3,
    ];
    const len = Math.hypot(c[0], c[1], c[2]) || 1;
    // Outward blast direction biased slightly forward/outward for thrilling 3D shard explosion
    const dir = [c[0] / len, c[1] / len, (c[2] / len) + (hash(idx, 53) - 0.4) * 0.85];
    const local = pts3.map(p => [p[0] - c[0], p[1] - c[1], p[2] - c[2]]);
    // Bottom-to-top normalized height (0 at bottom tip y=+1.06, 1 at top crown y=-0.84) for facet-by-facet refill!
    const heightRank = clamp((1.05 - c[1]) / 1.85, 0, 1);
    return {
      idx, side, tone, isSliver,
      center: c, dir, local, heightRank,
      speed: 0.72 + hash(idx, 89) * 1.35,
      spinX: (hash(idx, 107) - 0.5) * 4.8,
      spinY: (hash(idx, 131) - 0.5) * 5.2,
      spinZ: (hash(idx, 157) - 0.5) * 4.2,
      isCrimsonAccent: hash(idx, 211) > 0.72 || isSliver,
    };
  };

  const facets = raw.map((f, i) => makeFacet(f.v.map(id => V[id]), f.side, f.tone, i, false));
  facets.push(makeFacet(sliverVerts, -1, 0.78, facets.length, true));

  const faultSeam = [V[0], V[12], V[13], V[14], V[6]];
  return { facets, faultSeam };
}

// ── Background: Opaque Charcoal-Obsidian Void (Zero Blackdetect!) + MARETU Monochrome / Inverted Stage ──
export function drawMaretuStageBg(ctx, W, H, U, {
  crimsonGlow = 0.22,
  ashGlow = 0.16,
  monochrome = false,  // true = pure black / charcoal / ash-silver MARETU monochrome (ZERO red floor/glow!)
  invertMix = 0,       // 0 = dark obsidian, 1 = stark sterile chalk-white inverted interior (Final Chorus!)
  cx = W * 0.5,
  cy = H * 0.5,
  gridAlpha = 0.42,
  gridTravel = 0,
  gridRoll = 0,
  gridPitch = 0.04,
  checkerPulse = 0,
  crosshairAlpha = 0,  // subtle MARETU architectural calibration crosshair ticks in monochrome chapters
} = {}) {
  const inv = clamp(invertMix, 0, 1);

  // 100% opaque base fill FIRST (zero ghosting + guaranteed > 6% luma so blackdetect NEVER false-triggers!)
  const bgR = Math.round(lerp(16, 234, inv));
  const bgG = Math.round(lerp(18, 236, inv));
  const bgB = Math.round(lerp(24, 240, inv));
  ctx.fillStyle = `rgb(${bgR}, ${bgG}, ${bgB})`;
  ctx.fillRect(0, 0, W, H);

  const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.min(W, H) * 0.78);
  if (inv > 0.5) {
    // Inverted chalk-white surgical interior with subtle graphite vignette & optional crimson pulse core
    g.addColorStop(0, monochrome ? 'rgba(250, 251, 254, 0.92)' : `rgba(217, 22, 43, ${clamp(crimsonGlow * 0.22, 0, 0.22)})`);
    g.addColorStop(0.55, 'rgba(222, 225, 232, 0.42)');
    g.addColorStop(1, 'rgba(176, 181, 192, 0.52)');
  } else if (monochrome) {
    // Pure MARETU obsidian-charcoal + cold ash-silver studio spotlight (ZERO red!)
    const ag = clamp(ashGlow, 0.08, 0.40);
    g.addColorStop(0, `rgba(138, 146, 162, ${ag})`);
    g.addColorStop(0.42, 'rgba(38, 42, 52, 0.58)');
    g.addColorStop(1, 'rgba(16, 18, 24, 0)');
  } else {
    // Climax obsidian + arterial crimson glow (with guaranteed safe ash base floor!)
    g.addColorStop(0, `rgba(156, 16, 32, ${clamp(crimsonGlow, 0.08, 0.58)})`);
    g.addColorStop(0.45, 'rgba(30, 32, 44, 0.62)');
    g.addColorStop(1, 'rgba(16, 18, 24, 0)');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Optional crisp MARETU monochrome architectural corner frame & calibration ticks
  if (crosshairAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = clamp(crosshairAlpha);
    const inkCol = inv > 0.5 ? 'rgba(20, 22, 30, 0.26)' : 'rgba(220, 225, 235, 0.20)';
    ctx.strokeStyle = inkCol;
    ctx.lineWidth = 1.1 * U;
    // Outer gallery framing hairlines
    const m = 42 * U;
    ctx.strokeRect(m, m, W - m * 2, H - m * 2);
    // Subtle center calibration sightlines
    ctx.beginPath();
    ctx.moveTo(cx - 26 * U, cy); ctx.lineTo(cx + 26 * U, cy);
    ctx.moveTo(cx, cy - 26 * U); ctx.lineTo(cx, cy + 26 * U);
    ctx.stroke();
    // Side ruler graduations (authentic MARETU minimalist geometric precision!)
    for (let i = -6; i <= 6; i++) {
      const yy = H * 0.5 + i * 68 * U;
      const tick = i % 3 === 0 ? 18 * U : 9 * U;
      ctx.beginPath();
      ctx.moveTo(m, yy); ctx.lineTo(m + tick, yy);
      ctx.moveTo(W - m, yy); ctx.lineTo(W - m - tick, yy);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (gridAlpha <= 0.01) return;

  const proj = createCam3D({
    W, H, pos: [0, gridPitch * 2.2, 3.2], target: [0, 0, -6], roll: gridRoll, fov: 1.22, cx, cy,
  });

  ctx.save();
  ctx.globalAlpha = clamp(gridAlpha);
  const sp = 0.95;
  const zShift = ((gridTravel % sp) + sp) % sp;

  for (let iz = 1; iz < 14; iz++) {
    const z0 = -iz * sp + zShift + 1.4;
    const z1 = z0 - sp;
    const depthFade = clamp(1 - iz / 14);
    for (let ix = -6; ix < 6; ix++) {
      if ((ix + iz + Math.floor(gridTravel / sp)) % 2 !== 0) continue;
      const p00 = proj(ix * sp, -2.35, z0);
      const p10 = proj((ix + 1) * sp, -2.35, z0);
      const p11 = proj((ix + 1) * sp, -2.35, z1);
      const p01 = proj(ix * sp, -2.35, z1);
      if (!p00 || !p10 || !p11 || !p01) continue;
      ctx.fillStyle = inv > 0.5
        ? `rgba(18, 20, 28, ${depthFade * (0.065 + checkerPulse * 0.04)})`
        : `rgba(242, 244, 248, ${depthFade * (0.055 + checkerPulse * 0.036)})`;
      ctx.beginPath();
      ctx.moveTo(p00.x, p00.y); ctx.lineTo(p10.x, p10.y); ctx.lineTo(p11.x, p11.y); ctx.lineTo(p01.x, p01.y);
      ctx.closePath(); ctx.fill();
    }
  }

  for (const yLvl of [-2.35, 2.35]) {
    const isTop = yLvl > 0;
    ctx.lineWidth = 1.05 * U;
    for (let iz = 0; iz < 16; iz++) {
      const z = -iz * sp + zShift + 1.4;
      const p0 = proj(-9.5, yLvl, z), p1 = proj(9.5, yLvl, z);
      if (p0 && p1) {
        const a = clamp(1 - iz / 16) * (isTop ? 0.24 : 0.34);
        if (inv > 0.5) {
          ctx.strokeStyle = isTop && !monochrome ? `rgba(186, 16, 34, ${a})` : `rgba(18, 20, 28, ${a})`;
        } else if (monochrome) {
          ctx.strokeStyle = isTop ? `rgba(168, 176, 190, ${a * 0.72})` : `rgba(242, 244, 248, ${a})`;
        } else {
          ctx.strokeStyle = isTop ? `rgba(217, 22, 43, ${a})` : `rgba(242, 244, 248, ${a})`;
        }
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }
    }
    for (let ix = -8; ix <= 8; ix++) {
      const p0 = proj(ix * sp, yLvl, 1.4), p1 = proj(ix * sp, yLvl, -14.0);
      if (p0 && p1) {
        if (inv > 0.5) {
          ctx.strokeStyle = ix % 4 === 0 && !monochrome ? 'rgba(186, 16, 34, 0.26)' : 'rgba(18, 20, 28, 0.16)';
        } else if (monochrome) {
          ctx.strokeStyle = ix % 4 === 0 ? 'rgba(220, 226, 236, 0.22)' : 'rgba(184, 192, 207, 0.12)';
        } else {
          ctx.strokeStyle = ix % 4 === 0 ? 'rgba(217, 22, 43, 0.24)' : 'rgba(242, 244, 248, 0.14)';
        }
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }
    }
  }
  ctx.restore();
}

// ── HERO PROTAGONIST: 24-Facet 3D Low-Poly Geometric Heart (Morphs Seamlessly Between Whole / Split / Exploded / Hollow Wireframe / Facet-by-Facet Refill!) ──
export function drawLowPolyHeart3D(ctx, W, H, U, mesh, {
  cx = W * 0.5,
  cy = H * 0.48,
  scale = 240,       // screen radius in px (smoothly zooms up to 1600px for zoom-through!)
  yaw = 0,           // 3D Y-axis rotation
  pitch = 0,         // 3D X-axis rotation
  roll = 0,          // 2D/Z-axis tilt (Dutch angle!)
  split = 0,         // 0 = fused whole low-poly heart, 1 = left & right halves pried cleanly apart!
  explode = 0,       // 0 = intact halves, 1+ = all 24 triangular facets blast & spin into 3D space!
  spinTime = 0,      // drives individual facet 3D tumble when explode > 0
  crackProg = 0,     // 0..1 blazing crimson crack ripping down the central fault seam before split
  fillLevel = 1,     // 0 = hollowed-out crisp wireframe triangulation, 0..1 = refills facet-by-facet bottom → top!
  crimsonMix = 0,    // 0 = crisp monochrome silver/ash/white facets (Unknown Mother-Goose style!), 1 = blazing crimson facets!
  stitchProg = 0,    // 0..1 jagged crimson surgical X-stitches stapling the split chasm shut!
  echoRings = 0,     // radiating angular polygonal heart echo outlines
  echoPhase = 0,
  beatScale = 1,
  tremorX = 0,
  tremorY = 0,
  alpha = 1,
  monochrome = false, // true = pure black/silver/bone facets & monochrome echoes (ZERO crimson!)
  inverted = false,   // true = dark obsidian facets on chalk-white stage!
  carveScars = 0,     // 0..1 diagonal carved notches etched across facets (「身体中に 刻みつけよう」)
  desiccate = 0,      // 0..1 pale dry chalk fracture cracks (「乾ききった おままごと」)
  rotDecay = 0,       // 0..1 blackened ink corruption creeping across facets (「腐りきった おままごと」)
  crackColor = null,
}) {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);

  const px = cx + tremorX;
  const py = cy + tremorY;
  const effScale = scale * beatScale;

  // 1. Radiating concentric ANGULAR polygonal heart echoes behind the heart!
  if (echoRings > 0) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(roll);
    for (let i = 0; i < echoRings; i++) {
      const u = ((echoPhase + i / echoRings) % 1 + 1) % 1;
      const er = effScale * lerp(1.04, 2.75, ease.outCubic(u));
      const ea = Math.pow(1 - u, 1.5) * 0.72;
      const isCrim = !monochrome && i % 2 === 0;
      ctx.strokeStyle = inverted
        ? (isCrim ? `rgba(186, 16, 34, ${ea})` : `rgba(22, 24, 34, ${ea * 0.55})`)
        : (isCrim ? `rgba(224, 20, 42, ${ea})` : `rgba(218, 224, 236, ${ea * (monochrome ? 0.44 : 0.58)})`);
      ctx.lineWidth = lerp(2.6, 0.8, u) * U;
      tracePolyHeartPath(ctx, 0, 0, er);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Inner core glow exposed inside the split/exploded low-poly heart (cold ash in monochrome, crimson in climax!)
  const coreExposure = Math.max(split, explode * 0.85);
  if (coreExposure > 0.08 && effScale < W * 0.9) {
    const cg = ctx.createRadialGradient(px, py + effScale * 0.08, 4, px, py + effScale * 0.08, effScale * (0.7 + coreExposure * 0.65));
    if (monochrome) {
      cg.addColorStop(0, `rgba(224, 228, 236, ${clamp(coreExposure * 0.45, 0, 0.48)})`);
      cg.addColorStop(0.48, `rgba(92, 98, 114, ${clamp(coreExposure * 0.25, 0, 0.28)})`);
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      cg.addColorStop(0, `rgba(255, 36, 58, ${clamp(coreExposure * 0.75, 0, 0.76)})`);
      cg.addColorStop(0.48, `rgba(140, 12, 26, ${clamp(coreExposure * 0.42, 0, 0.45)})`);
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    }
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(px, py + effScale * 0.08, effScale * 1.45, 0, Math.PI * 2); ctx.fill();
  }

  // 2B. Ghosted faceted heart core wireframe remaining at center during explosion so silhouette NEVER vanishes!
  if (explode > 0.12 && effScale < W * 0.85) {
    const ghostAlpha = clamp((explode - 0.12) * 1.1, 0, 0.62);
    ctx.save();
    ctx.globalAlpha *= ghostAlpha;
    ctx.translate(px, py);
    ctx.rotate(roll);
    tracePolyHeartPath(ctx, 0, 0, effScale * 0.96);
    ctx.strokeStyle = monochrome ? 'rgba(220, 226, 236, 0.72)' : 'rgba(255, 36, 58, 0.85)';
    ctx.lineWidth = 2.2 * U;
    ctx.stroke();
    const rGhost = effScale * 0.72;
    ctx.strokeStyle = inverted ? 'rgba(20, 22, 30, 0.34)' : 'rgba(242, 244, 248, 0.34)';
    ctx.lineWidth = 1.05 * U;
    for (const f of HEART_FACETS_RAW) {
      const a = HEART_VERTS_3D[f.v[0]], b = HEART_VERTS_3D[f.v[1]], c = HEART_VERTS_3D[f.v[2]];
      ctx.beginPath();
      ctx.moveTo(a[0] * rGhost, a[1] * rGhost);
      ctx.lineTo(b[0] * rGhost, b[1] * rGhost);
      ctx.lineTo(c[0] * rGhost, c[1] * rGhost);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Project all 25 triangular facets in true 3D perspective (camera distance calibrated so scale = exact px size!)
  const camDist = 5.2;
  const projectPt = (v3) => {
    // Rotate by local heart pitch, yaw, roll
    let p = rotZ(rotY(rotX([v3[0], -v3[1], v3[2]], pitch), yaw), -roll);
    const vz = camDist - p[2];
    if (vz <= 0.15) return null;
    const persp = (camDist / vz) * effScale;
    return { x: px + p[0] * persp, y: py - p[1] * persp, z: vz };
  };

  const drawList = [];
  for (const f of mesh.facets) {
    // Split displacement (left half moves left/up, right half moves right/down; sliver detaches slightly further!)
    const splitMult = f.isSliver ? 0.48 : 0.34;
    const halfDx = f.side * split * splitMult + (f.isSliver ? -0.05 : 0);
    const halfDy = (f.side < 0 ? -0.06 : 0.05) * split + (f.isSliver ? 0.05 : 0);
    const halfRot = f.side * split * 0.14;

    // 3D outward explosion displacement calibrated so ALL 25 spinning facets form a dense, dramatic in-frame halo!
    const blast = explode * (0.28 + (f.speed - 0.72) * 0.46);
    const cx3 = f.center[0] + halfDx + f.dir[0] * blast;
    const cy3 = f.center[1] + halfDy + f.dir[1] * blast * 0.88;
    const cz3 = f.center[2] + f.dir[2] * blast * 0.72;

    const pts = [];
    let zSum = 0;
    for (const lv of f.local) {
      let v = lv;
      // Individual 3D spin when exploding!
      if (explode > 0.002) {
        const sp = explode * spinTime * 0.78;
        v = rotZ(rotY(rotX(v, sp * f.spinX), sp * f.spinY), sp * f.spinZ);
      }
      // Half tilt when split
      if (Math.abs(halfRot) > 0.001) {
        const c = Math.cos(halfRot), s = Math.sin(halfRot);
        v = [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
      }
      const pr = projectPt([cx3 + v[0], cy3 + v[1], cz3 + v[2]]);
      if (!pr) { pts.length = 0; break; }
      pts.push(pr);
      zSum += pr.z;
    }
    if (pts.length === 3) {
      // Dynamic facet lighting shifts subtly as heart rotates in 3D!
      const nRot = rotY(rotX(f.dir, pitch), yaw);
      const dynamicLit = clamp(f.tone + (nRot[0] * -0.14 + nRot[1] * -0.10 + nRot[2] * 0.16), 0.18, 0.96);
      const centerPr = projectPt([cx3, cy3, cz3]);
      drawList.push({ pts, z: zSum / 3, f, lit: dynamicLit, centerPr });
    }
  }
  drawList.sort((a, b) => b.z - a.z);

  // Subtle fracture tethers connecting exploding crystal facets back to the wounded heart core!
  if (explode > 0.18 && effScale < W * 0.85) {
    ctx.save();
    ctx.strokeStyle = monochrome
      ? `rgba(218, 224, 236, ${clamp(explode * 0.28, 0, 0.30)})`
      : `rgba(224, 20, 42, ${clamp(explode * 0.34, 0, 0.36)})`;
    ctx.lineWidth = 1.05 * U;
    for (const { f, centerPr } of drawList) {
      if (!centerPr || f.idx % 2 !== 0) continue;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(centerPr.x, centerPr.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Render sorted triangular facets!
  for (const { pts, f, lit } of drawList) {
    // Facet-by-facet bottom → top refill activation!
    const facetFill = clamp((fillLevel * 1.18 - f.heightRank) * 4.5, 0, 1);

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.lineTo(pts[2].x, pts[2].y);
    ctx.closePath();

    if (facetFill > 0.01) {
      // Optional rot decay (corrupting obsidian facets creeping from lower-left sliver!)
      const rotCell = rotDecay > 0.01 ? clamp((rotDecay * 1.35 - hash(f.idx, 307) * 0.72) * 3.0, 0, 1) : 0;
      const isCrimFacet = !monochrome && (crimsonMix > 0.5 || (f.isCrimsonAccent && (explode > 0.25 || split > 0.35)));
      if (rotCell > 0.25) {
        const darkG = Math.round(lerp(56, 18, rotCell) * (0.6 + lit * 0.5));
        const rotR = Math.round(darkG + (monochrome ? 4 : rotCell * 42));
        ctx.fillStyle = `rgba(${rotR}, ${darkG}, ${darkG + 2}, ${0.95 * facetFill})`;
      } else if (isCrimFacet) {
        const cStr = crimsonMix > 0.5 ? crimsonMix : clamp(Math.max(explode, split));
        const gray = Math.round(lerp(42, 236, lit));
        const r = Math.round(lerp(gray, lerp(115, 238, lit), cStr));
        const g = Math.round(lerp(gray, lerp(12, 34, lit), cStr));
        const b = Math.round(lerp(gray, lerp(24, 52, lit), cStr));
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.92 * facetFill})`;
      } else if (inverted) {
        const gVal = Math.round(lerp(18, 128, lit));
        ctx.fillStyle = `rgba(${gVal}, ${gVal + 2}, ${gVal + 5}, ${0.94 * facetFill})`;
      } else {
        // Pure Unknown-Mother-Goose sculpted gray/silver/chalk facets (desiccate pushes pale chalky contrast!)
        const lo = lerp(48, 126, desiccate);
        const hi = lerp(238, 246, desiccate);
        const gVal = Math.round(lerp(lo, hi, lit));
        ctx.fillStyle = `rgba(${gVal}, ${gVal + 2}, ${gVal + 5}, ${0.94 * facetFill})`;
      }
      ctx.fill();
    } else {
      ctx.fillStyle = inverted ? 'rgba(234, 236, 240, 0.55)' : 'rgba(14, 16, 22, 0.55)';
      ctx.fill();
    }

    // Crisp architectural wireframe facet edge lines (always razor-sharp!)
    const isHollow = facetFill < 0.25;
    if (isHollow) {
      ctx.strokeStyle = inverted
        ? (f.isSliver && !monochrome ? '#C41226' : 'rgba(18, 20, 28, 0.78)')
        : (f.isSliver && !monochrome ? PAL.crimsonBright : 'rgba(236, 240, 246, 0.78)');
    } else if (desiccate > 0.15) {
      ctx.strokeStyle = `rgba(14, 16, 22, ${lerp(0.38, 0.92, desiccate)})`;
    } else {
      ctx.strokeStyle = crimsonMix > 0.5 && !monochrome
        ? 'rgba(242, 244, 248, 0.55)'
        : (inverted ? 'rgba(234, 236, 240, 0.45)' : 'rgba(12, 14, 20, 0.42)');
    }
    ctx.lineWidth = (isHollow ? 1.85 : lerp(1.15, 2.2, desiccate)) * U;
    ctx.stroke();
  }

  // 3B. Carved Scar Lines across heart facets (for 「身体中に 刻みつけよう」!)
  if (carveScars > 0.01 && effScale < W * 0.85) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(roll);
    const scars = [
      [-0.68, -0.32,  0.42,  0.04],
      [-0.55,  0.14,  0.62, -0.24],
      [-0.36,  0.44,  0.46,  0.22],
      [-0.18, -0.58,  0.16,  0.64],
      [ 0.14, -0.48, -0.44,  0.34],
    ];
    for (let i = 0; i < scars.length; i++) {
      const loc = clamp(carveScars * scars.length - i);
      if (loc <= 0.01) continue;
      const k = ease.outExpo(loc);
      const [x0, y0, x1, y1] = scars[i];
      const ex = lerp(x0, x1, k), ey = lerp(y0, y1, k);
      ctx.strokeStyle = '#0B0D12';
      ctx.lineWidth = 4.4 * U;
      ctx.beginPath(); ctx.moveTo(x0 * effScale, y0 * effScale); ctx.lineTo(ex * effScale, ey * effScale); ctx.stroke();
      ctx.strokeStyle = i === scars.length - 1 ? PAL.crimson : 'rgba(242, 244, 248, 0.88)';
      ctx.lineWidth = 1.6 * U;
      ctx.beginPath(); ctx.moveTo(x0 * effScale, y0 * effScale); ctx.lineTo(ex * effScale, ey * effScale); ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Blazing jagged crack ripping down the central fault seam BEFORE split!
  if (crackProg > 0.005 && split < 0.15) {
    const seamPts = mesh.faultSeam.map(projectPt).filter(Boolean);
    if (seamPts.length >= 2) {
      const maxSeg = crackProg * (seamPts.length - 1);
      const last = Math.floor(maxSeg);
      const frac = maxSeg - last;
      ctx.strokeStyle = crackColor || (monochrome ? '#0B0D12' : PAL.crimsonBright);
      ctx.lineWidth = 5.2 * U;
      ctx.lineJoin = 'miter';
      ctx.beginPath();
      ctx.moveTo(seamPts[0].x, seamPts[0].y);
      for (let i = 1; i <= last; i++) ctx.lineTo(seamPts[i].x, seamPts[i].y);
      if (last < seamPts.length - 1) {
        ctx.lineTo(lerp(seamPts[last].x, seamPts[last + 1].x, frac), lerp(seamPts[last].y, seamPts[last + 1].y, frac));
      }
      ctx.stroke();
      ctx.strokeStyle = monochrome ? 'rgba(242, 244, 248, 0.75)' : '#08090E';
      ctx.lineWidth = 1.8 * U;
      ctx.stroke();
    }
  }

  // 5. Jagged MARETU Crimson Surgical X-Stitches forcibly stapling the split faceted chasm shut!
  if (stitchProg > 0.01) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(roll);
    const numStitches = 6;
    const gap = split * effScale * 0.34;
    for (let i = 0; i < numStitches; i++) {
      const local = clamp(stitchProg * numStitches - i);
      if (local <= 0.01) continue;
      const k = ease.outExpo(local);
      const u = (i + 0.5) / numStitches;
      const y = lerp(-effScale * 0.28, effScale * 0.80, u);
      const halfW = (gap + effScale * 0.22 * (1 - u * 0.35)) * k;
      const h = effScale * 0.095;
      ctx.fillStyle = PAL.crimsonBright;
      ctx.beginPath();
      ctx.arc(-halfW, y - h * 0.5, 4 * U, 0, Math.PI * 2);
      ctx.arc( halfW, y - h * 0.5, 4 * U, 0, Math.PI * 2);
      ctx.arc(-halfW, y + h * 0.5, 4 * U, 0, Math.PI * 2);
      ctx.arc( halfW, y + h * 0.5, 4 * U, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PAL.crimsonBright;
      ctx.lineWidth = 3.2 * U;
      ctx.beginPath();
      ctx.moveTo(-halfW, y - h * 0.5); ctx.lineTo(halfW, y + h * 0.5);
      ctx.moveTo( halfW, y - h * 0.5); ctx.lineTo(-halfW, y + h * 0.5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(242, 244, 248, 0.78)';
      ctx.lineWidth = 1.0 * U;
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

// ── Piercing Geometric Lances / Cruciform Blades Impaling the Traitor Heart (「こうしてやる、裏切り者は。」) ──
export function drawImpalingLances(ctx, cx, cy, U, lances, t, { shatter = 0 } = {}) {
  ctx.save();
  for (const lc of lances) {
    const dt = t - lc.t;
    if (dt < 0) continue;
    const slam = ease.outExpo(clamp(dt / 0.11));
    const impactFlash = Math.exp(-dt * 12.0);
    const fade = 1 - clamp(shatter);
    if (fade <= 0.01) continue;

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(cx + lc.ox * U, cy + lc.oy * U);
    ctx.rotate(lc.angle);

    const slide = lerp(-1200, 0, slam) * U;
    const len = 1150 * U;
    const w = (lc.thick || 8.0) * U;

    if (impactFlash > 0.02) {
      ctx.strokeStyle = `rgba(255, 36, 58, ${impactFlash * 0.88})`;
      ctx.lineWidth = (28 * impactFlash + 3) * U;
      ctx.beginPath(); ctx.moveTo(-len * 0.65, 0); ctx.lineTo(len * 0.55, 0); ctx.stroke();
    }

    ctx.translate(slide, 0);
    // Razor-tapered needle-point cruciform blade with obsidian edge separation over bright silver facets!
    ctx.fillStyle = PAL.bone;
    ctx.beginPath();
    ctx.moveTo(-len * 0.58, -w * 0.34);
    ctx.lineTo(len * 0.28, -w * 0.14);
    ctx.lineTo(len * 0.48, 0);
    ctx.lineTo(len * 0.28, w * 0.14);
    ctx.lineTo(-len * 0.58, w * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(7, 8, 13, 0.86)';
    ctx.lineWidth = 1.8 * U;
    ctx.stroke();

    ctx.strokeStyle = PAL.crimsonBright;
    ctx.lineWidth = 2.0 * U;
    ctx.beginPath(); ctx.moveTo(-len * 0.55, 0); ctx.lineTo(len * 0.46, 0); ctx.stroke();

    ctx.fillStyle = PAL.crimson;
    ctx.fillRect(-len * 0.34, -w * 2.8, w * 0.85, w * 5.6);
    ctx.strokeStyle = 'rgba(7, 8, 13, 0.72)';
    ctx.lineWidth = 1.2 * U;
    ctx.strokeRect(-len * 0.34, -w * 2.8, w * 0.85, w * 5.6);

    if (dt < 0.42) {
      const ru = dt / 0.42;
      ctx.strokeStyle = `rgba(255, 46, 67, ${(1 - ru) * 0.9})`;
      ctx.lineWidth = (3.5 * (1 - ru) + 0.8) * U;
      ctx.beginPath(); ctx.arc(0, 0, lerp(14, 145, ease.outExpo(ru)) * U, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

// ── Swirling Triangular Shards & Crimson Memory Ribbons Pouring Back Into the Hollow Faceted Heart! ──
export function drawReclaimFacetSwirl(ctx, cx, cy, U, {
  count = 850,
  progress = 0,
  beatPulse = 0,
  alpha = 1,
}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);

  for (let r = 0; r < 4; r++) {
    const baseA = (r / 4) * Math.PI * 2 + progress * 0.95;
    const isCrim = r % 2 === 0;
    ctx.strokeStyle = isCrim ? `rgba(224, 20, 42, ${0.76 + beatPulse * 0.22})` : 'rgba(242, 244, 248, 0.56)';
    ctx.lineWidth = (isCrim ? 2.6 : 1.5) * U;
    ctx.beginPath();
    for (let s = 0; s <= 56; s++) {
      const u = s / 56;
      const rad = lerp(42, 960, u * u) * U;
      const a = baseA + (1 - u) * 4.8;
      const px = cx + Math.cos(a) * rad * 1.15;
      const py = cy + Math.sin(a) * rad * 0.84;
      s ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke();
  }

  for (let i = 0; i < count; i++) {
    const u1 = hash(i, 401);
    const u2 = hash(i, 419);
    const u3 = hash(i, 439);
    const cyc = ((u3 - progress * (0.24 + u1 * 0.18)) % 1 + 1) % 1;
    const rNow = (36 + Math.pow(cyc, 1.35) * 940) * U;
    const rPrev = (36 + Math.pow(clamp(cyc + 0.032, 0, 1), 1.35) * 940) * U;
    const ang = u1 * Math.PI * 2 + (1 - cyc) * 6.5 + progress * (1.1 + (1 - cyc) * 1.2);
    const angP = ang - (0.12 + (1 - cyc) * 0.20);
    const x0 = cx + Math.cos(angP) * rPrev * 1.15;
    const y0 = cy + Math.sin(angP) * rPrev * 0.84;
    const x1 = cx + Math.cos(ang) * rNow * 1.15;
    const y1 = cy + Math.sin(ang) * rNow * 0.84;

    const isCrim = u2 < 0.48;
    const a = Math.sin(cyc * Math.PI) * (0.62 + beatPulse * 0.35);
    ctx.strokeStyle = isCrim ? `rgba(235, 26, 48, ${a})` : `rgba(242, 244, 248, ${a})`;
    ctx.lineWidth = (1.0 + (1 - cyc) * 2.1) * U;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();

    // Every 24th swirling piece is a razor-sharp low-poly triangular facet shard flying home into the heart!
    if (i % 24 === 0 && cyc > 0.10 && cyc < 0.88) {
      const sz = (7 + (1 - cyc) * 11) * U;
      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(ang + progress * 3.0);
      ctx.beginPath();
      ctx.moveTo(0, -sz); ctx.lineTo(sz * 0.82, sz * 0.68); ctx.lineTo(-sz * 0.82, sz * 0.48); ctx.closePath();
      ctx.fillStyle = isCrim ? `rgba(224, 20, 42, ${a})` : `rgba(226, 230, 238, ${a})`;
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

// ── WORLD 5: 22-Layer Infinite ANGULAR POLY-HEART Tunnel → Smooth 3×3 Obsessive Faceted Heart Matrix! ──
export function drawInfinitePolyHeartCorridor(ctx, W, H, U, {
  travel = 0,
  twist = 0,
  beatPulse = 0,
  matrixMix = 0,
  collapseToOne = 0,
  alpha = 1,
}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);

  const drawSingleTunnel = (cx, cy, maxR, localRot, layers, lineScale) => {
    const step = 1 / layers;
    const phase = ((travel % step) + step) % step;
    for (let i = layers - 1; i >= 0; i--) {
      const u = clamp(i * step + phase, 0.001, 1);
      const depth = Math.pow(u, 2.02);
      const hr = maxR * depth * (1 + beatPulse * 0.06);
      const idx = Math.floor(travel / step) + i;
      const isCrim = idx % 3 === 0;
      const a = clamp(Math.sin(u * Math.PI) * 1.35, 0, 1);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(localRot * (1 - u));
      tracePolyHeartPath(ctx, 0, 0, hr);
      ctx.strokeStyle = isCrim
        ? `rgba(224, 20, 42, ${a * (0.88 + beatPulse * 0.12)})`
        : `rgba(242, 244, 248, ${a * 0.72})`;
      ctx.lineWidth = (lerp(0.9, 4.4, depth) * lineScale) * U;
      ctx.stroke();
      ctx.restore();
    }
  };

  const spread = matrixMix * (1 - collapseToOne);
  if (spread < 0.02) {
    drawSingleTunnel(W * 0.5, H * 0.49, Math.max(W, H) * 0.78 * (1 - collapseToOne * 0.70), twist, 22, 1.0);
  } else {
    const cellW = W / 3, cellH = H / 3;
    for (let gy = -1; gy <= 1; gy++) {
      for (let gx = -1; gx <= 1; gx++) {
        const isCenter = gx === 0 && gy === 0;
        const isSubtitleCell = gx === 0 && gy === 1; // keep bottom-center subtle so horizontal subtitle pops cleanly!
        const px = W * 0.5 + gx * cellW * spread;
        const py = H * 0.5 + gy * cellH * spread;
        const rMax = lerp(Math.max(W, H) * 0.78, Math.min(cellW, cellH) * 0.56, spread);
        const cellAlpha = (isCenter ? 1 : clamp(spread * 1.4) * (1 - collapseToOne)) * (isSubtitleCell ? 0.34 : 1);
        if (cellAlpha <= 0.02) continue;
        ctx.save();
        ctx.globalAlpha *= cellAlpha;
        drawSingleTunnel(px, py, rMax, twist * (isCenter ? 1 : -0.7), isCenter ? 16 : 10, isCenter ? 0.9 : 0.7);
        const innerR = lerp(0, 72, spread) * (1 + beatPulse * 0.12) * U;
        if (innerR > 4 && !isSubtitleCell) {
          drawMiniFacetedHeart(ctx, px, py, innerR, U, {
            isCrimson: (gx + gy) % 2 === 0,
            alpha: 0.96,
            rot: twist * (isCenter ? 0.28 : -0.22),
          });
        }
        ctx.restore();
      }
    }
    ctx.save();
    ctx.strokeStyle = `rgba(224, 20, 42, ${spread * 0.65 * (1 - collapseToOne)})`;
    ctx.lineWidth = 1.8 * U;
    for (let k = 1; k <= 2; k++) {
      ctx.beginPath(); ctx.moveTo(k * cellW, 0); ctx.lineTo(k * cellW, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, k * cellH); ctx.lineTo(W, k * cellH); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

// ── Expanding Angular Polygonal Heart Shockwave Bursts! ──
export function drawPolyHeartShockwave(ctx, cx, cy, U, hitTime, t, dur = 1.1, { monochrome = false, inverted = false } = {}) {
  const u = (t - hitTime) / dur;
  if (u <= 0 || u >= 1) return;
  const k = ease.outExpo(u);
  const a = Math.pow(1 - u, 1.5);
  ctx.save();
  tracePolyHeartPath(ctx, cx, cy, lerp(52, 1120, k) * U);
  ctx.strokeStyle = inverted
    ? (monochrome ? `rgba(18, 20, 28, ${a * 0.85})` : `rgba(196, 16, 36, ${a * 0.92})`)
    : (monochrome ? `rgba(228, 232, 240, ${a * 0.82})` : `rgba(255, 36, 58, ${a * 0.95})`);
  ctx.lineWidth = lerp(10, 1.4, k) * U;
  ctx.stroke();

  tracePolyHeartPath(ctx, cx, cy, lerp(32, 840, k) * U);
  ctx.strokeStyle = inverted ? `rgba(18, 20, 28, ${a * 0.65})` : `rgba(242, 244, 248, ${a * 0.70})`;
  ctx.lineWidth = lerp(4.5, 0.9, k) * U;
  ctx.stroke();
  ctx.restore();
}

// ═══════════════════════════════════════════════════════════════════════════
// NEW MONOCHROME MARETU MOTIFS (Honoring original PV rings/grids/cages/vitrine
// + 100% Inside-Out Final Chorus Chamber — ZERO word-cloud clutter!)
// ═══════════════════════════════════════════════════════════════════════════

// 1. MARETU Iconic Monochrome Surgical Light / Revolver-Chamber Concentric Rings!
export function drawMaretuRings(ctx, cx, cy, U, {
  time = 0,
  beatPulse = 0,
  radius = 340,
  chambers = 6,      // 6 = revolver / surgical light ring array (iconic MARETU circle motif!)
  spin = 0.25,
  ringCount = 3,
  alpha = 1,
  crimsonPin = false,
  inverted = false,
} = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(cx, cy);

  const ink = inverted ? 'rgba(20, 22, 30,' : 'rgba(224, 228, 238,';
  const dimInk = inverted ? 'rgba(20, 22, 30,' : 'rgba(156, 164, 180,';

  // Concentric precision rings + subtle engraved degree ticks
  for (let i = 0; i < ringCount; i++) {
    const r = (radius * (0.72 + i * 0.26) + beatPulse * (12 + i * 5)) * U;
    ctx.strokeStyle = `${ink} ${0.26 - i * 0.05})`;
    ctx.lineWidth = (i === 0 ? 1.8 : 1.1) * U;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();

    // Dashed inner rotating arc
    if (i === 1) {
      ctx.save();
      ctx.rotate(-time * spin * 0.7);
      ctx.setLineDash([16 * U, 14 * U]);
      ctx.strokeStyle = `${dimInk} 0.34)`;
      ctx.lineWidth = 1.4 * U;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  // Orbiting Revolver / Surgical Lamp Hollow Circles (MARETU 「丸」 motif!)
  if (chambers > 0) {
    const orbitR = radius * 0.96 * U;
    const holeR = radius * 0.145 * U;
    ctx.save();
    ctx.rotate(time * spin);
    for (let k = 0; k < chambers; k++) {
      const a = (k / chambers) * Math.PI * 2 - Math.PI * 0.5;
      const ox = Math.cos(a) * orbitR;
      const oy = Math.sin(a) * orbitR;
      ctx.strokeStyle = (crimsonPin && k === 0) ? 'rgba(217, 22, 43, 0.78)' : `${ink} 0.36)`;
      ctx.lineWidth = (crimsonPin && k === 0 ? 2.2 : 1.4) * U;
      ctx.beginPath(); ctx.arc(ox, oy, holeR, 0, Math.PI * 2); ctx.stroke();

      // Inner small dot or cross inside chamber circle
      ctx.beginPath();
      ctx.moveTo(ox - 5 * U, oy); ctx.lineTo(ox + 5 * U, oy);
      ctx.moveTo(ox, oy - 5 * U); ctx.lineTo(ox, oy + 5 * U);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

// 2. Braided Twin Heartbeat Strands (for 「絡めた鼓動 捧げたもの」)
export function drawBraidedHeartbeat(ctx, W, H, U, {
  time = 0,
  energy = 0.4,
  cy = H * 0.46,
  braidTight = 1,
  crimsonThread = 0.25, // 0 = pure silver/ash, >0 = razor-thin crimson vein in 2nd strand
  alpha = 1,
} = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const steps = 150;
  for (let s = 0; s < 2; s++) {
    const phase = s * Math.PI;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = u * W;
      const env = Math.sin(u * Math.PI);
      const centerPinch = 1 - Math.exp(-Math.pow((u - 0.5) * 4.2, 2)) * (0.45 * braidTight);
      const wave = Math.sin(u * 26 - time * 5.2 + phase) * (54 + energy * 48) * env * centerPinch * U;
      const beatKick = Math.sin(u * 72 + time * 18) * 10 * energy * env * U;
      const y = cy + wave + beatKick;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    if (s === 0) {
      ctx.strokeStyle = 'rgba(232, 236, 244, 0.76)';
      ctx.lineWidth = 2.0 * U;
    } else {
      const cr = Math.round(lerp(150, 217, crimsonThread));
      const cg = Math.round(lerp(158, 28, crimsonThread));
      const cb = Math.round(lerp(174, 46, crimsonThread));
      ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, 0.72)`;
      ctx.lineWidth = 1.7 * U;
    }
    ctx.stroke();
  }
  ctx.restore();
}

// 3. Closing Architectural Cage & Calipers (for 「逃がさないよ / とられたくないよ」)
export function drawClosingCage(ctx, W, H, U, {
  cx = W * 0.5,
  cy = H * 0.46,
  clampProg = 0,     // 0 = wide open edges, 1 = locked tightly around the faceted heart!
  beatPulse = 0,
  alpha = 1,
} = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const k = ease.outExpo(clamp(clampProg));
  const halfSpan = lerp(W * 0.52, 275 * U, k) - beatPulse * 10 * U;

  // Vertical monochrome perspective prison bars sliding inward from left & right!
  const barsPerSide = 6;
  for (let side of [-1, 1]) {
    for (let i = 0; i < barsPerSide; i++) {
      const bx = cx + side * (halfSpan + i * 74 * U);
      const barA = clamp(1 - i * 0.14) * 0.72;
      ctx.strokeStyle = i === 0 ? `rgba(242, 244, 248, ${barA})` : `rgba(164, 172, 188, ${barA * 0.55})`;
      ctx.lineWidth = (i === 0 ? 3.2 : 1.4) * U;
      ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx, H); ctx.stroke();
    }
  }

  // Upper & lower mechanical caliper jaws clamping the heart's crown & apex!
  const vSpan = lerp(H * 0.54, 255 * U, k);
  for (let vSide of [-1, 1]) {
    const by = cy + vSide * vSpan;
    ctx.strokeStyle = 'rgba(232, 236, 244, 0.72)';
    ctx.lineWidth = 2.2 * U;
    ctx.beginPath();
    ctx.moveTo(cx - halfSpan, by); ctx.lineTo(cx + halfSpan, by);
    // Corner locking teeth
    ctx.moveTo(cx - halfSpan, by); ctx.lineTo(cx - halfSpan, by - vSide * 38 * U);
    ctx.moveTo(cx + halfSpan, by); ctx.lineTo(cx + halfSpan, by - vSide * 38 * U);
    ctx.stroke();
  }
  ctx.restore();
}

// 4. Monochrome 3D Isometric Specimen Vitrine & Spreading Black-Ink Rot Cracks (for Verse 2 & Pre-Chorus 2!)
export function drawSpecimenVitrine(ctx, W, H, U, {
  cx = W * 0.5,
  cy = H * 0.47,
  closeProg = 0,     // 0 = unfolded open corners, 1 = hermetically sealed 3D glass cube around heart!
  rotProg = 0,       // 0..1 spreading dark-ink geometric cracks across the sealed glass (「腐りきった」)
  yaw = 0.22,
  pitch = 0.14,
  size = 2.05,
  alpha = 1,
} = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const k = ease.outCubic(clamp(closeProg));
  const half = lerp(3.4, size, k);
  const proj = createCam3D({ W, H, pos: [0, 0, 6.2], target: [0, 0, 0], fov: 1.05, cx, cy });

  const corners = [
    [-half, -half, -half], [half, -half, -half], [half, half, -half], [-half, half, -half],
    [-half, -half,  half], [half, -half,  half], [half, half,  half], [-half, half,  half],
  ].map(v => rotY(rotX(v, pitch), yaw));
  const p = corners.map(v => proj(v[0], v[1], v[2]));

  const edges = [
    [0,1],[1,2],[2,3],[3,0],
    [4,5],[5,6],[6,7],[7,4],
    [0,4],[1,5],[2,6],[3,7],
  ];

  // Subtle frosted glass sheen on front face once sealed
  if (p[4] && p[5] && p[6] && p[7] && k > 0.25) {
    ctx.fillStyle = `rgba(218, 224, 236, ${0.045 * k * (1 - rotProg * 0.6)})`;
    ctx.beginPath();
    ctx.moveTo(p[4].x, p[4].y); ctx.lineTo(p[5].x, p[5].y);
    ctx.lineTo(p[6].x, p[6].y); ctx.lineTo(p[7].x, p[7].y);
    ctx.closePath(); ctx.fill();
  }

  for (let i = 0; i < edges.length; i++) {
    const [a, b] = edges[i];
    if (!p[a] || !p[b]) continue;
    const isFront = i >= 4 && i < 8;
    ctx.strokeStyle = isFront ? 'rgba(242, 244, 248, 0.74)' : 'rgba(168, 176, 192, 0.34)';
    ctx.lineWidth = (isFront ? 2.0 : 1.2) * U;
    ctx.beginPath(); ctx.moveTo(p[a].x, p[a].y); ctx.lineTo(p[b].x, p[b].y); ctx.stroke();
  }

  // Spreading sharp monochrome-black & dried-crimson geometric fracture webs during 「腐りきった おままごと」!
  if (rotProg > 0.01) {
    const branches = 10;
    for (let i = 0; i < branches; i++) {
      const a0 = (i / branches) * Math.PI * 2 + hash(i, 701) * 0.4;
      const len = lerp(30, 440, clamp(rotProg * 1.25 - hash(i, 719) * 0.3)) * U;
      if (len <= 4) continue;
      ctx.beginPath();
      let x = cx, y = cy;
      ctx.moveTo(x, y);
      for (let s = 1; s <= 5; s++) {
        const segL = len / 5;
        const jitter = (hash(i * 11 + s, 733) - 0.5) * 0.55;
        x += Math.cos(a0 + jitter) * segL;
        y += Math.sin(a0 + jitter) * segL;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 4 === 0 ? `rgba(148, 18, 32, ${0.65 * rotProg})` : `rgba(220, 224, 232, ${0.42 * rotProg})`;
      ctx.lineWidth = (i % 4 === 0 ? 2.0 : 1.3) * U;
      ctx.stroke();
    }
  }
  ctx.restore();
}

// 5. FINAL CHORUS 100% CLIMAX: Inverted Chalk-White Inside-Out Heart Chamber (「入ってきて、私の内側！」)
export function drawInsideOutChamber(ctx, W, H, U, {
  travel = 0,
  twist = 0,
  beatPulse = 0,
  matrixMix = 0,
  collapseToOne = 0,
  alpha = 1,
} = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);

  const drawInvertedTunnel = (cx, cy, maxR, localRot, layers, lineScale) => {
    const step = 1 / layers;
    const phase = ((travel % step) + step) % step;
    for (let i = layers - 1; i >= 0; i--) {
      const u = clamp(i * step + phase, 0.001, 1);
      const depth = Math.pow(u, 1.95);
      const hr = maxR * depth * (1 + beatPulse * 0.07);
      const idx = Math.floor(travel / step) + i;
      const isCrim = idx % 4 === 0;
      const a = clamp(Math.sin(u * Math.PI) * 1.4, 0, 1);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(localRot * (1 - u));
      tracePolyHeartPath(ctx, 0, 0, hr);
      ctx.strokeStyle = isCrim
        ? `rgba(196, 16, 36, ${a * (0.92 + beatPulse * 0.08)})`
        : `rgba(16, 18, 26, ${a * 0.78})`;
      ctx.lineWidth = (lerp(1.0, 5.2, depth) * lineScale) * U;
      ctx.stroke();
      ctx.restore();
    }
  };

  const spread = matrixMix * (1 - collapseToOne);
  if (spread < 0.02) {
    drawInvertedTunnel(W * 0.5, H * 0.49, Math.max(W, H) * 0.84 * (1 - collapseToOne * 0.72), twist, 24, 1.05);
  } else {
    const cellW = W / 3, cellH = H / 3;
    for (let gy = -1; gy <= 1; gy++) {
      for (let gx = -1; gx <= 1; gx++) {
        const isCenter = gx === 0 && gy === 0;
        const isSubtitleCell = gx === 0 && gy === 1;
        const px = W * 0.5 + gx * cellW * spread;
        const py = H * 0.5 + gy * cellH * spread;
        const rMax = lerp(Math.max(W, H) * 0.84, Math.min(cellW, cellH) * 0.56, spread);
        const cellAlpha = (isCenter ? 1 : clamp(spread * 1.4) * (1 - collapseToOne)) * (isSubtitleCell ? 0.28 : 1);
        if (cellAlpha <= 0.02) continue;
        ctx.save();
        ctx.globalAlpha *= cellAlpha;
        drawInvertedTunnel(px, py, rMax, twist * (isCenter ? 1 : -0.75), isCenter ? 16 : 10, isCenter ? 0.92 : 0.72);
        const innerR = lerp(0, 74, spread) * (1 + beatPulse * 0.14) * U;
        if (innerR > 4 && !isSubtitleCell) {
          drawMiniFacetedHeart(ctx, px, py, innerR, U, {
            isCrimson: isCenter || (gx + gy) % 2 === 0,
            alpha: 0.96,
            rot: twist * (isCenter ? 0.30 : -0.24),
          });
        }
        ctx.restore();
      }
    }
    ctx.save();
    ctx.strokeStyle = `rgba(18, 20, 28, ${spread * 0.65 * (1 - collapseToOne)})`;
    ctx.lineWidth = 2.0 * U;
    for (let k = 1; k <= 2; k++) {
      ctx.beginPath(); ctx.moveTo(k * cellW, 0); ctx.lineTo(k * cellW, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, k * cellH); ctx.lineTo(W, k * cellH); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
