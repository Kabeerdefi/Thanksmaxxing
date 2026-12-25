import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { flakeCanvas } from './flake.js';
import { ROOM_LIST, ITEM_NAMES as ITEMS, initScene, goRoom, currentRoom, setItems, missFx as missFx3, thumb, makeItem, setMove, onDoor, setWalkTaps, sampleSpots, setHolding, getAim, clearAimLock, aimIsWall, checkCenter, WALL_ITEMS, ITEM_TIPS, faceTo } from './scene3d.js?v=21';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const itemSvg = (k, size = 32) => `<img src="${thumb(k)}" width="${size}" height="${size}" alt="${ITEMS[k]}" draggable="false">`;

// ---------- identity ----------
let pid = localStorage.getItem('st_pid');
if (!pid) { pid = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('st_pid', pid); }
$('name').value = localStorage.getItem('st_name') || '';
// ---------- avatars ----------
const AV = { p0: ['🎅', '#ff8a7a', '#d9362b'], p1: ['🤶', '#ffb3c7', '#e0457b'], p2: ['🦌', '#e7c08a', '#a5692e'], p3: ['⛄', '#dff3ff', '#7fbbe0'], p4: ['🧝', '#a7f3c4', '#2a9d62'], p5: ['🐧', '#b9c6ff', '#4a5bd1'], p6: ['🍪', '#ffd9a0', '#d48a2c'], p7: ['🎄', '#9be7b5', '#1f7a4a'], p8: ['🐻‍❄️', '#e9f2ff', '#8aa6d6'], p9: ['🦊', '#ffc38a', '#e36a1d'] };
const pfps = {};
function avatar(p, size = 44) {
  const img = p.id && pfps[p.id];
  const st = `width:${size}px;height:${size}px`;
  if (img) return `<div class="avatar" style="${st}"><img src="${img}" alt=""></div>`;
  const a = AV[p.av] || AV['p' + ([...(p.name || 'x')].reduce((n, c) => n + c.charCodeAt(0), 0) % 10)];
  return `<div class="avatar" style="${st};background:radial-gradient(circle at 35% 30%,${a[1]},${a[2]})"><span class="em" style="font-size:${size * 0.55}px">${a[0]}</span></div>`;
}
const myProfile = () => ({ id: pid, name: localStorage.getItem('st_name') || '', av: localStorage.getItem('st_av') || 'p0' });
if (localStorage.getItem('st_pfp')) pfps[pid] = localStorage.getItem('st_pfp');

// ---------- onboarding ----------
let obAv = localStorage.getItem('st_av') || 'p0';
function obStep(n) { for (const el of document.querySelectorAll('.ob-step')) el.classList.toggle('on', +el.dataset.step === n); if (n === 1) setTimeout(() => $('name').focus(), 300); if (n === 2) renderAvGrid(); }
function renderAvGrid() {
  const nm = $('name').value.trim() || 'You';
  $('obPreviewName').textContent = nm;
  $('obPreview').innerHTML = avatar({ id: obAv === 'img' ? pid : null, av: obAv, name: nm }, 92);
  $('avGrid').innerHTML = Object.keys(AV).map((k) => `<button class="av-opt ${obAv === k ? 'on' : ''}" data-av="${k}">${avatar({ av: k }, 58)}</button>`).join('')
    + `<button class="av-opt ${obAv === 'img' ? 'on' : ''}" data-av="up">${pfps[pid] ? avatar({ id: pid }, 58) : '<div class="avatar av-up" style="width:58px;height:58px">📷<span>Photo</span></div>'}</button>`;
}
$('avGrid').onclick = (e) => {
  const b = e.target.closest('.av-opt'); if (!b) return;
  if (b.dataset.av === 'up') return $('pfpFile').click();
  obAv = b.dataset.av; renderAvGrid(); buzz(10);
};
$('pfpFile').onchange = async () => {
  const f = $('pfpFile').files[0]; if (!f) return;
  const im = new Image(); im.src = URL.createObjectURL(f); await im.decode().catch(() => {});
  const c = document.createElement('canvas'); c.width = c.height = 160;
  const k = Math.min(im.width, im.height);
  c.getContext('2d').drawImage(im, (im.width - k) / 2, (im.height - k) / 2, k, k, 0, 0, 160, 160);
  const data = c.toDataURL('image/jpeg', 0.8);
  pfps[pid] = data; localStorage.setItem('st_pfp', data); obAv = 'img'; renderAvGrid();
};
for (const b of document.querySelectorAll('[data-next]')) b.onclick = () => {
  const cur = +document.querySelector('.ob-step.on').dataset.step;
  if (cur === 1 && !$('name').value.trim()) return err('Pick a username first.');
  obStep(cur + 1);
};
// ---------- Google sign-in (shown only when the server has a client id) ----------
async function picToData(url) {
  const im = new Image(); im.crossOrigin = 'anonymous'; im.src = '/api/pic?u=' + encodeURIComponent(url.replace(/=s\d+-c$/, '=s320-c'));
  await im.decode();
  const c = document.createElement('canvas'); c.width = c.height = 160;
  const k = Math.min(im.width, im.height);
  c.getContext('2d').drawImage(im, (im.width - k) / 2, (im.height - k) / 2, k, k, 0, 0, 160, 160);
  return c.toDataURL('image/jpeg', 0.8);
}
async function onGoogle(res) {
  try {
    const r = await fetch('/api/google', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ credential: res.credential }) });
    const j = await r.json(); if (!j.ok) throw 0;
    localStorage.setItem('st_google', '1');
    if (j.name) $('name').value = j.name;
    if (j.picture) { try { const d = await picToData(j.picture); pfps[pid] = d; localStorage.setItem('st_pfp', d); obAv = 'img'; } catch {} }
    buzz([10, 20, 10]); obStep(1);
  } catch { err('Google sign-in didn\'t work. Try again.'); }
}
(async () => {
  try {
    const { google: cid } = await (await fetch('/api/config')).json();
    if (!cid) { $('gWait').textContent = 'Sign-in is down right now. Try again soon.'; return; }
    const go = () => {
      if (!window.google?.accounts?.id) return setTimeout(go, 300);
      google.accounts.id.initialize({ client_id: cid, callback: onGoogle, ux_mode: 'popup' });
      google.accounts.id.renderButton($('gBtn'), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'continue_with', width: 280 });
      $('gWait').remove();
    };
    go();
  } catch { $('gWait').textContent = 'Couldn\'t reach sign-in. Check your internet and reload.'; }
})();
$('name').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('obName').click(); });
$('obDone').onclick = () => {
  const n = $('name').value.trim(); if (!n) return obStep(1);
  localStorage.setItem('st_name', n); localStorage.setItem('st_av', obAv === 'img' ? 'p0' : obAv);
  if (obAv !== 'img') { localStorage.removeItem('st_pfp'); delete pfps[pid]; }
  homeMode(); buzz([20, 30, 20]);
  if (pendingJoin) { const c = pendingJoin; pendingJoin = null; connect(c); }
};
// signed in = has a username AND signed in with Google; old guest players must sign in first
const known = () => !!localStorage.getItem('st_name') && localStorage.getItem('st_google') === '1';
$('btnSignOut').onclick = () => {
  if (!confirm('Sign out of STASHED on this phone?')) return;
  for (const k of ['st_name', 'st_av', 'st_pfp', 'st_google']) localStorage.removeItem(k);
  delete pfps[pid]; try { google.accounts.id.disableAutoSelect(); } catch {}
  $('name').value = ''; obAv = 'p0'; homeMode(); obStep(0);
};
$('btnEdit').onclick = () => { $('homeMain').style.display = 'none'; $('onboard').style.display = 'block'; obStep(1); };
function homeMode() {
  const has = known();
  if (!has) obStep(0);
  $('onboard').style.display = has ? 'none' : 'block';
  $('homeMain').style.display = has ? 'block' : 'none';
  if (has) { $('meAv').innerHTML = avatar(myProfile(), 52); $('meName').textContent = localStorage.getItem('st_name'); }
}
let pendingJoin = null;
const qs = new URLSearchParams(location.search);
if (qs.get('r')) $('code').value = qs.get('r').toUpperCase().slice(0, 4);

