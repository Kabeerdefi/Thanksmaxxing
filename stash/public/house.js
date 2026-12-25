// The whole world: a big cut-away house at night with a garden and a driveway.
// Everything is drawn in code. World size 2400 x 1600.
export const W = 2400, H = 1600;

export const ITEMS = {
  duck: 'Rubber duck', key: 'Golden key', cane: 'Candy cane', mitten: 'Red mitten',
  remote: 'TV remote', glasses: "Grandpa's glasses", car: 'Toy car', globe: 'Snow globe',
  ginger: 'Gingerbread man', bell: 'Jingle bell', sock: 'Lost sock', phone: "Dad's phone",
};

export const ROOMS = [
  { id: 'all', name: 'Whole house', x: 0, y: 0, w: 2400, h: 1600 },
  { id: 'attic', name: 'Attic', x: 560, y: 150, w: 1280, h: 340 },
  { id: 'bed', name: 'Bedroom', x: 520, y: 470, w: 500, h: 440 },
  { id: 'bath', name: 'Bathroom', x: 990, y: 470, w: 360, h: 440 },
  { id: 'kids', name: 'Kids room', x: 1320, y: 470, w: 570, h: 440 },
  { id: 'living', name: 'Living room', x: 520, y: 910, w: 680, h: 460 },
  { id: 'kitchen', name: 'Kitchen', x: 1170, y: 910, w: 450, h: 460 },
  { id: 'hall', name: 'Hallway', x: 1590, y: 910, w: 300, h: 460 },
  { id: 'garden', name: 'Garden', x: 0, y: 900, w: 560, h: 700 },
  { id: 'drive', name: 'Driveway', x: 1860, y: 900, w: 540, h: 700 },
];

