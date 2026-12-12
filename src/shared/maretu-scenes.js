// shared/maretu-scenes.js — Bespoke Monochrome MARETU Narrative Setpieces (100% Deterministic 60fps Canvas 2D/3D)
// Replaces generic floating center-heart repetition with distinct, lyric-matched architectural & poetic cinema scenes.
// Strictly disciplined monochrome obsidian / charcoal / ash-silver / chalk-bone palette (crimson strictly rationed!).

import { clamp, lerp, seg, win, ease, hash, noise1, snap } from '../motion.js';
import { PAL, createCam3D, rotX, rotY, rotZ } from './kinetic3d.js';

// ── Clean Non-Overlapping Scene Gate (Guarantees ZERO messy double-exposure ghosting between scenes!) ──
export function cleanScene(t, t0, t1, fadeIn = 0.22, fadeOut = 0.22) {
  if (t <= t0 || t >= t1) return 0;
  const aIn = fadeIn > 0 ? ease.outCubic(clamp((t - t0) / fadeIn)) : 1;
  const aOut = fadeOut > 0 ? ease.inCubic(clamp((t1 - t) / fadeOut)) : 1;
  return clamp(Math.min(aIn, aOut));
}

// ── Natural Heavy Half-Time Heartbeat (92 BPM = 1.53 beats/s instead of twitchy 184 BPM!) ──
export function heavyLubDub(globalT, bpm = 184, strength = 1.0) {
  if (strength <= 0.001) return 0;
  const halfBeat = 120 / bpm; // 0.652174s (weighty, ominous cardiac thump!)
  const phase = ((globalT % halfBeat) + halfBeat) % halfBeat / halfBeat;
  const lub = Math.exp(-phase * 11.0) * 0.052;
  const dub = phase > 0.22 ? Math.exp(-(phase - 0.22) * 14.0) * 0.026 : 0;
  return (lub + dub) * strength;
}

// ── CH.01 ACT 1A: Minimalist Pendulum & Cold Acoustic Horizon (0.00–2.60s) ──
export function drawAcousticPendulum(ctx, W, H, U, { time = 0, energy = 0.2, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5;
  const pivotY = -60 * U;
  const armLen = H * 0.64;
  const swing = Math.sin(time * Math.PI * (184 / 120)) * 0.34;
  const bx = cx + Math.sin(swing) * armLen;
  const by = pivotY + Math.cos(swing) * armLen;

  // Faint measurement arc & tick scale
  ctx.strokeStyle = 'rgba(218, 224, 236, 0.16)';
  ctx.lineWidth = 1.2 * U;
  ctx.beginPath();
  ctx.arc(cx, pivotY, armLen, Math.PI * 0.32, Math.PI * 0.68);
  ctx.stroke();

  for (let i = -8; i <= 8; i++) {
    const a = Math.PI * 0.5 + i * 0.05;
    const r0 = armLen - (i % 4 === 0 ? 18 : 9) * U;
    const r1 = armLen + (i % 4 === 0 ? 18 : 9) * U;
    ctx.strokeStyle = i === 0 ? 'rgba(242, 244, 248, 0.55)' : 'rgba(184, 192, 207, 0.22)';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, pivotY + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, pivotY + Math.sin(a) * r1);
    ctx.stroke();
  }

  // Pendulum steel rod & geometric diamond plumb bob
  ctx.strokeStyle = 'rgba(242, 244, 248, 0.72)';
  ctx.lineWidth = 1.8 * U;
  ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(bx, by); ctx.stroke();

  const bobR = (22 + energy * 10) * U;
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(-swing);
  ctx.fillStyle = '#E6EAF0';
  ctx.beginPath();
  ctx.moveTo(0, -bobR * 1.4); ctx.lineTo(bobR * 0.85, 0);
  ctx.lineTo(0, bobR * 1.4);  ctx.lineTo(-bobR * 0.85, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#0E1016'; ctx.lineWidth = 2 * U; ctx.stroke();
  ctx.restore();

  ctx.restore();
}

// ── CH.01 ACT 1B: Rotating 3D Mechanical Music-Box Pin Drum & Perspective Arches (2.60–13.04s) ──
export function drawMusicBoxCorridor3D(ctx, W, H, U, { time = 0, travel = 0, beatPulse = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.48;
  const proj = createCam3D({ W, H, pos: [0, 0.25, 5.4], target: [0, 0, -2], fov: 1.08, cx, cy });

  // 1. Receding brutalist monochrome gallery arches
  const sp = 1.35;
  const zShift = ((travel % sp) + sp) % sp;
  for (let i = 14; i >= 0; i--) {
    const z = -i * sp + zShift + 1.8;
    const fade = Math.pow(clamp(1 - i / 14), 1.3);
    const hw = 4.2, hh = 2.55;
    const p0 = proj(-hw, -hh, z), p1 = proj(hw, -hh, z), p2 = proj(hw, hh, z), p3 = proj(-hw, hh, z);
    if (!p0 || !p1 || !p2 || !p3) continue;
    ctx.strokeStyle = `rgba(218, 224, 236, ${fade * 0.34})`;
    ctx.lineWidth = lerp(2.2, 0.7, i / 14) * U;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y);
    ctx.closePath(); ctx.stroke();
  }

  // 2. Giant horizontal 3D Music-Box Cylinder spinning smoothly in foreground!
  const cylR = 1.48;
  const cylLen = 6.2;
  const rings = 9;
  const rot = time * 1.15;

  for (let r = 0; r < rings; r++) {
    const x = lerp(-cylLen * 0.5, cylLen * 0.5, r / (rings - 1));
    ctx.strokeStyle = r === 0 || r === rings - 1 ? 'rgba(242, 244, 248, 0.55)' : 'rgba(184, 192, 207, 0.24)';
    ctx.lineWidth = (r === 0 || r === rings - 1 ? 2.0 : 1.0) * U;
    ctx.beginPath();
    let started = false;
    for (let s = 0; s <= 40; s++) {
      const a = (s / 40) * Math.PI * 2 + rot;
      const p = proj(x, Math.sin(a) * cylR, Math.cos(a) * cylR - 0.6);
      if (p) { started ? ctx.lineTo(p.x, p.y) : (ctx.moveTo(p.x, p.y), started = true); }
    }
    ctx.stroke();
  }

  // Horizontal cylinder meridian ribs
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + rot;
    const p0 = proj(-cylLen * 0.5, Math.sin(a) * cylR, Math.cos(a) * cylR - 0.6);
    const p1 = proj( cylLen * 0.5, Math.sin(a) * cylR, Math.cos(a) * cylR - 0.6);
    if (!p0 || !p1) continue;
    const front = clamp(Math.cos(a) * 0.5 + 0.5);
    ctx.strokeStyle = `rgba(218, 224, 236, ${0.08 + front * 0.26})`;
    ctx.lineWidth = 1.0 * U;
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
  }

  // 48 Musical Comb Pins protruding from the spinning cylinder — flashing bone-white when crossing the comb line!
  const combY = 0;
  for (let i = 0; i < 56; i++) {
    const px = lerp(-cylLen * 0.46, cylLen * 0.46, hash(i, 19));
    const baseA = hash(i, 41) * Math.PI * 2;
    const a = baseA + rot;
    const cy3 = Math.sin(a) * cylR;
    const cz3 = Math.cos(a) * cylR - 0.6;
    if (cz3 < -0.75) continue; // back face culled
    const tipY = Math.sin(a) * (cylR + 0.16);
    const tipZ = Math.cos(a) * (cylR + 0.16) - 0.6;
    const p0 = proj(px, cy3, cz3);
    const p1 = proj(px, tipY, tipZ);
    if (!p0 || !p1) continue;
    const strike = Math.exp(-Math.pow(Math.sin(a) * 5.2, 2)) * (Math.cos(a) > 0 ? 1 : 0);
    ctx.strokeStyle = strike > 0.45 ? `rgba(255, 255, 255, ${0.85 + beatPulse * 0.15})` : 'rgba(196, 202, 214, 0.55)';
    ctx.lineWidth = (1.6 + strike * 2.4) * U;
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();

    // Vertical acoustic chime line plucked downward when a pin hits the music-box comb!
    if (strike > 0.52) {
      ctx.strokeStyle = `rgba(242, 244, 248, ${(strike - 0.5) * 1.4})`;
      ctx.lineWidth = 1.2 * U;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y - 40 * U);
      ctx.lineTo(p1.x, p1.y + 165 * U);
      ctx.stroke();
    }
  }

  // Crisp steel music-box comb tooth bar along z = +1.0
  const combL = proj(-cylLen * 0.49, combY, cylR - 0.35);
  const combR = proj( cylLen * 0.49, combY, cylR - 0.35);
  if (combL && combR) {
    ctx.strokeStyle = 'rgba(242, 244, 248, 0.68)';
    ctx.lineWidth = 2.0 * U;
    ctx.beginPath(); ctx.moveTo(combL.x, combL.y); ctx.lineTo(combR.x, combR.y); ctx.stroke();
  }
  ctx.restore();
}