let ws = null, room = null, S = null, offset = 0, retry = 0, lastPhase = null, lastRound = 0;

function err(t) { const e = $('err'); e.textContent = t; e.style.display = 'block'; clearTimeout(err.h); err.h = setTimeout(() => (e.style.display = 'none'), 3200); }
function show(id) { for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id); document.body.classList.toggle('ingame', id === 'game'); }
function nameOk() { const n = localStorage.getItem('st_name'); if (!known()) { homeMode(); return null; } return n; }

$('btnCreate').onclick = async () => {
  const n = nameOk(); if (!n) return;
  try { const r = await fetch('/api/new').then((x) => x.json()); connect(r.code); } catch { err('Could not reach the game server.'); }
};
$('btnJoin').onclick = () => { const n = nameOk(); if (!n) return; const c = $('code').value.trim().toUpperCase(); if (!/^[A-Z]{4}$/.test(c)) return err('Room codes are 4 letters.'); connect(c); };
$('code').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('btnJoin').click(); });

function connect(code) {
  room = code;
  history.replaceState(null, '', `?r=${code}`); if (!history.state || !history.state.g) history.pushState({ g: 1 }, '', `?r=${code}`);
  const url = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/${code}`;
  ws = new WebSocket(url);
  ws.onopen = () => { retry = 0; send({ t: 'join', pid, name: localStorage.getItem('st_name') || 'Elf', av: localStorage.getItem('st_av') || '' }); if (pfps[pid] && localStorage.getItem('st_pfp')) send({ t: 'pfp', data: pfps[pid] }); };
  ws.onmessage = (e) => onMsg(JSON.parse(e.data));
  ws.onclose = (e) => { if (e.code === 4000 || e.code === 4001 || leaving) return; setTimeout(() => connect(room), Math.min(4000, 500 * 2 ** retry++)); };
}
const send = (o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };

function onMsg(m) {
  if (m.t === 'state') { offset = m.now - Date.now(); S = m; render(); return; }
  if (m.t === 'toast') return toast(m.text, m.kind);
  if (m.t === 'error') return err(m.text);
  if (m.t === 'miss') return missFx(m.room, m.x, m.y, m.z, m.left);
  if (m.t === 'frozen') { buzz([60, 40, 60]); return; }
  if (m.t === 'react') return floatEmo(m.e, m.name);
  if (m.t === 'removed') { kickedOut(m.why); return; }
  if (m.t === 'hint') { toast(`👀 Psst… something of theirs is in the ${m.room}.`, 'find'); buzz([15, 40, 15]); return; }
  if (m.t === 'pfp') { pfps[m.id] = m.data; if (S) render(); return; }
}

// ---------- render by phase ----------
function render() {
  document.body.classList.toggle('is-host', S.host === pid);
  const phaseChanged = S.phase !== lastPhase || S.round !== lastRound;
  lastPhase = S.phase; lastRound = S.round;
  if (S.phase === 'lobby') { show('lobby'); renderLobby(); }
  else if (S.phase === 'hide' || S.phase === 'seek') { show('game'); renderGame(phaseChanged); }
  else if (S.phase === 'roundEnd') { show('result'); if (phaseChanged) renderResult(); }
  else if (S.phase === 'over') { show('over'); if (phaseChanged) renderOver(); }
}

const AVC = ['#ffd25a', '#9fe8ff', '#ff9a8b', '#a7f3c4', '#d7b8ff', '#ffc38a'];
const avCol = (n) => AVC[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % AVC.length];
function me() { return S.players.find((p) => p.id === pid); }
const nameOf = (id) => S.players.find((p) => p.id === id)?.name || 'Someone';

let spotsSent = null;
function renderLobby() {
  if (S.host === pid && spotsSent !== room) { spotsSent = room; try { send({ t: 'spots', list: sampleSpots(10) }); } catch {} }
  $('roomCode').innerHTML = room.split('').map((c) => `<b class="glass">${c}</b>`).join('');
  const isHost = S.host === pid;
  const rm = (p) => (isHost && p.id !== pid ? `<button class="rm" data-rm="${p.id}" data-bot="${p.bot ? 1 : ''}" data-name="${esc(p.name)}">×</button>` : '');
  const tag = (p) => (p.id === S.host ? '<span class="tagx">👑</span>' : p.bot ? '<span class="tagx">🤖</span>' : '');
  if (!S.shuffled) {
    $('pool').style.display = 'block'; $('teams').style.display = 'none'; $('teams').classList.remove('split');
    $('pool').innerHTML = `<h3>Everyone's in the room</h3><div class="sub">${S.players.length} ${S.players.length === 1 ? 'player' : 'players'} · ${isHost ? 'shuffle when everyone is here' : 'the host will shuffle the teams'}</div>
      <div class="pool-grid">${S.players.map((p, i) => `<div class="pp ${p.on ? '' : 'off'}" style="animation-delay:${i * 0.04}s">${rm(p)}${tag(p)}${avatar(p, 58)}<span>${esc(p.name)}${p.id === pid ? ' (you)' : ''}</span></div>`).join('')}</div>`;
  } else {
    $('pool').style.display = 'none'; $('teams').style.display = 'grid';
    if (!renderLobby.split) { $('teams').classList.add('split'); renderLobby.split = true; }
    $('teams').innerHTML = [0, 1].map((t) => {
      const ps = S.players.filter((p) => p.team === t);
      return `<div class="team glass t${t}"><h3>${t ? '🍪' : '✨'} ${esc(S.teams[t])}</h3>${ps.map((p) => `<div class="pl ${p.on ? '' : 'off'}">${avatar(p, 30)}<span class="nm">${esc(p.name)}${p.id === S.host ? ' 👑' : p.bot ? ' 🤖' : ''}</span>${p.id === pid ? '<span class="you">YOU</span>' : rm(p).replace('class="rm"', 'class="rm" style="position:static;margin-left:auto"')}</div>`).join('') || '<div class="muted" style="font-size:13px;text-align:left">Nobody yet</div>'}</div>`;
    }).join('');
  }
  if (!S.shuffled) renderLobby.split = false;
  $('btnShuffle').textContent = S.shuffled ? 'Reshuffle 🎲' : 'Shuffle teams 🎲';
  $('btnShuffle').className = 'btn host-only ' + (S.shuffled ? 'btn-ghost' : 'btn-gold');
  $('btnStart').style.display = isHost && S.shuffled ? 'block' : 'none';
  $('waitHost').textContent = S.shuffled ? 'Teams are set. Waiting for the host to start' : 'Waiting for the host to shuffle the teams';
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-rm]'); if (!b) return;
  if (b.dataset.bot) return send({ t: 'rmbot', id: b.dataset.rm });
  ask('🚫', `Remove ${b.dataset.name}?`, 'They go back to the home screen. They can join again with the code.', 'Remove', () => send({ t: 'kick', id: b.dataset.rm }));
});
// ---------- leaving, removing, back button ----------
let leaving = false;
function ask(e, title, text, yes, fn) {
  $('cfE').textContent = e; $('cfT').textContent = title; $('cfP').textContent = text; $('cfYes').textContent = yes;
  $('confirm').classList.add('on');
  $('cfYes').onclick = () => { $('confirm').classList.remove('on'); fn(); };
  $('cfNo').onclick = () => $('confirm').classList.remove('on');
}
function goHome(msg) {
  leaving = true; try { ws && ws.close(4000); } catch {}
  ws = null; S = null; room = null; lastPhase = null; history.replaceState(null, '', '/');
  setHolding(null); show('home'); homeMode(); if (msg) err(msg);
  setTimeout(() => { leaving = false; }, 500);
}
function kickedOut(why) { goHome(why === 'kicked' ? 'The host removed you. Ask for the code to join again.' : why === 'closed' ? 'The host closed the room.' : null); }
const leaveRoom = () => ask('🚪', S && (S.phase === 'hide' || S.phase === 'seek') ? 'Leave the game?' : 'Leave the room?', 'Your team will play without you. You can rejoin any time with the room code.', 'Leave', () => { send({ t: 'leave' }); goHome(); });
$('btnLeave').onclick = leaveRoom; $('btnLeaveG').onclick = leaveRoom;
$('btnClose').onclick = () => ask('🧹', 'Close the room?', 'Everyone else gets sent back to the home screen.', 'Close room', () => send({ t: 'close' }));
$('btnEnd').onclick = () => ask('⏹', 'End this game?', 'Everyone goes back to the lobby.', 'End game', () => send({ t: 'endgame' }));
// the phone's back button asks first instead of dropping you out
addEventListener('popstate', () => { if (!room) return; history.pushState({ g: 1 }, '', location.href); leaveRoom(); });
addEventListener('beforeunload', (e) => { if (room && S && S.phase !== 'lobby') { e.preventDefault(); e.returnValue = ''; } });
$('btnBot').onclick = () => { send({ t: 'addbot' }); buzz(10); };
$('btnShuffle').onclick = () => send({ t: 'shuffle' });
$('btnStart').onclick = () => send({ t: 'start' });
$('btnInvite').onclick = async () => {
  const link = `${location.origin}/?r=${room}`;
  const text = `Christmas hide and seek 🎁 Join my room ${room}`;
  if (navigator.share) { try { await navigator.share({ title: 'STASHED', text, url: link }); return; } catch {} }
  try { await navigator.clipboard.writeText(link); toast('Invite link copied 🔗'); } catch { prompt('Copy this link', link); }
};
$('btnSkip').onclick = () => send({ t: 'skip' });

// ---------- the world: walk-inside 3D rooms ----------
const view = $('view');
initScene($('stage'), { onTap: worldTap });
const ROOMS = ROOM_LIST;
const RICON = { living: '🛋️', kitchen: '🍳', bed: '🛏️', kids: '🧸', bath: '🛁', attic: '📦', hall: '🚪', garden: '⛄' };
const PLAN = ['attic', 'bed', 'bath', 'kids', 'hall', 'kitchen', 'living', 'garden'];
$('rooms').innerHTML = `<div class="glass mapbox"><h3>House map</h3><div class="sub">Tap a room to go there</div><div class="plan">${PLAN.map((id) => `<button class="room" data-id="${id}"><i>${RICON[id]}</i>${ROOMS.find((r) => r.id === id).name}</button>`).join('')}</div></div>`;
$('btnMap').onclick = () => $('rooms').classList.add('on');
$('btnMenu').onclick = () => $('menu').classList.toggle('on');
$('menu').addEventListener('click', () => $('menu').classList.remove('on'));
$('btnReact').onclick = () => $('react').classList.toggle('on');
function enterRoom(id, fade = true, from) {
  const ov = $('fade');
  const go = () => { goRoom(id, from); const rn = $('roomname'); rn.textContent = ROOMS.find((r) => r.id === id)?.name || ''; rn.classList.remove('show'); void rn.offsetWidth; rn.classList.add('show'); for (const b of document.querySelectorAll('.room')) b.classList.toggle('on', b.dataset.id === id); if (S) renderLayer(); };
  if (!fade) return go();
  ov.classList.add('on'); setTimeout(() => { go(); ov.classList.remove('on'); }, 230);
}
onDoor((to, from) => { enterRoom(to, true, from); buzz(12); });
// ---------- joystick: drag the knob to walk ----------
(() => {
  const j = $('joy'), k = $('joyKnob'); let id = null, cx = 0, cy = 0;
  const R = 46;
  j.addEventListener('pointerdown', (e) => { e.stopPropagation(); id = e.pointerId; j.setPointerCapture(id); const r = j.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; mv(e); j.classList.add('on'); });
  const mv = (e) => { if (e.pointerId !== id) return; let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; } k.style.transform = `translate(${dx}px,${dy}px)`; setMove(dx / R, -dy / R); };
  j.addEventListener('pointermove', (e) => { e.stopPropagation(); mv(e); });
  const up = (e) => { if (e.pointerId !== id) return; id = null; k.style.transform = ''; setMove(0, 0); j.classList.remove('on'); };
  j.addEventListener('pointerup', up); j.addEventListener('pointercancel', up);
})();
$('rooms').onclick = (e) => { const b = e.target.closest('.room'); $('rooms').classList.remove('on'); if (b && b.dataset.id !== currentRoom()) enterRoom(b.dataset.id); };
enterRoom('living', false);

// ---------- taps ----------
let myRot = 0;
function worldTap(hit) {
  if (!S) return;
  if (S.phase === 'hide') { if (hit.preview) buzz(8); } else if (S.phase === 'seek') {
    if ((S.frozenUntil || 0) > Date.now() + offset || S.out) return;
    send({ t: 'tap', room: hit.room, x: hit.point.x, y: hit.point.y + (hit.item ? 0.12 : 0), z: hit.point.z });
  }
}
function missFx(room, x, y, z, left) {
  missFx3(room, x, y, z);
  if (left === 1) toast('One more wrong tap and you freeze 🥶');
  buzz(30);
}
function renderLayer() {
  if (!S) return;
  if (S.phase === 'hide') setItems((S.mine || []).filter((i) => i.placed), { me: pid, nameOf, mode: 'hide' });
  else if (S.phase === 'seek') setItems(S.targets || [], { me: pid, nameOf, mode: 'seek' });
  else setItems([], { mode: 'none' });
}

// ---------- game HUD ----------
let tick = null;
function renderGame(changed) {
  const you = me();
  if (changed) {
    myRot = 0;
    $('mission').classList.remove('tuck'); clearTimeout(renderGame.tk); renderGame.tk = setTimeout(() => $('mission').classList.add('tuck'), 6000);
    if (S.phase === 'hide') enterRoom('living');
    if (S.phase === 'seek') { enterRoom('living'); countdown(); buzz([40, 60, 40]); }
  }
  const ph = $('phaseLbl');
  ph.textContent = S.phase === 'hide' ? `HIDE · R${S.round}` : `SEEK · R${S.round}`;
  ph.className = 'phase ' + S.phase;
  const sc = S.roundScore;
  $('scoreLbl').innerHTML = S.phase === 'seek' ? `<span class="s0">${sc[0]}</span><span style="opacity:.5">–</span><span class="s1">${sc[1]}</span>` : `<span style="font-size:13px;font-family:Fredoka;color:var(--muted)">${esc(S.teams[you?.team ?? 0])}</span>`;
  renderLayer();
  setWalkTaps(S.phase === 'seek');
  const roomName = (id) => ROOMS.find((r) => r.id === id)?.name || '';
  if (S.phase === 'hide') {
    const mine = (S.mine || []).find((i) => i.owner === pid);
    setHolding(mine && !mine.placed ? mine.item : null);
    $('mission').innerHTML = mine
      ? `<div class="holding"><div class="big">${itemSvg(mine.item, 52)}</div><div><small>${mine.placed ? 'Hidden ✓' : "You're holding"}</small><br><b>${ITEMS[mine.item]}</b><div class="sub">${mine.placed ? `In the ${roomName(mine.room).toLowerCase()}. Pick it up to move it.` : `Blends in: ${ITEM_TIPS[mine.item] || 'anywhere sneaky'}.`}</div></div></div>${!mine.placed && mine.choices && mine.choices.length > 1 ? `<div class="pickrow"><small>Swap for</small>${mine.choices.filter((c) => c !== mine.item).map((c) => `<button class="pick" data-pick="${c}">${itemSvg(c, 30)}<span>${ITEMS[c]}</span></button>`).join('')}</div>` : ''}`
      : `<div><b>Hold on…</b><div class="sub">You'll get an item next round.</div></div>`;
    $('mission').classList.remove('tuck');
    $('mission').querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => { send({ t: 'pickitem', item: b.dataset.pick }); buzz(10); }; });
    $('dropbar').classList.toggle('on', !!mine);
    $('dropbar').innerHTML = !mine ? '' : mine.placed
      ? `<div class="done">✓ Hidden in the ${roomName(mine.room).toLowerCase()}</div><div class="row2"><button class="btn btn-ghost small" id="btnShow">📍 Show me</button><button class="btn btn-ghost small" id="btnPick">↩ Pick up</button></div>`
      : `<div class="hint">${WALL_ITEMS.has(mine.item) ? 'Aim at a wall to hang it' : 'Walk + look around · tap a spot to move it'}</div><button class="btn btn-gold" id="btnDrop">${WALL_ITEMS.has(mine.item) ? '🖼 Hang it here' : '📍 Drop it here'}</button>`;
    const bd = $('btnDrop'); if (bd) bd.onclick = () => {
      const a = getAim(); if (!a) return err('Aim at a surface first.');
      const isWallItem = WALL_ITEMS.has(mine.item);
      if (a.wall && !isWallItem) return err(`A ${ITEMS[mine.item].toLowerCase()} won't stay on a wall. Try a shelf, table or the floor.`);
      myRot = a.wall ? Math.round(a.yaw * 180 / Math.PI) : Math.round(Math.random() * 360);
      send({ t: 'place', room: a.room, x: a.point.x, y: a.point.y, z: a.point.z, rot: myRot, wall: !!a.wall }); clearAimLock(); buzz([20, 30, 20]);
    };
    const bp = $('btnPick'); if (bp) bp.onclick = () => { send({ t: 'unplace' }); buzz(10); };
    const bs = $('btnShow'); if (bs) bs.onclick = () => { if (currentRoom() !== mine.room) enterRoom(mine.room); setTimeout(() => faceTo(mine.x, mine.y, mine.z), currentRoom() === mine.room ? 0 : 450); buzz(8); };
    const placed = (S.mine || []).filter((i) => i.placed).length;
    $('tray').innerHTML = `<div class="tl">Your team's stash · ${placed}/${(S.mine || []).length} hidden</div>` + (S.mine || []).map((i) => { const p = S.players.find((x) => x.id === i.owner) || {}; return `<div class="chip-it ${i.placed ? 'got' : ''}" style="padding-top:6px">${avatar(p, 30)}<span>${esc(p.name || '').slice(0, 9)}</span></div>`; }).join('');
  } else {
    setHolding(null);
    const canCheck = !S.out;
    $('dropbar').classList.toggle('on', canCheck);
    if (canCheck && !$('btnCheck')) $('dropbar').innerHTML = `<div class="hint">Aim the dot at something, then check</div><button class="btn btn-gold" id="btnCheck">🔍 Check here</button>`;
    if ($('btnCheck')) $('btnCheck').onclick = () => { checkCenter(); buzz(8); };
    const left = (S.targets || []).filter((t) => !t.found).length;
    $('mission').innerHTML = `<div><b>Find ${left} item${left === 1 ? '' : 's'} they hid</b><div class="sub">No time limit. Find every item, or wipe their team out. Joystick to walk, drag to look.</div></div>`;
    const mine = S.mineStatus || [];
    const safe = mine.filter((i) => !i.found).length;
    $('tray').innerHTML = `<div class="tl">Find these · your stash ${safe}/${mine.length} safe</div>` + (S.targets || []).map((t) => `<div class="chip-it ${t.found ? 'got' : ''}" data-look="${t.item}">${itemSvg(t.item, 34)}<span>${ITEMS[t.item]}</span></div>`).join('');
  }
  $('frozen').classList.toggle('on', (S.frozenUntil || 0) > Date.now() + offset);
  // your item was found: you're out until the round ends
  const out = S.phase === 'seek' && S.out;
  $('outScr').classList.toggle('on', !!out);
  if (out) {
    const my = you?.team ?? 0, al = S.alive || [0, 0];
    const mineItem = (S.mineStatus || []).find((i) => i.owner === pid);
    const deadIds = new Set([...(S.mineStatus || []), ...(S.targets || [])].filter((i) => i.found).map((i) => i.owner));
    const col = (t) => `<div class="team glass t${t}"><h3>${t ? '🍪' : '✨'} ${esc(S.teams[t])} · ${al[t]} in</h3>${S.players.filter((p) => p.team === t).map((p) => `<div class="pl ${deadIds.has(p.id) ? 'dead' : ''}">${avatar(p, 28)}<span class="nm">${esc(p.name)}</span>${deadIds.has(p.id) ? '<span style="margin-left:auto">💀</span>' : ''}</div>`).join('')}</div>`;
    $('outScr').innerHTML = `<div class="outwrap"><div class="glass outhead"><div class="skull">💀</div><h2>You're out</h2>
      <p>${esc(nameOf(out.by))} found your ${mineItem ? ITEMS[mineItem.item].toLowerCase() : 'item'}.<br>${al[my] ? `Your team is still playing. ${al[my]} left to carry you.` : 'Your team is out of players.'}</p>
      <div class="livebar"><i></i> Round still on · ${$('clock').textContent} so far</div></div>
      <div class="teams">${col(0)}${col(1)}</div></div>`;
    if (!renderGame.wasOut) { renderGame.wasOut = true; buzz([80, 60, 80]); }
  } else renderGame.wasOut = false;
  clearInterval(tick);
  const upd = () => {
    const now = Date.now() + offset;
    if (S.phase === 'seek') { // no time limit: the clock counts up
      const sec = Math.floor(Math.max(0, now - (S.seekStart || now)) / 1000);
      $('clock').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
      $('clock').classList.remove('hurry'); $('tbar').style.display = 'none';
    } else {
      const ms = Math.max(0, S.phaseEnds - now), sec = Math.ceil(ms / 1000);
      $('clock').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
      $('clock').classList.toggle('hurry', sec <= 10 && sec > 0);
      $('tbar').style.display = ''; $('tbar').firstChild.style.width = `${Math.min(100, (ms / (S.hideMs || 120000)) * 100)}%`; $('tbar').classList.toggle('hurry', sec <= 10);
      if (sec <= 5 && sec > 0 && upd.last !== sec) { upd.last = sec; buzz(20); }
    }
    $('frozen').classList.toggle('on', (S.frozenUntil || 0) > now);
  };
  upd(); tick = setInterval(upd, 250);
}

