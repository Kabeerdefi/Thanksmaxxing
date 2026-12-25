// STASHED: Christmas hide-and-seek in one big house.
// One Durable Object per room keeps the game state and talks to phones over WebSockets.

const ITEMS = ['duck', 'key', 'cane', 'mitten', 'remote', 'glasses', 'car', 'globe', 'ginger', 'bell', 'sock', 'phone', 'present', 'bauble', 'cookie', 'mug', 'wallet', 'earbuds', 'lipstick', 'toothbrush', 'watch', 'candle', 'cracker', 'spoon', 'pinecone', 'dice', 'book', 'slipper', 'chocolate', 'orange', 'frame', 'clock', 'calendar', 'wreath', 'perfume', 'hairbrush', 'pen', 'usb', 'battery', 'salt', 'teabag', 'star', 'snowman', 'soldier', 'brick', 'notepad', 'lipbalm', 'cupcake', 'scissors', 'tape'];
const WALL_ITEMS = new Set(['frame', 'clock', 'calendar', 'wreath']);
const ITEM_NAME = {
  duck: 'rubber duck', key: 'golden key', cane: 'candy cane', mitten: 'red mitten',
  remote: 'TV remote', glasses: "Grandpa's glasses", car: 'toy car', globe: 'snow globe',
  ginger: 'gingerbread man', bell: 'jingle bell', sock: 'lost sock', phone: "Dad's phone",
  present: 'tiny present', bauble: 'glass bauble', cookie: "Santa's cookie", mug: 'cocoa mug', wallet: "Mum's wallet",
  earbuds: 'earbuds case', lipstick: 'red lipstick', toothbrush: 'toothbrush', watch: 'gold watch', candle: 'candle',
  cracker: 'Christmas cracker', spoon: 'silver spoon', pinecone: 'pine cone', dice: 'board-game die', book: 'pocket diary',
  slipper: 'fluffy slipper', chocolate: 'chocolate bar', orange: 'satsuma',
  frame: 'picture frame', clock: 'wall clock', calendar: 'advent calendar', wreath: 'mini wreath',
  perfume: 'perfume bottle',
  hairbrush: 'hairbrush',
  pen: 'ballpoint pen',
  usb: 'usb stick',
  battery: 'aa battery',
  salt: 'salt shaker',
  teabag: 'tea bag',
  star: 'tree-top star',
  snowman: 'snowman figure',
  soldier: 'toy soldier',
  brick: 'toy brick',
  notepad: 'sticky notes',
  lipbalm: 'lip balm',
  cupcake: 'cupcake',
  scissors: 'scissors',
  tape: 'sticky tape',
};
const TEAM_NAMES = ['Team Tinsel', 'Team Gingerbread'];
const HIDE_MS = 120000;
const SEEK_MS = 0; // no limit
const IDLE_MS = 10 * 60 * 1000;
const HINT_MS = 45000;
const ROUNDS = 3;
const FAST_MS = 6000;
const MAX_PLAYERS = 20;
// 3D rooms: id -> centre x (rooms sit 30 m apart on the x axis), width, depth.
const ROOMS3D = {
  living: { cx: 0, w: 7, d: 6 }, kitchen: { cx: 30, w: 6, d: 5 }, bed: { cx: 60, w: 6, d: 5 },
  kids: { cx: 90, w: 6, d: 5 }, bath: { cx: 120, w: 4, d: 4 }, attic: { cx: 150, w: 7, d: 6 },
  hall: { cx: 180, w: 5, d: 9 }, garden: { cx: 210, w: 16, d: 16 },
};
const ROOM_IDS = Object.keys(ROOMS3D);
function autoSpot() {
  const id = pick(ROOM_IDS), r = ROOMS3D[id];
  const sx = (Math.random() < 0.5 ? -1 : 1) * r.w * (0.25 + Math.random() * 0.2);
  const sz = (Math.random() < 0.5 ? -1 : 1) * r.d * (0.25 + Math.random() * 0.2);
  return { room: id, x: r.cx + sx, y: 0.1, z: sz };
}
const OLD_SPOTS = [
  [700, 1300], [900, 1180], [1300, 1290], [1500, 1150], [1720, 1300], [640, 820], [860, 760],
  [1100, 850], [1450, 840], [1700, 780], [900, 440], [1300, 430], [1500, 445], [200, 1380],
  [380, 1300], [2050, 1390], [2250, 1330], [2150, 1250], [1050, 1300], [1400, 700],
];

