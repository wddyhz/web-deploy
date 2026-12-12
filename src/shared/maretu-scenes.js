// shared/maretu-scenes.js — Bespoke Monochrome MARETU Narrative Setpieces (100% Deterministic 60fps Canvas 2D/3D)
// Replaces generic floating center-heart repetition with distinct, lyric-matched architectural & poetic cinema scenes.
// Strictly disciplined monochrome obsidian / charcoal / ash-silver / chalk-bone palette (crimson strictly rationed!).

import { clamp, lerp, seg, win, ease, hash, noise1, snap } from '../motion.js';
import { PAL, createCam3D, rotX, rotY, rotZ } from './kinetic3d.js';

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
// PART 2: BESPOKE MONOCHROME SCENES FOR CH.04, CH.05 BRIDGE & CH.06 OUTRO
// ═══════════════════════════════════════════════════════════════════════════

// ── CH.04 LINE 1 (「柔らかい指 優しい顔」): Flowing Gossamer Silk Ribbons & Minimalist Closed-Eye Contour Mask! ──
export function drawSilkVeilMask(ctx, W, H, U, { time = 0, progress = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.45;

  // 1. Five delicate flowing monochrome silk contour ribbons breathing softly across the 16:9 canvas
  for (let r = 0; r < 5; r++) {
    const yBase = cy + (r - 2) * 58 * U;
    ctx.strokeStyle = `rgba(232, 236, 244, ${0.14 + (r === 2 ? 0.22 : 0.08)})`;
    ctx.lineWidth = (r === 2 ? 1.8 : 1.1) * U;
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const u = i / 90;
      const x = u * W;
      const wave = Math.sin(u * Math.PI * 3.0 + time * 1.15 + r * 0.7) * 42 * U
        + Math.cos(u * Math.PI * 5.0 - time * 0.8 + r) * 14 * U;
      const y = yBase + wave * Math.sin(u * Math.PI);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }

  // 2. Minimalist Fine-Line Porcelain Mask Silhouette (Serene Closed Eyes — Uncanny Gentle Tenderness!)
  const rev = ease.outCubic(clamp(progress * 1.4));
  ctx.save();
  ctx.translate(cx, cy - 18 * U);
  const mw = 175 * U, mh = 225 * U;

  // Delicate geometric oval face contour
  ctx.strokeStyle = `rgba(242, 244, 248, ${0.78 * rev})`;
  ctx.lineWidth = 2.0 * U;
  ctx.beginPath();
  ctx.moveTo(0, -mh);
  ctx.bezierCurveTo(mw * 1.15, -mh * 0.92, mw * 1.05, mh * 0.35, 0, mh);
  ctx.bezierCurveTo(-mw * 1.05, mh * 0.35, -mw * 1.15, -mh * 0.92, 0, -mh);
  ctx.stroke();

  // Inner architectural symmetry axis & soft cheekbones
  ctx.strokeStyle = `rgba(184, 192, 207, ${0.26 * rev})`;
  ctx.lineWidth = 1.0 * U;
  ctx.beginPath();
  ctx.moveTo(0, -mh * 0.85); ctx.lineTo(0, mh * 0.85);
  ctx.moveTo(-mw * 0.78, -14 * U); ctx.lineTo(mw * 0.78, -14 * U);
  ctx.stroke();

  // Serene closed eyelashes (calm gentle arcs!)
  ctx.strokeStyle = `rgba(242, 244, 248, ${0.90 * rev})`;
  ctx.lineWidth = 2.4 * U;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 28 * U, -24 * U);
    ctx.quadraticCurveTo(side * 68 * U, -4 * U, side * 108 * U, -26 * U);
    ctx.stroke();
  }

  // Delicate geometric fingertips gently cradling the chin from below!
  const reach = ease.outCubic(clamp(progress * 1.1));
  ctx.strokeStyle = `rgba(224, 228, 238, ${0.62 * reach})`;
  ctx.lineWidth = 1.6 * U;
  for (const side of [-1, 1]) {
    for (let f = 0; f < 3; f++) {
      const fx0 = side * (165 + f * 38) * U;
      const fy0 = mh + (125 - reach * 55) * U;
      const fx1 = side * (48 + f * 32) * U;
      const fy1 = mh - (18 - f * 16) * U;
      ctx.beginPath();
      ctx.moveTo(fx0, fy0);
      ctx.quadraticCurveTo(lerp(fx0, fx1, 0.55), fy1 + 48 * U, fx1, fy1);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.restore();
}

// ── CH.04 LINE 2 (「とられないように ここにしまおう」): 4 Nested 3D Isometric Glass-and-Steel Specimen Vaults Closing! ──
export function drawNestedSpecimenVault3D(ctx, W, H, U, { cx = W * 0.60, cy = H * 0.48, closeProg = 0, yaw = 0.35, pitch = 0.22, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const proj = createCam3D({ W, H, pos: [0, 0, 7.2], target: [0, 0, 0], fov: 1.02, cx, cy });
  const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];

  // 4 nested 3D glass/steel caskets locking shut layer by layer from outer to inner!
  const layers = [2.45, 1.92, 1.42, 0.95];
  for (let L = 0; L < layers.length; L++) {
    const loc = ease.outExpo(clamp(closeProg * layers.length - L * 0.72));
    if (loc <= 0.01) continue;
    const h = lerp(layers[L] * 1.48, layers[L], loc);
    const rotA = yaw + (L % 2 === 0 ? 1 : -1) * (1 - loc) * 0.35;
    const verts = [
      [-h,-h,-h],[h,-h,-h],[h,h,-h],[-h,h,-h],
      [-h,-h, h],[h,-h, h],[h,h, h],[-h,h, h],
    ].map(v => rotY(rotX(v, pitch), rotA));
    const p = verts.map(v => proj(v[0], v[1], v[2]));

    // Frosted glass front sheen
    if (p[4] && p[5] && p[6] && p[7]) {
      ctx.fillStyle = `rgba(220, 224, 234, ${0.035 * loc})`;
      ctx.beginPath();
      ctx.moveTo(p[4].x, p[4].y); ctx.lineTo(p[5].x, p[5].y);
      ctx.lineTo(p[6].x, p[6].y); ctx.lineTo(p[7].x, p[7].y);
      ctx.closePath(); ctx.fill();
    }

    for (let e = 0; e < edges.length; e++) {
      const [a, b] = edges[e];
      if (!p[a] || !p[b]) continue;
      const isFront = e >= 4 && e < 8;
      ctx.strokeStyle = L === 0 || L === 3
        ? `rgba(242, 244, 248, ${(isFront ? 0.80 : 0.42) * loc})`
        : `rgba(176, 184, 200, ${(isFront ? 0.52 : 0.28) * loc})`;
      ctx.lineWidth = (L === 0 ? 2.1 : 1.3) * U;
      ctx.beginPath(); ctx.moveTo(p[a].x, p[a].y); ctx.lineTo(p[b].x, p[b].y); ctx.stroke();
    }
  }

  // Preserved Tiny Monochrome Geometric Crystal Rose / Specimen suspended at vault core!
  const coreP = proj(0, 0, 0);
  if (coreP) {
    const r = 44 * U;
    ctx.save();
    ctx.translate(coreP.x, coreP.y);
    ctx.rotate(yaw * 0.5);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a - 0.28) * r, Math.sin(a - 0.28) * r);
      ctx.lineTo(Math.cos(a) * r * 1.32, Math.sin(a) * r * 1.32);
      ctx.lineTo(Math.cos(a + 0.28) * r, Math.sin(a + 0.28) * r);
      ctx.closePath();
      const gv = Math.round(lerp(95, 232, k / 5));
      ctx.fillStyle = `rgb(${gv}, ${gv + 2}, ${gv + 5})`;
      ctx.fill();
      ctx.strokeStyle = '#0E1016'; ctx.lineWidth = 1.2 * U; ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

// ── CH.04 LINE 3 (「あなたはもう 私のもの」): Overhead 8-Lamp Surgical Light + Clinical Ownership Caliper Frame! ──
export function drawSurgicalLampSpecimen(ctx, W, H, U, { time = 0, lockProg = 0, beatPulse = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.46;
  const k = ease.outExpo(clamp(lockProg));

  // Stark overhead surgical operating light ring (8 luminous monochrome lamp pods — iconic MARETU circle motif!)
  const ringR = 250 * U;
  ctx.strokeStyle = 'rgba(232, 236, 244, 0.42)';
  ctx.lineWidth = 2.0 * U;
  ctx.beginPath(); ctx.arc(cx, cy, ringR * 1.34, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(184, 192, 207, 0.24)';
  ctx.lineWidth = 1.2 * U;
  ctx.beginPath(); ctx.arc(cx, cy, ringR * 0.68, 0, Math.PI * 2); ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(time * 0.22);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const lx = Math.cos(a) * ringR, ly = Math.sin(a) * ringR;
    const podR = (42 + beatPulse * 4) * U;
    const lg = ctx.createRadialGradient(lx, ly, 4 * U, lx, ly, podR * 1.6);
    lg.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
    lg.addColorStop(0.55, 'rgba(218, 224, 236, 0.12)');
    lg.addColorStop(1, 'rgba(14, 16, 22, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(lx, ly, podR * 1.6, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = 'rgba(242, 244, 248, 0.82)';
    ctx.lineWidth = 2.0 * U;
    ctx.beginPath(); ctx.arc(lx, ly, podR, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(lx, ly, podR * 0.46, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();

  // Four clinical ownership targeting corner brackets locking inward + specimen barcode strips!
  const bw = lerp(740, 440, k) * U;
  const bh = lerp(420, 320, k) * U;
  const brk = 46 * U;
  ctx.strokeStyle = '#F2F4F8'; ctx.lineWidth = 3.0 * U;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const px = cx + sx * bw, py = cy + sy * bh;
      ctx.beginPath();
      ctx.moveTo(px, py - sy * brk); ctx.lineTo(px, py); ctx.lineTo(px - sx * brk, py);
      ctx.stroke();
    }
  }

  // Stark specimen barcode strip on top-right of locking frame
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

// ── CH.04 LINE 4 (「ずっと ずっと ずっと」): Sculptural 3D Spinning Infinity (∞) Lemniscate in Mirror Corridor! ──
export function drawInfinityCorridor3D(ctx, W, H, U, { time = 0, travel = 0, echoes = 1, beatPulse = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.45;
  const proj = createCam3D({ W, H, pos: [0, 0, 5.8], target: [0, 0, -4], fov: 1.08, cx, cy });

  // 1. Receding monochrome rectangular mirror frames rushing backward infinitely
  const sp = 1.25;
  const zShift = ((travel % sp) + sp) % sp;
  for (let i = 16; i >= 0; i--) {
    const z = -i * sp + zShift + 1.5;
    const fade = Math.pow(clamp(1 - i / 16), 1.4);
    const hw = 4.6, hh = 2.6;
    const p0 = proj(-hw, -hh, z), p1 = proj(hw, -hh, z), p2 = proj(hw, hh, z), p3 = proj(-hw, hh, z);
    if (!p0 || !p1 || !p2 || !p3) continue;
    ctx.strokeStyle = `rgba(218, 224, 236, ${fade * 0.36})`;
    ctx.lineWidth = lerp(2.2, 0.7, i / 16) * U;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y);
    ctx.closePath(); ctx.stroke();
  }

  // 2. Monumental Sculptural 3D Lemniscate (∞) Ribbon twisting through 3D space!
  const drawLemniscate = (scaleM, zOff, rotYVal, lineCol, lw) => {
    const steps = 120;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const denom = 1 + Math.sin(a) * Math.sin(a);
      const x = (Math.cos(a) / denom) * 2.85 * scaleM;
      const y = (Math.sin(a) * Math.cos(a) / denom) * 2.25 * scaleM;
      const z = Math.sin(a * 2 + time * 1.4) * 0.65 * scaleM;
      const v = rotY(rotX([x, y, z], Math.sin(time * 0.65) * 0.25), rotYVal);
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

  // Concentric depth echoes multiplying on 「ずっと → ずっと ずっと → ずっと ずっと ずっと」!
  const layers = Math.max(1, Math.round(echoes));
  for (let L = layers - 1; L >= 0; L--) {
    const sc = 1 + L * 0.22 + beatPulse * 0.05;
    const al = L === 0 ? 0.94 : clamp(0.55 - L * 0.14, 0.15, 0.55);
    drawLemniscate(sc, -L * 1.15, time * 0.45 + L * 0.12, `rgba(242, 244, 248, ${al})`, L === 0 ? 4.2 : 1.8);
    if (L === 0) {
      drawLemniscate(sc * 0.92, -0.05, time * 0.45, 'rgba(184, 192, 207, 0.56)', 1.5);
      drawLemniscate(sc * 1.07,  0.05, time * 0.45, 'rgba(218, 224, 236, 0.48)', 1.4);
    }
  }
  ctx.restore();
}

// ── CH.04 LINE 6 (「腐りきった おままごと」): Warped Melting Playhouse Room & Spreading Charcoal Ink-Blot Rot! ──
export function drawRottedPlayhouseInk(ctx, W, H, U, { rotProg = 0, time = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const k = ease.inOutCubic(clamp(rotProg));
  const cx = W * 0.5, cy = H * 0.46;

  // 1. Sagging, warped monochrome wireframe playhouse silhouette drooping downward into decay!
  const warp = (x, y) => {
    const droop = k * (45 + 65 * Math.sin(x * 0.008 + time * 1.6)) * U;
    const skew = k * Math.cos(y * 0.012 - time) * 32 * U;
    return [x + skew, y + droop];
  };

  // Warped pitched dollhouse frame
  const house = [
    [cx - 460 * U, cy + 160 * U], [cx + 460 * U, cy + 160 * U],
    [cx + 460 * U, cy - 110 * U], [cx, cy - 340 * U], [cx - 460 * U, cy - 110 * U],
  ];
  ctx.strokeStyle = `rgba(218, 224, 236, ${0.58 * (1 - k * 0.45)})`;
  ctx.lineWidth = 2.0 * U;
  ctx.beginPath();
  for (let i = 0; i <= house.length; i++) {
    const [hx, hy] = house[i % house.length];
    const [wx, wy] = warp(hx, hy);
    i ? ctx.lineTo(wx, wy) : ctx.moveTo(wx, wy);
  }
  ctx.stroke();

  // Dripping obsidian & bone geometric stalactites melting down from the roof & table!
  for (let i = 0; i < 24; i++) {
    const u = i / 23;
    const x = lerp(cx - 440 * U, cx + 440 * U, u);
    const roofY = cy - 110 * U - (1 - Math.abs(u - 0.5) * 2) * 225 * U;
    const dripLen = k * (90 + hash(i, 613) * 360) * U;
    if (dripLen < 4) continue;
    const isDarkBlood = i % 6 === 2;
    ctx.strokeStyle = isDarkBlood ? `rgba(156, 18, 34, ${0.72 * k})` : `rgba(218, 224, 236, ${0.42 * k})`;
    ctx.lineWidth = (isDarkBlood ? 2.4 : 1.5) * U;
    ctx.beginPath(); ctx.moveTo(x, roofY); ctx.lineTo(x, roofY + dripLen); ctx.stroke();
    ctx.fillStyle = isDarkBlood ? '#9C1222' : '#0A0B10';
    ctx.beginPath(); ctx.arc(x, roofY + dripLen, (4 + hash(i, 619) * 5) * U, 0, Math.PI * 2); ctx.fill();
  }

  // Spreading irregular charcoal cellular decay polygons consuming the playhouse table!
  for (let c = 0; c < 18; c++) {
    const loc = ease.outExpo(clamp(k * 1.45 - hash(c, 641) * 0.55));
    if (loc <= 0.01) continue;
    const px = cx + (hash(c, 647) - 0.5) * 760 * U;
    const py = cy + (hash(c, 653) - 0.5) * 360 * U;
    const rad = (28 + hash(c, 659) * 86) * U * loc;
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
    ctx.strokeStyle = c % 5 === 0 ? `rgba(152, 18, 34, ${0.65 * loc})` : `rgba(196, 202, 214, ${0.42 * loc})`;
    ctx.lineWidth = 1.4 * U;
    ctx.stroke();
  }
  ctx.restore();
}

// ── CH.05 BRIDGE CYCLE 1 (「信じていた 信じていたのに」): Pitch-Black Mirror Pond with Falling Silver Raindrop Ripples! ──
export function drawRainPondRipples3D(ctx, W, H, U, { time = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const horizonY = H * 0.42;

  // Razor-thin pale silver horizon line separating dark sky from pitch mirror pond
  ctx.strokeStyle = 'rgba(218, 224, 236, 0.34)';
  ctx.lineWidth = 1.2 * U;
  ctx.beginPath(); ctx.moveTo(0, horizonY); ctx.lineTo(W, horizonY); ctx.stroke();

  // 22 Deterministic falling raindrops & expanding perspective elliptical water ripples!
  for (let i = 0; i < 22; i++) {
    const period = 2.6 + hash(i, 809) * 2.2;
    const phase = ((time + hash(i, 821) * period) % period) / period;
    const depth = 0.16 + hash(i, 827) * 0.84; // 0 = near horizon, 1 = close foreground
    const rx = lerp(W * 0.12, W * 0.88, hash(i, 839));
    const ry = lerp(horizonY + 26 * U, H * 0.86, Math.pow(depth, 1.45));

    if (phase < 0.22) {
      // Falling vertical monochrome raindrop streak approaching the water surface
      const u = phase / 0.22;
      const dropY = lerp(-40 * U, ry, u);
      const streak = (28 + depth * 54) * U;
      ctx.strokeStyle = `rgba(232, 236, 244, ${0.48 * depth})`;
      ctx.lineWidth = (1.0 + depth * 0.8) * U;
      ctx.beginPath(); ctx.moveTo(rx, dropY - streak); ctx.lineTo(rx, dropY); ctx.stroke();
    } else {
      // Expanding concentric perspective elliptical ripples on the pitch mirror pond!
      const u = (phase - 0.22) / 0.78;
      for (let ring = 0; ring < 2; ring++) {
        const ru = clamp(u - ring * 0.14, 0, 1);
        if (ru <= 0.005) continue;
        const radX = lerp(8, 180 + depth * 220, ease.outCubic(ru)) * U;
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

// ── CH.05 BRIDGE CYCLE 2 (「（信じていた 信じていたのに）」): Twin Ghostly Lit Doorways Receding Into Endless Mist! ──
export function drawRecedingGhostDoorways(ctx, W, H, U, { time = 0, drift = 0, alpha = 1 } = {}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const cx = W * 0.5, cy = H * 0.45;

  // 9 Receding perspective monochrome doorways drifting silently backward into darkness
  for (let i = 8; i >= 0; i--) {
    const u = clamp((i / 8) + drift * 0.08, 0.02, 1.2);
    const sc = Math.pow(0.76, i) * (1 - drift * 0.18);
    const dw = 420 * sc * U;
    const dh = 640 * sc * U;
    const a = Math.pow(1 - i / 9, 1.2) * 0.78;

    // Slight hollow offset between echo doorways
    const ox = Math.sin(time * 0.5 + i * 0.55) * 18 * sc * U;
    ctx.save();
    ctx.translate(cx + ox, cy);
    // Faint vertical doorway mist glow on the deepest frame
    if (i === 7 || i === 8) {
      const dg = ctx.createRadialGradient(0, 0, 4, 0, 0, dh * 0.8);
      dg.addColorStop(0, `rgba(242, 244, 248, ${0.28 * alpha})`);
      dg.addColorStop(1, 'rgba(14, 16, 22, 0)');
      ctx.fillStyle = dg;
      ctx.fillRect(-dw * 0.5, -dh * 0.5, dw, dh);
    }
    ctx.strokeStyle = `rgba(232, 236, 244, ${a})`;
    ctx.lineWidth = (2.4 * sc + 0.6) * U;
    ctx.strokeRect(-dw * 0.5, -dh * 0.5, dw, dh);

    // Subtle open door slab hinged inside the nearest doorway
    if (i === 0) {
      ctx.fillStyle = 'rgba(242, 244, 248, 0.06)';
      ctx.beginPath();
      ctx.moveTo(-dw * 0.5, -dh * 0.5);
      ctx.lineTo(-dw * 0.18, -dh * 0.42);
      ctx.lineTo(-dw * 0.18,  dh * 0.42);
      ctx.lineTo(-dw * 0.5,   dh * 0.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