// Small seeded random so every phone draws the exact same house.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- items (all centred on 0,0, about 40 units tall) ----------
export const ITEM_SYMBOLS = `
<symbol id="it-duck" viewBox="-24 -24 48 48" overflow="visible">
  <ellipse cx="2" cy="8" rx="17" ry="11" fill="#ffd23f" stroke="#c98a00" stroke-width="1.5"/>
  <path d="M15 4 q8 -2 9 -8 q-6 8 -9 8z" fill="#ffd23f" stroke="#c98a00" stroke-width="1.2"/>
  <circle cx="-8" cy="-7" r="9" fill="#ffd23f" stroke="#c98a00" stroke-width="1.5"/>
  <path d="M-17 -6 l-7 2 l7 3z" fill="#ff8a1e"/><circle cx="-10" cy="-9" r="1.6" fill="#222"/>
  <path d="M0 6 q6 6 12 0" stroke="#e5a900" stroke-width="2" fill="none"/>
</symbol>
<symbol id="it-key" viewBox="-24 -24 48 48" overflow="visible">
  <circle cx="-11" cy="0" r="9" fill="none" stroke="#e9b730" stroke-width="5"/>
  <rect x="-3" y="-2.5" width="25" height="5" rx="2" fill="#e9b730"/>
  <rect x="14" y="2" width="4" height="7" fill="#e9b730"/><rect x="8" y="2" width="4" height="5" fill="#e9b730"/>
  <circle cx="-11" cy="0" r="9" fill="none" stroke="#a87a10" stroke-width="1"/>
</symbol>
<symbol id="it-cane" viewBox="-24 -24 48 48" overflow="visible">
  <path d="M4 22 L4 -8 a8 8 0 0 0 -16 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
  <path d="M4 22 L4 -8 a8 8 0 0 0 -16 0" fill="none" stroke="#e53935" stroke-width="7" stroke-linecap="round" stroke-dasharray="5 5"/>
</symbol>
<symbol id="it-mitten" viewBox="-24 -24 48 48" overflow="visible">
  <path d="M-10 14 L-12 -6 q0 -14 11 -14 q11 0 11 12 l1 6 q6 -6 9 -1 q2 4 -7 11 l-2 6z" fill="#d7263d" stroke="#8f1222" stroke-width="1.5"/>
  <rect x="-12" y="12" width="23" height="9" rx="3" fill="#fff" stroke="#ccc"/>
  <path d="M-6 -4 l4 4 l4 -4" stroke="#fff" stroke-width="2" fill="none"/>
</symbol>
<symbol id="it-remote" viewBox="-24 -24 48 48" overflow="visible">
  <rect x="-7" y="-21" width="14" height="42" rx="5" fill="#2b2d33" stroke="#111" stroke-width="1.2"/>
  <circle cx="0" cy="-14" r="3" fill="#e53935"/>
  <g fill="#9aa3b2"><circle cx="-3" cy="-5" r="1.8"/><circle cx="3" cy="-5" r="1.8"/><circle cx="-3" cy="1" r="1.8"/><circle cx="3" cy="1" r="1.8"/><circle cx="-3" cy="7" r="1.8"/><circle cx="3" cy="7" r="1.8"/></g>
</symbol>
<symbol id="it-glasses" viewBox="-24 -24 48 48" overflow="visible">
  <circle cx="-10" cy="2" r="8" fill="#bfe3ff" fill-opacity=".5" stroke="#5a3b1c" stroke-width="3"/>
  <circle cx="10" cy="2" r="8" fill="#bfe3ff" fill-opacity=".5" stroke="#5a3b1c" stroke-width="3"/>
  <path d="M-2 0 q2 -3 4 0" stroke="#5a3b1c" stroke-width="3" fill="none"/>
  <path d="M-18 0 l-5 -5 M18 0 l5 -5" stroke="#5a3b1c" stroke-width="2.5"/>
</symbol>
<symbol id="it-car" viewBox="-24 -24 48 48" overflow="visible">
  <path d="M-21 6 L-19 -2 L-10 -3 L-5 -11 L9 -11 L14 -3 L21 -1 L21 6z" fill="#2f6fde" stroke="#1b3f87" stroke-width="1.5"/>
  <path d="M-4 -9 L8 -9 L11 -3 L-8 -3z" fill="#bde0ff"/>
  <circle cx="-11" cy="7" r="5" fill="#222"/><circle cx="12" cy="7" r="5" fill="#222"/>
  <circle cx="-11" cy="7" r="2" fill="#aaa"/><circle cx="12" cy="7" r="2" fill="#aaa"/>
</symbol>
<symbol id="it-globe" viewBox="-24 -24 48 48" overflow="visible">
  <rect x="-13" y="9" width="26" height="11" rx="3" fill="#7a4a2a"/>
  <circle cx="0" cy="-3" r="15" fill="#cfefff" fill-opacity=".85" stroke="#8cc6e8" stroke-width="1.5"/>
  <path d="M0 -12 l6 12 h-12z" fill="#2e8b57"/><rect x="-1.5" y="0" width="3" height="4" fill="#6b3b1b"/>
  <g fill="#fff"><circle cx="-7" cy="-8" r="1.2"/><circle cx="6" cy="-10" r="1"/><circle cx="8" cy="2" r="1.2"/><circle cx="-9" cy="3" r="1"/></g>
  <path d="M-9 -12 q-4 6 -2 12" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>
</symbol>
<symbol id="it-ginger" viewBox="-24 -24 48 48" overflow="visible">
  <path d="M0 -21 a7 7 0 0 1 7 7 q0 3 -2 5 l12 2 q4 1 3 5 q-1 3 -5 2 l-8 -1 l5 14 q1 4 -3 5 q-3 1 -5 -3 l-4 -8 l-4 8 q-2 4 -5 3 q-4 -1 -3 -5 l5 -14 l-8 1 q-4 1 -5 -2 q-1 -4 3 -5 l12 -2 q-2 -2 -2 -5 a7 7 0 0 1 7 -7z" fill="#b8692e" stroke="#7a3f12" stroke-width="1.2"/>
  <circle cx="-2.5" cy="-15" r="1.3" fill="#fff"/><circle cx="2.5" cy="-15" r="1.3" fill="#fff"/>
  <path d="M-3 -11 q3 2 6 0" stroke="#fff" stroke-width="1.3" fill="none"/>
  <circle cx="0" cy="-3" r="1.6" fill="#e53935"/><circle cx="0" cy="3" r="1.6" fill="#2e7d32"/>
</symbol>
<symbol id="it-bell" viewBox="-24 -24 48 48" overflow="visible">
  <path d="M-14 12 q2 -4 2 -12 q0 -12 12 -12 q12 0 12 12 q0 8 2 12z" fill="#f2c230" stroke="#a5800f" stroke-width="1.5"/>
  <circle cx="0" cy="15" r="4" fill="#c99a14"/>
  <path d="M-6 -16 q6 -8 12 0 M-10 -20 l10 4 l10 -4" stroke="#d42b2b" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M-7 -4 q0 -6 5 -8" stroke="#fff6c9" stroke-width="2.5" fill="none" opacity=".8"/>
</symbol>
<symbol id="it-sock" viewBox="-24 -24 48 48" overflow="visible">
  <path d="M-8 -20 h14 v22 q0 8 8 9 q8 2 6 9 q-2 5 -10 4 h-8 q-12 0 -11 -12z" fill="#2e9e5b" stroke="#17633a" stroke-width="1.5"/>
  <rect x="-8" y="-20" width="14" height="6" fill="#fff"/>
  <path d="M-8 -8 h14 M-8 -2 h14" stroke="#fff" stroke-width="3"/>
</symbol>
<symbol id="it-phone" viewBox="-24 -24 48 48" overflow="visible">
  <rect x="-10" y="-20" width="20" height="40" rx="4" fill="#1c1d22" stroke="#000" stroke-width="1"/>
  <rect x="-8" y="-16" width="16" height="30" rx="1.5" fill="#4b7bff"/>
  <rect x="-3" y="-18.5" width="6" height="1.4" rx=".7" fill="#555"/>
  <path d="M-8 -6 l16 -8 v8 l-16 8z" fill="#fff" opacity=".18"/>
</symbol>`;