const ROAST_FAST = [
  'Found in {t}s. {owner}, that was not hiding. That was displaying.',
  '{t} seconds. {owner} hid the {item} like it owed them nothing.',
  '{owner} put the {item} in plain sight and called it a strategy.',
  'Santa saw that one from the North Pole, {owner}.',
  '{t}s. Even the dog would have found the {item}, {owner}.',
  '{owner}, you had 35 seconds and a whole house.',
];
const FIND_LINES = [
  '{finder} found {owner}\'s {item}.',
  '{finder} snatched the {item}.',
  '{finder} spotted the {item}. {owner} is quiet now.',
];

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? ''));
const BOT_NAMES = ['Aunty May', 'Grandpa Joe', 'Cousin Leo', 'Mia', 'Uncle Ray', 'Nana Rose', 'Sam', 'Lily', 'Max', 'Ivy'];
const BOT_AV = ['p1', 'p0', 'p4', 'p6', 'p2', 'p3', 'p5', 'p7', 'p8', 'p9'];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/ws\/([A-Z]{4})$/);
    if (m) return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
    if (url.pathname === '/api/config') return Response.json({ google: env.GOOGLE_CLIENT_ID || '' });
    if (url.pathname === '/api/google' && req.method === 'POST') {
      const { credential } = await req.json().catch(() => ({}));
      if (!credential || !env.GOOGLE_CLIENT_ID) return Response.json({ ok: false }, { status: 400 });
      const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential));
      const t = await r.json().catch(() => ({}));
      if (!r.ok || t.aud !== env.GOOGLE_CLIENT_ID || !/accounts\.google\.com$/.test(t.iss || '')) return Response.json({ ok: false }, { status: 401 });
      return Response.json({ ok: true, name: String(t.given_name || t.name || '').slice(0, 18), picture: t.picture || '' });
    }
    if (url.pathname === '/api/pic') {
      const u = url.searchParams.get('u') || '';
      if (!/^https:\/\/lh\d\.googleusercontent\.com\//.test(u)) return new Response('no', { status: 400 });
      const r = await fetch(u); return new Response(r.body, { headers: { 'content-type': r.headers.get('content-type') || 'image/jpeg', 'cache-control': 'max-age=86400' } });
    }
    if (url.pathname === '/api/new') {
      const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
      let c = '';
      for (let i = 0; i < 4; i++) c += A[Math.floor(Math.random() * A.length)];
      return Response.json({ code: c });
    }
    return env.ASSETS.fetch(req);
  },
};

