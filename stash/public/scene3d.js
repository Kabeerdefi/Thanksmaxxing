// STASHED 3D: every room is a real 3D space you stand inside.
import * as THREE from 'three';
import { flakeCanvas } from './flake.js';
import * as F from './furniture.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const ROOM_LIST = [
  { id: 'living', name: 'Living room', cx: 0, w: 7, d: 6, h: 3 },
  { id: 'kitchen', name: 'Kitchen', cx: 30, w: 6, d: 5, h: 2.9 },
  { id: 'bed', name: 'Bedroom', cx: 60, w: 6, d: 5, h: 2.8 },
  { id: 'kids', name: 'Kids room', cx: 90, w: 6, d: 5, h: 2.8 },
  { id: 'bath', name: 'Bathroom', cx: 120, w: 4, d: 4, h: 2.7 },
  { id: 'attic', name: 'Attic', cx: 150, w: 7, d: 6, h: 3.2 },
  { id: 'hall', name: 'Hallway', cx: 180, w: 5, d: 9, h: 3 },
  { id: 'garden', name: 'Garden', cx: 210, w: 16, d: 16, h: 0 },
];
export const ITEM_NAMES = {
  duck: 'Rubber duck', key: 'Golden key', cane: 'Candy cane', mitten: 'Red mitten',
  remote: 'TV remote', glasses: "Grandpa's glasses", car: 'Toy car', globe: 'Snow globe',
  ginger: 'Gingerbread man', bell: 'Jingle bell', sock: 'Lost sock', phone: "Dad's phone",
  present: 'Tiny present', bauble: 'Glass bauble', cookie: "Santa's cookie", mug: 'Cocoa mug', wallet: "Mum's wallet",
  earbuds: 'Earbuds case', lipstick: 'Red lipstick', toothbrush: 'Toothbrush', watch: 'Gold watch', candle: 'Candle',
  cracker: 'Christmas cracker', spoon: 'Silver spoon', pinecone: 'Pine cone', dice: 'Board-game die', book: 'Pocket diary',
  slipper: 'Fluffy slipper', chocolate: 'Chocolate bar', orange: 'Satsuma',
  frame: 'Picture frame', clock: 'Wall clock', calendar: 'Advent calendar', wreath: 'Mini wreath',
  perfume: 'Perfume bottle',
  hairbrush: 'Hairbrush',
  pen: 'Ballpoint pen',
  usb: 'USB stick',
  battery: 'AA battery',
  salt: 'Salt shaker',
  teabag: 'Tea bag',
  star: 'Tree-top star',
  snowman: 'Snowman figure',
  soldier: 'Toy soldier',
  brick: 'Toy brick',
  notepad: 'Sticky notes',
  lipbalm: 'Lip balm',
  cupcake: 'Cupcake',
  scissors: 'Scissors',
  tape: 'Sticky tape',
};
// these hang flat on a wall (they can also lie flat on a table)
export const WALL_ITEMS = new Set(['frame', 'clock', 'calendar', 'wreath']);
// where each item naturally blends in (shown as a tip while hiding)
export const ITEM_TIPS = {
  duck: 'bath, toy box, shelf', key: 'hall table, coat rack, drawer', cane: 'tree, mantel, kitchen', mitten: 'coat rack, bench, bed',
  remote: 'sofa, coffee table, TV unit', glasses: 'bookcase, nightstand, sofa', car: 'kids room, rug, toy chest', globe: 'shelf, mantel, desk',
  ginger: 'kitchen, table, tree', bell: 'tree, garland, door', sock: 'bed, laundry, stairs', phone: 'sofa, counter, nightstand',
  present: 'under the tree, wardrobe, attic', bauble: 'tree, bowl, garland', cookie: 'kitchen, table, mantel', mug: 'kitchen, desk, nightstand',
  wallet: 'hall table, bag, dresser', earbuds: 'nightstand, sofa, desk', lipstick: 'bathroom, dresser, bag', toothbrush: 'bathroom, sink, cup',
  watch: 'nightstand, dresser, sink', candle: 'mantel, table, window', cracker: 'dining table, tree, shelf', spoon: 'kitchen, table, mug',
  pinecone: 'mantel, garden, bowl', dice: 'kids room, table, shelf', book: 'bookcase, nightstand, desk', slipper: 'bed, rug, stairs',
  chocolate: 'kitchen, stocking, drawer', orange: 'fruit bowl, table, stocking',
  perfume: 'bathroom, dresser, nightstand',
  hairbrush: 'bathroom, dresser, bed',
  pen: 'desk, hall table, notepad',
  usb: 'desk, nightstand, drawer',
  battery: 'drawer, remote, kids room',
  salt: 'kitchen, dining table',
  teabag: 'kitchen, mug, counter',
  star: 'tree, mantel, attic box',
  snowman: 'mantel, shelf, garden',
  soldier: 'kids room, mantel, shelf',
  brick: 'kids room, rug, toy chest',
  notepad: 'desk, fridge, hall table',
  lipbalm: 'bathroom, bag, nightstand',
  cupcake: 'kitchen, table, plate',
  scissors: 'kitchen, desk, gift wrap',
  tape: 'desk, gift wrap, drawer',
  frame: 'hang it on a wall next to other pictures', clock: 'hang it on a wall, kitchen or hall', calendar: 'hang it in the kitchen or kids room', wreath: 'hang it on a door or wall',
};

// ---------- tiny helpers ----------
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const MATS = new Map();
let weave = null;
function weaveTex() {
  if (weave) return weave;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { const v = 110 + ((x * 7 + y * 13) % 5) * 12 + (((x + y) / 4) % 2) * 30; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 3, 3); }
  weave = new THREE.CanvasTexture(c); weave.wrapS = weave.wrapT = THREE.RepeatWrapping; weave.repeat.set(6, 6);
  return weave;
}
function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (MATS.has(key)) return MATS.get(key);
  const r = o.r ?? 0.75, m = o.m ?? 0;
  const p = { color, roughness: r, metalness: m, emissive: o.e ? new THREE.Color(o.e) : undefined, emissiveIntensity: o.ei ?? 1, transparent: !!o.op, opacity: o.op ?? 1, map: o.map };
  let mt;
  if (!o.e && !o.map && m < 0.5 && r <= 0.45) mt = new THREE.MeshPhysicalMaterial({ ...p, clearcoat: 0.7, clearcoatRoughness: 0.12 }); // glossy plastic, glaze, lacquer
  else if (!o.e && !o.map && r >= 0.9) mt = new THREE.MeshPhysicalMaterial({ ...p, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.4), bumpMap: weaveTex(), bumpScale: 0.6 }); // fabric, felt, wool
  else mt = new THREE.MeshStandardMaterial(p);
  if (m >= 0.8) mt.envMapIntensity = 1.6; // metals pick up the room's reflections
  MATS.set(key, mt); return mt;
}
function add(parent, geo, m, x, y, z, ry = 0, shadow = true) {
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(x, y, z); mesh.rotation.y = ry;
  mesh.castShadow = shadow; mesh.receiveShadow = true;
  parent.add(mesh); return mesh;
}
const rbox = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2));
// a box resting on y (bottom at y)
function block(p, w, h, d, color, x, y, z, ry = 0, o = {}) { return add(p, rbox(w, h, d, o.rad ?? 0.03), mat(color, o), x, y + h / 2, z, ry); }