function countdown() {
  const c = $('countdown'); let n = 3; c.classList.add('on');
  const step = () => { c.innerHTML = `<span>${n > 0 ? n : 'GO!'}</span>`; if (n-- > 0) setTimeout(step, 600); else setTimeout(() => c.classList.remove('on'), 700); };
  step();
}
// reactions
$('react').innerHTML = ['😂', '😱', '🔥', '👀'].map((e) => `<button data-e="${e}">${e}</button>`).join('');
$('react').onclick = (e) => { const b = e.target.closest('button'); if (b) { send({ t: 'react', e: b.dataset.e }); $('react').classList.remove('on'); } };
function floatEmo(e, name) {
  const d = document.createElement('div');
  d.className = 'floatemo';
  d.innerHTML = `${e}<small>${esc(name)}</small>`;
  d.style.left = `${20 + Math.random() * 60}%`; d.style.bottom = '140px';
  (document.querySelector('.screen.on') || document.body).appendChild(d);
  setTimeout(() => d.remove(), 2200);
}

function toast(text, kind = 'info') {
  const box = $('toasts');
  const d = document.createElement('div');
  d.className = `toast ${kind}`; d.textContent = text;
  box.prepend(d);
  while (box.children.length > 3) box.lastChild.remove();
  if (kind === 'find') buzz(25);
  if (kind === 'roast') buzz([30, 40, 30]);
  setTimeout(() => { d.classList.add('gone'); setTimeout(() => d.remove(), 400); }, kind === 'roast' ? 4200 : 2800);
  // toasts also show on result screens
  if (!document.getElementById('game').classList.contains('on')) { box.style.position = 'fixed'; } else box.style.position = 'absolute';
}
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

