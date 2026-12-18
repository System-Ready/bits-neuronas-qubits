/* Demos: complejidad, HPC, energía, memoria para simular qubits */
(function () {
  const C = U.col;

  /* ================= VIAJANTE: EXPLOSIÓN COMBINATORIA ================= */
  DEMOS.viajante = (el) => {
    el.innerHTML = `<div style="display:grid;grid-template-columns:760px 1fr;gap:50px;align-items:center">
      <div class="demo lienzo" style="height:620px"></div><div class="panel"></div></div>`;
    const { ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), 760, 620);
    const panel = el.querySelector(".panel");
    let n = 6, pts = [], perm = [], mejor = null, mejorL = 1e9, probadas = 0, anim = null;
    const r = U.rng(5);
    const genera = () => { pts = Array.from({ length: n }, () => ({ x: 50 + r() * (w - 100), y: 50 + r() * (h - 100) })); perm = pts.map((_, i) => i); mejor = null; mejorL = 1e9; probadas = 0; };
    const largo = (p) => p.reduce((a, i, k) => a + Math.hypot(pts[i].x - pts[p[(k + 1) % p.length]].x, pts[i].y - pts[p[(k + 1) % p.length]].y), 0);
    const sigPerm = (p) => { // siguiente permutación lexicográfica dejando fijo el 0
      let i = p.length - 2; while (i > 0 && p[i] >= p[i + 1]) i--; if (i <= 0) return false;
      let j = p.length - 1; while (p[j] <= p[i]) j--; [p[i], p[j]] = [p[j], p[i]];
      for (let a = i + 1, b = p.length - 1; a < b; a++, b--) [p[a], p[b]] = [p[b], p[a]]; return true;
    };
    const fact = (k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; };
    const dibujaRuta = (p, col, lw, alpha) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.globalAlpha = alpha; ctx.beginPath(); p.forEach((i, k) => (k ? ctx.lineTo(pts[i].x, pts[i].y) : ctx.moveTo(pts[i].x, pts[i].y))); ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1; };
    const dibuja = () => {
      ctx.clearRect(0, 0, w, h);
      if (n <= 10) dibujaRuta(perm, C.tenue, 2, 0.6);
      if (mejor) dibujaRuta(mejor, C.verde, 5, 1);
      pts.forEach((p, i) => { ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, 7); ctx.fillStyle = i ? C.ambar : C.magenta; ctx.fill(); });
      const rutas = fact(n - 1) / 2;
      const seg = rutas / 1e9, segSup = rutas / 1e18;
      const legible = (s) => s < 1 ? "menos de 1 s" : s < 60 ? s.toFixed(0) + " s" : s < 3600 ? (s / 60).toFixed(0) + " min" : s < 86400 ? (s / 3600).toFixed(0) + " h" : s < 3.15e7 ? (s / 86400).toFixed(0) + " días" : s < 3.15e10 ? U.formato(s / 3.15e7) + " años" : s < 4.35e17 ? U.formato(s / 3.15e7) + " años" : (s / 4.35e17).toExponential(1).replace(".", ",") + " × edad del universo";
      panel.querySelector(".rutas").textContent = U.formato(rutas);
      panel.querySelector(".t1").textContent = legible(seg);
      panel.querySelector(".t2").textContent = legible(segSup);
      panel.querySelector(".prob").textContent = n <= 10 ? `probadas: ${U.formato(probadas)} · mejor: ${mejor ? mejorL.toFixed(0) : "—"}` : "demasiadas para probarlas aquí";
    };
    panel.innerHTML = `<div class="etiqueta">rutas distintas posibles</div><div class="cifra rutas"></div>
      <p class="mt" style="font-size:30px">Probando <b>mil millones</b> por segundo: <span class="a t1"></span></p>
      <p style="font-size:30px">Con el mayor supercomputador (10¹⁸/s): <span class="m t2"></span></p>
      <p class="tenue prob mono" style="font-size:22px"></p><div class="ctl c1"></div>`;
    const ctl = panel.querySelector(".c1");
    U.slider(ctl, "ciudades", 4, 30, 1, n, null, (v) => { n = v; parar(); genera(); dibuja(); });
    const ba = U.boton(ctl, "▶ fuerza bruta", () => {
      if (anim) return parar();
      if (n > 10) return;
      ba.textContent = "⏸";
      anim = setInterval(() => {
        for (let k = 0; k < Math.max(1, Math.floor(fact(n - 1) / 400)); k++) {
          const L = largo(perm); probadas++; if (L < mejorL) { mejorL = L; mejor = perm.slice(); }
          if (!sigPerm(perm)) { parar(); break; }
        }
        dibuja();
      }, 16);
    });
    const parar = () => { if (anim) clearInterval(anim); anim = null; ba.textContent = "▶ fuerza bruta"; };
    genera(); dibuja();
    return { salir: parar };
  };

  /* ================= CURVAS DE CRECIMIENTO ================= */
  DEMOS.crecimiento = (el) => {
    el.innerHTML = `<div class="demo lienzo" style="height:640px"></div>`;
    const { ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), el.clientWidth || 1680, 640);
    let nmax = 60;
    const curvas = [["n", (n) => n, C.verde], ["n²", (n) => n * n, C.cian], ["n³", (n) => n ** 3, "#5aa9ff"], ["2ⁿ", (n) => 2 ** n, C.ambar], ["n!", (n) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; }, C.magenta]];
    const lineas = [[1e9, "1 segundo"], [6e10, "1 minuto"], [3.6e12, "1 hora"], [3.15e16, "1 año"], [4.35e26, "edad del universo"]];
    const dibuja = () => {
      ctx.clearRect(0, 0, w, h);
      const L = (v) => Math.log10(Math.max(1, v)), ymax = 30, X = (n) => 90 + (n / nmax) * (w - 330), Y = (v) => h - 50 - (Math.min(L(v), ymax) / ymax) * (h - 90);
      lineas.forEach(([v, t]) => { ctx.strokeStyle = C.linea; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(90, Y(v)); ctx.lineTo(w - 240, Y(v)); ctx.stroke(); ctx.setLineDash([]); U.texto(ctx, t, w - 230, Y(v), { tam: 19, color: C.tenue, mono: true }); });
      U.texto(ctx, "operaciones (escala logarítmica) · a 10⁹ operaciones por segundo", 90, 20, { tam: 18, color: C.tenue });
      U.texto(ctx, "tamaño del problema n →", w - 250, h - 20, { tam: 18, color: C.tenue, al: "right" });
      for (let k = 0; k <= nmax; k += nmax / 6) U.texto(ctx, String(Math.round(k)), X(k), h - 30, { tam: 16, color: C.tenue, al: "center", mono: true });
      curvas.forEach(([nom, f, col]) => {
        ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); let fin = null;
        for (let n = 1; n <= nmax; n += nmax / 300) { const v = f(Math.round(n)); if (L(v) > ymax) { fin = [X(n), Y(v)]; break; } n === 1 ? ctx.moveTo(X(n), Y(v)) : ctx.lineTo(X(n), Y(v)); fin = [X(n), Y(v)]; }
        ctx.stroke(); U.texto(ctx, nom, fin[0] + 10, fin[1] - 14, { tam: 28, color: col, peso: 700 });
      });
    };
    const ctl = U.barra(el);
    U.slider(ctl, "n máximo", 10, 200, 5, nmax, null, (v) => { nmax = v; dibuja(); });
    dibuja();
  };

  /* ================= MEMORIA PARA SIMULAR QUBITS ================= */
  DEMOS.memoriaqubits = (el) => {
    el.innerHTML = `<div class="cifra n" style="font-size:150px"></div><div class="cifra-pie amps"></div>
      <div class="demo lienzo" style="height:250px;margin-top:30px"></div><div class="ctl c1"></div>`;
    const { ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), el.clientWidth || 1680, 250);
    let n = 20;
    const refs = [[16e9, "portátil (16 GB)", C.verde], [2e12, "servidor grande (2 TB)", C.cian], [1e16, "mayor supercomputador (~10 PB)", C.magenta]];
    const bytes = (q) => 16 * 2 ** q;
    const legible = (b) => { const u = ["B", "kB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"]; let i = 0; while (b >= 1000 && i < u.length - 1) { b /= 1000; i++; } return (b < 10 ? b.toFixed(1) : Math.round(b)).toString().replace(".", ",") + " " + u[i] + (i === u.length - 1 && b >= 1000 ? "+" : ""); };
    const dibuja = () => {
      el.querySelector(".n").innerHTML = `${n} qubits → <span style="color:#fff">${legible(bytes(n))}</span>`;
      el.querySelector(".amps").textContent = `2${String(n).split("").map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]).join("")} = ${U.formato(2 ** n)} amplitudes complejas, 16 bytes cada una`;
      ctx.clearRect(0, 0, w, h);
      const X = (b) => 20 + (Math.log10(b) / 25) * (w - 40);
      ctx.fillStyle = "#1a2633"; ctx.fillRect(20, 120, w - 40, 26);
      const g = ctx.createLinearGradient(20, 0, w, 0); g.addColorStop(0, C.cian); g.addColorStop(1, C.magenta);
      ctx.fillStyle = g; ctx.fillRect(20, 120, Math.min(w - 40, X(bytes(n)) - 20), 26);
      refs.forEach(([b, t, col], i) => { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(b), 100); ctx.lineTo(X(b), 166); ctx.stroke(); U.texto(ctx, t, X(b), i % 2 ? 196 : 80, { tam: 20, color: col, al: "center" }); });
      const sup = refs.filter(([b]) => bytes(n) > b).pop();
      U.texto(ctx, sup ? `ya no cabe en: ${sup[1]}` : "cabe en un portátil", w - 30, 30, { tam: 24, color: sup ? C.rojo : C.verde, al: "right", peso: 600 });
    };
    U.slider(el.querySelector(".c1"), "qubits", 1, 80, 1, n, null, (v) => { n = v; dibuja(); });
    dibuja();
  };

  /* ================= ENERGÍA: CALCULADORA ================= */
  DEMOS.energia = (el) => {
    el.innerHTML = `<div class="cols3" style="margin-bottom:30px">
      <div class="tarjeta c"><div class="etiqueta">al día</div><div class="cifra d1" style="font-size:80px"></div><div class="cifra-pie">MWh</div></div>
      <div class="tarjeta a"><div class="etiqueta">equivale a</div><div class="cifra d2" style="font-size:80px"></div><div class="cifra-pie">hogares españoles (≈ 9 kWh/día)</div></div>
      <div class="tarjeta m"><div class="etiqueta">tu cerebro, a 20 W</div><div class="cifra d3" style="font-size:80px"></div><div class="cifra-pie">cerebros funcionando todo el día</div></div></div>
      <div class="ctl c1"></div><p class="tenue mpeq mt">Órdenes de magnitud orientativos: las estimaciones públicas por consulta van de ~0,3 Wh (texto breve) a varios Wh (razonamiento largo, imagen). El entrenamiento es aparte: GPT-3 (2020) se estimó en ~1.300 MWh.</p>`;
    let q = 1e9, wh = 0.5;
    const calc = () => {
      const mwh = (q * wh) / 1e6;
      el.querySelector(".d1").textContent = U.formato(mwh);
      el.querySelector(".d2").textContent = U.formato((mwh * 1000) / 9);
      el.querySelector(".d3").textContent = U.formato((mwh * 1e6) / (20 * 24));
    };
    const ctl = el.querySelector(".c1");
    U.slider(ctl, "consultas al día", 6, 10, 0.1, 9, (v) => U.formato(10 ** v), (v) => { q = 10 ** v; calc(); });
    U.slider(ctl, "Wh por consulta", 0.1, 10, 0.1, wh, (v) => v.toFixed(1).replace(".", ","), (v) => { wh = v; calc(); });
    calc();
  };
})();
