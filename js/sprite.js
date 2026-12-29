export const OPTIONS = {
  skin:  { label: "Skin", values: ["#ffdbb5", "#e8b088", "#c68659", "#8d5524", "#5c3620"] },
  style: { label: "Hair style", values: ["Short", "Long", "Spiky", "Bun"] },
  hair:  { label: "Hair color", values: ["#1f1a17", "#6b3e26", "#f2c14e", "#d1495b", "#4cc9f0"] },
  shirt: { label: "Shirt", values: ["#ef476f", "#3ec1a8", "#ffc857", "#5b8def", "#fff4d6"] },
  pants: { label: "Pants", values: ["#26345c", "#4a3b2a", "#555b6e", "#7b2d43"] },
  hat:   { label: "Hat", values: ["None", "Party hat", "Cap", "Crown"] },
};

// Keeps data from other visitors within valid choices.
export function cleanLook(look = {}) {
  return Object.fromEntries(Object.entries(OPTIONS).map(([k, o]) => {
    const i = Number.isInteger(look[k]) ? look[k] : 0;
    return [k, Math.abs(i) % o.values.length];
  }));
}

// Draws a 12x18 sprite. (x, y) is the point between the feet.
export function drawSprite(ctx, look, x, y, scale = 3, step = 0) {
  const c = k => OPTIONS[k].values[look[k]];
  const left = Math.round(x - 6 * scale), top = Math.round(y - 18 * scale);
  const r = (px, py, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(left + px * scale, top + py * scale, w * scale, h * scale);
  };
  if (look.style === 1) r(2, 5, 8, 7, c("hair"));             // long hair
  r(3, 4, 6, 6, c("skin"));                                    // head
  r(4, 7, 1, 1, "#1b1840"); r(7, 7, 1, 1, "#1b1840");         // eyes
  r(3, 3, 6, 2, c("hair"));
  if (look.style === 2) [3, 5, 7].forEach(px => r(px, 2, 2, 1, c("hair")));
  if (look.style === 3) r(4, 1, 4, 2, c("hair"));
  r(3, 10, 6, 5, c("shirt"));
  r(2, 10, 1, 4, c("skin")); r(9, 10, 1, 4, c("skin"));       // arms
  r(3, 15, 2, step === 1 ? 2 : 3, c("pants"));                 // legs
  r(7, 15, 2, step === 2 ? 2 : 3, c("pants"));
  if (look.hat === 1) { r(4, 2, 4, 1, "#3ec1a8"); r(5, 0, 2, 2, "#ef476f"); }
  if (look.hat === 2) { r(3, 2, 6, 2, "#5b8def"); r(8, 3, 3, 1, "#5b8def"); }
  if (look.hat === 3) { r(3, 2, 6, 1, "#ffc857"); [3, 5, 8].forEach(px => r(px, 1, 1, 1, "#ffc857")); }
}