// ---------- small clutter that hides items ----------
const PAL = ['#e53935', '#ffd23f', '#2e9e5b', '#2f6fde', '#f2c230', '#b8692e', '#ffffff', '#8e44ad', '#ff8a1e', '#1c1d22'];
function clutter(kind, x, y, s, c, c2, r) {
  const t = `translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s.toFixed(2)})`;
  switch (kind) {
    case 0: return `<g transform="${t}"><rect x="-12" y="-22" width="24" height="22" fill="${c}" rx="2"/><rect x="-2.5" y="-22" width="5" height="22" fill="${c2}"/><path d="M0 -22 q-9 -9 -9 -2 q0 3 9 2 q9 1 9 -2 q0 -7 -9 2" fill="${c2}"/></g>`; // gift
    case 1: return `<g transform="${t}"><circle cy="-11" r="10" fill="${c}"/><rect x="-3" y="-24" width="6" height="4" fill="#c9a227"/><path d="M-6 -15 q2 -4 6 -4" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/></g>`; // bauble
    case 2: return `<g transform="${t}"><rect x="-13" y="-8" width="26" height="8" fill="${c}"/><rect x="-11" y="-16" width="22" height="8" fill="${c2}"/><rect x="-12" y="-23" width="20" height="7" fill="${PAL[(r * 7) % 10 | 0]}"/></g>`; // books
    case 3: return `<g transform="${t}"><rect x="-8" y="-16" width="16" height="16" rx="3" fill="${c}"/><path d="M8 -12 q7 0 7 5 q0 5 -7 5" stroke="${c}" stroke-width="3" fill="none"/><path d="M-3 -21 q2 -3 0 -6 M3 -21 q2 -3 0 -6" stroke="#fff" stroke-width="1.5" fill="none" opacity=".5"/></g>`; // mug
    case 4: return `<g transform="${t}"><circle cy="-8" r="9" fill="#d9a066"/><g fill="#5a3214"><circle cx="-3" cy="-10" r="1.5"/><circle cx="3" cy="-6" r="1.5"/><circle cx="2" cy="-12" r="1.2"/></g></g>`; // cookie
    case 5: return `<g transform="${t}"><path d="M0 -24 q10 8 8 18 q-2 6 -8 6 q-6 0 -8 -6 q-2 -10 8 -18z" fill="#7a4a24"/><path d="M-6 -12 h12 M-5 -7 h10 M-4 -17 h8" stroke="#4a2a10" stroke-width="2"/></g>`; // pinecone
    case 6: return `<g transform="${t}"><rect x="-10" y="-20" width="20" height="20" fill="${c}" rx="2"/><text y="-5" font-size="14" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial">${'ABCXYZ'[(r * 6) | 0]}</text></g>`; // toy block
    case 7: return `<g transform="${t}"><path d="M0 -26 l6 11 l12 2 l-9 8 l2 12 l-11 -6 l-11 6 l2 -12 l-9 -8 l12 -2z" fill="${c === '#ffffff' ? '#f2c230' : c}"/></g>`; // star
    case 8: return `<g transform="${t}"><rect x="-5" y="-22" width="10" height="22" fill="${c}"/><path d="M0 -32 q5 6 0 9 q-5 -3 0 -9z" fill="#ffb300"/></g>`; // candle
    case 9: return `<g transform="${t}"><path d="M-14 0 v-9 q0 -6 6 -6 h6 v6 q8 0 14 5 v4z" fill="${c}"/><rect x="-14" y="-2" width="26" height="2" fill="#222"/></g>`; // shoe
    case 10: return `<g transform="${t}"><path d="M-9 0 l-2 -14 h22 l-2 14z" fill="#b5532c"/><g fill="#2e8b57"><ellipse cx="-5" cy="-20" rx="5" ry="9"/><ellipse cx="5" cy="-21" rx="5" ry="10"/><ellipse cx="0" cy="-26" rx="4" ry="9"/></g></g>`; // plant
    case 11: return `<g transform="${t}"><circle cy="-10" r="10" fill="${c}"/><path d="M-10 -10 h20 M0 -20 q-6 10 0 20 q6 -10 0 -20" stroke="${c2}" stroke-width="2" fill="none"/></g>`; // ball
    case 12: return `<g transform="${t}"><circle cy="-9" r="9" fill="${c}"/><path d="M-7 -14 q7 4 14 -2 M-8 -8 q8 4 16 -1 M-6 -3 q6 3 12 0" stroke="${c2}" stroke-width="1.6" fill="none"/></g>`; // yarn
    case 13: return `<g transform="${t}"><rect x="-7" y="-24" width="14" height="24" rx="3" fill="${c}" opacity=".85"/><rect x="-5" y="-29" width="10" height="5" fill="#8b5a2b"/></g>`; // jar
    case 14: return `<g transform="${t}"><path d="M-6 0 v-14 q0 -6 6 -6 q6 0 6 6 v14z" fill="${c}"/><circle cy="-22" r="5" fill="#ffd8b0"/><circle cx="-1.5" cy="-23" r=".8" fill="#222"/><circle cx="1.5" cy="-23" r=".8" fill="#222"/></g>`; // toy figure
    default: return `<g transform="${t}"><rect x="-10" y="-10" width="20" height="10" rx="5" fill="${c}"/></g>`;
  }
}

function scatter(rand, surfaces, nPer, kinds, scale = 1) {
  let out = '';
  for (const [x1, x2, y, n] of surfaces) {
    const count = n ?? nPer;
    for (let i = 0; i < count; i++) {
      const x = x1 + rand() * (x2 - x1);
      const k = kinds[(rand() * kinds.length) | 0];
      const c = PAL[(rand() * PAL.length) | 0], c2 = PAL[(rand() * PAL.length) | 0];
      out += clutter(k, x, y + rand() * 2, (0.8 + rand() * 0.55) * scale, c, c2, rand());
    }
  }
  return out;
}

// string lights along a path
function lights(rand, x1, y1, x2, y2, n, sag = 18) {
  let out = `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}" stroke="#2a3a2a" stroke-width="2" fill="none"/>`;
  const cols = ['#ff4d4d', '#ffd23f', '#4dd2ff', '#7dff7a', '#ff8af0'];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + sag) + t * t * y2;
    const c = cols[i % cols.length];
    out += `<g class="bulb" style="animation-delay:${(-rand() * 3).toFixed(2)}s"><circle cx="${x.toFixed(1)}" cy="${(y + 5).toFixed(1)}" r="7" fill="${c}" opacity=".35"/><circle cx="${x.toFixed(1)}" cy="${(y + 5).toFixed(1)}" r="3.6" fill="${c}"/></g>`;
  }
  return out;
}

