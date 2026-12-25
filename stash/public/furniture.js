// Furniture kit: every piece is its own group, so the walker bumps into each one separately.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const MATS = new Map();
export function M(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!MATS.has(key)) MATS.set(key, new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.7, metalness: o.m ?? 0, emissive: o.e ? new THREE.Color(o.e) : undefined, emissiveIntensity: o.ei ?? 1, transparent: !!o.op, opacity: o.op ?? 1, map: o.map }));
  return MATS.get(key);
}
const rb = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 3, Math.max(0.002, Math.min(r, w / 2.2, h / 2.2, d / 2.2)));
export function mesh(g, geo, m, x, y, z, ry = 0, shadow = true) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = shadow; o.receiveShadow = true; g.add(o); return o; }
export const box = (g, w, h, d, m, x, y, z, r = 0.03) => mesh(g, rb(w, h, d, r), m, x, y + h / 2, z);
export function grp(p, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); return g; }
const tex = (w, h, draw, rep = [1, 1]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 4; return t; };
function legs(g, w, d, h, m, inset = 0.06, r = 0.022, taper = true) {
  for (const [x, z] of [[-w / 2 + inset, -d / 2 + inset], [w / 2 - inset, -d / 2 + inset], [-w / 2 + inset, d / 2 - inset], [w / 2 - inset, d / 2 - inset]])
    mesh(g, new THREE.CylinderGeometry(r, taper ? r * 0.6 : r, h, 10), m, x, h / 2, z);
}
const WOOD = { oak: '#b98552', walnut: '#6e4527', pine: '#d4a86a', white: '#f3eee6', mint: '#9fd9c4', navy: '#2d3f6b' };
export const fabric = (c) => M(c, { r: 1 });

