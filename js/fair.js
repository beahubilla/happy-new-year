export const BOOTHS = [
  { id: "pop", name: "Firework Pop", x: 40, y: 690, color: "#ef476f" },
  { id: "catch", name: "Dumpling Catch", x: 780, y: 690, color: "#5b8def" },
];
const COLORS = ["#ffc857", "#ef476f", "#3ec1a8", "#5b8def", "#b56cff"];

// Point on the roller coaster for angle a. a = PI/2 is the station.
export const track = a => ({ x: 480 + 270 * Math.cos(a), y: 770 + 75 * Math.sin(a) + 30 * Math.sin(4 * a) });

export function drawFair(ctx, t, text) {
  const box = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const line = (x1, y1, x2, y2, c, w = 3) => {
    ctx.strokeStyle = c; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };

  // ferris wheel
  const cx = 480, cy = 750;
  line(cx - 30, 830, cx, cy, "#fff4d6", 6); line(cx + 30, 830, cx, cy, "#fff4d6", 6);
  for (let i = 0; i < 8; i++) {
    const a = t / 2500 + i * Math.PI / 4, x = cx + 60 * Math.cos(a), y = cy + 60 * Math.sin(a);
    line(cx, cy, x, y, "#ffc857");
    box(x - 8, y - 4, 16, 14, COLORS[i % 5]);
  }

  // coaster supports, rails and cars
  for (let i = 0; i < 96; i++) {
    const a = i * Math.PI / 48, p = track(a), q = track(a + Math.PI / 48);
    if (i % 6 === 0) line(p.x, p.y, p.x, 880, "#8d5524", 4);
    line(p.x, p.y, q.x, q.y, "#ef476f", 6);
  }
  for (let i = 0; i < 3; i++) {
    const p = track(t / 1300 - i * 0.14);
    box(p.x - 13, p.y - 14, 26, 14, COLORS[i]);
  }
  text("Coaster station", 480, 895);

  for (const b of BOOTHS) {
    box(b.x, b.y + 30, 140, 80, "#fff4d6");
    for (let i = 0; i < 7; i++) box(b.x + i * 20, b.y, 20, 36, i % 2 ? "#fff4d6" : b.color);
    box(b.x, b.y + 80, 140, 30, b.color);
    text(b.name, b.x + 70, b.y + 66, "#1b1840");
  }

  // bunting flags and blinking lights
  for (const y of [320, 650]) {
    line(0, y, 960, y, "#fff4d6", 2);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = COLORS[i % 5];
      ctx.beginPath(); ctx.moveTo(i * 24, y); ctx.lineTo(i * 24 + 16, y); ctx.lineTo(i * 24 + 8, y + 16); ctx.fill();
      if ((i + Math.floor(t / 400)) % 2) box(i * 24 + 18, y - 3, 6, 6, "#ffc857");
    }
  }
}

export function drawConfetti(ctx, t, width, height) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = COLORS[i % 5];
    ctx.fillRect((i * 97 + Math.sin(t / 700 + i) * 20) % width, (i * 61 + t / (18 + i % 7)) % height, 4, 6);
  }
}