function tree(x, y, h, rand, lit = true) {
  const w = h * 0.62;
  let out = `<rect x="${x - 8}" y="${y - h * 0.12}" width="16" height="${h * 0.12}" fill="#6b3b1b"/>`;
  for (let i = 0; i < 4; i++) {
    const ty = y - h * 0.1 - i * h * 0.22;
    const tw = w * (1 - i * 0.2);
    out += `<path d="M${x - tw / 2} ${ty} L${x} ${ty - h * 0.36} L${x + tw / 2} ${ty}z" fill="${i % 2 ? '#1f7a48' : '#1a6b3f'}"/>`;
    out += `<path d="M${x - tw / 2} ${ty} q${tw / 4} 8 ${tw / 2} 0 q${tw / 4} 8 ${tw / 2} 0" fill="#e9f5ff" opacity=".85"/>`;
  }
  if (lit) {
    const cols = ['#ff4d4d', '#ffd23f', '#4dd2ff', '#ff8af0', '#ffffff'];
    for (let i = 0; i < 22; i++) {
      const ly = y - h * 0.15 - rand() * h * 0.78;
      const span = (w * 0.45) * ((y - ly) / h < 0.9 ? 1 - ((y - ly) / h) * 0.85 : 0.1);
      const lx = x + (rand() * 2 - 1) * span;
      out += `<circle class="bulb" style="animation-delay:${(-rand() * 3).toFixed(2)}s" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4" fill="${cols[i % 5]}"/>`;
    }
  }
  out += `<path d="M${x} ${y - h * 1.02} l7 13 l14 1 l-11 9 l4 14 l-14 -8 l-14 8 l4 -14 l-11 -9 l14 -1z" fill="#ffd23f" class="glowstar"/>`;
  return out;
}

function windowFrame(x, y, w, h) {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#0b1630" stroke="#e8d9bd" stroke-width="10"/>
  <circle cx="${x + w * 0.72}" cy="${y + h * 0.3}" r="${w * 0.12}" fill="#fff6d8" opacity=".85"/>
  <path d="M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}" stroke="#e8d9bd" stroke-width="7"/>
  <path d="M${x + 4} ${y + h - 6} q${w / 4} -16 ${w / 2} -4 q${w / 4} -14 ${w / 2 - 8} -2 v8 h-${w - 8}z" fill="#f4fbff"/></g>`;
}

function frame(x, y, w, h, c) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f7efe0" stroke="#8a5a2b" stroke-width="5"/><path d="M${x + 6} ${y + h - 6} l${w * 0.3} -${h * 0.5} l${w * 0.2} ${h * 0.25} l${w * 0.15} -${h * 0.15} l${w * 0.25} ${h * 0.4}z" fill="${c}"/>`;
}

function wallpaper(id, c1, c2, kind) {
  if (kind === 'stripe') return `<pattern id="${id}" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="${c1}"/><rect width="14" height="36" fill="${c2}"/></pattern>`;
  if (kind === 'dot') return `<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${c1}"/><circle cx="10" cy="10" r="3.5" fill="${c2}"/><circle cx="30" cy="30" r="3.5" fill="${c2}"/></pattern>`;
  if (kind === 'tile') return `<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${c1}"/><path d="M0 0 h40 v40" stroke="${c2}" stroke-width="2" fill="none"/></pattern>`;
  if (kind === 'diamond') return `<pattern id="${id}" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="${c1}"/><path d="M24 4 l20 20 l-20 20 l-20 -20z" fill="${c2}"/></pattern>`;
  return `<pattern id="${id}" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="${c1}"/><path d="M0 30 h60 M30 0 v30" stroke="${c2}" stroke-width="2"/></pattern>`;
}

