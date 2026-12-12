// shared/kinetic3d.js — MARETU Dark High-Contrast × Multi-Scene 3D Kinetic Code Engine
// Pure deterministic Canvas 2D + 3D perspective projection, blazingly fast at 1920x1080 @ 60fps.
// Zero Math.random(), zero frame-to-frame state, zero word-cloud clutter; preserves refined pure Japanese Mincho subtitles.

import { clamp, lerp, ease, hash, noise1, seg, snap } from '../motion.js';

export const PAL = {
  bg: '#0E1016',
  bgMid: '#151822',
  bone: '#F2F4F8',
  silver: '#B8C0CF',
  dim: '#4E5668',
  crimson: '#D9162B',
  crimsonBright: '#FF2E43',
  crimsonDeep: '#7A0B18',
  chalk: '#EAECEF',
  ink: '#0F1118',
};

// ── 3D Vector Math & True 6-DOF Perspective Camera ──
export function rotX(v, a) { const c = Math.cos(a), s = Math.sin(a); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; }
export function rotY(v, a) { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }
export function rotZ(v, a) { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; }

export function createCam3D({ W, H, pos = [0, 0, 5], target = [0, 0, 0], roll = 0, fov = 1.15, cx = W * 0.5, cy = H * 0.5 }) {
  const fx = target[0] - pos[0], fy = target[1] - pos[1], fz = target[2] - pos[2];
  const fl = Math.hypot(fx, fy, fz) || 1;
  const fwd = [fx / fl, fy / fl, fz / fl];
  // Up vector rotated by roll
  let up0 = [Math.sin(roll), Math.cos(roll), 0];
  let rx = fwd[1] * up0[2] - fwd[2] * up0[1];
  let ry = fwd[2] * up0[0] - fwd[0] * up0[2];
  let rz = fwd[0] * up0[1] - fwd[1] * up0[0];
  const rl = Math.hypot(rx, ry, rz) || 1;
  const right = [rx / rl, ry / rl, rz / rl];
  const up = [
    right[1] * fwd[2] - right[2] * fwd[1],
    right[2] * fwd[0] - right[0] * fwd[2],
    right[0] * fwd[1] - right[1] * fwd[0],
  ];
  const focal = (Math.min(W, H) * 0.5) / Math.tan(fov * 0.5);

  return function proj(x, y, z) {
    const dx = x - pos[0], dy = y - pos[1], dz = z - pos[2];
    const vz = dx * fwd[0] + dy * fwd[1] + dz * fwd[2];
    if (vz <= 0.08) return null;
    const vx = dx * right[0] + dy * right[1] + dz * right[2];
    const vy = dx * up[0] + dy * up[1] + dz * up[2];
    const s = focal / vz;
    return { x: cx + vx * s, y: cy - vy * s, z: vz, s };
  };
}