// ---------- round end ----------
function renderResult() {
  const R = S.summary; if (!R) return;
  const T = S.teams;
  const head = R.winner === -1 ? 'Tie round!' : `${T[R.winner]} take it`;
  const rows = [];
  if (R.fastest) rows.push(['🙈', 'Hid it in plain sight', `${esc(nameOf(R.fastest.owner))}'s ${ITEMS[R.fastest.item].toLowerCase()} was found in ${(R.fastest.t / 1000).toFixed(1)}s by ${esc(nameOf(R.fastest.by))}.`]);
  if (R.masters.length) rows.push(['🕵️', 'Master hider' + (R.masters.length > 1 ? 's' : ''), R.masters.map((m) => `${esc(nameOf(m.owner))} (${ITEMS[m.item].toLowerCase()})`).join(', ') + ' never got found.']);
  if (R.topSeeker) rows.push(['🦅', 'Eagle eye', `${esc(nameOf(R.topSeeker.id))} found ${R.topSeeker.n}.`]);
  const last = R.decided;
  $('resultBody').innerHTML = `
    <h2 class="big-title">${esc(head)}</h2>
    <p class="subtitle">Round ${R.round} of 3 · first to 2 wins</p>
    <div class="pips">${(S.roundWinners || []).concat([null, null, null]).slice(0, 3).map((w) => `<i class="${w === 0 ? 'w0' : w === 1 ? 'w1' : ''}"></i>`).join('')}</div>
    <div class="glass card">
      <div class="scoreboard"><div style="text-align:center"><div class="n c0">${R.score[0]}</div><div class="tn c0">${esc(T[0])}</div></div><div class="vs">vs</div><div style="text-align:center"><div class="n c1">${R.score[1]}</div><div class="tn c1">${esc(T[1])}</div></div></div>
      <div class="muted" style="font-size:14px">items found · rounds won <b style="color:var(--t0)">${R.wins[0]}</b>–<b style="color:var(--t1)">${R.wins[1]}</b></div>
    </div>
    ${rows.map(([e, k, v]) => `<div class="awardrow glass"><div class="e">${e}</div><div><div class="k">${k}</div><div class="v">${v}</div></div></div>`).join('')}
    <button class="btn btn-gold big host-only" id="btnNext">${last ? 'See who won 🏆' : 'Next round →'}</button>
    <p class="muted guest-only">Waiting for the host…</p>`;
  $('btnNext').onclick = () => send({ t: 'next' });
  if (R.winner !== -1) confetti(40);
}

