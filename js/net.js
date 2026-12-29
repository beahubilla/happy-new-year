import { firebaseConfig } from "./config.js";

export function connect(handlers) {
  return firebaseConfig ? online(handlers) : local(handlers);
}

async function online({ onPlayers, onWishes, onError }) {
  const base = "https://www.gstatic.com/firebasejs/10.12.2/firebase-";
  const [{ initializeApp }, auth, db] = await Promise.all(
    ["app", "auth", "database"].map(n => import(base + n + ".js")));
  const app = initializeApp(firebaseConfig);
  const { user } = await auth.signInAnonymously(auth.getAuth(app));
  const data = db.getDatabase(app);
  const me = db.ref(data, "players/" + user.uid);
  let state = null;

  // Re-register after every reconnect so closed tabs disappear.
  db.onValue(db.ref(data, ".info/connected"), async snap => {
    if (!snap.val()) return;
    await db.onDisconnect(me).remove();
    if (state) db.set(me, state).catch(onError);
  });
  db.onValue(db.ref(data, "players"), s => onPlayers(s.val() || {}), onError);
  db.onValue(db.query(db.ref(data, "wishes"), db.limitToLast(50)),
    s => onWishes(Object.values(s.val() || {})), onError);

  return {
    id: user.uid, online: true,
    update(next) { state = next; db.set(me, next).catch(onError); },
    addWish: (name, text) => db.push(db.ref(data, "wishes"), { uid: user.uid, name, text }),
  };
}

async function local({ onPlayers, onWishes }) {
  const id = crypto.randomUUID();
  const channel = new BroadcastChannel("lantern-town");
  const players = {};
  const load = () => {
    try { return JSON.parse(localStorage.getItem("wishes")) || []; } catch { return []; }
  };
  let wishes = load();

  channel.onmessage = ({ data }) => {
    if (data.type === "player") players[data.id] = { ...data.state, seen: Date.now() };
    if (data.type === "leave") delete players[data.id];
    if (data.type === "wish") onWishes(wishes = [...wishes, data.wish].slice(-50));
    onPlayers(players);
  };
  setInterval(() => {
    for (const k in players) if (Date.now() - players[k].seen > 70000) delete players[k];
    onPlayers(players);
  }, 5000);
  addEventListener("pagehide", () => channel.postMessage({ type: "leave", id }));
  onWishes(wishes);

  return {
    id, online: false,
    update: state => channel.postMessage({ type: "player", id, state }),
    async addWish(name, text) {
      const wish = { uid: id, name, text };
      wishes = [...load(), wish].slice(-50);
      try { localStorage.setItem("wishes", JSON.stringify(wishes)); } catch {}
      channel.postMessage({ type: "wish", wish });
      onWishes(wishes);
    },
  };
}