// ── CH.01 ACT 1C: 3D Architectural Playhouse Room (「おままごと」 Table, Twin Empty Chairs & Swinging Lamp! 13.04–23.48s) ──
export function drawPlayhouseRoom3D(ctx, W, H, U, { progress = 0, time = 0, zoomIn = 0, beatPulse = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.50;
  const camZ = lerp(6.8, 3.1, ease.inOutCubic(clamp(zoomIn)));
  const camY = lerp(1.15, 0.55, ease.inOutCubic(clamp(zoomIn)));
  const proj = createCam3D({ W, H, pos: [Math.sin(time * 0.35) * 0.55, camY, camZ], target: [0, -0.35, -0.8], fov: 1.04, cx, cy });

  const drawSeg = (a, b, col, lw = 1.5) => {
    const p0 = proj(a[0], a[1], a[2]), p1 = proj(b[0], b[1], b[2]);
    if (!p0 || !p1) return;
    ctx.strokeStyle = col; ctx.lineWidth = lw * U;
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
  };
  const drawBox = (x0, y0, z0, x1, y1, z1, col, lw = 1.5, fill = null) => {
    const v = [
      [x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],
      [x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],
    ];
    if (fill) {
      const top = [v[3], v[2], v[6], v[7]].map(p => proj(p[0], p[1], p[2]));
      if (top.every(Boolean)) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        top.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
        ctx.closePath(); ctx.fill();
      }
    }
    const ed = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    for (const [i, j] of ed) drawSeg(v[i], v[j], col, lw);
  };

  // 1. Minimalist Pitched Dollhouse / Playhouse Architectural Shell!
  const roomProg = ease.outCubic(clamp(progress * 2.2));
  if (roomProg > 0.01) {
    const colWall = `rgba(196, 202, 214, ${0.34 * roomProg})`;
    // Back pitched house facade (iconic 「おままごと」 dollhouse silhouette!)
    const wallPts = [[-4.4, -1.9, -4.2], [4.4, -1.9, -4.2], [4.4, 1.9, -4.2], [0, 3.9, -4.2], [-4.4, 1.9, -4.2]];
    for (let i = 0; i < wallPts.length; i++) {
      drawSeg(wallPts[i], wallPts[(i + 1) % wallPts.length], colWall, 1.8);
    }
    // Tall stark gothic window frame in back wall
    drawBox(-0.95, -0.35, -4.2, 0.95, 2.05, -4.2, `rgba(242, 244, 248, ${0.42 * roomProg})`, 1.4);
    drawSeg([0, -0.35, -4.2], [0, 2.05, -4.2], colWall, 1.1);
    drawSeg([-0.95, 0.85, -4.2], [0.95, 0.85, -4.2], colWall, 1.1);
    // Perspective room rails forward
    drawSeg([-4.4, -1.9, -4.2], [-4.4, -1.9, 3.0], colWall, 1.2);
    drawSeg([ 4.4, -1.9, -4.2], [ 4.4, -1.9, 3.0], colWall, 1.2);
    drawSeg([-4.4,  1.9, -4.2], [-4.4,  1.9, 3.0], colWall, 1.0);
    drawSeg([ 4.4,  1.9, -4.2], [ 4.4,  1.9, 3.0], colWall, 1.0);
  }

  // 2. Swinging Overhead Pendant Lamp + Cold Volumetric Silver Light Cone!
  const sway = Math.sin(time * 1.45) * 0.42;
  const lampPos = [sway * 1.5, 1.75, -0.8];
  const lampP = proj(lampPos[0], lampPos[1], lampPos[2]);
  const floorL = proj(lampPos[0] - 2.3, -1.9, -0.8);
  const floorR = proj(lampPos[0] + 2.3, -1.9, -0.8);
  if (lampP && floorL && floorR) {
    const cg = ctx.createLinearGradient(lampP.x, lampP.y, (floorL.x + floorR.x) * 0.5, floorL.y);
    cg.addColorStop(0, `rgba(242, 244, 248, ${0.22 + beatPulse * 0.08})`);
    cg.addColorStop(0.6, 'rgba(180, 188, 204, 0.07)');
    cg.addColorStop(1, 'rgba(14, 16, 22, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(lampP.x - 16 * U, lampP.y);
    ctx.lineTo(lampP.x + 16 * U, lampP.y);
    ctx.lineTo(floorR.x, floorR.y);
    ctx.lineTo(floorL.x, floorL.y);
    ctx.closePath(); ctx.fill();
  }
  drawSeg([0, 4.2, -0.8], lampPos, 'rgba(232, 236, 244, 0.58)', 1.5);
  if (lampP) {
    ctx.fillStyle = '#F2F4F8';
    ctx.beginPath();
    ctx.moveTo(lampP.x, lampP.y - 10 * U);
    ctx.lineTo(lampP.x + 30 * U, lampP.y + 12 * U);
    ctx.lineTo(lampP.x - 30 * U, lampP.y + 12 * U);
    ctx.closePath(); ctx.fill();
  }

  // 3. Minimalist Playhouse Table & Two Facing Empty Chairs!
  const furnProg = ease.outCubic(clamp((progress - 0.25) * 2.0));
  if (furnProg > 0.01) {
    const fc = `rgba(242, 244, 248, ${0.78 * furnProg})`;
    const dimC = `rgba(184, 192, 207, ${0.46 * furnProg})`;
    // Tabletop & 4 slim legs
    drawBox(-1.65, -0.78, -1.65, 1.65, -0.68, 0.05, fc, 1.9, `rgba(218, 224, 236, ${0.12 * furnProg})`);
    for (const [lx, lz] of [[-1.55,-1.55],[1.55,-1.55],[1.55,-0.05],[-1.55,-0.05]]) {
      drawSeg([lx, -0.78, lz], [lx, -1.9, lz], dimC, 1.5);
    }

    // Two facing minimalist wireframe chairs (left & right of the playhouse table!)
    for (const side of [-1, 1]) {
      const xIn = side * 1.95, xOut = side * 2.75;
      const x0 = Math.min(xIn, xOut), x1 = Math.max(xIn, xOut);
      // Seat
      drawBox(x0, -1.24, -1.25, x1, -1.18, -0.35, fc, 1.4, `rgba(180, 188, 204, ${0.08 * furnProg})`);
      // 4 legs
      for (const [cx3, cz3] of [[x0,-1.25],[x1,-1.25],[x1,-0.35],[x0,-0.35]]) {
        drawSeg([cx3, -1.24, cz3], [cx3, -1.9, cz3], dimC, 1.3);
      }
      // Tall stark chair backrest on outer edge
      drawSeg([xOut, -1.18, -1.25], [xOut, 0.10, -1.25], fc, 1.7);
      drawSeg([xOut, -1.18, -0.35], [xOut, 0.10, -0.35], fc, 1.7);
      drawSeg([xOut, 0.10, -1.25], [xOut, 0.10, -0.35], fc, 1.7);
      drawSeg([xOut, -0.52, -1.25], [xOut, -0.52, -0.35], dimC, 1.2);
    }

    // Two tiny geometric teacups placed opposite each other on the table!
    for (const side of [-1, 1]) {
      const tx = side * 0.92, ty = -0.68, tz = -0.80;
      const pt = proj(tx, ty, tz);
      if (pt) {
        const s = 18 * U * (6.2 / pt.z);
        ctx.strokeStyle = fc; ctx.lineWidth = 1.6 * U;
        ctx.beginPath();
        ctx.moveTo(pt.x - s, pt.y - s * 1.1);
        ctx.lineTo(pt.x + s, pt.y - s * 1.1);
        ctx.lineTo(pt.x + s * 0.62, pt.y);
        ctx.lineTo(pt.x - s * 0.62, pt.y);
        ctx.closePath(); ctx.stroke();
        // Saucer line
        ctx.beginPath(); ctx.moveTo(pt.x - s * 1.35, pt.y + 2 * U); ctx.lineTo(pt.x + s * 1.35, pt.y + 2 * U); ctx.stroke();
      }
    }
  }
  ctx.restore();
}

// ── CH.01 LINE 1 (「絡めた鼓動 捧げたもの」): 3D Double-Helix Braided Pulse Ribbons + Geometric Offering Dish ──
export function drawDoubleHelixOffering(ctx, W, H, U, { time = 0, energy = 0.5, progress = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.44;

  // Twin intertwined 3D helix ribbons sweeping edge-to-edge with rung bridges (braided heartbeat!)
  const steps = 110;
  const rAmp = (88 + energy * 48) * U;
  const drawStrand = (phase, isMain) => {
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = lerp(-40 * U, W + 40 * U, u);
      const env = 0.35 + 0.65 * Math.sin(u * Math.PI);
      const ang = u * Math.PI * 5.0 - time * 3.8 + phase;
      const y = cy + Math.sin(ang) * rAmp * env;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.strokeStyle = isMain ? 'rgba(242, 244, 248, 0.88)' : 'rgba(168, 176, 192, 0.64)';
    ctx.lineWidth = (isMain ? 3.2 : 2.0) * U;
    ctx.stroke();
  };

  // Connecting pulse rungs between the two braided strands (like intertwined DNA / pulse threads!)
  ctx.lineWidth = 1.2 * U;
  for (let i = 4; i < steps - 4; i += 3) {
    const u = i / steps;
    const x = lerp(-40 * U, W + 40 * U, u);
    const env = 0.35 + 0.65 * Math.sin(u * Math.PI);
    const ang = u * Math.PI * 5.0 - time * 3.8;
    const y0 = cy + Math.sin(ang) * rAmp * env;
    const y1 = cy + Math.sin(ang + Math.PI) * rAmp * env;
    const depth = Math.abs(Math.cos(ang));
    ctx.strokeStyle = i % 15 === 0 ? `rgba(217, 22, 43, ${0.42 * depth})` : `rgba(218, 224, 236, ${0.26 * depth})`;
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
  }
  drawStrand(0, true);
  drawStrand(Math.PI, false);

  // Sculptural Geometric Offering Pedestal & Floating Origami Crystal Diamond at center!
  const lift = ease.outCubic(clamp(progress * 1.4));
  const pedY = cy + 165 * U;
  ctx.strokeStyle = 'rgba(242, 244, 248, 0.78)';
  ctx.lineWidth = 2.0 * U;
  // Geometric cupped hands / pedestal dish silhouette
  ctx.beginPath();
  ctx.moveTo(cx - 190 * U, pedY - 24 * U);
  ctx.lineTo(cx - 95 * U, pedY + 28 * U);
  ctx.lineTo(cx + 95 * U, pedY + 28 * U);
  ctx.lineTo(cx + 190 * U, pedY - 24 * U);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(184, 192, 207, 0.42)';
  ctx.beginPath();
  ctx.moveTo(cx - 135 * U, pedY + 46 * U); ctx.lineTo(cx + 135 * U, pedY + 46 * U);
  ctx.stroke();

  // Floating faceted crystal octahedron offering held aloft above the dish (NOT a bouncing heart!)
  const cryY = cy + 40 * U - lift * 38 * U + Math.sin(time * 2.2) * 8 * U;
  const rC = 58 * U;
  ctx.save();
  ctx.translate(cx, cryY);
  const wShift = Math.sin(time * 1.4) * rC * 0.35;
  const pts = [[0, -rC * 1.25], [rC, 0], [0, rC * 1.25], [-rC, 0], [wShift, -rC * 0.12]];
  const tris = [
    [0, 1, 4, 226], [1, 2, 4, 148], [2, 3, 4, 86], [3, 0, 4, 188],
  ];
  for (const [a, b, c, gv] of tris) {
    ctx.beginPath();
    ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1]); ctx.lineTo(pts[c][0], pts[c][1]);
    ctx.closePath();
    ctx.fillStyle = `rgb(${gv}, ${gv + 2}, ${gv + 6})`;
    ctx.fill();
    ctx.strokeStyle = '#0E1016'; ctx.lineWidth = 1.4 * U; ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

// ── CH.01 LINE 2 (「忘れないよ あの記憶も」): Curved 3D Flying Monochrome Memory Filmstrip Gallery! ──
export function drawMemoryFilmstrip3D(ctx, W, H, U, { time = 0, travel = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);

  // Draw a sweeping 3D diagonal filmstrip ribbon of 5 crisp non-overlapping monochrome memory frames on the right half!
  const frameCount = 5;
  const baseX = W * 0.62;
  const drawMiniScene = (kind, fx, fy, fw, fh) => {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.strokeStyle = 'rgba(242, 244, 248, 0.84)';
    ctx.fillStyle = 'rgba(220, 224, 232, 0.78)';
    ctx.lineWidth = 1.6 * U;
    const s = Math.min(fw, fh) * 0.36;
    if (kind === 0) {
      // Stopped Clock at 12:00
      ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.72); ctx.moveTo(0, 0); ctx.lineTo(s * 0.45, -s * 0.25); ctx.stroke();
    } else if (kind === 1) {
      // Cracked Playhouse Teacup
      ctx.beginPath();
      ctx.moveTo(-s * 0.9, -s * 0.5); ctx.lineTo(s * 0.9, -s * 0.5);
      ctx.lineTo(s * 0.55, s * 0.55); ctx.lineTo(-s * 0.55, s * 0.55); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.5); ctx.lineTo(s * 0.15, 0); ctx.lineTo(-s * 0.08, s * 0.55); ctx.stroke();
    } else if (kind === 2) {
      // Two Reaching Geometric Hands / Triangles
      ctx.beginPath();
      ctx.moveTo(-s * 1.2, s * 0.2); ctx.lineTo(-s * 0.15, -s * 0.08); ctx.lineTo(-s * 0.3, s * 0.32); ctx.closePath(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 1.2, -s * 0.2); ctx.lineTo(s * 0.15, s * 0.08); ctx.lineTo(s * 0.3, -s * 0.32); ctx.closePath(); ctx.stroke();
    } else if (kind === 3) {
      // Stark Open Doorway Silhouette
      ctx.strokeRect(-s * 0.65, -s * 0.95, s * 1.3, s * 1.9);
      ctx.fillStyle = 'rgba(242, 244, 248, 0.22)';
      ctx.beginPath();
      ctx.moveTo(-s * 0.65, -s * 0.95); ctx.lineTo(s * 0.12, -s * 0.68);
      ctx.lineTo(s * 0.12, s * 0.95); ctx.lineTo(-s * 0.65, s * 0.95); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (kind === 4) {
      // Twin Empty Chairs & Table
      ctx.beginPath();
      ctx.moveTo(-s * 0.7, 0); ctx.lineTo(s * 0.7, 0);
      ctx.moveTo(-s * 0.55, 0); ctx.lineTo(-s * 0.55, s * 0.75);
      ctx.moveTo(s * 0.55, 0); ctx.lineTo(s * 0.55, s * 0.75);
      ctx.moveTo(-s * 1.15, -s * 0.5); ctx.lineTo(-s * 1.15, s * 0.75);
      ctx.moveTo(s * 1.15, -s * 0.5); ctx.lineTo(s * 1.15, s * 0.75);
      ctx.stroke();
    } else {
      // Falling Geometric Petals / Shards
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(k * s * 0.38, -s * 0.4 + k * 6 * U);
        ctx.lineTo(k * s * 0.38 + s * 0.22, s * 0.15);
        ctx.lineTo(k * s * 0.38 - s * 0.18, s * 0.35);
        ctx.closePath(); ctx.stroke();
      }
    }
    ctx.restore();
  };

  for (let i = 0; i < frameCount; i++) {
    const rawU = ((i / frameCount + travel * 0.22) % 1 + 1) % 1;
    const fy = lerp(-160 * U, H + 160 * U, rawU);
    const curveX = baseX + Math.sin(rawU * Math.PI * 1.5 - 0.5) * 160 * U;
    const tilt = Math.cos(rawU * Math.PI * 1.5 - 0.5) * 0.14;
    const depthScale = 0.74 + Math.sin(rawU * Math.PI) * 0.42;
    const fw = 360 * U * depthScale;
    const fh = 220 * U * depthScale;
    const fade = Math.sin(rawU * Math.PI);

    ctx.save();
    ctx.globalAlpha *= clamp(fade * 1.35);
    ctx.translate(curveX, fy);
    ctx.rotate(tilt);

    // Dark matte filmstrip frame + sprocket holes!
    ctx.fillStyle = 'rgba(20, 22, 30, 0.90)';
    ctx.fillRect(-fw * 0.5, -fh * 0.5, fw, fh);
    ctx.strokeStyle = 'rgba(232, 236, 244, 0.68)';
    ctx.lineWidth = 1.8 * U;
    ctx.strokeRect(-fw * 0.5, -fh * 0.5, fw, fh);

    // Sprocket perforations along left & right edges
    ctx.fillStyle = 'rgba(232, 236, 244, 0.42)';
    for (let sp = -2; sp <= 2; sp++) {
      const sy = sp * (fh * 0.18);
      ctx.fillRect(-fw * 0.46, sy - 6 * U, 12 * U, 12 * U);
      ctx.fillRect( fw * 0.46 - 12 * U, sy - 6 * U, 12 * U, 12 * U);
    }

    // Inner photographic window
    ctx.strokeStyle = 'rgba(184, 192, 207, 0.34)';
    ctx.lineWidth = 1.0 * U;
    ctx.strokeRect(-fw * 0.36, -fh * 0.40, fw * 0.72, fh * 0.80);

    drawMiniScene(i % 6, 0, 0, fw * 0.72, fh * 0.80);

    // Frame code stamp
    ctx.fillStyle = 'rgba(184, 192, 207, 0.52)';
    ctx.font = `400 ${11 * U * depthScale}px "ConsolaLocal", monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(`MEM·0${i + 1}`, fw * 0.34, fh * 0.45);
    ctx.restore();
  }
  ctx.restore();
}

// ── CH.01 LINE 3 (「身体中に 刻みつけよう」): Full-Screen Chisel Incisions, 「正」 Tally Marks & Porcelain Fault Web! ──
export function drawFullScreenCarveScars(ctx, W, H, U, { t = 0, hits = [], alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);

  // Subtle cold porcelain surface plane (slight diagonal architectural grain lines)
  ctx.strokeStyle = 'rgba(220, 224, 232, 0.06)';
  ctx.lineWidth = 1.0 * U;
  for (let i = -8; i <= 14; i++) {
    ctx.beginPath(); ctx.moveTo(i * 180 * U, 0); ctx.lineTo(i * 180 * U - 260 * U, H); ctx.stroke();
  }

  // 7 Giant Monumental Diagonal Chisel Gouges slashing right across the full 1920x1080 canvas on beat!
  const cuts = [
    [0.14, 0.16, 0.86, 0.48],
    [0.84, 0.18, 0.18, 0.62],
    [0.08, 0.44, 0.92, 0.36],
    [0.74, 0.12, 0.28, 0.76],
    [0.20, 0.22, 0.78, 0.72],
    [0.88, 0.38, 0.14, 0.74],
    [0.50, 0.08, 0.48, 0.80], // Final vertical deep incision — single razor crimson hairline!
  ];

  for (let i = 0; i < Math.min(cuts.length, hits.length); i++) {
    const dt = t - hits[i];
    if (dt < 0) continue;
    const k = ease.outExpo(clamp(dt / 0.16));
    const flash = Math.exp(-dt * 10.0);
    const [x0n, y0n, x1n, y1n] = cuts[i];
    const x0 = W * x0n, y0 = H * y0n;
    const x1 = lerp(x0, W * x1n, k), y1 = lerp(y0, H * y1n, k);
    const isFinal = i === cuts.length - 1;

    // Gouged deep obsidian shadow trough
    ctx.strokeStyle = '#07080C';
    ctx.lineWidth = (12 + flash * 10) * U;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();

    // Raised chalk-white chipped porcelain lip
    ctx.strokeStyle = isFinal ? `rgba(217, 22, 43, ${0.85 + flash * 0.15})` : `rgba(242, 244, 248, ${0.72 + flash * 0.28})`;
    ctx.lineWidth = (isFinal ? 3.2 : 2.2 + flash * 3.0) * U;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();

    // Short branching micro-fracture splinters radiating off each gouge!
    for (let s = 1; s <= 4; s++) {
      const u = s / 5;
      if (u > k) break;
      const mx = lerp(x0, W * x1n, u), my = lerp(y0, H * y1n, u);
      const ang = Math.atan2(y1n - y0n, x1n - x0n) + (s % 2 ? 0.85 : -0.85);
      const sl = (32 + hash(i * 11 + s, 43) * 64) * U * k;
      ctx.strokeStyle = 'rgba(218, 224, 236, 0.36)';
      ctx.lineWidth = 1.1 * U;
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(ang) * sl, my + Math.sin(ang) * sl); ctx.stroke();
    }
  }

  // Stark Japanese 「正」 Obsessive Tally Marks carved in top-left & top-right margins!
  const tallyCount = hits.filter(h => t >= h).length;
  const drawTally = (ox, oy, strokes, sz) => {
    ctx.strokeStyle = 'rgba(232, 236, 244, 0.72)';
    ctx.lineWidth = 2.6 * U;
    const segs = [
      [[-0.5, -0.5], [0.5, -0.5]],
      [[0, -0.5],    [0, 0.5]],
      [[0, 0],       [0.45, 0]],
      [[-0.36, -0.08], [-0.36, 0.5]],
      [[-0.58, 0.5], [0.58, 0.5]],
    ];
    for (let i = 0; i < Math.min(strokes, 5); i++) {
      const [p0, p1] = segs[i];
      ctx.beginPath();
      ctx.moveTo(ox + p0[0] * sz, oy + p0[1] * sz);
      ctx.lineTo(ox + p1[0] * sz, oy + p1[1] * sz);
      ctx.stroke();
    }
  };
  if (tallyCount >= 1) drawTally(155 * U, 170 * U, Math.min(5, tallyCount), 66 * U);
  if (tallyCount >= 6) drawTally(250 * U, 170 * U, tallyCount - 5, 66 * U);
  if (tallyCount >= 2) drawTally(W - 155 * U, 170 * U, Math.min(5, tallyCount - 1), 66 * U);

  ctx.restore();
}

// ── CH.01 LINE 4 (「もっと もっと もっと」): Escalating 1 → 2×2 → 3×3 Multiplying Architectural Doorways! ──
export function drawMultiplyingDoorways(ctx, W, H, U, { travel = 0, level = 0, beatPulse = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);

  const drawPortal = (x, y, w, h, rot) => {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.translate(x + w * 0.5, y + h * 0.5);
    const layers = 14;
    const step = 1 / layers;
    const phase = ((travel % step) + step) % step;
    for (let i = layers - 1; i >= 0; i--) {
      const u = clamp(i * step + phase, 0.002, 1);
      const d = Math.pow(u, 2.0);
      const rw = w * 1.15 * d * (1 + beatPulse * 0.03);
      const rh = h * 1.15 * d * (1 + beatPulse * 0.03);
      const a = clamp(Math.sin(u * Math.PI) * 1.35, 0, 1);
      ctx.save();
      ctx.rotate(rot * (1 - u));
      ctx.strokeStyle = i % 4 === 0 ? `rgba(242, 244, 248, ${a * 0.85})` : `rgba(176, 184, 200, ${a * 0.52})`;
      ctx.lineWidth = lerp(0.8, 3.2, d) * U;
      ctx.strokeRect(-rw * 0.5, -rh * 0.5, rw, rh);
      ctx.restore();
    }
    ctx.restore();
  };

  // Smoothly steps 1x1 → 2x2 → 3x3 monochrome doorway grid on the 3 「もっと」 hits!
  const cols = level < 0.5 ? 1 : (level < 1.5 ? 2 : 3);
  const rows = cols;
  const cw = W / cols, ch = H / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Keep bottom-center cell dimmed in 3x3 so subtitle pops cleanly!
      const isSub = cols === 3 && r === 2 && c === 1;
      ctx.save();
      if (isSub) ctx.globalAlpha *= 0.25;
      drawPortal(c * cw, r * ch, cw, ch, ((r + c) % 2 === 0 ? 1 : -1) * 0.16);
      ctx.restore();
    }
  }
  if (cols > 1) {
    ctx.strokeStyle = 'rgba(242, 244, 248, 0.45)';
    ctx.lineWidth = 1.6 * U;
    for (let k = 1; k < cols; k++) {
      ctx.beginPath(); ctx.moveTo(k * cw, 0); ctx.lineTo(k * cw, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, k * ch); ctx.lineTo(W, k * ch); ctx.stroke();
    }
  }
  ctx.restore();
}

// ── CH.02 LINE 1 (「逃がさないよ あなたのこと」): 3D Labyrinth Iron Portcullis Gates Slamming Shut + Searchlight! ──
export function drawLabyrinthPortcullis(ctx, W, H, U, { time = 0, gateProgress = 0, beatPulse = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.47;
  const proj = createCam3D({ W, H, pos: [0, 0.1, 4.6], target: [0, 0, -6], fov: 1.12, cx, cy });

  // Sweeping cold monochrome searchlight cone across the prison corridor!
  const sweepX = W * (0.5 + Math.sin(time * 1.85) * 0.36);
  const sg = ctx.createRadialGradient(sweepX, H * 0.46, 18 * U, sweepX, H * 0.46, 460 * U);
  sg.addColorStop(0, `rgba(242, 244, 248, ${0.22 + beatPulse * 0.06})`);
  sg.addColorStop(0.55, 'rgba(180, 188, 204, 0.08)');
  sg.addColorStop(1, 'rgba(14, 16, 22, 0)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, H);

  // 4 Sequential Heavy Monochrome Iron Portcullis Gates slamming down from ceiling into the corridor!
  const depths = [-7.2, -4.6, -2.2, 0.2];
  for (let g = 0; g < depths.length; g++) {
    const localSlam = ease.outExpo(clamp(gateProgress * depths.length - g));
    const z = depths[g];
    const topY = 2.6;
    const botY = lerp(2.55, -2.35, localSlam);
    const hw = 3.8;
    const fade = clamp(1 - (depths.length - 1 - g) * 0.16);

    // Horizontal heavy header beam
    const bl = proj(-hw, botY, z), br = proj(hw, botY, z);
    const tl = proj(-hw, topY, z), tr = proj(hw, topY, z);
    if (!bl || !br || !tl || !tr) continue;

    // Vertical iron bars
    const bars = 9;
    for (let b = 0; b <= bars; b++) {
      const bx = lerp(-hw, hw, b / bars);
      const pTop = proj(bx, topY, z), pBot = proj(bx, botY, z);
      if (!pTop || !pBot) continue;
      ctx.strokeStyle = `rgba(232, 236, 244, ${fade * (b === 0 || b === bars ? 0.82 : 0.54)})`;
      ctx.lineWidth = (g === depths.length - 1 ? 4.2 : 2.2) * U;
      ctx.beginPath(); ctx.moveTo(pTop.x, pTop.y); ctx.lineTo(pBot.x, pBot.y); ctx.stroke();
    }

    // Horizontal crossbars locking the portcullis
    for (let hFrac of [0, 0.35, 0.7]) {
      const hy = lerp(botY, topY, hFrac);
      const hl = proj(-hw, hy, z), hr = proj(hw, hy, z);
      if (!hl || !hr) continue;
      ctx.strokeStyle = `rgba(242, 244, 248, ${fade * 0.72})`;
      ctx.lineWidth = (hFrac === 0 ? 5.2 : 2.0) * U;
      ctx.beginPath(); ctx.moveTo(hl.x, hl.y); ctx.lineTo(hr.x, hr.y); ctx.stroke();
    }
  }
  ctx.restore();
}

// ── CH.02 LINE 2 (「とられたくないよ 私のもの」): 8-Blade Origami Aperture Talons + Taut Silver Web! ──
export function drawApertureTalons(ctx, W, H, U, { closeProg = 0, rot = 0, beatPulse = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.46;
  const k = ease.outExpo(clamp(closeProg));

  // 16 Taut monochrome silk capture threads pulled from outer edges toward center!
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + rot * 0.25;
    const rIn = lerp(520, 128, k) * U;
    const rOut = 1250 * U;
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(242, 244, 248, 0.46)' : 'rgba(176, 184, 200, 0.24)';
    ctx.lineWidth = (i % 4 === 0 ? 1.8 : 1.0) * U;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
    ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
    ctx.stroke();
  }

  // 8 Sharp Faceted Origami Aperture Blades / Geometric Talons closing smoothly like a camera iris!
  const blades = 8;
  const irisR = lerp(520, 165, k) * U - beatPulse * 14 * U;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    // Razor-sharp two-tone origami blade reaching inward to guard the center
    ctx.beginPath();
    ctx.moveTo(irisR, 0);
    ctx.lineTo(irisR + 260 * U, -125 * U);
    ctx.lineTo(irisR + 480 * U, 0);
    ctx.lineTo(irisR + 220 * U, 92 * U);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? 'rgba(218, 224, 236, 0.16)' : 'rgba(38, 42, 54, 0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 244, 248, 0.78)';
    ctx.lineWidth = 2.0 * U;
    ctx.stroke();

    // Inner ridge crease line
    ctx.strokeStyle = 'rgba(184, 192, 207, 0.45)';
    ctx.lineWidth = 1.1 * U;
    ctx.beginPath(); ctx.moveTo(irisR, 0); ctx.lineTo(irisR + 480 * U, 0); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Central guarded diamond keyhole seal inside the tightening aperture
  const lockR = (54 + beatPulse * 8) * U;
  ctx.strokeStyle = '#F2F4F8'; ctx.lineWidth = 2.6 * U;
  ctx.beginPath(); ctx.arc(cx, cy, lockR, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, lockR * 0.56, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#F2F4F8';
  ctx.beginPath(); ctx.arc(cx, cy - 8 * U, 9 * U, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 5 * U, cy); ctx.lineTo(cx + 5 * U, cy);
  ctx.lineTo(cx + 9 * U, cy + 26 * U); ctx.lineTo(cx - 9 * U, cy + 26 * U);
  ctx.closePath(); ctx.fill();

  ctx.restore();
}

// ── CH.02 LINE 3 (「ひとつになろう 身も心も」): Twin Contrasting Rings Merging Into Total Monochrome Eclipse! ──
export function drawEclipseMerger(ctx, W, H, U, { sep = 1, rot = 0, corona = 0, beatPulse = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.46;
  const dist = sep * 340 * U;
  const rad = (205 + beatPulse * 12) * U;

  // Blazing silver corona halo erupting the moment the two bodies achieve total eclipse!
  if (corona > 0.01) {
    const cg = ctx.createRadialGradient(cx, cy, rad * 0.85, cx, cy, rad * (2.2 + corona * 0.9));
    cg.addColorStop(0, `rgba(255, 255, 255, ${0.78 * corona})`);
    cg.addColorStop(0.28, `rgba(218, 224, 236, ${0.34 * corona})`);
    cg.addColorStop(1, 'rgba(14, 16, 22, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(cx, cy, rad * 3.1, 0, Math.PI * 2); ctx.fill();

    // Precision starburst corona rays
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(rot * 0.35);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const len = rad * (1.15 + (i % 3 === 0 ? 0.95 : 0.42) * corona);
      ctx.strokeStyle = `rgba(242, 244, 248, ${(i % 3 === 0 ? 0.65 : 0.28) * corona})`;
      ctx.lineWidth = (i % 3 === 0 ? 2.0 : 1.0) * U;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rad * 1.02, Math.sin(a) * rad * 1.02);
      ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Left body: Luminous Chalk-White Sculpted Disc + Orbital Wireframe Ring
  const lx = cx - dist, ly = cy - Math.sin(rot) * dist * 0.18;
  ctx.fillStyle = '#E8ECF2';
  ctx.beginPath(); ctx.arc(lx, ly, rad, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(242, 244, 248, 0.55)'; ctx.lineWidth = 1.6 * U;
  ctx.beginPath(); ctx.arc(lx, ly, rad * 1.24, 0, Math.PI * 2); ctx.stroke();

  // Right body: Pitch Obsidian Shadow Disc with Crisp Silver Rim (eclipses the white disc seamlessly!)
  const rx = cx + dist, ry = cy + Math.sin(rot) * dist * 0.18;
  ctx.fillStyle = '#0F1118';
  ctx.beginPath(); ctx.arc(rx, ry, rad * 0.96, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#F2F4F8'; ctx.lineWidth = 2.6 * U;
  ctx.beginPath(); ctx.arc(rx, ry, rad * 0.96, 0, Math.PI * 2); ctx.stroke();

  // Dashed orbital meridian on right disc
  ctx.save();
  ctx.translate(rx, ry); ctx.rotate(-rot);
  ctx.setLineDash([14 * U, 12 * U]);
  ctx.strokeStyle = 'rgba(218, 224, 236, 0.52)'; ctx.lineWidth = 1.4 * U;
  ctx.beginPath(); ctx.arc(0, 0, rad * 1.22, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  ctx.restore();
}

// ── CH.02 LINE 5 (「終わってしまう前に 終わらせよう」): Monumental Monochrome Clockface Severed Cleanly in Half! ──
export function drawSeveredClockface(ctx, W, H, U, { cx = W * 0.59, cy = H * 0.48, time = 0, splitProg = 0, beatPulse = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const rad = 320 * U;
  const splitGap = ease.outExpo(clamp(splitProg)) * 78 * U;

  const drawHalf = (side) => {
    ctx.save();
    ctx.translate(cx + side * splitGap, cy + side * splitGap * 0.22);
    ctx.rotate(side * splitProg * 0.08);
    // Clip to left or right half cleanly
    ctx.beginPath();
    if (side < 0) ctx.rect(-rad * 1.5, -rad * 1.5, rad * 1.5, rad * 3);
    else ctx.rect(0, -rad * 1.5, rad * 1.5, rad * 3);
    ctx.clip();

    // Outer architectural clock bezel rings
    ctx.strokeStyle = 'rgba(242, 244, 248, 0.82)'; ctx.lineWidth = 3.0 * U;
    ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(184, 192, 207, 0.42)'; ctx.lineWidth = 1.4 * U;
    ctx.beginPath(); ctx.arc(0, 0, rad * 0.86, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, rad * 0.44, 0, Math.PI * 2); ctx.stroke();

    // 60 precision minute graduations + 12 bold hour pillars
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI * 0.5;
      const isMajor = i % 5 === 0;
      const r0 = rad * (isMajor ? 0.82 : 0.91);
      const r1 = rad * 0.98;
      ctx.strokeStyle = isMajor ? 'rgba(242, 244, 248, 0.88)' : 'rgba(184, 192, 207, 0.36)';
      ctx.lineWidth = (isMajor ? 3.2 : 1.1) * U;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.stroke();
    }

    // Roman numerals XII / III / VI / IX
    ctx.fillStyle = '#F2F4F8';
    ctx.font = `700 ${28 * U}px "NotoSerifLocal", serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const labels = [['XII', 0, -0.71], ['III', 0.71, 0], ['VI', 0, 0.71], ['IX', -0.71, 0]];
    for (const [txt, lx, ly] of labels) ctx.fillText(txt, lx * rad, ly * rad);

    // Clock hands ticking backwards violently then stopping dead at 12:00 right before split!
    const freeze = clamp(splitProg * 2.5);
    const minA = lerp(-time * 2.8, -Math.PI * 0.5, ease.outCubic(freeze));
    const hrA = lerp(time * 0.45, -Math.PI * 0.5, ease.outCubic(freeze));
    ctx.strokeStyle = '#F2F4F8';
    ctx.lineWidth = 4.6 * U;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hrA) * rad * 0.48, Math.sin(hrA) * rad * 0.48); ctx.stroke();
    ctx.lineWidth = 2.6 * U;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(minA) * rad * 0.76, Math.sin(minA) * rad * 0.76); ctx.stroke();

    // Jagged severed edge border along x = 0
    if (splitProg > 0.02) {
      ctx.strokeStyle = 'rgba(242, 244, 248, 0.9)'; ctx.lineWidth = 2.4 * U;
      ctx.beginPath(); ctx.moveTo(0, -rad); ctx.lineTo(0, rad); ctx.stroke();
    }
    ctx.restore();
  };

  drawHalf(-1);
  drawHalf(1);

  // Razor vertical severing beam slicing down through the clock!
  if (splitProg > 0.01 && splitProg < 0.85) {
    const beamA = Math.sin(clamp(splitProg / 0.85) * Math.PI);
    ctx.strokeStyle = `rgba(242, 244, 248, ${beamA * 0.92})`;
    ctx.lineWidth = (2.5 + beatPulse * 2) * U;
    ctx.beginPath(); ctx.moveTo(cx, cy - rad * 1.45); ctx.lineTo(cx, cy + rad * 1.45); ctx.stroke();
  }
  ctx.restore();
}

