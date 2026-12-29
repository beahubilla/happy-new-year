const GAMES = {
  pop: { title: "Firework Pop", help: "Tap the rockets before they fly away." },
  catch: { title: "Dumpling Catch", help: "Drag to catch dumplings. Dodge the red firecrackers." },
};

export function openGame(id, onDone) {
  const dialog = document.querySelector("#arcade");
  if (dialog.open) return;
  const canvas = dialog.querySelector("canvas"), ctx = canvas.getContext("2d");
  dialog.querySelector("h2").textContent = GAMES[id].title;
  dialog.querySelector("p").textContent = GAMES[id].help;
  dialog.showModal();

  let items = [], score = 0, basket = 160, spawn = 0, raf;
  let last = performance.now(), left = 30;

  const point = e => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 320 / r.width, y: (e.clientY - r.top) * 400 / r.height };
  };
  canvas.onpointerdown = e => {
    const p = point(e);
    if (id === "catch") { basket = p.x; return; }
    const i = items.findIndex(o => Math.hypot(o.x - p.x, o.y - p.y) < 28);
    if (i >= 0 && left > 0) { items.splice(i, 1); score++; }
  };
  canvas.onpointermove = e => { if (id === "catch") basket = point(e).x; };
  dialog.onkeydown = e => {
    if (e.key === "ArrowLeft") basket = Math.max(30, basket - 30);
    if (e.key === "ArrowRight") basket = Math.min(290, basket + 30);
  };

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    left = Math.max(0, left - dt);
    spawn -= dt;
    if (spawn <= 0 && left > 0) {
      spawn = 0.55;
      const up = id === "pop";
      items.push({ x: 30 + Math.random() * 260, y: up ? 420 : -20,
        v: (up ? -1 : 1) * (130 + Math.random() * 90), bad: !up && Math.random() < 0.25 });
    }
    ctx.fillStyle = "#1b1840"; ctx.fillRect(0, 0, 320, 400);
    items = items.filter(o => {
      o.y += o.v * dt;
      ctx.fillStyle = o.bad ? "#ef476f" : id === "pop" ? "#3ec1a8" : "#fff4d6";
      ctx.fillRect(o.x - 12, o.y - 12, 24, 24);
      if (id === "pop") { ctx.fillStyle = "#ffc857"; ctx.fillRect(o.x - 3, o.y + 12, 6, 14); }
      if (id === "catch" && o.y > 360 && o.y < 390 && Math.abs(o.x - basket) < 40) {
        score = Math.max(0, score + (o.bad ? -3 : 1));
        return false;
      }
      return o.y > -40 && o.y < 440;
    });
    if (id === "catch") { ctx.fillStyle = "#ffc857"; ctx.fillRect(basket - 30, 374, 60, 16); }
    ctx.fillStyle = "#fff4d6"; ctx.font = "20px 'Pixelify Sans', monospace";
    ctx.textAlign = "left"; ctx.fillText(`Score ${score}   Time ${Math.ceil(left)}`, 10, 26);
    if (left > 0) raf = requestAnimationFrame(frame);
    else {
      ctx.textAlign = "center"; ctx.fillText(`Time's up! You scored ${score}`, 160, 200);
      onDone(`I scored ${score} in ${GAMES[id].title}! 🏆`);
    }
  }
  raf = requestAnimationFrame(frame);
  dialog.onclose = () => cancelAnimationFrame(raf);
}
