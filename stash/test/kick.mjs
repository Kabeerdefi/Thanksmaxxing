// host removes a player, a player leaves and rejoins, host closes the room
import WebSocket from 'ws';
const base = process.argv[2] || 'http://127.0.0.1:8840';
const code = (await (await fetch(base + '/api/new')).json()).code;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const check = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
function player(name) { return new Promise((res) => { const p = { name, pid: name + Math.random().toString(36).slice(2, 6), msgs: [], closed: null }; p.ws = new WebSocket(base.replace('http', 'ws') + '/ws/' + code); p.ws.on('open', () => { p.ws.send(JSON.stringify({ t: 'join', pid: p.pid, name })); res(p); }); p.ws.on('message', (d) => { const m = JSON.parse(d); if (m.t === 'state') p.state = m; else p.msgs.push(m); }); p.ws.on('close', (c) => { p.closed = c; }); p.send = (o) => p.ws.send(JSON.stringify(o)); }); }
const h = await player('Host'); await sleep(200);
const a = await player('Ann'), b = await player('Ben'), c = await player('Cy'); await sleep(300);
h.send({ t: 'kick', id: a.pid }); await sleep(300);
console.log('  got', JSON.stringify(a.msgs.filter(m=>m.t!=='toast')), 'close', a.closed); check(a.msgs.some((m) => m.t === 'removed' && m.why === 'kicked'), 'removed player is told'); check(a.closed !== null, 'removed player is disconnected');
check(!h.state.players.some((p) => p.id === a.pid), 'removed player is gone from the room');
b.send({ t: 'kick', id: c.pid }); await sleep(250);
check(h.state.players.some((p) => p.id === c.pid), 'only the host can remove people');
c.send({ t: 'leave' }); await sleep(300);
check(!h.state.players.some((p) => p.id === c.pid), 'a player can leave');
const c2 = await player('Cy'); await sleep(300);
check(h.state.players.some((p) => p.name === 'Cy'), 'they can rejoin with the code');
h.send({ t: 'close' }); await sleep(300);
check(h.state.players.length === 1 && b.msgs.some((m) => m.t === 'removed' && m.why === 'closed'), 'host can close the room');
console.log(fails ? `FAIL: ${fails}` : 'PASS'); process.exit(fails ? 1 : 0);