// ── Prebuilt Exact 3D Geodesic Icosahedron (20 faces + subdivided 80-face option!) ──
export function buildIcosahedron(subdivide = 1) {
  const t = (1 + Math.sqrt(5)) / 2;
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const verts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map(norm);
  let tris = [
    [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
    [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
    [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
    [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1],
  ].map(([a, b, c]) => [verts[a], verts[b], verts[c]]);

  for (let s = 0; s < subdivide; s++) {
    const next = [];
    for (const [a, b, c] of tris) {
      const ab = norm([(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5]);
      const bc = norm([(b[0] + c[0]) * 0.5, (b[1] + c[1]) * 0.5, (b[2] + c[2]) * 0.5]);
      const ca = norm([(c[0] + a[0]) * 0.5, (c[1] + a[1]) * 0.5, (c[2] + a[2]) * 0.5]);
      next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    tris = next;
  }
  return tris.map((tri, idx) => {
    const c = [
      (tri[0][0] + tri[1][0] + tri[2][0]) / 3,
      (tri[0][1] + tri[1][1] + tri[2][1]) / 3,
      (tri[0][2] + tri[1][2] + tri[2][2]) / 3,
    ];
    const cl = Math.hypot(c[0], c[1], c[2]) || 1;
    const n = [c[0] / cl, c[1] / cl, c[2] / cl];
    // Local offsets relative to centroid so each shard spins cleanly around its own center!
    const local = tri.map(v => [v[0] - c[0], v[1] - c[1], v[2] - c[2]]);
    return {
      idx, center: c, normal: n, local,
      seed: hash(idx, 184),
      speed: 0.65 + hash(idx, 77) * 1.15,
      isCrimson: hash(idx, 313) > 0.78,
    };
  });
}

// ── Background Obsidian Void + Subtle Architectural Vignette & Crimson Dread Glow ──
export function fillObsidianBg(ctx, W, H, { crimsonCenter = 0.22, cx = W * 0.5, cy = H * 0.5, radius = Math.min(W, H) * 0.7 } = {}) {
  // Always clear with 100% opaque base first so prior frame pixels can NEVER bleed through!
  ctx.fillStyle = PAL.bg;
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
  g.addColorStop(0, `rgba(128, 14, 28, ${clamp(crimsonCenter, 0.02, 0.62)})`);
  g.addColorStop(0.45, 'rgba(18, 20, 30, 0.55)');
  g.addColorStop(1, 'rgba(7, 8, 13, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// ── WORLD 1: High-Speed 3D Infinite Perspective Tunnel / Collapsing Corridor ──
export function drawTunnel3D(ctx, W, H, U, proj, {
  travel = 0,          // forward z travel distance (infinite loop!)
  sides = 8,           // 4 = square brutalist shaft, 6 = hex, 8 = octagonal
  radius = 2.4,
  pinch = 0,           // 0..1 collapses tunnel mouth inward!
  twistRate = 0.14,
  crimsonRatio = 0.25, // fraction of rings lit in arterial crimson
  beatPulse = 0,
  alpha = 1,
}) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const count = 26;
  const spacing = 1.15;
  const zOffset = ((travel % spacing) + spacing) % spacing;

  const ringPts = [];
  for (let i = count - 1; i >= 0; i--) {
    const z = -(i * spacing + (spacing - zOffset)) + 2.2;
    const depthNorm = clamp(i / count);
    const r = radius * lerp(1.0, 0.22, pinch * (1 - depthNorm * 0.45)) * (1 + beatPulse * 0.04 * (1 - depthNorm));
    const twist = i * twistRate + travel * 0.12;
    const pts = [];
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2 + twist + Math.PI / sides;
      const p = proj(Math.cos(a) * r, Math.sin(a) * r, z);
      if (p) pts.push(p);
    }
    ringPts.push({ pts, depthNorm, idx: Math.floor(travel / spacing) + i });
  }

  // Longitudinal perspective rail lines connecting receding depth rings
  ctx.lineWidth = 1.1 * U;
  for (let k = 0; k < sides; k++) {
    ctx.strokeStyle = k % 2 === 0 ? 'rgba(242, 244, 248, 0.16)' : 'rgba(217, 22, 43, 0.22)';
    ctx.beginPath();
    let started = false;
    for (const ring of ringPts) {
      if (ring.pts.length === sides) {
        const pt = ring.pts[k];
        if (!started) { ctx.moveTo(pt.x, pt.y); started = true; }
        else ctx.lineTo(pt.x, pt.y);
      }
    }
    ctx.stroke();
  }

  // Draw receding geometric frames back → front
  for (const ring of ringPts) {
    if (ring.pts.length < 3) continue;
    const fade = Math.pow(1 - ring.depthNorm, 1.35);
    const isCrim = hash(ring.idx, 91) < crimsonRatio;
    ctx.strokeStyle = isCrim
      ? `rgba(217, 22, 43, ${fade * (0.72 + beatPulse * 0.28)})`
      : `rgba(242, 244, 248, ${fade * (0.58 + beatPulse * 0.25)})`;
    ctx.lineWidth = lerp(2.8, 0.65, ring.depthNorm) * U;
    ctx.beginPath();
    ring.pts.forEach((p, idx) => (idx ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

// ── WORLD 2: Exploding 3D Geodesic Core + Dual Counter-Rotating Gyroscopic Rings ──
export function drawShatterCore3D(ctx, W, H, U, proj, faces, {
  radius = 1.45,
  explode = 0,       // 0 = intact sphere, 1+ = shattered shards blasting outward!
  spinTime = 0,
  rotA = 0,
  rotB = 0,
  beatPulse = 0,
  ringCount = 3,
  coreScale = 1,
}) {
  ctx.save();

  // 1. Inner pulsing crimson octahedron heart core visible inside the shattered shell!
  const heartR = (0.58 + beatPulse * 0.14) * coreScale;
  const hVerts = [
    [0, heartR * 1.25, 0], [0, -heartR * 1.25, 0],
    [heartR, 0, 0], [-heartR, 0, 0], [0, 0, heartR], [0, 0, -heartR],
  ].map(v => rotY(rotX(v, rotB * 1.4), -rotA * 1.6));
  const hEdges = [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]];
  const hProj = hVerts.map(v => proj(v[0], v[1], v[2]));
  ctx.strokeStyle = PALETTE_CRIMSON_GLOW(0.92);
  ctx.lineWidth = 2.4 * U;
  ctx.beginPath();
  for (const [a, b] of hEdges) {
    if (hProj[a] && hProj[b]) { ctx.moveTo(hProj[a].x, hProj[a].y); ctx.lineTo(hProj[b].x, hProj[b].y); }
  }
  ctx.stroke();

  // 2. Counter-rotating 3D precision gyroscopic rings with engraved degree ticks
  for (let r = 0; r < ringCount; r++) {
    const rad = (radius * (1.28 + r * 0.34)) + beatPulse * 0.08;
    const segs = 72;
    const tiltX = (r === 0 ? 0.55 : r === 1 ? -0.92 : 0.25) + rotB * (r % 2 === 0 ? 1 : -1.3);
    const tiltY = (r === 0 ? 0.2 : r === 1 ? 0.8 : -0.6) + rotA * (r % 2 === 0 ? -1.1 : 0.85);
    ctx.strokeStyle = r === 1 ? `rgba(217, 22, 43, ${0.78 + beatPulse * 0.22})` : 'rgba(242, 244, 248, 0.58)';
    ctx.lineWidth = (r === 1 ? 2.4 : 1.5) * U;
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      let v = [Math.cos(a) * rad, Math.sin(a) * rad, 0];
      v = rotY(rotX(v, tiltX), tiltY);
      const p = proj(v[0], v[1], v[2]);
      if (p) { if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y); }
    }
    ctx.stroke();

    // Precision tick marks on outer ring
    if (r === 0) {
      ctx.strokeStyle = 'rgba(242, 244, 248, 0.42)';
      ctx.lineWidth = 1.2 * U;
      ctx.beginPath();
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const rIn = rad * (i % 3 === 0 ? 0.91 : 0.95);
        let v0 = rotY(rotX([Math.cos(a) * rIn, Math.sin(a) * rIn, 0], tiltX), tiltY);
        let v1 = rotY(rotX([Math.cos(a) * rad, Math.sin(a) * rad, 0], tiltX), tiltY);
        const p0 = proj(v0[0], v0[1], v0[2]), p1 = proj(v1[0], v1[1], v1[2]);
        if (p0 && p1) { ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); }
      }
      ctx.stroke();
    }
  }

  // 3. Depth-sorted exploding 3D triangular geodesic shards!
  const drawList = [];
  for (const f of faces) {
    const dist = radius + explode * (1.2 + f.speed * 1.45);
    let c = [f.normal[0] * dist, f.normal[1] * dist, f.normal[2] * dist];
    c = rotY(rotX(c, rotB), rotA);
    const sSpin = explode * spinTime * (1.8 + f.seed * 3.0) * (f.idx % 2 === 0 ? 1 : -1);
    const pts = [];
    let zSum = 0;
    for (const lv of f.local) {
      let v = [lv[0] * radius * 0.96, lv[1] * radius * 0.96, lv[2] * radius * 0.96];
      v = rotZ(rotX(v, sSpin), sSpin * 0.7);
      v = rotY(rotX(v, rotB), rotA);
      const p = proj(c[0] + v[0], c[1] + v[1], c[2] + v[2]);
      if (!p) { pts.length = 0; break; }
      pts.push(p);
      zSum += p.z;
    }
    if (pts.length === 3) {
      // Lighting proxy from rotated normal
      const rn = rotY(rotX(f.normal, rotB), rotA);
      const lit = clamp(rn[0] * -0.45 + rn[1] * 0.65 + rn[2] * 0.62, -1, 1);
      drawList.push({ pts, z: zSum / 3, lit, f });
    }
  }
  drawList.sort((a, b) => b.z - a.z);

  for (const item of drawList) {
    const { pts, lit, f } = item;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.lineTo(pts[2].x, pts[2].y);
    ctx.closePath();

    // High-contrast MARETU obsidian-bone-crimson facet fill!
    if (f.isCrimson) {
      const r = Math.round(lerp(95, 225, clamp(lit * 0.5 + 0.5)));
      ctx.fillStyle = `rgba(${r}, 14, 28, 0.78)`;
      ctx.strokeStyle = PAL.crimsonBright;
    } else {
      const v = Math.round(lerp(12, 46, clamp(lit * 0.5 + 0.5)));
      ctx.fillStyle = `rgba(${v}, ${v + 2}, ${v + 6}, 0.82)`;
      ctx.strokeStyle = `rgba(242, 244, 248, ${lerp(0.32, 0.95, clamp(lit * 0.5 + 0.5))})`;
    }
    ctx.fill();
    ctx.lineWidth = (f.isCrimson ? 1.8 : 1.25) * U;
    ctx.stroke();
  }
  ctx.restore();
}

function PALETTE_CRIMSON_GLOW(a) { return `rgba(255, 46, 67, ${a})`; }

// ── WORLD 3: 3D Mechanical Judgment Matrix, Receding Grids & Diagonal Blade Slash Scars ──
export function drawJudgmentMatrix3D(ctx, W, H, U, proj, {
  travel = 0,
  gearRot = 0,
  beatPulse = 0,
  slashHits = [],  // array of { t, angle, yOff, seed }
  t = 0,
}) {
  ctx.save();

  // 1. Receding 3D upper & lower perspective architectural grids rushing toward camera!
  const drawGridPlane = (yLevel, isCrimson) => {
    const zLines = 18;
    const xLines = 16;
    const spZ = 0.9;
    const zShift = ((travel % spZ) + spZ) % spZ;
    ctx.lineWidth = 1.1 * U;
    for (let iz = 0; iz < zLines; iz++) {
      const z = -iz * spZ + zShift + 1.5;
      const p0 = proj(-9, yLevel, z), p1 = proj(9, yLevel, z);
      if (p0 && p1) {
        const a = clamp(1 - iz / zLines) * 0.36;
        ctx.strokeStyle = isCrimson ? `rgba(217, 22, 43, ${a})` : `rgba(242, 244, 248, ${a})`;
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }
    }
    for (let ix = -xLines / 2; ix <= xLines / 2; ix++) {
      const x = ix * 1.1;
      const p0 = proj(x, yLevel, 1.5), p1 = proj(x, yLevel, -14.5);
      if (p0 && p1) {
        ctx.strokeStyle = ix % 4 === 0 ? 'rgba(217, 22, 43, 0.28)' : 'rgba(242, 244, 248, 0.16)';
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }
    }
  };
  drawGridPlane(-2.2, false);
  drawGridPlane(2.2, true);

  // 2. Monumental counter-rotating mechanical cross-reticles & serrated saw-gears in 3D plane z = -2.2
  const drawGear3D = (z, rad, teeth, rot, color, lw) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw * U;
    ctx.beginPath();
    let started = false;
    const n = teeth * 2;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2 + rot;
      const r = i % 2 === 0 ? rad : rad * 0.88;
      const p = proj(Math.cos(a) * r, Math.sin(a) * r, z);
      if (p) { if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y); }
    }
    ctx.stroke();
  };
  drawGear3D(-2.4, 2.35 + beatPulse * 0.12, 24, gearRot, 'rgba(242, 244, 248, 0.72)', 2.0);
  drawGear3D(-1.9, 1.62 - beatPulse * 0.08, 16, -gearRot * 1.6, 'rgba(217, 22, 43, 0.86)', 2.4);
  drawGear3D(-3.2, 3.35, 36, gearRot * 0.45, 'rgba(184, 192, 207, 0.28)', 1.2);

  // Giant rotating judgment crosshairs piercing through z = -1.6
  for (let k = 0; k < 2; k++) {
    const a = gearRot * (k === 0 ? 0.5 : -0.5) + k * Math.PI * 0.25;
    const len = 3.8;
    const p0 = proj(-Math.cos(a) * len, -Math.sin(a) * len, -1.7);
    const p1 = proj(Math.cos(a) * len, Math.sin(a) * len, -1.7);
    const q0 = proj(Math.sin(a) * len, -Math.cos(a) * len, -1.7);
    const q1 = proj(-Math.sin(a) * len, Math.cos(a) * len, -1.7);
    ctx.strokeStyle = k === 0 ? 'rgba(242, 244, 248, 0.52)' : 'rgba(217, 22, 43, 0.65)';
    ctx.lineWidth = (k === 0 ? 1.6 : 2.2) * U;
    ctx.beginPath();
    if (p0 && p1) { ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); }
    if (q0 && q1) { ctx.moveTo(q0.x, q0.y); ctx.lineTo(q1.x, q1.y); }
    ctx.stroke();
  }

  // 3. Razor-Sharp Diagonal Kinetic Katana / Blade Slash Scars fired directly on 184 BPM drum hits!
  for (const h of slashHits) {
    const dt = t - h.t;
    if (dt < 0 || dt > 0.62) continue;
    const k = dt / 0.62;
    const fade = Math.pow(1 - k, 1.8);
    const slashLen = W * 1.45 * ease.outExpo(clamp(dt / 0.08));
    const cx = W * (0.5 + (h.xOff || 0));
    const cy = H * (0.5 + (h.yOff || 0));
    const dx = Math.cos(h.angle) * slashLen * 0.5;
    const dy = Math.sin(h.angle) * slashLen * 0.5;

    // Crimson violent energy afterglow
    ctx.strokeStyle = `rgba(217, 22, 43, ${fade * 0.85})`;
    ctx.lineWidth = (24 * Math.pow(1 - k, 2.2) + 2) * U;
    ctx.beginPath(); ctx.moveTo(cx - dx, cy - dy); ctx.lineTo(cx + dx, cy + dy); ctx.stroke();

    // Blinding bone-white razor slash core
    ctx.strokeStyle = `rgba(248, 250, 255, ${fade})`;
    ctx.lineWidth = (6 * Math.pow(1 - k, 2.5) + 1) * U;
    ctx.beginPath(); ctx.moveTo(cx - dx, cy - dy); ctx.lineTo(cx + dx, cy + dy); ctx.stroke();
  }
  ctx.restore();
}

