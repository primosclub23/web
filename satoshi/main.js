/* Satoshi Trend — landing. IIFE, sin módulos. */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  function safe(fn, name) {
    try { fn(); } catch (e) { if (window.console) console.warn("[init " + name + "]", e); }
  }

  /* =========================================================
     CONFIGURACIÓN DE PAGOS: cambia aquí precios y enlaces.
     Pega en "link" el Payment Link de Stripe de cada plan
     (https://buy.stripe.com/...). Si se queda vacío, el botón
     avisa de que el pago aún no está activo.
     ========================================================= */
  var PLANES = {
    mensual: { precio: "29 €",  link: "https://buy.stripe.com/eVqbJ193ic38gMbfKu3cc00" },
    anual:   { precio: "199 €", link: "https://buy.stripe.com/bJe00j1AQ2syanNfKu3cc01" },
    vida:    { precio: "349 €", link: "https://buy.stripe.com/8x25kD93i7MSgMb1TE3cc02" }
  };

  /* Correo de contacto: aparece en la web y en los avisos. */
  var CONTACTO_EMAIL = "primosclub23@gmail.com";

  /* Estadísticas de visitas (Umami Cloud, sin cookies). Pega aquí el
     "Website ID" que te da Umami. Vacío = sin estadísticas. */
  var UMAMI_ID = "";

  /* Opiniones de clientes reales. Mientras esté vacío, la sección no se ve.
     Ejemplo de formato: { texto: "...", nombre: "Nombre", detalle: "Cliente desde 2027" } */
  var OPINIONES = [];

  var D = window.__T200__ || null;
  var COST = 0.00105;
  var USDC_FIRST = 1;

  /* ---------- formato ---------- */
  function fmtNum(x, dec) {
    var neg = x < 0, ax = Math.abs(x);
    var p = ax.toFixed(dec).split(".");
    var w = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (neg ? "−" : "") + (dec > 0 ? w + "," + p[1] : w);
  }
  function fmtPct(x, dec) {
    var s = x > 0.00049 ? "+" : x < -0.00049 ? "−" : "";
    return s + fmtNum(Math.abs(x) * 100, dec == null ? 0 : dec) + " %";
  }
  function fmtBtc(x) { return x >= 100 ? fmtNum(x, 0) : x >= 10 ? fmtNum(x, 1) : fmtNum(x, 2); }
  function dateOf(i) { return new Date(D.start + i * 86400000); }
  function fmtDate(i) {
    var d = dateOf(i);
    return String(d.getUTCDate()).padStart(2, "0") + "/" + String(d.getUTCMonth() + 1).padStart(2, "0") + "/" + d.getUTCFullYear();
  }
  function idxOfYear(y) {
    if (y <= 2012) return 0;
    return Math.round((Date.UTC(y, 0, 1) - D.start) / 86400000);
  }

  /* ---------- motor del backtest (port de la calculadora) ---------- */
  var cache = {};
  function run(lev, apy, startI) {
    var key = lev + "|" + apy + "|" + startI;
    if (cache[key]) return cache[key];
    var C = D.closes, T = D.trades, N = C.length;
    var daily = apy ? Math.pow(1 + apy, 1 / 365) - 1 : 0;
    var intI = Math.max(startI, USDC_FIRST);
    var ti = 0;
    while (ti < T.length && T[ti][0] < startI) ti++;
    var eq = new Array(N), cash = 1, qty = 0, entry = 0, eqEntry = 0, nTrades = 0, nWins = 0;
    for (var i = startI; i < N; i++) {
      if (qty === 0 && ti < T.length && T[ti][0] === i) {
        if (cash > 0) {
          entry = T[ti][2] / 100; eqEntry = cash; qty = (lev * cash) / entry;
        }
      } else if (qty > 0 && ti < T.length && T[ti][1] === i) {
        var t = T[ti];
        var marginCash = eqEntry - lev * eqEntry * COST;
        var fill = t[3] / 100;
        if (lev > 1.0000001) {
          var lp = entry - marginCash / qty;
          var worst = entry * (1 + t[4] / 1e9);
          if (worst <= lp + 1e-12) fill = lp;
        }
        var after = marginCash + qty * (fill - entry) - Math.abs(qty * fill) * COST;
        if (after < 0) after = 0;
        if (after > eqEntry) nWins++;
        nTrades++;
        cash = after; qty = 0; ti++;
      }
      if (daily && i >= intI && qty === 0) cash += cash * daily;
      eq[i] = qty > 0 ? eqEntry - lev * eqEntry * COST + qty * (C[i] - entry) : cash;
    }
    var years = (N - 1 - startI) / 365.25;
    var fin = eq[N - 1];
    var peak = eq[startI], dd = 0, hp = C[startI], hdd = 0;
    var ratio = new Array(N);
    for (var k = startI; k < N; k++) {
      if (eq[k] > peak) peak = eq[k];
      dd = Math.min(dd, eq[k] / peak - 1);
      if (C[k] > hp) hp = C[k];
      hdd = Math.min(hdd, C[k] / hp - 1);
      ratio[k] = eq[k] / (C[k] / C[startI]);
    }
    var res = {
      startI: startI, eq: eq, ratio: ratio, btc: ratio[N - 1],
      cagr: years > 0 && fin > 0 ? Math.pow(fin, 1 / years) - 1 : 0,
      hcagr: years > 0 ? Math.pow(C[N - 1] / C[startI], 1 / years) - 1 : 0,
      dd: dd, hdd: hdd, nTrades: nTrades, nWins: nWins
    };
    cache[key] = res;
    return res;
  }

  /* ---------- gráfico SVG en escala log ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function drawChart(svg, r, opts) {
    opts = opts || {};
    if (opts.fit) {
      var bb = svg.getBoundingClientRect();
      if (bb.width > 50 && bb.height > 50) svg.setAttribute("viewBox", "0 0 " + Math.round(bb.width) + " " + Math.round(bb.height));
    }
    var vb = svg.viewBox.baseVal, W = vb.width, H = vb.height;
    var usd = opts.mode === "usd";
    var padL = opts.axis ? (usd ? 54 : 46) : 4, padR = opts.axis ? 12 : 4, padT = 16, padB = opts.axis ? 26 : 6;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var C = D.closes, N = C.length, s = r.startI, span = N - 1 - s;
    // A = Satoshi Trend, B = holdear. En BTC: A = BTC acumulados, B = 1. En $: valor de 1 BTC comprado al inicio.
    var A = function (i) { return usd ? r.eq[i] * C[s] : r.ratio[i]; };
    var B = function (i) { return usd ? C[i] : 1; };
    var step = Math.max(1, Math.floor(span / (opts.points || 360)));
    var idx = [];
    for (var i = s; i < N; i += step) idx.push(i);
    if (idx[idx.length - 1] !== N - 1) idx.push(N - 1);
    var lo = Infinity, hi = -Infinity;
    idx.forEach(function (i) { [A(i), B(i)].forEach(function (v) { if (v > 0) { if (v < lo) lo = v; if (v > hi) hi = v; } }); });
    var lmin = Math.log10(lo) - 0.08, lmax = Math.log10(hi) + 0.12;
    function x(i) { return padL + ((i - s) / span) * (W - padL - padR); }
    function y(v) { return padT + (1 - (Math.log10(v) - lmin) / (lmax - lmin)) * (H - padT - padB); }

    var defs = el("defs", {}, svg);
    var gid = "ga" + Math.random().toString(36).slice(2, 7);
    var lg = el("linearGradient", { id: gid, x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": "#ff5a1f", "stop-opacity": 0.34 }, lg);
    el("stop", { offset: 1, "stop-color": "#ff5a1f", "stop-opacity": 0 }, lg);

    if (opts.axis) {
      var ticks = [];
      for (var k = Math.floor(lmin) - 1; k <= Math.ceil(lmax); k++) [1, 2, 5].forEach(function (m) { ticks.push(m * Math.pow(10, k)); });
      ticks = ticks.filter(function (tv) { var l = Math.log10(tv); return l >= lmin && l <= lmax; });
      if (ticks.length > 7) ticks = ticks.filter(function (tv) { return String(tv).charAt(0) !== "2"; });
      ticks.forEach(function (tv) {
        el("line", { x1: padL, x2: W - padR, y1: y(tv), y2: y(tv), stroke: "rgba(255,255,255,.06)", "stroke-dasharray": "3 5" }, svg);
        var tx = el("text", { x: padL - 8, y: y(tv) + 4, "text-anchor": "end" }, svg);
        tx.textContent = usd ? (tv >= 1e6 ? fmtNum(tv / 1e6, 0) + "M" : tv >= 1000 ? fmtNum(tv / 1000, 0) + "k" : fmtNum(tv, tv < 1 ? 1 : 0)) + "$" : fmtNum(tv, tv < 1 ? 1 : 0);
      });
      var y0 = dateOf(s).getUTCFullYear(), y1 = dateOf(N - 1).getUTCFullYear();
      var every = y1 - y0 > 8 ? 2 : 1;
      for (var yy = y0 + 1; yy <= y1; yy += every) {
        var ii = idxOfYear(yy);
        var t = el("text", { x: x(ii), y: H - 6, "text-anchor": "middle" }, svg);
        t.textContent = "'" + String(yy).slice(2);
      }
    }

    function pathOf(fn) { var d = ""; idx.forEach(function (i, k) { d += (k ? "L" : "M") + x(i).toFixed(1) + "," + y(fn(i)).toFixed(1); }); return d; }
    function animate(p, dur) {
      p.style.strokeDasharray = 4000; p.style.strokeDashoffset = 4000; p.getBoundingClientRect();
      p.style.transition = "stroke-dashoffset " + dur + "s cubic-bezier(.3,.7,.2,1)";
      requestAnimationFrame(function () { p.style.strokeDashoffset = 0; });
    }
    // holdear: en BTC es una línea plana (1 BTC siempre es 1 BTC); en $ sigue al precio
    var hb = el("path", { d: pathOf(B), fill: "none", stroke: usd ? "#8a8a90" : "#6a6a70", "stroke-width": usd ? 1.8 : 2, "stroke-dasharray": usd ? "none" : "6 6", "stroke-linejoin": "round", "vector-effect": "non-scaling-stroke" }, svg);
    if (usd) animate(hb, 1.6);
    var d = pathOf(A);
    el("path", { d: d + "L" + x(N - 1).toFixed(1) + "," + (H - padB) + "L" + x(s).toFixed(1) + "," + (H - padB) + "Z", fill: "url(#" + gid + ")" }, svg);
    var line = el("path", { d: d, fill: "none", stroke: "#ff6a2a", "stroke-width": 2.4, "stroke-linejoin": "round", "vector-effect": "non-scaling-stroke" }, svg);
    animate(line, 1.6);
    el("circle", { cx: x(N - 1), cy: y(B(N - 1)), r: 4, fill: "#8a8a90", stroke: "#0a0a0b", "stroke-width": 2 }, svg);
    el("circle", { cx: x(N - 1), cy: y(A(N - 1)), r: 5, fill: "#ff6a2a", stroke: "#0a0a0b", "stroke-width": 2 }, svg);

    return { x: x, y: y, s: s, N: N, padL: padL, padR: padR, padT: padT, padB: padB, W: W, H: H, A: A, B: B, usd: usd };
  }

  /* ---------- hero ---------- */
  function initHero() {
    var svg = document.getElementById("heroChart");
    if (!svg || !D) return;
    drawChart(svg, run(1, 0, idxOfYear(2017)), { points: 220 });
  }

  /* ---------- simulador ---------- */
  var state = { year: 2017, lev: 1, apy: 0, mode: "usd" };
  var geo = null;
  function initSim() {
    if (!D) return;
    var yearsBox = document.getElementById("years");
    if (yearsBox.children.length > 0) return;
    for (var y = 2012; y <= 2026; y++) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = y; b.dataset.v = y;
      if (y === state.year) b.className = "is-on";
      yearsBox.appendChild(b);
    }
    function seg(box, key) {
      box.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        [].forEach.call(box.children, function (c) { c.classList.toggle("is-on", c === b); });
        state[key] = Number(b.dataset.v) / (key === "apy" ? 100 : 1);
        update();
      });
    }
    seg(yearsBox, "year");
    seg(document.getElementById("levSeg"), "lev");
    seg(document.getElementById("apySeg"), "apy");
    document.getElementById("modeSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      [].forEach.call(this.children, function (c) { c.classList.toggle("is-on", c === b); });
      state.mode = b.dataset.v; update();
    });
    update();

    var wrap = document.getElementById("simWrap"), tip = document.getElementById("simTip"), svg = document.getElementById("simChart");
    var guide = null;
    function move(ev) {
      if (!geo) return;
      var rect = svg.getBoundingClientRect();
      var px = ((ev.clientX - rect.left) / rect.width) * geo.W;
      var t = geo.s + Math.round(((px - geo.padL) / (geo.W - geo.padL - geo.padR)) * (geo.N - 1 - geo.s));
      t = Math.max(geo.s, Math.min(geo.N - 1, t));
      var r = run(state.lev, state.apy, idxOfYear(state.year));
      var v = geo.A(t), hv = geo.B(t);
      if (!guide) {
        guide = el("g", {}, svg);
        el("line", { stroke: "rgba(255,255,255,.7)", "stroke-width": 1, "vector-effect": "non-scaling-stroke" }, guide);
        el("circle", { r: 5, fill: "#8a8a90", stroke: "#0a0a0b", "stroke-width": 2 }, guide);
        el("circle", { r: 6, fill: "#fff", stroke: "#ff5a1f", "stroke-width": 3 }, guide);
      }
      var gx = geo.x(t), gy = geo.y(v);
      var ln = guide.children[0], c1 = guide.children[1], c2 = guide.children[2];
      ln.setAttribute("x1", gx); ln.setAttribute("x2", gx); ln.setAttribute("y1", geo.padT); ln.setAttribute("y2", geo.H - geo.padB);
      c1.setAttribute("cx", gx); c1.setAttribute("cy", geo.y(hv));
      c2.setAttribute("cx", gx); c2.setAttribute("cy", gy);
      guide.style.display = "";
      var inMkt = isIn(t), btcS = r.ratio[t];
      tip.innerHTML = "<b>" + fmtDate(t) + "</b>" +
        "<div><span>Satoshi Trend</span><span>" + (geo.usd ? fmtNum(v, 0) + " $" : fmtBtc(v) + " BTC") + "</span></div>" +
        "<div><span>Holdear</span><span>" + (geo.usd ? fmtNum(hv, 0) + " $" : "1,00 BTC") + "</span></div>" +
        (geo.usd ? "<div><span>Equivale a</span><span>" + fmtBtc(btcS) + " BTC</span></div>" : "<div><span>Precio BTC</span><span>" + fmtNum(D.closes[t], 0) + " $</span></div>") +
        "<div><span>Estado</span><span>" + (inMkt ? "Dentro" : "Fuera · en efectivo") + "</span></div>";
      tip.hidden = false;
      var lx = (gx / geo.W) * rect.width, ly = (gy / geo.H) * rect.height;
      lx = Math.max(100, Math.min(rect.width - 100, lx));
      tip.style.left = lx + "px";
      tip.style.top = Math.max(ly, 110) + "px";
    }
    wrap.addEventListener("pointermove", move);
    wrap.addEventListener("pointerleave", function () { tip.hidden = true; if (guide) guide.style.display = "none"; });
    svg.__resetGuide = function () { guide = null; };
    var rt = null, lastW = wrap.offsetWidth;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () { if (wrap.offsetWidth !== lastW) { lastW = wrap.offsetWidth; update(); } }, 200);
    });
  }

  function isIn(i) {
    var T = D.trades;
    for (var k = 0; k < T.length; k++) { if (i > T[k][0] && i <= T[k][1]) return true; if (T[k][0] > i) break; }
    return false;
  }

  function update() {
    var s = idxOfYear(state.year);
    var r = run(state.lev, state.apy, s);
    var N = D.closes.length;
    tween(document.getElementById("sBtc"), r.btc);
    document.getElementById("sNote").textContent = r.btc >= 1
      ? "frente a 1,00 BTC holdeando · ×" + fmtBtc(r.btc)
      : "frente a 1,00 BTC holdeando · aquí holdear gana";
    document.getElementById("sDd").textContent = fmtPct(r.dd);
    document.getElementById("sHdd").textContent = fmtPct(r.hdd);
    document.getElementById("sCagr").textContent = fmtPct(r.cagr, 1);
    document.getElementById("sHCagr").textContent = fmtPct(r.hcagr, 1);
    document.getElementById("sTrades").textContent = r.nTrades + " (" + r.nWins + " ganadoras)";
    document.getElementById("sRange").textContent = fmtDate(s) + " – " + fmtDate(N - 1) + " · escala logarítmica";
    document.getElementById("sTitle").textContent = state.mode === "usd" ? "Valor de tu bitcoin en dólares" : "BTC en tu cuenta";
    var C = D.closes, p0 = C[s], p1 = C[N - 1], vS = r.eq[N - 1] * p0;
    document.getElementById("cmpHold").innerHTML = "Compras <b>1 BTC</b> el " + fmtDate(s) + " por <b>" + fmtNum(p0, p0 < 100 ? 2 : 0) + " $</b> y no haces nada. Hoy sigues teniendo <b>1 BTC</b>, que vale <b>" + fmtNum(p1, 0) + " $</b>. Por el camino aguantas una caída de hasta el <b>" + fmtPct(r.hdd) + "</b>.";
    document.getElementById("cmpTrend").innerHTML = "Empiezas con ese mismo dinero y sigues las señales. Sales a efectivo cuando la tendencia se rompe y recompras cuando vuelve. Hoy tienes el equivalente a <b>" + fmtBtc(r.btc) + " BTC</b>, que valen <b>" + fmtNum(vS, 0) + " $</b>. La peor caída de tu cuenta fue del <b>" + fmtPct(r.dd) + "</b>.";
    document.getElementById("cmpRes").innerHTML = r.btc >= 1
      ? "Diferencia: <b>" + fmtNum(vS - p1, 0) + " $</b> más y <b>×" + fmtBtc(r.btc) + "</b> el número de bitcoins."
      : "Con este inicio holdear habría dado más: <b>" + fmtNum(p1 - vS, 0) + " $</b> de diferencia.";
    var w = [];
    if (r.btc < 1) w.push("Con este inicio holdear habría dado más BTC. Lo mostramos igual.");
    if (state.lev > 1) w.push("A x2 la caída máxima de la cuenta también se amplía: " + fmtPct(r.dd) + ".");
    if (state.apy) w.push("El 4 % del USDC es un supuesto, y antes de octubre de 2018 es hipotético: el USDC no existía.");
    document.getElementById("sWarn").textContent = w.join(" ");
    var svg = document.getElementById("simChart");
    if (svg.__resetGuide) svg.__resetGuide();
    geo = drawChart(svg, r, { axis: true, fit: true, mode: state.mode });
  }

  function tween(node, to) {
    var from = parseFloat((node.textContent || "0").replace(/\./g, "").replace(",", ".")) || 0;
    var t0 = performance.now(), dur = 700;
    function f(now) {
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      node.textContent = fmtBtc(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }

  /* ---------- gráfico tipo TradingView ---------- */
  function initTV() {
    var svg = document.getElementById("tvChart");
    if (!svg || !D || svg.__done) return;
    svg.__done = true;
    var C = D.closes, N = C.length, T = D.trades;
    function sma(n) {
      var out = new Array(N), sum = 0;
      for (var i = 0; i < N; i++) { sum += C[i]; if (i >= n) sum -= C[i - n]; out[i] = i >= n - 1 ? sum / n : NaN; }
      return out;
    }
    var S50 = sma(50), S200 = sma(200);
    var years = 2, wrap = document.getElementById("tvWrap"), tip = document.getElementById("tvTip");
    var g = null;
    function draw() {
      var W = Math.max(300, wrap.clientWidth), H = Math.max(260, wrap.clientHeight);
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var padL = 8, padR = W < 520 ? 52 : 70, padT = 20, padB = 26;
      var s = Math.max(200, N - 1 - Math.round(years * 365.25)), e = N - 1;
      var lo = Infinity, hi = -Infinity;
      for (var i = s; i <= e; i++) { [C[i], S50[i], S200[i]].forEach(function (v) { if (v > 0) { if (v < lo) lo = v; if (v > hi) hi = v; } }); }
      var lmin = Math.log10(lo) - 0.03, lmax = Math.log10(hi) + 0.05;
      function x(i) { return padL + ((i - s) / (e - s)) * (W - padL - padR); }
      function y(v) { return padT + (1 - (Math.log10(v) - lmin) / (lmax - lmin)) * (H - padT - padB); }
      var defs = el("defs", {}, svg);
      var zg = el("linearGradient", { id: "tvz", x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
      el("stop", { offset: 0, "stop-color": "#ff5a1f", "stop-opacity": 0.2 }, zg);
      el("stop", { offset: 1, "stop-color": "#ff5a1f", "stop-opacity": 0.03 }, zg);
      // rejilla de precios
      var step = Math.pow(10, Math.floor(Math.log10(hi)));
      var cands = [1, 2, 5].map(function (m) { return m * step / 10; }).concat([1, 2, 5].map(function (m) { return m * step; }));
      var ticks = [];
      for (var t = step / 100; t < hi * 2; t *= 10) [1, 2, 3, 5, 7].forEach(function (m) { var v = t * m; if (v >= lo && v <= hi) ticks.push(v); });
      if (ticks.length > 8) ticks = ticks.filter(function (v, k) { return k % 2 === 0; });
      ticks.forEach(function (v) {
        el("line", { x1: padL, x2: W - padR, y1: y(v), y2: y(v), stroke: "rgba(255,255,255,.05)" }, svg);
        var tx = el("text", { x: W - padR + 8, y: y(v) + 4 }, svg);
        tx.textContent = v >= 1000 ? fmtNum(v / 1000, 0) + "k" : fmtNum(v, 0);
      });
      // años
      var y0 = dateOf(s).getUTCFullYear(), y1 = dateOf(e).getUTCFullYear();
      var every = years >= 10 ? 2 : 1;
      for (var yy = y0 + 1; yy <= y1; yy += every) {
        var ii = idxOfYear(yy);
        el("line", { x1: x(ii), x2: x(ii), y1: padT, y2: H - padB, stroke: "rgba(255,255,255,.04)" }, svg);
        var tt = el("text", { x: x(ii), y: H - 8, "text-anchor": "middle" }, svg); tt.textContent = yy;
      }
      if (years <= 2) {
        for (var mm = 0; mm < years * 12 + 1; mm++) {
          var d0 = dateOf(s); var di = Math.round((Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + mm, 1) - D.start) / 86400000);
          if (di <= s || di >= e || dateOf(di).getUTCMonth() === 0 || dateOf(di).getUTCMonth() % (years === 1 ? 2 : 3)) continue;
          var tm = el("text", { x: x(di), y: H - 8, "text-anchor": "middle", opacity: 0.6 }, svg);
          tm.textContent = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"][dateOf(di).getUTCMonth()];
        }
      }
      // zonas dentro del mercado
      T.forEach(function (tr) {
        var a = Math.max(tr[0], s), b = Math.min(tr[1], e);
        if (b <= s || a >= e) return;
        el("rect", { x: x(a), y: padT, width: Math.max(1, x(b) - x(a)), height: H - padT - padB, fill: "url(#tvz)" }, svg);
      });
      function path(arr) {
        var d = "", stepI = Math.max(1, Math.floor((e - s) / (W * 1.2)));
        for (var i = s; i <= e; i += stepI) { if (!(arr[i] > 0)) continue; d += (d ? "L" : "M") + x(i).toFixed(1) + "," + y(arr[i]).toFixed(1); }
        if (arr[e] > 0) d += "L" + x(e).toFixed(1) + "," + y(arr[e]).toFixed(1);
        return d;
      }
      el("path", { d: path(S200), fill: "none", stroke: "#77777d", "stroke-width": 2, "stroke-dasharray": "1 0" }, svg);
      el("path", { d: path(S50), fill: "none", stroke: "#ff5a1f", "stroke-width": 2 }, svg);
      var pl = el("path", { d: path(C), fill: "none", stroke: "#ececec", "stroke-width": 1.4, "stroke-linejoin": "round" }, svg);
      pl.style.strokeDasharray = 6000; pl.style.strokeDashoffset = 6000; pl.getBoundingClientRect();
      pl.style.transition = "stroke-dashoffset 2s cubic-bezier(.3,.7,.2,1)";
      requestAnimationFrame(function () { pl.style.strokeDashoffset = 0; });
      // señales: entrada y salida
      var r = W < 520 ? 5 : 6;
      T.forEach(function (tr) {
        if (tr[0] >= s && tr[0] <= e) {
          var xi = x(tr[0]), yi = y(tr[2] / 100) + 14;
          el("path", { d: "M" + xi + "," + (yi - r) + "L" + (xi + r) + "," + (yi + r) + "L" + (xi - r) + "," + (yi + r) + "Z", fill: "#ff5a1f", stroke: "#0d0d0f", "stroke-width": 1.5 }, svg);
        }
        if (tr[1] >= s && tr[1] <= e) {
          var xo = x(tr[1]), yo = y(tr[3] / 100) - 14;
          el("path", { d: "M" + xo + "," + (yo + r) + "L" + (xo + r) + "," + (yo - r) + "L" + (xo - r) + "," + (yo - r) + "Z", fill: "#fff", stroke: "#0d0d0f", "stroke-width": 1.5 }, svg);
        }
      });
      // último precio
      var ly = y(C[e]);
      el("line", { x1: padL, x2: W - padR, y1: ly, y2: ly, stroke: "rgba(255,138,61,.5)", "stroke-dasharray": "2 4" }, svg);
      el("rect", { x: W - padR + 2, y: ly - 10, width: padR - 4, height: 20, rx: 5, fill: "#ff5a1f" }, svg);
      var lt = el("text", { x: W - padR + 8, y: ly + 4, fill: "#fff", style: "fill:#fff" }, svg); lt.textContent = fmtNum(C[e] / 1000, 1) + "k";
      g = null;
      svg.__geo = { x: x, y: y, s: s, e: e, W: W, padL: padL, padR: padR, H: H, padB: padB, padT: padT };
    }
    function hover(ev) {
      var G = svg.__geo; if (!G) return;
      var rect = svg.getBoundingClientRect();
      var px = ev.clientX - rect.left;
      var i = G.s + Math.round(((px - G.padL) / (G.W - G.padL - G.padR)) * (G.e - G.s));
      i = Math.max(G.s, Math.min(G.e, i));
      if (!g) { g = el("g", { "pointer-events": "none" }, svg); el("line", { stroke: "rgba(255,255,255,.35)", "stroke-dasharray": "3 3" }, g); el("circle", { r: 4, fill: "#fff" }, g); }
      g.firstChild.setAttribute("x1", G.x(i)); g.firstChild.setAttribute("x2", G.x(i)); g.firstChild.setAttribute("y1", G.padT); g.firstChild.setAttribute("y2", G.H - G.padB);
      g.lastChild.setAttribute("cx", G.x(i)); g.lastChild.setAttribute("cy", G.y(C[i]));
      g.style.display = "";
      tip.innerHTML = "<b>" + fmtDate(i) + "</b><div><span>Cierre</span><span>" + fmtNum(C[i], 0) + " $</span></div><div><span>SMA 50</span><span>" + fmtNum(S50[i], 0) + " $</span></div><div><span>SMA 200</span><span>" + fmtNum(S200[i], 0) + " $</span></div><div><span>Satoshi Trend</span><span>" + (isIn(i) ? "Dentro" : "Fuera") + "</span></div>";
      tip.hidden = false;
      tip.style.left = Math.max(100, Math.min(rect.width - 100, px)) + "px";
      tip.style.top = Math.max(G.y(C[i]), 140) + "px";
    }
    wrap.addEventListener("pointermove", hover);
    wrap.addEventListener("pointerleave", function () { tip.hidden = true; if (g) g.style.display = "none"; });
    document.getElementById("tvRange").addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      [].forEach.call(this.children, function (c) { c.classList.toggle("is-on", c === b); });
      years = Number(b.dataset.v); draw();
    });
    var lastW = 0, rt = null;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (wrap.clientWidth !== lastW) { lastW = wrap.clientWidth; draw(); } }, 200); });
    onVisible(wrap, function () { if (!svg.__drawn) { svg.__drawn = true; lastW = wrap.clientWidth; draw(); } });
  }

  /* ---------- rentabilidad por año ---------- */
  var YEARS_RET = {};
  var SCEN = { yr: 1, stair: 1 };
  function yearReturns(lev) {
    lev = lev || 1;
    if (YEARS_RET[lev]) return YEARS_RET[lev];
    var r = run(lev, lev > 1 ? 0.04 : 0, 0), C = D.closes, N = C.length, out = [];
    for (var y = 2012; y <= 2026; y++) {
      var a = y === 2012 ? 0 : idxOfYear(y) - 1, b = y === 2026 ? N - 1 : idxOfYear(y + 1) - 1;
      var n = D.trades.filter(function (t) { return dateOf(t[0]).getUTCFullYear() === y; }).length;
      out.push({ y: y, s: r.eq[b] / r.eq[a] - 1, h: C[b] / C[a] - 1, n: n });
    }
    return (YEARS_RET[lev] = out);
  }
  function initYears() {
    var g = document.getElementById("yrGrid");
    if (!g || !D || g.dataset.done) return;
    g.dataset.done = "1";
    drawYears(false);
  }
  function drawYears(again) {
    var g = document.getElementById("yrGrid");
    var ys = yearReturns(SCEN.yr), max = 0;
    ys.forEach(function (o) { max = Math.max(max, Math.abs(o.s), Math.abs(o.h)); });
    var sc = function (v) { return Math.max(2, Math.log10(1 + Math.abs(v) * 100) / Math.log10(1 + max * 100) * 100); };
    var html = "";
    ys.forEach(function (o) {
      var bear = o.h < 0, win = o.s > o.h;
      var tag = bear ? (o.s >= 0 ? "Sin pérdidas" : "Caída evitada") : win ? "Gana a BTC" : (o.s > 0 ? "En positivo" : "Año lateral");
      var cls = o.s > 0.0005 ? "pos" : o.s < -0.0005 ? "neg" : "zero";
      html += '<div class="yc' + (bear ? " is-bear" : "") + (win && !bear ? " is-win" : "") + '">' +
        '<div class="yc__y"><span>' + o.y + (o.y === 2026 ? "*" : "") + '</span><span class="yc__tag">' + tag + "</span></div>" +
        '<div class="yc__v ' + cls + '">' + fmtPct(o.s, 0) + "</div>" +
        '<div class="yc__b">BTC <b>' + fmtPct(o.h, 0) + "</b> · " + o.n + (o.n === 1 ? " operación" : " operaciones") + "</div>" +
        '<div class="yc__bars"><div class="yc__bar yc__bar--s"><i class="' + (o.s < 0 ? "neg" : "") + '" style="width:' + sc(o.s).toFixed(1) + '%"></i></div>' +
        '<div class="yc__bar yc__bar--h"><i class="' + (o.h < 0 ? "neg" : "") + '" style="width:' + sc(o.h).toFixed(1) + '%"></i></div></div></div>';
    });
    g.innerHTML = html;
    g.classList.add("pre");
    if (again) requestAnimationFrame(function () { requestAnimationFrame(function () { g.classList.remove("pre"); }); });
    else onVisible(g, function () { requestAnimationFrame(function () { g.classList.remove("pre"); }); });
    var nt = document.getElementById("yrNote");
    if (nt) nt.textContent = (SCEN.yr > 1 ? "Escenario x2 + USDC al 4 % cuando está fuera (sin coste de financiación). " : "Posición completa (1x), reinvirtiendo. ") + "Con comisiones. 2012 desde el 03/03 y 2026 hasta el 27/11. Barras en escala comprimida para que quepan los años de subidas muy grandes.";
  }

  /* ---------- escalera de bitcoins ---------- */
  function initStair() {
    var svg = document.getElementById("stairSvg"), wrap = document.getElementById("stairWrap");
    if (!svg || !D || svg.dataset.done) return;
    svg.dataset.done = "1";
    var start = 2017, shown = false;
    function pts(y0) {
      var s = idxOfYear(y0), r = run(SCEN.stair, SCEN.stair > 1 ? 0.04 : 0, s), N = D.closes.length, out = [{ y: y0, label: "Inicio", v: 1, h: 0 }];
      var yrs = yearReturns(1);
      for (var y = y0; y <= 2026; y++) {
        var b = y === 2026 ? N - 1 : idxOfYear(y + 1) - 1;
        var hy = yrs.filter(function (q) { return q.y === y; })[0];
        out.push({ y: y, label: String(y) + (y === 2026 ? "*" : ""), v: r.ratio[b], h: hy ? hy.h : 0 });
      }
      return out;
    }
    function draw(animate) {
      var W = Math.max(300, wrap.clientWidth), H = Math.max(240, wrap.clientHeight), small = W < 560;
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var P = pts(start), max = 0;
      P.forEach(function (o) { max = Math.max(max, o.v); });
      max = Math.max(1.5, max * 1.18);
      var padL = small ? 6 : 10, padR = small ? 6 : 10, padT = 34, padB = 30, n = P.length;
      var cw = (W - padL - padR) / n, bw = Math.min(56, cw * 0.62);
      var y = function (v) { return padT + (1 - v / max) * (H - padT - padB); };
      var defs = el("defs", {}, svg);
      var g1 = el("linearGradient", { id: "stHot", x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
      el("stop", { offset: 0, "stop-color": "#ffb347" }, g1); el("stop", { offset: 1, "stop-color": "#e8480f" }, g1);
      var g2 = el("linearGradient", { id: "stCold", x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
      el("stop", { offset: 0, "stop-color": "rgba(255,138,61,.45)" }, g2); el("stop", { offset: 1, "stop-color": "rgba(255,90,31,.12)" }, g2);
      // línea de holdear
      el("line", { x1: padL, x2: W - padR, y1: y(1), y2: y(1), stroke: "#8a8a90", "stroke-dasharray": "6 6", "stroke-width": 1.5 }, svg);
      // escalón
      var d = "";
      P.forEach(function (o, k) {
        var cx = padL + cw * k + cw / 2, prev = k ? P[k - 1].v : 1, jump = o.v / prev - 1, hot = k > 0 && jump >= 0.2;
        var bx = cx - bw / 2, by = y(o.v), bh = y(0) - by;
        var rect = el("rect", { x: bx, y: shown || !animate ? by : y(0), width: bw, height: shown || !animate ? bh : 0, rx: 6, fill: k === 0 ? "#3a3a40" : hot ? "url(#stHot)" : "url(#stCold)", "class": "stair__bar" }, svg);
        if (animate && !shown) setTimeout(function () { rect.setAttribute("y", by); rect.setAttribute("height", bh); }, 60 + k * 70);
        d += (k ? "L" + bx.toFixed(1) + "," + y(prev).toFixed(1) + "L" : "M") + bx.toFixed(1) + "," + by.toFixed(1) + "L" + (bx + bw).toFixed(1) + "," + by.toFixed(1);
        var vt = el("text", { x: cx, y: by - 8, "text-anchor": "middle", "class": "v" + (hot ? " hot" : "") }, svg); vt.textContent = fmtBtc(o.v);
        if (hot && bh > 34) {
          var jt = el("text", { x: cx, y: by + 18, "text-anchor": "middle", "class": "jump" }, svg); jt.textContent = "×" + fmtNum(o.v / prev, 1);
        }
        var lt = el("text", { x: cx, y: H - padB + 16, "text-anchor": "middle" }, svg);
        lt.textContent = k === 0 ? (small ? "ini." : "Inicio") : small ? "'" + String(o.y).slice(2) : o.label;
      });
      el("path", { d: d, fill: "none", stroke: "rgba(255,255,255,.35)", "stroke-width": 1.2, "stroke-dasharray": "2 3" }, svg);
    }
    draw(false);
    var bars = [];
    onVisible(wrap, function () { if (!shown) { draw(true); shown = true; } });
    document.getElementById("stairSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      [].forEach.call(this.children, function (c) { c.classList.toggle("is-on", c === b); });
      start = +b.dataset.v; shown = false; draw(true); shown = true;
    });
    svg.__redraw = function () { shown = false; draw(true); shown = true; var nt = document.getElementById("stairNote"); if (nt) nt.textContent = (SCEN.stair > 1 ? "Escenario x2 + USDC al 4 % cuando está fuera (sin coste de financiación)" : "Posición completa (1x), reinvirtiendo") + ", con comisiones. Valor a 31 de diciembre de cada año; 2026 hasta el 27/11. Las barras naranjas intensas son los años en que el número de BTC dio un salto."; };
    var lw = wrap.clientWidth, rt = null;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (wrap.clientWidth !== lw) { lw = wrap.clientWidth; draw(false); } }, 200); });
  }

  function initScen() {
    document.querySelectorAll(".scen").forEach(function (box) {
      box.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        [].forEach.call(box.children, function (c) { c.classList.toggle("is-on", c === b); });
        SCEN[box.dataset.target] = +b.dataset.v;
        if (box.dataset.target === "yr") drawYears(true);
        else { var sv = document.getElementById("stairSvg"); if (sv && sv.__redraw) sv.__redraw(); }
      });
    });
    var rc = document.getElementById("refCode"), rm = document.getElementById("refMsg");
    if (rc) rc.addEventListener("click", function () {
      var ok = function () { rc.classList.add("is-done"); rm.textContent = "¡Copiado!"; setTimeout(function () { rc.classList.remove("is-done"); rm.textContent = "Copiar"; }, 2200); };
      var fallback = function () {
        try { var t = document.createElement("textarea"); t.value = "ZA6C76E7"; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); document.execCommand("copy"); document.body.removeChild(t); ok(); }
        catch (e) { rm.textContent = "Cópialo a mano"; }
      };
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText("ZA6C76E7").then(ok, fallback); else fallback(); }
      catch (e) { fallback(); }
    });
    var pt = document.getElementById("proTry");
    if (pt) pt.addEventListener("click", function () {
      var lv = document.querySelector('#levSeg button[data-v="2"]'), ap = document.querySelector('#apySeg button[data-v="4"]');
      if (lv) lv.click(); if (ap) ap.click();
    });
  }

  /* ---------- backtest: todas las operaciones ---------- */
  function initBacktest() {
    var body = document.getElementById("btBody");
    if (!body || !D || body.dataset.done) return;
    body.dataset.done = "1";
    var rows = D.trades.map(function (t, k) {
      var f = t[3] / t[2];
      var r = 1 - COST + (f - 1) - f * COST - 1;
      return { n: k + 1, i0: t[0], i1: t[1], pe: t[2] / 100, ps: t[3] / 100, d: t[1] - t[0], r: r, y: dateOf(t[0]).getUTCFullYear() };
    });
    var maxAbs = 0; rows.forEach(function (o) { maxAbs = Math.max(maxAbs, Math.abs(o.r)); });
    function fmtP(v) { return fmtNum(v, v < 100 ? 2 : 0) + " $"; }
    function render(per) {
      var sel = rows.filter(function (o) {
        if (per === "all") return true;
        var a = +per; return o.y >= a && o.y <= a + (a === 2012 ? 2 : 3);
      });
      var html = "", lastY = null;
      sel.forEach(function (o) {
        if (o.y !== lastY) {
          var yr = yearReturns().filter(function (q) { return q.y === o.y; })[0];
          html += '<tr class="bt__year"><td colspan="7">' + o.y + (yr ? '<span>año completo: Satoshi Trend</span><b class="' + (yr.s >= 0 ? "up" : "down") + '">' + fmtPct(yr.s, 0) + '</b><span>· BTC ' + fmtPct(yr.h, 0) + "</span>" : "") + "</td></tr>";
          lastY = o.y;
        }
        var w = Math.max(2, Math.round(Math.sqrt(Math.abs(o.r) / maxAbs) * 90));
        html += "<tr><td>" + o.n + "</td><td>" + fmtDate(o.i0) + '</td><td class="r">' + fmtP(o.pe) + "</td><td>" + fmtDate(o.i1) +
          '</td><td class="r">' + fmtP(o.ps) + '</td><td class="r">' + o.d + '</td><td class="r"><span class="bt__res ' + (o.r > 0 ? "up" : "dn") +
          '"><i style="width:' + w + 'px"></i><b>' + fmtPct(o.r, 1) + "</b></span></td></tr>";
      });
      body.innerHTML = html;
      var wins = sel.filter(function (o) { return o.r > 0; }).length;
      document.getElementById("btSum").textContent = sel.length + " operaciones · " + wins + " ganadoras";
    }
    render("all");
    document.getElementById("btSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      [].forEach.call(this.children, function (c) { c.classList.toggle("is-on", c === b); });
      render(b.dataset.v);
    });
  }

  /* ---------- casillas por año ---------- */
  function initYearCells() {
    var cells = document.querySelectorAll(".ycell");
    var max = 0, vals = [];
    cells.forEach(function (c) { var v = parseFloat(c.querySelector("b").textContent.replace("×", "").replace(",", ".")); vals.push(v); if (v > max) max = v; });
    cells.forEach(function (c, k) { c.style.setProperty("--f", Math.max(8, (vals[k] / max) * 100) + "%"); });
  }

  /* ---------- bajistas ---------- */
  var BEARS = [
    { t: "Bajista 2013–2015", b: -0.849, s: -0.675 },
    { t: "Bajista 2017–2018", b: -0.834, s: -0.376 },
    { t: "Bajista 2021–2022", b: -0.767, s: -0.158 },
    { t: "Caída 2025–2026", b: -0.528, s: 0.053 }
  ];
  function initBears() {
    var bars = document.getElementById("bars");
    if (!bars) return;
    var groups = bars.querySelectorAll(".bar-g"), list = document.querySelectorAll(".bear");
    function select(i) {
      groups.forEach(function (g, k) { g.classList.toggle("is-on", k === i); });
      list.forEach(function (g, k) { g.classList.toggle("is-on", k === i); });
      var B = BEARS[i];
      document.getElementById("btTitle").textContent = B.t;
      document.getElementById("btBtc").textContent = fmtPct(B.b, 1);
      document.getElementById("btT").textContent = fmtPct(B.s, 1);
      document.getElementById("bearBig").textContent = fmtPct(B.s, 0);
      var g = groups[i];
      var left = g.offsetLeft + g.offsetWidth / 2;
      left = Math.max(100, Math.min(bars.offsetWidth - 100, left));
      bars.style.setProperty("--tx", left + "px");
    }
    groups.forEach(function (g, k) {
      g.addEventListener("mouseenter", function () { select(k); });
      g.addEventListener("click", function () { select(k); });
    });
    list.forEach(function (g, k) {
      g.addEventListener("mouseenter", function () { select(k); });
      g.addEventListener("click", function () { select(k); });
    });
    // crecer barras al entrar en pantalla
    bars.classList.add("pre");
    onVisible(bars, function () { bars.classList.remove("pre"); });
    select(2);
    window.addEventListener("resize", function () { var on = [].findIndex.call(groups, function (g) { return g.classList.contains("is-on"); }); select(on < 0 ? 2 : on); });
  }

  /* ---------- reveal ---------- */
  function onVisible(node, cb) {
    if (!("IntersectionObserver" in window)) return cb();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { cb(); io.disconnect(); } });
    }, { threshold: 0.05 });
    io.observe(node);
    setTimeout(cb, 6000);
  }
  function initReveal() {
    var items = document.querySelectorAll(".reveal, .rule-viz");
    if (!("IntersectionObserver" in window)) { items.forEach(function (n) { n.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = e.target, sib = n.parentElement ? [].indexOf.call(n.parentElement.children, n) : 0;
        n.style.transitionDelay = Math.min(sib, 5) * 70 + "ms";
        n.classList.add("is-in");
        io.unobserve(n);
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (n) { io.observe(n); });
    setTimeout(function () { items.forEach(function (n) { n.classList.add("is-in"); }); }, 6000);
  }

  /* ---------- count-up ---------- */
  function initCount() {
    document.querySelectorAll("[data-count]").forEach(function (n) {
      var to = parseFloat(n.dataset.count), dec = +n.dataset.dec || 0;
      onVisible(n, function () {
        if (n.__done) return; n.__done = true;
        var t0 = performance.now();
        (function f(now) {
          var p = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - p, 3);
          n.textContent = fmtNum(1 + (to - 1) * e, dec);
          if (p < 1) requestAnimationFrame(f);
        })(t0);
      });
    });
  }

  /* ---------- palabras ---------- */
  function initWords() {
    document.querySelectorAll("[data-words], .head h2").forEach(function (h) {
      if (h.querySelector(".w")) return;
      var i = 0;
      (function walk(node, grad) {
        [].slice.call(node.childNodes).forEach(function (c) {
          if (c.nodeType === 3) {
            var frag = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach(function (part) {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
              var sp = document.createElement("span");
              sp.className = "w" + (grad ? " grad" : "");
              sp.style.setProperty("--i", i++);
              sp.textContent = part;
              frag.appendChild(sp);
            });
            node.replaceChild(frag, c);
          } else if (c.nodeType === 1 && c.tagName !== "BR") {
            var g = c.classList.contains("grad");
            if (g) c.classList.remove("grad");
            walk(c, grad || g);
          }
        });
      })(h, false);
      // los h2 de .head se revelan con su contenedor
    });
  }

  /* ---------- scroll: parallax, zoom, panel, sección fija ---------- */
  function initScrollFx() {
    var vh = window.innerHeight;
    var pxEls = [].slice.call(document.querySelectorAll("[data-px]")).map(function (n) { return { n: n, sp: parseFloat(n.dataset.px) || 0 }; });
    var zEls = [].slice.call(document.querySelectorAll("[data-zoom]"));
    var bar = document.getElementById("progressBar");
    var dash = document.getElementById("dash");
    var hero = document.getElementById("heroContent");
    var zoom = document.getElementById("zoom"), stage = document.getElementById("zoomStage"), rings = document.getElementById("zoomRings"), zTo = document.getElementById("zoomTo");
    var mq = document.getElementById("marquee");
    var shotF = document.getElementById("shotFrame");
    var small = window.innerWidth < 640;
    var hover = { x: 0, y: 0, on: false };
    var lastY = window.scrollY, vel = 0, ticking = false;
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

    function frame() {
      ticking = false;
      var y = window.scrollY, docH = document.documentElement.scrollHeight - vh;
      vel = vel * 0.8 + (y - lastY) * 0.2; lastY = y;
      if (bar) bar.style.transform = "scaleX(" + clamp(y / docH, 0, 1) + ")";

      // parallax
      var k = small ? 0.5 : 1;
      pxEls.forEach(function (o) {
        var r = o.n.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var c = r.top + r.height / 2 - vh / 2;
        var cur = parseFloat(o.n.dataset.cur || 0);
        var off = (c - cur) * o.sp * k;
        o.n.dataset.cur = off;
        o.n.style.translate = "0 " + off.toFixed(1) + "px";
      });

      // zoom al entrar
      zEls.forEach(function (n) {
        var r = n.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = clamp((vh - r.top) / (vh * 0.75), 0, 1);
        n.style.scale = (0.88 + 0.12 * (1 - Math.pow(1 - p, 2))).toFixed(4);
      });

      // héroe: el texto sube y se desvanece, el panel se endereza y crece
      if (hero) {
        var hp = clamp(y / (vh * 0.7), 0, 1);
        hero.style.opacity = (1 - hp * 0.9).toFixed(3);
        hero.style.translate = "0 " + (y * 0.35).toFixed(1) + "px";
        hero.style.scale = (1 - hp * 0.08).toFixed(4);
      }
      if (dash) {
        var dr = dash.getBoundingClientRect();
        var dp = clamp((vh - dr.top) / (vh * 0.9), 0, 1);
        var e = 1 - Math.pow(1 - dp, 3);
        dash.style.setProperty("--rx", ((1 - e) * 22 + (hover.on ? -hover.y * 4 : 0)).toFixed(2) + "deg");
        dash.style.setProperty("--ry", (hover.on ? hover.x * 5 : 0).toFixed(2) + "deg");
        dash.style.setProperty("--ds", (0.86 + 0.14 * e).toFixed(4));
      }

      // captura real: se endereza y crece al entrar
      if (shotF) {
        var sr = shotF.getBoundingClientRect();
        var sp = clamp((vh - sr.top) / (vh * 0.85), 0, 1), se = 1 - Math.pow(1 - sp, 3);
        shotF.style.setProperty("--srx", ((1 - se) * 18).toFixed(2) + "deg");
        shotF.style.setProperty("--ss", (0.84 + 0.16 * se).toFixed(4));
      }

      // sección fija con zoom
      if (zoom) {
        var zr = zoom.getBoundingClientRect();
        var zp = clamp(-zr.top / (zr.height - vh), 0, 1);
        var a = clamp(zp / 0.6, 0, 1), ea = 1 - Math.pow(1 - a, 3);
        stage.style.setProperty("--zs", (0.55 + 0.5 * ea).toFixed(4));
        stage.style.setProperty("--zo", (0.15 + 0.85 * clamp(zp / 0.3, 0, 1)).toFixed(3));
        stage.style.setProperty("--zt", clamp((zp - 0.55) / 0.25, 0, 1).toFixed(3));
        rings.style.setProperty("--zr", (0.3 + 1.6 * zp).toFixed(3));
        if (zTo) zTo.textContent = fmtNum(1 + 3.19 * ea, 2);
        if (zp > 0.85) stage.style.opacity = (1 - (zp - 0.85) / 0.15 * 0.6).toFixed(3); else stage.style.opacity = "";
      }

    }
    // cinta: avanza sola y acelera con la velocidad del scroll
    if (mq) {
      mq.style.animation = "none";
      var mx = 0, prevY = window.scrollY, v = 0;
      (function loop() {
        var yy = window.scrollY; v = v * 0.9 + Math.abs(yy - prevY) * 0.1; prevY = yy;
        mx -= 0.6 + Math.min(v, 60) * 0.5;
        var half = mq.scrollWidth / 2;
        if (half > 0 && -mx >= half) mx += half;
        mq.style.transform = "translate3d(" + mx.toFixed(1) + "px,0,0)";
        requestAnimationFrame(loop);
      })();
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", function () { vh = window.innerHeight; small = window.innerWidth < 640; req(); });
    if (dash && !matchMedia("(hover: none)").matches) {
      dash.addEventListener("pointermove", function (ev) {
        var r = dash.getBoundingClientRect();
        hover.x = (ev.clientX - r.left) / r.width - 0.5; hover.y = (ev.clientY - r.top) / r.height - 0.5; hover.on = true; req();
      });
      dash.addEventListener("pointerleave", function () { hover.on = false; req(); });
    }
    frame();
  }

  /* ---------- nav ---------- */
  function initNav() {
    var nav = document.querySelector(".nav");
    var f = function () { nav.classList.toggle("is-scrolled", window.scrollY > 20); };
    window.addEventListener("scroll", f, { passive: true }); f();
  }

  function initPlans() {
    document.querySelectorAll("[data-price]").forEach(function (n) {
      var p = PLANES[n.dataset.price]; if (p && p.precio) n.textContent = p.precio;
    });
    var msg = document.getElementById("planMsg");
    document.querySelectorAll("[data-plan]").forEach(function (a) {
      var p = PLANES[a.dataset.plan];
      if (p && p.link) { a.href = p.link; a.rel = "noopener"; return; }
      a.addEventListener("click", function (e) {
        e.preventDefault();
        if (msg) {
          msg.textContent = "El pago online se activa muy pronto." + (CONTACTO_EMAIL ? " Mientras tanto, escríbenos a " + CONTACTO_EMAIL + " y te damos acceso." : "");
          msg.style.color = "#ff8a3d";
          msg.scrollIntoView({ block: "center", behavior: "smooth" });
        }
      });
    });
  }

  function initVideo() {
    var v = document.getElementById("vid"), b = document.getElementById("vidPlay"), f = document.getElementById("vidFrame");
    if (!v || !b) return;
    b.addEventListener("click", function () {
      v.controls = true;
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
      f.classList.add("is-playing");
    });
    v.addEventListener("ended", function () { f.classList.remove("is-playing"); v.controls = false; v.currentTime = 0; v.load(); });
  }

  function initContacto() {
    document.querySelectorAll("[data-mail]").forEach(function (a) {
      if (CONTACTO_EMAIL) { a.href = "mailto:" + CONTACTO_EMAIL; if (a.classList.contains("mail")) a.textContent = CONTACTO_EMAIL; }
      else if (a.classList.contains("mail")) a.textContent = "nuestro correo";
    });
  }
  function initUmami() {
    if (!UMAMI_ID || document.querySelector("script[data-website-id]")) return;
    var sc = document.createElement("script");
    sc.defer = true; sc.src = "https://cloud.umami.is/script.js"; sc.setAttribute("data-website-id", UMAMI_ID);
    document.head.appendChild(sc);
  }
  function initOpiniones() {
    var sec = document.getElementById("opiniones"), box = document.getElementById("quotes");
    if (!sec || !OPINIONES.length || box.children.length) return;
    OPINIONES.forEach(function (o) {
      var a = document.createElement("article"); a.className = "quote reveal is-in";
      var p = document.createElement("p"); p.textContent = "\u201C" + o.texto + "\u201D";
      var f = document.createElement("footer");
      var av = document.createElement("span"); av.className = "quote__av"; av.textContent = (o.nombre || "?").charAt(0).toUpperCase();
      var d = document.createElement("div"); var b = document.createElement("b"); b.textContent = o.nombre || ""; d.appendChild(b); d.appendChild(document.createTextNode(o.detalle || ""));
      f.appendChild(av); f.appendChild(d); a.appendChild(p); a.appendChild(f); box.appendChild(a);
    });
    sec.hidden = false;
  }

  function boot() {
    safe(initContacto, "contacto");
    safe(initUmami, "umami");
    safe(initOpiniones, "opiniones");
    safe(initVideo, "video");
    safe(initPlans, "plans");
    safe(initWords, "words");
    safe(initNav, "nav");
    safe(initReveal, "reveal");
    safe(initHero, "hero");
    safe(initSim, "sim");
    safe(initYearCells, "years");
    safe(initTV, "tv");
    safe(initYears, "years-ret");
    safe(initStair, "stair");
    safe(initScen, "scen");
    safe(initBacktest, "backtest");
    safe(initBears, "bears");
    safe(initCount, "count");
    safe(initScrollFx, "scrollfx");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