// ---------- game over + share card ----------
const AWARD = {
  eagle: { e: '🦅', title: 'Eagle Eye', line: 'Nothing stays hidden from me.' },
  master: { e: '🕵️', title: 'Master Hider', line: 'They are still looking.' },
  plain: { e: '🙈', title: 'Hid It In Plain Sight', line: 'I tried. The house did not help.' },
  elf: { e: '🧝', title: 'Christmas Elf', line: 'Showed up. Hid stuff. Had fun.' },
};
async function renderOver() {
  const A = S.awards; if (!A) return;
  const T = S.teams;
  const you = me();
  const key = A.by[pid] || 'elf';
  const st = A.stats[pid] || { finds: 0, hidden: 0, unfound: 0 };
  const head = A.winner === -1 ? 'It\'s a tie!' : `${T[A.winner]} win Christmas`;
  const won = A.winner !== -1 && you && you.team === A.winner;
  $('overBody').innerHTML = `
    <h2 class="big-title">🏆 ${esc(head)}</h2>
    <p class="subtitle">Won ${Math.max(...A.wins)}–${Math.min(...A.wins)} in rounds · ${A.totals[0] + A.totals[1]} items found</p>
    <img id="cardImg" class="cardimg" alt="Your STASHED card">
    <div class="row2"><button class="btn btn-gold" id="btnShare">Share my card</button><button class="btn btn-ghost" id="btnSave">Save</button></div>
    ${Object.entries(A.by).filter(([, k]) => k !== 'elf').map(([id, k]) => `<div class="awardrow glass"><div class="e">${AWARD[k].e}</div><div><div class="k">${AWARD[k].title}</div><div class="v">${esc(nameOf(id))}</div></div></div>`).join('')}
    <button class="btn btn-ice big host-only" id="btnAgain">Back to lobby 🎄</button>
    <p class="muted" id="backIn">Everyone goes back to the lobby in 25s</p>`;
  clearInterval(renderOver.t); let left = 25; renderOver.t = setInterval(() => { left--; const el = $('backIn'); if (!el || left < 0) return clearInterval(renderOver.t); el.textContent = `Everyone goes back to the lobby in ${left}s`; }, 1000);
  $('btnAgain').onclick = () => send({ t: 'again' });
  confetti(won ? 120 : 50);
  const blob = await makeCard({ key, name: you?.name || 'Elf', team: T[you?.team ?? 0], won, tie: A.winner === -1, st, totals: A.totals });
  const url = URL.createObjectURL(blob);
  $('cardImg').src = url;
  const file = new File([blob], 'stashed-card.png', { type: 'image/png' });
  $('btnShare').onclick = async () => {
    const text = `${AWARD[key].e} ${AWARD[key].title} at STASHED, Christmas hide and seek. Play with your family: ${location.origin}`;
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text }); return; } catch {} }
    open(`https://x.com/intent/post?text=${encodeURIComponent(text)}`, '_blank');
  };
  $('btnSave').onclick = () => { const a = document.createElement('a'); a.href = url; a.download = 'stashed-card.png'; a.click(); };
}