function canvasTex(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 4;
  return t;
}
const woodTex = (base, line) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const R = rng(7);
  for (let i = 0; i < 8; i++) { const y = i * 64; g.fillStyle = `rgba(0,0,0,${0.04 + R() * 0.08})`; g.fillRect(0, y, w, 64); g.fillStyle = line; g.fillRect(0, y, w, 3); const off = R() * w; g.fillRect(off, y, 3, 64); }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(60,30,10,${R() * 0.08})`; g.fillRect(R() * w, R() * h, 20 + R() * 80, 1); }
}, [3, 3]);
const paperTex = (a, b, kind) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b;
  if (kind === 'stripe') for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 26, h);
  else if (kind === 'dot') for (let y = 16; y < h; y += 64) for (let x = 16; x < w; x += 64) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.arc(x + 32, y + 32, 7, 0, 7); g.fill(); }
  else if (kind === 'tile') { g.strokeStyle = b; g.lineWidth = 4; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }
  else if (kind === 'diamond') for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x + 32, y + 6); g.lineTo(x + 58, y + 32); g.lineTo(x + 32, y + 58); g.lineTo(x + 6, y + 32); g.fill(); }
}, [4, 2]);
const brickTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#7a3a2a'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) { g.fillStyle = ['#b4553c', '#a84a33', '#c0603f'][(r + c + 9) % 3]; g.fillRect(c * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26); }
}, [2, 2]);

// ---------- 3D items (about 0.22 m) ----------
export function makeItem(kind) {
  const g = new THREE.Group();
  const M = (c, o) => mat(c, o);
  const s = (geo, m, x, y, z) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.castShadow = true; g.add(mesh); return mesh; };
  switch (kind) {
    case 'duck': {
      const y = M('#ffd23f', { r: 0.35 });
      const b = s(new THREE.SphereGeometry(0.09, 24, 16), y, 0, 0.08, 0); b.scale.set(1.25, 0.85, 1);
      s(new THREE.SphereGeometry(0.058, 24, 16), y, -0.07, 0.17, 0);
      const beak = s(new THREE.ConeGeometry(0.025, 0.05, 12), M('#ff8a1e', { r: 0.4 }), -0.13, 0.165, 0); beak.rotation.z = Math.PI / 2;
      s(new THREE.SphereGeometry(0.009, 8, 8), M('#111'), -0.105, 0.19, 0.035); s(new THREE.SphereGeometry(0.009, 8, 8), M('#111'), -0.105, 0.19, -0.035);
      const t = s(new THREE.ConeGeometry(0.03, 0.06, 12), y, 0.11, 0.12, 0); t.rotation.z = -0.9; break;
    }
    case 'key': {
      const gold = M('#e8b52e', { r: 0.25, m: 0.9 });
      const r = s(new THREE.TorusGeometry(0.045, 0.014, 12, 28), gold, -0.08, 0.015, 0); r.rotation.x = Math.PI / 2;
      const sh = s(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 12), gold, 0.03, 0.015, 0); sh.rotation.z = Math.PI / 2;
      s(new THREE.BoxGeometry(0.02, 0.012, 0.04), gold, 0.09, 0.015, 0.02); s(new THREE.BoxGeometry(0.02, 0.012, 0.03), gold, 0.055, 0.015, 0.015); break;
    }
    case 'cane': {
      const path = new THREE.CurvePath();
      path.add(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.2, 0)));
      const arc = new THREE.EllipseCurve(-0.045, 0.2, 0.045, 0.045, 0, Math.PI, false);
      const pts = arc.getPoints(16).map((p) => new THREE.Vector3(p.x, p.y, 0));
      path.add(new THREE.CatmullRomCurve3(pts));
      const tex = canvasTex(64, 64, (gg) => { gg.fillStyle = '#fff'; gg.fillRect(0, 0, 64, 64); gg.fillStyle = '#e02a2a'; for (let i = -64; i < 128; i += 22) { gg.beginPath(); gg.moveTo(i, 0); gg.lineTo(i + 11, 0); gg.lineTo(i + 75, 64); gg.lineTo(i + 64, 64); gg.fill(); } }, [8, 1]);
      const tube = s(new THREE.TubeGeometry(path, 64, 0.014, 10, false), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 }), 0, 0.01, 0);
      tube.rotation.z = Math.PI / 2; tube.position.set(0.1, 0.015, 0); break;
    }
    case 'mitten': {
      const red = M('#d7263d', { r: 0.95 });
      const hand = s(new THREE.CapsuleGeometry(0.055, 0.08, 8, 16), red, 0, 0.03, 0); hand.rotation.z = Math.PI / 2; hand.scale.set(1, 1, 0.5);
      const th = s(new THREE.CapsuleGeometry(0.022, 0.05, 6, 12), red, 0.02, 0.03, 0.06); th.rotation.x = Math.PI / 2.6; th.scale.set(1, 1, 0.6);
      const cuff = s(new THREE.CylinderGeometry(0.058, 0.058, 0.04, 20), M('#ffffff', { r: 1 }), -0.1, 0.03, 0); cuff.rotation.z = Math.PI / 2; cuff.scale.set(1, 1, 0.55); break;
    }
    case 'remote': {
      s(rbox(0.06, 0.022, 0.2, 0.01), M('#25272c', { r: 0.4 }), 0, 0.011, 0);
      s(new THREE.CylinderGeometry(0.01, 0.01, 0.006, 12), M('#e53935', { r: 0.3 }), 0, 0.025, -0.07);
      for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j += 2) s(new THREE.CylinderGeometry(0.007, 0.007, 0.005, 10), M('#9aa3b2'), j * 0.013, 0.024, -0.02 + i * 0.03); break;
    }
    case 'glasses': {
      const fr = M('#4a2f16', { r: 0.4 });
      for (const x of [-0.045, 0.045]) { const r = s(new THREE.TorusGeometry(0.035, 0.006, 10, 28), fr, x, 0.04, 0); s(new THREE.CircleGeometry(0.033, 24), M('#cfeaff', { op: 0.35, r: 0.05 }), x, 0.04, 0); r.rotation.y = 0; }
      const br = s(new THREE.TorusGeometry(0.012, 0.005, 8, 12, Math.PI), fr, 0, 0.045, 0);
      for (const x of [-0.08, 0.08]) { const a = s(new THREE.BoxGeometry(0.006, 0.006, 0.13), fr, x, 0.045, -0.065); }
      g.rotation.x = -0.25; break;
    }
    case 'car': {
      s(rbox(0.2, 0.06, 0.1, 0.02), M('#2f6fde', { r: 0.25, m: 0.3 }), 0, 0.055, 0);
      s(rbox(0.11, 0.05, 0.09, 0.02), M('#bde0ff', { r: 0.1 }), -0.01, 0.1, 0);
      for (const x of [-0.065, 0.065]) for (const z of [-0.055, 0.055]) { const w = s(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 16), M('#1a1a1a', { r: 0.9 }), x, 0.028, z); w.rotation.x = Math.PI / 2; } break;
    }
    case 'globe': {
      s(new THREE.CylinderGeometry(0.07, 0.08, 0.05, 24), M('#7a4a2a', { r: 0.5 }), 0, 0.025, 0);
      s(new THREE.SphereGeometry(0.085, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#e6f6ff', transmission: 0.6, roughness: 0.05, transparent: true, opacity: 0.55, thickness: 0.02 }), 0, 0.12, 0);
      s(new THREE.ConeGeometry(0.035, 0.08, 12), M('#2e8b57'), 0, 0.12, 0);
      s(new THREE.CylinderGeometry(0.07, 0.07, 0.01, 20), M('#ffffff'), 0, 0.06, 0); break;
    }
    case 'ginger': {
      const gb = M('#b8692e', { r: 0.8 }), ic = M('#ffffff', { r: 0.6 });
      s(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 20), gb, 0, 0.01, -0.06).rotation.x = 0;
      const body = s(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 20), gb, 0, 0.01, 0.01); body.scale.set(1, 1, 1.3);
      for (const [x, z, r] of [[-0.06, 0, 0.6], [0.06, 0, -0.6], [-0.03, 0.08, 0.25], [0.03, 0.08, -0.25]]) { const l = s(new THREE.CapsuleGeometry(0.016, 0.05, 6, 10), gb, x, 0.01, z); l.rotation.x = Math.PI / 2; l.rotation.z = r; }
      s(new THREE.SphereGeometry(0.008, 8, 8), M('#e53935'), 0, 0.022, 0); s(new THREE.SphereGeometry(0.008, 8, 8), M('#2e7d32'), 0, 0.022, 0.03);
      s(new THREE.SphereGeometry(0.005, 6, 6), ic, -0.012, 0.022, -0.07); s(new THREE.SphereGeometry(0.005, 6, 6), ic, 0.012, 0.022, -0.07); break;
    }
    case 'bell': {
      const gold = M('#e8b730', { r: 0.18, m: 1 });
      s(new THREE.SphereGeometry(0.055, 40, 28), gold, 0, 0.058, 0);
      const band = s(new THREE.TorusGeometry(0.0555, 0.0035, 10, 48), gold, 0, 0.058, 0); band.rotation.x = Math.PI / 2;
      // the sound slot: a dark groove across the lower half, ending in two holes
      const dark = M('#1a1206', { r: 0.9 });
      const groove = s(new THREE.TorusGeometry(0.0548, 0.004, 8, 24, 1.3), dark, 0, 0.058, 0); groove.rotation.set(0, Math.PI / 2, Math.PI + 0.92);
      const stem = s(new THREE.CylinderGeometry(0.006, 0.008, 0.016, 14), gold, 0, 0.116, 0);
      const loop = s(new THREE.TorusGeometry(0.011, 0.0035, 10, 24), gold, 0, 0.13, 0); loop.rotation.y = Math.PI / 2;
      // a small dark-red velvet bow tied to the loop
      const red = M('#9e0f1c', { r: 0.95 });
      for (const sx of [-1, 1]) { const l = s(new THREE.TorusGeometry(0.016, 0.006, 10, 20), red, sx * 0.019, 0.132, 0); l.scale.set(1.15, 0.7, 0.5); l.rotation.z = sx * 0.25; }
      s(new THREE.SphereGeometry(0.0075, 12, 8), red, 0, 0.132, 0); break;
    }
    case 'sock': {
      // stripes run along the sock's length (u), knit stitches across it
      const knit = canvasTex(512, 64, (gg) => { for (let x = 0; x < 512; x += 48) { gg.fillStyle = (x / 48) % 2 ? '#f3efe6' : '#b3121f'; gg.fillRect(x, 0, 48, 64); } gg.fillStyle = 'rgba(0,0,0,.13)'; for (let x = 0; x < 512; x += 6) for (let y = 0; y < 64; y += 8) { gg.beginPath(); gg.ellipse(x + 3, y + 4, 2.4, 3.2, 0, 0, 7); gg.fill(); } });
      const knitM = new THREE.MeshPhysicalMaterial({ map: knit, roughness: 0.95, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color('#ffffff'), bumpMap: weaveTex(), bumpScale: 0.8 });
      const path = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, -0.13), new THREE.Vector3(0, 0, -0.03), new THREE.Vector3(0.008, 0, 0.012), new THREE.Vector3(0.04, 0, 0.04), new THREE.Vector3(0.1, 0, 0.045)], false, 'centripetal');
      const sock = new THREE.Mesh(new THREE.TubeGeometry(path, 64, 0.036, 24, false), knitM); sock.scale.set(1, 0.55, 1); sock.position.y = 0.02; sock.castShadow = true; g.add(sock);
      const red = M('#b3121f', { r: 0.95 });
      const toe = s(new THREE.SphereGeometry(0.036, 24, 16), red, 0.1, 0.02, 0.045); toe.scale.set(1.2, 0.55, 1);
      const heel = s(new THREE.SphereGeometry(0.034, 24, 16), red, -0.004, 0.02, 0.018); heel.scale.set(1.05, 0.55, 1.15);
      const cuff = s(new THREE.CylinderGeometry(0.039, 0.039, 0.035, 28), M('#fbf8f2', { r: 1 }), 0, 0.02, -0.125); cuff.rotation.x = Math.PI / 2; cuff.scale.set(1, 1, 0.58); break;
    }
    case 'phone': {
      const lock = canvasTex(180, 380, (gg, w, h) => {
        const bg = gg.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#1d2b6b'); bg.addColorStop(0.55, '#6a3d9a'); bg.addColorStop(1, '#f08a5d'); gg.fillStyle = bg; gg.fillRect(0, 0, w, h);
        gg.fillStyle = 'rgba(255,255,255,.95)'; gg.font = 'bold 54px sans-serif'; gg.textAlign = 'center'; gg.fillText('12:25', w / 2, 110);
        gg.font = '15px sans-serif'; gg.fillText('Thursday, 25 December', w / 2, 62);
        gg.fillStyle = 'rgba(255,255,255,.22)'; gg.beginPath(); gg.roundRect(18, 150, w - 36, 54, 12); gg.fill();
        gg.fillStyle = '#fff'; gg.font = '13px sans-serif'; gg.textAlign = 'left'; gg.fillText('Mum: who took my charger 😤', 30, 182);
        gg.fillStyle = 'rgba(255,255,255,.8)'; gg.fillRect(w / 2 - 40, h - 16, 80, 4);
        gg.fillStyle = '#000'; gg.beginPath(); gg.roundRect(w / 2 - 30, 10, 60, 16, 8); gg.fill();
      });
      s(rbox(0.078, 0.009, 0.16, 0.009), M('#c9ccd2', { r: 0.25, m: 1 }), 0, 0.0045, 0); // metal frame
      s(rbox(0.074, 0.003, 0.156, 0.008), M('#121316', { r: 0.1 }), 0, 0.0095, 0); // glass
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.148), new THREE.MeshStandardMaterial({ map: lock, emissive: '#ffffff', emissiveMap: lock, emissiveIntensity: 0.55, roughness: 0.15 }));
      sc.rotation.x = -Math.PI / 2; sc.position.y = 0.0112; g.add(sc);
      for (const [z, l] of [[-0.03, 0.022], [0.0, 0.022]]) s(new THREE.BoxGeometry(0.003, 0.004, l), M('#b9bcc2', { m: 1, r: 0.3 }), -0.04, 0.005, z);
      s(new THREE.BoxGeometry(0.003, 0.004, 0.035), M('#b9bcc2', { m: 1, r: 0.3 }), 0.04, 0.005, -0.02); break;
    }
    case 'frame': { // lies face up; hung on a wall it turns to face out
      add(g, new THREE.BoxGeometry(0.3, 0.025, 0.24), mat('#7a4f2a', { r: 0.5 }), 0, 0.0125, 0);
      const art = add(g, new THREE.PlaneGeometry(0.25, 0.19), new THREE.MeshStandardMaterial({ map: artTex(ART[(Math.random() * ART.length) | 0]), roughness: 0.8 }), 0, 0.026, 0); art.rotation.x = -Math.PI / 2; break;
    }
    case 'clock': {
      s(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 40), M('#3b2a1e', { r: 0.4 }), 0, 0.015, 0);
      s(new THREE.CylinderGeometry(0.115, 0.115, 0.032, 40), M('#f7f1e3', { r: 0.5 }), 0, 0.016, 0);
      const ink = M('#1c1d22');
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; s(new THREE.BoxGeometry(0.006, 0.002, i % 3 ? 0.012 : 0.022), ink, Math.sin(a) * 0.095, 0.033, Math.cos(a) * 0.095).rotation.y = a; }
      s(new THREE.BoxGeometry(0.006, 0.003, 0.06), ink, 0, 0.034, -0.028).rotation.y = 0.6;
      s(new THREE.BoxGeometry(0.004, 0.003, 0.085), ink, 0.02, 0.035, 0.02).rotation.y = -2.3; break;
    }
    case 'calendar': {
      const tex = canvasTex(128, 160, (gg) => { gg.fillStyle = '#c62f3a'; gg.fillRect(0, 0, 128, 160); gg.fillStyle = '#fff'; gg.font = 'bold 18px sans-serif'; gg.fillText('DEC', 44, 24); for (let i = 0; i < 24; i++) { const x = 8 + (i % 6) * 19, y = 36 + ((i / 6) | 0) * 30; gg.fillStyle = i % 2 ? '#f2c230' : '#2e9e5b'; gg.fillRect(x, y, 16, 24); gg.fillStyle = '#fff'; gg.font = '10px sans-serif'; gg.fillText(String(i + 1), x + 2, y + 15); } });
      s(new THREE.BoxGeometry(0.2, 0.012, 0.25), M('#8a1f28'), 0, 0.006, 0);
      const f = s(new THREE.PlaneGeometry(0.19, 0.24), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), 0, 0.0125, 0); f.rotation.x = -Math.PI / 2; break;
    }
    case 'wreath': {
      const green = M('#1f6b3f', { r: 0.95 });
      const r = s(new THREE.TorusGeometry(0.09, 0.03, 12, 32), green, 0, 0.03, 0); r.rotation.x = Math.PI / 2;
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; s(new THREE.SphereGeometry(0.012, 8, 6), M(i % 2 ? '#e53935' : '#f2c230', { r: 0.3 }), Math.cos(a) * 0.09, 0.06, Math.sin(a) * 0.09); }
      s(new THREE.BoxGeometry(0.05, 0.01, 0.03), M('#c62f3a'), 0, 0.06, 0.1); break;
    }
    case 'perfume': {
      const glass = new THREE.MeshPhysicalMaterial({ color: '#f6c6d8', roughness: 0.05, transmission: 0.6, thickness: 0.02, clearcoat: 1 });
      const b = new THREE.Mesh(rbox(0.06, 0.07, 0.035, 0.01), glass); b.position.y = 0.035; b.castShadow = true; g.add(b);
      s(new THREE.CylinderGeometry(0.01, 0.01, 0.012, 14), M('#d4af37', { m: 1, r: 0.2 }), 0, 0.076, 0);
      s(new THREE.CylinderGeometry(0.016, 0.016, 0.022, 18), M('#1c1d22', { r: 0.2 }), 0, 0.093, 0); break;
    }
    case 'hairbrush': {
      s(rbox(0.06, 0.02, 0.09, 0.02), M('#2a2a30', { r: 0.4 }), 0.05, 0.01, 0);
      s(rbox(0.11, 0.016, 0.026, 0.008), M('#2a2a30', { r: 0.4 }), -0.04, 0.008, 0);
      const bm = M('#e7e1d6', { r: 0.6 });
      for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) s(new THREE.CylinderGeometry(0.0025, 0.0025, 0.018, 6), bm, 0.035 + i * 0.01, 0.026, -0.03 + j * 0.012); break;
    }
    case 'pen': {
      const p = s(new THREE.CylinderGeometry(0.0055, 0.0055, 0.14, 14), M('#1f4fd1', { r: 0.3 }), 0, 0.0055, 0); p.rotation.z = Math.PI / 2;
      const tip = s(new THREE.ConeGeometry(0.0055, 0.018, 14), M('#c9ccd2', { m: 1, r: 0.3 }), 0.079, 0.0055, 0); tip.rotation.z = -Math.PI / 2;
      s(new THREE.BoxGeometry(0.04, 0.003, 0.004), M('#c9ccd2', { m: 1, r: 0.3 }), -0.045, 0.012, 0); break;
    }
    case 'usb': {
      s(rbox(0.05, 0.01, 0.018, 0.004), M('#e53935', { r: 0.35 }), 0, 0.005, 0);
      s(new THREE.BoxGeometry(0.014, 0.0045, 0.012), M('#c9ccd2', { m: 1, r: 0.25 }), 0.031, 0.005, 0); break;
    }
    case 'battery': {
      const b = s(new THREE.CylinderGeometry(0.007, 0.007, 0.05, 18), M('#1c1d22', { r: 0.3 }), 0, 0.007, 0); b.rotation.z = Math.PI / 2;
      const c = s(new THREE.CylinderGeometry(0.0072, 0.0072, 0.02, 18), M('#d4af37', { m: 0.9, r: 0.3 }), 0.015, 0.007, 0); c.rotation.z = Math.PI / 2;
      const n = s(new THREE.CylinderGeometry(0.0025, 0.0025, 0.003, 10), M('#c9ccd2', { m: 1 }), 0.026, 0.007, 0); n.rotation.z = Math.PI / 2; break;
    }
    case 'salt': {
      const gl = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transmission: 0.7, thickness: 0.02 });
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.06, 20), gl); b.position.y = 0.03; g.add(b);
      s(new THREE.CylinderGeometry(0.017, 0.019, 0.04, 20), M('#f5f5f2', { r: 0.95 }), 0, 0.02, 0);
      s(new THREE.SphereGeometry(0.02, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M('#c9ccd2', { m: 1, r: 0.25 }), 0, 0.06, 0); break;
    }
    case 'teabag': {
      s(rbox(0.05, 0.008, 0.06, 0.004), M('#e9dcc0', { r: 1 }), 0, 0.004, 0);
      s(new THREE.BoxGeometry(0.002, 0.002, 0.06), M('#f5f1e6'), 0, 0.009, -0.06);
      s(new THREE.BoxGeometry(0.022, 0.003, 0.016), M('#2e9e5b', { r: 0.7 }), 0, 0.009, -0.095); break;
    }
    case 'star': {
      const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.03 : 0.07, a = i / 10 * Math.PI * 2 + Math.PI / 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath();
      const st = s(new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.004, bevelSegments: 2 }), M('#f2c230', { r: 0.2, m: 1 }), 0, 0.012, 0); st.rotation.x = -Math.PI / 2; break;
    }
    case 'snowman': {
      const w = M('#fbfbf8', { r: 0.6 });
      s(new THREE.SphereGeometry(0.035, 24, 16), w, 0, 0.035, 0); s(new THREE.SphereGeometry(0.025, 24, 16), w, 0, 0.088, 0);
      s(new THREE.CylinderGeometry(0.02, 0.02, 0.025, 18), M('#1c1d22', { r: 0.4 }), 0, 0.123, 0); s(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 20), M('#1c1d22', { r: 0.4 }), 0, 0.111, 0);
      const n = s(new THREE.ConeGeometry(0.005, 0.02, 10), M('#ff8a1e'), 0, 0.09, 0.03); n.rotation.x = Math.PI / 2;
      const sc = s(new THREE.TorusGeometry(0.021, 0.006, 8, 20), M('#c62f3a', { r: 0.95 }), 0, 0.068, 0); sc.rotation.x = Math.PI / 2; break;
    }
    case 'soldier': {
      s(new THREE.CylinderGeometry(0.018, 0.02, 0.008, 18), M('#2e7d32', { r: 0.4 }), 0, 0.004, 0);
      for (const x of [-0.007, 0.007]) s(new THREE.CylinderGeometry(0.0065, 0.0065, 0.045, 10), M('#1c1d22', { r: 0.4 }), x, 0.03, 0);
      s(new THREE.CylinderGeometry(0.015, 0.015, 0.045, 14), M('#c62f3a', { r: 0.35 }), 0, 0.075, 0);
      s(new THREE.SphereGeometry(0.012, 14, 10), M('#f1c9a5', { r: 0.5 }), 0, 0.108, 0);
      s(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 14), M('#1c1d22', { r: 0.6 }), 0, 0.13, 0); break;
    }
    case 'brick': {
      s(rbox(0.064, 0.038, 0.032, 0.003), M('#e53935', { r: 0.3 }), 0, 0.019, 0);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) s(new THREE.CylinderGeometry(0.0055, 0.0055, 0.006, 14), M('#e53935', { r: 0.3 }), -0.024 + i * 0.016, 0.041, -0.008 + j * 0.016); break;
    }
    case 'notepad': {
      for (let i = 0; i < 6; i++) s(new THREE.BoxGeometry(0.075, 0.003, 0.075), M(i % 2 ? '#ffe14d' : '#ffd93a', { r: 0.9 }), 0, 0.0015 + i * 0.003, 0);
      s(new THREE.BoxGeometry(0.05, 0.001, 0.003), M('#5a5a5a'), -0.005, 0.0185, -0.015); break;
    }
    case 'lipbalm': {
      s(new THREE.CylinderGeometry(0.009, 0.009, 0.05, 16), M('#7fd0f0', { r: 0.35 }), 0, 0.025, 0);
      s(new THREE.CylinderGeometry(0.0092, 0.0092, 0.015, 16), M('#ffffff', { r: 0.35 }), 0, 0.057, 0); break;
    }
    case 'cupcake': {
      const w = s(new THREE.CylinderGeometry(0.03, 0.022, 0.035, 24), M('#e2c8a2', { r: 0.8 }), 0, 0.0175, 0);
      const ic = s(new THREE.SphereGeometry(0.034, 24, 16), M('#ffb6c8', { r: 0.5 }), 0, 0.045, 0); ic.scale.set(1, 0.75, 1);
      s(new THREE.SphereGeometry(0.009, 12, 8), M('#d0021b', { r: 0.2 }), 0, 0.075, 0); break;
    }
    case 'scissors': {
      const blade = M('#d8dde3', { m: 1, r: 0.2 }), hand = M('#e53935', { r: 0.35 });
      for (const sx of [-1, 1]) { const b = s(new THREE.BoxGeometry(0.09, 0.003, 0.009), blade, 0.04, 0.004 + (sx > 0 ? 0.003 : 0), 0); b.rotation.y = sx * 0.12; const h = s(new THREE.TorusGeometry(0.016, 0.005, 10, 22), hand, -0.025, 0.005, sx * 0.018); h.rotation.x = Math.PI / 2; } break;
    }
    case 'tape': {
      const r = s(new THREE.TorusGeometry(0.026, 0.009, 14, 32), new THREE.MeshPhysicalMaterial({ color: '#e8eef2', roughness: 0.15, transmission: 0.4, thickness: 0.01, clearcoat: 1 }), 0, 0.012, 0); r.rotation.x = Math.PI / 2; r.scale.set(1, 1, 1.3);
      const core = s(new THREE.CylinderGeometry(0.019, 0.019, 0.022, 24, 1, true), M('#c9a87a', { r: 0.9 }), 0, 0.012, 0); core.material.side = THREE.DoubleSide; break;
    }
    case 'present': {
      s(rbox(0.13, 0.1, 0.13, 0.008), M('#c62f3a', { r: 0.6 }), 0, 0.05, 0);
      const gold = M('#f2c230', { r: 0.35, m: 0.4 });
      s(new THREE.BoxGeometry(0.135, 0.102, 0.022), gold, 0, 0.05, 0); s(new THREE.BoxGeometry(0.022, 0.102, 0.135), gold, 0, 0.05, 0);
      for (const a of [0.6, -0.6]) { const l = s(new THREE.TorusGeometry(0.025, 0.008, 8, 16), gold, a * 0.04, 0.11, 0); l.rotation.y = Math.PI / 2; l.rotation.z = a; } break;
    }
    case 'bauble': {
      s(new THREE.SphereGeometry(0.06, 32, 20), M('#1f8f5a', { r: 0.08, m: 0.6 }), 0, 0.06, 0);
      s(new THREE.CylinderGeometry(0.014, 0.016, 0.02, 12), M('#d9b04a', { r: 0.3, m: 0.9 }), 0, 0.125, 0);
      const h = s(new THREE.TorusGeometry(0.008, 0.002, 6, 12), M('#d9b04a', { m: 0.9 }), 0, 0.14, 0); break;
    }
    case 'cookie': {
      s(new THREE.CylinderGeometry(0.05, 0.052, 0.014, 28), M('#c98a4b', { r: 0.9 }), 0, 0.007, 0);
      const ch = M('#4a2a17', { r: 0.8 });
      for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 0.012 + (i % 3) * 0.012; s(new THREE.SphereGeometry(0.006, 8, 6), ch, Math.cos(a) * r, 0.015, Math.sin(a) * r); } break;
    }
    case 'mug': {
      const red = M('#b8222f', { r: 0.35 });
      s(new THREE.CylinderGeometry(0.04, 0.036, 0.09, 24, 1, true), red, 0, 0.045, 0).material.side = THREE.DoubleSide;
      s(new THREE.CylinderGeometry(0.036, 0.036, 0.006, 24), red, 0, 0.003, 0);
      s(new THREE.CylinderGeometry(0.037, 0.037, 0.004, 24), M('#5a3420', { r: 0.4 }), 0, 0.075, 0);
      const h = s(new THREE.TorusGeometry(0.022, 0.007, 8, 16, Math.PI), red, 0.04, 0.047, 0); h.rotation.z = -Math.PI / 2; break;
    }
    case 'wallet': {
      s(rbox(0.11, 0.018, 0.085, 0.008), M('#6b3e22', { r: 0.7 }), 0, 0.009, 0);
      s(new THREE.BoxGeometry(0.1, 0.003, 0.002), M('#d9b04a', { m: 0.8 }), 0, 0.019, -0.035); break;
    }
    case 'earbuds': {
      const e = s(new THREE.CapsuleGeometry(0.022, 0.03, 8, 16), M('#f4f4f2', { r: 0.25 }), 0, 0.023, 0); e.rotation.z = Math.PI / 2; e.scale.set(1, 1, 0.62);
      s(new THREE.BoxGeometry(0.07, 0.001, 0.03), M('#c9c9c6'), 0, 0.03, 0);
      s(new THREE.SphereGeometry(0.003, 8, 6), M('#2ef2a2', { e: '#2ef2a2' }), 0.0, 0.023, 0.014); break;
    }
    case 'lipstick': {
      const b = s(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 16), M('#d4af37', { r: 0.2, m: 0.9 }), 0, 0.012, 0); b.rotation.z = Math.PI / 2;
      const t = s(new THREE.CylinderGeometry(0.009, 0.009, 0.03, 16), M('#c0122c', { r: 0.25 }), 0.038, 0.012, 0); t.rotation.z = Math.PI / 2;
      const tip = s(new THREE.SphereGeometry(0.009, 12, 8), M('#c0122c', { r: 0.25 }), 0.054, 0.014, 0); tip.scale.set(0.7, 1, 1); break;
    }
    case 'toothbrush': {
      const h = s(rbox(0.17, 0.012, 0.016, 0.005), M('#3aa0ff', { r: 0.3 }), 0, 0.006, 0);
      for (let i = 0; i < 6; i++) s(new THREE.BoxGeometry(0.006, 0.014, 0.012), M('#ffffff', { r: 0.9 }), 0.065 + i * 0.006 - 0.015, 0.018, 0); break;
    }
    case 'watch': {
      const gold = M('#d4af37', { r: 0.2, m: 0.95 });
      const band = s(new THREE.TorusGeometry(0.035, 0.008, 10, 28), M('#3b2416', { r: 0.6 }), 0, 0.008, 0); band.rotation.x = Math.PI / 2; band.scale.set(1, 1.3, 1);
      s(new THREE.CylinderGeometry(0.02, 0.02, 0.01, 24), gold, 0, 0.012, 0.035);
      s(new THREE.CylinderGeometry(0.016, 0.016, 0.002, 24), M('#f8f3e6', { r: 0.4 }), 0, 0.018, 0.035); break;
    }
    case 'candle': {
      s(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 18), M('#f5efe0', { r: 0.8 }), 0, 0.05, 0);
      s(new THREE.CylinderGeometry(0.034, 0.03, 0.01, 18), M('#d9b04a', { m: 0.8 }), 0, 0.005, 0);
      const f = s(new THREE.SphereGeometry(0.008, 10, 8), M('#ffb347', { e: '#ffb347', ei: 2 }), 0, 0.112, 0); f.scale.set(0.8, 1.8, 0.8); break;
    }
    case 'cracker': {
      const red = M('#c62f3a', { r: 0.4, m: 0.2 }), gold = M('#f2c230', { m: 0.6, r: 0.3 });
      const b = s(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 18), red, 0, 0.022, 0); b.rotation.z = Math.PI / 2;
      for (const sx of [-1, 1]) { const c = s(new THREE.CylinderGeometry(0.022, 0.012, 0.02, 18), gold, sx * 0.06, 0.022, 0); c.rotation.z = -sx * Math.PI / 2; const e = s(new THREE.CylinderGeometry(0.012, 0.024, 0.03, 18), red, sx * 0.085, 0.022, 0); e.rotation.z = -sx * Math.PI / 2; } break;
    }
    case 'spoon': {
      const si = M('#d8dde3', { r: 0.15, m: 1 });
      const h = s(rbox(0.13, 0.005, 0.012, 0.002), si, -0.02, 0.004, 0);
      const b = s(new THREE.SphereGeometry(0.022, 18, 10), si, 0.065, 0.006, 0); b.scale.set(1.3, 0.25, 0.9); break;
    }
    case 'pinecone': {
      const br = M('#7a4b2a', { r: 0.9 });
      for (let i = 0; i < 6; i++) { const r = 0.032 * Math.sin((i + 1) / 7 * Math.PI) + 0.008; for (let j = 0; j < 8; j++) { const a = j / 8 * 6.28 + i * 0.4; const sc = s(new THREE.ConeGeometry(0.012, 0.022, 6), br, Math.cos(a) * r, 0.015 + i * 0.014, Math.sin(a) * r); sc.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); } } break;
    }
    case 'dice': {
      s(rbox(0.045, 0.045, 0.045, 0.008), M('#f7f4ec', { r: 0.4 }), 0, 0.0225, 0);
      const d = M('#1c1d22');
      for (const [x, z] of [[0, 0], [-0.012, -0.012], [0.012, 0.012]]) s(new THREE.CylinderGeometry(0.004, 0.004, 0.002, 10), d, x, 0.046, z); break;
    }
    case 'book': {
      s(rbox(0.1, 0.022, 0.14, 0.004), M('#2f4f8f', { r: 0.7 }), 0, 0.011, 0);
      s(new THREE.BoxGeometry(0.094, 0.018, 0.134), M('#f3ecd8', { r: 0.9 }), 0.004, 0.011, 0);
      s(new THREE.BoxGeometry(0.006, 0.024, 0.08), M('#d4af37', { m: 0.7 }), 0.04, 0.011, 0); break;
    }
    case 'slipper': {
      const fl = M('#e9d8c8', { r: 1 });
      const sole = s(new THREE.CapsuleGeometry(0.035, 0.11, 6, 14), M('#8b5a3c', { r: 0.9 }), 0, 0.01, 0); sole.rotation.z = Math.PI / 2; sole.scale.set(0.25, 1, 1);
      const top = s(new THREE.SphereGeometry(0.045, 20, 12), fl, 0.03, 0.025, 0); top.scale.set(1.2, 0.6, 0.85);
      s(new THREE.SphereGeometry(0.02, 12, 8), M('#c62f3a', { r: 0.9 }), 0.07, 0.04, 0); break;
    }
    case 'chocolate': {
      s(rbox(0.12, 0.012, 0.06, 0.003), M('#5a2f1a', { r: 0.4 }), 0, 0.006, 0);
      s(rbox(0.07, 0.014, 0.062, 0.003), M('#7b1fa2', { r: 0.4, m: 0.2 }), -0.025, 0.007, 0);
      s(new THREE.BoxGeometry(0.004, 0.015, 0.063), M('#f2c230', { m: 0.6 }), 0.01, 0.007, 0); break;
    }
    case 'orange': {
      const o = s(new THREE.SphereGeometry(0.04, 28, 18), M('#ff8a1e', { r: 0.55 }), 0, 0.038, 0); o.scale.set(1, 0.88, 1);
      const l = s(new THREE.SphereGeometry(0.012, 10, 6), M('#2e9e5b', { r: 0.6 }), 0.008, 0.073, 0); l.scale.set(1.4, 0.3, 0.7); break;
    }
  }
  g.userData.kind = kind;
  return g;
}

// ---------- clutter that items blend into ----------
const CL = ['#e53935', '#ffd23f', '#2e9e5b', '#2f6fde', '#f2c230', '#b8692e', '#f5f5f5', '#8e44ad', '#ff8a1e', '#1c1d22'];
function clutter(p, R, x, y, z) {
  const c = CL[(R() * CL.length) | 0], c2 = CL[(R() * CL.length) | 0];
  const k = (R() * 9) | 0, sc = 0.8 + R() * 0.6;
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = R() * 6.28; g.scale.setScalar(sc); p.add(g);
  const a = (geo, m, xx, yy, zz) => add(g, geo, m, xx, yy, zz);
  if (k === 0) { a(rbox(0.16, 0.13, 0.16, 0.01), mat(c, { r: 0.5 }), 0, 0.065, 0); a(new THREE.BoxGeometry(0.03, 0.135, 0.165), mat(c2, { r: 0.4 }), 0, 0.066, 0); a(new THREE.BoxGeometry(0.165, 0.135, 0.03), mat(c2, { r: 0.4 }), 0, 0.066, 0); }
  else if (k === 1) { a(new THREE.SphereGeometry(0.05, 18, 14), mat(c, { r: 0.15, m: 0.6 }), 0, 0.05, 0); }
  else if (k === 2) { a(rbox(0.16, 0.03, 0.12, 0.005), mat(c), 0, 0.015, 0); a(rbox(0.14, 0.03, 0.11, 0.005), mat(c2), 0, 0.045, 0); }
  else if (k === 3) { a(new THREE.CylinderGeometry(0.035, 0.032, 0.09, 16), mat(c, { r: 0.3 }), 0, 0.045, 0); }
  else if (k === 4) { a(new THREE.ConeGeometry(0.035, 0.09, 10), mat('#6b4423', { r: 1 }), 0, 0.045, 0); }
  else if (k === 5) { a(rbox(0.07, 0.07, 0.07, 0.008), mat(c, { r: 0.5 }), 0, 0.035, 0); }
  else if (k === 6) { a(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 12), mat(c, { r: 0.6 }), 0, 0.06, 0); a(new THREE.SphereGeometry(0.012, 8, 8), mat('#ffb300', { e: '#ffb300', ei: 2 }), 0, 0.13, 0, false); }
  else if (k === 7) { a(new THREE.SphereGeometry(0.06, 16, 12), mat(c, { r: 0.9 }), 0, 0.06, 0); }
  else { a(new THREE.TorusKnotGeometry(0.03, 0.012, 40, 6), mat(c, { r: 0.8 }), 0, 0.05, 0); }
}
function scatter(p, R, list) { for (const [x1, x2, z1, z2, y, n] of list) for (let i = 0; i < n; i++) clutter(p, R, x1 + R() * (x2 - x1), y, z1 + R() * (z2 - z1)); }

function lightsString(p, x1, y1, z1, x2, y2, z2, n, R) {
  const cols = ['#ff4d4d', '#ffd23f', '#4dd2ff', '#7dff7a', '#ff8af0'];
  const bulbs = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, sag = Math.sin(t * Math.PI * 4) * 0.06;
    const m = new THREE.MeshStandardMaterial({ color: cols[i % 5], emissive: cols[i % 5], emissiveIntensity: 2 });
    const b = add(p, new THREE.SphereGeometry(0.03, 10, 8), m, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t - Math.abs(sag), z1 + (z2 - z1) * t, 0, false);
    b.userData.tw = R() * 6; bulbs.push(b);
  }
  return bulbs;
}

function windowPane(p, x, y, z, w, h, ry) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  const night = canvasTex(256, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b1636'); gr.addColorStop(1, '#3a5296'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; for (let i = 0; i < 80; i++) { c.globalAlpha = Math.random(); c.beginPath(); c.arc(Math.random() * W, Math.random() * H * 0.7, Math.random() * 2, 0, 7); c.fill(); } c.globalAlpha = 1; c.fillStyle = '#eef6ff'; c.beginPath(); c.moveTo(0, H); c.quadraticCurveTo(W * 0.3, H * 0.72, W * 0.6, H * 0.85); c.quadraticCurveTo(W * 0.85, H * 0.95, W, H * 0.8); c.lineTo(W, H); c.fill(); c.fillStyle = '#1b4d33'; for (const tx of [40, 90, 200]) { c.beginPath(); c.moveTo(tx, H * 0.82); c.lineTo(tx + 18, H * 0.55); c.lineTo(tx + 36, H * 0.82); c.fill(); } c.fillStyle = '#fff5cc'; c.beginPath(); c.arc(W * 0.78, H * 0.22, 16, 0, 7); c.fill(); });
  add(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: night }), 0, 0, 0, 0, false);
  const fr = mat('#f3ead8', { r: 0.6 });
  add(g, new THREE.BoxGeometry(w + 0.12, 0.08, 0.1), fr, 0, h / 2 + 0.02, 0.03); add(g, new THREE.BoxGeometry(w + 0.2, 0.08, 0.2), fr, 0, -h / 2 - 0.02, 0.06);
  add(g, new THREE.BoxGeometry(0.08, h, 0.1), fr, -w / 2 - 0.02, 0, 0.03); add(g, new THREE.BoxGeometry(0.08, h, 0.1), fr, w / 2 + 0.02, 0, 0.03);
  add(g, new THREE.BoxGeometry(0.04, h, 0.06), fr, 0, 0, 0.03); add(g, new THREE.BoxGeometry(w, 0.04, 0.06), fr, 0, 0, 0.03);
  return g;
}

function tree(p, x, z, h, R) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  add(g, new THREE.CylinderGeometry(0.08, 0.1, h * 0.15, 10), mat('#5a3214'), 0, h * 0.075, 0);
  add(g, new THREE.CylinderGeometry(0.28, 0.24, 0.22, 16), mat('#b5302a', { r: 0.5 }), 0, 0.11, 0);
  const needles = [mat('#1d6b3f', { r: 0.9 }), mat('#237a48', { r: 0.9 })];
  for (let i = 0; i < 4; i++) add(g, new THREE.ConeGeometry(h * 0.33 * (1 - i * 0.2), h * 0.36, 20), needles[i % 2], 0, h * 0.28 + i * h * 0.19, 0);
  const bulbs = [];
  const cols = ['#ff4d4d', '#ffd23f', '#4dd2ff', '#ff8af0', '#ffffff'];
  for (let i = 0; i < 46; i++) {
    const t = R(), yy = h * 0.2 + t * h * 0.68, rad = h * 0.31 * (1 - t * 0.85) + 0.02, a = R() * 6.28;
    const c = cols[i % 5];
    const b = add(g, new THREE.SphereGeometry(i % 3 ? 0.025 : 0.045, 10, 8), new THREE.MeshStandardMaterial({ color: c, emissive: i % 3 ? c : '#000', emissiveIntensity: i % 3 ? 2.4 : 0, metalness: i % 3 ? 0 : 0.7, roughness: 0.2 }), Math.cos(a) * rad, yy, Math.sin(a) * rad, 0, false);
    if (i % 3) { b.userData.tw = R() * 6; bulbs.push(b); }
  }
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.05 : 0.12, a = (i / 10) * Math.PI * 2 + Math.PI / 2; i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  add(g, new THREE.ExtrudeGeometry(star, { depth: 0.03, bevelEnabled: false }), mat('#ffd23f', { e: '#ffcc33', ei: 1.6 }), 0, h * 0.98, 0, 0, false);
  const lamp = new THREE.PointLight('#ffcf8a', 1.2, 4, 2); lamp.position.set(0, h * 0.6, 0.4); g.add(lamp);
  return bulbs;
}

// shell: floor, walls, ceiling
function shell(p, r, wallTex, floorTex, ceil = '#f7f1e6') {
  const { w, d, h } = r;
  const floor = add(p, new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.65 }), 0, 0, 0, 0, false); floor.rotation.x = -Math.PI / 2; floor.userData.surface = true;
  const wm = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9 });
  const walls = [[0, h / 2, -d / 2, 0, w], [0, h / 2, d / 2, Math.PI, w], [-w / 2, h / 2, 0, Math.PI / 2, d], [w / 2, h / 2, 0, -Math.PI / 2, d]];
  for (const [x, y, z, ry, len] of walls) { const m = add(p, new THREE.PlaneGeometry(len, h), wm, x, y, z, ry, false); m.userData.surface = true; }
  const c = add(p, new THREE.PlaneGeometry(w, d), mat(ceil, { r: 1 }), 0, h, 0, 0, false); c.rotation.x = Math.PI / 2;
  // skirting
  const sk = mat('#f3ead8', { r: 0.6 });
  add(p, new THREE.BoxGeometry(w, 0.1, 0.03), sk, 0, 0.05, -d / 2 + 0.015, 0, false); add(p, new THREE.BoxGeometry(w, 0.1, 0.03), sk, 0, 0.05, d / 2 - 0.015, 0, false);
  add(p, new THREE.BoxGeometry(0.03, 0.1, d), sk, -w / 2 + 0.015, 0.05, 0, 0, false); add(p, new THREE.BoxGeometry(0.03, 0.1, d), sk, w / 2 - 0.015, 0.05, 0, 0, false);
}
function ceilingLamp(p, h, color = '#ffd9a0', inten = 9) {
  add(p, new THREE.CylinderGeometry(0.22, 0.32, 0.18, 20, 1, true), mat('#f4e3c3', { r: 0.6, e: '#ffcf8a', ei: 0.4 }), 0, h - 0.35, 0, 0, false);
  add(p, new THREE.CylinderGeometry(0.01, 0.01, 0.25, 6), mat('#333'), 0, h - 0.13, 0, 0, false);
  const L = new THREE.PointLight(color, inten, 12, 1.6); L.position.set(0, h - 0.5, 0); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.002; L.shadow.radius = 4; p.add(L);
  return L;
}

// ---------- rooms ----------
function buildLiving(p, r, R, anim) {
  shell(p, r, paperTex('#f1dfc4', '#e6c9a0', 'diamond'), woodTex('#9b6236', '#6f4222'));
  const L = ceilingLamp(p, r.h, '#ffd2a0', 6);
  // fireplace on the back wall
  const fp = new THREE.Group(); p.add(fp);
  const brick = new THREE.MeshStandardMaterial({ map: brickTex(), roughness: 0.95 });
  add(fp, new THREE.BoxGeometry(1.8, 1.25, 0.5), brick, 0, 0.625, -2.75);
  add(fp, new THREE.BoxGeometry(2.1, 0.1, 0.65), mat('#e8dcc6', { r: 0.5 }), 0, 1.3, -2.7);
  add(fp, new THREE.BoxGeometry(0.9, 0.7, 0.3), mat('#1a0d06', { r: 1 }), 0, 0.42, -2.55, 0, false);
  for (let i = 0; i < 3; i++) { const lg = add(fp, new THREE.CylinderGeometry(0.05, 0.05, 0.6, 10), mat('#5a3214', { r: 1 }), 0, 0.14 + (i === 2 ? 0.08 : 0), -2.45 + (i - 1) * 0.06); lg.rotation.z = Math.PI / 2; lg.rotation.y = (i - 1) * 0.3; }
  const fire = [];
  for (let i = 0; i < 5; i++) { const f = add(fp, new THREE.ConeGeometry(0.09 + R() * 0.05, 0.3 + R() * 0.2, 8), mat(i % 2 ? '#ff9a1e' : '#e8481a', { e: i % 2 ? '#ff8a10' : '#d83a08', ei: 1.3 }), -0.25 + i * 0.12, 0.34, -2.45, 0, false); fire.push(f); }
  const fl = new THREE.PointLight('#ff8a3a', 4, 6, 1.8); fl.position.set(0, 0.5, -2.1); p.add(fl);
  anim.push((t) => { fl.intensity = 3.5 + Math.sin(t * 9) * 0.6 + Math.sin(t * 23) * 0.4; fire.forEach((f, i) => { f.scale.y = 0.85 + Math.sin(t * 10 + i * 2) * 0.2; }); });
  for (let i = 0; i < 3; i++) { const sg = new THREE.Group(); sg.position.set(-0.6 + i * 0.6, 1.05, -2.45); fp.add(sg); const c = ['#d42b2b', '#2e9e5b', '#2f6fde'][i]; add(sg, new THREE.CapsuleGeometry(0.07, 0.22, 6, 12), mat(c, { r: 1 }), 0, 0, 0); add(sg, new THREE.CapsuleGeometry(0.065, 0.1, 6, 12), mat(c, { r: 1 }), 0.07, -0.16, 0).rotation.z = Math.PI / 2; add(sg, new THREE.CylinderGeometry(0.08, 0.08, 0.07, 14), mat('#fff', { r: 1 }), 0, 0.15, 0); }
  for (const x of [-0.8, 0.8]) { add(fp, new THREE.CylinderGeometry(0.035, 0.035, 0.22, 12), mat('#f5efe0', { r: 0.6 }), x, 1.46, -2.72); add(fp, new THREE.SphereGeometry(0.02, 8, 6), mat('#ffcf6a', { e: '#ffb02e', ei: 3 }), x, 1.59, -2.72, 0, false); }
  // tree in the corner with presents
  const tg = new THREE.Group(); p.add(tg);
  const bulbs = tree(tg, -2.6, -2.0, 2.4, R);
  for (let i = 0; i < 7; i++) block(tg, 0.22 + R() * 0.2, 0.15 + R() * 0.18, 0.22 + R() * 0.2, CL[(R() * 8) | 0], -2.6 + (R() - 0.5) * 1.1, 0, -2.0 + (R() - 0.2) * 1.0, R() * 3, { r: 0.4 });
  // seating around a patterned rug
  F.rug(p, 0.3, 0.6, 3.2, 2.3, '#8f2f2a', '#f2c96a');
  F.sofa(p, 0.3, 2.2, Math.PI, '#b23a30', 2.4);
  F.armchair(p, 2.3, -1.3, -2.3, '#2e6b5a');
  F.armchair(p, -1.7, 0.4, Math.PI / 2 + 0.3, '#3a5a9a');
  F.coffeeTable(p, 0.3, 0.75);
  F.sideTable(p, -1.15, 2.4);
  F.bookcase(p, 3.28, -0.5, -Math.PI / 2, 1.5, 2.1, F.WOOD.walnut, R);
  F.floorLamp(p, -1.5, 2.6);
  F.plant(p, 3.0, -2.55, 1.1);
  F.plant(p, -3.1, 2.6, 0.9);
  windowPane(p, -3.49, 1.5, 0.6, 1.4, 1.2, Math.PI / 2);
  const s1 = lightsString(p, -3.4, 2.85, 2.9, 3.4, 2.85, 2.9, 40, R);
  scatter(p, R, [[-0.9, 0.9, -2.75, -2.6, 1.35, 6], [-0.1, 0.7, 0.6, 0.9, 0.45, 4], [-2.6, 2.6, -1.0, 1.4, 0.01, 10], [-1.35, -0.95, 2.25, 2.55, 0.58, 2]]);
  return { L, bulbs: [...bulbs, ...s1], cam: [0.3, 1.55, 0.2] };
}

function buildKitchen(p, r, R) {
  shell(p, r, paperTex('#e5f0da', '#cfe3bb', 'tile'), canvasTex(256, 256, (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#ece6d8' : '#3a3d48'; g.fillRect(x * 64, y * 64, 64, 64); } }, [6, 5]));
  const L = ceilingLamp(p, r.h, '#fff0d0', 8);
  // back wall: cabinets, sink under the window, stove, fridge
  F.counterRun(p, -1.24, -2.16, 0, 4);
  F.upperCabinets(p, -2.17, -2.33, 0, 1); F.upperCabinets(p, -0.0, -2.33, 0, 1);
  const sk = new THREE.Group(); p.add(sk);
  add(sk, new THREE.BoxGeometry(0.5, 0.04, 0.4), mat('#c9ced3', { m: 0.9, r: 0.2 }), -1.1, 0.87, -2.12, 0, false);
  const tap = add(sk, new THREE.TorusGeometry(0.1, 0.015, 8, 16, Math.PI), mat('#c9ced3', { m: 0.95, r: 0.15 }), -1.1, 1.0, -2.36); tap.rotation.y = Math.PI / 2;
  F.stove(p, 0.97, -2.14, 0);
  F.fridge(p, 2.45, -2.1, 0);
  windowPane(p, -1.1, 1.6, -2.49, 1.1, 0.75, 0);
  // dining table with a cloth, chairs and the turkey
  const tb = F.table(p, -0.5, 0.75, 1.7, 1.0, F.WOOD.oak, '#c0392b');
  F.chair(p, -0.95, 0.12, 0, F.WOOD.oak, '#2e9e5b'); F.chair(p, -0.05, 0.12, 0, F.WOOD.oak, '#2e9e5b');
  F.chair(p, -0.95, 1.38, Math.PI, F.WOOD.oak, '#2e9e5b'); F.chair(p, -0.05, 1.38, Math.PI, F.WOOD.oak, '#2e9e5b');
  add(tb, new THREE.CylinderGeometry(0.3, 0.3, 0.02, 24), mat('#f5f5f5', { r: 0.2 }), 0, 0.77, 0);
  const tk = add(tb, new THREE.SphereGeometry(0.2, 20, 14), mat('#c07a3a', { r: 0.45 }), 0, 0.88, 0); tk.scale.set(1.3, 0.7, 1);
  for (const x of [-0.45, 0.45]) { add(tb, new THREE.CylinderGeometry(0.13, 0.13, 0.015, 20), mat('#ffffff', { r: 0.2 }), x, 0.77, -0.3); add(tb, new THREE.CylinderGeometry(0.035, 0.03, 0.12, 12), mat('#cfeaff', { op: 0.6, r: 0.05 }), x + 0.15, 0.82, -0.25); }
  add(tb, new THREE.CylinderGeometry(0.04, 0.04, 0.22, 12), mat('#f5efe0'), 0.55, 0.86, 0.2); add(tb, new THREE.SphereGeometry(0.02, 8, 6), mat('#ffcf6a', { e: '#ffb02e', ei: 3 }), 0.55, 0.99, 0.2, 0, false);
  // open shelf on the left wall, clear of the door
  const sh = new THREE.Group(); p.add(sh);
  for (let i = 0; i < 2; i++) block(sh, 0.3, 0.03, 1.2, '#8a5a32', -2.85, 1.3 + i * 0.45, -0.7);
  F.plant(p, 2.6, 2.1, 0.9);
  const s1 = lightsString(p, -3, 2.75, -2.4, 3, 2.75, -2.4, 30, R);
  scatter(p, R, [[-2.9, -1.5, -2.35, -2, 0.91, 6], [-0.5, 0.2, -2.35, -2, 0.91, 3], [-2.95, -2.75, -1.25, -0.15, 1.33, 5], [-2.95, -2.75, -1.25, -0.15, 1.78, 5], [-1.2, 0.2, 0.4, 1.1, 0.78, 3], [-2.5, 2.5, -1.3, 2.2, 0.01, 6]]);
  return { L, bulbs: s1, cam: [1.4, 1.55, 1.2] };
}

function buildBed(p, r, R) {
  shell(p, r, paperTex('#e9dcf2', '#d8c3e8', 'stripe'), woodTex('#a77046', '#7a4a28'));
  const L = ceilingLamp(p, r.h, '#ffd9b0', 6);
  F.rug(p, 0, 0.5, 2.6, 1.8, '#c8a2d8', '#fff3dc');
  F.bed(p, 0, -1.4, 0, 1.6, 2.05, '#8e5ba8', F.WOOD.walnut);
  F.nightstand(p, -1.2, -2.2, 0); F.nightstand(p, 1.2, -2.2, 0);
  F.wardrobe(p, 2.66, 0.4, -Math.PI / 2, F.WOOD.oak, 1.3);
  F.dresser(p, -2.72, 1.1, Math.PI / 2, F.WOOD.white, 1.1);
  const mr = new THREE.Group(); p.add(mr);
  add(mr, new THREE.BoxGeometry(0.04, 0.8, 0.6), mat('#c9a227', { m: 0.8, r: 0.3 }), -2.97, 1.55, 1.1, 0, false);
  add(mr, new THREE.PlaneGeometry(0.52, 0.72), new THREE.MeshStandardMaterial({ color: '#d6e9f5', metalness: 1, roughness: 0.05 }), -2.945, 1.55, 1.1, Math.PI / 2, false);
  F.chair(p, 1.1, 1.6, -2.4, F.WOOD.white, '#f2b8c6');
  F.plant(p, -2.6, -2.1, 0.85);
  windowPane(p, -2.99, 1.5, -0.6, 1.1, 1.0, Math.PI / 2);
  for (const x of [-0.25, 0.25]) block(p, 0.12, 0.08, 0.28, '#ffb3c7', x, 0, -0.1, 0.2, { rad: 0.04, r: 1 });
  const s1 = lightsString(p, -3, 2.65, -2.4, 3, 2.65, -2.4, 30, R);
  scatter(p, R, [[-0.7, 0.7, -1.2, -0.5, 0.58, 4], [-1.35, -1.05, -2.3, -2.1, 0.56, 1], [1.05, 1.35, -2.3, -2.1, 0.56, 1], [-2.85, -2.6, 0.7, 1.5, 0.91, 5], [-2.4, 2.1, -0.2, 2.2, 0.01, 9]]);
  return { L, bulbs: s1, cam: [0, 1.55, 1.2] };
}

function buildKids(p, r, R) {
  shell(p, r, paperTex('#fff1c9', '#ffd98a', 'dot'), woodTex('#b77d4c', '#8a5530'));
  const L = ceilingLamp(p, r.h, '#fff0d0', 7);
  F.bed(p, -2.35, -1.35, 0, 0.95, 1.9, '#2f6fde', F.WOOD.white, true);
  F.nightstand(p, -1.55, -2.2, 0, F.WOOD.mint, true);
  // toy chest
  const tc = new THREE.Group(); tc.position.set(0.3, 0, -2.15); p.add(tc);
  block(tc, 1, 0.5, 0.55, '#d93a3a', 0, 0, 0, 0, { r: 0.4 }); block(tc, 1.04, 0.08, 0.58, '#b02a2a', 0, 0.5, 0, 0, { r: 0.4 });
  add(tc, new THREE.TorusGeometry(0.06, 0.012, 8, 16, Math.PI), mat('#f2c230', { m: 0.8 }), 0, 0.42, 0.28);
  F.bookcase(p, 1.75, -2.3, 0, 1.4, 1.5, F.WOOD.mint, R);
  // play tent in the corner
  const tn = new THREE.Group(); tn.position.set(-2.1, 0, 1.5); p.add(tn);
  const tent = add(tn, new THREE.ConeGeometry(0.75, 1.4, 4), mat('#ff8a5b', { r: 0.9 }), 0, 0.7, 0); tent.rotation.y = Math.PI / 4;
  add(tn, new THREE.PlaneGeometry(0.5, 0.7), mat('#ffd23f', { r: 1 }), 0, 0.35, 0.54, 0, false);
  for (let i = 0; i < 6; i++) { const c = ['#ff5a5a', '#ffd23f', '#4dd2ff', '#7dff7a'][i % 4]; add(tn, new THREE.ConeGeometry(0.05, 0.08, 3), mat(c), -0.3 + i * 0.12, 1.25 - Math.abs(i - 2.5) * 0.04, 0.3, 0, false).rotation.x = Math.PI; }
  // teddy
  const ted = new THREE.Group(); ted.position.set(-0.6, 0, -2.15); p.add(ted);
  const br = mat('#b07a48', { r: 1 });
  add(ted, new THREE.SphereGeometry(0.2, 18, 14), br, 0, 0.2, 0); add(ted, new THREE.SphereGeometry(0.14, 18, 14), br, 0, 0.48, 0);
  for (const x of [-0.1, 0.1]) add(ted, new THREE.SphereGeometry(0.05, 10, 8), br, x, 0.6, 0);
  for (const x of [-0.05, 0.05]) add(ted, new THREE.SphereGeometry(0.015, 8, 8), mat('#111'), x, 0.5, 0.13, 0, false);
  add(ted, new THREE.SphereGeometry(0.045, 10, 8), mat('#e8c9a0'), 0, 0.44, 0.12);
  // small table and chairs, rug and blocks
  F.rug(p, 0.4, 0.4, 2.4, 2.4, '#7ec8a8', '#fff3dc', true);
  F.table(p, 0.9, 0.9, 0.7, 0.7, F.WOOD.white, null, 0.5);
  const kc = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); g.scale.setScalar(0.7); block(g, 0.44, 0.05, 0.44, '#ffd23f', 0, 0.45, 0); block(g, 0.44, 0.4, 0.05, '#ffd23f', 0, 0.5, -0.2); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) block(g, 0.05, 0.45, 0.05, '#4dd2ff', a, 0, b); };
  kc(0.4, 0.9, Math.PI / 2); kc(1.4, 0.9, -Math.PI / 2);
  for (let i = 0; i < 9; i++) block(p, 0.12, 0.12, 0.12, CL[(R() * 9) | 0], -0.4 + (R() - 0.5) * 1.2, 0.005 + (i > 6 ? 0.12 : 0), 0.1 + (R() - 0.5) * 1.0, R() * 2, { r: 0.5 });
  windowPane(p, 2.99, 1.5, -0.4, 1.1, 1, -Math.PI / 2);
  const s1 = lightsString(p, -3, 2.65, -2.4, 3, 2.65, -2.4, 30, R);
  scatter(p, R, [[1.15, 2.35, -2.4, -2.2, 0.1, 6], [1.15, 2.35, -2.4, -2.2, 0.47, 5], [1.15, 2.35, -2.4, -2.2, 0.84, 5], [-0.1, 0.7, -2.3, -2.0, 0.59, 3], [0.7, 1.1, 0.7, 1.1, 0.51, 2], [-2.5, 2.5, -1, 2.2, 0.01, 8]]);
  return { L, bulbs: s1, cam: [0.4, 1.5, 1.0] };
}

function buildBath(p, r, R) {
  shell(p, r, paperTex('#d8f0ee', '#bfe2df', 'tile'), canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#e9f3f6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b9ccd4'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }, [8, 8]));
  const L = ceilingLamp(p, r.h, '#f4fbff', 7);
  // tub
  block(p, 1.7, 0.55, 0.8, '#ffffff', -1, 0, -1.55, 0, { rad: 0.15, r: 0.15 });
  add(p, new THREE.BoxGeometry(1.5, 0.05, 0.6), mat('#9fd8f0', { r: 0.05, op: 0.8 }), -1, 0.5, -1.55, 0, false);
  for (let i = 0; i < 9; i++) add(p, new THREE.SphereGeometry(0.08 + R() * 0.06, 12, 10), mat('#ffffff', { r: 0.3 }), -1.6 + R() * 1.2, 0.56, -1.8 + R() * 0.5);
  // sink + mirror
  block(p, 0.7, 0.85, 0.45, '#ffffff', 1.1, 0, -1.75, 0, { r: 0.2 }).userData.surface = true;
  add(p, new THREE.BoxGeometry(0.6, 0.8, 0.03), new THREE.MeshStandardMaterial({ color: '#cfe7f5', metalness: 1, roughness: 0.05 }), 1.1, 1.55, -1.98);
  // toilet
  block(p, 0.4, 0.42, 0.55, '#ffffff', 1.5, 0, 0.3, -Math.PI / 2, { rad: 0.12, r: 0.2 });
  block(p, 0.5, 0.45, 0.2, '#ffffff', 1.88, 0.35, 0.3, -Math.PI / 2, { rad: 0.06, r: 0.2 }).userData.surface = true;
  // towel rack + basket + shelf
  add(p, new THREE.CylinderGeometry(0.015, 0.015, 0.8, 8), mat('#c0c0c0', { m: 0.9, r: 0.2 }), -1.99, 1.2, 0.8).rotation.x = Math.PI / 2;
  block(p, 0.05, 0.6, 0.6, '#e57373', -1.96, 0.62, 0.8, 0, { r: 1 });
  add(p, new THREE.CylinderGeometry(0.25, 0.2, 0.5, 18), mat('#c7a77c', { r: 1 }), -1.5, 0.25, 1.5);
  block(p, 0.25, 0.03, 1, '#e0c590', 1.85, 1.4, -1, 0).userData.surface = true;
  scatter(p, R, [[0.85, 1.35, -1.9, -1.6, 0.87, 3], [1.75, 1.95, -1.4, -0.6, 1.43, 4], [-1.6, 1.5, -0.8, 1.6, 0.01, 6], [1.8, 1.95, 0.15, 0.45, 0.82, 2]]);
  return { L, bulbs: [], cam: [0, 1.5, 0.6] };
}

function buildAttic(p, r, R) {
  const { w, d, h } = r;
  const fl = add(p, new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: woodTex('#8a6a44', '#5e4428'), roughness: 0.9 }), 0, 0, 0, 0, false); fl.rotation.x = -Math.PI / 2; fl.userData.surface = true;
  const roofM = new THREE.MeshStandardMaterial({ map: woodTex('#b58f63', '#8a6a44'), roughness: 0.95, side: THREE.DoubleSide });
  const slope = Math.hypot(w / 2, h - 0.3);
  const ang = Math.atan2(h - 0.3, w / 2);
  const left = add(p, new THREE.PlaneGeometry(slope, d), roofM, -w / 4, (h + 0.3) / 2, 0, 0, false); left.rotation.set(0, Math.PI / 2, 0); left.rotateX(-(Math.PI / 2 - ang)); left.userData.surface = true;
  const right = add(p, new THREE.PlaneGeometry(slope, d), roofM, w / 4, (h + 0.3) / 2, 0, 0, false); right.rotation.set(0, -Math.PI / 2, 0); right.rotateX(-(Math.PI / 2 - ang)); right.userData.surface = true;
  const gable = new THREE.Shape(); gable.moveTo(-w / 2, 0); gable.lineTo(w / 2, 0); gable.lineTo(w / 2, 0.3); gable.lineTo(0, h); gable.lineTo(-w / 2, 0.3); gable.lineTo(-w / 2, 0);
  const gm = new THREE.MeshStandardMaterial({ map: woodTex('#a07a50', '#7a5a38'), roughness: 0.95 });
  const back = add(p, new THREE.ShapeGeometry(gable), gm, 0, 0, -d / 2, 0, false); back.userData.surface = true;
  const front = add(p, new THREE.ShapeGeometry(gable), gm, 0, 0, d / 2, Math.PI, false); front.userData.surface = true;
  for (let i = -2; i <= 2; i++) add(p, new THREE.BoxGeometry(0.14, 0.14, d), mat('#6b4423'), 0, h - 0.05, 0).position.x = 0;
  for (let z = -2.5; z <= 2.5; z += 1.25) { const b = add(p, new THREE.BoxGeometry(w * 0.9, 0.12, 0.12), mat('#6b4423'), 0, 1.6, z, 0); }
  // round window
  const win = add(p, new THREE.CircleGeometry(0.4, 32), new THREE.MeshBasicMaterial({ color: '#28407a' }), 0, 2.1, -d / 2 + 0.01, 0, false);
  add(p, new THREE.TorusGeometry(0.42, 0.05, 10, 32), mat('#e8d9bd'), 0, 2.1, -d / 2 + 0.03, 0, false);
  const moon = new THREE.SpotLight('#9fb8ff', 6, 8, 0.7, 0.6); moon.position.set(0, 2.1, -d / 2 + 0.2); moon.target.position.set(0, 0, 0.5); p.add(moon, moon.target);
  const L = new THREE.PointLight('#ffcf8a', 7, 9, 1.6); L.position.set(0.5, 2.1, 0.5); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.002; p.add(L);
  add(p, new THREE.SphereGeometry(0.06, 12, 10), mat('#fff3d0', { e: '#ffd9a0', ei: 3 }), 0.5, 2.2, 0.5, 0, false);
  // boxes, trunk, old chair, xmas boxes
  for (let i = 0; i < 9; i++) { const bw = 0.4 + R() * 0.35; block(p, bw, 0.3 + R() * 0.3, bw * (0.8 + R() * 0.4), ['#c9a77f', '#b89268', '#d4b48a'][i % 3], -2.6 + (i % 3) * 0.6 + R() * 0.2, i > 5 ? 0.55 : 0, -2.2 + ((i / 3) | 0) * 0.55, R() * 0.4, { r: 1 }).userData.surface = true; }
  block(p, 1.1, 0.55, 0.6, '#7a4a28', 2.2, 0, -2, 0, { r: 0.6 }).userData.surface = true;
  add(p, new THREE.BoxGeometry(1.12, 0.05, 0.62), mat('#c9a227', { m: 0.8, r: 0.3 }), 2.2, 0.5, -2);
  const ch = new THREE.Group(); ch.position.set(2.6, 0, 0.1); ch.rotation.y = -2.0; p.add(ch); block(ch, 0.5, 0.05, 0.5, '#8a5a32', 0, 0.45, 0); block(ch, 0.5, 0.6, 0.05, '#8a5a32', 0, 0.5, -0.22);
  for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) block(ch, 0.04, 0.45, 0.04, '#6b4423', a, 0, b);
  block(p, 0.7, 0.45, 0.5, '#2e7d32', -1.8, 0, 1.6, 0.3, { r: 0.6 }).userData.surface = true;
  add(p, new THREE.PlaneGeometry(0.5, 0.15), mat('#ffffff'), -1.8, 0.3, 1.86, 0.3, false);
  const s1 = lightsString(p, -1.5, 2.6, -2.95, 1.5, 2.6, -2.95, 24, R);
  scatter(p, R, [[-2.9, -1.2, -2.5, -1.5, 0.62, 6], [1.7, 2.7, -2.25, -1.75, 0.56, 4], [-2.1, -1.5, 1.4, 1.8, 0.46, 3], [-2.5, 2.5, -1, 2.6, 0.01, 12]]);
  return { L, bulbs: s1, cam: [0, 1.5, 0.9] };
}

function buildHall(p, r, R) {
  shell(p, r, paperTex('#e8e2f5', '#d4cbeb', 'stripe'), woodTex('#9b6236', '#6f4222'));
  const L = ceilingLamp(p, r.h, '#ffd9b0', 6);
  // runner down the middle
  F.rug(p, 0.3, 0, 1.3, 7.2, '#8f2f2a', '#f2c96a');
  // staircase along the left wall, climbing toward the attic door
  const st = new THREE.Group(); p.add(st);
  for (let i = 0; i < 12; i++) { const y = i * 0.2; block(st, 1.0, 0.2, 0.34, i % 2 ? '#8a5530' : '#a56b3a', -1.95, y, 1.3 - i * 0.34, 0, { r: 0.6 }); }
  add(st, new THREE.BoxGeometry(0.06, 0.06, 4.2), mat('#5a3418'), -1.42, 2.15, -0.6, 0, false).rotation.x = -0.53;
  for (let i = 0; i < 11; i++) add(st, new THREE.CylinderGeometry(0.018, 0.018, 0.9, 8), mat('#f3ead8'), -1.42, 0.65 + i * 0.2, 1.2 - i * 0.34);
  // coat rack between the two right-hand doors
  const cr = new THREE.Group(); cr.position.set(2.42, 0, 0.25); p.add(cr);
  add(cr, new THREE.BoxGeometry(0.06, 0.08, 1.0), mat('#6b4423'), 0, 1.75, 0, 0, false);
  for (let i = 0; i < 3; i++) block(cr, 0.16, 0.85, 0.36, ['#2f6fde', '#8e2f2a', '#3d3d3d'][i], -0.06, 0.85, -0.32 + i * 0.32, 0, { rad: 0.05, r: 1 });
  // bench with shoes by the front door
  const bn = new THREE.Group(); bn.position.set(-0.3, 0, -3.95); p.add(bn);
  block(bn, 1.0, 0.06, 0.38, '#8a5a32', 0, 0.42, 0); for (const x of [-0.42, 0.42]) block(bn, 0.06, 0.42, 0.34, '#6b4423', x, 0, 0);
  for (let i = 0; i < 3; i++) block(bn, 0.12, 0.1, 0.26, ['#3a2a1a', '#d42b2b', '#2f6fde'][i], -0.3 + i * 0.3, 0, 0.05, 0, { rad: 0.04 });
  // console + mirror, umbrella stand, plants
  const cs = new THREE.Group(); cs.position.set(2.3, 0, 3.3); p.add(cs);
  block(cs, 0.36, 0.05, 0.9, '#a56b3a', 0, 0.78, 0); for (const z of [-0.38, 0.38]) block(cs, 0.05, 0.78, 0.05, '#6b4423', 0.12, 0, z);
  add(cs, new THREE.CircleGeometry(0.32, 32), new THREE.MeshStandardMaterial({ color: '#d0e6f2', metalness: 1, roughness: 0.05 }), 0.17, 1.55, 0, -Math.PI / 2, false);
  add(cs, new THREE.TorusGeometry(0.33, 0.03, 8, 32), mat('#c9a227', { m: 0.8 }), 0.16, 1.55, 0, -Math.PI / 2, false);
  add(p, new THREE.CylinderGeometry(0.13, 0.13, 0.55, 16, 1, true), mat('#2b4a6b', { r: 0.5 }), 0.9, 0.27, -4.05);
  F.plant(p, 2.1, -4.05, 0.9); F.plant(p, -2.1, 3.9, 0.9);
  const s1 = lightsString(p, -2.4, 2.85, -4.4, 2.4, 2.85, -4.4, 24, R);
  scatter(p, R, [[2.2, 2.4, 3.0, 3.6, 0.83, 3], [-0.7, 0.1, -4.05, -3.85, 0.48, 2], [-1.0, 2.0, -3.4, 3.4, 0.01, 8]]);
  return { L, bulbs: s1, cam: [0.3, 1.55, 3.0] };
}

function buildGarden(p, r, R, anim) {
  // sky dome
  const sky = canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060c24'); gr.addColorStop(0.55, '#16285e'); gr.addColorStop(1, '#3b5296'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.globalAlpha = Math.random(); g.fillStyle = '#fff'; g.fillRect(Math.random() * w, Math.random() * h * 0.6, 1.5, 1.5); } g.globalAlpha = 1; g.fillStyle = '#fff6d6'; g.beginPath(); g.arc(w * 0.72, h * 0.22, 24, 0, 7); g.fill(); });
  sky.wrapS = THREE.ClampToEdgeWrapping; sky.repeat.set(1, 1);
  add(p, new THREE.SphereGeometry(40, 32, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide }), 0, 0, 0, 0, false);
  const ground = new THREE.PlaneGeometry(r.w * 2.4, r.d * 2.4, 60, 60);
  const pos = ground.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); const dd = Math.hypot(x, y); pos.setZ(i, dd > 4 ? Math.sin(x * 0.7) * Math.cos(y * 0.6) * 0.18 + Math.max(0, dd - 9) * 0.25 : 0); }
  ground.computeVertexNormals();
  const gm = add(p, ground, mat('#eef5ff', { r: 0.9 }), 0, 0, 0, 0, false); gm.rotation.x = -Math.PI / 2; gm.userData.surface = true;
  const L = new THREE.DirectionalLight('#b9c8ff', 1.4); L.position.set(6, 10, -4); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.camera.left = -10; L.shadow.camera.right = 10; L.shadow.camera.top = 10; L.shadow.camera.bottom = -10; L.shadow.bias = -0.001; p.add(L);
  // house facade behind with glowing windows
  block(p, 14, 4.5, 0.5, '#e8d9bd', 0, 0, -8, 0, { r: 0.9 });
  const roof = add(p, new THREE.ConeGeometry(10, 2.5, 4, 1), mat('#6b2620', { r: 0.8 }), 0, 5.7, -8.5, Math.PI / 4); roof.scale.set(1, 1, 0.35);
  for (const x of [-4.5, -1.5, 1.5, 4.5]) { add(p, new THREE.PlaneGeometry(1.3, 1.1), mat('#ffcf7a', { e: '#ffb84d', ei: 1.4 }), x, 2.6, -7.74, 0, false); const wl = new THREE.PointLight('#ffb84d', 1.5, 5, 2); wl.position.set(x, 2.4, -7); p.add(wl); }
  block(p, 1.1, 2.1, 0.1, '#5c2f18', 0, 0, -7.72);
  const bulbs = lightsString(p, -7, 4.4, -7.7, 7, 4.4, -7.7, 50, R);
  // trees
  const tb = [];
  for (const [x, z, h] of [[-6, -3, 3.4], [-6.5, 2, 2.6], [6, -2, 3], [6.8, 3, 3.6], [-3, 6, 2.4], [3.5, 6.5, 2.8]]) tb.push(...tree(p, x, z, h, R));
  // snowman
  const sm = new THREE.Group(); sm.position.set(-2.2, 0, -2.4); p.add(sm);
  const snowM = mat('#ffffff', { r: 0.8 });
  add(sm, new THREE.SphereGeometry(0.5, 24, 18), snowM, 0, 0.45, 0); add(sm, new THREE.SphereGeometry(0.36, 24, 18), snowM, 0, 1.1, 0); add(sm, new THREE.SphereGeometry(0.26, 24, 18), snowM, 0, 1.6, 0);
  add(sm, new THREE.ConeGeometry(0.05, 0.25, 10), mat('#ff8a1e'), 0, 1.6, 0.32).rotation.x = Math.PI / 2;
  for (const x of [-0.09, 0.09]) add(sm, new THREE.SphereGeometry(0.03, 8, 8), mat('#111'), x, 1.7, 0.23);
  add(sm, new THREE.CylinderGeometry(0.2, 0.2, 0.3, 18), mat('#1a1a1a'), 0, 1.95, 0); add(sm, new THREE.CylinderGeometry(0.3, 0.3, 0.03, 18), mat('#1a1a1a'), 0, 1.8, 0);
  add(sm, new THREE.TorusGeometry(0.3, 0.07, 8, 20), mat('#d42b2b', { r: 1 }), 0, 1.33, 0).rotation.x = Math.PI / 2;
  // shed, car, bench, sled, fence
  block(p, 2.2, 2, 1.8, '#7a5233', 5, 0, 4.5, -0.4, { r: 0.9 }).userData.surface = true;
  block(p, 2.4, 0.15, 2, '#f4fbff', 5, 2, 4.5, -0.4, { r: 0.9 }).userData.surface = true;
  const car = new THREE.Group(); car.position.set(-5, 0, 5.5); car.rotation.y = 0.5; p.add(car);
  block(car, 3.6, 0.8, 1.7, '#b8302a', 0, 0.35, 0, 0, { rad: 0.2, r: 0.3, m: 0.4 }); block(car, 2, 0.6, 1.5, '#a9cfee', -0.2, 1.1, 0, 0, { rad: 0.15, r: 0.05 });
  block(car, 2.1, 0.12, 1.6, '#f4fbff', -0.2, 1.7, 0, 0, { rad: 0.06 }).userData.surface = true;
  for (const x of [-1.2, 1.2]) for (const z of [-0.85, 0.85]) { const w = add(car, new THREE.CylinderGeometry(0.36, 0.36, 0.25, 18), mat('#1a1a1a'), x, 0.36, z); w.rotation.x = Math.PI / 2; }
  block(p, 1.6, 0.08, 0.5, '#7a4a28', 2.3, 0.45, -3, 0.3).userData.surface = true;
  for (const x of [-0.65, 0.65]) block(p, 0.08, 0.45, 0.45, '#3a3a3a', 2.3 + x * Math.cos(0.3), 0, -3 - x * Math.sin(0.3) * -1, 0.3);
  block(p, 1.1, 0.06, 0.45, '#c0392b', 1.6, 0.12, 2, -0.6, { r: 0.5 }).userData.surface = true;
  for (let i = -6; i <= 6; i++) { block(p, 0.1, 0.9, 0.06, '#a56b3a', i * 1.1, 0, 7.8, 0, { r: 0.9 }); }
  add(p, new THREE.BoxGeometry(14, 0.06, 0.05), mat('#a56b3a'), 0, 0.6, 7.8);
  // falling snow: real six-armed crystals in 4 designs, plus soft distant specks
  const groups = [];
  for (let v = 0; v < 5; v++) {
    const N = v < 4 ? 260 : 500, sg = new THREE.BufferGeometry(), sp = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { sp[i * 3] = (R() - 0.5) * 24; sp[i * 3 + 1] = R() * 10; sp[i * 3 + 2] = (R() - 0.5) * 24; }
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const tex = v < 4 ? new THREE.CanvasTexture(flakeCanvas(64, v))
      : canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
    tex.colorSpace = THREE.SRGBColorSpace;
    const pts = new THREE.Points(sg, new THREE.PointsMaterial({ size: v < 4 ? 0.2 + v * 0.03 : 0.06, map: tex, transparent: true, depthWrite: false, opacity: v < 4 ? 0.95 : 0.6 }));
    p.add(pts); groups.push([sg, N, v]);
  }
  anim.push((t, dt) => {
    for (const [sg, N, v] of groups) {
      const a = sg.attributes.position.array, sp = v < 4 ? 0.35 + v * 0.06 : 0.6;
      for (let i = 0; i < N; i++) { a[i * 3 + 1] -= dt * (sp + (i % 5) * 0.05); a[i * 3] += Math.sin(t * 0.8 + i) * dt * 0.18; a[i * 3 + 2] += Math.cos(t * 0.6 + i) * dt * 0.08; if (a[i * 3 + 1] < 0) a[i * 3 + 1] = 10; }
      sg.attributes.position.needsUpdate = true;
    }
  });
  scatter(p, R, [[-5, 5, -6, 6, 0.01, 18], [4.2, 5.8, 3.8, 5.2, 2.15, 4], [-5.8, -4.2, 5.2, 5.8, 1.82, 3]]);
  return { L, bulbs: [...bulbs, ...tb], cam: [0, 1.6, 1.5], outdoor: true };
}

// Doors on each wall: wall n/s/e/w, position along it, and the room it leads to.
const DOORS = {
  living: [{ wall: 's', at: -2.3, to: 'hall' }, { wall: 'e', at: 1.6, to: 'kitchen' }],
  kitchen: [{ wall: 'w', at: 1.4, to: 'living' }, { wall: 's', at: -1.6, to: 'garden', label: 'Back door' }],
  hall: [{ wall: 's', at: 0.3, to: 'living' }, { wall: 'n', at: 1.2, to: 'garden', label: 'Front door' }, { wall: 'n', at: -1.7, to: 'attic', label: 'Upstairs' }, { wall: 'e', at: 2.2, to: 'kids' }, { wall: 'e', at: -1.7, to: 'bed' }, { wall: 'w', at: 3.0, to: 'bath' }],
  bed: [{ wall: 's', at: 1.8, to: 'hall' }],
  kids: [{ wall: 's', at: 1.8, to: 'hall' }],
  bath: [{ wall: 's', at: 0.9, to: 'hall' }],
  attic: [{ wall: 's', at: 0.6, to: 'hall', label: 'Downstairs' }],
  garden: [{ wall: 'n', at: -2.2, to: 'hall', label: 'Front door' }, { wall: 'n', at: 2.2, to: 'kitchen', label: 'Back door' }],
};
const ROOM_NAME = Object.fromEntries(ROOM_LIST.map((r) => [r.id, r.name]));
// where a door sits in the room's own space, and which way is "into the room"
function doorPos(r, d) {
  const W = r.id === 'garden' ? 10 : r.w, D = r.id === 'garden' ? 12 : r.d;
  if (d.wall === 'n') return { x: d.at, z: -D / 2, nx: 0, nz: 1, ry: 0 };
  if (d.wall === 's') return { x: d.at, z: D / 2, nx: 0, nz: -1, ry: Math.PI };
  if (d.wall === 'w') return { x: -W / 2, z: d.at, nx: 1, nz: 0, ry: Math.PI / 2 };
  return { x: W / 2, z: d.at, nx: -1, nz: 0, ry: -Math.PI / 2 };
}
const doorLabel = (text) => canvasTex(512, 128, (g, w, h) => {
  g.fillStyle = 'rgba(12,20,52,.82)'; g.beginPath(); g.roundRect(8, 16, w - 16, 96, 48); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#fff'; g.font = '600 52px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text + '  →', w / 2, h / 2 + 2);
});
const glowTex = canvasTex(64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,214,150,.95)'); gr.addColorStop(1, 'rgba(255,190,110,.35)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
function buildDoor(p, r, d) {
  const q = doorPos(r, d), g = new THREE.Group();
  g.position.set(q.x + q.nx * 0.02, 0, q.z + q.nz * 0.02); g.rotation.y = q.ry; p.add(g);
  const fr = mat(r.id === 'garden' ? '#7a4a2a' : '#f3ead8', { r: 0.55 });
  const W = 1.0, H = 2.15;
  // warm light from the room behind
  const glow = add(g, new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true }), 0, H / 2, -0.01, 0, false);
  glow.userData.surface = false; glow.userData.door = d.to;
  // frame
  for (const x of [-W / 2 - 0.05, W / 2 + 0.05]) add(g, new THREE.BoxGeometry(0.1, H + 0.05, 0.14), fr, x, H / 2, 0, 0, false).userData.surface = false;
  add(g, new THREE.BoxGeometry(W + 0.3, 0.12, 0.16), fr, 0, H + 0.06, 0, 0, false).userData.surface = false;
  // open door leaf, swung in
  const leaf = add(g, rbox(W * 0.95, H - 0.04, 0.05, 0.015), mat(r.id === 'garden' ? '#9c2f2a' : '#c99b6d', { r: 0.6 }), 0, H / 2, 0, 0, false);
  leaf.geometry.translate(W * 0.475, 0, 0); leaf.position.x = -W * 0.475; leaf.rotation.y = -1.25; leaf.userData.surface = false;
  add(leaf, new THREE.SphereGeometry(0.035, 10, 8), mat('#e8b52e', { m: 0.9, r: 0.25 }), W * 0.85, -0.05, 0.05, 0, false);
  if (r.id === 'garden' || d.label === 'Front door') { // wreath
    const w = add(g, new THREE.TorusGeometry(0.2, 0.06, 10, 24), mat('#1f6b3f', { r: 0.9 }), 0, H + 0.45, 0.06, 0, false); w.userData.surface = false;
  }
  const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: doorLabel(d.label || ROOM_NAME[d.to]), transparent: true, depthWrite: false }));
  lab.scale.set(1.05, 0.26, 1); lab.position.set(0, H + 0.32, 0.1); g.add(lab);
  return { x: q.x, z: q.z, nx: q.nx, nz: q.nz, to: d.to };
}

// extra detail on every indoor room: crown moulding, chair rail, framed pictures, garland with lights, warm sconces
const ART = ['winter', 'cabin', 'stars', 'tree', 'moon'];
const artTex = (kind) => canvasTex(256, 192, (g, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h);
  const pal = { winter: ['#9cc5e8', '#e9f3fb'], cabin: ['#1b2a55', '#5b78b8'], stars: ['#0c1433', '#2f3f7a'], tree: ['#f7e1c4', '#f2c99a'], moon: ['#22184a', '#7a5fa8'] }[kind];
  sky.addColorStop(0, pal[0]); sky.addColorStop(1, pal[1]); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * 0.35, h * 0.62, w * 0.7, h * 0.8); g.quadraticCurveTo(w * 0.9, h * 0.88, w, h * 0.74); g.lineTo(w, h); g.fill();
  g.fillStyle = kind === 'tree' ? '#2b7a4a' : '#1e4d36';
  for (const [x, s] of [[40, 1], [70, 0.7], [190, 1.2], [220, 0.8]]) { g.beginPath(); g.moveTo(x - 18 * s, h * 0.86); g.lineTo(x, h * 0.86 - 60 * s); g.lineTo(x + 18 * s, h * 0.86); g.fill(); }
  if (kind === 'cabin') { g.fillStyle = '#6b3b22'; g.fillRect(110, 110, 50, 34); g.fillStyle = '#ffd27a'; g.fillRect(126, 120, 14, 12); g.fillStyle = '#4a2716'; g.beginPath(); g.moveTo(104, 112); g.lineTo(135, 88); g.lineTo(166, 112); g.fill(); }
  if (kind === 'stars' || kind === 'moon') { g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect((i * 53) % w, (i * 31) % (h * 0.55), 2, 2); g.fillStyle = '#fff4c8'; g.beginPath(); g.arc(w * 0.75, h * 0.25, 18, 0, 7); g.fill(); }
});
function dress(p, r, R, doors) {
  const { w, d, h } = r;
  const trim = mat('#f6efe2', { r: 0.5 });
  // crown moulding + chair rail on all four walls
  for (const [x, z, len, ry] of [[0, -d / 2, w, 0], [0, d / 2, w, 0], [-w / 2, 0, d, Math.PI / 2], [w / 2, 0, d, Math.PI / 2]]) {
    add(p, new THREE.BoxGeometry(len, 0.1, 0.07), trim, x, h - 0.05, z, ry, false).userData.surface = false;
    add(p, new THREE.BoxGeometry(len, 0.04, 0.035), trim, x, 0.92, z, ry, false).userData.surface = false;
  }
  // garland with twinkling lights along the top of the back wall
  const gar = [];
  const n = Math.round(w * 4);
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = -w / 2 + 0.2 + t * (w - 0.4), y = h - 0.22 - Math.sin(t * Math.PI * 3) ** 2 * 0.16;
    add(p, new THREE.SphereGeometry(0.06, 8, 6), mat(i % 2 ? '#1f6b3f' : '#23784a', { r: 0.95 }), x, y, -d / 2 + 0.08, 0, false).userData.surface = false;
    if (i % 2 === 0) { const c = ['#ff5a5a', '#ffd25a', '#7fdcff', '#9dff8a'][(i / 2) % 4]; const b = add(p, new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2 }), x, y - 0.05, -d / 2 + 0.13, 0, false); b.userData.tw = R() * 6; b.userData.surface = false; gar.push(b); }
  }
  // two framed pictures, high on the side walls, away from doors
  const free = (wall, at) => !doors.some((dd) => dd.wall === wall && Math.abs(dd.at - at) < 1.1);
  let k = 0;
  for (const [wall, at] of [['w', -d / 4], ['e', d / 4], ['w', d / 4], ['e', -d / 4]]) {
    if (k >= 2 || !free(wall, at)) continue;
    const x = wall === 'w' ? -w / 2 + 0.03 : w / 2 - 0.03, ry = wall === 'w' ? Math.PI / 2 : -Math.PI / 2;
    const fg = new THREE.Group(); fg.position.set(x, 1.85, at); fg.rotation.y = ry; p.add(fg);
    add(fg, new THREE.BoxGeometry(0.78, 0.6, 0.04), mat('#7a4f2a', { r: 0.5 }), 0, 0, 0, 0, false);
    add(fg, new THREE.PlaneGeometry(0.66, 0.48), new THREE.MeshStandardMaterial({ map: artTex(ART[(R() * ART.length) | 0]), roughness: 0.8 }), 0, 0, 0.022, 0, false);
    k++;
  }
  // gallery: small frames (and a clock) at eye level so a hidden picture frame or clock blends in
  if (r.id !== 'attic') {
    const gal = { kids: 6, living: 4, bed: 4, hall: 4, kitchen: 2, bath: 1 }[r.id] || 2;
    for (let i = 0; i < gal; i++) {
      const wall = ['n', 'e', 'w'][i % 3];
      const at = (i % 2 ? 1 : -1) * (0.4 + (i * 0.37) % 1.2);
      if (!free(wall, at)) continue;
      const x = wall === 'w' ? -w / 2 + 0.02 : wall === 'e' ? w / 2 - 0.02 : at, z = wall === 'n' ? -d / 2 + 0.02 : at;
      const ry = wall === 'w' ? Math.PI / 2 : wall === 'e' ? -Math.PI / 2 : 0;
      const kind = r.id === 'kitchen' && i === 0 ? 'clock' : 'frame';
      const it = makeItem(kind); it.scale.setScalar(1.15 * (0.85 + R() * 0.3)); it.position.set(x, 1.35 + R() * 0.45, z); it.rotation.set(Math.PI / 2, ry, 0, 'YXZ');
      it.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.userData.surface = false; } }); p.add(it);
    }
  }
  // warm wall sconces either side of the room (soft fill light, no shadows)
  for (const sx of [-1, 1]) {
    const x = sx * (w / 2 - 0.06), z = -d / 4;
    add(p, new THREE.SphereGeometry(0.08, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#fff3dc', { e: '#ffcf8a', ei: 1.4 }), x, 2.0, z, 0, false).rotation.z = sx * Math.PI / 2;
    const L = new THREE.PointLight('#ffc98a', 1.6, 5, 2); L.position.set(x - sx * 0.3, 2.0, z); p.add(L);
  }
  return gar;
}

const BUILDERS = { living: buildLiving, kitchen: buildKitchen, bed: buildBed, kids: buildKids, bath: buildBath, attic: buildAttic, hall: buildHall, garden: buildGarden };

// ---------- engine ----------
let renderer, scene, camera, canvas, rooms = {}, current = null, itemLayer, fxLayer, anim = [], onTapCb;
let yaw = 0, pitch = -0.1, fov = 80, targetFov = 80, baseFov = 80, zoomed = false;
let tYaw = 0, tPitch = -0.1, eyeH = 1.55, bob = 0, auto = null, doorLock = 0, onDoorCb = null;
const pos = new THREE.Vector3(), vel = new THREE.Vector3(), move = { x: 0, y: 0 }, keys = {};
let walkTaps = false;
let ghost = null, ghostKind = null, aim = null, aimLock = null, ghostRing = null;
export function setHolding(kind) {
  if (kind === ghostKind) return;
  if (ghost) { scene.remove(ghost); ghost = null; }
  ghostKind = kind; aim = null; aimLock = null;
  if (!kind) return;
  ghost = makeItem(kind); ghost.scale.setScalar(1.35);
  ghost.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.75; m.material.emissive = new THREE.Color('#ffcf33'); m.material.emissiveIntensity = 0.35; m.castShadow = false; } });
  ghostRing = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 32), new THREE.MeshBasicMaterial({ color: '#ffcf33', transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
  ghostRing.rotation.x = -Math.PI / 2; ghostRing.position.y = 0.01; ghost.add(ghostRing);
  scene.add(ghost);
}
export function getAim() { return aimLock || aim; }
export function aimIsWall() { const a = aimLock || aim; return !!(a && a.wall); }
export function clearAimLock() { aimLock = null; }
function surfaceHit(nx, ny) {
  v2.set(nx, ny); ray.setFromCamera(v2, camera);
  const rm = rooms[current];
  const hit = ray.intersectObjects(rm.group.children, true).find((h2) => h2.object.isMesh && h2.object.type !== 'Points' && !h2.object.userData.door && h2.object.userData.surface !== false);
  if (!hit || hit.distance > 9) return null;
  const n = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
  const wall = n.y < 0.5, pt = hit.point.clone();
  pt.addScaledVector(n, wall ? 0.006 : 0);
  return { room: current, point: pt, normal: n, wall, yaw: Math.atan2(n.x, n.z) };
}
function updateGhost(t) {
  if (!ghost) return;
  aim = surfaceHit(0, 0);
  const a = aimLock && aimLock.room === current ? aimLock : aim;
  ghost.visible = !!a;
  if (!a) return;
  const onWall = a.wall && WALL_ITEMS.has(ghostKind), badWall = a.wall && !WALL_ITEMS.has(ghostKind);
  ghost.position.lerp(a.point, ghost.userData.placed ? 0.35 : 1); ghost.userData.placed = true;
  if (onWall) { ghost.rotation.set(Math.PI / 2, a.yaw, 0, 'YXZ'); ghostRing.visible = false; }
  else { ghost.rotation.set(0, t * 1.2, 0, 'YXZ'); ghost.position.y = a.point.y + 0.04 + Math.sin(t * 4) * 0.02; ghostRing.visible = !badWall; ghostRing.scale.setScalar(1 + Math.sin(t * 5) * 0.12); ghostRing.position.y = -0.03 - Math.sin(t * 4) * 0.02; }
  if (ghost.userData.bad !== badWall) { ghost.userData.bad = badWall; ghost.traverse((m) => { if (m.isMesh && m !== ghostRing) { m.material.emissive.set(badWall ? '#ff2b4f' : '#ffcf33'); m.material.opacity = badWall ? 0.45 : 0.75; } }); }
}
export function setWalkTaps(v) { walkTaps = v; }
export function setMove(x, y) { move.x = x; move.y = y; if (x || y) { auto = null; aimLock = null; } }
export function onDoor(cb) { onDoorCb = cb; }
function resolve(rm) {
  const W = rm.id === 'garden' ? 9.6 : rm.w / 2 - 0.3, D = rm.id === 'garden' ? 9.6 : rm.d / 2 - 0.3;
  pos.x = Math.max(-W, Math.min(W, pos.x)); pos.z = Math.max(-D, Math.min(D, pos.z));
  for (const o of rm.obstacles) {
    if (pos.x > o.x1 && pos.x < o.x2 && pos.z > o.z1 && pos.z < o.z2) {
      const dx1 = pos.x - o.x1, dx2 = o.x2 - pos.x, dz1 = pos.z - o.z1, dz2 = o.z2 - pos.z, m = Math.min(dx1, dx2, dz1, dz2);
      if (m === dx1) pos.x = o.x1; else if (m === dx2) pos.x = o.x2; else if (m === dz1) pos.z = o.z1; else pos.z = o.z2;
    }
  }
}
function placeCam(dt) {
  const rm = rooms[current]; if (!rm) return;
  camera.position.set(rm.cx + pos.x, eyeH + Math.sin(bob) * 0.028, pos.z);
}
function stepMove(dt) {
  const rm = rooms[current]; if (!rm) return;
  let mx = move.x + ((keys.d || keys.arrowright) ? 1 : 0) - ((keys.a || keys.arrowleft) ? 1 : 0);
  let my = move.y + ((keys.w || keys.arrowup) ? 1 : 0) - ((keys.s || keys.arrowdown) ? 1 : 0);
  if (auto) { const dx = auto.x - pos.x, dz = auto.z - pos.z, dd = Math.hypot(dx, dz); if (dd < 0.15) auto = null; else { const f = Math.min(1, dd); const sin = Math.sin(yaw), cos = Math.cos(yaw); mx = (dx * cos - dz * sin) / dd * f; my = -(dx * sin + dz * cos) / dd * f; } }
  const len = Math.hypot(mx, my); if (len > 1) { mx /= len; my /= len; }
  const speed = 2.4, sin = Math.sin(yaw), cos = Math.cos(yaw);
  const wx = (mx * cos - my * sin) * speed, wz = (-mx * sin - my * cos) * speed;
  vel.x += (wx - vel.x) * Math.min(1, dt * 9); vel.z += (wz - vel.z) * Math.min(1, dt * 9);
  pos.x += vel.x * dt; pos.z += vel.z * dt; resolve(rm);
  const sp = Math.hypot(vel.x, vel.z); bob += sp * dt * 5.5; if (sp < 0.05) bob += (Math.round(bob / Math.PI) * Math.PI - bob) * Math.min(1, dt * 6);
  doorLock = Math.max(0, doorLock - dt);
  if (!doorLock && onDoorCb) for (const d of rm.doors) if (Math.hypot(pos.x - d.x, pos.z - d.z) < 0.75) { doorLock = 2; onDoorCb(d.to, current); break; }
}
const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();

export function initScene(container, { onTap }) {
  onTapCb = onTap;
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  canvas = renderer.domElement; container.appendChild(canvas);
  scene = new THREE.Scene(); scene.background = new THREE.Color('#0a1230');
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
  scene.add(new THREE.HemisphereLight('#ffe9cc', '#3a2a40', 0.55));
  camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 120);
  for (const r of ROOM_LIST) {
    const g = new THREE.Group(); g.position.x = r.cx; g.visible = false; scene.add(g);
    const info = BUILDERS[r.id](g, r, rng(r.cx + 11), anim);
    const rr = rng(r.cx + 99);
    const extra = r.id === 'garden' ? [] : dress(g, r, rr, DOORS[r.id]);
    const doors = DOORS[r.id].map((d) => buildDoor(g, r, d));
    g.traverse((o) => { if (o.isMesh && o.userData.surface === undefined) o.userData.surface = true; });
    if (info.L) info.L.castShadow = false;
    rooms[r.id] = { ...r, group: g, ...info, bulbs: [...(info.bulbs || []), ...extra], doors, obstacles: obstaclesOf(g, r) };
    lived(rooms[r.id]);
  }
  itemLayer = new THREE.Group(); fxLayer = new THREE.Group(); scene.add(itemLayer, fxLayer);
  resize(); addEventListener('resize', resize); new ResizeObserver(resize).observe(container);
  bindInput(container);
  let last = performance.now();
  renderer.setAnimationLoop((now) => {
    const t = now / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
    fov += (targetFov - fov) * 0.2; camera.fov = fov; camera.updateProjectionMatrix();
    stepMove(dt);
    yaw += (tYaw - yaw) * Math.min(1, dt * 16); pitch += (tPitch - pitch) * Math.min(1, dt * 16);
    placeCam(dt);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    camera.updateMatrixWorld(); updateGhost(t);
    const rm = rooms[current];
    if (rm) for (const b of rm.bulbs) b.material.emissiveIntensity = 1.2 + Math.sin(t * 2.5 + b.userData.tw) * 1.1;
    for (const f of anim) f(t, dt);
    for (const it of itemLayer.children) { if (it.userData.pulse) { const s = 1 + Math.sin(t * 5) * 0.08; it.userData.ring && it.userData.ring.scale.setScalar(0.34 + Math.sin(t * 4) * 0.05); it.scale.setScalar(it.userData.base * s); } if (it.userData.pop) { it.userData.pop -= dt; it.position.y += dt * 0.6; it.rotation.y += dt * 8; if (it.userData.pop <= 0) { it.userData.pop = 0; } } }
    for (const f of [...fxLayer.children]) { f.userData.life -= dt; f.scale.multiplyScalar(1 + dt * 1.5); f.material.opacity = Math.max(0, f.userData.life); if (f.userData.life <= 0) fxLayer.remove(f); }
    renderer.render(scene, camera);
  });
}
// big furniture you can't walk through, as rectangles on the floor (room space)
function obstaclesOf(g, r) {
  const out = [], box = new THREE.Box3(), inv = new THREE.Matrix4();
  g.updateMatrixWorld(true); inv.copy(g.matrixWorld).invert();
  for (const ch of g.children) {
    if (ch.isLight || ch.isSprite || ch.type === 'Points') continue;
    if (ch.isMesh && ch.geometry.type === 'PlaneGeometry') continue;
    box.setFromObject(ch).applyMatrix4(inv);
    if (box.isEmpty()) continue;
    const sx = box.max.x - box.min.x, sz = box.max.z - box.min.z, sy = box.max.y - box.min.y;
    if (box.min.y > 1.1 || sy < 0.28 || box.max.y < 0.3) continue;      // up high, flat, or tiny
    if (sx > r.w * 0.85 || sz > r.d * 0.85 || (sx < 0.12 && sz < 0.12)) continue; // walls/trim, or very thin
    out.push({ x1: box.min.x - 0.22, x2: box.max.x + 0.22, z1: box.min.z - 0.22, z2: box.max.z + 0.22 });
  }
  return out;
}
function resize() {
  const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false); canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  camera.aspect = w / h; baseFov = w < h ? 84 : 66; if (!zoomed) targetFov = baseFov; camera.updateProjectionMatrix();
}
export function currentRoom() { return current; }
export function goRoom(id, from) {
  const rm = rooms[id]; if (!rm) return;
  for (const r of Object.values(rooms)) { r.group.visible = r.id === id; if (r.L) r.L.castShadow = r.id === id; }
  current = id;
  const dIn = from && rm.doors.find((d) => d.to === from);
  if (dIn) { pos.set(dIn.x + dIn.nx * 0.9, 0, dIn.z + dIn.nz * 0.9); yaw = Math.atan2(-dIn.nx, -dIn.nz); }
  else { pos.set(rm.cam[0], 0, rm.cam[2]); yaw = 0; }
  eyeH = rm.cam[1]; resolve(rm); tYaw = yaw;
  pitch = tPitch = -0.08; targetFov = baseFov; zoomed = false; vel.set(0, 0, 0); auto = null; doorLock = 0.6;
  placeCam(0);
  scene.background = new THREE.Color(rm.outdoor ? '#060c24' : '#0a1230');
  for (const it of itemLayer.children) it.visible = it.userData.room === id;
}

function bindInput(el) {
  const ptrs = new Map(); let g = null, lastTap = 0;
  el.addEventListener('pointerdown', (e) => {
    el.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) g = { mode: 'tap', sx: e.clientX, sy: e.clientY, t: performance.now(), yaw: tYaw, pitch: tPitch };
    else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; g = { mode: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), fov: targetFov }; }
  });
  el.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId) || !g) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (g.mode === 'pinch' && ptrs.size >= 2) { const [a, b] = [...ptrs.values()]; targetFov = Math.max(22, Math.min(baseFov, g.fov * g.d / Math.hypot(a.x - b.x, a.y - b.y))); zoomed = targetFov < baseFov - 1; return; }
    const dx = e.clientX - g.sx, dy = e.clientY - g.sy;
    if (g.mode === 'tap' && Math.hypot(dx, dy) > 8) g.mode = 'look';
    if (g.mode === 'look') { const k = (fov / 80) * 0.006; tYaw = g.yaw + dx * k; tPitch = Math.max(-1.35, Math.min(1.2, g.pitch + dy * k)); }
  });
  const end = (e) => {
    if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId);
    if (g && g.mode === 'tap' && ptrs.size === 0 && performance.now() - g.t < 450) {
      const now = performance.now();
      if (now - lastTap < 280) { zoomed = !zoomed; targetFov = zoomed ? baseFov * 0.5 : baseFov; lastTap = 0; }
      else { lastTap = now; const r = el.getBoundingClientRect(); tapAt(e.clientX - r.left, e.clientY - r.top, r.width, r.height); }
    }
    if (ptrs.size === 0) g = null; else { const [p] = [...ptrs.values()]; g = { mode: 'look', sx: p.x, sy: p.y, yaw: tYaw, pitch: tPitch }; }
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; keys[e.key.toLowerCase()] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  el.addEventListener('wheel', (e) => { e.preventDefault(); targetFov = Math.max(22, Math.min(baseFov, targetFov * (e.deltaY > 0 ? 1.1 : 0.9))); zoomed = targetFov < baseFov - 1; }, { passive: false });
}
function tapAt(x, y, w, h) {
  if (ghostKind) {
    const dhit = (() => { v2.set((x / w) * 2 - 1, -(y / h) * 2 + 1); ray.setFromCamera(v2, camera); return ray.intersectObjects(rooms[current].group.children, true).find((h2) => h2.object.userData.door); })();
    if (dhit) { const d = rooms[current].doors.find((dd) => dd.to === dhit.object.userData.door); if (d) auto = { x: d.x + d.nx * 0.1, z: d.z + d.nz * 0.1 }; return; }
    const sh = surfaceHit((x / w) * 2 - 1, -(y / h) * 2 + 1); if (sh) { aimLock = sh; onTapCb({ room: current, point: sh.point, preview: true }); } return;
  }
  v2.set((x / w) * 2 - 1, -(y / h) * 2 + 1);
  ray.setFromCamera(v2, camera);
  const rm = rooms[current];
  const dh = ray.intersectObjects(rm.group.children, true).find((h2) => h2.object.userData.door);
  const vis0 = itemLayer.children.filter((i) => i.visible && !i.userData.found);
  if (dh && !ray.intersectObjects(vis0, true).length) { const d = rm.doors.find((dd) => dd.to === dh.object.userData.door); if (d) auto = { x: d.x + d.nx * 0.1, z: d.z + d.nz * 0.1 }; return; }
  const vis = vis0;
  const hitItem = ray.intersectObjects(vis, true)[0];
  if (hitItem) { let o = hitItem.object; while (o.parent !== itemLayer) o = o.parent; onTapCb({ room: current, point: o.position.clone(), item: o.userData.owner }); return; }
  const hit = ray.intersectObjects(rooms[current].group.children, true).find((h2) => h2.object.userData.surface !== false && h2.object.isMesh && h2.object.type !== 'Points');
  if (!hit) return;
  const n = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
  const pt = hit.point.clone();
  if (n.y < 0.5) pt.addScaledVector(n, 0.09); // on walls, sit just in front
  const floorFar = n.y > 0.8 && pt.y < 0.05 && Math.hypot(pt.x - camera.position.x, pt.z - camera.position.z) > 1.6;
  if (floorFar && walkTaps) { auto = { x: pt.x - rm.cx, z: pt.z }; return; }
  onTapCb({ room: current, point: pt, normal: n, item: null });
}

// real hiding spots on top of surfaces (shelves, tables, floor), found by dropping a ray in each room
// a lived-in home: everyday things sitting where they belong, so a hidden item is one more object among many
const LIVED = {
  living: ['bauble', 'bauble', 'pinecone', 'candle', 'book', 'remote', 'mug', 'glasses', 'present', 'cracker', 'snowman', 'star', 'book', 'chocolate'],
  kitchen: ['mug', 'mug', 'spoon', 'spoon', 'cookie', 'orange', 'orange', 'ginger', 'salt', 'teabag', 'candle', 'cupcake', 'scissors', 'notepad'],
  bed: ['book', 'book', 'watch', 'earbuds', 'perfume', 'hairbrush', 'slipper', 'slipper', 'mug', 'glasses', 'lipbalm', 'phone'],
  kids: ['car', 'duck', 'dice', 'brick', 'brick', 'soldier', 'soldier', 'snowman', 'book', 'sock', 'battery', 'brick', 'car'],
  bath: ['toothbrush', 'toothbrush', 'duck', 'lipstick', 'perfume', 'hairbrush', 'lipbalm', 'duck'],
  attic: ['present', 'present', 'book', 'globe', 'soldier', 'candle', 'brick', 'star', 'tape', 'scissors', 'bauble'],
  hall: ['key', 'wallet', 'mitten', 'mitten', 'pen', 'notepad', 'slipper', 'usb', 'phone', 'tape'],
  garden: ['pinecone', 'pinecone', 'pinecone', 'snowman', 'mitten'],
};
function lived(rm) {
  const list = LIVED[rm.id]; if (!list) return;
  const R = rng(rm.cx * 7 + 3), rc = new THREE.Raycaster(), o = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0); rc.camera = camera;
  rm.group.updateMatrixWorld(true);
  const W = rm.id === 'garden' ? 7 : rm.w / 2 - 0.3, D = rm.id === 'garden' ? 7 : rm.d / 2 - 0.3;
  const used = [];
  for (const kind of list) {
    for (let t = 0; t < 40; t++) {
      o.set(rm.cx + (R() * 2 - 1) * W, 2.3, (R() * 2 - 1) * D); rc.set(o, down);
      const h = rc.intersectObjects(rm.group.children, true).find((x) => x.object.isMesh && x.object.type !== 'Points' && !x.object.userData.door);
      if (!h || h.object.userData.surface === false || h.point.y > 1.6) continue;
      const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : null;
      if (!n || n.y < 0.9) continue;
      if (rm.doors.some((d) => Math.hypot(h.point.x - rm.cx - d.x, h.point.z - d.z) < 1)) continue;
      // prefer furniture tops over the bare floor (things sit on tables and shelves)
      if (h.point.y < 0.05 && R() < 0.55) continue;
      if (used.some((u) => u.distanceTo(h.point) < 0.28)) continue;
      const it = makeItem(kind); it.position.copy(h.point); it.rotation.y = R() * 6.28; it.scale.setScalar(1.15);
      it.traverse((m) => { if (m.isMesh) m.userData.surface = false; });
      rm.group.add(it); used.push(h.point.clone()); break;
    }
  }
}
// turn the camera to look at a point in the current room
export function faceTo(x, y, z) { const dx = x - camera.position.x, dz = z - camera.position.z; tYaw = Math.atan2(-dx, -dz); tPitch = Math.max(-1.2, Math.min(0.6, Math.atan2(y - camera.position.y, Math.hypot(dx, dz)))); }
export function checkCenter() { const r = renderer.domElement.getBoundingClientRect(); const saved = walkTaps; walkTaps = false; tapAt(r.width / 2, r.height / 2, r.width, r.height); walkTaps = saved; }
export function sampleSpots(per = 10) {
  const out = [], down = new THREE.Vector3(0, -1, 0), o = new THREE.Vector3(), rc = new THREE.Raycaster(); rc.camera = camera;
  for (const rm of Object.values(rooms)) {
    const was = rm.group.visible; rm.group.visible = true; rm.group.updateMatrixWorld(true);
    const W = rm.id === 'garden' ? 8 : rm.w / 2 - 0.35, D = rm.id === 'garden' ? 8 : rm.d / 2 - 0.35;
    let got = 0;
    for (let tries = 0; tries < per * 8 && got < per; tries++) {
      o.set(rm.cx + (Math.random() * 2 - 1) * W, 2.4, (Math.random() * 2 - 1) * D);
      rc.set(o, down);
      const h = rc.intersectObjects(rm.group.children, true).find((x) => x.object.isMesh && x.object.type !== 'Points' && !x.object.userData.door);
      if (!h || h.object.userData.surface === false || h.point.y > 1.7) continue;
      const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : null;
      if (!n || n.y < 0.85) continue;
      if (rm.doors.some((d) => Math.hypot(h.point.x - rm.cx - d.x, h.point.z - d.z) < 1)) continue;
      out.push([rm.id, +h.point.x.toFixed(2), +(h.point.y + 0.005).toFixed(3), +h.point.z.toFixed(2)]); got++;
    }
    rm.group.visible = was;
  }
  return out;
}

// ---------- items in the world ----------
const labelTex = (text) => canvasTex(256, 64, (g, w, h) => { g.fillStyle = 'rgba(10,18,48,.75)'; g.beginPath(); g.roundRect(4, 8, w - 8, 48, 24); g.fill(); g.fillStyle = '#fff'; g.font = '600 28px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText(text, w / 2, 42); });
const ringTex = canvasTex(128, 128, (g) => { g.strokeStyle = '#ffcf4a'; g.lineWidth = 10; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.stroke(); });
const meshCache = {};
export function setItems(list, { me, nameOf, mode }) {
  const want = new Map(list.map((i) => [i.owner, i]));
  for (const ch of [...itemLayer.children]) if (!want.has(ch.userData.owner) || ch.userData.kind !== want.get(ch.userData.owner).item) itemLayer.remove(ch);
  for (const it of list) {
    let o = itemLayer.children.find((c) => c.userData.owner === it.owner);
    if (!o) {
      o = makeItem(it.item); o.userData.owner = it.owner; o.userData.kind = it.item; o.userData.base = 1.15; o.scale.setScalar(1.15);
      if (mode === 'hide') {
        if (it.owner === me) { const ring = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, depthTest: false, transparent: true })); ring.scale.setScalar(0.45); ring.position.y = 0.1; o.add(ring); o.userData.ring = ring; o.userData.pulse = true; }
        else { const lab = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(nameOf(it.owner)), depthTest: false, transparent: true })); lab.scale.set(0.5, 0.125, 1); lab.position.y = 0.38; o.add(lab); }
      }
      itemLayer.add(o);
    }
    o.position.set(it.x, it.y, it.z);
    if (it.wall) o.rotation.set(Math.PI / 2, (it.rot || 0) * Math.PI / 180, 0, 'YXZ'); else o.rotation.set(0, (it.rot || 0) * Math.PI / 180, 0, 'YXZ');
    o.userData.room = it.room;
    o.visible = it.room === current && (mode === 'hide' ? it.placed : true);
    if (it.found && !o.userData.found) { o.userData.found = true; o.userData.pop = 0.6; o.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.emissive = new THREE.Color('#2bff8a'); m.material.emissiveIntensity = 0.6; } }); }
  }
}
export function missFx(room, x, y, z) {
  if (room !== current) return;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g) => { g.strokeStyle = '#ff5a5a'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(34, 34); g.lineTo(94, 94); g.moveTo(94, 34); g.lineTo(34, 94); g.stroke(); g.beginPath(); g.arc(64, 64, 56, 0, 7); g.stroke(); }), depthTest: false, transparent: true }));
  s.position.set(x, y, z); s.scale.setScalar(0.25); s.userData.life = 0.8; fxLayer.add(s);
}

// item pictures for the UI, rendered once
const thumbs = {};
let thumbR = null, thumbEnv = null;
export function thumb(kind) {
  if (thumbs[kind]) return thumbs[kind];
  if (!thumbR) { thumbR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); thumbR.setSize(160, 160); thumbR.outputColorSpace = THREE.SRGBColorSpace; thumbR.toneMapping = THREE.ACESFilmicToneMapping; }
  const sc = new THREE.Scene(); if (!thumbEnv) thumbEnv = new THREE.PMREMGenerator(thumbR).fromScene(new RoomEnvironment(), 0.04).texture; sc.environment = thumbEnv; sc.environmentIntensity = 0.6; sc.add(new THREE.HemisphereLight('#ffffff', '#667', 1.0)); const dl = new THREE.DirectionalLight('#fff', 2.2); dl.position.set(1, 2, 2); sc.add(dl);
  const o = makeItem(kind); sc.add(o);
  const box = new THREE.Box3().setFromObject(o), c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()).length();
  const cam = new THREE.PerspectiveCamera(35, 1, 0.01, 10); cam.position.set(c.x + size * 0.9, c.y + size * 1.1, c.z + size * 1.5); cam.lookAt(c);
  thumbR.render(sc, cam);
  return (thumbs[kind] = thumbR.domElement.toDataURL());
}
