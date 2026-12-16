const TRACK_M = 2200;          // longueur de piste en mètres, à vérifier sur place
const $ = id => document.getElementById(id);
const el = (tag, text = "") => Object.assign(document.createElement(tag), { textContent: text });
const svg = tag => document.createElementNS("http://www.w3.org/2000/svg", tag);
const fmt = s => s == null ? "--" : `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;

// 5 participants maximum (données fictives)
const riders = [
  { id: "trike1", code: "C1", color: "#e8590c", speed: 6.9, phase: 0, battery: 87 },
  { id: "trike2", code: "C2", color: "#1c7ed6", speed: 6.6, phase: 1, battery: 72 },
  { id: "trike3", code: "C3", color: "#2f9e44", speed: 6.4, phase: 2, battery: 91 },
  { id: "trike4", code: "C4", color: "#ae3ec9", speed: 6.1, phase: 3, battery: 64 },
  { id: "trike5", code: "C5", color: "#0c8599", speed: 5.8, phase: 4, battery: 79 },
];
let t = 1000, playing = true, rate = 1, selected = riders[0];

// ---- Simulation : distance parcourue à l'instant s ----
const dist = (r, s) => r.speed * s + 25 * (Math.sin(s / 40 + r.phase) - Math.sin(r.phase));
function crossing(r, d) {       // instant où la distance d est atteinte
  let a = 0, b = 4000;
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2; dist(r, m) < d ? a = m : b = m; }
  return a;
}
function simulate(r) {
  const d = dist(r, t), count = Math.floor(d / TRACK_M), times = [];
  for (let n = 1; n <= count; n++) times.push(crossing(r, n * TRACK_M) - crossing(r, (n - 1) * TRACK_M));
  r.data = { distance: d, laps: times, current: t - crossing(r, count * TRACK_M),
    kmh: (r.speed + 0.625 * Math.cos(t / 40 + r.phase)) * 3.6,
    battery: r.battery, camera: true, precision: 0.02, cpu: 52, flag: r.flag || "none" };
}

// ---- Affichage ----
for (const r of riders) {
  r.dot = svg("g"); r.dot.classList.add("dot");
  const c = svg("circle"), label = svg("text");
  c.setAttribute("r", 11); c.setAttribute("fill", r.color);
  label.setAttribute("y", -17); label.textContent = r.code;
  r.dot.append(c, label); $("dots").append(r.dot);
  r.row = el("tr"); r.cells = Array.from({ length: 5 }, () => el("td"));
  r.row.append(...r.cells); r.row.tabIndex = 0;
  r.row.onclick = r.dot.onclick = () => { selected = r; render(); };
  r.row.onkeydown = e => { if (e.key === "Enter") r.row.onclick(); };
}

function render() {
  const ring = $("ring"), length = ring.getTotalLength();
  const start = 0.62;   // place de la ligne de départ sur le tracé (0 à 1)
  const order = [...riders].sort((a, b) => b.data.distance - a.data.distance);
  order.forEach((r, i) => {
    const d = r.data, p = ring.getPointAtLength(((start + d.distance / TRACK_M) % 1) * length);
    r.dot.setAttribute("transform", `translate(${p.x} ${p.y})`);
    r.dot.classList.toggle("selected", r === selected);
    r.row.classList.toggle("selected", r === selected);
    const tag = el("span"); tag.className = "tag"; tag.style.background = r.color;
    r.cells[0].textContent = i + 1;
    r.cells[1].replaceChildren(tag, r.code);
    r.cells[2].textContent = d.laps.length;
    r.cells[3].textContent = fmt(d.laps.at(-1));
    r.cells[4].textContent = fmt(d.laps.length ? Math.min(...d.laps) : null);
    if ($("board").children[i] !== r.row) $("board").insertBefore(r.row, $("board").children[i] || null);
  });
  const d = selected.data;
  $("name").textContent = `Cycliste ${selected.code}`;
  const stats = { "Tour en cours": fmt(d.current), "Vitesse": `${d.kmh.toFixed(1)} km/h`,
    "Tours effectués": d.laps.length, "Distance": `${(d.distance / 1000).toFixed(2)} km`,
    "Batterie": `${d.battery} %`, "Caméra": d.camera ? "OK" : "En défaut",
    "Précision GPS": `${d.precision.toFixed(2)} m`, "Température Pi": `${d.cpu} °C` };
  $("stats").replaceChildren(...Object.entries(stats).map(([k, v]) => {
    const box = el("div"); box.append(el("dt", k), el("dd", v)); return box;
  }));
  $("laps").replaceChildren(...d.laps.map(x => el("li", fmt(x))));
  const flags = riders.map(r => r.data.flag);
  const flag = flags.includes("red") ? "red" : flags.includes("yellow") ? "yellow" : "none";
  $("flag").className = flag;
  $("flag").textContent = { none: "Piste libre", yellow: "Drapeau jaune", red: "Drapeau rouge" }[flag];
  $("clock").textContent = fmt(t);
  $("timeline").value = t;
  document.querySelectorAll("[data-rate]").forEach(b => b.classList.toggle("active", +b.dataset.rate === rate));
}
const update = () => { riders.forEach(simulate); render(); };

// ---- Commandes ----
$("play").onclick = () => { playing = !playing; $("play").textContent = playing ? "Pause" : "Lecture"; };
$("timeline").oninput = e => { t = +e.target.value; update(); };
document.querySelectorAll("[data-jump]").forEach(b => b.onclick = () => { t = Math.min(3600, Math.max(0, t + +b.dataset.jump)); update(); });
document.querySelectorAll("[data-rate]").forEach(b => b.onclick = () => { rate = +b.dataset.rate; render(); });
document.querySelectorAll("[data-flag]").forEach(b => b.onclick = () => {
  selected.flag = b.dataset.flag; update();
  // RÉEL : sendFlag(selected.id, b.dataset.flag);  (et supprimer la ligne ci-dessus)
});
$("replay").onclick = () => {
  t = 0; update();
  // RÉEL : startReplay($("date").value);
};
$("info").textContent = `Plat, ${(TRACK_M / 1000).toLocaleString("fr")} km, 4 virages.`;
update();
setInterval(() => { if (playing) { t = Math.min(3600, t + 0.1 * rate); update(); } }, 100);

/* =====================================================================
   RÉCEPTION DES CAPTEURS (bridge FastAPI) - à décommenter
   Il faut aussi désactiver le setInterval et les appels à update() ci-dessus.
   Format attendu : { type, id: "trike1", data }  (le champ id est à ajouter
   côté API, qui ne gère pour l'instant qu'un seul tricycle)

// Avant le premier message :
// riders.forEach(r => r.data = { distance: 0, laps: [], current: 0, kmh: 0,
//   battery: 0, camera: false, precision: 0, cpu: 0, flag: "none" });

function connect() {
  const ws = new WebSocket(`ws://${location.host}/ws`);
  ws.onopen = () => $("source").textContent = "En direct";
  ws.onclose = () => { $("source").textContent = "Connexion perdue"; setTimeout(connect, 1000); };
  ws.onmessage = e => {
    const { type, id, data } = JSON.parse(e.data);
    const r = riders.find(x => x.id === id);
    if (!r) return;                       // ignore aussi le "snapshot", à traiter
    if (type === "vel") r.data.kmh = data.kmh ?? 0;
    if (type === "lap") {
      if (data.number === 0) r.data.laps = []; else r.data.laps.push(data.time);
      r.lapStart = performance.now();
    }
    if (type === "status") Object.assign(r.data, { battery: data.battery, camera: data.camera_ok,
      cpu: data.cpu_temp, flag: ["none", "yellow", "red"][data.flag] });
    if (type === "fix" && data.fix >= 0) {
      r.data.precision = data.precision_m ?? 0;
      // Le point se place avec latLonToXY(data.lat, data.lon), à utiliser dans
      // render() à la place de getPointAtLength.
      r.xy = latLonToXY(data.lat, data.lon);
      // La distance (classement) devra venir du traitement des données.
    }
    if (r.lapStart) r.data.current = (performance.now() - r.lapStart) / 1000;
    render();
  };
}

// Limites GPS à relever sur place (le stade est vers 51.0136 N, 2.3181 E)
const GPS = { north: 0, south: 0, west: 0, east: 0 };
const latLonToXY = (lat, lon) => ({
  x: 70 + (lon - GPS.west) / (GPS.east - GPS.west) * 660,
  y: 60 + (GPS.north - lat) / (GPS.north - GPS.south) * 350 });

const post = (url, body) => fetch(url, { method: "POST",
  headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
  .then(res => { if (!res.ok) alert("Commande non confirmée"); })
  .catch(() => alert("Serveur injoignable"));
const sendFlag = (id, flag) => post("/api/flag", { id, flag });
const startReplay = date => post("/api/replay", { date });

connect();
===================================================================== */