async function makeCard({ key, name, team, won, tie, st, totals }) {
  await document.fonts.ready;
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, 1350); bg.addColorStop(0, '#0a1230'); bg.addColorStop(0.65, '#1d3172'); bg.addColorStop(1, '#3b4f8f'); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
  for (let i = 0; i < 160; i++) { g.globalAlpha = 0.3 + Math.random() * 0.7; g.fillStyle = '#fff'; g.beginPath(); g.arc(Math.random() * 1080, Math.random() * 1350, 1 + Math.random() * 3.5, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  // snow hills
  g.fillStyle = '#e8f2fc'; g.beginPath(); g.moveTo(0, 1150); g.quadraticCurveTo(300, 1060, 600, 1140); g.quadraticCurveTo(850, 1200, 1080, 1110); g.lineTo(1080, 1350); g.lineTo(0, 1350); g.fill();
  // wordmark
  g.textAlign = 'center';
  g.font = '110px "Lilita One"'; g.fillStyle = '#a9530a'; g.fillText('STASHED', 540, 196);
  const wg = g.createLinearGradient(0, 100, 0, 190); wg.addColorStop(0, '#ffffff'); wg.addColorStop(0.32, '#ffffff'); wg.addColorStop(0.33, '#ffe27a'); wg.addColorStop(1, '#ffbf2e');
  g.fillStyle = wg; g.fillText('STASHED', 540, 186);
  g.font = '600 34px Fredoka'; g.fillStyle = '#8fe3ff'; g.fillText('Christmas hide and seek', 540, 240);
  // award
  const a = AWARD[key];
  g.font = '260px serif'; g.fillText(a.e, 540, 560);
  g.font = '92px "Lilita One"'; g.fillStyle = '#ffcf4a'; wrap(g, a.title.toUpperCase(), 540, 690, 960, 96);
  g.font = '600 48px Fredoka'; g.fillStyle = '#fff'; g.fillText(name, 540, a.title.length > 14 ? 880 : 790);
  g.font = 'italic 500 34px Fredoka'; g.fillStyle = '#cfe0ff'; g.fillText(`"${a.line}"`, 540, a.title.length > 14 ? 935 : 845);
  // stats pills
  const stats = [[`${st.finds}`, 'found'], [`${st.unfound}`, 'never found'], [tie ? 'TIE' : won ? 'WON' : 'LOST', team]];
  stats.forEach(([n, l], i) => {
    const x = 220 + i * 320, y = 1010;
    g.fillStyle = 'rgba(10,18,48,.6)'; rr(g, x - 140, y - 70, 280, 140, 30); g.fill();
    g.fillStyle = '#fff'; g.font = '60px "Lilita One"'; g.fillText(n, x, y + 8);
    g.font = '600 24px Fredoka'; g.fillStyle = '#a9b8e0'; g.fillText(l, x, y + 48);
  });
  g.font = '700 34px Fredoka'; g.fillStyle = '#16245a'; g.fillText(`Play it with your family · ${location.host}`, 540, 1270);
  return new Promise((res) => c.toBlob(res, 'image/png'));
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function wrap(g, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; } else line = t; }
  g.fillText(line, x, yy);
}
function confetti(n) {
  const cols = ['#ffcf4a', '#ef4b4b', '#8fe3ff', '#5cff9a', '#ffffff', '#ff7a59'];
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div'); d.className = 'confetti';
    d.style.left = Math.random() * 100 + 'vw'; d.style.background = cols[i % cols.length];
    d.style.animationDuration = 2 + Math.random() * 2.5 + 's'; d.style.animationDelay = Math.random() * 0.8 + 's';
    d.style.borderRadius = Math.random() < 0.5 ? '50%' : '2px';
    document.body.appendChild(d); setTimeout(() => d.remove(), 5500);
  }
}

