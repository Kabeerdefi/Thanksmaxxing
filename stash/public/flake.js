// Draws a six-armed ice crystal. variant changes the branch pattern so flakes don't all look the same.
export function drawFlake(g, cx, cy, r, variant = 0) {
  const v = [
    [[0.35, 0.32], [0.62, 0.26], [0.85, 0.14]],
    [[0.45, 0.42], [0.75, 0.2]],
    [[0.3, 0.2], [0.5, 0.36], [0.7, 0.22]],
    [[0.55, 0.45]],
  ][variant % 4];
  g.save(); g.translate(cx, cy);
  g.strokeStyle = '#ffffff'; g.lineCap = 'round';
  g.shadowColor = 'rgba(190,230,255,.9)'; g.shadowBlur = r * 0.35;
  g.lineWidth = Math.max(1, r * 0.11);
  for (let k = 0; k < 6; k++) {
    g.save(); g.rotate((k * Math.PI) / 3);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.stroke();
    g.lineWidth = Math.max(0.8, r * 0.08);
    for (const [at, len] of v) {
      const y = -r * at, l = r * len;
      g.beginPath(); g.moveTo(0, y); g.lineTo(-l * 0.8, y - l * 0.6); g.moveTo(0, y); g.lineTo(l * 0.8, y - l * 0.6); g.stroke();
    }
    if (variant % 2) { g.beginPath(); g.arc(0, -r, r * 0.07, 0, 7); g.fillStyle = '#fff'; g.fill(); }
    g.restore();
  }
  g.beginPath(); g.arc(0, 0, r * 0.14, 0, 7); g.fillStyle = '#fff'; g.fill();
  g.restore();
}
export function flakeCanvas(size, variant) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  drawFlake(c.getContext('2d'), size / 2, size / 2, size * 0.4, variant);
  return c;
}
