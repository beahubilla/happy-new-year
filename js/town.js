import { drawSprite, cleanLook } from "./sprite.js";
import { BOOTHS, track, drawFair, drawConfetti } from "./fair.js";
import { midnight } from "./countdown.js";

const W = 960, H = 900, TREE = { x: 480, y: 300 };
const HOUSES = [[60, 60, "#ef476f", "Bakery"], [260, 40, "#3ec1a8", "Tea House"],
  [580, 40, "#5b8def", "Post Office"], [780, 60, "#b56cff", "Toy Shop"],
  [80, 420, "#ff914d", "Noodles"], [760, 420, "#3ec1a8", "Flowers"]];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const lanternPos = i => ({ x: TREE.x - 38 + (i % 6) * 14, y: TREE.y - 128 + Math.floor(i / 6) * 28 });

export function createTown(canvas, me, onLantern, onBooth) {
  let rideStart = 0;
  const ctx = canvas.getContext("2d");
  const others = new Map();
  const keys = new Set();
  let target = null, cam = { x: 0, y: 0 }, last = performance.now();
  let lanterns = [];

  addEventListener("keydown", e => {
    if (e.target.tagName === "INPUT" || document.querySelector("dialog[open]")) return;
    if (e.key.startsWith("Arrow")) e.preventDefault();
    keys.add(e.key.toLowerCase()); target = null;
  });
  addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
  addEventListener("blur", () => keys.clear());
  canvas.addEventListener("pointerdown", e => {
    const b = canvas.getBoundingClientRect();
    const tap = {
      x: (e.clientX - b.left - canvas.clientLeft) * canvas.width / canvas.clientWidth + cam.x,
      y: (e.clientY - b.top - canvas.clientTop) * canvas.height / canvas.clientHeight + cam.y,
    };
    const hit = lanterns.findIndex((_, i) => {
      const p = lanternPos(i);
      return Math.abs(tap.x - p.x - 4) <= 7 && Math.abs(tap.y - p.y - 5) <= 12;
    });
    const booth = BOOTHS.find(b => tap.x > b.x && tap.x < b.x + 140 && tap.y > b.y && tap.y < b.y + 110);
    if (booth) onBooth(booth.id);
    else if (hit >= 0) onLantern(lanterns[hit]);
    else target = tap;
  });

  const held = (...k) => k.some(n => keys.has(n)) ? 1 : 0;

  function move(dt) {
    if (rideStart) {
      const lap = (performance.now() - rideStart) / 9000;
      const p = track(Math.PI / 2 + Math.min(lap, 1) * Math.PI * 2);
      me.x = p.x; me.y = p.y; me.moving = false; target = null;
      if (lap >= 1) rideStart = 0;
      return;
    }
    let dx = held("arrowright", "d") - held("arrowleft", "a");
    let dy = held("arrowdown", "s") - held("arrowup", "w");
    if (!dx && !dy && target) {
      dx = target.x - me.x; dy = target.y - me.y;
      if (Math.hypot(dx, dy) < 4) { target = null; dx = dy = 0; }
    }
    const len = Math.hypot(dx, dy);
    me.moving = len > 0;
    if (!len) return;
    me.x = clamp(me.x + dx / len * 160 * dt, 20, W - 20);
    me.y = clamp(me.y + dy / len * 160 * dt, 200, H - 10);
  }

  function text(str, x, y, color = "#fff4d6", bg) {
    ctx.font = "14px 'Pixelify Sans', monospace";
    ctx.textAlign = "center";
    if (bg) {
      const w = ctx.measureText(str).width + 12;
      x = clamp(x, cam.x + w / 2, cam.x + canvas.width - w / 2);
      ctx.fillStyle = bg; ctx.fillRect(x - w / 2, y - 14, w, 20);
    }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }

  function box(x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }

  function scenery(t) {
    box(0, 0, W, H, "#1b1840");
    for (let i = 0; i < 70; i++) box((i * 137) % W, (i * 53) % 180, 2, 2, "#fff4d6");
    // fireworks
    for (let i = 0; i < 3; i++) {
      const p = (t / 1600 + i * 0.37) % 1;
      for (let a = 0; a < 10; a++)
        box(160 + i * 320 + Math.cos(a * 0.63) * p * 70, 70 + Math.sin(a * 0.63) * p * 70,
          4, 4, ["#ffc857", "#ef476f", "#3ec1a8"][i]);
    }
    box(0, 180, W, H - 180, "#2f6b57");
    box(0, 330, W, 70, "#c9a66b"); box(450, 180, 60, H - 180, "#c9a66b");
    for (const [x, y, color, name] of HOUSES) {
      box(x, y + 60, 120, 90, "#fff4d6");
      for (let i = 0; i < 4; i++) box(x - 8 + i * 12, y + 60 - (i + 1) * 12, 136 - i * 24, 12, color);
      box(x + 48, y + 108, 24, 42, "#322a66");
      box(x + 12, y + 80, 24, 24, "#ffc857"); box(x + 84, y + 80, 24, 24, "#ffc857");
      text(name, x + 60, y + 168);
    }
    drawFair(ctx, t, text);
  }

  function tree() {
    box(TREE.x - 12, TREE.y - 50, 24, 60, "#6b3e26");
    [[100, -80], [76, -108], [48, -136]].forEach(([w, y]) =>
      box(TREE.x - w / 2, TREE.y + y, w, 36, "#1f8a5f"));
    lanterns.forEach((_, i) => {
      const { x, y } = lanternPos(i);
      box(x, y, 8, 10, i % 2 ? "#ef476f" : "#ffc857");
    });
    text("Wishing tree", TREE.x, TREE.y + 28);
  }

  function person(p, now) {
    const step = p.moving ? 1 + (Math.floor(now / 140) % 2) : 0;
    drawSprite(ctx, p.look, p.x, p.y, 3, step);
    text(p.name, p.x, p.y + 16);
    if (p.msg && now < p.msgUntil) text(p.msg, p.x, p.y - 62, "#1b1840", "#fff4d6");
  }

  function celebrate(now) {
    if (Date.now() < midnight) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const colors = ["#ffc857", "#ef476f", "#3ec1a8", "#5b8def", "#b56cff"];
    for (let i = 0; i < 7; i++) {
      const p = still ? 0.6 : (now / 1300 + i * 0.29) % 1;
      const x = canvas.width * ((i * 0.31 + 0.1) % 1), y = 60 + (i * 71) % (canvas.height / 2);
      for (let a = 0; a < 16; a++)
        box(x + Math.cos(a * Math.PI / 8) * p * 90, y + Math.sin(a * Math.PI / 8) * p * 90 + p * p * 30, 5, 5, colors[i % 5]);
    }
    ctx.font = "bold 24px 'Pixelify Sans', monospace";
    ctx.textAlign = "center";
    box(0, 12, canvas.width, 40, "#ef476f");
    ctx.fillStyle = "#fff4d6";
    ctx.fillText("Happy New Year 2027!", canvas.width / 2, 40);
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    canvas.width = Math.min(960, canvas.parentElement.clientWidth);
    canvas.height = Math.round(clamp(canvas.width * 0.75, 320, 540));
    move(dt);
    cam.x = Math.round(clamp(me.x - canvas.width / 2, 0, W - canvas.width));
    cam.y = Math.round(clamp(me.y - canvas.height / 2, 0, H - canvas.height));
    ctx.translate(-cam.x, -cam.y);
    scenery(now);
    const list = [...others.values(), me];
    for (const p of others.values()) {
      p.moving = Math.hypot(p.tx - p.x, p.ty - p.y) > 2;
      p.x += (p.tx - p.x) * 0.15; p.y += (p.ty - p.y) * 0.15;
    }
    // draw back to front, tree included
    list.push({ y: TREE.y, isTree: true });
    list.sort((a, b) => a.y - b.y).forEach(p => p.isTree ? tree() : person(p, now));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    drawConfetti(ctx, now, canvas.width, canvas.height);
    celebrate(now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    ride() { rideStart ||= performance.now(); },
    setWishes(list) { lanterns = list.slice(-18); },
    say(msg) { me.msg = msg; me.msgAt = Date.now(); me.msgUntil = performance.now() + 5000; },
    setPlayers(players, myId) {
      for (const id of others.keys()) if (!players[id]) others.delete(id);
      for (const [id, s] of Object.entries(players)) {
        if (id === myId) continue;
        const x = Number(s.x) || TREE.x, y = Number(s.y) || 420;
        const old = others.get(id);
        const p = old || { x, y, msgAt: s.msgAt, msgUntil: 0 };
        if (s.msgAt !== p.msgAt) { p.msgAt = s.msgAt; p.msgUntil = performance.now() + 5000; }
        Object.assign(p, { tx: x, ty: y, name: String(s.name || "Guest").slice(0, 14),
          msg: String(s.msg || "").slice(0, 80), look: cleanLook(s.look) });
        others.set(id, p);
      }
    },
  };
}
