/* Cerebro de IA: una red de nodos con forma de cerebro que crece desde un punto,
   con impulsos naranjas que viajan por las conexiones y líneas que salen hacia las apps que giran.
   Se dibuja solo mientras la portada está a la vista. */
(function () {
const net = document.getElementById('net'), scene = document.getElementById('scene');
if (!net || !scene || !net.getContext) return;
const ctx = net.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DPR = Math.min(2, devicePixelRatio || 1);
const rnd = (a, b) => a + Math.random() * (b - a);

/* --- forma: dos hemisferios con pliegues, cerebelo y tronco --- */
function cortex() {
  let u, v, w, l;
  do { u = rnd(-1, 1); v = rnd(-1, 1); w = rnd(-1, 1); l = Math.hypot(u, v, w); } while (l > 1 || l < .1);
  u /= l; v /= l; w /= l;
  const side = w >= 0 ? 1 : -1;
  const fold = 1 + .07 * Math.sin(9 * u + 4 * v) * Math.sin(8 * v - 5 * w) + .04 * Math.sin(17 * u * v);
  const shell = Math.random() < .78 ? 1 : rnd(.45, .92);
  let x = u * 1.18 * fold * shell, y = v * .86 * fold * shell, z = w * .52 * fold * shell + side * .5;
  if (y < -.3) y = -.3 + (y + .3) * .45;                 // base más plana
  if (x > .5) y -= (x - .5) * .18;                       // lóbulo frontal algo más bajo
  return [x, y + .08, z];
}
function cerebellum() {
  let u, v, w, l;
  do { u = rnd(-1, 1); v = rnd(-1, 1); w = rnd(-1, 1); l = Math.hypot(u, v, w); } while (l > 1 || l < .1);
  const s = Math.random() < .8 ? 1 / l : 1;
  return [-.72 + u * s * .36, -.5 + v * s * .2, w * s * .62];
}
function stem() { const k = Math.random(); return [-.28 - k * .12 + rnd(-.06, .06), -.45 - k * .6, rnd(-.09, .09)]; }

const N = 1150, nodes = [];
for (let i = 0; i < N; i++) {
  const r = Math.random(), p = r < .84 ? cortex() : r < .96 ? cerebellum() : stem();
  nodes.push({ p, heat: 0, born: 0, sx: 0, sy: 0, sz: 0 });
}
/* --- conexiones: cada nodo con sus vecinos más cercanos --- */
const edges = [], adj = nodes.map(() => []);
{
  const seen = new Set();
  nodes.forEach((a, i) => {
    const d = [];
    nodes.forEach((b, j) => { if (i !== j) { const q = (a.p[0] - b.p[0]) ** 2 + (a.p[1] - b.p[1]) ** 2 + (a.p[2] - b.p[2]) ** 2; if (q < .07) d.push([q, j]); } });
    d.sort((x, y) => x[0] - y[0]);
    d.slice(0, 4).forEach(([, j]) => {
      const k = i < j ? i + '-' + j : j + '-' + i; if (seen.has(k)) return; seen.add(k);
      const e = edges.length; edges.push([i, j]); adj[i].push(e); adj[j].push(e);
    });
  });
}
/* --- crece desde la parte frontal superior --- */
const seed = [1, .55, .2];
nodes.forEach(n => { n.born = Math.hypot(n.p[0] - seed[0], n.p[1] - seed[1], n.p[2] - seed[2]) * 1300 + rnd(0, 350) + 300; });

/* --- impulsos que recorren la red --- */
const pulses = [];
function newPulse(fromNode) {
  const list = adj[fromNode]; if (!list.length) return null;
  const e = list[(Math.random() * list.length) | 0], [a, b] = edges[e];
  return { e, from: fromNode, to: a === fromNode ? b : a, k: 0, sp: rnd(.025, .05), life: (rnd(6, 14)) | 0 };
}
for (let i = 0; i < 70; i++) { const p = newPulse((Math.random() * N) | 0); if (p) pulses.push(p); }

/* --- nodos ancla de donde salen las líneas hacia las apps --- */
const anchors = [];
[[1.1, .25, 0], [-1.05, .35, 0], [.2, .95, .4], [-.4, .9, -.4]].forEach(t => {
  let best = 0, bd = 9;
  nodes.forEach((n, i) => { const q = (n.p[0] - t[0]) ** 2 + (n.p[1] - t[1]) ** 2 + (n.p[2] - t[2]) ** 2; if (q < bd) { bd = q; best = i; } });
  anchors.push(best);
});
let tags = [];

/* --- tamaño del lienzo --- */
let CW = 0, CH = 0;
function size() {
  const r = net.getBoundingClientRect(); CW = r.width * DPR; CH = r.height * DPR;
  net.width = CW; net.height = CH;
}
size(); addEventListener('resize', size);
const mouse = { x: -1e4, y: -1e4, tx: 0, ty: 0 };
addEventListener('pointermove', e => {
  const r = net.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * DPR; mouse.y = (e.clientY - r.top) * DPR;
  mouse.tx = e.clientX / innerWidth - .5; mouse.ty = e.clientY / innerHeight - .5;
}, { passive: true });

let t0 = null;
function draw(t) {
  if (t0 === null) t0 = t;
  const age = still ? 1e5 : t - t0;
  if (!tags.length) tags = [...document.querySelectorAll('.it.tag')];
  const nr = net.getBoundingClientRect(), sr = scene.getBoundingClientRect();
  const cx = (sr.left - nr.left) * DPR, cy = (sr.top - nr.top) * DPR + 10 * DPR;
  const R = (nr.width < 700 ? nr.width * .27 : Math.min(200, nr.width * .14)) * DPR * (1 + .025 * Math.sin(t * .0012));
  const ay = (still ? .35 : .35 + .55 * Math.sin(t * .00028)) + mouse.tx * .6, ax = .1 + mouse.ty * .3;
  const sy = Math.sin(ay), cyy = Math.cos(ay), sx = Math.sin(ax), cxx = Math.cos(ax);
  ctx.clearRect(0, 0, CW, CH);

  // halo naranja que late en el centro
  const glow = Math.min(1, age / 2500) * (.75 + .25 * Math.sin(t * .0017));
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5);
  g.addColorStop(0, `rgba(238,106,60,${.30 * glow})`); g.addColorStop(.5, `rgba(238,106,60,${.10 * glow})`); g.addColorStop(1, 'rgba(238,106,60,0)');
  ctx.fillStyle = g; ctx.fillRect(cx - R * 1.5, cy - R * 1.5, R * 3, R * 3);

  // proyección
  for (const n of nodes) {
    const [x, y, z] = n.p;
    const x1 = x * cyy + z * sy, z1 = -x * sy + z * cyy;
    const y1 = y * cxx - z1 * sx, z2 = y * sx + z1 * cxx;
    const per = 3.2 / (3.2 - z2);
    n.sx = cx + x1 * R * per; n.sy = cy - y1 * R * per; n.sz = z2;
    n.vis = Math.max(0, Math.min(1, (age - n.born) / 500));
    const dm = Math.hypot(n.sx - mouse.x, n.sy - mouse.y);
    if (dm < 90 * DPR) n.heat = Math.min(1, n.heat + .08);
    n.heat *= .965;
  }

  // líneas hacia las apps (detrás de todo)
  const reach = Math.min(1, Math.max(0, (age - 2600) / 1200));
  if (reach > 0) tags.forEach((el, i) => {
    const a = nodes[anchors[i % anchors.length]], r = el.getBoundingClientRect();
    const op = parseFloat(el.style.opacity || '1');
    const tx = (r.left + r.width / 2 - nr.left) * DPR, ty = (r.top + r.height / 2 - nr.top) * DPR;
    const mx = (a.sx + tx) / 2, my = Math.min(a.sy, ty) - 60 * DPR;
    ctx.strokeStyle = `rgba(18,18,18,${.22 * op * reach})`; ctx.lineWidth = 1 * DPR;
    ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.quadraticCurveTo(mx, my, a.sx + (tx - a.sx) * reach, a.sy + (ty - a.sy) * reach); ctx.stroke();
    // un impulso que viaja del cerebro a la app
    const k = ((t * .00035 + i * .27) % 1) * reach, q = 1 - k;
    const px = q * q * a.sx + 2 * q * k * mx + k * k * tx, py = q * q * a.sy + 2 * q * k * my + k * k * ty;
    ctx.fillStyle = `rgba(238,106,60,${.9 * op})`; ctx.beginPath(); ctx.arc(px, py, 2.6 * DPR, 0, 7); ctx.fill();
  });

  // conexiones agrupadas por profundidad
  const B = [[], [], [], []];
  for (const [i, j] of edges) {
    const a = nodes[i], b = nodes[j]; const v = Math.min(a.vis, b.vis); if (!v) continue;
    const k = ((a.sz + b.sz) / 2 + 1) / 2; B[Math.min(3, (k * 4) | 0)].push(a, b);
  }
  ctx.lineWidth = .7 * DPR;
  B.forEach((list, bi) => {
    if (!list.length) return;
    ctx.strokeStyle = `rgba(18,18,18,${.05 + bi * .075})`; ctx.beginPath();
    for (let q = 0; q < list.length; q += 2) { ctx.moveTo(list[q].sx, list[q].sy); ctx.lineTo(list[q + 1].sx, list[q + 1].sy); }
    ctx.stroke();
  });

  // impulsos por la red
  if (age > 1500) for (let q = 0; q < pulses.length; q++) {
    const p = pulses[q]; const A = nodes[p.from], Bn = nodes[p.to];
    if (A.vis < 1 || Bn.vis < 1) continue;
    p.k += still ? 0 : p.sp;
    if (p.k >= 1) {
      Bn.heat = 1;
      const np = --p.life > 0 ? newPulse(p.to) : newPulse((Math.random() * N) | 0);
      if (np) pulses[q] = np; continue;
    }
    const x = A.sx + (Bn.sx - A.sx) * p.k, y = A.sy + (Bn.sy - A.sy) * p.k, d = ((A.sz + Bn.sz) / 2 + 1) / 2;
    ctx.strokeStyle = `rgba(238,106,60,${.25 + d * .6})`; ctx.lineWidth = 1.4 * DPR;
    ctx.beginPath(); ctx.moveTo(A.sx + (Bn.sx - A.sx) * Math.max(0, p.k - .35), A.sy + (Bn.sy - A.sy) * Math.max(0, p.k - .35)); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = `rgba(238,106,60,${.5 + d * .5})`; ctx.beginPath(); ctx.arc(x, y, (1.4 + d * 1.6) * DPR, 0, 7); ctx.fill();
  }

  // nodos
  for (const n of nodes) {
    if (!n.vis) continue;
    const k = (n.sz + 1) / 2, r = (.6 + k * 1.5 + n.heat * 1.8) * DPR;
    if (n.heat > .15) {
      ctx.fillStyle = `rgba(238,106,60,${n.heat * .25 * n.vis})`; ctx.beginPath(); ctx.arc(n.sx, n.sy, r * 3, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(238,106,60,${(.4 + k * .6) * n.vis})`;
    } else ctx.fillStyle = `rgba(18,18,18,${(.15 + k * .7) * n.vis})`;
    ctx.beginPath(); ctx.arc(n.sx, n.sy, r, 0, 7); ctx.fill();
  }
}

let on = true;
if ('IntersectionObserver' in window) new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(document.getElementById('hero'));
function loop(t) { if (on && !document.hidden) draw(t); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
})();