// ── CH.02 LINE 6 (「乾ききった おままごと」): Parched Cracked-Earth Voronoi Web + Crumbling Playhouse Teacup! ──
export function drawDriedPlayhouseDesert(ctx, W, H, U, { crackProg = 0, crumbleProg = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.46;

  // 1. Parched Cracked-Chalk Branching Desert Web spreading across the entire viewport!
  const k = ease.outCubic(clamp(crackProg));
  const rays = 14;
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2 + (hash(i, 61) - 0.5) * 0.3;
    const totalLen = (280 + hash(i, 83) * 680) * U * k;
    if (totalLen < 6) continue;
    let x = cx, y = cy;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let s = 1; s <= 7; s++) {
      const step = totalLen / 7;
      const turn = (hash(i * 19 + s, 107) - 0.5) * 0.72;
      x += Math.cos(a0 + turn) * step;
      y += Math.sin(a0 + turn) * step;
      ctx.lineTo(x, y);
      // Secondary polygonal cross-cracks
      if (s === 3 || s === 5) {
        const ba = a0 + turn + (s === 3 ? 0.95 : -0.95);
        const bl = step * 1.45;
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(ba) * bl, y + Math.sin(ba) * bl);
        ctx.moveTo(x, y);
      }
    }
    ctx.strokeStyle = `rgba(220, 224, 232, ${0.34 * (1 - crumbleProg * 0.55)})`;
    ctx.lineWidth = (i % 3 === 0 ? 2.0 : 1.15) * U;
    ctx.stroke();
  }

  // 2. Overturned Monochrome Low-Poly Playhouse Teacup Shattering & Dissolving Into Dust!
  const cupFade = 1 - clamp(crumbleProg * 1.15);
  if (cupFade > 0.01) {
    ctx.save();
    ctx.globalAlpha *= cupFade;
    ctx.translate(cx, cy);
    ctx.rotate(lerp(0, 0.52, ease.inOutCubic(clamp(crumbleProg * 1.4))));

    // Faceted low-poly teacup pieces breaking cleanly apart as crumbleProg increases!
    const shards = [
      [[-150, -90], [0, -90], [-40, 10], -1, -0.8],
      [[0, -90], [150, -90], [45, 12], 1, -0.6],
      [[-150, -90], [-40, 10], [-105, 95], -1.2, 0.4],
      [[-40, 10], [45, 12], [0, 105], 0, 1.1],
      [[150, -90], [105, 95], [45, 12], 1.2, 0.5],
      [[-105, 95], [0, 105], [105, 95], 0, 1.4],
    ];
    for (let i = 0; i < shards.length; i++) {
      const [p0, p1, p2, dx, dy] = shards[i];
      const disp = ease.inQuad(clamp(crumbleProg)) * 180 * U;
      ctx.save();
      ctx.translate(dx * disp, dy * disp);
      ctx.rotate(dx * crumbleProg * 0.65);
      ctx.beginPath();
      ctx.moveTo(p0[0] * U, p0[1] * U); ctx.lineTo(p1[0] * U, p1[1] * U); ctx.lineTo(p2[0] * U, p2[1] * U);
      ctx.closePath();
      const gv = Math.round(lerp(82, 224, hash(i, 211)));
      ctx.fillStyle = `rgb(${gv}, ${gv + 2}, ${gv + 6})`;
      ctx.fill();
      ctx.strokeStyle = '#0E1016'; ctx.lineWidth = 2.0 * U; ctx.stroke();
      ctx.restore();
    }
    // Broken cup handle arc
    ctx.strokeStyle = 'rgba(232, 236, 244, 0.78)';
    ctx.lineWidth = 5.0 * U;
    ctx.beginPath();
    ctx.arc(145 * U + crumbleProg * 90 * U, -10 * U, 52 * U, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ═══════════════════════════════════════════════════════════════════════════
// PART 2: FULL-BLEED 16:9 WIDESCREEN SCENES FOR CH.04, CH.05 BRIDGE & CH.06 OUTRO
// (ZERO weird oval faces, ZERO abrupt floating doors, ZERO empty side margins!)
// ═══════════════════════════════════════════════════════════════════════════

// ── CH.04 LINE 1 (「柔らかい指 優しい顔」): Full-Bleed 16:9 Monochrome Silk Curtain Cathedral & Moonlight Shafts! ──
export function drawSilkVeilCathedral(ctx, W, H, U, { time = 0, progress = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const rev = ease.outCubic(clamp(progress * 1.4));

  // 1. Five diagonal soft silver moonlight beams slicing across the full 1920x1080 hall!
  for (let b = 0; b < 5; b++) {
    const bx = lerp(W * 0.08, W * 0.92, b / 4) + Math.sin(time * 0.4 + b) * 35 * U;
    const bw = (95 + (b % 2) * 55) * U;
    const bg = ctx.createLinearGradient(bx, 0, bx - 220 * U, H);
    bg.addColorStop(0, `rgba(236, 240, 248, ${0.13 * rev})`);
    bg.addColorStop(0.55, `rgba(196, 204, 218, ${0.06 * rev})`);
    bg.addColorStop(1, 'rgba(14, 16, 22, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(bx - bw, 0); ctx.lineTo(bx + bw, 0);
    ctx.lineTo(bx + bw - 260 * U, H); ctx.lineTo(bx - bw - 260 * U, H);
    ctx.closePath(); ctx.fill();
  }

  // 2. Fourteen full-height sheer monochrome silk drapes swaying gently edge-to-edge across the entire widescreen!
  const drapes = 14;
  for (let d = 0; d < drapes; d++) {
    const u = d / (drapes - 1);
    const xBase = lerp(W * 0.04, W * 0.96, u);
    const depth = 0.45 + 0.55 * Math.abs(u - 0.5) * 2; // Deeper, bolder curtains flanking left & right edges!
    const swayAmp = (22 + depth * 32) * U;
    const steps = 36;

    // Translucent silk curtain panel strip
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const v = i / steps;
      const y = v * H;
      const wave = Math.sin(v * Math.PI * 2.2 - time * 1.35 + d * 0.65) * swayAmp * (0.2 + v * 0.8);
      const x = xBase + wave;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    for (let i = steps; i >= 0; i--) {
      const v = i / steps;
      const y = v * H;
      const wave = Math.sin(v * Math.PI * 2.2 - time * 1.35 + d * 0.65 + 0.35) * swayAmp * (0.2 + v * 0.8);
      ctx.lineTo(xBase + (42 + depth * 44) * U + wave, y);
    }
    ctx.closePath();
    ctx.fillStyle = `rgba(220, 226, 238, ${(0.032 + depth * 0.048) * rev})`;
    ctx.fill();

    // Crisp leading silk hem contour line
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const v = i / steps;
      const y = v * H;
      const wave = Math.sin(v * Math.PI * 2.2 - time * 1.35 + d * 0.65) * swayAmp * (0.2 + v * 0.8);
      const x = xBase + wave;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.strokeStyle = `rgba(242, 244, 248, ${(0.18 + depth * 0.38) * rev})`;
    ctx.lineWidth = (1.1 + depth * 0.9) * U;
    ctx.stroke();
  }

  // 3. Delicate horizontal breath-wave strings spanning full width
  for (let r = 0; r < 4; r++) {
    const yb = H * (0.26 + r * 0.16);
    ctx.strokeStyle = `rgba(232, 236, 244, ${0.18 * rev})`;
    ctx.lineWidth = 1.15 * U;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const u = i / 80;
      const y = yb + Math.sin(u * Math.PI * 4 + time * 1.4 + r) * 28 * U * Math.sin(u * Math.PI);
      i ? ctx.lineTo(u * W, y) : ctx.moveTo(u * W, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// ── CH.04 LINE 2 (「とられないように ここにしまおう」): Full-Width 3×3 Architectural Specimen Vault Wall & Blast Shutters! ──
export function drawArchiveVaultWall3D(ctx, W, H, U, { closeProg = 0, time = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);

  // Occupies full right 74% of the 1920x1080 widescreen cleanly beside the vertical 「蔵」 plate (x = 400..1860)!
  const x0 = 408 * U, y0 = 96 * U;
  const totalW = W - 466 * U, totalH = H - 192 * U;
  const cols = 3, rows = 3;
  const gap = 18 * U;
  const cw = (totalW - gap * (cols - 1)) / cols;
  const ch = (totalH - gap * (rows - 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const cx = x0 + c * (cw + gap);
      const cy = y0 + r * (ch + gap);
      const cellClose = ease.outExpo(clamp(closeProg * 1.65 - hash(idx, 401) * 0.45));

      // Deep perspective interior chamber walls inside EVERY vault cell!
      const insetX = cw * 0.22, insetY = ch * 0.24;
      ctx.fillStyle = 'rgba(18, 20, 28, 0.78)';
      ctx.fillRect(cx, cy, cw, ch);

      ctx.strokeStyle = 'rgba(184, 192, 207, 0.28)';
      ctx.lineWidth = 1.1 * U;
      ctx.strokeRect(cx + insetX, cy + insetY, cw - insetX * 2, ch - insetY * 2);
      ctx.beginPath();
      ctx.moveTo(cx, cy); ctx.lineTo(cx + insetX, cy + insetY);
      ctx.moveTo(cx + cw, cy); ctx.lineTo(cx + cw - insetX, cy + insetY);
      ctx.moveTo(cx, cy + ch); ctx.lineTo(cx + insetX, cy + ch - insetY);
      ctx.moveTo(cx + cw, cy + ch); ctx.lineTo(cx + cw - insetX, cy + ch - insetY);
      ctx.stroke();

      // Heavy monochrome twin sliding steel blast doors clamping shut from left & right inside each vault!
      const leafW = (cw * 0.5) * cellClose;
      if (leafW > 2) {
        ctx.fillStyle = 'rgba(34, 38, 48, 0.88)';
        ctx.fillRect(cx, cy, leafW, ch);
        ctx.fillRect(cx + cw - leafW, cy, leafW, ch);
        // Diagonal caution/structural engraving on shutters
        ctx.strokeStyle = 'rgba(232, 236, 244, 0.42)';
        ctx.lineWidth = 1.4 * U;
        ctx.beginPath();
        ctx.moveTo(cx + leafW, cy); ctx.lineTo(cx + leafW, cy + ch);
        ctx.moveTo(cx + cw - leafW, cy); ctx.lineTo(cx + cw - leafW, cy + ch);
        ctx.stroke();
      }

      // Horizontal mechanical deadbolt bar snapping across once closed!
      if (cellClose > 0.75) {
        const boltK = ease.outExpo((cellClose - 0.75) / 0.25);
        const by = cy + ch * 0.5;
        ctx.strokeStyle = '#F2F4F8';
        ctx.lineWidth = 3.0 * U;
        ctx.beginPath();
        ctx.moveTo(cx + cw * 0.5 - cw * 0.44 * boltK, by);
        ctx.lineTo(cx + cw * 0.5 + cw * 0.44 * boltK, by);
        ctx.stroke();
      }

      // Crisp outer vault cell frame & serial stamp
      ctx.strokeStyle = idx === 4 ? 'rgba(242, 244, 248, 0.88)' : 'rgba(218, 224, 236, 0.52)';
      ctx.lineWidth = (idx === 4 ? 2.2 : 1.4) * U;
      ctx.strokeRect(cx, cy, cw, ch);

      ctx.fillStyle = 'rgba(184, 192, 207, 0.56)';
      ctx.font = `400 ${11.5 * U}px "ConsolaLocal", monospace`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(`BOX·0${idx + 1}`, cx + 10 * U, cy + 9 * U);
    }
  }
  ctx.restore();
}

// ── CH.04 LINE 3 (「あなたはもう 私のもの」): Full-Bleed 16:9 Panoramic Surgical Observation Gallery! ──
export function drawSurgicalLampSpecimen(ctx, W, H, U, { time = 0, lockProg = 0, beatPulse = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.46;
  const k = ease.outExpo(clamp(lockProg));

  // 1. FULL-BLEED LEFT & RIGHT FLANKING CLINICAL OBSERVATION PANELS (fills the entire 1920px width!)
  for (const side of [-1, 1]) {
    const px = side < 0 ? 54 * U : W - 364 * U;
    const pw = 310 * U, ph = H - 240 * U, py = 104 * U;
    ctx.strokeStyle = 'rgba(218, 224, 236, 0.28)';
    ctx.lineWidth = 1.2 * U;
    ctx.strokeRect(px, py, pw, ph);

    // Horizontal clinical scan / telemetry rule bars spanning the side columns!
    for (let row = 0; row < 12; row++) {
      const ry = py + 36 * U + row * ((ph - 72 * U) / 11);
      const frac = 0.25 + 0.65 * Math.abs(Math.sin(time * 1.1 + row * 0.7 + side));
      ctx.strokeStyle = 'rgba(184, 192, 207, 0.16)';
      ctx.beginPath(); ctx.moveTo(px + 20 * U, ry); ctx.lineTo(px + pw - 20 * U, ry); ctx.stroke();
      ctx.fillStyle = row % 4 === 0 ? 'rgba(242, 244, 248, 0.52)' : 'rgba(184, 192, 207, 0.26)';
      ctx.fillRect(px + 20 * U, ry - 4 * U, (pw - 40 * U) * frac, 8 * U);
    }

    // Diagonal laser sightline connecting side observation wall straight into central surgical ring!
    ctx.strokeStyle = 'rgba(232, 236, 244, 0.22)';
    ctx.lineWidth = 1.1 * U;
    ctx.beginPath();
    ctx.moveTo(side < 0 ? px + pw : px, py); ctx.lineTo(cx + side * 340 * U, cy - 260 * U);
    ctx.moveTo(side < 0 ? px + pw : px, py + ph); ctx.lineTo(cx + side * 340 * U, cy + 260 * U);
    ctx.stroke();
  }

  // 2. Monumental Overhead 8-Lamp Surgical Light Array spanning wide!
  const ringR = 265 * U;
  ctx.strokeStyle = 'rgba(232, 236, 244, 0.44)';
  ctx.lineWidth = 2.0 * U;
  ctx.beginPath(); ctx.arc(cx, cy, ringR * 1.36, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(184, 192, 207, 0.26)';
  ctx.lineWidth = 1.2 * U;
  ctx.beginPath(); ctx.arc(cx, cy, ringR * 0.68, 0, Math.PI * 2); ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(time * 0.22);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const lx = Math.cos(a) * ringR, ly = Math.sin(a) * ringR;
    const podR = (44 + beatPulse * 4) * U;
    const lg = ctx.createRadialGradient(lx, ly, 4 * U, lx, ly, podR * 1.65);
    lg.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
    lg.addColorStop(0.55, 'rgba(218, 224, 236, 0.12)');
    lg.addColorStop(1, 'rgba(14, 16, 22, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(lx, ly, podR * 1.65, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = 'rgba(242, 244, 248, 0.84)';
    ctx.lineWidth = 2.0 * U;
    ctx.beginPath(); ctx.arc(lx, ly, podR, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(lx, ly, podR * 0.46, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();

  // 3. Full-Width Horizontal Caliper Hairlines + Tightening Corner Brackets!
  const bw = lerp(780, 480, k) * U;
  const bh = lerp(420, 325, k) * U;
  const brk = 50 * U;
  ctx.strokeStyle = 'rgba(232, 236, 244, 0.24)'; ctx.lineWidth = 1.0 * U;
  ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();

  ctx.strokeStyle = '#F2F4F8'; ctx.lineWidth = 3.0 * U;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const px = cx + sx * bw, py = cy + sy * bh;
      ctx.beginPath();
      ctx.moveTo(px, py - sy * brk); ctx.lineTo(px, py); ctx.lineTo(px - sx * brk, py);
      ctx.stroke();
    }
  }

  const bx0 = cx + bw - 140 * U, by0 = cy - bh - 34 * U;
  ctx.fillStyle = 'rgba(232, 236, 244, 0.72)';
  let curX = bx0;
  for (let b = 0; b < 22; b++) {
    const wBar = (hash(b, 509) > 0.55 ? 4.5 : 2.0) * U;
    ctx.fillRect(curX, by0, wBar, 20 * U);
    curX += wBar + (hash(b, 521) > 0.5 ? 4.0 : 2.2) * U;
  }
  ctx.font = `400 ${13 * U}px "ConsolaLocal", monospace`;
  ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(218, 224, 236, 0.74)';
  ctx.fillText('SPECIMEN · LOCKED', cx - bw + 8 * U, by0 + 16 * U);
  ctx.restore();
}

// ── CH.04 LINE 4 (「ずっと ずっと ずっと」): Full-Bleed 16:9 Sculptural 3D Infinity (∞) Ribbon & Colonnade Tunnel! ──
export function drawInfinityCorridor3D(ctx, W, H, U, { time = 0, travel = 0, echoes = 1, beatPulse = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.45;
  const proj = createCam3D({ W, H, pos: [0, 0, 5.2], target: [0, 0, -4], fov: 1.15, cx, cy });

  // 1. Full-bleed edge-to-edge receding architectural corridor frames + vertical colonnade pillars!
  const sp = 1.25;
  const zShift = ((travel % sp) + sp) % sp;
  for (let i = 16; i >= 0; i--) {
    const z = -i * sp + zShift + 1.8;
    const fade = Math.pow(clamp(1 - i / 16), 1.3);
    const hw = 6.4, hh = 3.2;
    const p0 = proj(-hw, -hh, z), p1 = proj(hw, -hh, z), p2 = proj(hw, hh, z), p3 = proj(-hw, hh, z);
    if (!p0 || !p1 || !p2 || !p3) continue;
    ctx.strokeStyle = `rgba(218, 224, 236, ${fade * 0.36})`;
    ctx.lineWidth = lerp(2.4, 0.7, i / 16) * U;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y);
    ctx.closePath(); ctx.stroke();

    // Vertical flanking colonnade ribs filling left & right sides!
    for (const sx of [-0.72, 0.72]) {
      const colB = proj(hw * sx, -hh, z), colT = proj(hw * sx, hh, z);
      if (colB && colT) {
        ctx.strokeStyle = `rgba(184, 192, 207, ${fade * 0.24})`;
        ctx.lineWidth = 1.2 * U;
        ctx.beginPath(); ctx.moveTo(colB.x, colB.y); ctx.lineTo(colT.x, colT.y); ctx.stroke();
      }
    }
  }

  // 2. Giant Widescreen 3D Sculptural Lemniscate (∞) Spanning ~78% of 1920px Width!
  const drawLemniscate = (scaleM, zOff, rotYVal, lineCol, lw) => {
    const steps = 130;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const denom = 1 + Math.sin(a) * Math.sin(a);
      const x = (Math.cos(a) / denom) * 4.45 * scaleM;
      const y = (Math.sin(a) * Math.cos(a) / denom) * 2.85 * scaleM;
      const z = Math.sin(a * 2 + time * 1.4) * 0.75 * scaleM;
      const v = rotY(rotX([x, y, z], Math.sin(time * 0.65) * 0.22), rotYVal);
      const p = proj(v[0], v[1], v[2] + zOff);
      if (p) pts.push(p);
    }
    if (pts.length < 4) return;
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = lw * U;
    ctx.beginPath();
    pts.forEach((p, idx) => idx ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath(); ctx.stroke();
  };

  const layers = Math.max(1, Math.round(echoes));
  for (let L = layers - 1; L >= 0; L--) {
    const sc = 1 + L * 0.18 + beatPulse * 0.04;
    const al = L === 0 ? 0.94 : clamp(0.56 - L * 0.12, 0.16, 0.56);
    drawLemniscate(sc, -L * 1.05, Math.sin(time * 0.5) * 0.34 + L * 0.08, `rgba(242, 244, 248, ${al})`, L === 0 ? 4.4 : 1.9);
    if (L === 0) {
      drawLemniscate(sc * 0.92, -0.05, Math.sin(time * 0.5) * 0.34, 'rgba(184, 192, 207, 0.56)', 1.5);
      drawLemniscate(sc * 1.07,  0.05, Math.sin(time * 0.5) * 0.34, 'rgba(218, 224, 236, 0.48)', 1.4);
    }
  }
  ctx.restore();
}

// ── CH.04 LINE 5 (「終わってしまう前に 終わらせよう」): Full-Width Interlocking Monochrome Clockwork Hall! ──
export function drawClockworkHorizon3D(ctx, W, H, U, { time = 0, splitProg = 0, beatPulse = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.45;

  // Flanking giant skeletal clockwork gears filling the left & right edges of the 1920px frame!
  const drawFlankGear = (gx, gy, rad, teeth, rot, gAlpha) => {
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(rot);
    ctx.strokeStyle = `rgba(218, 224, 236, ${gAlpha})`;
    ctx.lineWidth = 1.6 * U;
    ctx.beginPath();
    const n = teeth * 2;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = i % 2 === 0 ? rad : rad * 0.91;
      i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, rad * 0.62, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * rad * 0.90, Math.sin(a) * rad * 0.90); ctx.stroke();
    }
    ctx.restore();
  };

  const freeze = clamp(splitProg * 2.2);
  const gRot = lerp(time * 0.65, 0.4, ease.outCubic(freeze));
  drawFlankGear(W * 0.08, cy - 30 * U, 340 * U, 28,  gRot, 0.34);
  drawFlankGear(W * 0.92, cy + 20 * U, 360 * U, 32, -gRot * 0.85, 0.34);
  drawFlankGear(W * 0.24, cy + 260 * U, 210 * U, 18, -gRot * 1.4, 0.24);
  drawFlankGear(W * 0.76, cy - 240 * U, 210 * U, 18,  gRot * 1.4, 0.24);

  // Central severed gothic clockface cleanly interlocking with the flanking gears!
  drawSeveredClockface(ctx, W, H, U, { cx, cy, time: -time * 1.25, splitProg, beatPulse, alpha: 1 });
  ctx.restore();
}

// ── CH.04 LINE 6 (「腐りきった おままごと」): Full-Bleed 16:9 Warped Melting Playhouse Cathedral & Ink Stalactites! ──
export function drawRottedPlayhouseInk(ctx, W, H, U, { rotProg = 0, time = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const k = ease.inOutCubic(clamp(rotProg));
  const cx = W * 0.5, cy = H * 0.45;

  const warp = (x, y) => {
    const droop = k * (50 + 75 * Math.sin(x * 0.0055 + time * 1.6)) * U;
    const skew = k * Math.cos(y * 0.01 - time) * 34 * U;
    return [x + skew, y + droop];
  };

  // Full-bleed edge-to-edge sagging playhouse architecture (sprawls across 0.04W..0.96W!)
  const house = [
    [W * 0.05, H * 0.72], [W * 0.95, H * 0.72],
    [W * 0.95, H * 0.34], [cx, H * 0.07], [W * 0.05, H * 0.34],
  ];
  ctx.strokeStyle = `rgba(218, 224, 236, ${0.58 * (1 - k * 0.42)})`;
  ctx.lineWidth = 2.0 * U;
  ctx.beginPath();
  for (let i = 0; i <= house.length; i++) {
    const [hx, hy] = house[i % house.length];
    const [wx, wy] = warp(hx, hy);
    i ? ctx.lineTo(wx, wy) : ctx.moveTo(wx, wy);
  }
  ctx.stroke();

  // Horizontal sagging perspective ribs across the entire 1920px width
  for (let r = 0; r < 5; r++) {
    const ry = H * (0.28 + r * 0.11);
    ctx.strokeStyle = `rgba(184, 192, 207, ${0.22 * (1 - k * 0.3)})`;
    ctx.lineWidth = 1.1 * U;
    ctx.beginPath();
    for (let s = 0; s <= 40; s++) {
      const [wx, wy] = warp(lerp(W * 0.05, W * 0.95, s / 40), ry);
      s ? ctx.lineTo(wx, wy) : ctx.moveTo(wx, wy);
    }
    ctx.stroke();
  }

  // 42 Dripping obsidian & dried-blood geometric stalactites weeping across the ENTIRE 1920px roof span!
  for (let i = 0; i < 42; i++) {
    const u = i / 41;
    const x = lerp(W * 0.05, W * 0.95, u);
    const roofY = H * 0.34 - (1 - Math.abs(u - 0.5) * 2) * (H * 0.27);
    const dripLen = k * (85 + hash(i, 613) * 410) * U;
    if (dripLen < 4) continue;
    const isDarkBlood = i % 7 === 2;
    ctx.strokeStyle = isDarkBlood ? `rgba(156, 18, 34, ${0.72 * k})` : `rgba(218, 224, 236, ${0.42 * k})`;
    ctx.lineWidth = (isDarkBlood ? 2.4 : 1.4) * U;
    ctx.beginPath(); ctx.moveTo(x, roofY); ctx.lineTo(x, roofY + dripLen); ctx.stroke();
    ctx.fillStyle = isDarkBlood ? '#9C1222' : '#0A0B10';
    ctx.beginPath(); ctx.arc(x, roofY + dripLen, (4 + hash(i, 619) * 5) * U, 0, Math.PI * 2); ctx.fill();
  }

  // 30 Spreading irregular charcoal cellular decay polygons consuming the ENTIRE 16:9 viewport!
  for (let c = 0; c < 30; c++) {
    const loc = ease.outExpo(clamp(k * 1.45 - hash(c, 641) * 0.55));
    if (loc <= 0.01) continue;
    const px = lerp(W * 0.08, W * 0.92, hash(c, 647));
    const py = lerp(H * 0.16, H * 0.72, hash(c, 653));
    const rad = (34 + hash(c, 659) * 96) * U * loc;
    const sides = 5 + (c % 3);
    ctx.beginPath();
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2 + hash(c, 673);
      const r = rad * (0.72 + hash(c * 7 + s, 683) * 0.52);
      const vx = px + Math.cos(a) * r, vy = py + Math.sin(a) * r;
      s ? ctx.lineTo(vx, vy) : ctx.moveTo(vx, vy);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(8, 9, 13, 0.88)';
    ctx.fill();
    ctx.strokeStyle = c % 6 === 0 ? `rgba(152, 18, 34, ${0.65 * loc})` : `rgba(196, 202, 214, ${0.42 * loc})`;
    ctx.lineWidth = 1.4 * U;
    ctx.stroke();
  }
  ctx.restore();
}

// ── CH.05 BRIDGE (「信じていた」→「（信じていた）」): Unified Full-Bleed Rain-Pond Horizon & Reflected Flanking Ruined Colonnade! ──
// Replaces the abrupt floating door with organic reflected architectural monolith pillars rising seamlessly out of the dark water!
export function drawRainPondRipples3D(ctx, W, H, U, { time = 0, pillarRise = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const horizonY = H * 0.44;

  // Razor-thin pale silver horizon line separating dark sky from pitch mirror pond
  ctx.strokeStyle = 'rgba(218, 224, 236, 0.36)';
  ctx.lineWidth = 1.2 * U;
  ctx.beginPath(); ctx.moveTo(0, horizonY); ctx.lineTo(W, horizonY); ctx.stroke();

  // Optional Cycle 2 Organic Evolution: Tall Slender Monochrome Colonnade Pillars Rising Out of the Water with Mirror Reflections!
  const pK = ease.outCubic(clamp(pillarRise));
  if (pK > 0.01) {
    const pairs = 5;
    for (let i = 0; i < pairs; i++) {
      const depth = i / (pairs - 1); // 0 = distant near center, 1 = tall foreground flanking edges!
      const spreadX = lerp(165, W * 0.44, Math.pow(depth, 1.15)) * U;
      const pw = lerp(14, 58, depth) * U;
      const ph = lerp(120, 410, depth) * U * pK;
      const pa = lerp(0.18, 0.62, depth) * pK;

      for (const side of [-1, 1]) {
        const px = W * 0.5 + side * spreadX - pw * 0.5;
        // Upper stone monolith standing silently above the water
        ctx.fillStyle = `rgba(22, 25, 34, ${0.72 * pK})`;
        ctx.fillRect(px, horizonY - ph, pw, ph);
        ctx.strokeStyle = `rgba(232, 236, 244, ${pa})`;
        ctx.lineWidth = (1.1 + depth * 0.9) * U;
        ctx.strokeRect(px, horizonY - ph, pw, ph);

        // Inverted shimmered reflection mirrored underneath the water horizon!
        const reflH = ph * 0.72;
        const rg = ctx.createLinearGradient(0, horizonY, 0, horizonY + reflH);
        rg.addColorStop(0, `rgba(218, 224, 236, ${pa * 0.42})`);
        rg.addColorStop(1, 'rgba(14, 16, 22, 0)');
        ctx.strokeStyle = rg;
        ctx.lineWidth = (1.0 + depth * 0.7) * U;
        ctx.strokeRect(px, horizonY, pw, reflH);
      }
    }
  }

  // 26 Deterministic falling raindrops & expanding perspective elliptical water ripples across full 1920px width!
  for (let i = 0; i < 26; i++) {
    const period = 2.4 + hash(i, 809) * 2.0;
    const phase = ((time + hash(i, 821) * period) % period) / period;
    const depth = 0.14 + hash(i, 827) * 0.86;
    const rx = lerp(W * 0.05, W * 0.95, hash(i, 839));
    const ry = lerp(horizonY + 24 * U, H * 0.88, Math.pow(depth, 1.42));

    if (phase < 0.22) {
      const u = phase / 0.22;
      const dropY = lerp(-40 * U, ry, u);
      const streak = (28 + depth * 56) * U;
      ctx.strokeStyle = `rgba(232, 236, 244, ${0.48 * depth})`;
      ctx.lineWidth = (1.0 + depth * 0.8) * U;
      ctx.beginPath(); ctx.moveTo(rx, dropY - streak); ctx.lineTo(rx, dropY); ctx.stroke();
    } else {
      const u = (phase - 0.22) / 0.78;
      for (let ring = 0; ring < 2; ring++) {
        const ru = clamp(u - ring * 0.14, 0, 1);
        if (ru <= 0.005) continue;
        const radX = lerp(8, 190 + depth * 230, ease.outCubic(ru)) * U;
        const radY = radX * lerp(0.14, 0.26, depth);
        const ra = Math.pow(1 - ru, 1.5) * (0.68 - ring * 0.26) * (0.45 + depth * 0.55);
        ctx.strokeStyle = `rgba(236, 240, 248, ${ra})`;
        ctx.lineWidth = (1.6 - ring * 0.5) * U;
        ctx.beginPath(); ctx.ellipse(rx, ry, radX, radY, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }
  ctx.restore();
}

// ── CH.06 OUTRO FINAL ENDING: Permanently Shattered Low-Poly Heart Shards Fallen Quietly Onto the Silent Horizon! ──
// Once shattered at the final peak, the heart NEVER heals back together — its 25 silver-gray triangular facets
// settle permanently across the tranquil horizontal flatline beneath a faint ghost wireframe memory of its silhouette!
export function drawFallenBrokenHeartEnding(ctx, W, H, U, mesh, {
  fallProg = 0,      // 0 = hovering shattered burst at center, 1 = permanently fallen & resting along horizonY!
  horizonY = H * 0.615,
  cx = W * 0.5,
  cyStart = H * 0.42,
  scale = 235,
  peakGlint = 0,
  alpha = 1,
} = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const k = ease.outCubic(clamp(fallProg));
  const sc = scale * U;

  // 1. Faint Ghost Wireframe Memory of Where the Whole Heart Used to Hang (quiet, hollow, empty!)
  const ghostCy = lerp(cyStart, H * 0.355, k);
  const ghostSc = sc * lerp(1.0, 0.68, k);
  ctx.save();
  ctx.globalAlpha *= lerp(0.45, 0.24, k);
  ctx.translate(cx, ghostCy);
  ctx.strokeStyle = 'rgba(218, 224, 236, 0.72)';
  ctx.lineWidth = 1.15 * U;
  ctx.setLineDash([7 * U, 7 * U]);
  for (const f of mesh.facets) {
    if (f.isSliver) continue;
    const pts = f.local.map(lv => [(f.center[0] + lv[0]) * ghostSc, (f.center[1] + lv[1]) * ghostSc]);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();

  // 2. All 25 Monochrome Low-Poly Heart Shards Falling Permanently to Rest Across the Silent Horizon Shelf!
  for (const f of mesh.facets) {
    const idx = f.idx;
    // Initial burst offset at peak (fallProg = 0)
    const burstR = (0.35 + (f.speed - 0.72) * 0.52) * sc;
    const startX = cx + f.center[0] * sc + f.dir[0] * burstR;
    const startY = cyStart + f.center[1] * sc + f.dir[1] * burstR * 0.85;

    // Permanent resting position scattered naturally across the horizontal floor line (left to right!)
    const spreadX = (hash(idx, 911) - 0.5) * W * 0.64;
    const restX = cx + spreadX;
    // Shards rest flush atop the horizon line with slight layered pile height near center!
    const centerPile = Math.exp(-Math.pow(spreadX / (240 * U), 2)) * 28 * U;
    const restY = horizonY - (10 + hash(idx, 929) * 18 + centerPile) * U;

    // Individual slight gravity stagger so lighter shards flutter down gently after heavier ones!
    const shardK = ease.outCubic(clamp((fallProg - hash(idx, 941) * 0.22) / 0.78));
    const px = lerp(startX, restX, shardK);
    const py = lerp(startY, restY, shardK) - Math.sin(shardK * Math.PI) * 18 * U;
    const restAngle = (hash(idx, 953) - 0.5) * 2.4;
    const curAngle = lerp(f.spinZ * 0.6, restAngle, shardK);
    const triScale = sc * lerp(0.92, 0.58, shardK);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(curAngle);
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const vx = f.local[i][0] * triScale;
      const vy = f.local[i][1] * triScale;
      i ? ctx.lineTo(vx, vy) : ctx.moveTo(vx, vy);
    }
    ctx.closePath();

    // Sculpted monochrome ash/silver/bone facets (single iconic lower-left splinter keeps subtle crimson memory glint at peak!)
    if (f.isSliver && peakGlint > 0.15) {
      ctx.fillStyle = `rgba(206, 26, 44, ${0.88 * peakGlint + 0.12})`;
    } else {
      const gv = Math.round(lerp(56, 224, f.tone));
      ctx.fillStyle = `rgb(${gv}, ${gv + 2}, ${gv + 6})`;
    }
    ctx.fill();
    ctx.strokeStyle = 'rgba(14, 16, 22, 0.72)';
    ctx.lineWidth = 1.2 * U;
    ctx.stroke();

    // Soft faint mirror reflection directly underneath the silent horizon glass line!
    if (shardK > 0.55) {
      const rAlpha = (shardK - 0.55) / 0.45 * 0.16;
      ctx.restore();
      ctx.save();
      ctx.globalAlpha *= rAlpha;
      ctx.translate(px, horizonY + (horizonY - py) * 0.65);
      ctx.scale(1, -0.55);
      ctx.rotate(curAngle);
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const vx = f.local[i][0] * triScale;
        const vy = f.local[i][1] * triScale;
        i ? ctx.lineTo(vx, vy) : ctx.moveTo(vx, vy);
      }
      ctx.closePath();
      ctx.fillStyle = '#D8DCE6';
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}