// ── WORLD 4: 2,000+ Deterministic 3D Particle Storm (Implode / Explode / Gravity Vortex / Embers) ──
export function drawParticleField3D(ctx, W, H, U, proj, {
  count = 1600,
  mode = 'vortex',   // 'implode' | 'explode' | 'vortex' | 'embers'
  progress = 0,      // local time or 0..1 progress
  speed = 1.0,
  beatPulse = 0,
  crimsonFrac = 0.28,
  alpha = 1,
  seed = 184,
  inverted = false,
}) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha);

  for (let i = 0; i < count; i++) {
    const u1 = hash(i, seed);
    const u2 = hash(i, seed + 17);
    const u3 = hash(i, seed + 53);
    const isCrim = hash(i, seed + 99) < crimsonFrac;

    let x0, y0, z0, x1, y1, z1, size = 1.5;

    if (mode === 'implode') {
      // Suck violently inward along 3D radial streaks into origin!
      const theta = u1 * Math.PI * 2;
      const phi = Math.acos(2 * u2 - 1);
      const rStart = 4.5 + u3 * 5.0;
      const p = clamp(progress * (0.75 + u3 * 0.55), 0, 1);
      const rNow = lerp(rStart, 0.08, ease.inExpo(p));
      const rPrev = lerp(rStart, 0.08, ease.inExpo(Math.max(0, p - 0.06)));
      const sx = Math.sin(phi) * Math.cos(theta), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(theta);
      x0 = sx * rPrev; y0 = sy * rPrev; z0 = sz * rPrev;
      x1 = sx * rNow;  y1 = sy * rNow;  z1 = sz * rNow;
      size = 1.2 + u1 * 1.8;
    } else if (mode === 'explode') {
      // Detonate explosively outward from origin with kinetic velocity streaks!
      const theta = u1 * Math.PI * 2;
      const phi = Math.acos(2 * u2 - 1);
      const vSpd = (2.6 + u3 * 5.8) * speed;
      const tNow = Math.max(0, progress);
      const tPrev = Math.max(0, progress - 0.045);
      const rNow = ease.outExpo(clamp(tNow * 0.45)) * vSpd + tNow * 0.35;
      const rPrev = ease.outExpo(clamp(tPrev * 0.45)) * vSpd + tPrev * 0.35;
      const sx = Math.sin(phi) * Math.cos(theta), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(theta);
      x0 = sx * rPrev; y0 = sy * rPrev; z0 = sz * rPrev;
      x1 = sx * rNow;  y1 = sy * rNow;  z1 = sz * rNow;
      size = 1.3 + u2 * 2.2;
    } else if (mode === 'vortex') {
      // Colossal 3D inverted black-hole accretion vortex swirling inward!
      const cycle = ((u3 - progress * (0.18 + u1 * 0.14) * speed) % 1 + 1) % 1;
      const rNow = 0.42 + Math.pow(cycle, 1.35) * 6.4;
      const rPrev = 0.42 + Math.pow(clamp(cycle + 0.025, 0, 1), 1.35) * 6.4;
      const angNow = u1 * Math.PI * 2 + (1 - cycle) * 7.8 + progress * (1.25 + (1 - cycle) * 1.4);
      const angPrev = angNow - (0.14 + (1 - cycle) * 0.22);
      const thick = (u2 - 0.5) * (0.25 + cycle * 1.45);
      const funnel = -Math.exp(-rNow * 0.9) * 1.35;
      const funnelP = -Math.exp(-rPrev * 0.9) * 1.35;
      x0 = Math.cos(angPrev) * rPrev; y0 = thick + funnelP; z0 = Math.sin(angPrev) * rPrev;
      x1 = Math.cos(angNow) * rNow;   y1 = thick + funnel;  z1 = Math.sin(angNow) * rNow;
      size = 1.0 + (1 - cycle) * 2.0;
    } else {
      // 'embers': calm haunting floating ash & crimson embers drifting upward after storm
      const px = (u1 - 0.5) * 9.5;
      const py = (((u2 * 6.0 + progress * (0.28 + u3 * 0.32)) % 6.0) - 3.0);
      const pz = (u3 - 0.5) * 7.5;
      const sway = Math.sin(progress * 1.5 + i) * 0.14;
      x0 = px + sway; y0 = py - 0.05; z0 = pz;
      x1 = px + sway; y1 = py;        z1 = pz;
      size = 1.4 + u1 * 2.2;
    }

    const p0 = proj(x0, y0, z0);
    const p1 = proj(x1, y1, z1);
    if (!p0 || !p1) continue;
    if (p1.x < -80 || p1.x > W + 80 || p1.y < -80 || p1.y > H + 80) continue;

    const depthFade = clamp(1.3 - p1.z * 0.085, 0.12, 1);
    const strokeA = depthFade * (0.58 + beatPulse * 0.35);
    ctx.strokeStyle = isCrim
      ? `rgba(${inverted ? '196, 18, 36' : '235, 32, 52'}, ${strokeA})`
      : (inverted ? `rgba(22, 24, 34, ${strokeA * 0.85})` : `rgba(242, 244, 248, ${strokeA})`);
    ctx.lineWidth = clamp(size * p1.s * 0.0022, 0.8, 4.2) * U;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }

  // In vortex mode, also draw 6 monumental 3D twisted helix energy ribbons spiraling into the event horizon!
  if (mode === 'vortex') {
    for (let r = 0; r < 6; r++) {
      const baseA = (r / 6) * Math.PI * 2;
      const isCrim = r % 2 === 1;
      ctx.strokeStyle = isCrim ? `rgba(217, 22, 43, ${0.72 + beatPulse * 0.25})` : 'rgba(242, 244, 248, 0.55)';
      ctx.lineWidth = (isCrim ? 2.4 : 1.5) * U;
      ctx.beginPath();
      let started = false;
      for (let s = 0; s <= 48; s++) {
        const u = s / 48;
        const rad = lerp(0.45, 5.8, u * u);
        const a = baseA + (1 - u) * 5.2 + progress * 1.45;
        const y = Math.sin(u * 8 + progress * 2.5 + r) * 0.35 * u - Math.exp(-rad * 0.9) * 1.25;
        const p = proj(Math.cos(a) * rad, y, Math.sin(a) * rad);
        if (p) { if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y); }
      }
      ctx.stroke();
    }
    // Event horizon abyssal dark ring at center of vortex
    const c = proj(0, -0.8, 0);
    if (c) {
      const rPix = (42 + beatPulse * 14) * U;
      ctx.fillStyle = '#040508';
      ctx.beginPath(); ctx.arc(c.x, c.y, rPix, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = PAL.crimsonBright;
      ctx.lineWidth = 2.6 * U;
      ctx.beginPath(); ctx.arc(c.x, c.y, rPix + 4 * U, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.restore();
}

// ── WORLD 5: High-Speed Recursive Portal Corridor + 4-Quadrant Mirrored Kaleidoscope Split ──
export function drawRecursiveCorridor(ctx, W, H, U, {
  travel = 0,
  twist = 0,
  split4 = 0,       // 0 = full-screen corridor, 1 = 4-quadrant shattered mirror hallway!
  beatPulse = 0,
  clampIn = 0,      // 0..1 narrows frame walls inward
}) {
  const drawPortalInto = (x, y, w, h, flipX, flipY) => {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.translate(x + w * 0.5, y + h * 0.5);
    ctx.scale(flipX, flipY);

    const layers = 20;
    const step = 1 / layers;
    const phase = ((travel % step) + step) % step;
    const maxW = w * 1.25 * (1 - clampIn * 0.25);
    const maxH = h * 1.25 * (1 - clampIn * 0.25);

    for (let i = layers - 1; i >= 0; i--) {
      const u = clamp(i * step + phase, 0.001, 1);
      const depth = Math.pow(u, 2.05);
      const rw = maxW * depth;
      const rh = maxH * depth;
      const rot = twist * (1 - u) + (1 - u) * 0.65;
      const isCrim = (Math.floor(travel / step) + i) % 4 === 0;
      const alpha = clamp(Math.sin(u * Math.PI) * 1.3, 0, 1);

      ctx.save();
      ctx.rotate(rot);
      ctx.strokeStyle = isCrim
        ? `rgba(217, 22, 43, ${alpha * (0.85 + beatPulse * 0.15)})`
        : `rgba(242, 244, 248, ${alpha * 0.72})`;
      ctx.lineWidth = (lerp(0.8, 3.6, depth) + (isCrim ? 1.0 : 0)) * U;
      ctx.strokeRect(-rw * 0.5, -rh * 0.5, rw, rh);

      // Inner diagonal cross fracture ticks inside crimson frames
      if (isCrim && depth > 0.12) {
        ctx.strokeStyle = `rgba(217, 22, 43, ${alpha * 0.36})`;
        ctx.lineWidth = 1.2 * U;
        ctx.beginPath();
        ctx.moveTo(-rw * 0.5, -rh * 0.5); ctx.lineTo(-rw * 0.36, -rh * 0.36);
        ctx.moveTo(rw * 0.5, -rh * 0.5);  ctx.lineTo(rw * 0.36, -rh * 0.36);
        ctx.moveTo(-rw * 0.5, rh * 0.5);  ctx.lineTo(-rw * 0.36, rh * 0.36);
        ctx.moveTo(rw * 0.5, rh * 0.5);   ctx.lineTo(rw * 0.36, rh * 0.36);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  };

  if (split4 < 0.05) {
    drawPortalInto(0, 0, W, H, 1, 1);
  } else {
    const gap = 5 * U * split4;
    const hw = W * 0.5 - gap * 0.5, hh = H * 0.5 - gap * 0.5;
    drawPortalInto(0, 0, hw, hh, 1, 1);
    drawPortalInto(W * 0.5 + gap * 0.5, 0, hw, hh, -1, 1);
    drawPortalInto(0, H * 0.5 + gap * 0.5, hw, hh, 1, -1);
    drawPortalInto(W * 0.5 + gap * 0.5, H * 0.5 + gap * 0.5, hw, hh, -1, -1);

    // Razor crimson cross dividing the 4 shattered mirror panes
    ctx.save();
    ctx.strokeStyle = `rgba(217, 22, 43, ${split4 * 0.92})`;
    ctx.lineWidth = 2.4 * U;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 0); ctx.lineTo(W * 0.5, H);
    ctx.moveTo(0, H * 0.5); ctx.lineTo(W, H * 0.5);
    ctx.stroke();
    ctx.restore();
  }
}

// ── WORLD 6: Full-Width Acoustic Trauma Horizon / Razor Flatline ──
export function drawPulseHorizon(ctx, W, H, U, {
  y = H * 0.5,
  time = 0,
  energy = 0,
  flatline = 0,
  alpha = 1,
  monochrome = false,
  crimsonMix = 1,    // 0 = pure ash/silver monochrome, 1 = full crimson
  inverted = false,
}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const steps = 140;
  const build = (scale, phase) => {
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = u * W;
      const env = Math.exp(-Math.pow((u - 0.5) * 3.1, 2));
      const live = (1 - flatline) * (0.1 + energy * 0.9);
      const amp =
        Math.sin(u * 42 + time * 24 + phase) * 52 * env +
        Math.sin(u * 88 - time * 36) * 26 * env +
        (noise1(u * 22 + time * 16, 11) - 0.5) * 24 * Math.sin(u * Math.PI);
      const py = y + amp * live * scale * U;
      i ? ctx.lineTo(x, py) : ctx.moveTo(x, py);
    }
  };
  const cm = monochrome ? 0 : clamp(crimsonMix, 0, 1);
  if (inverted) {
    ctx.strokeStyle = cm > 0.3 ? 'rgba(186, 16, 34, 0.30)' : 'rgba(20, 22, 30, 0.22)';
    ctx.lineWidth = 8 * U;
    build(1.05, 0); ctx.stroke();
    ctx.strokeStyle = cm > 0.3 ? '#B81022' : '#181B24';
    ctx.lineWidth = 2.2 * U;
    build(1.0, 0); ctx.stroke();
  } else {
    const gr = Math.round(lerp(170, 217, cm)), gg = Math.round(lerp(178, 22, cm)), gb = Math.round(lerp(194, 43, cm));
    ctx.strokeStyle = `rgba(${gr}, ${gg}, ${gb}, ${lerp(0.20, 0.36, cm)})`;
    ctx.lineWidth = 9 * U;
    build(1.05, 0); ctx.stroke();

    const mr = Math.round(lerp(208, 255, cm)), mg = Math.round(lerp(214, 46, cm)), mb = Math.round(lerp(224, 67, cm));
    ctx.strokeStyle = `rgba(${mr}, ${mg}, ${mb}, 0.92)`;
    ctx.lineWidth = 2.2 * U;
    build(1.0, 0); ctx.stroke();

    ctx.strokeStyle = 'rgba(242, 244, 248, 0.85)';
    ctx.lineWidth = 1.05 * U;
    build(0.62, 0.4); ctx.stroke();
  }
  ctx.restore();
}

// ── Whip-Blade Diagonal Cut Transition (Native high-speed MARETU cut!) ──
export function drawBladeWipe(ctx, W, H, U, progress) {
  if (progress <= 0.001 || progress >= 0.999) return;
  ctx.save();
  const p = snap(progress);
  const xLead = lerp(-W * 0.35, W * 1.42, p);
  const skew = 220 * U;
  const band = W * 0.36;

  ctx.fillStyle = '#06070B';
  ctx.beginPath();
  ctx.moveTo(xLead - band, 0); ctx.lineTo(xLead, 0);
  ctx.lineTo(xLead - skew, H); ctx.lineTo(xLead - band - skew, H);
  ctx.closePath(); ctx.fill();

  // Blinding bone-white leading blade + arterial crimson trailing edge
  ctx.strokeStyle = PAL.bone; ctx.lineWidth = 4.5 * U;
  ctx.beginPath(); ctx.moveTo(xLead, 0); ctx.lineTo(xLead - skew, H); ctx.stroke();
  ctx.strokeStyle = PAL.crimsonBright; ctx.lineWidth = 3.0 * U;
  ctx.beginPath(); ctx.moveTo(xLead - band, 0); ctx.lineTo(xLead - band - skew, H); ctx.stroke();
  ctx.restore();
}

// ── Zero-Cyan Stark Bone-White / Obsidian-Ink Negative Impact Flash (Photosensitive-Safe!) ──
let negBuf = null;
export function applyNegativeImpact(ctx, W, H, strength) {
  if (strength <= 0.01) return;
  const src = ctx.canvas;
  if (!negBuf || negBuf.width !== src.width || negBuf.height !== src.height) {
    negBuf = document.createElement('canvas');
    negBuf.width = src.width;
    negBuf.height = src.height;
  }
  const ng = negBuf.getContext('2d');
  ng.save();
  ng.setTransform(1, 0, 0, 1, 0, 0);
  ng.clearRect(0, 0, negBuf.width, negBuf.height);
  ng.filter = 'grayscale(1) invert(0.95) contrast(1.32)';
  ng.drawImage(src, 0, 0);
  ng.filter = 'none';
  ng.restore();

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = clamp(strength);
  ctx.drawImage(negBuf, 0, 0);
  ctx.restore();
}

// ── REFINED PURE JAPANESE MINCHO SUBTITLES (Preserving the exact acclaimed typography elegance!) ──

// 1. Sleek Horizontal Cinema Mincho Track (with radial dark feather pillow & crimson slash underline!)
export function drawMinchoHorizontal(ctx, W, H, U, {
  text = '',
  subText = '',        // optional quiet upper clause (e.g., 「愛していた。」 above 「愛していたのに。」)
  y = H * 0.84,
  reveal = 1,
  subReveal = 1,
  alpha = 1,
  size = 62,
  track = 14,
  slash = 1,
  align = 'center',    // 'center' | 'left'
  xAnchor = W * 0.5,
  monochrome = false,  // true = bone-silver slash rule instead of crimson (non-climax chapters!)
  inverted = false,    // true = obsidian ink typography on chalk-white inverted interior!
  accentColor = null,
}) {
  if ((!text && !subText) || alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);

  const measureTracked = (str, font, tr) => {
    ctx.font = font;
    const ch = [...str];
    const ws = ch.map(c => ctx.measureText(c).width);
    const total = ws.reduce((a, b) => a + b, 0) + tr * Math.max(0, ch.length - 1);
    return { ch, ws, total };
  };

  const mainFont = `700 ${size * U}px "NotoSerifLocal", "FanWunMingB", serif`;
  const subFont = `300 ${size * 0.68 * U}px "NotoSerifLocal", "FanWunMingL", serif`;
  const m = measureTracked(text, mainFont, track * U);
  const s = subText ? measureTracked(subText, subFont, track * 0.85 * U) : null;
  const maxW = Math.max(m.total, s ? s.total : 0);

  const cx = align === 'center' ? xAnchor : xAnchor + maxW * 0.5;
  const pillowY = s ? y - size * 0.42 * U : y;
  const rx = maxW * 0.66 + 150 * U;
  const ry = (s ? size * 1.75 : size * 1.15) * U;

  // Soft feather pillow behind text (dark obsidian on dark stage, chalk fog on inverted white stage!)
  ctx.save();
  ctx.translate(cx, pillowY);
  ctx.scale(rx, ry);
  const pg = ctx.createRadialGradient(0, 0, 0.14, 0, 0, 1);
  if (inverted) {
    pg.addColorStop(0, 'rgba(234, 236, 239, 0.90)');
    pg.addColorStop(0.65, 'rgba(234, 236, 239, 0.58)');
    pg.addColorStop(1, 'rgba(234, 236, 239, 0)');
  } else {
    pg.addColorStop(0, 'rgba(11, 13, 18, 0.86)');
    pg.addColorStop(0.65, 'rgba(11, 13, 18, 0.54)');
    pg.addColorStop(1, 'rgba(11, 13, 18, 0)');
  }
  ctx.fillStyle = pg;
  ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  const drawRow = (info, rowY, font, tr, color, rev) => {
    if (!info || !info.ch.length || rev <= 0.005) return;
    ctx.font = font; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    let cur = align === 'center' ? xAnchor - info.total * 0.5 : xAnchor;
    for (let i = 0; i < info.ch.length; i++) {
      const local = clamp((rev * info.ch.length - i) * 1.7);
      if (local > 0.01) {
        const k = ease.outCubic(local);
        ctx.save();
        ctx.globalAlpha *= k;
        ctx.fillStyle = color;
        ctx.fillText(info.ch[i], cur, rowY + (1 - k) * 16 * U);
        ctx.restore();
      }
      cur += info.ws[i] + tr;
    }
  };

  const mainCol = inverted ? PAL.ink : PAL.bone;
  const subCol = inverted ? 'rgba(24, 27, 36, 0.78)' : 'rgba(218, 224, 236, 0.84)';
  if (s) drawRow(s, y - size * 1.05 * U, subFont, track * 0.85 * U, subCol, subReveal);
  drawRow(m, y, mainFont, track * U, mainCol, reveal);

  // Razor incision rule (monochrome silver/ash in calm chapters, arterial crimson in climax!)
  if (slash > 0.01 && maxW > 10) {
    const ruleCol = accentColor || (inverted ? (monochrome ? '#181B24' : '#C41226') : (monochrome ? 'rgba(202, 208, 220, 0.76)' : PAL.crimsonBright));
    const sw = (maxW + 64 * U) * ease.outExpo(clamp(slash));
    const sx0 = align === 'center' ? xAnchor - sw * 0.5 : xAnchor;
    const sy = y + size * 0.58 * U;
    ctx.strokeStyle = ruleCol;
    ctx.lineWidth = (monochrome ? 1.8 : 2.4) * U;
    ctx.beginPath(); ctx.moveTo(sx0, sy); ctx.lineTo(sx0 + sw, sy); ctx.stroke();
    ctx.fillStyle = ruleCol;
    ctx.fillRect(sx0, sy - 3.5 * U, 7 * U, 7 * U);
  }
  ctx.restore();
}

// 2. Sleek Vertical Japanese Book-Editorial Sidebar Plate (floating crisply over dark/inverted cosmos!)
export function drawMinchoVerticalPlate(ctx, U, {
  x = 84 * U,
  y = 128 * U,
  w = 276 * U,
  h = 810 * U,
  colRight = '',
  colLeft = '',
  rightReveal = 1,
  leftReveal = 1,
  ruleProgress = 1,
  sealChar = '',
  sealScale = 1,
  alpha = 1,
  folio = '',
  monochrome = false,
  inverted = false,
}) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);

  // Translucent architectural glass sidebar plate
  ctx.fillStyle = inverted ? 'rgba(234, 236, 239, 0.86)' : 'rgba(11, 13, 18, 0.82)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = inverted ? 'rgba(18, 20, 28, 0.38)' : 'rgba(242, 244, 248, 0.24)'; ctx.lineWidth = 1.2 * U;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = monochrome
    ? (inverted ? 'rgba(18, 20, 28, 0.22)' : 'rgba(184, 192, 207, 0.34)')
    : 'rgba(217, 22, 43, 0.45)';
  ctx.strokeRect(x + 9 * U, y + 9 * U, w - 18 * U, h - 18 * U);

  const drawCol = (str, cx, startY, step, font, color, rev) => {
    if (!str || rev <= 0.005) return;
    ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const chars = [...str];
    let cy = startY;
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const local = clamp((rev * chars.length - i) * 1.6);
      if (local > 0.01) {
        const k = ease.outCubic(local);
        ctx.save();
        ctx.globalAlpha *= k;
        ctx.fillStyle = color;
        const px = (ch === '。' || ch === '、') ? cx + step * 0.34 : cx;
        const py = (ch === '。' || ch === '、') ? cy - step * 0.28 : cy;
        ctx.fillText(ch, px, py + (1 - k) * 14 * U);
        ctx.restore();
      }
      cy += (ch === '。' || ch === '、') ? step * 0.64 : step;
    }
  };

  const stepR = Math.min(68, 550 / Math.max(6, [...colRight].length)) * U;
  const stepL = Math.min(72, 565 / Math.max(6, [...colLeft].length)) * U;
  const sizeR = Math.min(48, (stepR / U) * 0.78) * U;
  const sizeL = Math.min(56, (stepL / U) * 0.82) * U;

  drawCol(colRight, x + w * 0.68, y + 124 * U, stepR, `300 ${sizeR}px "NotoSerifLocal", serif`, inverted ? 'rgba(28, 32, 42, 0.80)' : 'rgba(218, 224, 236, 0.82)', rightReveal);

  if (ruleProgress > 0.01 && colLeft) {
    const rTop = y + 106 * U;
    const rBot = lerp(rTop, y + h - 135 * U, ease.outCubic(clamp(ruleProgress)));
    ctx.strokeStyle = monochrome ? (inverted ? 'rgba(22, 24, 34, 0.65)' : 'rgba(192, 200, 214, 0.68)') : PAL.crimsonBright;
    ctx.lineWidth = (monochrome ? 1.6 : 2.2) * U;
    ctx.beginPath(); ctx.moveTo(x + w * 0.495, rTop); ctx.lineTo(x + w * 0.495, rBot); ctx.stroke();
  }

  drawCol(colLeft, x + w * 0.32, y + 124 * U, stepL, `700 ${sizeL}px "NotoSerifLocal", serif`, inverted ? PAL.ink : PAL.bone, leftReveal);

  if (sealChar && sealScale > 0.01) {
    const sx = x + 46 * U, sy = y + h - 54 * U;
    ctx.save();
    ctx.translate(sx, sy); ctx.scale(sealScale, sealScale);
    ctx.fillStyle = monochrome ? (inverted ? '#232734' : '#3A404F') : PAL.crimson;
    ctx.fillRect(-18 * U, -18 * U, 36 * U, 36 * U);
    ctx.fillStyle = PAL.bone;
    ctx.font = `700 ${21 * U}px "NotoSerifLocal", serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sealChar, 0, 1 * U);
    ctx.restore();
  }

  if (folio) {
    ctx.fillStyle = inverted ? 'rgba(34, 38, 48, 0.64)' : 'rgba(184, 192, 207, 0.58)';
    ctx.font = `400 ${13 * U}px "ConsolaLocal", monospace`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(folio, x + 22 * U, y + 22 * U);
  }
  ctx.restore();
}