export function buildHouse() {
  const R = rng(2512);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" id="world">
<defs>
${ITEM_SYMBOLS}
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1230"/><stop offset=".6" stop-color="#1b2e63"/><stop offset="1" stop-color="#3b4f8f"/></linearGradient>
<radialGradient id="moonglow"><stop offset="0" stop-color="#fff7d6" stop-opacity=".9"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient>
<radialGradient id="warm"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
<radialGradient id="fire"><stop offset="0" stop-color="#fff2a8"/><stop offset=".5" stop-color="#ff9a2a"/><stop offset="1" stop-color="#d9381e"/></radialGradient>
<linearGradient id="snowg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe2f6"/></linearGradient>
<linearGradient id="roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7b2d26"/><stop offset="1" stop-color="#5a1f1a"/></linearGradient>
${wallpaper('wp-bed', '#e9dcf2', '#d9c6e8', 'stripe')}
${wallpaper('wp-bath', '#d8f0ee', '#bfe2df', 'tile')}
${wallpaper('wp-kids', '#fff1c9', '#ffd98a', 'dot')}
${wallpaper('wp-living', '#f3e1c7', '#e6caa3', 'diamond')}
${wallpaper('wp-kitchen', '#e7f2dc', '#cfe3bb', 'tile')}
${wallpaper('wp-hall', '#e8e2f5', '#d4cbeb', 'stripe')}
${wallpaper('wp-attic', '#c9a77f', '#b58f63', 'plank')}
<pattern id="floorwood" width="80" height="20" patternUnits="userSpaceOnUse"><rect width="80" height="20" fill="#a86b3c"/><path d="M0 20 h80 M40 0 v20" stroke="#8a5530" stroke-width="2"/></pattern>
<pattern id="bricks" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#b5523a"/><path d="M0 15 h60 M0 30 h60 M15 0 v15 M45 15 v15" stroke="#8d3a27" stroke-width="3"/></pattern>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>`;

  // stars + moon
  for (let i = 0; i < 140; i++) s += `<circle class="twinkle" style="animation-delay:${(-R() * 4).toFixed(2)}s" cx="${(R() * W).toFixed(0)}" cy="${(R() * 700).toFixed(0)}" r="${(0.8 + R() * 1.8).toFixed(1)}" fill="#fff" opacity="${(0.4 + R() * 0.6).toFixed(2)}"/>`;
  s += `<circle cx="2150" cy="180" r="160" fill="url(#moonglow)"/><circle cx="2150" cy="180" r="62" fill="#fff4cf"/><circle cx="2172" cy="166" r="12" fill="#efe2b3"/><circle cx="2128" cy="200" r="8" fill="#efe2b3"/>`;
  // distant hills + trees
  s += `<path d="M0 1080 Q300 940 650 1040 T1400 1000 T2400 1020 V1400 H0z" fill="#2c4280"/>`;
  s += `<path d="M0 1150 Q400 1060 800 1140 T1700 1120 T2400 1130 V1400 H0z" fill="#dbe9f8" opacity=".9"/>`;

  // ---------- house shell ----------
  s += `<rect x="500" y="460" width="1400" height="910" fill="#4a2a1d"/>`;
  // chimney
  s += `<rect x="1500" y="140" width="90" height="220" fill="url(#bricks)"/><rect x="1488" y="128" width="114" height="26" rx="5" fill="#f4fbff"/>`;
  // roof
  s += `<path d="M440 480 L1200 90 L1960 480 Z" fill="url(#roof)"/>`;
  s += `<path d="M440 480 L1200 90 L1960 480" stroke="#f4fbff" stroke-width="26" fill="none" stroke-linejoin="round"/>`;
  s += `<path d="M450 470 q60 30 120 0 q60 30 120 0 q60 30 120 0 q60 30 120 0 q60 30 120 0 q60 30 120 0 q60 30 120 0 q60 30 120 0 q60 30 120 0 q60 30 120 0 q60 30 120 0 q60 30 120 0 l5 18 h-1510z" fill="#f4fbff"/>`;
  // icicles
  for (let x = 470; x < 1940; x += 34) s += `<path d="M${x} 486 l6 ${18 + R() * 26} l6 -${18 + R() * 26}z" fill="#dff1ff" opacity=".9"/>`;

  // ---------- ATTIC ----------
  s += `<path d="M590 470 L1200 160 L1810 470 Z" fill="url(#wp-attic)"/>`;
  s += `<path d="M590 470 L1200 160 L1810 470" stroke="#6b4423" stroke-width="12" fill="none"/>`;
  s += `<path d="M1200 160 v310 M900 320 L1500 320" stroke="#6b4423" stroke-width="10"/>`;
  s += `<circle cx="1200" cy="380" r="46" fill="#0b1630" stroke="#e8d9bd" stroke-width="8"/><path d="M1154 380 h92 M1200 334 v92" stroke="#e8d9bd" stroke-width="5"/>`;
  s += `<rect x="700" y="400" width="130" height="70" rx="6" fill="#8a5a2b"/><rect x="700" y="395" width="130" height="16" fill="#6b4423"/>`; // trunk
  s += `<rect x="880" y="420" width="70" height="50" fill="#c9a77f" stroke="#8a6a44" stroke-width="3"/><rect x="895" y="380" width="60" height="40" fill="#c9a77f" stroke="#8a6a44" stroke-width="3"/>`;
  s += `<rect x="1500" y="410" width="110" height="60" fill="#c9a77f" stroke="#8a6a44" stroke-width="3"/><text x="1555" y="447" font-size="18" text-anchor="middle" fill="#6b4423" font-family="Arial" font-weight="700">XMAS</text>`;
  s += `<path d="M1300 470 l30 -70 h40 l30 70z" fill="#3d6b8f"/><circle cx="1350" cy="390" r="18" fill="#f2c230"/>`; // lamp
  s += `<rect x="1640" y="430" width="60" height="40" rx="4" fill="#2e7d32"/>`;
  s += lights(R, 720, 330, 1180, 230, 16, 30) + lights(R, 1220, 230, 1680, 330, 16, 30);
  s += scatter(R, [[640, 690, 470, 2], [835, 875, 470, 2], [1000, 1280, 470, 6], [1420, 1490, 470, 2], [1620, 1760, 470, 3], [705, 825, 395, 3], [882, 948, 420, 2], [1505, 1605, 410, 3]], 3, [0, 2, 5, 6, 8, 11, 12, 13, 14]);

  // floor slab between attic and upper floor
  s += `<rect x="500" y="470" width="1400" height="16" fill="#3a2216"/>`;

  // ---------- UPPER FLOOR ----------
  // bedroom 520-990
  s += `<rect x="520" y="486" width="470" height="414" fill="url(#wp-bed)"/>`;
  s += windowFrame(560, 540, 150, 140);
  s += lights(R, 540, 520, 980, 520, 18, 16);
  s += `<rect x="700" y="760" width="270" height="70" rx="10" fill="#8e5ba8"/><rect x="700" y="730" width="270" height="40" rx="10" fill="#f1e8fb"/><rect x="690" y="690" width="30" height="150" rx="6" fill="#6b4423"/><rect x="955" y="720" width="22" height="120" rx="6" fill="#6b4423"/>`; // bed
  s += `<rect x="720" y="712" width="70" height="30" rx="12" fill="#ffd8e8"/><rect x="800" y="712" width="70" height="30" rx="12" fill="#d8f0ff"/>`;
  s += `<rect x="560" y="760" width="110" height="140" fill="#a56b3a"/><rect x="570" y="775" width="90" height="35" fill="#8a5530"/><rect x="570" y="820" width="90" height="35" fill="#8a5530"/><circle cx="615" cy="792" r="4" fill="#f2c230"/><circle cx="615" cy="837" r="4" fill="#f2c230"/>`; // drawers
  s += frame(800, 560, 100, 80, '#5c8fd6');
  s += `<rect x="520" y="890" width="470" height="12" fill="url(#floorwood)"/>`;
  s += `<ellipse cx="840" cy="895" rx="140" ry="10" fill="#c8a2d8"/>`;
  s += scatter(R, [[565, 665, 760, 4], [725, 950, 730, 4], [540, 980, 893, 9], [740, 930, 760, 3]], 3, [0, 1, 2, 3, 6, 9, 11, 12, 14]);

  // wall
  s += `<rect x="990" y="486" width="18" height="414" fill="#3a2216"/>`;
  // bathroom 1008-1320
  s += `<rect x="1008" y="486" width="312" height="414" fill="url(#wp-bath)"/>`;
  s += `<rect x="1030" y="760" width="190" height="80" rx="30" fill="#ffffff" stroke="#cfd8dc" stroke-width="4"/><rect x="1040" y="840" width="12" height="40" fill="#cfd8dc"/><rect x="1198" y="840" width="12" height="40" fill="#cfd8dc"/>`; // tub
  s += `<g fill="#ffffff" opacity=".9"><circle cx="1080" cy="760" r="16"/><circle cx="1110" cy="752" r="20"/><circle cx="1145" cy="758" r="15"/><circle cx="1175" cy="754" r="17"/></g>`; // bubbles
  s += `<rect x="1240" y="770" width="60" height="100" rx="6" fill="#fff"/><ellipse cx="1270" cy="770" rx="38" ry="12" fill="#f4f4f4" stroke="#cfd8dc"/>`; // toilet-ish cabinet
  s += `<rect x="1060" y="560" width="110" height="130" rx="50" fill="#bfe8ff" stroke="#e0c590" stroke-width="10"/>`; // mirror
  s += `<rect x="1030" y="720" width="80" height="10" fill="#e0c590"/><rect x="1200" y="600" width="100" height="10" fill="#e0c590"/>`;
  s += `<rect x="1008" y="890" width="312" height="12" fill="#9ed1cc"/>`;
  s += scatter(R, [[1035, 1105, 720, 3], [1205, 1295, 600, 3], [1020, 1310, 893, 6], [1245, 1295, 770, 2]], 3, [1, 3, 8, 10, 11, 13]);

  s += `<rect x="1320" y="486" width="18" height="414" fill="#3a2216"/>`;
  // kids room 1338-1880
  s += `<rect x="1338" y="486" width="542" height="414" fill="url(#wp-kids)"/>`;
  s += windowFrame(1690, 540, 150, 140);
  s += lights(R, 1350, 520, 1870, 520, 20, 14);
  s += `<rect x="1360" y="780" width="200" height="60" rx="10" fill="#2f6fde"/><rect x="1360" y="755" width="200" height="34" rx="10" fill="#e3f0ff"/><rect x="1352" y="720" width="22" height="130" rx="6" fill="#f2c230"/>`; // bed
  s += `<rect x="1600" y="720" width="130" height="150" fill="#e53935"/><rect x="1600" y="715" width="130" height="14" fill="#b71c1c"/>`; // toy chest
  s += `<rect x="1380" y="600" width="250" height="12" fill="#a56b3a"/><rect x="1380" y="660" width="250" height="12" fill="#a56b3a"/>`; // shelves
  s += `<rect x="1760" y="790" width="90" height="70" fill="#8e44ad"/><circle cx="1805" cy="770" r="28" fill="#ffd8b0"/><circle cx="1795" cy="765" r="3" fill="#222"/><circle cx="1815" cy="765" r="3" fill="#222"/>`; // teddy-ish
  s += `<rect x="1338" y="890" width="542" height="12" fill="url(#floorwood)"/>`;
  s += `<ellipse cx="1600" cy="895" rx="180" ry="10" fill="#7ec8a8"/>`;
  s += scatter(R, [[1385, 1625, 600, 7], [1385, 1625, 660, 7], [1605, 1725, 715, 4], [1350, 1870, 893, 14], [1380, 1540, 755, 3]], 3, [0, 1, 6, 7, 11, 12, 14, 9]);

  s += `<rect x="500" y="900" width="1400" height="18" fill="#3a2216"/>`;

  // ---------- GROUND FLOOR ----------
  // living room 520-1170
  s += `<rect x="520" y="918" width="650" height="442" fill="url(#wp-living)"/>`;
  s += `<rect x="560" y="1110" width="210" height="250" fill="url(#bricks)"/><rect x="545" y="1095" width="240" height="22" fill="#e8d9bd"/><rect x="600" y="1200" width="130" height="160" rx="60" fill="#2a1408"/>`; // fireplace
  s += `<circle class="flame" cx="665" cy="1320" r="42" fill="url(#fire)"/><path class="flame" d="M640 1350 q-4 -40 25 -60 q-6 30 16 40 q10 -20 4 -34 q30 24 14 54z" fill="#ffd23f"/>`;
  s += `<circle cx="665" cy="1300" r="160" fill="url(#warm)"/>`;
  // stockings on mantel
  for (const [i, c] of [['0', '#e53935'], ['1', '#2e9e5b'], ['2', '#2f6fde']]) s += `<path d="M${590 + i * 60} 1117 h22 v36 q0 10 10 12 q8 3 4 12 h-28 q-10 -2 -8 -14z" fill="${c}"/><rect x="${590 + i * 60}" y="1117" width="22" height="8" fill="#fff"/>`;
  s += tree(1000, 1355, 360, R);
  s += `<rect x="790" y="1230" width="150" height="70" rx="16" fill="#c0392b"/><rect x="780" y="1200" width="170" height="40" rx="16" fill="#e05244"/><rect x="785" y="1300" width="14" height="40" fill="#6b4423"/><rect x="930" y="1300" width="14" height="40" fill="#6b4423"/>`; // armchair-ish couch
  s += windowFrame(820, 980, 140, 120);
  s += lights(R, 540, 950, 1160, 950, 26, 14);
  s += `<rect x="520" y="1350" width="650" height="14" fill="url(#floorwood)"/>`;
  s += `<ellipse cx="860" cy="1355" rx="200" ry="12" fill="#b03a2e"/>`;
  s += scatter(R, [[550, 780, 1095, 6], [930, 1080, 1352, 9], [540, 1160, 1354, 8], [800, 930, 1200, 2]], 3, [0, 0, 0, 1, 4, 5, 7, 8, 11, 3]);

  s += `<rect x="1170" y="918" width="18" height="442" fill="#3a2216"/>`;
  // kitchen 1188-1600
  s += `<rect x="1188" y="918" width="412" height="442" fill="url(#wp-kitchen)"/>`;
  s += `<rect x="1200" y="1180" width="390" height="180" fill="#f4f1ea"/><rect x="1195" y="1168" width="400" height="18" fill="#7a5233"/>`; // counter
  s += `<rect x="1220" y="1210" width="80" height="60" fill="#e9e4d8" stroke="#c9c2b2" stroke-width="3"/><rect x="1320" y="1210" width="80" height="60" fill="#e9e4d8" stroke="#c9c2b2" stroke-width="3"/><rect x="1500" y="1196" width="80" height="160" fill="#d9dee3"/><rect x="1510" y="1220" width="60" height="50" rx="6" fill="#1c1d22"/>`; // oven
  s += `<rect x="1210" y="960" width="160" height="110" fill="#d5b48a" stroke="#a5835a" stroke-width="4"/><path d="M1290 960 v110" stroke="#a5835a" stroke-width="4"/>`; // cupboard
  s += `<rect x="1400" y="1000" width="170" height="12" fill="#a56b3a"/><rect x="1400" y="1070" width="170" height="12" fill="#a56b3a"/>`; // shelves
  s += `<ellipse cx="1360" cy="1160" rx="54" ry="12" fill="#c78a4a"/><path d="M1312 1160 q48 -50 96 0z" fill="#d39b5b"/><path d="M1340 1124 q-10 -14 -2 -22" stroke="#fff" stroke-width="5" fill="none"/>`; // turkey
  s += `<rect x="1188" y="1350" width="412" height="14" fill="#cfa77d"/>`;
  s += scatter(R, [[1200, 1300, 1168, 4], [1420, 1490, 1168, 3], [1405, 1565, 1000, 6], [1405, 1565, 1070, 6], [1200, 1590, 1354, 7]], 3, [3, 3, 4, 4, 8, 13, 13, 10, 1]);

  s += `<rect x="1600" y="918" width="18" height="442" fill="#3a2216"/>`;
  // hallway 1618-1880 with stairs
  s += `<rect x="1618" y="918" width="262" height="442" fill="url(#wp-hall)"/>`;
  for (let i = 0; i < 10; i++) s += `<rect x="${1880 - (i + 1) * 26}" y="${1360 - (i + 1) * 44}" width="${(i + 1) * 26}" height="44" fill="${i % 2 ? '#8a5530' : '#a56b3a'}"/>`;
  s += `<rect x="1630" y="1100" width="60" height="250" rx="10" fill="#5c3a1e"/><circle cx="1680" cy="1230" r="5" fill="#f2c230"/>`; // door
  s += `<circle cx="1660" cy="990" r="34" fill="none" stroke="#2e7d32" stroke-width="12"/><path d="M1650 1018 l10 12 l10 -12" fill="#e53935"/>`; // wreath
  s += `<rect x="1720" y="1040" width="8" height="70" fill="#6b4423"/><path d="M1700 1050 h48 M1700 1070 h48" stroke="#6b4423" stroke-width="5"/>`; // coat hooks
  s += `<path d="M1700 1056 q-6 30 6 46 h20 q10 -16 4 -46z" fill="#2f6fde"/>`;
  s += `<rect x="1618" y="1350" width="262" height="14" fill="url(#floorwood)"/>`;
  s += scatter(R, [[1700, 1760, 1354, 4], [1625, 1695, 1354, 2]], 3, [9, 9, 0, 11]);
  for (let i = 0; i < 9; i++) s += scatter(R, [[1880 - (i + 1) * 26 + 4, 1880 - (i + 1) * 26 + 22, 1360 - (i + 1) * 44, R() < 0.5 ? 1 : 0]], 1, [0, 9, 11, 12, 14]);

  // house outer walls
  s += `<rect x="500" y="470" width="20" height="900" fill="#3a2216"/><rect x="1880" y="470" width="20" height="900" fill="#3a2216"/>`;

  // ---------- OUTSIDE: snow ground ----------
  s += `<path d="M0 1360 Q600 1330 1200 1362 T2400 1350 V1600 H0z" fill="url(#snowg)"/>`;
  s += `<path d="M0 1450 q300 -30 600 0 t600 0 t600 0 t600 0 V1600 H0z" fill="#e8f2fc"/>`;
  // garden (left)
  s += tree(110, 1390, 330, R, false) + tree(330, 1370, 260, R, true);
  s += `<g><circle cx="230" cy="1470" r="52" fill="#fff" stroke="#cfe2f6" stroke-width="3"/><circle cx="230" cy="1390" r="38" fill="#fff" stroke="#cfe2f6" stroke-width="3"/><circle cx="230" cy="1330" r="28" fill="#fff" stroke="#cfe2f6" stroke-width="3"/><path d="M230 1333 l24 6 l-24 4z" fill="#ff8a1e"/><circle cx="222" cy="1322" r="3" fill="#222"/><circle cx="240" cy="1322" r="3" fill="#222"/><rect x="205" y="1290" width="50" height="10" fill="#222"/><rect x="214" y="1262" width="32" height="30" fill="#222"/><path d="M205 1352 q25 12 50 0 v12 q-25 10 -50 0z" fill="#e53935"/><path d="M190 1395 l-40 -30 M270 1395 l40 -34" stroke="#6b3b1b" stroke-width="5"/></g>`;
  s += `<rect x="40" y="1500" width="160" height="12" rx="6" fill="#c0392b"/><path d="M50 1500 q-20 -10 -10 -24 M190 1500 q20 -10 10 -24" stroke="#c0392b" stroke-width="6" fill="none"/>`; // sled
  s += `<path d="M380 1500 h150 M380 1520 h150" stroke="#8a5a2b" stroke-width="6"/>` + [390, 420, 450, 480, 510].map((x) => `<rect x="${x}" y="1470" width="12" height="70" fill="#a56b3a"/><path d="M${x} 1470 l6 -10 l6 10z" fill="#a56b3a"/>`).join(''); // fence
  s += `<rect x="420" y="1240" width="10" height="120" fill="#6b4423"/><path d="M395 1240 l30 -28 l30 28z" fill="#c0392b"/><rect x="402" y="1240" width="46" height="36" fill="#e9c38a"/><circle cx="425" cy="1258" r="8" fill="#3a2216"/>`; // birdhouse
  s += scatter(R, [[20, 520, 1540, 10], [60, 520, 1440, 5]], 3, [5, 5, 1, 0, 11, 9, 7], 1.05);

  // driveway (right)
  s += `<path d="M1900 1400 L2400 1420 V1600 H1960z" fill="#9aa8bd"/><path d="M1900 1400 L2400 1420" stroke="#fff" stroke-width="10"/>`;
  s += `<g transform="translate(2040,1470)"><path d="M-150 30 l20 -60 q10 -24 40 -24 h150 q30 0 44 24 l36 60z" fill="#c0392b"/><path d="M-110 -30 l14 -40 q6 -12 20 -12 h110 q14 0 22 12 l20 40z" fill="#9fd0ff"/><path d="M-110 -30 l14 -40 q6 -12 20 -12 h110 q14 0 22 12 l20 40" stroke="#c0392b" stroke-width="10" fill="none"/><circle cx="-90" cy="34" r="30" fill="#222"/><circle cx="110" cy="34" r="30" fill="#222"/><circle cx="-90" cy="34" r="12" fill="#bbb"/><circle cx="110" cy="34" r="12" fill="#bbb"/><path d="M-120 -84 q110 -24 220 0 v12 q-110 -18 -220 0z" fill="#f4fbff"/><rect x="-40" y="-104" width="80" height="22" rx="4" fill="#2e7d32"/><path d="M-30 -104 l60 22 M30 -104 l-60 22" stroke="#ffd23f" stroke-width="4"/></g>`;
  s += `<rect x="2240" y="1180" width="140" height="180" fill="#7a5233"/><path d="M2225 1185 l85 -60 l85 60z" fill="#5a3a22"/><path d="M2225 1185 l85 -60 l85 60" stroke="#f4fbff" stroke-width="14" fill="none"/><rect x="2280" y="1260" width="60" height="100" fill="#4a2e18"/><rect x="2252" y="1210" width="40" height="34" fill="#ffd98a"/>`; // shed
  s += `<rect x="2180" y="1320" width="10" height="60" fill="#555"/><rect x="2160" y="1290" width="50" height="34" rx="12" fill="#2f6fde"/><rect x="2205" y="1290" width="4" height="22" fill="#e53935"/>`; // mailbox
  s += tree(2330, 1500, 220, R, true);
  s += lights(R, 2240, 1190, 2380, 1190, 8, 10);
  s += scatter(R, [[1920, 2380, 1560, 9], [2250, 2370, 1360, 4], [1930, 2200, 1420, 4]], 3, [0, 1, 5, 9, 11, 7], 1.05);

  // ---------- room name plates ----------
  for (const r of ROOMS.slice(1)) {
    const lx = r.x + 16, ly = r.y + 34;
    const label = r.name.toUpperCase();
    s += `<g class="plate"><rect x="${lx}" y="${ly - 22}" width="${label.length * 13 + 22}" height="30" rx="15" fill="#0b1630" opacity=".55"/><text x="${lx + 11}" y="${ly}" font-size="17" font-weight="800" letter-spacing="1.5" fill="#fff" font-family="Fredoka, Arial">${label}</text></g>`;
  }
  s += `<g id="layer"></g><g id="fx"></g></svg>`;
  return s;
}