// ---------- falling snow: real crystals, each one turning as it falls ----------
(() => {
  const c = $('snow'), g = c.getContext('2d');
  const sprites = [0, 1, 2, 3].map((v) => flakeCanvas(96, v));
  let flakes = [];
  const size = () => {
    const d = devicePixelRatio; c.width = innerWidth * d; c.height = innerHeight * d;
    flakes = Array.from({ length: Math.min(70, Math.round(innerWidth / 8)) }, () => {
      const z = Math.random(); // depth: near flakes are big, sharp and fast
      return { x: Math.random() * c.width, y: Math.random() * c.height, z, r: (5 + z * 16) * d, s: (0.25 + z * 0.9) * d, w: Math.random() * 6, a: Math.random() * 6, spin: (Math.random() - 0.5) * 0.02, v: (Math.random() * 4) | 0 };
    });
  };
  size(); addEventListener('resize', size);
  const step = (t) => {
    requestAnimationFrame(step);
    if (document.body.classList.contains('ingame')) return;
    g.clearRect(0, 0, c.width, c.height);
    for (const f of flakes) {
      f.y += f.s; f.x += Math.sin(t / 1600 + f.w) * 0.5 * devicePixelRatio; f.a += f.spin;
      if (f.y > c.height + f.r) { f.y = -f.r; f.x = Math.random() * c.width; }
      g.save(); g.globalAlpha = 0.35 + f.z * 0.6; g.translate(f.x, f.y); g.rotate(f.a);
      g.drawImage(sprites[f.v], -f.r, -f.r, f.r * 2, f.r * 2); g.restore();
    }
  };
  requestAnimationFrame(step);
})();

