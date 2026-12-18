/* Demos: participantes, línea temporal, ladrillos del ML y transformers */
(function () {
  const C = U.col;

  /* ================= PARTICIPANTES + RADAR ================= */
  DEMOS.participantes = (el) => {
    el.innerHTML = `<div style="display:grid;grid-template-columns:1.55fr 1fr;gap:40px;height:100%">
      <div style="overflow:auto;max-height:740px" class="noclic">
        <table class="particip"><thead><tr><th>Nombre</th><th>Formación</th><th>Intereses</th><th>IA</th><th>ML</th><th>Cuántica</th><th></th></tr></thead><tbody></tbody></table>
        <div class="ctl"><button class="btn peq mas">+ participante</button><span class="tenue" style="font-size:18px">niveles 0–5 · se guarda en este navegador</span></div>
      </div>
      <div class="lienzo" style="height:740px"></div></div>`;
    const tb = el.querySelector("tbody");
    const { ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), 560, 740);
    const pinta = () => {
      const l = Participantes.leer().filter((p) => p.nombre);
      ctx.clearRect(0, 0, w, h);
      const ejes = [["IA", "ia", C.cian], ["ML clásico", "ml", C.ambar], ["Cuántica", "q", C.violeta]];
      U.texto(ctx, "EL GRUPO", w / 2, 30, { mono: true, tam: 18, color: C.tenue, al: "center" });
      U.texto(ctx, `${l.length} participantes`, w / 2, 62, { tam: 26, al: "center", peso: 600 });
      ejes.forEach(([nom, k, col], i) => {
        const y0 = 120 + i * 205;
        const vals = l.map((p) => +p[k]).filter((v) => !isNaN(v));
        const media = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
        U.texto(ctx, nom, 20, y0, { tam: 26, color: col, peso: 600 });
        U.texto(ctx, "media " + media.toFixed(1).replace(".", ","), w - 20, y0, { tam: 22, color: C.tenue, al: "right", mono: true });
        // histograma 0..5
        const cnt = [0, 0, 0, 0, 0, 0]; vals.forEach((v) => cnt[Math.max(0, Math.min(5, Math.round(v)))]++);
        const max = Math.max(1, ...cnt), bw = (w - 60) / 6;
        cnt.forEach((n, j) => {
          const bh = (n / max) * 110;
          ctx.fillStyle = col; ctx.globalAlpha = 0.85;
          ctx.fillRect(30 + j * bw + 8, y0 + 150 - bh, bw - 16, bh);
          ctx.globalAlpha = 1;
          U.texto(ctx, String(j), 30 + j * bw + bw / 2, y0 + 168, { tam: 18, color: C.tenue, al: "center", mono: true });
          if (n) U.texto(ctx, String(n), 30 + j * bw + bw / 2, y0 + 150 - bh - 14, { tam: 18, al: "center", mono: true });
        });
      });
    };
    const render = () => {
      const l = Participantes.leer();
      tb.innerHTML = "";
      const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
      l.forEach((p, i) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td><input data-k="nombre" value="${esc(p.nombre)}"></td><td><input data-k="form" value="${esc(p.form)}"></td><td><input data-k="int" value="${esc(p.int)}"></td>
          <td><input class="n" data-k="ia" value="${esc(p.ia)}"></td><td><input class="n" data-k="ml" value="${esc(p.ml)}"></td><td><input class="n" data-k="q" value="${esc(p.q)}"></td><td><button title="quitar">✕</button></td>`;
        tr.querySelectorAll("input").forEach((inp) => inp.addEventListener("input", () => { const L = Participantes.leer(); L[i][inp.dataset.k] = inp.value; Participantes.guardar(L); pinta(); }));
        tr.querySelector("button").onclick = () => { const L = Participantes.leer(); L.splice(i, 1); Participantes.guardar(L); render(); };
        tb.appendChild(tr);
      });
      pinta();
    };
    el.querySelector(".mas").onclick = () => { const L = Participantes.leer(); L.push({ nombre: "" }); Participantes.guardar(L); render(); const ins = tb.querySelectorAll('input[data-k="nombre"]'); ins[ins.length - 1].focus(); };
    if (!Participantes.leer().length) Participantes.guardar([{ nombre: "" }]);
    render();
    return { entrar: render };
  };

  /* ================= LÍNEA TEMPORAL: DOS HISTORIAS ================= */
  const HITOS = [
    // [año, carril, título, texto, imagen]
    [1920, "ia", "R.U.R.", "Karel Čapek estrena la obra que inventa la palabra «robot» (de robota, trabajo forzado). La máquina nace en la ficción como siervo que se rebela.", "golem"],
    [1927, "ia", "Metrópolis", "La falsa María: la primera máquina del cine es una impostora que imita a una persona para manipular a las masas. El miedo fundacional: la imitación.", "impostora"],
    [1936, "ia", "Turing: la máquina universal", "Un artículo sobre lógica matemática describe una máquina de papel que puede ejecutar cualquier procedimiento. Nadie fue a verlo al cine; lo cambió todo.", "cinta"],
    [1943, "ia", "Bletchley Park y la neurona de papel", "Colossus descifra mensajes alemanes; McCulloch y Pitts proponen la neurona artificial. Calcular se vuelve cuestión de vida o muerte.", "bletchley"],
    [1950, "ia", "El juego de la imitación", "Turing cambia la pregunta «¿pueden pensar las máquinas?» por otra que se puede poner a prueba: ¿puede una máquina hacerse pasar por una persona?", "espejo"],
    [1956, "ia", "Dartmouth", "McCarthy, Minsky, Shannon y compañía bautizan la «inteligencia artificial» y predicen que en una generación el problema estará resuelto.", "mainframe"],
    [1966, "ia", "ELIZA", "Weizenbaum programa una parodia de psicoterapeuta. Su secretaria le pide que salga de la sala para hablar en privado con el programa.", "eliza"],
    [1969, "ia", "Perceptrons y el primer invierno", "Minsky y Papert demuestran las limitaciones de las redes de una capa. El dinero se congela. La euforia tenía burbuja.", "contradiccion"],
    [1986, "ia", "Retropropagación", "Rumelhart, Hinton y Williams popularizan el algoritmo que permite entrenar redes de varias capas. La neurona artificial vuelve a aprender.", "deshielo"],
    [1997, "ia", "Deep Blue gana a Kasparov", "Fuerza bruta y heurísticas: 200 millones de posiciones por segundo. Excepción que confundió el diagnóstico: ganar al ajedrez no era pensar.", "ajedrez"],
    [2012, "ia", "AlexNet", "Una red profunda entrenada en GPU arrasa en reconocimiento de imágenes. Datos + cómputo + redes: empieza la era del aprendizaje profundo.", "malla"],
    [2016, "ia", "AlphaGo, movimiento 37", "Una jugada que ningún humano habría hecho. Los comentaristas pensaron que era un error. Era una idea nueva.", "movimiento37"],
    [2017, "ia", "«Attention is all you need»", "Ocho investigadores de Google proponen el transformer. Ese diagrama está dentro de todos los modelos de lenguaje actuales.", "idioma"],
    [2022, "ia", "ChatGPT", "30 de noviembre: una caja de texto. Un millón de usuarios en cinco días, cien millones en dos meses.", "caja"],
    [2024, "ia", "Nobel para la IA", "Física: Hopfield y Hinton (redes neuronales). Química: Hassabis, Jumper y Baker (AlphaFold, diseño de proteínas).", "campeon"],
    [2026, "ia", "Declaración de Roma", "Julio: premios Nobel piden que la decisión de usar un arma nuclear nunca se confíe a un sistema automatizado.", "roma"],
    [1926, "q", "Nace la mecánica cuántica", "Heisenberg y Schrödinger formulan la teoría: la naturaleza, a escala pequeña, se describe con amplitudes, no con certezas.", null],
    [1935, "q", "Entrelazamiento", "Einstein, Podolsky y Rosen señalan una «acción fantasmal a distancia»; Schrödinger la bautiza: entrelazamiento.", null],
    [1964, "q", "Desigualdad de Bell", "John Bell demuestra que ninguna teoría de variables ocultas locales reproduce las correlaciones cuánticas. Se podrá medir.", null],
    [1981, "q", "Feynman: «la naturaleza no es clásica»", "En una conferencia del MIT, Feynman propone: si quieres simular la naturaleza, mejor hazlo con un ordenador cuántico.", null],
    [1985, "q", "Deutsch: la máquina de Turing cuántica", "David Deutsch define un ordenador universal cuántico. La historia de Turing y la de la física se tocan por primera vez.", null],
    [1994, "q", "Algoritmo de Shor", "Peter Shor demuestra que un ordenador cuántico factorizaría números enormes de forma eficiente. La criptografía tiembla.", null],
    [1996, "q", "Algoritmo de Grover", "Búsqueda en una lista desordenada con √N consultas en lugar de N. Ventaja modesta pero universal.", null],
    [2019, "q", "Sycamore", "Google afirma la «supremacía cuántica»: un muestreo aleatorio que tardaría miles de años en un superordenador (la cifra se discute).", null],
    [2023, "q", "Utilidad a escala", "IBM publica en Nature cálculos con 127 qubits más allá de la simulación exacta por fuerza bruta, con mitigación de errores.", null],
    [2024, "q", "Corrección de errores bajo el umbral", "El chip Willow de Google muestra que añadir qubits de corrección reduce el error en lugar de aumentarlo.", null],
    [2025, "q", "Nobel para los circuitos cuánticos", "Clarke, Devoret y Martinis: efectos cuánticos macroscópicos en circuitos eléctricos, la base de los qubits superconductores.", null],
  ];
  DEMOS.lineatemporal = (el) => {
    el.innerHTML = `<div class="lienzo" style="height:520px"></div>
      <div class="tarjeta noclic" style="margin-top:20px;display:grid;grid-template-columns:1fr 340px;gap:30px;min-height:260px;align-items:center">
        <div><div class="etiqueta" style="margin-bottom:10px"></div><h3 style="margin-bottom:10px"></h3><p style="font-size:28px;margin:0"></p></div>
        <img style="width:340px;height:200px;object-fit:cover;border-radius:12px;display:none">
      </div>`;
    const cont = el.querySelector(".lienzo");
    const { c, ctx, w, h } = U.lienzo(cont, 1680, 520);
    const conQ = el.dataset.cuantica !== "no";
    const a0 = 1915, a1 = 2030, X = (a) => 40 + ((a - a0) / (a1 - a0)) * (w - 80);
    const yIA = 190, yQ = 360;
    let sel = 6, t0 = performance.now();
    const visibles = () => HITOS.filter((hh) => conQ || hh[1] === "ia");
    // niveles de etiqueta para evitar solapes (voraz, por carril)
    const nivel = new Map();
    ["ia", "q"].forEach((lane) => {
      const ult = [];
      visibles().filter((hh) => hh[1] === lane).sort((a, b) => a[0] - b[0]).forEach((hh) => {
        const x = X(hh[0]); let l = 0;
        while (ult[l] !== undefined && x - ult[l] < 48) l++;
        ult[l] = x; nivel.set(hh, l);
      });
    });
    const pos = (hh) => {
      const lane = hh[1] === "ia" ? yIA : yQ, s = hh[1] === "ia" ? -1 : 1;
      return { x: X(hh[0]), y: lane, ly: lane + s * (34 + nivel.get(hh) * 28), s };
    };
    const tarjeta = () => {
      const hh = visibles()[sel];
      el.querySelector(".etiqueta").textContent = hh[0] + (hh[1] === "q" ? " · historia cuántica" : " · historia de la IA");
      el.querySelector(".etiqueta").style.color = hh[1] === "q" ? C.violeta : C.cian;
      el.querySelector("h3").textContent = hh[2];
      el.querySelector("h3").style.color = hh[1] === "q" ? C.violeta : C.cian;
      el.querySelector("p").textContent = hh[3];
      const img = el.querySelector("img");
      if (hh[4]) { img.src = "img/libros/" + hh[4] + ".jpg"; img.style.display = "block"; } else img.style.display = "none";
    };
    const dibuja = (t) => {
      ctx.clearRect(0, 0, w, h);
      // carriles
      [[yIA, C.cian, "INTELIGENCIA ARTIFICIAL"], ...(conQ ? [[yQ, C.violeta, "COMPUTACIÓN CUÁNTICA"]] : [])].forEach(([y, col, nom]) => {
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.globalAlpha = 0.6;
        ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(w - 30, y); ctx.stroke(); ctx.globalAlpha = 1;
        U.texto(ctx, nom, 34, y + (y === yIA ? 26 : -26), { mono: true, tam: 15, color: col });
      });
      for (let a = 1920; a <= 2020; a += 10) {
        U.texto(ctx, String(a), X(a), conQ ? (yIA + yQ) / 2 : yIA + 60, { mono: true, tam: 16, color: C.tenue, al: "center" });
      }
      // hilo de convergencia
      if (conQ) {
        const pulso = 0.5 + 0.5 * Math.sin(t / 500);
        ctx.setLineDash([6, 8]); ctx.strokeStyle = C.magenta; ctx.globalAlpha = 0.35 + 0.4 * pulso; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(X(2026), yIA); ctx.bezierCurveTo(X(2029), yIA + 60, X(2029), yQ - 60, X(2026), yQ); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1;
        U.texto(ctx, "¿?", X(2028.6), (yIA + yQ) / 2, { tam: 22, color: C.magenta, al: "center", peso: 700 });
      }
      let selP = null;
      visibles().forEach((hh, i) => {
        const p = pos(hh), col = hh[1] === "ia" ? C.cian : C.violeta, s = i === sel;
        if (s) selP = [p, hh, col];
        ctx.strokeStyle = col; ctx.globalAlpha = s ? 1 : 0.45; ctx.lineWidth = s ? 2.5 : 1.5;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.ly - p.s * 10); ctx.stroke(); ctx.globalAlpha = 1;
        ctx.fillStyle = s ? col : C.fondo; ctx.strokeStyle = col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, s ? 11 : 8, 0, 7); ctx.fill(); ctx.stroke();
        if (s) { ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t / 250); ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
        U.texto(ctx, String(hh[0]), p.x, p.ly, { mono: true, tam: 16, color: s ? "#fff" : C.tenue, al: "center", peso: s ? 700 : 400 });
      });
      if (selP) { // título del hito seleccionado, con fondo
        const [p, hh, col] = selP; ctx.font = "600 22px Inter, Helvetica, Arial, sans-serif";
        const tw = ctx.measureText(hh[2]).width + 24, ty = p.s < 0 ? 22 : h - 22;
        const tx = Math.max(tw / 2 + 4, Math.min(w - tw / 2 - 4, p.x));
        ctx.fillStyle = "#0c131b"; ctx.strokeStyle = col; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(tx - tw / 2, ty - 17, tw, 34, 8); ctx.fill(); ctx.stroke();
        U.texto(ctx, hh[2], tx, ty, { tam: 22, peso: 600, color: col, al: "center" });
      }
    };
    c.addEventListener("click", (e) => {
      const m = U.raton(c, e);
      let mejor = -1, d = 1e9;
      visibles().forEach((hh, i) => { const p = pos(hh); const dd = Math.hypot(p.x - m.x, (p.y - m.y) * 0.6); if (dd < d) { d = dd; mejor = i; } });
      if (d < 70) { sel = mejor; tarjeta(); }
    });
    el.addEventListener("keydown", (e) => e.stopPropagation());
    tarjeta();
    const b = U.bucle(dibuja);
    return b;
  };

  /* ================= DESCENSO POR GRADIENTE ================= */
  DEMOS.gradiente = (el) => {
    el.innerHTML = `<div class="demo lienzo" style="height:600px"></div>`;
    const { c, ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), el.clientWidth || 1600, 600);
    const f = (x) => 0.06 * x ** 4 - 0.5 * x ** 2 + 0.35 * x + 2.2; // dos valles
    const df = (x) => 0.24 * x ** 3 - 1.0 * x + 0.35;
    const x0 = -4, x1 = 4, X = (x) => 60 + ((x - x0) / (x1 - x0)) * (w - 120), Y = (y) => h - 60 - (y / 6) * (h - 120);
    let x = 3.6, lr = 0.3, traza = [x], auto = null;
    const ctl = U.barra(el);
    U.slider(ctl, "tamaño de paso (tasa de aprendizaje)", 0.02, 2.2, 0.02, lr, (v) => v.toFixed(2).replace(".", ","), (v) => (lr = v));
    U.boton(ctl, "un paso", () => paso());
    const ba = U.boton(ctl, "▶ automático", () => { if (auto) { clearInterval(auto); auto = null; ba.textContent = "▶ automático"; } else { auto = setInterval(paso, 350); ba.textContent = "⏸ parar"; } });
    U.boton(ctl, "reiniciar", () => { x = 3.6; traza = [x]; dibuja(); });
    const info = document.createElement("span"); info.className = "dato"; ctl.appendChild(info);
    function paso() { x = x - lr * df(x); if (Math.abs(x) > 6) x = Math.sign(x) * 6; traza.push(x); dibuja(); }
    function dibuja() {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = C.linea; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(60, h - 60); ctx.lineTo(w - 60, h - 60); ctx.stroke();
      U.texto(ctx, "parámetro w →", w - 70, h - 30, { tam: 20, color: C.tenue, al: "right" });
      U.texto(ctx, "error (pérdida)", 70, 40, { tam: 20, color: C.tenue });
      const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(47,224,208,.25)"); g.addColorStop(1, "rgba(47,224,208,0)");
      ctx.beginPath(); for (let i = 0; i <= 400; i++) { const xx = x0 + (i / 400) * (x1 - x0); i ? ctx.lineTo(X(xx), Y(f(xx))) : ctx.moveTo(X(xx), Y(f(xx))); }
      ctx.lineTo(X(x1), h - 60); ctx.lineTo(X(x0), h - 60); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); for (let i = 0; i <= 400; i++) { const xx = x0 + (i / 400) * (x1 - x0); i ? ctx.lineTo(X(xx), Y(f(xx))) : ctx.moveTo(X(xx), Y(f(xx))); }
      ctx.strokeStyle = C.cian; ctx.lineWidth = 4; ctx.stroke();
      // traza
      ctx.strokeStyle = C.ambar; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.beginPath();
      traza.forEach((t, i) => { const xx = Math.max(x0, Math.min(x1, t)); i ? ctx.lineTo(X(xx), Y(f(xx))) : ctx.moveTo(X(xx), Y(f(xx))); }); ctx.stroke(); ctx.setLineDash([]);
      const xx = Math.max(x0, Math.min(x1, x));
      // tangente
      const s = df(x); ctx.strokeStyle = C.magenta; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(X(xx - 0.6), Y(f(xx) - 0.6 * s)); ctx.lineTo(X(xx + 0.6), Y(f(xx) + 0.6 * s)); ctx.stroke();
      ctx.fillStyle = C.ambar; ctx.beginPath(); ctx.arc(X(xx), Y(f(xx)) - 16, 16, 0, 7); ctx.fill();
      info.textContent = `paso ${traza.length - 1} · w = ${x.toFixed(2)} · error = ${f(x).toFixed(3)}`;
      U.texto(ctx, "mínimo local", X(2.6), Y(f(2.6)) + 40, { tam: 18, color: C.tenue, al: "center" });
      U.texto(ctx, "mínimo global", X(-2.2), Y(f(-2.2)) + 40, { tam: 18, color: C.verde, al: "center" });
    }
    c.addEventListener("click", (e) => { const m = U.raton(c, e); x = x0 + ((m.x - 60) / (w - 120)) * (x1 - x0); traza = [x]; dibuja(); });
    dibuja();
    return { salir() { if (auto) { clearInterval(auto); auto = null; ba.textContent = "▶ automático"; } } };
  };

  /* ================= NEURONA / PERCEPTRÓN / RED ================= */
  DEMOS.neurona = (el) => {
    el.innerHTML = `<div style="display:grid;grid-template-columns:620px 1fr;gap:40px;align-items:start">
      <div class="demo lienzo" style="height:620px;width:620px"></div><div class="panel"></div></div>`;
    const { c, ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), 620, 620);
    const panel = el.querySelector(".panel");
    const r = U.rng(7);
    let datos = [], tipo = "lineal", w1 = 0.6, w2 = -0.9, b = 0.1, red = null, anim = null;
    const genera = () => {
      datos = [];
      for (let i = 0; i < 90; i++) {
        const x = r() * 2 - 1, y = r() * 2 - 1;
        let cl;
        if (tipo === "lineal") cl = x * 0.8 + y * 0.9 + 0.1 > 0 ? 1 : 0;
        else if (tipo === "xor") cl = x * y > 0 ? 1 : 0;
        else cl = x * x + y * y < 0.42 ? 1 : 0;
        datos.push([x, y, cl]);
      }
      red = null;
    };
    const P = (x) => 30 + ((x + 1) / 2) * (w - 60);
    const sig = (z) => 1 / (1 + Math.exp(-z));
    const salidaLineal = (x, y) => w1 * x + w2 * y + b;
    // red 2-8-1
    const nuevaRed = () => { const R = U.rng(3); const H = 8; return { H, W: Array.from({ length: H }, () => [U.gauss(R) * 1.5, U.gauss(R) * 1.5]), B: Array.from({ length: H }, () => U.gauss(R) * 0.5), V: Array.from({ length: H }, () => U.gauss(R) * 0.5), c: 0 }; };
    const fwd = (n, x, y) => { const hh = n.W.map((wv, j) => Math.tanh(wv[0] * x + wv[1] * y + n.B[j])); let z = n.c; hh.forEach((v, j) => (z += n.V[j] * v)); return { hh, o: sig(z) }; };
    const entrenaRed = (n, it) => {
      const lr = 0.25;
      for (let k = 0; k < it; k++) {
        const gW = n.W.map(() => [0, 0]), gB = n.B.map(() => 0), gV = n.V.map(() => 0); let gc = 0;
        datos.forEach(([x, y, t]) => {
          const { hh, o } = fwd(n, x, y); const d = o - t; gc += d;
          hh.forEach((v, j) => { gV[j] += d * v; const dh = d * n.V[j] * (1 - v * v); gW[j][0] += dh * x; gW[j][1] += dh * y; gB[j] += dh; });
        });
        const m = datos.length;
        n.W.forEach((wv, j) => { wv[0] -= (lr * gW[j][0]) / m * 4; wv[1] -= (lr * gW[j][1]) / m * 4; n.B[j] -= (lr * gB[j]) / m * 4; n.V[j] -= (lr * gV[j]) / m * 4; });
        n.c -= (lr * gc) / m * 4;
      }
    };
    const pred = (x, y) => (red ? fwd(red, x, y).o : sig(4 * salidaLineal(x, y)));
    const acierto = () => Math.round((100 * datos.filter(([x, y, t]) => (pred(x, y) > 0.5 ? 1 : 0) === t).length) / datos.length);
    const dibuja = () => {
      const N = 62, cs = (w - 60) / N;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x = -1 + (2 * (i + 0.5)) / N, y = 1 - (2 * (j + 0.5)) / N; const p = pred(x, y);
        ctx.fillStyle = p > 0.5 ? `rgba(47,224,208,${0.1 + 0.28 * (p - 0.5) * 2})` : `rgba(255,61,154,${0.1 + 0.28 * (0.5 - p) * 2})`;
        ctx.fillRect(30 + i * cs, 30 + j * cs, cs + 0.5, cs + 0.5);
      }
      if (!red) { // frontera lineal
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath();
        if (Math.abs(w2) > 1e-3) { const ya = (-b - w1 * -1.2) / w2, yb = (-b - w1 * 1.2) / w2; ctx.moveTo(P(-1.2), P(-ya)); ctx.lineTo(P(1.2), P(-yb)); }
        else { const xa = -b / w1; ctx.moveTo(P(xa), 0); ctx.lineTo(P(xa), h); }
        ctx.stroke();
      }
      datos.forEach(([x, y, t]) => { ctx.beginPath(); ctx.arc(P(x), P(-y), 8, 0, 7); ctx.fillStyle = t ? C.cian : C.magenta; ctx.fill(); ctx.strokeStyle = "#0a0e13"; ctx.lineWidth = 2; ctx.stroke(); });
      ctx.strokeStyle = C.linea; ctx.strokeRect(30, 30, w - 60, h - 60);
      out.textContent = `acierto: ${acierto()} %`;
      formula.innerHTML = red ? `red con 8 neuronas ocultas · <span class="c">${8 * 3 + 9} parámetros</span>` : `salida = <span class="c">${w1.toFixed(2)}</span>·x₁ + <span class="c">${w2.toFixed(2)}</span>·x₂ + <span class="a">${b.toFixed(2)}</span>  → ¿&gt;0?`;
    };
    panel.innerHTML = `<div class="ctl" style="margin-top:0"><span class="tenue" style="font-size:24px">datos:</span></div><p class="formula mono" style="font-size:26px;margin:24px 0"></p><div class="sl"></div><div class="dato out" style="font-size:44px;margin:26px 0"></div><div class="acc ctl"></div>`;
    const formula = panel.querySelector(".formula"), out = panel.querySelector(".out");
    const dsel = panel.querySelector(".ctl");
    [["lineal", "separables"], ["xor", "XOR (cuadrantes)"], ["circulo", "círculo"]].forEach(([k, n]) => {
      const bt = U.boton(dsel, n, () => { tipo = k; parar(); genera(); dsel.querySelectorAll(".btn").forEach((x) => x.classList.remove("lleno")); bt.classList.add("lleno"); dibuja(); }, "peq" + (k === tipo ? " lleno" : ""));
    });
    const sl = panel.querySelector(".sl"); sl.className = "ctl"; sl.style.flexDirection = "column"; sl.style.alignItems = "flex-start";
    const s1 = U.slider(sl, "peso w₁", -3, 3, 0.05, w1, (v) => v.toFixed(2), (v) => { if (red) parar(); w1 = v; red = null; dibuja(); });
    const s2 = U.slider(sl, "peso w₂", -3, 3, 0.05, w2, (v) => v.toFixed(2), (v) => { if (red) parar(); w2 = v; red = null; dibuja(); });
    const s3 = U.slider(sl, "sesgo b", -2, 2, 0.05, b, (v) => v.toFixed(2), (v) => { if (red) parar(); b = v; red = null; dibuja(); });
    const acc = panel.querySelector(".acc");
    const parar = () => { if (anim) { clearInterval(anim); anim = null; } };
    U.boton(acc, "entrenar perceptrón", () => {
      parar(); red = null; let k = 0;
      anim = setInterval(() => {
        // regla del perceptrón sobre un punto mal clasificado
        const malos = datos.filter(([x, y, t]) => (salidaLineal(x, y) > 0 ? 1 : 0) !== t);
        if (!malos.length || ++k > 160) { parar(); return; }
        const [x, y, t] = malos[Math.floor(Math.random() * malos.length)], d = (t ? 1 : -1) * 0.15;
        w1 += d * x; w2 += d * y; b += d;
        s1.value = w1; s2.value = w2; s3.value = b; s1.dispatchEvent(new Event("input"));
      }, 60);
    });
    U.boton(acc, "añadir capa oculta y entrenar", () => {
      parar(); red = nuevaRed(); let k = 0;
      anim = setInterval(() => { if (!red) return parar(); entrenaRed(red, 25); dibuja(); if (++k > 140 || acierto() === 100) parar(); }, 30);
    }, "lleno");
    genera(); dibuja();
    return { salir: parar };
  };

  /* ================= K-MEDIAS (NO SUPERVISADO) ================= */
  DEMOS.kmedias = (el) => {
    el.innerHTML = `<div class="demo lienzo" style="height:640px"></div>`;
    const { c, ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), el.clientWidth || 1400, 640);
    const r = U.rng(11);
    const COLS = [C.cian, C.magenta, C.ambar, C.verde, C.violeta, "#5aa9ff"];
    let pts = [], cent = [], k = 3, fase = 0, it = 0, auto = null;
    const genera = () => {
      pts = []; const centros = [[0.25, 0.3], [0.7, 0.25], [0.5, 0.72], [0.82, 0.7], [0.18, 0.75]];
      centros.forEach(([cx, cy]) => { for (let i = 0; i < 45; i++) pts.push({ x: cx + U.gauss(r) * 0.065, y: cy + U.gauss(r) * 0.065, g: -1 }); });
      reinicia();
    };
    const reinicia = () => { cent = Array.from({ length: k }, () => ({ x: 0.1 + r() * 0.8, y: 0.1 + r() * 0.8 })); pts.forEach((p) => (p.g = -1)); fase = 0; it = 0; dibuja(); };
    const paso = () => {
      if (fase === 0) { pts.forEach((p) => { let m = 1e9; cent.forEach((cc, j) => { const d = (p.x - cc.x) ** 2 + (p.y - cc.y) ** 2; if (d < m) { m = d; p.g = j; } }); }); fase = 1; }
      else { cent.forEach((cc, j) => { const g = pts.filter((p) => p.g === j); if (g.length) { cc.x = g.reduce((a, p) => a + p.x, 0) / g.length; cc.y = g.reduce((a, p) => a + p.y, 0) / g.length; } }); fase = 0; it++; }
      dibuja();
    };
    const dibuja = () => {
      ctx.clearRect(0, 0, w, h);
      pts.forEach((p) => { ctx.beginPath(); ctx.arc(p.x * w, p.y * h, 7, 0, 7); ctx.fillStyle = p.g < 0 ? "#6b7c8e" : COLS[p.g]; ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1; });
      cent.forEach((cc, j) => {
        ctx.save(); ctx.translate(cc.x * w, cc.y * h); ctx.strokeStyle = COLS[j]; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(-18, -18); ctx.lineTo(18, 18); ctx.moveTo(18, -18); ctx.lineTo(-18, 18); ctx.stroke(); ctx.restore();
      });
      U.texto(ctx, `iteración ${it} · ${fase === 0 ? "siguiente: asignar cada punto al centro más cercano" : "siguiente: mover cada centro al promedio de su grupo"}`, 20, h - 24, { tam: 20, color: C.tenue, mono: true });
    };
    const ctl = U.barra(el);
    U.slider(ctl, "nº de grupos k", 2, 6, 1, k, null, (v) => { k = v; reinicia(); });
    U.boton(ctl, "un paso", paso);
    const ba = U.boton(ctl, "▶ automático", () => { if (auto) { clearInterval(auto); auto = null; ba.textContent = "▶ automático"; } else { auto = setInterval(paso, 600); ba.textContent = "⏸ parar"; } });
    U.boton(ctl, "nuevos centros", reinicia);
    genera();
    return { salir() { if (auto) { clearInterval(auto); auto = null; ba.textContent = "▶ automático"; } } };
  };

  /* ================= EMBEDDINGS: EL MAPA DE LAS PALABRAS ================= */
  DEMOS.embeddings = (el) => {
    el.innerHTML = `<div class="demo lienzo" style="height:680px"></div>`;
    const { c, ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), el.clientWidth || 1680, 680);
    // coordenadas ilustrativas (proyección 2D inventada pero coherente)
    const P = {
      rey: [0.62, 0.2], reina: [0.78, 0.2], hombre: [0.62, 0.42], mujer: [0.78, 0.42], príncipe: [0.6, 0.12], princesa: [0.76, 0.12], niño: [0.6, 0.52], niña: [0.76, 0.52],
      perro: [0.14, 0.6], gato: [0.2, 0.66], lobo: [0.1, 0.52], tigre: [0.22, 0.56], león: [0.26, 0.5],
      manzana: [0.36, 0.86], pera: [0.42, 0.9], plátano: [0.3, 0.9], naranja: [0.4, 0.8],
      París: [0.1, 0.15], Francia: [0.1, 0.3], Roma: [0.26, 0.15], Italia: [0.26, 0.3], Madrid: [0.42, 0.15], España: [0.42, 0.3],
      qubit: [0.9, 0.78], bit: [0.82, 0.86], neurona: [0.72, 0.76], átomo: [0.94, 0.68],
    };
    const fam = (p) => (["rey", "reina", "hombre", "mujer", "príncipe", "princesa", "niño", "niña"].includes(p) ? C.cian : ["perro", "gato", "lobo", "tigre", "león"].includes(p) ? C.ambar : ["manzana", "pera", "plátano", "naranja"].includes(p) ? C.verde : ["qubit", "bit", "neurona", "átomo"].includes(p) ? C.violeta : C.magenta);
    let sel = [], flechas = [];
    const X = (v) => 50 + v[0] * (w - 100), Y = (v) => 40 + v[1] * (h - 80);
    const flecha = (a, b, col, et) => {
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 4;
      const ang = Math.atan2(Y(b) - Y(a), X(b) - X(a));
      ctx.beginPath(); ctx.moveTo(X(a), Y(a)); ctx.lineTo(X(b) - 14 * Math.cos(ang), Y(b) - 14 * Math.sin(ang)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X(b), Y(b)); ctx.lineTo(X(b) - 22 * Math.cos(ang - 0.4), Y(b) - 22 * Math.sin(ang - 0.4)); ctx.lineTo(X(b) - 22 * Math.cos(ang + 0.4), Y(b) - 22 * Math.sin(ang + 0.4)); ctx.fill();
      if (et) U.texto(ctx, et, (X(a) + X(b)) / 2, (Y(a) + Y(b)) / 2 - 18, { tam: 20, color: col, al: "center", mono: true });
    };
    const dibuja = () => {
      ctx.clearRect(0, 0, w, h);
      flechas.forEach((f) => flecha(...f));
      Object.entries(P).forEach(([p, v]) => {
        const s = sel.includes(p);
        ctx.beginPath(); ctx.arc(X(v), Y(v), s ? 11 : 7, 0, 7); ctx.fillStyle = fam(p); ctx.fill();
        U.texto(ctx, p, X(v) + 14, Y(v), { tam: s ? 28 : 24, color: s ? "#fff" : C.texto, peso: s ? 700 : 400 });
      });
      if (sel.length === 2) {
        const [a, b] = sel.map((s) => P[s]);
        ctx.setLineDash([6, 6]); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(a), Y(a)); ctx.lineTo(X(b), Y(b)); ctx.stroke(); ctx.setLineDash([]);
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]); const sim = Math.max(0, 1 - d * 1.15);
        info.textContent = `«${sel[0]}» ↔ «${sel[1]}»: parecido ${(sim * 100).toFixed(0)} %`;
      }
    };
    c.addEventListener("click", (e) => {
      const m = U.raton(c, e); let best = null, d = 40;
      Object.entries(P).forEach(([p, v]) => { const dd = Math.hypot(X(v) - m.x, Y(v) - m.y); if (dd < d) { d = dd; best = p; } });
      if (!best) return; sel.push(best); if (sel.length > 2) sel = [best]; flechas = []; info.textContent = sel.length === 1 ? `«${best}» — elige otra palabra` : info.textContent; dibuja();
    });
    const ctl = U.barra(el);
    U.boton(ctl, "rey − hombre + mujer = ?", () => {
      sel = []; flechas = [[P.hombre, P.rey, C.cian, "«realeza»"], [P.mujer, P.reina, C.magenta, "misma flecha"]];
      info.textContent = "la diferencia rey−hombre es casi la misma que reina−mujer"; dibuja();
    });
    U.boton(ctl, "París − Francia + Italia = ?", () => {
      sel = []; flechas = [[P.Francia, P["París"], C.ambar, "«capital de»"], [P.Italia, P.Roma, C.ambar, ""], [P["España"], P.Madrid, C.ambar, ""]];
      info.textContent = "«capital de» es una dirección en el espacio"; dibuja();
    });
    U.boton(ctl, "limpiar", () => { sel = []; flechas = []; info.textContent = "haz clic en dos palabras"; dibuja(); }, "peq");
    const info = document.createElement("span"); info.className = "dato"; info.style.fontSize = "26px"; info.textContent = "haz clic en dos palabras"; ctl.appendChild(info);
    dibuja();
  };

  /* ================= TOKENIZADOR ILUSTRATIVO ================= */
  DEMOS.tokenizador = (el) => {
    el.innerHTML = `<input class="noclic" style="width:100%;font-size:38px;padding:18px 24px;background:#0e1620;color:#fff;border:2px solid #2fe0d0;border-radius:14px;font-family:inherit" value="Los ordenadores cuánticos no son ordenadores más rápidos.">
      <div class="toks" style="margin-top:30px;line-height:1.9"></div><div class="tenue mt" style="font-size:24px"></div>`;
    const inp = el.querySelector("input"), toks = el.querySelector(".toks"), nota = el.querySelector(".tenue");
    const comunes = ["los", "las", "el", "la", "de", "que", "no", "son", "más", "un", "una", "y", "en", "es", "por", "con", "para", "se", "lo", "a"];
    const raices = ["ordena", "dor", "es", "cuánt", "ic", "os", "as", "rápid", "inteli", "gencia", "artific", "ial", "apren", "dizaje", "máqu", "ina", "neur", "ona", "trans", "form", "er", "comput", "ación"];
    const parte = (pal) => {
      const low = pal.toLowerCase();
      if (low.length <= 4 || comunes.includes(low)) return [pal];
      const res = []; let i = 0;
      while (i < pal.length) {
        let best = null;
        raices.forEach((r) => { if (low.startsWith(r, i) && (!best || r.length > best.length)) best = r; });
        const len = best ? best.length : Math.min(4, pal.length - i);
        res.push(pal.slice(i, i + len)); i += len;
      }
      return res;
    };
    const hash = (s) => { let x = 7; for (const ch of s) x = (x * 31 + ch.charCodeAt(0)) % 50257; return x; };
    const pinta = () => {
      const piezas = [];
      inp.value.split(/(\s+|[.,;:¿?¡!])/).filter((s) => s && s.trim()).forEach((p, j) => parte(p).forEach((q, k) => piezas.push((j && !k && !/^[.,;:?!]/.test(q) ? "·" : "") + q)));
      toks.innerHTML = piezas.map((p, i) => `<span class="tok" style="border-color:${[C.cian, C.magenta, C.ambar, C.verde, C.violeta][i % 5]}">${p}<sub style="font-size:16px;color:#8fa1b3;margin-left:8px">${hash(p)}</sub></span>`).join("");
      nota.textContent = `${piezas.length} tokens · cada uno se convierte en un número (su identificador) y después en un vector de miles de dimensiones. (Troceado ilustrativo; «·» marca un espacio.)`;
    };
    inp.addEventListener("input", pinta);
    inp.addEventListener("keydown", (e) => e.stopPropagation());
    pinta();
  };

  /* ================= SIGUIENTE TOKEN + TEMPERATURA ================= */
  DEMOS.temperatura = (el) => {
    const cand = [["palacio", 3.2], ["campo", 2.6], ["almacén", 2.1], ["archivo", 1.7], ["misterio", 1.0], ["río", 0.6], ["músculo", 0.2], ["algoritmo", -0.3], ["queso", -1.6]];
    el.innerHTML = `<div class="terminal" style="font-size:40px;margin-bottom:24px">La memoria es un <span class="frase"></span><span class="cursor"></span></div><div class="demo lienzo" style="height:480px"></div>`;
    const { ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), el.clientWidth || 1600, 480);
    const frase = el.querySelector(".frase");
    let T = 1, cuenta = cand.map(() => 0), ultimo = -1;
    const probs = () => { const e = cand.map(([, l]) => Math.exp(l / T)); const s = e.reduce((a, b) => a + b, 0); return e.map((x) => x / s); };
    const dibuja = () => {
      ctx.clearRect(0, 0, w, h); const p = probs(); const tot = cuenta.reduce((a, b) => a + b, 0);
      const bh = (h - 40) / cand.length;
      cand.forEach(([pal], i) => {
        const y = 20 + i * bh;
        U.texto(ctx, pal, 200, y + bh / 2, { tam: 26, al: "right", color: i === ultimo ? C.magenta : C.texto, peso: i === ultimo ? 700 : 400 });
        ctx.fillStyle = i === ultimo ? C.magenta : C.cian; ctx.fillRect(220, y + 8, p[i] * (w - 600), bh - 16);
        U.texto(ctx, (p[i] * 100).toFixed(1).replace(".", ",") + " %", 230 + p[i] * (w - 600), y + bh / 2, { tam: 20, mono: true, color: C.tenue });
        if (tot) { ctx.fillStyle = C.ambar; ctx.globalAlpha = 0.85; ctx.fillRect(w - 300, y + 12, (cuenta[i] / tot) * 260, bh - 24); ctx.globalAlpha = 1; }
      });
      U.texto(ctx, tot ? `muestras: ${tot}` : "frecuencia observada", w - 300, 10, { tam: 18, color: C.ambar, mono: true, base: "top" });
    };
    const muestrea = () => { const p = probs(); let u = Math.random(), i = 0; while (u > p[i] && i < p.length - 1) { u -= p[i]; i++; } return i; };
    const ctl = U.barra(el);
    U.slider(ctl, "temperatura", 0.1, 2.5, 0.05, T, (v) => v.toFixed(2).replace(".", ","), (v) => { T = v; cuenta = cuenta.map(() => 0); dibuja(); });
    U.boton(ctl, "elegir un token", () => { ultimo = muestrea(); cuenta[ultimo]++; frase.textContent = cand[ultimo][0]; dibuja(); }, "lleno");
    U.boton(ctl, "×100", () => { for (let k = 0; k < 100; k++) { ultimo = muestrea(); cuenta[ultimo]++; } frase.textContent = cand[ultimo][0]; dibuja(); });
    U.boton(ctl, "borrar", () => { cuenta = cuenta.map(() => 0); ultimo = -1; frase.textContent = ""; dibuja(); }, "peq");
    dibuja();
  };

  /* ================= ATENCIÓN ================= */
  DEMOS.atencion = (el) => {
    const EJ = {
      evaluador: { toks: ["El", "evaluador", "prefirió", "la", "respuesta", "porque", "le", "agradaba"], att: { 6: { 1: 0.55, 4: 0.25, 2: 0.1, 5: 0.05, 7: 0.05 }, 7: { 4: 0.45, 6: 0.25, 1: 0.2, 2: 0.1 }, 4: { 3: 0.4, 2: 0.35, 1: 0.25 }, 2: { 1: 0.6, 4: 0.3, 0: 0.1 } } },
      grande: { toks: ["El", "trofeo", "no", "cabe", "en", "la", "maleta", "porque", "es", "demasiado", "grande"], att: { 8: { 1: 0.62, 6: 0.14, 10: 0.14, 3: 0.1 }, 10: { 1: 0.5, 8: 0.25, 9: 0.15, 3: 0.1 }, 3: { 1: 0.45, 6: 0.35, 2: 0.2 } } },
      pequeña: { toks: ["El", "trofeo", "no", "cabe", "en", "la", "maleta", "porque", "es", "demasiado", "pequeña"], att: { 8: { 6: 0.62, 1: 0.14, 10: 0.14, 3: 0.1 }, 10: { 6: 0.5, 8: 0.25, 9: 0.15, 3: 0.1 }, 3: { 1: 0.45, 6: 0.35, 2: 0.2 } } },
    };
    let ej = el.dataset.ejemplo || "evaluador", sel = null;
    el.innerHTML = `<div class="demo lienzo" style="height:520px"></div>`;
    const { c, ctx, w, h } = U.lienzo(el.querySelector(".lienzo"), el.clientWidth || 1680, 520);
    let cajas = [];
    const dibuja = () => {
      ctx.clearRect(0, 0, w, h);
      const toks = EJ[ej].toks; ctx.font = "34px JetBrains Mono, Menlo, monospace";
      const anchos = toks.map((t) => ctx.measureText(t).width + 34); const tot = anchos.reduce((a, b) => a + b, 0) + (toks.length - 1) * 16;
      let x = (w - tot) / 2; const y = 380; cajas = [];
      toks.forEach((t, i) => { cajas.push({ x, y, w: anchos[i], h: 62 }); x += anchos[i] + 16; });
      const att = sel !== null ? EJ[ej].att[sel] || {} : {};
      Object.entries(att).forEach(([j, p]) => {
        const a = cajas[sel], b = cajas[j]; const xa = a.x + a.w / 2, xb = b.x + b.w / 2;
        ctx.strokeStyle = C.magenta; ctx.globalAlpha = 0.25 + p; ctx.lineWidth = 2 + p * 26;
        ctx.beginPath(); ctx.moveTo(xa, y - 6); ctx.bezierCurveTo(xa, y - 80 - Math.abs(xa - xb) * 0.35, xb, y - 80 - Math.abs(xa - xb) * 0.35, xb, y - 6); ctx.stroke(); ctx.globalAlpha = 1;
        U.texto(ctx, Math.round(p * 100) + "%", (xa + xb) / 2, y - 70 - Math.abs(xa - xb) * 0.27, { tam: 20, mono: true, color: C.magenta, al: "center" });
      });
      toks.forEach((t, i) => {
        const b = cajas[i], peso = att[i] || 0;
        ctx.fillStyle = i === sel ? C.magenta : `rgba(255,61,154,${peso * 0.8})`; ctx.strokeStyle = i === sel ? C.magenta : C.cian; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 10); ctx.fill(); ctx.stroke();
        U.texto(ctx, t, b.x + b.w / 2, b.y + b.h / 2 + 2, { tam: 34, mono: true, al: "center", color: i === sel ? "#0a0e13" : "#fff" });
      });
      U.texto(ctx, sel === null ? "haz clic en una palabra para ver a quién «mira»" : `«${toks[sel]}» mira a…`, w / 2, 490, { tam: 24, color: C.tenue, al: "center" });
    };
    c.addEventListener("click", (e) => { const m = U.raton(c, e); const i = cajas.findIndex((b) => m.x > b.x && m.x < b.x + b.w && m.y > b.y && m.y < b.y + b.h); if (i >= 0) { sel = EJ[ej].att[i] ? i : null; if (sel === null) sel = i; dibuja(); } });
    if (el.dataset.ejemplo !== "evaluador") {
      const ctl = U.barra(el);
      ["grande", "pequeña"].forEach((k) => U.boton(ctl, "…demasiado " + k, () => { ej = k; sel = 8; dibuja(); }, k === "grande" ? "lleno" : ""));
      ej = "grande"; sel = 8;
    }
    dibuja();
  };

  /* ================= «SÉ UN LLM»: TOKENS DEL GRUPO ================= */
  DEMOS.colectivo = (el) => {
    el.innerHTML = `<div class="toks" style="min-height:220px;line-height:2"></div>
      <input class="noclic" placeholder="escribe el token que propone cada participante y pulsa Intro" style="width:100%;font-size:30px;padding:14px 20px;background:#0e1620;color:#fff;border:2px solid #ffb020;border-radius:12px;font-family:inherit;margin-top:20px">`;
    const toks = el.querySelector(".toks"), inp = el.querySelector("input");
    const ini = (el.dataset.inicio || "").split(" ").filter(Boolean);
    let lista = [...ini];
    const pinta = () => (toks.innerHTML = lista.map((t, i) => `<span class="tok ${i >= ini.length ? "nuevo" : ""}">${t}</span>`).join("") + '<span class="cursor"></span>');
    inp.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter" && inp.value.trim()) { lista.push(inp.value.trim()); inp.value = ""; pinta(); }
      if (e.key === "Backspace" && !inp.value && lista.length > ini.length) { lista.pop(); pinta(); }
    });
    pinta();
  };
})();
