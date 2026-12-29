import { OPTIONS, drawSprite, cleanLook } from "./sprite.js";
import { createTown } from "./town.js";
import { openGame } from "./games.js";
import { connect } from "./net.js";
import { startCountdown } from "./countdown.js";

const $ = s => document.querySelector(s);
const status = t => ($("#status").textContent = t);
let saved = {};
try { saved = JSON.parse(localStorage.getItem("me")) || {}; } catch {}
const look = cleanLook(saved.look);
$("#name").value = saved.name || "";

function render() {
  const ctx = $("#preview").getContext("2d");
  ctx.clearRect(0, 0, 128, 160);
  drawSprite(ctx, look, 64, 150, 8);
  for (const [k, o] of Object.entries(OPTIONS)) {
    const v = o.values[look[k]], out = $("#v-" + k);
    out.textContent = v.startsWith("#") ? "" : v;
    out.style.background = v.startsWith("#") ? v : "";
    out.style.height = "24px";
  }
}

for (const [k, o] of Object.entries(OPTIONS)) {
  const row = document.createElement("div");
  row.className = "picker";
  const value = document.createElement("b");
  value.id = "v-" + k;
  const button = (sign, d) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = sign;
    b.setAttribute("aria-label", (d > 0 ? "Next " : "Previous ") + o.label);
    b.onclick = () => { look[k] = (look[k] + d + o.values.length) % o.values.length; render(); };
    return b;
  };
  const label = document.createElement("span");
  label.textContent = o.label;
  label.style.flex = "1";
  row.append(label, button("<", -1), value, button(">", 1));
  $("#pickers").append(row);
}
$("#random").onclick = () => {
  for (const [k, o] of Object.entries(OPTIONS)) look[k] = Math.floor(Math.random() * o.values.length);
  render();
};
render();
startCountdown($("#countdown"));

$("#share").onclick = async () => {
  const url = location.origin + location.pathname;
  try {
    if (navigator.share) await navigator.share({ title: "Lantern Town", text: "Make a New Year wish with me!", url });
    else { await navigator.clipboard.writeText(url); $("#share").textContent = "Link copied"; }
  } catch {}
};

$("#enter").onclick = async () => {
  const name = $("#name").value.trim() || "Guest";
  try { localStorage.setItem("me", JSON.stringify({ name, look })); } catch {}
  $("#enter").disabled = true;
  status("Opening the town gates…");

  const me = { name, look, x: 420 + Math.floor(Math.random() * 120), y: 420, msg: "", msgAt: 0 };
  let town, net, latest = {}, wishList = [];
  try {
    net = await connect({
      onPlayers: p => { latest = p; town?.setPlayers(p, net?.id); updateCount(); },
      onWishes: showWishes,
      onError: () => status("Connection problem. Check your Firebase rules and config."),
    });
  } catch (err) {
    console.error(err);
    $("#enter").disabled = false;
    return status("Could not connect. Check js/config.js and that anonymous sign-in is on.");
  }

  $("#creator").hidden = true;
  $("#game").hidden = false;
  town = createTown($("#town"), me, w => {
    $("#lantern").textContent = `${w.text} (from ${w.name})`;
  }, id => openGame(id, say));
  const show = () => $("#town").scrollIntoView({ block: "nearest" });
  $("#ride").onclick = () => { town.ride(); show(); say("Wheee! 🎢"); };
  document.querySelectorAll("[data-game]").forEach(b => (b.onclick = () => openGame(b.dataset.game, say)));
  town.setPlayers(latest, net.id);
  town.setWishes(wishList);
  updateCount();

  function updateCount() {
    if (!net) return;
    const n = Object.keys(latest).filter(id => id !== net.id).length + 1;
    status(`${n} in town${net.online ? "" : " (local mode)"}. Arrows, WASD or tap to walk.`);
  }
  function showWishes(list) {
    $("#wishes").replaceChildren(...list.slice().reverse().map(w => {
      const li = document.createElement("li");
      li.textContent = `${w.text} (from ${w.name})`;
      return li;
    }));
    wishList = list;
    town?.setWishes(list);
  }

  // Send only when something changed, plus a slow heartbeat.
  let sent = "", sentAt = 0;
  setInterval(() => {
    const state = { name, look, x: me.x, y: me.y, msg: me.msg, msgAt: me.msgAt };
    const json = JSON.stringify(state);
    if (json === sent && Date.now() - sentAt < 5000) return;
    sent = json; sentAt = Date.now();
    net.update(state);
  }, 120);

  const say = text => { town.say(text); $("#town").focus({ preventScroll: true }); };
  $("#chatForm").onsubmit = e => {
    e.preventDefault();
    const text = $("#chat").value.trim();
    if (text) say(text);
    $("#chat").value = "";
  };
  document.querySelectorAll("[data-emote]").forEach(b => (b.onclick = () => say(b.dataset.emote)));
  $("#wishForm").onsubmit = async e => {
    e.preventDefault();
    const text = $("#wish").value.trim();
    if (!text) return;
    try {
      await net.addWish(name, text);
      $("#wish").value = "";
      say("I hung a wish! 🏮");
    } catch { status("Your wish was not saved. Please try again."); }
  };
};
