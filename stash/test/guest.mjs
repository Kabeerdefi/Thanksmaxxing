// Fake family members for a demo: they join a room on Team Gingerbread,
// hide their items in random spots and slowly find the other team's items.
import WebSocket from 'ws';
const [code, n = 3, base = 'ws://127.0.0.1:8840'] = process.argv.slice(2);
const NAMES = ['Aunty May', 'Grandpa Joe', 'Cousin Leo', 'Mia'];
const SPOTS = [['living', -2.3, 0.01, -1.6], ['living', 0.5, 0.44, 0.95], ['kitchen', 29.2, 0.79, 1.1], ['kitchen', 27.4, 0.89, -2.25], ['bed', 60.3, 0.68, -1.1], ['bed', 57.3, 0.91, 1.2], ['kids', 91.2, 1.34, -2.35], ['kids', 89.6, 0.01, 0.9], ['bath', 121.85, 1.43, -0.8], ['attic', 152.3, 0.56, -2], ['hall', 178.5, 0.41, 2.1], ['garden', 208.4, 0.46, 2], ['garden', 213.2, 0.01, -1.5], ['attic', 148.3, 0.46, 1.6]];
for (let i = 0; i < Number(n); i++) {
  const ws = new WebSocket(`${base}/ws/${code}`);
  const pid = 'g' + i + Math.random().toString(36).slice(2, 6);
  let placed = 0, seekTimer = null, state = null;
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', pid, name: NAMES[i % 4] })));
  ws.on('message', (d) => {
    const m = JSON.parse(d);
    if (m.t !== 'state') return;
    state = m;
    if (m.phase === 'lobby') { const me = m.players.find((p) => p.id === pid); if (me && me.team !== 1) ws.send(JSON.stringify({ t: 'team', team: 1 })); }
    if (m.phase === 'hide' && placed !== m.round) {
      placed = m.round;
      const [room, x, y, z] = SPOTS[(i * 5 + m.round * 3) % SPOTS.length];
      setTimeout(() => ws.send(JSON.stringify({ t: 'place', room, x, y, z, rot: Math.round(Math.random() * 360) })), 3000 + i * 2500);
    }
    if (m.phase === 'seek' && !seekTimer) {
      // each fake player finds one of your items every 15-30 seconds
      const hunt = () => {
        if (!state || state.phase !== 'seek') { seekTimer = null; return; }
        const left = (state.targets || []).filter((t) => !t.found);
        if (left.length && Math.random() < 0.6) { const t = left[0]; ws.send(JSON.stringify({ t: 'tap', room: t.room, x: t.x, y: t.y + 0.12, z: t.z })); }
        seekTimer = setTimeout(hunt, 15000 + Math.random() * 15000);
      };
      seekTimer = setTimeout(hunt, 12000 + i * 6000);
    }
    if (m.phase !== 'seek' && seekTimer) { clearTimeout(seekTimer); seekTimer = null; }
  });
}
setTimeout(() => process.exit(0), 3600000);
