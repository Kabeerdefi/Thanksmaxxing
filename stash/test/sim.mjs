// Plays full games with fake players against a running STASHED server.
// node test/sim.mjs [base] [players]
import WebSocket from 'ws';
const base = process.argv[2] || 'http://127.0.0.1:8840';
const N = Number(process.argv[3] || 6);
const wsBase = base.replace(/^http/, 'ws');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fail = (m) => { console.error('FAIL:', m); process.exit(1); };
let ok = 0; const check = (c, m) => { if (!c) fail(m); ok++; };

const { code } = await fetch(base + '/api/new').then((r) => r.json());
console.log('room', code);
const bots = [];
function bot(i) {
  return new Promise((res) => {
    const b = { i, pid: 'bot' + i + Math.random().toString(36).slice(2, 6), name: 'Bot' + i, state: null, toasts: [], misses: 0, frozen: 0 };
    b.ws = new WebSocket(`${wsBase}/ws/${code}`);
    b.ws.on('open', () => { b.ws.send(JSON.stringify({ t: 'join', pid: b.pid, name: b.name })); res(b); });
    b.ws.on('message', (d) => {
      const m = JSON.parse(d);
      if (m.t === 'state') b.state = m;
      if (m.t === 'toast') b.toasts.push(m);
      if (m.t === 'miss') b.misses++;
      if (m.t === 'frozen') b.frozen++;
    });
    b.send = (o) => b.ws.send(JSON.stringify(o));
  });
}
for (let i = 0; i < N; i++) bots.push(await bot(i));
await sleep(400);
const host = bots[0];
check(host.state.host === host.pid, 'first player is host');
check(host.state.players.length === N, 'all players in lobby');
check(host.state.players.every((p) => p.team === null), 'nobody has a team before the shuffle');
host.send({ t: 'start' }); await sleep(250);
check(host.state.phase === 'lobby', 'cannot start before the shuffle');
host.send({ t: 'addbot' }); await sleep(250);
const botP = host.state.players.find((p) => p.bot);
check(!!botP && botP.team === null, 'host can add a bot player');
host.send({ t: 'rmbot', id: botP.id }); await sleep(250);
check(!host.state.players.some((p) => p.bot), 'host can remove a bot player');
host.send({ t: 'shuffle' }); await sleep(300);
const t0 = host.state.players.filter((p) => p.team === 0).length;
check(Math.abs(t0 - (N - t0)) <= 1, 'shuffle balances teams');

// a guest cannot start
bots[1].send({ t: 'start' }); await sleep(250);
check(host.state.phase === 'lobby', 'guest cannot start');

// reconnect: bot 2 drops and comes back with the same pid
bots[2].ws.close(); await sleep(300);
check(host.state.players.find((p) => p.id === bots[2].pid).on === false, 'drop shows offline');
const back = await new Promise((res) => {
  const ws = new WebSocket(`${wsBase}/ws/${code}`);
  ws.on('open', () => { ws.send(JSON.stringify({ t: 'join', pid: bots[2].pid, name: bots[2].name })); res(ws); });
  ws.on('message', (d) => { const m = JSON.parse(d); if (m.t === 'state') bots[2].state = m; if (m.t === 'toast') bots[2].toasts.push(m); if (m.t === 'miss') bots[2].misses++; if (m.t === 'frozen') bots[2].frozen++; });
});
bots[2].ws = back; bots[2].send = (o) => back.send(JSON.stringify(o));
await sleep(300);
check(host.state.players.length === N, 'rejoin does not duplicate');
check(host.state.players.find((p) => p.id === bots[2].pid).on === true, 'rejoin shows online');

host.send({ t: 'start' }); await sleep(400);
for (let round = 1; round <= 3 && host.state.phase === 'hide'; round++) {
  check(host.state.phase === 'hide' && host.state.round === round, `round ${round} hide phase`);
  // every bot sees only its team's items during hide
  for (const b of bots) {
    const me = b.state.players.find((p) => p.id === b.pid);
    check(b.state.mine.every((m) => b.state.players.find((p) => p.id === m.owner).team === me.team), 'hide view shows own team only');
    check(!b.state.targets, 'no targets during hide');
  }
  // all but the last bot place; the last one forgets (auto placement)
  bots.forEach((b, i) => { if (i !== N - 1) b.send({ t: 'place', room: ['living','kitchen','bed','garden'][i % 4], x: [0,30,60,210][i % 4] + (i - 3) * 0.4, y: 0.1, z: 1, rot: 10 }); });
  await sleep(400);
  check(host.state.mine.filter((m) => m.placed).length >= 1, 'placements stored');
  host.send({ t: 'skip' }); await sleep(400);
  check(host.state.phase === 'seek', 'seek phase starts');
  check(bots.some((b) => b.toasts.some((t) => /forgot to hide/.test(t.text))), 'forgetful hider gets roasted');
  // wrong taps -> freeze after 3
  const w = bots[1];
  for (let k = 0; k < 3; k++) { w.send({ t: 'tap', room: 'attic', x: 150, y: 2, z: -2 }); await sleep(60); }
  await sleep(200);
  check(w.frozen >= round, 'three misses freeze a player');
  w.send({ t: 'tap', room: 'attic', x: 150, y: 2, z: -2 }); await sleep(150);
  // each bot finds the other team's items
  for (const b of bots) {
    if (b === w) continue;
    for (const t of (b.state.targets || []).filter((x) => !x.found)) { b.send({ t: 'tap', room: t.room, x: t.x + 0.05, y: t.y + 0.15, z: t.z - 0.05 }); await sleep(40); }
  }
  await sleep(500);
  check(host.state.phase === 'roundEnd', `round ${round} ends when a team is wiped out`);
  const s = host.state.summary;
  check(s.score[0] + s.score[1] <= s.items.length, 'no item counted twice');
  check([0, 1].some((t) => s.items.filter((i) => i.team === t).every((i) => i.found)), 'one team has every item found');
  check(bots.some((b) => b.toasts.some((t) => t.kind === 'roast' && !/wiped|forgot/.test(t.text))), 'fast find roast fired');
  host.send({ t: 'next' }); await sleep(400);
}
check(host.state.phase === 'over', 'game over when a team wins 2 rounds (or after 3)');
check(Math.max(...host.state.awards.wins) >= 2 || host.state.round === 3, 'best of three');
const A = host.state.awards;
check(Object.keys(A.by).length === N, 'every player gets a card');
check(A.totals[0] + A.totals[1] > 0, 'totals add up');
console.log('awards', A.by, 'totals', A.totals);
host.send({ t: 'again' }); await sleep(300);
check(host.state.phase === 'lobby', 'play again returns to lobby');
console.log(`PASS: ${ok} checks`);
process.exit(0);