export class Room {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.socks = new Map(); // ws -> pid
    this.timer = null;
    this.reset();
  }

  reset() {
    this.s = {
      phase: 'lobby', round: 0, host: null, players: {}, order: [],
      place: {}, // pid -> {item, x, y, placed, team, round}
      found: {}, // pid (owner) -> {by, t}
      seekStart: 0, phaseEnds: 0, roundScore: [0, 0], totals: [0, 0], wins: [0, 0], roundWinners: [],
      stats: {}, // pid -> {finds, hidden, foundTimes:[], unfound}
      summary: null, awards: null, strikes: {}, frozen: {}, shuffled: false, pfps: {}, spots: [],
    };
  }

  async fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('expected websocket', { status: 426 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    server.addEventListener('message', (e) => { try { this.onMsg(server, JSON.parse(e.data)); } catch (err) { /* bad message */ } });
    server.addEventListener('close', () => this.onClose(server));
    server.addEventListener('error', () => this.onClose(server));
    return new Response(null, { status: 101, webSocket: client });
  }

  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch {} }
  toast(text, kind = 'info', extra = {}) { for (const ws of this.socks.keys()) this.send(ws, { t: 'toast', text, kind, ...extra }); }

  teamSize(t) { return this.s.order.filter((id) => this.s.players[id].team === t).length; }

  onMsg(ws, m) {
    const s = this.s;
    if (m.t === 'join') {
      const pid = clean(m.pid, 40);
      const name = clean(m.name, 18) || 'Elf';
      if (!pid) return;
      let p = s.players[pid];
      if (!p) {
        if (s.order.length >= MAX_PLAYERS) return this.send(ws, { t: 'error', text: 'This room is full (20 players).' });
        const team = s.shuffled ? (this.teamSize(0) <= this.teamSize(1) ? 0 : 1) : null;
        p = s.players[pid] = { id: pid, name, team, on: true, av: clean(m.av, 12) };
        s.order.push(pid);
        s.stats[pid] = { finds: 0, hidden: 0, foundTimes: [], unfound: 0 };
        if (team !== null) this.toast(`${name} joined ${TEAM_NAMES[team]}.`);
      } else { p.name = name; if (m.av) p.av = clean(m.av, 12); }
      p.on = true;
      for (const [w, id] of this.socks) if (id === pid && w !== ws) { try { w.close(4000, 'replaced'); } catch {} this.socks.delete(w); }
      this.socks.set(ws, pid);
      if (!s.host || !s.players[s.host]?.on || s.players[s.host]?.bot) s.host = pid;
      for (const [id, data] of Object.entries(s.pfps)) this.send(ws, { t: 'pfp', id, data });
      if (s.phase === 'hide' && !s.place[pid]) this.giveItem(pid);
      return this.broadcast();
    }
    const pid = this.socks.get(ws);
    if (!pid || !s.players[pid]) return;
    const isHost = pid === s.host;

    
    if (m.t === 'shuffle' && isHost && s.phase === 'lobby') {
      shuffle(s.order).forEach((id, i) => { s.players[id].team = i % 2; });
      s.shuffled = true;
      return this.broadcast();
    }
    if (m.t === 'pfp' && typeof m.data === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(m.data) && m.data.length < 40000) {
      s.pfps[pid] = m.data;
      for (const w of this.socks.keys()) this.send(w, { t: 'pfp', id: pid, data: m.data });
      return;
    }
    if (m.t === 'spots' && isHost && Array.isArray(m.list)) {
      s.spots = m.list.slice(0, 120).filter((v) => Array.isArray(v) && ROOMS3D[v[0]] && v.slice(1).every((n) => Number.isFinite(n)))
        .filter(([id, x, y, z]) => { const r = ROOMS3D[id]; return Math.abs(x - r.cx) <= r.w && Math.abs(z) <= r.d && y >= -0.1 && y <= 2; })
        .map(([room, x, y, z]) => ({ room, x, y, z }));
      return;
    }
    if (m.t === 'addbot' && isHost && s.phase === 'lobby') {
      if (s.order.length >= MAX_PLAYERS) return this.send(ws, { t: 'error', text: 'The room is full.' });
      const used = new Set(s.order.map((id) => s.players[id].name));
      const name = BOT_NAMES.find((n) => !used.has(n)) || `Elf ${s.order.length}`;
      const id = 'bot_' + Math.random().toString(36).slice(2, 8);
      const team = s.shuffled ? (this.teamSize(0) <= this.teamSize(1) ? 0 : 1) : null;
      s.players[id] = { id, name, team, on: true, bot: true, av: BOT_AV[BOT_NAMES.indexOf(name) % BOT_AV.length] || 'p0' };
      s.order.push(id);
      s.stats[id] = { finds: 0, hidden: 0, foundTimes: [], unfound: 0 };
      return this.broadcast();
    }
    if (m.t === 'kick' && isHost && m.id !== pid && s.players[m.id]) {
      const name = s.players[m.id].name;
      this.removePlayer(m.id, 'kicked');
      this.toast(`${name} was removed by the host.`, 'out');
      return this.endIfEmpty() || this.broadcast();
    }
    if (m.t === 'close' && isHost) {
      for (const id of [...s.order]) if (id !== pid) this.removePlayer(id, 'closed');
      this.toLobby();
      return;
    }
    if (m.t === 'leave') {
      const name = s.players[pid].name;
      this.removePlayer(pid, 'left');
      this.toast(`${name} left the room.`, 'out');
      return this.endIfEmpty() || this.broadcast();
    }
    if (m.t === 'rmbot' && isHost && s.phase === 'lobby' && s.players[m.id]?.bot) {
      delete s.players[m.id]; delete s.stats[m.id]; s.order = s.order.filter((x) => x !== m.id);
      return this.broadcast();
    }
    if (m.t === 'start' && isHost && (s.phase === 'lobby')) {
      if (!s.shuffled || s.order.some((id) => s.players[id].team === null)) return this.send(ws, { t: 'error', text: 'Shuffle the teams first.' });
      if (this.teamSize(0) < 1 || this.teamSize(1) < 1) return this.send(ws, { t: 'error', text: 'Both teams need at least one player.' });
      s.round = 0; s.totals = [0, 0]; s.wins = [0, 0]; s.roundWinners = [];
      for (const id of s.order) s.stats[id] = { finds: 0, hidden: 0, foundTimes: [], unfound: 0 };
      return this.startHide();
    }
    if (m.t === 'place' && s.phase === 'hide') {
      const pl = s.place[pid];
      if (!pl) return;
      const rm = ROOMS3D[m.room];
      if (!rm) return;
      pl.room = m.room;
      pl.x = Math.max(rm.cx - rm.w, Math.min(rm.cx + rm.w, Number(m.x) || 0));
      pl.y = Math.max(-0.5, Math.min(6, Number(m.y) || 0));
      pl.z = Math.max(-rm.d, Math.min(rm.d, Number(m.z) || 0));
      pl.rot = (Number(m.rot) || 0) % 360;
      pl.wall = !!m.wall && WALL_ITEMS.has(pl.item);
      pl.placed = true;
      return this.broadcast();
    }
    if (m.t === 'pickitem' && s.phase === 'hide' && s.place[pid] && !s.place[pid].placed && (s.place[pid].choices || []).includes(m.item)) { s.place[pid].item = m.item; s.place[pid].wall = false; return this.broadcast(); }
    if (m.t === 'unplace' && s.phase === 'hide' && s.place[pid]) { s.place[pid].placed = false; return this.broadcast(); }
    if (m.t === 'tap' && s.phase === 'seek') return this.tap(ws, pid, m);
    if (m.t === 'next' && isHost && s.phase === 'roundEnd') {
      if (s.summary && s.summary.decided) return this.finish();
      return this.startHide();
    }
    if (m.t === 'skip' && isHost && (s.phase === 'hide' || s.phase === 'seek')) {
      return s.phase === 'hide' ? this.startSeek() : this.endRound();
    }
    if (m.t === 'again' && isHost && s.phase === 'over') return this.toLobby();
    if (m.t === 'endgame' && isHost && s.phase !== 'lobby') { this.toast('The host ended the game.', 'out'); return this.toLobby(); }
    if (m.t === 'react' && typeof m.e === 'string' && ['😂', '😱', '🔥', '🎄', '👀'].includes(m.e)) {
      for (const w of this.socks.keys()) this.send(w, { t: 'react', e: m.e, name: s.players[pid].name });
    }
  }

  spot() { // a real surface spot from the host's scene, not already used; falls back to a floor spot
    const used = new Set(Object.values(this.s.place).filter((p) => p.placed).map((p) => `${p.x},${p.z}`));
    const free = (this.s.spots || []).filter((p) => !used.has(`${p.x},${p.z}`));
    return free.length ? { ...pick(free) } : autoSpot();
  }

  removePlayer(id, why) {
    const s = this.s;
    for (const [w, pid] of this.socks) if (pid === id) { this.send(w, { t: 'removed', why }); this.socks.delete(w); try { w.close(4001, why); } catch {} }
    delete s.players[id]; delete s.stats[id]; delete s.pfps[id]; delete s.place[id]; delete s.found[id];
    s.order = s.order.filter((x) => x !== id);
    if (s.host === id) s.host = s.order.find((x) => s.players[x].on && !s.players[x].bot) || null;
  }
  // a game can't go on with an empty team: back to the lobby
  endIfEmpty() {
    const s = this.s;
    if (s.phase !== 'hide' && s.phase !== 'seek') return false;
    if ([0, 1].some((t) => !s.order.some((id) => s.players[id].team === t))) { this.toast('Not enough players left. Back to the lobby.', 'out'); this.toLobby(); return true; }
    if (s.phase === 'seek') for (const t of [0, 1]) {
      const theirs = Object.entries(s.place).filter(([o, pl]) => pl.team === t && s.players[o]);
      if (theirs.length && theirs.every(([o]) => s.found[o])) { s.wipe = 1 - t; this.endRound(); return true; }
    }
    return false;
  }

  armIdle() { // 10 minutes with no finds: everyone back to the lobby. Every 45 s with no finds: a room hint.
    clearTimeout(this.idle); clearInterval(this.hintT);
    this.hintT = setInterval(() => this.hint(), HINT_MS);
    this.idle = setTimeout(() => { if (this.s.phase !== 'seek') return; this.toast('Nobody found anything for 10 minutes. Back to the lobby.', 'out'); this.toLobby(); }, IDLE_MS);
  }

  hint() {
    const s = this.s; if (s.phase !== 'seek') return clearInterval(this.hintT);
    s.hints ||= { 0: [], 1: [] };
    for (const t of [0, 1]) {
      const open = Object.entries(s.place).filter(([o, pl]) => pl.team !== t && !s.found[o] && !s.hints[t].includes(pl.room));
      if (!open.length) continue;
      const room = pick(open)[1].room; s.hints[t].push(room);
      for (const [w, id] of this.socks) if (s.players[id] && s.players[id].team === t) this.send(w, { t: 'hint', room: { living: 'living room', kitchen: 'kitchen', bed: 'bedroom', kids: 'kids room', bath: 'bathroom', attic: 'attic', hall: 'hallway', garden: 'garden' }[room] || room });
    }
    this.broadcast();
  }

  toLobby() {
    clearTimeout(this.idle); clearInterval(this.hintT);
    const s = this.s; clearTimeout(this.timer); this.clearBots();
    s.phase = 'lobby'; s.summary = null; s.awards = null; s.place = {}; s.found = {}; s.phaseEnds = 0;
    this.broadcast();
  }

  onClose(ws) {
    const pid = this.socks.get(ws);
    this.socks.delete(ws);
    if (!pid || !this.s.players[pid]) return;
    if ([...this.socks.values()].includes(pid)) return;
    this.s.players[pid].on = false;
    if (this.s.host === pid) {
      const next = this.s.order.find((id) => this.s.players[id].on && !this.s.players[id].bot);
      if (next) this.s.host = next;
    }
    if (this.s.phase === 'lobby' && this.socks.size === 0) { /* keep players so they can rejoin */ }
    this.broadcast();
  }

  giveItem(pid) {
    const s = this.s;
    const used = new Set(Object.values(s.place).map((p) => p.item));
    const free = ITEMS.filter((i) => !used.has(i));
    const pool = (free.length >= 3 ? free : ITEMS).slice().sort(() => Math.random() - 0.5);
    // always offer one wall item so someone can hang it
    const wallOne = pool.find((i) => WALL_ITEMS.has(i));
    const choices = [...new Set([wallOne, ...pool.filter((i) => i !== wallOne)])].filter(Boolean).slice(0, 3).sort(() => Math.random() - 0.5);
    s.place[pid] = { item: choices[0], choices, room: 'living', x: 0, y: 0, z: 0, rot: 0, placed: false, team: s.players[pid].team };
  }

  clearBots() { for (const t of this.botTimers || []) clearTimeout(t); this.botTimers = []; }
  later(ms, fn) { (this.botTimers ||= []).push(setTimeout(fn, ms)); }
  setTimer(ms, fn) {
    clearTimeout(this.timer); this.clearBots();
    this.s.phaseEnds = Date.now() + ms;
    this.timer = setTimeout(fn, ms);
  }

  startHide() {
    const s = this.s;
    s.round += 1;
    s.phase = 'hide'; s.place = {}; s.found = {}; s.wipe = null; s.roundScore = [0, 0]; s.summary = null; s.strikes = {}; s.frozen = {};
    for (const id of shuffle(s.order)) this.giveItem(id);
    this.setTimer(HIDE_MS, () => this.startSeek());
    // bots hide their item somewhere after a few seconds
    for (const id of s.order) if (s.players[id].bot) this.later(3000 + Math.random() * 15000, () => {
      const pl = s.place[id]; if (s.phase !== 'hide' || !pl) return;
      Object.assign(pl, this.spot()); pl.placed = true; this.broadcast();
    });
    this.broadcast();
  }

  startSeek() {
    const s = this.s;
    for (const [id, pl] of Object.entries(s.place)) {
      if (!pl.placed) {
        Object.assign(pl, this.spot()); pl.placed = true; pl.auto = true;
        if (s.players[id]) this.toast(`${s.players[id].name} forgot to hide. The ${ITEM_NAME[pl.item]} got dumped somewhere.`, 'roast');
      }
      pl.team = s.players[id]?.team ?? pl.team;
    }
    s.phase = 'seek'; s.seekStart = Date.now();
    // no time limit: the round ends when a team is wiped out or every item is found.
    clearTimeout(this.timer); s.phaseEnds = 0; this.armIdle();
    for (const id of s.order) if (s.players[id].bot) this.botSeek(id);
    this.broadcast();
  }

  tap(ws, pid, m) {
    const s = this.s;
    const now = Date.now();
    if ((s.frozen[pid] || 0) > now) return;
    if (s.found[pid]) return this.send(ws, { t: 'error', text: "You're out this round. Your item was found." });
    const team = s.players[pid].team;
    const x = Number(m.x), y = Number(m.y), z = Number(m.z);
    const r = 0.45;
    let best = null, bestD = Infinity;
    for (const [owner, pl] of Object.entries(s.place)) {
      if (pl.team === team || s.found[owner] || pl.room !== m.room) continue;
      const d = Math.hypot(pl.x - x, pl.y + 0.12 - y, pl.z - z);
      if (d < r && d < bestD) { best = owner; bestD = d; }
    }
    if (!best) {
      const st = (s.strikes[pid] || []).filter((t) => now - t < 5000);
      st.push(now);
      if (st.length >= 3) { s.frozen[pid] = now + 3000; s.strikes[pid] = []; this.send(ws, { t: 'frozen', until: s.frozen[pid] }); }
      else { s.strikes[pid] = st; this.send(ws, { t: 'miss', room: m.room, x, y, z, left: 3 - st.length }); }
      return;
    }
    this.award(pid, best);
  }

  botSeek(id) {
    const s = this.s;
    this.later(12000 + Math.random() * 22000, () => {
      if (s.phase !== 'seek' || !s.players[id] || s.found[id]) return;
      const team = s.players[id].team;
      const open = Object.keys(s.place).filter((o) => s.place[o].team !== team && !s.found[o]);
      if (open.length) this.award(id, pick(open));
      if (s.phase === 'seek') this.botSeek(id);
    });
  }

  award(pid, best) {
    const s = this.s, team = s.players[pid].team;
    this.armIdle();
    const t = Date.now() - s.seekStart;
    s.found[best] = { by: pid, t };
    s.roundScore[team] += 1;
    s.stats[pid].finds += 1;
    if (s.stats[best]) s.stats[best].foundTimes.push(t);
    const v = { finder: s.players[pid].name, owner: s.players[best]?.name || 'Someone', item: ITEM_NAME[s.place[best].item], t: (t / 1000).toFixed(1) };
    if (t < FAST_MS) this.toast(fill(pick(ROAST_FAST), v), 'roast', { item: s.place[best].item });
    else this.toast(fill(pick(FIND_LINES), v), 'find', { item: s.place[best].item });
    const owner = s.players[best];
    if (owner) this.toast(`${owner.name} got eliminated 💀`, 'out');
    for (const t of [0, 1]) {
      const theirs = Object.entries(s.place).filter(([o, pl]) => pl.team === t && s.players[o]);
      if (theirs.length && theirs.every(([o]) => s.found[o])) { s.wipe = 1 - t; this.toast(`${TEAM_NAMES[t]} wiped out!`, 'roast'); return this.endRound(); }
    }
    this.broadcast();
  }

  endRound() {
    const s = this.s; clearTimeout(this.idle); clearInterval(this.hintT); s.hints = { 0: [], 1: [] };
    clearTimeout(this.timer);
    s.phase = 'roundEnd'; s.phaseEnds = 0;
    s.totals[0] += s.roundScore[0]; s.totals[1] += s.roundScore[1];
    const items = Object.entries(s.place).map(([o, pl]) => ({ owner: o, item: pl.item, team: pl.team, room: pl.room, found: s.found[o] || null }));
    for (const it of items) { if (s.stats[it.owner]) { s.stats[it.owner].hidden += 1; if (!it.found) s.stats[it.owner].unfound += 1; } }
    const foundList = items.filter((i) => i.found).sort((a, b) => a.found.t - b.found.t);
    const unfound = items.filter((i) => !i.found);
    const finds = {};
    for (const i of foundList) finds[i.found.by] = (finds[i.found.by] || 0) + 1;
    const topSeeker = Object.entries(finds).sort((a, b) => b[1] - a[1])[0];
    const sc = s.roundScore;
    const rw = s.wipe !== undefined && s.wipe !== null ? s.wipe : (sc[0] === sc[1] ? -1 : (sc[0] > sc[1] ? 0 : 1));
    if (rw >= 0) s.wins[rw] += 1;
    s.roundWinners.push(rw);
    const decided = s.wins[0] >= 2 || s.wins[1] >= 2 || s.round >= ROUNDS;
    s.summary = {
      wins: s.wins.slice(), decided,
      round: s.round, rounds: ROUNDS, score: sc.slice(), totals: s.totals.slice(),
      winner: sc[0] === sc[1] ? -1 : (sc[0] > sc[1] ? 0 : 1),
      fastest: foundList[0] ? { owner: foundList[0].owner, item: foundList[0].item, t: foundList[0].found.t, by: foundList[0].found.by } : null,
      masters: unfound.map((i) => ({ owner: i.owner, item: i.item })),
      topSeeker: topSeeker ? { id: topSeeker[0], n: topSeeker[1] } : null,
      items,
    };
    this.broadcast();
  }

  finish() {
    const s = this.s;
    s.phase = 'over';
    const ids = s.order.filter((id) => s.stats[id]);
    const st = (id) => s.stats[id];
    const avg = (id) => (st(id).foundTimes.length ? st(id).foundTimes.reduce((a, b) => a + b, 0) / st(id).foundTimes.length : Infinity);
    const awards = {};
    const give = (id, key) => { if (id && !awards[id]) awards[id] = key; };
    const best = (f, dir = -1) => ids.slice().sort((a, b) => dir * (f(a) - f(b)))[0];
    const eagle = best((id) => st(id).finds);
    if (eagle && st(eagle).finds > 0) give(eagle, 'eagle');
    const master = best((id) => st(id).unfound);
    if (master && st(master).unfound > 0) give(master, 'master');
    const plain = best((id) => avg(id), 1);
    if (plain && avg(plain) < Infinity) give(plain, 'plain');
    for (const id of ids) give(id, 'elf');
    const T = s.totals, Wn = s.wins;
    const winner = Wn[0] !== Wn[1] ? (Wn[0] > Wn[1] ? 0 : 1) : (T[0] === T[1] ? -1 : (T[0] > T[1] ? 0 : 1));
    s.awards = {
      winner, wins: Wn.slice(), totals: T.slice(), by: awards,
      stats: Object.fromEntries(ids.map((id) => [id, { finds: st(id).finds, hidden: st(id).hidden, unfound: st(id).unfound, avg: avg(id) === Infinity ? null : Math.round(avg(id)) }])),
    };
    // everyone goes back to the same room's lobby: reshuffle or play again
    this.setTimer(25000, () => this.toLobby());
    this.broadcast();
  }

  view(pid) {
    const s = this.s;
    const me = s.players[pid];
    const myTeam = me ? me.team : -1;
    const v = {
      t: 'state', phase: s.phase, round: s.round, rounds: ROUNDS, host: s.host, you: pid, now: Date.now(),
      phaseEnds: s.phaseEnds, teams: TEAM_NAMES, roundScore: s.roundScore, totals: s.totals, wins: s.wins, roundWinners: s.roundWinners,
      players: s.order.map((id) => ({ id, name: s.players[id].name, team: s.players[id].team, on: s.players[id].on, bot: !!s.players[id].bot, av: s.players[id].av || '' })), shuffled: s.shuffled,
      summary: s.summary, awards: s.awards, frozenUntil: s.frozen[pid] || 0,
      hideMs: HIDE_MS, seekMs: SEEK_MS, seekStart: s.seekStart,
    };
    if (s.phase === 'hide') {
      v.mine = Object.entries(s.place).filter(([, pl]) => pl.team === myTeam)
        .map(([o, pl]) => ({ owner: o, item: pl.item, room: pl.room, x: pl.x, y: pl.y, z: pl.z, rot: pl.rot || 0, wall: !!pl.wall, placed: pl.placed, choices: o === pid ? pl.choices : undefined }));
    }
    if (s.phase === 'seek') {
      // Seekers see the other team's items; they must find them in the picture.
      v.targets = Object.entries(s.place).filter(([, pl]) => pl.team !== myTeam)
        .map(([o, pl]) => ({ owner: o, item: pl.item, room: pl.room, x: pl.x, y: pl.y, z: pl.z, rot: pl.rot || 0, wall: !!pl.wall, found: s.found[o] || null }));
      v.hints = (s.hints && s.hints[myTeam]) || [];
      v.mineStatus = Object.entries(s.place).filter(([, pl]) => pl.team === myTeam)
        .map(([o, pl]) => ({ owner: o, item: pl.item, found: s.found[o] || null }));
      v.out = s.found[pid] || null;
      v.alive = [0, 1].map((t) => Object.entries(s.place).filter(([o, pl]) => pl.team === t && s.players[o] && !s.found[o]).length);
    }
    return v;
  }

  broadcast() { for (const [ws, pid] of this.socks) this.send(ws, this.view(pid)); }
}