// ---------- home showcase: Christmas items floating in 3D ----------
(() => {
  const cv = $('showcase');
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(2, devicePixelRatio)); r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene();
  sc.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(32, 2, 0.1, 50); cam.position.set(0, 0.2, 5.2);
  sc.add(new THREE.HemisphereLight('#cfe6ff', '#2a1a40', 1.2));
  const key = new THREE.DirectionalLight('#fff1d6', 2.4); key.position.set(2, 3, 4); sc.add(key);
  const rim = new THREE.PointLight('#ff6b5b', 8, 10); rim.position.set(-2.5, 0.5, 1); sc.add(rim);
  const kinds = ['ginger', 'cane', 'bell', 'duck', 'globe', 'sock', 'key'];
  const objs = kinds.map((k, i) => {
    const g = new THREE.Group(); const m = makeItem(k); m.scale.setScalar(5.2); g.add(m);
    const a = (i / kinds.length) * Math.PI * 2;
    g.userData = { a, sp: 0.18, bob: Math.random() * 6 }; sc.add(g); return g;
  });
  const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  const loop = (t) => {
    requestAnimationFrame(loop);
    if (!$('home').classList.contains('on')) return;
    const s = t / 1000;
    for (const g of objs) {
      const a = g.userData.a + s * g.userData.sp;
      const R = Math.min(2.1, cam.aspect * 0.95); g.position.set(Math.sin(a) * R, Math.sin(s * 1.3 + g.userData.bob) * 0.18, Math.cos(a) * 1.1 - 0.6);
      g.rotation.y = s * 0.9 + g.userData.bob; g.rotation.z = Math.sin(s + g.userData.bob) * 0.25;
      const d = (g.position.z + 1.7) / 2.2; g.scale.setScalar((0.55 + d * 0.45) * Math.min(1, cam.aspect / 1.9));
    }
    r.render(sc, cam);
  };
  requestAnimationFrame(loop);
})();

// ---------- how to play ----------
let slideI = 0;
const slides = [...document.querySelectorAll('.slide')];
function setSlide(i) {
  slideI = i; slides.forEach((s, k) => s.classList.toggle('on', k === i));
  [...$('dots').children].forEach((d, k) => d.classList.toggle('on', k === i));
  $('btnIntro').textContent = i === slides.length - 1 ? "Let's play 🎄" : 'Next';
}
function openIntro() { setSlide(0); $('intro').classList.add('on'); }
$('btnIntro').onclick = () => { if (slideI < slides.length - 1) setSlide(slideI + 1); else { $('intro').classList.remove('on'); localStorage.setItem('st_seen', '1'); } };
$('btnHelp').onclick = openIntro;
if (!localStorage.getItem('st_seen')) setTimeout(openIntro, 500);

// ---------- music ----------
const music = $('music'); music.volume = 0.35;
const setMusic = (on) => { $('btnMusic').textContent = on ? '🎵' : '🔇'; localStorage.setItem('st_music', on ? '1' : '0'); if (on) music.play().catch(() => {}); else music.pause(); };
$('btnMusic').onclick = () => setMusic(music.paused);
// browsers only allow sound after a tap: start it on the first tap if it was left on
addEventListener('pointerdown', () => { if (localStorage.getItem('st_music') !== '0' && music.paused && !setMusic.done) { setMusic.done = 1; setMusic(true); } }, { once: true });

homeMode();
// a link with a room code: join straight away if we know you, else make your player first
if (qs.get('r') && !known()) pendingJoin = qs.get('r').toUpperCase().slice(0, 4);
// rejoin straight away if the link has a room and we know the name
if (qs.get('r') && known()) connect(qs.get('r').toUpperCase().slice(0, 4));

// tap an item in the bottom bar to see it big while you hunt
document.addEventListener('click', (e) => {
  const c = e.target.closest('[data-look]'); if (!c) return;
  const k = c.dataset.look;
  $('cfE').innerHTML = `<img src="${thumb(k)}" width="150" height="150" alt="">`; $('cfT').textContent = ITEMS[k];
  $('cfP').textContent = `Usually blends in: ${ITEM_TIPS[k] || 'anywhere'}. It looks exactly like this, so stare at every shelf.`;
  $('cfYes').textContent = 'Got it'; $('cfNo').style.display = 'none';
  $('confirm').classList.add('on');
  $('cfYes').onclick = () => { $('confirm').classList.remove('on'); $('cfNo').style.display = ''; };
});