export function sofa(p, x, z, ry, c = '#b23a30', len = 2.2) {
  const g = grp(p, x, z, ry), f = fabric(c), dk = fabric(new THREE.Color(c).multiplyScalar(0.82).getStyle());
  legs(g, len - 0.1, 0.8, 0.12, M(WOOD.walnut, { r: 0.4 }), 0.08, 0.025);
  box(g, len, 0.22, 0.88, dk, 0, 0.12, 0, 0.06);                     // base
  const n = Math.max(2, Math.round(len / 0.75)), cw = (len - 0.36) / n;
  for (let i = 0; i < n; i++) box(g, cw - 0.03, 0.16, 0.66, f, -len / 2 + 0.18 + cw / 2 + i * cw, 0.34, 0.06, 0.07); // seat cushions
  for (let i = 0; i < n; i++) box(g, cw - 0.03, 0.46, 0.18, f, -len / 2 + 0.18 + cw / 2 + i * cw, 0.42, -0.32, 0.08).rotation.x = -0.12; // back cushions
  box(g, len, 0.42, 0.14, dk, 0, 0.32, -0.38, 0.05);                 // back frame
  for (const s of [-1, 1]) { box(g, 0.18, 0.4, 0.88, dk, s * (len / 2 - 0.09), 0.2, 0, 0.08); }  // arms
  const pc = ['#f2c230', '#f5f5f5', '#2e9e5b', '#ff8a5b'];
  for (let i = 0; i < 2; i++) { const pl = box(g, 0.36, 0.34, 0.12, fabric(pc[i * 2]), (i ? 1 : -1) * (len / 2 - 0.36), 0.48, -0.16, 0.06); pl.rotation.z = (i ? -1 : 1) * 0.2; }
  return g;
}
export function armchair(p, x, z, ry, c = '#2e6b5a') {
  const g = grp(p, x, z, ry), f = fabric(c), dk = fabric(new THREE.Color(c).multiplyScalar(0.82).getStyle());
  legs(g, 0.82, 0.78, 0.12, M(WOOD.walnut), 0.08, 0.025);
  box(g, 0.86, 0.22, 0.84, dk, 0, 0.12, 0, 0.06); box(g, 0.58, 0.16, 0.62, f, 0, 0.34, 0.06, 0.07);
  box(g, 0.86, 0.6, 0.16, dk, 0, 0.3, -0.34, 0.07);
  for (const s of [-1, 1]) box(g, 0.14, 0.36, 0.84, dk, s * 0.36, 0.22, 0, 0.07);
  box(g, 0.42, 0.04, 0.5, fabric('#efe4d0'), 0.05, 0.5, 0.05, 0.02).rotation.z = 0.15; // throw
  return g;
}
export function coffeeTable(p, x, z, ry = 0) {
  const g = grp(p, x, z, ry), wd = M(WOOD.walnut, { r: 0.35 });
  box(g, 1.2, 0.06, 0.62, wd, 0, 0.38, 0, 0.03); box(g, 1.05, 0.03, 0.5, wd, 0, 0.12, 0, 0.02);
  legs(g, 1.12, 0.54, 0.4, wd, 0.05, 0.025, false);
  box(g, 0.28, 0.04, 0.2, M('#2f6fde'), -0.3, 0.44, 0.05); box(g, 0.25, 0.04, 0.18, M('#e8e0cc'), -0.29, 0.48, 0.04);
  mesh(g, new THREE.CylinderGeometry(0.045, 0.04, 0.1, 16), M('#f5f5f5', { r: 0.3 }), 0.3, 0.49, -0.08);
  mesh(g, new THREE.CylinderGeometry(0.16, 0.16, 0.03, 24), M('#d9c7a0', { r: 0.4 }), 0.1, 0.43, 0.1);
  return g;
}
export function bookcase(p, x, z, ry, w = 1.4, h = 2, c = WOOD.oak, R = Math.random) {
  const g = grp(p, x, z, ry), wd = M(c, { r: 0.55 }), cols = ['#c0392b', '#2f6fde', '#f2c230', '#2e9e5b', '#8e44ad', '#e8e0cc', '#1c1d22', '#ff8a5b'];
  box(g, w, 0.06, 0.36, wd, 0, 0, 0); box(g, w, 0.04, 0.36, wd, 0, h - 0.04, 0);
  for (const s of [-1, 1]) box(g, 0.04, h, 0.36, wd, s * (w / 2 - 0.02), 0, 0);
  box(g, w, h, 0.02, M(new THREE.Color(c).multiplyScalar(0.7).getStyle()), 0, 0, -0.17);
  const shelves = 4, step = (h - 0.1) / shelves;
  for (let i = 0; i < shelves; i++) {
    const y = 0.06 + i * step; if (i) box(g, w - 0.06, 0.03, 0.34, wd, 0, y, 0);
    let bx = -w / 2 + 0.06;
    while (bx < w / 2 - 0.12) { const bw = 0.04 + R() * 0.05, bh = step * (0.55 + R() * 0.3); if (R() < 0.82) box(g, bw, bh, 0.24, M(cols[(R() * cols.length) | 0], { r: 0.6 }), bx + bw / 2, y + 0.03, 0.02, 0.005); bx += bw + 0.005; if (R() < 0.08) bx += 0.18; }
  }
  return g;
}
export function plant(p, x, z, s = 1) {
  const g = grp(p, x, z); g.scale.setScalar(s);
  mesh(g, new THREE.CylinderGeometry(0.17, 0.13, 0.32, 18), M('#c96a3e', { r: 0.8 }), 0, 0.16, 0);
  mesh(g, new THREE.CylinderGeometry(0.18, 0.18, 0.04, 18), M('#a8552e'), 0, 0.33, 0);
  const lf = [M('#2e8b57', { r: 0.8 }), M('#3aa868', { r: 0.8 })];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28, l = mesh(g, new THREE.SphereGeometry(0.16, 10, 6), lf[i % 2], Math.cos(a) * 0.12, 0.62 + (i % 3) * 0.12, Math.sin(a) * 0.12); l.scale.set(0.5, 1.3, 0.25); l.rotation.set(Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5); }
  return g;
}
export function rug(p, x, z, w, d, c1, c2, round = false) {
  const t = tex(256, 256, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); g.strokeStyle = c2; g.lineWidth = 14; round ? (g.beginPath(), g.arc(W / 2, H / 2, W / 2 - 18, 0, 7), g.stroke()) : g.strokeRect(18, 18, W - 36, H - 36); g.lineWidth = 5; round ? (g.beginPath(), g.arc(W / 2, H / 2, W / 2 - 42, 0, 7), g.stroke()) : g.strokeRect(40, 40, W - 80, H - 80); g.fillStyle = c2; for (let i = 0; i < 4; i++) { g.save(); g.translate(W / 2, H / 2); g.rotate(i * Math.PI / 2); g.beginPath(); g.moveTo(0, -40); g.lineTo(22, 0); g.lineTo(0, 40); g.lineTo(-22, 0); g.fill(); g.restore(); } });
  const r = mesh(p, round ? new THREE.CircleGeometry(w / 2, 48) : new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: t, roughness: 1 }), x, 0.006, z, 0, false);
  r.rotation.x = -Math.PI / 2; return r;
}
export function floorLamp(p, x, z) {
  const g = grp(p, x, z);
  mesh(g, new THREE.CylinderGeometry(0.16, 0.18, 0.04, 20), M('#2b2b2b', { m: 0.6, r: 0.3 }), 0, 0.02, 0);
  mesh(g, new THREE.CylinderGeometry(0.018, 0.018, 1.55, 8), M('#c9a227', { m: 0.8, r: 0.3 }), 0, 0.8, 0);
  mesh(g, new THREE.CylinderGeometry(0.17, 0.26, 0.3, 20, 1, true), M('#f4e3c3', { e: '#ffcf8a', ei: 0.7 }), 0, 1.62, 0, 0, false);
  const L = new THREE.PointLight('#ffcf8a', 2, 4.5, 2); L.position.set(0, 1.5, 0); g.add(L);
  return g;
}
export function bed(p, x, z, ry, w = 1.6, len = 2.05, duvet = '#8e5ba8', frame = WOOD.walnut, kids = false) {
  const g = grp(p, x, z, ry), wd = M(frame, { r: 0.5 });
  legs(g, w, len, 0.14, wd, 0.06, 0.03, false);
  box(g, w + 0.06, 0.18, len + 0.04, wd, 0, 0.12, 0, 0.03);
  box(g, w, 0.22, len - 0.04, fabric('#f7f2ea'), 0, 0.3, 0, 0.06);                         // mattress
  box(g, w + 0.04, 0.1, len * 0.66, fabric(duvet), 0, 0.5, len * 0.17, 0.05);              // duvet
  box(g, w + 0.05, 0.12, 0.2, fabric(new THREE.Color(duvet).multiplyScalar(0.85).getStyle()), 0, 0.5, len * 0.17 - len * 0.33 + 0.1, 0.05); // fold
  const n = w > 1.2 ? 2 : 1;
  for (let i = 0; i < n; i++) box(g, n === 2 ? w / 2 - 0.08 : w - 0.2, 0.16, 0.36, fabric('#ffffff'), n === 2 ? (i ? 1 : -1) * w / 4 : 0, 0.52, -len / 2 + 0.28, 0.08);
  const hb = box(g, w + 0.1, kids ? 0.9 : 1.05, 0.08, wd, 0, 0.1, -len / 2 - 0.02, 0.03);
  box(g, w - 0.08, kids ? 0.55 : 0.65, 0.04, fabric(kids ? '#ffd23f' : '#d8c3e8'), 0, 0.42, -len / 2 + 0.03, 0.04); // padded panel
  box(g, w * 0.45, 0.06, len * 0.5, fabric(kids ? '#ff8a5b' : '#f5eefc'), w * 0.18, 0.56, len * 0.2, 0.03).rotation.y = 0.2; // throw
  return g;
}
export function nightstand(p, x, z, ry = 0, c = WOOD.oak, lamp = true) {
  const g = grp(p, x, z, ry), wd = M(c, { r: 0.5 });
  box(g, 0.48, 0.5, 0.4, wd, 0, 0.06, 0, 0.03); legs(g, 0.44, 0.36, 0.08, M(WOOD.walnut), 0.04, 0.015, false);
  box(g, 0.42, 0.18, 0.02, M(new THREE.Color(c).multiplyScalar(0.88).getStyle()), 0, 0.34, 0.2); mesh(g, new THREE.SphereGeometry(0.018, 8, 6), M('#c9a227', { m: 0.8 }), 0, 0.43, 0.22);
  if (lamp) { mesh(g, new THREE.SphereGeometry(0.07, 14, 10), M('#e9d6b6', { r: 0.4 }), 0, 0.63, 0); mesh(g, new THREE.CylinderGeometry(0.09, 0.13, 0.15, 16, 1, true), M('#fff3dc', { e: '#ffd9a0', ei: 0.8 }), 0, 0.8, 0, 0, false); const L = new THREE.PointLight('#ffd9a0', 0.8, 3, 2); L.position.set(0, 0.85, 0.1); g.add(L); }
  return g;
}
export function wardrobe(p, x, z, ry, c = WOOD.oak, w = 1.2) {
  const g = grp(p, x, z, ry), wd = M(c, { r: 0.5 }), dk = M(new THREE.Color(c).multiplyScalar(0.86).getStyle(), { r: 0.5 });
  box(g, w, 2.05, 0.6, wd, 0, 0.06, 0, 0.03); box(g, w + 0.06, 0.06, 0.64, dk, 0, 2.1, 0, 0.02);
  for (const s of [-1, 1]) { box(g, w / 2 - 0.05, 1.85, 0.03, dk, s * w / 4, 0.16, 0.3, 0.02); mesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), M('#c9a227', { m: 0.85, r: 0.25 }), s * 0.06, 1.15, 0.33); }
  box(g, w - 0.04, 0.08, 0.6, dk, 0, 0, 0, 0.01);
  return g;
}
export function dresser(p, x, z, ry, c = WOOD.oak, w = 1.1) {
  const g = grp(p, x, z, ry), wd = M(c, { r: 0.5 }), dk = M(new THREE.Color(c).multiplyScalar(0.88).getStyle());
  box(g, w, 0.82, 0.48, wd, 0, 0.08, 0, 0.03); legs(g, w - 0.04, 0.44, 0.1, M(WOOD.walnut), 0.04, 0.02, false);
  for (let i = 0; i < 3; i++) { box(g, w - 0.08, 0.22, 0.02, dk, 0, 0.14 + i * 0.25, 0.24, 0.015); for (const s of [-1, 1]) mesh(g, new THREE.SphereGeometry(0.02, 8, 6), M('#c9a227', { m: 0.8 }), s * w * 0.25, 0.25 + i * 0.25, 0.26); }
  return g;
}
export function counterRun(p, x, z, ry, n, c = '#7fa8a0', top = '#efeae0') {
  const g = grp(p, x, z, ry), cab = M(c, { r: 0.55 }), dk = M(new THREE.Color(c).multiplyScalar(0.88).getStyle(), { r: 0.55 }), hd = M('#d9d9d9', { m: 0.9, r: 0.25 });
  const W = n * 0.62;
  box(g, W, 0.1, 0.56, M('#2a2a2a'), 0, 0, 0.02, 0.01);
  for (let i = 0; i < n; i++) { const cx = -W / 2 + 0.31 + i * 0.62; box(g, 0.6, 0.76, 0.58, cab, cx, 0.1, 0, 0.02); box(g, 0.54, 0.66, 0.02, dk, cx, 0.14, 0.29, 0.02); mesh(g, new THREE.CylinderGeometry(0.01, 0.01, 0.18, 8), hd, cx + 0.2, 0.7, 0.315).rotation.z = Math.PI / 2; }
  box(g, W + 0.04, 0.05, 0.64, M(top, { r: 0.25 }), 0, 0.86, 0.02, 0.015);
  return g;
}
export function upperCabinets(p, x, z, ry, n, c = '#7fa8a0') {
  const g = grp(p, x, z, ry), cab = M(c, { r: 0.55 }), dk = M(new THREE.Color(c).multiplyScalar(0.88).getStyle()), hd = M('#d9d9d9', { m: 0.9, r: 0.25 });
  for (let i = 0; i < n; i++) { const cx = -n * 0.31 + 0.31 + i * 0.62; box(g, 0.6, 0.66, 0.34, cab, cx, 1.5, 0, 0.02); box(g, 0.54, 0.58, 0.02, dk, cx, 1.54, 0.17, 0.02); mesh(g, new THREE.CylinderGeometry(0.01, 0.01, 0.14, 8), hd, cx + 0.2, 1.62, 0.19); }
  return g;
}
export function stove(p, x, z, ry) {
  const g = grp(p, x, z, ry), st = M('#e3e7ea', { m: 0.4, r: 0.3 });
  box(g, 0.66, 0.9, 0.62, st, 0, 0, 0, 0.02);
  box(g, 0.5, 0.36, 0.02, M('#141414', { r: 0.15 }), 0, 0.26, 0.31, 0.01);
  mesh(g, new THREE.BoxGeometry(0.4, 0.02, 0.02), M('#bbb', { m: 0.9 }), 0, 0.68, 0.33);
  for (const [a, b] of [[-0.15, -0.12], [0.15, -0.12], [-0.15, 0.14], [0.15, 0.14]]) mesh(g, new THREE.TorusGeometry(0.07, 0.012, 8, 20), M('#333', { m: 0.6 }), a, 0.91, b).rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++) mesh(g, new THREE.CylinderGeometry(0.02, 0.02, 0.02, 10), M('#333'), -0.2 + i * 0.13, 0.8, 0.32).rotation.x = Math.PI / 2;
  const pot = mesh(g, new THREE.CylinderGeometry(0.1, 0.09, 0.14, 18), M('#c0392b', { r: 0.35 }), 0.15, 0.99, -0.12);
  return g;
}
export function fridge(p, x, z, ry) {
  const g = grp(p, x, z, ry), wh = M('#f1f4f7', { m: 0.25, r: 0.25 }), hd = M('#c9ced3', { m: 0.9, r: 0.2 });
  box(g, 0.8, 1.95, 0.7, wh, 0, 0, 0, 0.05);
  box(g, 0.78, 0.01, 0.01, M('#9aa3ab'), 0, 1.25, 0.351, 0.003);
  mesh(g, new THREE.BoxGeometry(0.03, 0.5, 0.04), hd, -0.32, 0.9, 0.37); mesh(g, new THREE.BoxGeometry(0.03, 0.3, 0.04), hd, -0.32, 1.5, 0.37);
  for (let i = 0; i < 4; i++) box(g, 0.1, 0.1, 0.01, M(['#ff5a5a', '#ffd23f', '#4dd2ff', '#7dff7a'][i]), -0.1 + (i % 2) * 0.2, 1.4 + ((i / 2) | 0) * 0.18, 0.355, 0.01);
  return g;
}
export function table(p, x, z, w, d, c = WOOD.oak, cloth = null, h = 0.76) {
  const g = grp(p, x, z), wd = M(c, { r: 0.45 });
  box(g, w, 0.05, d, wd, 0, h - 0.05, 0, 0.02); legs(g, w - 0.1, d - 0.1, h - 0.05, wd, 0.04, 0.03, false);
  if (cloth) { box(g, w * 0.4, 0.006, d + 0.02, M(cloth, { r: 1 }), 0, h, 0, 0.003); }
  return g;
}
export function chair(p, x, z, ry, c = WOOD.oak, seat = '#c0392b') {
  const g = grp(p, x, z, ry), wd = M(c, { r: 0.5 });
  legs(g, 0.42, 0.42, 0.45, wd, 0.03, 0.018, false);
  box(g, 0.44, 0.04, 0.44, wd, 0, 0.45, 0, 0.02); box(g, 0.38, 0.04, 0.38, fabric(seat), 0, 0.49, 0, 0.02);
  for (const s of [-1, 1]) mesh(g, new THREE.CylinderGeometry(0.016, 0.016, 0.5, 8), wd, s * 0.19, 0.74, -0.2);
  box(g, 0.42, 0.14, 0.03, wd, 0, 0.82, -0.2, 0.015);
  return g;
}
export function sideTable(p, x, z, c = WOOD.walnut) {
  const g = grp(p, x, z), wd = M(c, { r: 0.4 });
  mesh(g, new THREE.CylinderGeometry(0.24, 0.24, 0.04, 24), wd, 0, 0.56, 0);
  mesh(g, new THREE.CylinderGeometry(0.03, 0.03, 0.54, 10), wd, 0, 0.27, 0); mesh(g, new THREE.CylinderGeometry(0.16, 0.18, 0.03, 20), wd, 0, 0.015, 0);
  return g;
}
export { WOOD };
