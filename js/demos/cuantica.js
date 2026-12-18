/* Demos cuánticas, convergencia y descanso */
(function () {
  const C = U.col;
  const R2 = Math.SQRT1_2;

  /* ================= ESFERA DE BLOCH ================= */
  DEMOS.bloch = (el) => {
    el.innerHTML = `<div style="display:grid;grid-template-columns:640px 1fr;gap:50px;align-items:center">
      <div class="demo lienzo" style="height:640px;width:640px"></div><div class="panel"></div></div>`;
    const { ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), 640, 640);
    const panel = el.querySelector(".panel");
    // estado: α, β complejos
    let a = [1, 0], b = [0, 0], vec = [0, 0, 1], animando = false, hist = null;
    const cx = w / 2, cy = h / 2 + 10, R = 230, el_ = 0.35, az = -0.6;
    const proy = ([x, y, z]) => { const x1 = x * Math.cos(az) - y * Math.sin(az), y1 = x * Math.sin(az) + y * Math.cos(az); return { X: cx + R * y1, Y: cy - R * (z * Math.cos(el_) - x1 * Math.sin(el_)), d: x1 * Math.cos(el_) + z * Math.sin(el_) }; };
    const blochDe = () => { const re = a[0] * b[0] + a[1] * b[1], im = a[0] * b[1] - a[1] * b[0]; return [2 * re, 2 * im, a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2]; };
    const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
    const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
    const sc = (k, p) => [k * p[0], k * p[1]];
    const PUERTAS = {
      X: { m: [[[0, 0], [1, 0]], [[1, 0], [0, 0]]], eje: [1, 0, 0], ang: Math.PI, txt: "X: el NOT cuántico (gira media vuelta alrededor del eje x)" },
      Y: { m: [[[0, 0], [0, -1]], [[0, 1], [0, 0]]], eje: [0, 1, 0], ang: Math.PI, txt: "Y: media vuelta alrededor del eje y" },
      Z: { m: [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]], eje: [0, 0, 1], ang: Math.PI, txt: "Z: cambia la fase de |1⟩ (invisible si mides directamente)" },
      H: { m: [[[R2, 0], [R2, 0]], [[R2, 0], [-R2, 0]]], eje: [R2, 0, R2], ang: Math.PI, txt: "H (Hadamard): de un polo al ecuador → superposición" },
      S: { m: [[[1, 0], [0, 0]], [[0, 0], [0, 1]]], eje: [0, 0, 1], ang: Math.PI / 2, txt: "S: un cuarto de vuelta de fase" },
      T: { m: [[[1, 0], [0, 0]], [[0, 0], [R2, R2]]], eje: [0, 0, 1], ang: Math.PI / 4, txt: "T: un octavo de vuelta de fase" },
    };
    const rota = (v, k, t) => { // Rodrigues
      const c = Math.cos(t), s = Math.sin(t), d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
      const cr = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
      return [0, 1, 2].map((i) => v[i] * c + cr[i] * s + k[i] * d * (1 - c));
    };
    const aplica = (g) => {
      if (animando) return; const P = PUERTAS[g]; hist = null;
      const na = add(mul(P.m[0][0], a), mul(P.m[0][1], b)), nb = add(mul(P.m[1][0], a), mul(P.m[1][1], b));
      const v0 = vec.slice(); let t0 = null; animando = true; nota.textContent = P.txt;
      const paso = (t) => { if (t0 === null) t0 = t; const u = Math.min(1, (t - t0) / 700); const e = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2; vec = rota(v0, P.eje, P.ang * e); dibuja(); if (u < 1) requestAnimationFrame(paso); else { a = na; b = nb; vec = blochDe(); animando = false; dibuja(); } };
      requestAnimationFrame(paso);
    };
    const fmtc = (p) => { const r = Math.abs(p[0]) < 1e-9 ? 0 : p[0], i = Math.abs(p[1]) < 1e-9 ? 0 : p[1]; if (!i) return r.toFixed(2); if (!r) return i.toFixed(2) + "i"; return `(${r.toFixed(2)}${i >= 0 ? "+" : "−"}${Math.abs(i).toFixed(2)}i)`; };
    const dibuja = () => {
      ctx.clearRect(0, 0, w, h);
      // esfera
      const g = ctx.createRadialGradient(cx - 70, cy - 90, 20, cx, cy, R); g.addColorStop(0, "rgba(169,139,255,.22)"); g.addColorStop(1, "rgba(169,139,255,.03)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(169,139,255,.6)"; ctx.lineWidth = 2; ctx.stroke();
      const circ = (f, col, dash) => { ctx.strokeStyle = col; ctx.setLineDash(dash || []); ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i <= 100; i++) { const p = proy(f((i / 100) * 2 * Math.PI)); i ? ctx.lineTo(p.X, p.Y) : ctx.moveTo(p.X, p.Y); } ctx.stroke(); ctx.setLineDash([]); };
      circ((t) => [Math.cos(t), Math.sin(t), 0], "rgba(232,238,244,.35)", [5, 6]);
      circ((t) => [Math.sin(t), 0, Math.cos(t)], "rgba(232,238,244,.18)");
      circ((t) => [0, Math.sin(t), Math.cos(t)], "rgba(232,238,244,.18)");
      [[[0, 0, 1], "|0⟩"], [[0, 0, -1], "|1⟩"], [[1, 0, 0], "|+⟩"], [[-1, 0, 0], "|−⟩"], [[0, 1, 0], "|+i⟩"], [[0, -1, 0], "|−i⟩"]].forEach(([v, t]) => {
        const p = proy(v), q = proy(v.map((x) => x * 1.16)); ctx.fillStyle = C.tenue; ctx.beginPath(); ctx.arc(p.X, p.Y, 4, 0, 7); ctx.fill();
        U.texto(ctx, t, q.X, q.Y, { tam: 26, color: v[2] ? "#fff" : C.tenue, al: "center", mono: true });
      });
      // vector de estado
      const p = proy(vec), o = proy([0, 0, 0]), s = proy([vec[0], vec[1], 0]);
      ctx.setLineDash([4, 5]); ctx.strokeStyle = "rgba(255,176,32,.5)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(o.X, o.Y); ctx.lineTo(s.X, s.Y); ctx.lineTo(p.X, p.Y); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.ambar; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(o.X, o.Y); ctx.lineTo(p.X, p.Y); ctx.stroke();
      ctx.fillStyle = C.ambar; ctx.shadowColor = C.ambar; ctx.shadowBlur = 25; ctx.beginPath(); ctx.arc(p.X, p.Y, 13, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      // panel
      const p0 = a[0] ** 2 + a[1] ** 2, p1 = 1 - p0;
      panel.querySelector(".estado").innerHTML = `|ψ⟩ = <span class="c">${fmtc(a)}</span>|0⟩ + <span class="m">${fmtc(b)}</span>|1⟩`;
      panel.querySelector(".b0").style.width = p0 * 100 + "%"; panel.querySelector(".b1").style.width = p1 * 100 + "%";
      panel.querySelector(".p0").textContent = (p0 * 100).toFixed(0) + " %"; panel.querySelector(".p1").textContent = (p1 * 100).toFixed(0) + " %";
      panel.querySelector(".hist").textContent = hist ? `100 mediciones: ${hist[0]} veces «0», ${hist[1]} veces «1»` : "";
    };
    panel.innerHTML = `<div class="estado mono" style="font-size:38px;margin-bottom:30px"></div>
      <div style="font-size:26px" class="tenue">probabilidad al medir</div>
      <div class="fila" style="margin:10px 0"><span class="mono" style="width:60px;font-size:30px">0</span><div style="flex:1;background:#1a2633;height:34px;border-radius:6px"><div class="b0" style="height:100%;background:var(--cian);border-radius:6px;transition:width .3s"></div></div><span class="p0 mono" style="width:90px;font-size:26px"></span></div>
      <div class="fila"><span class="mono" style="width:60px;font-size:30px">1</span><div style="flex:1;background:#1a2633;height:34px;border-radius:6px"><div class="b1" style="height:100%;background:var(--magenta);border-radius:6px;transition:width .3s"></div></div><span class="p1 mono" style="width:90px;font-size:26px"></span></div>
      <div class="ctl g1"></div><div class="ctl g2"></div><p class="nota tenue" style="font-size:26px;margin-top:24px;min-height:70px"></p><p class="hist a mono" style="font-size:24px"></p>`;
    const nota = panel.querySelector(".nota");
    ["H", "X", "Z", "S", "T", "Y"].forEach((g) => U.boton(panel.querySelector(".g1"), g, () => aplica(g), g === "H" ? "lleno" : ""));
    const g2 = panel.querySelector(".g2");
    U.boton(g2, "medir (una vez)", () => {
      if (animando) return; const p0 = a[0] ** 2 + a[1] ** 2; const r = Math.random() < p0;
      a = r ? [1, 0] : [0, 0]; b = r ? [0, 0] : [1, 0]; vec = blochDe(); hist = null;
      nota.innerHTML = `Resultado: <b>${r ? 0 : 1}</b>. El estado <span class="m">colapsa</span>: la superposición se ha perdido.`; dibuja();
    });
    U.boton(g2, "preparar y medir ×100", () => { const p0 = a[0] ** 2 + a[1] ** 2; let n0 = 0; for (let i = 0; i < 100; i++) if (Math.random() < p0) n0++; hist = [n0, 100 - n0]; nota.textContent = "Cada medición da 0 o 1; la superposición solo se ve en la estadística."; dibuja(); });
    U.boton(g2, "reiniciar |0⟩", () => { a = [1, 0]; b = [0, 0]; vec = [0, 0, 1]; hist = null; nota.textContent = ""; dibuja(); }, "peq");
    dibuja();
  };

  /* ================= CIRCUITO DE DOS QUBITS ================= */
  DEMOS.circuito = (el) => {
    el.innerHTML = `<div class="demo lienzo" style="height:300px"></div><div class="ctl c1"></div>
      <div class="demo lienzo2" style="height:330px;margin-top:20px"></div>`;
    const L1 = U.lienzo(el.querySelector(".lienzo"), el.clientWidth || 1680, 300);
    const L2 = U.lienzo(el.querySelector(".lienzo2"), el.clientWidth || 1680, 330);
    let circ = [], cuentas = null;
    const sim = () => {
      let s = [1, 0, 0, 0]; // índice = 2*q0 + q1 (reales: H, X, Z, CNOT)
      circ.forEach(([g, q]) => {
        const n = s.slice();
        if (g === "CNOT") { [0, 1, 2, 3].forEach((i) => { const q0 = i >> 1, q1 = i & 1; if (q0) n[(q0 << 1) | (1 - q1)] = s[i]; else n[i] = s[i]; }); }
        else {
          [0, 1, 2, 3].forEach((i) => {
            const bit = q === 0 ? i >> 1 : i & 1; if (bit) return;
            const j = q === 0 ? i | 2 : i | 1, x = s[i], y = s[j];
            if (g === "H") { n[i] = R2 * (x + y); n[j] = R2 * (x - y); }
            if (g === "X") { n[i] = y; n[j] = x; }
            if (g === "Z") { n[i] = x; n[j] = -y; }
          });
        }
        s = n;
      });
      return s;
    };
    const dibuja = () => {
      let { ctx, w, h } = L1; ctx.clearRect(0, 0, w, h);
      [0, 1].forEach((q) => { const y = 90 + q * 120; ctx.strokeStyle = C.tenue; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(140, y); ctx.lineTo(w - 60, y); ctx.stroke(); U.texto(ctx, `q${q}  |0⟩`, 30, y, { tam: 28, mono: true }); });
      circ.forEach(([g, q], k) => {
        const x = 200 + k * 110;
        if (g === "CNOT") { ctx.strokeStyle = C.magenta; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 90); ctx.lineTo(x, 210); ctx.stroke(); ctx.fillStyle = C.magenta; ctx.beginPath(); ctx.arc(x, 90, 11, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, 210, 24, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 24, 210); ctx.lineTo(x + 24, 210); ctx.stroke(); }
        else { const y = 90 + q * 120; ctx.fillStyle = "#0c131b"; ctx.strokeStyle = { H: C.ambar, X: C.cian, Z: C.violeta }[g]; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x - 32, y - 32, 64, 64, 10); ctx.fill(); ctx.stroke(); U.texto(ctx, g, x, y + 2, { tam: 32, mono: true, al: "center", peso: 700, color: ctx.strokeStyle }); }
      });
      if (!circ.length) U.texto(ctx, "añade puertas con los botones", w / 2, 150, { tam: 24, color: C.tenue, al: "center" });
      // amplitudes y probabilidades
      ({ ctx, w, h } = L2); ctx.clearRect(0, 0, w, h); const s = sim();
      const et = ["|00⟩", "|01⟩", "|10⟩", "|11⟩"], cw = (w - 100) / 4;
      U.texto(ctx, "amplitud (puede ser negativa)", 50, 22, { tam: 18, color: C.tenue, mono: true });
      U.texto(ctx, cuentas ? "frecuencia en 1.000 mediciones" : "probabilidad = amplitud²", w - 50, 22, { tam: 18, color: cuentas ? C.ambar : C.tenue, mono: true, al: "right" });
      s.forEach((v, i) => {
        const x = 50 + i * cw, y0 = 150; const p = v * v;
        ctx.strokeStyle = C.linea; ctx.beginPath(); ctx.moveTo(x + 10, y0); ctx.lineTo(x + cw / 2 - 10, y0); ctx.stroke();
        ctx.fillStyle = v >= 0 ? C.cian : C.magenta; ctx.fillRect(x + 30, v >= 0 ? y0 - v * 100 : y0, cw / 2 - 60, Math.abs(v) * 100);
        U.texto(ctx, (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2), x + cw / 4, v >= 0 ? y0 + 22 : y0 - 22, { tam: 20, mono: true, al: "center", color: C.tenue });
        const pv = cuentas ? cuentas[i] / 1000 : p;
        ctx.fillStyle = cuentas ? C.ambar : C.verde; ctx.fillRect(x + cw / 2 + 10, 260 - pv * 200, cw / 2 - 50, pv * 200);
        U.texto(ctx, (pv * 100).toFixed(0) + "%", x + cw / 2 + cw / 4 - 20, 250 - pv * 200, { tam: 20, mono: true, al: "center", base: "bottom" });
        U.texto(ctx, et[i], x + cw / 2, 300, { tam: 30, mono: true, al: "center", peso: 700 });
      });
    };
    const ctl = el.querySelector(".c1");
    [["H", 0], ["H", 1], ["X", 0], ["X", 1], ["Z", 0], ["Z", 1]].forEach(([g, q]) => U.boton(ctl, `${g} q${q}`, () => { if (circ.length < 13) { circ.push([g, q]); cuentas = null; dibuja(); } }, "peq"));
    U.boton(ctl, "CNOT q0→q1", () => { if (circ.length < 13) { circ.push(["CNOT"]); cuentas = null; dibuja(); } }, "peq");
    U.boton(ctl, "medir ×1000", () => { const s = sim(); cuentas = [0, 0, 0, 0]; for (let k = 0; k < 1000; k++) { let u = Math.random(), i = 0; while (i < 3 && u > s[i] ** 2) { u -= s[i] ** 2; i++; } cuentas[i]++; } dibuja(); }, "lleno");
    U.boton(ctl, "↶", () => { circ.pop(); cuentas = null; dibuja(); }, "peq");
    U.boton(ctl, "vaciar", () => { circ = []; cuentas = null; dibuja(); }, "peq");
    const pre = el.dataset.preset;
    if (pre === "bell") circ = [["H", 0], ["CNOT"]];
    if (pre === "hh") circ = [["H", 0], ["H", 0]];
    dibuja();
  };

  /* ================= INTERFERENCIA: MONEDA VS QUBIT ================= */
  DEMOS.interferencia = (el) => {
    el.innerHTML = `<div class="demo lienzo" style="height:620px"></div><div class="ctl c1"></div>`;
    const { ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), el.clientWidth || 1680, 620);
    let modo = "moneda", paso = 0;
    const nodo = (x, y, t, col, sub) => { ctx.fillStyle = "#0c131b"; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 44, 0, 7); ctx.fill(); ctx.stroke(); U.texto(ctx, t, x, y, { tam: 34, mono: true, al: "center", peso: 700, color: col }); if (sub) U.texto(ctx, sub, x, y + 72, { tam: 26, mono: true, al: "center", color: col, peso: 600 }); };
    const arista = (x1, y1, x2, y2, t, col) => { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x1 + 44, y1); ctx.lineTo(x2 - 44, y2); ctx.stroke(); U.texto(ctx, t, (x1 + x2) / 2, (y1 + y2) / 2 - 22, { tam: 24, mono: true, al: "center", color: col }); };
    const dibuja = () => {
      ctx.clearRect(0, 0, w, h);
      const q = modo === "qubit", e = q ? "+½" : "½", eN = "−½";
      const x0 = 160, x1 = 700, x2 = 1300, ym = 310;
      U.texto(ctx, q ? "QUBIT con dos puertas H: amplitudes (con signo)" : "MONEDA lanzada dos veces: probabilidades (siempre positivas)", 40, 30, { tam: 24, mono: true, color: q ? C.violeta : C.ambar });
      nodo(x0, ym, "0", C.texto);
      if (paso >= 1) {
        arista(x0, ym, x1, 170, q ? "+0,71" : "½", C.cian); arista(x0, ym, x1, 450, q ? "+0,71" : "½", C.cian);
        nodo(x1, 170, "0", C.cian); nodo(x1, 450, "1", C.cian);
      }
      if (paso >= 2) {
        const col = (pos) => (q && !pos ? C.magenta : C.verde);
        // desde 0
        arista(x1, 170, x2, 110, q ? "+½" : "¼", C.verde); arista(x1, 170, x2, 250, q ? "+½" : "¼", C.verde);
        arista(x1, 450, x2, 370, q ? "+½" : "¼", C.verde); arista(x1, 450, x2, 510, q ? "−½" : "¼", col(false));
        nodo(x2, 110, "0", C.verde); nodo(x2, 250, "1", C.verde); nodo(x2, 370, "0", C.verde); nodo(x2, 510, "1", col(false));
      }
      if (paso >= 3) {
        const xr = 1560;
        ctx.strokeStyle = "#fff"; ctx.setLineDash([5, 6]); ctx.lineWidth = 2;
        [[110, 370, "0"], [250, 510, "1"]].forEach(([ya, yb, t], k) => { ctx.beginPath(); ctx.moveTo(x2 + 50, ya); ctx.lineTo(xr - 60, k ? 380 : 240); ctx.moveTo(x2 + 50, yb); ctx.lineTo(xr - 60, k ? 380 : 240); ctx.stroke(); });
        ctx.setLineDash([]);
        if (q) { nodo(xr, 240, "0", C.verde, "½+½ → 100 %"); nodo(xr, 380, "1", C.magenta, "½−½ → 0 %"); }
        else { nodo(xr, 240, "0", C.ambar, "¼+¼ = 50 %"); nodo(xr, 380, "1", C.ambar, "¼+¼ = 50 %"); }
      }
    };
    const ctl = el.querySelector(".c1");
    const bm = U.boton(ctl, "moneda", () => { modo = "moneda"; paso = 0; bm.classList.add("lleno"); bq.classList.remove("lleno"); dibuja(); }, "lleno");
    const bq = U.boton(ctl, "qubit", () => { modo = "qubit"; paso = 0; bq.classList.add("lleno"); bm.classList.remove("lleno"); dibuja(); });
    U.boton(ctl, "siguiente paso ▶", () => { paso = Math.min(3, paso + 1); dibuja(); });
    dibuja();
  };

  /* ================= GROVER ================= */
  DEMOS.grover = (el) => {
    el.innerHTML = `<div class="demo lienzo" style="height:560px"></div><div class="ctl c1"></div>`;
    const { c, ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), el.clientWidth || 1680, 560);
    const N = 16; let marca = 11, amp, it = 0, fase = 0;
    const reset = () => { amp = Array(N).fill(1 / Math.sqrt(N)); it = 0; fase = 0; info(); dibuja(); };
    const dibuja = () => {
      ctx.clearRect(0, 0, w, h); const y0 = 340, bw = (w - 120) / N, k = 220;
      const media = amp.reduce((a, b) => a + b, 0) / N;
      ctx.strokeStyle = C.linea; ctx.beginPath(); ctx.moveTo(50, y0); ctx.lineTo(w - 50, y0); ctx.stroke();
      amp.forEach((v, i) => {
        ctx.fillStyle = i === marca ? (v >= 0 ? C.verde : C.magenta) : C.cian; ctx.globalAlpha = i === marca ? 1 : 0.8;
        ctx.fillRect(60 + i * bw + 8, v >= 0 ? y0 - v * k : y0, bw - 16, Math.abs(v) * k); ctx.globalAlpha = 1;
        U.texto(ctx, i.toString(2).padStart(4, "0"), 60 + i * bw + bw / 2, h - 30, { tam: 17, mono: true, al: "center", color: i === marca ? C.verde : C.tenue });
      });
      ctx.strokeStyle = C.ambar; ctx.setLineDash([8, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(50, y0 - media * k); ctx.lineTo(w - 50, y0 - media * k); ctx.stroke(); ctx.setLineDash([]);
      U.texto(ctx, "media", w - 50, y0 - media * k - 16, { tam: 18, color: C.ambar, al: "right", mono: true });
      U.texto(ctx, `probabilidad de encontrar ${marca.toString(2).padStart(4, "0")} al medir: ${(amp[marca] ** 2 * 100).toFixed(0)} %`, 50, 30, { tam: 28, peso: 600, color: C.verde });
      U.texto(ctx, `iteraciones: ${it} (óptimo ≈ π/4·√16 ≈ 3) · una búsqueda clásica necesita de media 8 intentos`, 50, 66, { tam: 20, color: C.tenue });
    };
    const info = () => {};
    const ctl = el.querySelector(".c1");
    U.boton(ctl, "1 · oráculo: marca el buscado (cambia su signo)", () => { if (fase === 0) { amp[marca] *= -1; fase = 1; dibuja(); } });
    U.boton(ctl, "2 · difusión: refleja respecto a la media", () => { if (fase === 1) { const m = amp.reduce((a, b) => a + b, 0) / N; amp = amp.map((v) => 2 * m - v); fase = 0; it++; dibuja(); } }, "lleno");
    U.boton(ctl, "reiniciar", reset, "peq");
    c.addEventListener("click", (e) => { const m = U.raton(c, e); const i = Math.floor((m.x - 60) / ((w - 120) / N)); if (i >= 0 && i < N) { marca = i; reset(); } });
    reset();
  };

  /* ================= MÁQUINA DE BORN: APRENDER UNA DISTRIBUCIÓN ================= */
  DEMOS.born = (el) => {
    el.innerHTML = `<div class="demo lienzo" style="height:520px"></div><div class="ctl c1"></div>`;
    const { ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), el.clientWidth || 1680, 520);
    const OBJ = {
      "dos picos": [0.3, 0.12, 0.04, 0.04, 0.04, 0.04, 0.12, 0.3].map((x) => x / 1.0),
      "correlación par": [0.25, 0, 0, 0.25, 0, 0.25, 0.25, 0].map((x) => x),
      "en escalera": [0.02, 0.04, 0.07, 0.1, 0.13, 0.17, 0.21, 0.26],
    };
    let nomObj = "dos picos", th = Array(9).fill(0).map((_, i) => 0.3 + 0.2 * i), anim = null, pasos = 0;
    const norm = (p) => { const s = p.reduce((a, b) => a + b, 0); return p.map((x) => x / s); };
    const ry = (s, k, t) => { const c = Math.cos(t / 2), sn = Math.sin(t / 2), bit = 1 << (2 - k); for (let i = 0; i < 8; i++) if (!(i & bit)) { const j = i | bit, a = s[i], b = s[j]; s[i] = c * a - sn * b; s[j] = sn * a + c * b; } };
    const cx = (s, c0, t0) => { const bc = 1 << (2 - c0), bt = 1 << (2 - t0); for (let i = 0; i < 8; i++) if (i & bc && !(i & bt)) { const j = i | bt; [s[i], s[j]] = [s[j], s[i]]; } };
    const modelo = (t) => { const s = [1, 0, 0, 0, 0, 0, 0, 0]; ry(s, 0, t[0]); ry(s, 1, t[1]); ry(s, 2, t[2]); cx(s, 0, 1); cx(s, 1, 2); ry(s, 0, t[3]); ry(s, 1, t[4]); ry(s, 2, t[5]); cx(s, 0, 1); cx(s, 1, 2); ry(s, 0, t[6]); ry(s, 1, t[7]); ry(s, 2, t[8]); return s.map((a) => a * a); };
    const perdida = (t) => { const q = norm(OBJ[nomObj]), p = modelo(t); return q.reduce((acc, qi, i) => acc + (qi - p[i]) ** 2, 0); };
    const entrena = () => { const eps = 1e-3, lr = 1.2; const L0 = perdida(th); const g = th.map((_, i) => { const t2 = th.slice(); t2[i] += eps; return (perdida(t2) - L0) / eps; }); th = th.map((v, i) => v - lr * g[i]); pasos++; };
    const dibuja = () => {
      ctx.clearRect(0, 0, w, h); const q = norm(OBJ[nomObj]), p = modelo(th), bw = (w - 120) / 8, k = 900;
      p.forEach((pi, i) => {
        const x = 60 + i * bw;
        ctx.fillStyle = "rgba(169,139,255,.85)"; ctx.fillRect(x + 20, 430 - Math.min(380, pi * k), bw / 2 - 24, Math.min(380, pi * k));
        ctx.strokeStyle = C.ambar; ctx.lineWidth = 3; ctx.strokeRect(x + bw / 2 + 4, 430 - q[i] * k, bw / 2 - 24, q[i] * k);
        U.texto(ctx, i.toString(2).padStart(3, "0"), x + bw / 2, 470, { tam: 26, mono: true, al: "center" });
      });
      U.texto(ctx, "■ distribución del circuito (3 qubits, 9 ángulos)", 60, 24, { tam: 22, color: C.violeta });
      U.texto(ctx, "□ distribución objetivo (los datos)", 700, 24, { tam: 22, color: C.ambar });
      U.texto(ctx, `paso ${pasos} · error ${perdida(th).toFixed(4)}`, w - 60, 24, { tam: 22, mono: true, al: "right", color: C.tenue });
    };
    const ctl = el.querySelector(".c1");
    Object.keys(OBJ).forEach((k) => { const b = U.boton(ctl, k, () => { nomObj = k; pasos = 0; ctl.querySelectorAll(".obj").forEach((x) => x.classList.remove("lleno")); b.classList.add("lleno"); dibuja(); }, "peq obj" + (k === nomObj ? " lleno" : "")); });
    const be = U.boton(ctl, "▶ entrenar", () => { if (anim) return parar(); be.textContent = "⏸"; anim = setInterval(() => { for (let i = 0; i < 4; i++) entrena(); dibuja(); if (perdida(th) < 1e-5 || pasos > 3000) parar(); }, 30); }, "lleno");
    U.boton(ctl, "ángulos al azar", () => { th = th.map(() => Math.random() * 6.28); pasos = 0; dibuja(); }, "peq");
    const parar = () => { if (anim) clearInterval(anim); anim = null; be.textContent = "▶ entrenar"; };
    dibuja();
    return { salir: parar };
  };

  /* ================= ENSEMBLES Y DIVERSIDAD ================= */
  DEMOS.ensemble = (el) => {
    el.innerHTML = `<div class="demo lienzo" style="height:540px"></div><div class="ctl c1"></div>`;
    const { ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), el.clientWidth || 1680, 540);
    let p = 0.65, rho = 0.0;
    const simula = (n, pp, rr) => { let ok = 0; const T = 3000; for (let t = 0; t < T; t++) { const comun = Math.random() < pp; let v = 0; for (let i = 0; i < n; i++) { const c = Math.random() < rr ? comun : Math.random() < pp; v += c; } if (v > n / 2) ok++; } return ok / T; };
    const dibuja = () => {
      ctx.clearRect(0, 0, w, h); const ns = [1, 3, 5, 7, 9, 11, 15, 21, 31, 51]; const X = (i) => 100 + (i / (ns.length - 1)) * (w - 260), Y = (a) => h - 60 - ((a - 0.5) / 0.5) * (h - 120);
      [0.5, 0.6, 0.7, 0.8, 0.9, 1].forEach((a) => { ctx.strokeStyle = C.linea; ctx.beginPath(); ctx.moveTo(100, Y(a)); ctx.lineTo(w - 160, Y(a)); ctx.stroke(); U.texto(ctx, Math.round(a * 100) + "%", 90, Y(a), { tam: 18, mono: true, al: "right", color: C.tenue }); });
      ns.forEach((n, i) => U.texto(ctx, String(n), X(i), h - 30, { tam: 18, mono: true, al: "center", color: C.tenue }));
      U.texto(ctx, "nº de modelos que votan →", w - 160, h - 6, { tam: 18, color: C.tenue, al: "right", base: "bottom" });
      [[0, "modelos independientes (diversos)", C.verde], [rho, `correlación ${rho.toFixed(2)}`, C.magenta], [1, "modelos idénticos", C.rojo]].forEach(([r, t, col], j) => {
        if (j === 1 && (rho === 0 || rho === 1)) return;
        const pts = ns.map((n) => simula(n, p, r)); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); pts.forEach((a, i) => (i ? ctx.lineTo(X(i), Y(a)) : ctx.moveTo(X(i), Y(a)))); ctx.stroke();
        U.texto(ctx, t, X(ns.length - 1) + 10, Y(pts[pts.length - 1]) + (j === 2 ? 16 : -6), { tam: 18, color: col });
      });
      U.texto(ctx, "acierto del voto mayoritario", 100, 24, { tam: 22, color: C.tenue });
    };
    const ctl = el.querySelector(".c1");
    U.slider(ctl, "acierto de cada modelo", 0.5, 0.9, 0.01, p, (v) => Math.round(v * 100) + " %", (v) => { p = v; dibuja(); });
    U.slider(ctl, "correlación entre modelos", 0, 1, 0.05, rho, (v) => v.toFixed(2).replace(".", ","), (v) => { rho = v; dibuja(); });
    dibuja();
  };

  /* ================= TRES CÍRCULOS: BITS, NEURONAS, QUBITS ================= */
  DEMOS.venn = (el) => {
    el.innerHTML = `<div style="display:grid;grid-template-columns:900px 1fr;gap:40px;align-items:center"><div class="lienzo" style="height:780px"></div>
      <div class="tarjeta noclic"><div class="etiqueta zona">haz clic en una región</div><h3 class="tz"></h3><p class="dz" style="font-size:28px"></p></div></div>`;
    const { c, ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), 900, 780);
    const r = 245, cs = [{ x: 330, y: 280, col: C.cian, n: "BITS" }, { x: 570, y: 280, col: C.magenta, n: "NEURONAS" }, { x: 450, y: 490, col: C.violeta, n: "QUBITS" }];
    const ZONAS = {
      "100": ["Bits", "Lógica exacta, control, bases de datos, simulación numérica clásica, criptografía. Hace exactamente lo que se le dice, muy rápido y sin equivocarse."],
      "010": ["Neuronas", "Aprender patrones a partir de ejemplos: percepción, lenguaje, predicción. Aproximan, generalizan… y se equivocan con confianza."],
      "001": ["Qubits", "Simular la naturaleza cuántica (moléculas, materiales), muestrear distribuciones difíciles, ciertos problemas con estructura (factorizar, buscar)."],
      "110": ["Bits ∩ Neuronas", "La IA actual: redes neuronales que corren sobre GPU en supercomputadores. HPC + IA: simulación clásica acelerada con modelos aprendidos."],
      "101": ["Bits ∩ Qubits", "Algoritmos híbridos variacionales, corrección de errores con decodificadores clásicos en tiempo real, quantum-centric supercomputing."],
      "011": ["Neuronas ∩ Qubits", "Quantum machine learning: modelos cuánticos que aprenden distribuciones; redes neuronales que calibran, controlan y corrigen qubits."],
      "111": ["El centro", "Descubrir algoritmos y materiales: LLMs que proponen circuitos, supercomputadores que los verifican, qubits que los ejecutan. Cada carga, donde es más eficiente."],
    };
    let sel = null, t0 = performance.now();
    const zona = (x, y) => cs.map((k) => (Math.hypot(x - k.x, y - k.y) < r ? "1" : "0")).join("");
    const dibuja = (t) => {
      ctx.clearRect(0, 0, w, h); const u = Math.min(1, (t - t0) / 1600);
      if (sel && sel !== "000") { // resaltar región
        ctx.save(); for (let yy = 0; yy < h; yy += 6) for (let xx = 0; xx < w; xx += 6) if (zona(xx, yy) === sel) { ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(xx, yy, 6, 6); } ctx.restore();
      }
      cs.forEach((k, i) => {
        const v = Math.max(0, Math.min(1, u * 3 - i));
        ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = k.col; ctx.globalAlpha = 0.14 * v; ctx.beginPath(); ctx.arc(k.x, k.y, r, 0, 7); ctx.fill();
        ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = v; ctx.strokeStyle = k.col; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(k.x, k.y, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * v); ctx.stroke(); ctx.globalAlpha = 1;
        const lx = k.x + (k.x - 450) * 0.55, ly = k.y + (k.y - 350) * 0.6;
        U.texto(ctx, k.n, lx, ly, { tam: 36, peso: 700, color: k.col, al: "center" });
      });
      if (u >= 1) U.texto(ctx, "✦", 450, 350, { tam: 40, color: "#fff", al: "center" });
    };
    c.addEventListener("click", (e) => {
      const m = U.raton(c, e); const z = zona(m.x, m.y); if (z === "000") return; sel = z;
      el.querySelector(".zona").textContent = "región"; el.querySelector(".tz").textContent = ZONAS[z][0]; el.querySelector(".dz").textContent = ZONAS[z][1];
    });
    const b = U.bucle(dibuja);
    return { entrar() { t0 = performance.now(); b.entrar(); }, salir: b.salir };
  };

  /* ================= QUANTUM-CENTRIC SUPERCOMPUTING: ENRUTADO ================= */
  DEMOS.qcsc = (el) => {
    el.innerHTML = `<div class="demo lienzo" style="height:620px"></div><div class="ctl c1"></div>`;
    const { ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), el.clientWidth || 1680, 620);
    const TIPOS = [
      { n: "lógica y control", col: C.cian, coste: { CPU: [1, 1], GPU: [3, 4], QPU: null } },
      { n: "álgebra / redes neuronales", col: C.magenta, coste: { CPU: [12, 12], GPU: [1, 2], QPU: null } },
      { n: "simulación cuántica / muestreo", col: C.violeta, coste: { CPU: [400, 400], GPU: [120, 200], QPU: [3, 4] } },
    ];
    const CARR = ["CPU", "GPU", "QPU"], Yc = { CPU: 200, GPU: 330, QPU: 460 };
    let modo = "enrutado", tareas = [], acum = { tiempo: { CPU: 0, GPU: 0, QPU: 0 }, energia: 0, n: 0 }, ult = 0;
    const destino = (t) => {
      if (modo === "cpu") return "CPU";
      if (modo === "clasico") return t === 2 ? "GPU" : t === 1 ? "GPU" : "CPU";
      return t === 0 ? "CPU" : t === 1 ? "GPU" : "QPU";
    };
    const reinicia = () => { tareas = []; acum = { tiempo: { CPU: 0, GPU: 0, QPU: 0 }, energia: 0, n: 0 }; };
    const dibuja = (t) => {
      if (t - ult > 260) { ult = t; const tp = Math.random() < 0.45 ? 0 : Math.random() < 0.6 ? 1 : 2; const d = destino(tp); tareas.push({ tp, d, x: 80, y: 330, t0: t }); const [ti, en] = TIPOS[tp].coste[d]; acum.tiempo[d] += ti; acum.energia += en; acum.n++; if (d === "QPU") { acum.tiempo.CPU += 0.5; acum.energia += 0.5; } }
      ctx.clearRect(0, 0, w, h);
      U.texto(ctx, "PROBLEMA", 80, 270, { tam: 20, mono: true, color: C.tenue, al: "center" });
      ctx.strokeStyle = C.ambar; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(80, 330, 40, 0, 7); ctx.stroke(); U.texto(ctx, "⚙", 80, 332, { tam: 36, al: "center", color: C.ambar });
      CARR.forEach((k) => {
        ctx.strokeStyle = C.linea; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(520, Yc[k] - 45, 300, 90, 14); ctx.stroke();
        U.texto(ctx, k, 670, Yc[k], { tam: 40, mono: true, al: "center", peso: 700, color: k === "QPU" ? C.violeta : k === "GPU" ? C.magenta : C.cian });
      });
      tareas = tareas.filter((q) => t - q.t0 < 1400);
      tareas.forEach((q) => { const u = Math.min(1, (t - q.t0) / 1000); const x = 120 + u * 400, y = 330 + (Yc[q.d] - 330) * Math.min(1, u * 1.4); ctx.globalAlpha = u < 1 ? 1 : Math.max(0, 1 - (t - q.t0 - 1000) / 400); ctx.fillStyle = TIPOS[q.tp].col; ctx.fillRect(x - 12, y - 12, 24, 24); ctx.globalAlpha = 1; });
      // marcadores
      const mk = Math.max(acum.tiempo.CPU, acum.tiempo.GPU, acum.tiempo.QPU);
      U.texto(ctx, `${acum.n} tareas`, 900, 110, { tam: 22, mono: true, color: C.tenue });
      U.texto(ctx, "tiempo total (cola más larga)", 900, 170, { tam: 22, color: C.tenue }); U.texto(ctx, U.formato(mk), 900, 225, { tam: 60, peso: 700, color: C.ambar });
      U.texto(ctx, "energía total", 900, 300, { tam: 22, color: C.tenue }); U.texto(ctx, U.formato(acum.energia), 900, 355, { tam: 60, peso: 700, color: C.verde });
      U.texto(ctx, "por tarea", 1280, 170, { tam: 22, color: C.tenue }); U.texto(ctx, acum.n ? (mk / acum.n).toFixed(1).replace(".", ",") : "—", 1280, 225, { tam: 60, peso: 700, color: C.ambar });
      U.texto(ctx, "por tarea", 1280, 300, { tam: 22, color: C.tenue }); U.texto(ctx, acum.n ? (acum.energia / acum.n).toFixed(1).replace(".", ",") : "—", 1280, 355, { tam: 60, peso: 700, color: C.verde });
      TIPOS.forEach((tp, i) => { ctx.fillStyle = tp.col; ctx.fillRect(900, 450 + i * 46, 22, 22); U.texto(ctx, tp.n, 936, 461 + i * 46, { tam: 22 }); });
      U.texto(ctx, "costes ilustrativos (unidades relativas)", 900, 600, { tam: 16, color: C.tenue, mono: true });
    };
    const ctl = el.querySelector(".c1");
    const bs = [["todo en CPU", "cpu"], ["CPU + GPU (clásico)", "clasico"], ["CPU + GPU + QPU (enrutado)", "enrutado"]].map(([t, m]) => { const b = U.boton(ctl, t, () => { modo = m; reinicia(); bs.forEach((x) => x.classList.remove("lleno")); b.classList.add("lleno"); }, m === modo ? "lleno" : ""); return b; });
    const b = U.bucle(dibuja);
    return b;
  };

  /* ================= CUENTA ATRÁS DEL DESCANSO ================= */
  DEMOS.descanso = (el) => {
    const min = +(el.dataset.min || 20);
    el.innerHTML = `<div class="cuenta">${min}:00</div><div class="cifra-pie vuelta" style="font-size:34px"></div><div class="ctl" style="justify-content:center"><button class="btn lleno">▶ empezar descanso</button></div>`;
    const cu = el.querySelector(".cuenta"), vu = el.querySelector(".vuelta"); let fin = null, iv = null;
    el.querySelector("button").onclick = () => {
      fin = Date.now() + min * 60000; const d = new Date(fin); vu.textContent = `volvemos a las ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      clearInterval(iv); iv = setInterval(() => { const s = Math.max(0, Math.round((fin - Date.now()) / 1000)); cu.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; if (!s) { clearInterval(iv); window.pitido && pitido(); } }, 500);
    };
  };
})();
