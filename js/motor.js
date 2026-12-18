/* ============================================================
   Motor de diapositivas — sin dependencias
   Teclas: → ↓ espacio AvPág (siguiente) · ← ↑ RePág (anterior)
           Inicio/Fin · G ir a · O índice · N notas · T reloj
           F pantalla completa · B negro · ? ayuda
   ============================================================ */
(function () {
  "use strict";
  const escenario = document.getElementById("escenario");
  const slides = Array.from(escenario.querySelectorAll(":scope > .slide"));
  const total = slides.length;
  window.DEMOS = window.DEMOS || {};
  let actual = 0;
  let notasWin = null;

  /* ---------- escalado ---------- */
  function escalar() {
    const k = Math.min(innerWidth / 1920, innerHeight / 1080);
    escenario.style.transform = `translate(-50%, -50%) scale(${k})`;
  }
  addEventListener("resize", escalar);
  escalar();

  /* ---------- bloque de cada diapositiva ---------- */
  let bloqueVigente = { nombre: "", inicio: 0 };
  slides.forEach((s, i) => {
    if (s.dataset.bloque) bloqueVigente = { nombre: s.dataset.bloque, inicio: +(s.dataset.inicio || bloqueVigente.inicio) };
    s._bloque = bloqueVigente;
    s._num = i + 1;
  });

  /* ---------- cromo ---------- */
  const cromo = document.createElement("div");
  cromo.innerHTML = `
    <div id="barra"></div>
    <div id="bloque-actual"></div>
    <div id="numero" title="Ir a (G)"></div>
    <div id="reloj"></div>
    <div class="capa" id="ir"><input type="number" min="1" max="${total}" placeholder="nº"></div>
    <div class="capa" id="vista"></div>
    <div class="capa" id="ayuda"><div>
      <kbd>→</kbd><kbd>espacio</kbd> siguiente &nbsp; <kbd>←</kbd> anterior<br>
      <kbd>G</kbd> ir a diapositiva &nbsp; <kbd>O</kbd> índice<br>
      <kbd>N</kbd> notas del ponente (ventana aparte)<br>
      <kbd>T</kbd> reloj de sesión &nbsp; <kbd>⇧T</kbd> reiniciar reloj<br>
      <kbd>F</kbd> pantalla completa &nbsp; <kbd>B</kbd> pantalla en negro<br>
      <kbd>Inicio</kbd> / <kbd>Fin</kbd> &nbsp; <kbd>Esc</kbd> cerrar
    </div></div>
    <div class="capa" id="negro"></div>`;
  document.body.appendChild(cromo);
  const $ = (id) => document.getElementById(id);
  $("numero").onclick = () => abrirIr();

  /* ---------- fragmentos ---------- */
  const frags = (s) => Array.from(s.querySelectorAll(".f"));
  function fragVisibles(s) { return frags(s).filter((f) => f.classList.contains("visto")).length; }

  /* ---------- demos ---------- */
  function activarDemos(s) {
    s.querySelectorAll("[data-demo]").forEach((el) => {
      if (!el._demo) {
        const fn = window.DEMOS[el.dataset.demo];
        if (fn) {
          try { el._demo = fn(el) || {}; } catch (e) { console.error("demo", el.dataset.demo, e); el._demo = {}; }
        } else { console.warn("demo no encontrada:", el.dataset.demo); el._demo = {}; }
      }
      if (el._demo.entrar) el._demo.entrar();
    });
  }
  function desactivarDemos(s) {
    s.querySelectorAll("[data-demo]").forEach((el) => { if (el._demo && el._demo.salir) el._demo.salir(); });
  }

  /* ---------- mostrar ---------- */
  function mostrar(n, fragsHasta) {
    n = Math.max(0, Math.min(total - 1, n));
    const prev = slides[actual];
    if (prev && n !== actual) { prev.classList.remove("activa"); desactivarDemos(prev); }
    actual = n;
    const s = slides[n];
    const fs = frags(s);
    fs.forEach((f, k) => f.classList.toggle("visto", fragsHasta === "todos" || k < (fragsHasta || 0)));
    s.classList.add("activa");
    activarDemos(s);
    $("numero").innerHTML = `<b>${n + 1}</b> / ${total}`;
    $("bloque-actual").textContent = s._bloque.nombre;
    $("barra").style.width = ((n + 1) / total) * 100 + "%";
    if (location.hash !== "#" + (n + 1)) history.replaceState(null, "", "#" + (n + 1));
    actualizarNotas();
  }
  function siguiente() {
    const s = slides[actual];
    const fs = frags(s);
    const v = fragVisibles(s);
    if (v < fs.length) { fs[v].classList.add("visto"); actualizarNotas(); return; }
    if (actual < total - 1) mostrar(actual + 1, 0);
  }
  function anterior() {
    const s = slides[actual];
    const fs = frags(s);
    const v = fragVisibles(s);
    if (v > 0) { fs[v - 1].classList.remove("visto"); actualizarNotas(); return; }
    if (actual > 0) mostrar(actual - 1, "todos");
  }
  window.irA = (n) => mostrar(n - 1, 0);

  /* ---------- ir a / índice ---------- */
  function cerrarCapas() { document.querySelectorAll(".capa").forEach((c) => c.classList.remove("ver")); }
  function abrirIr() {
    cerrarCapas();
    const c = $("ir"); c.classList.add("ver");
    const inp = c.querySelector("input"); inp.value = ""; inp.focus();
  }
  $("ir").querySelector("input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { const v = parseInt(e.target.value, 10); cerrarCapas(); if (v) mostrar(v - 1, 0); }
    if (e.key === "Escape") cerrarCapas();
    e.stopPropagation();
  });
  function abrirVista() {
    cerrarCapas();
    const v = $("vista");
    let html = "", bloque = null;
    slides.forEach((s, i) => {
      if (s._bloque.nombre !== bloque) {
        if (bloque !== null) html += "</div>";
        bloque = s._bloque.nombre;
        html += `<h4>${bloque}</h4><div class="lista">`;
      }
      html += `<a data-n="${i}" class="${i === actual ? "actual" : ""}"><span>${i + 1}</span>${titulo(s)}</a>`;
    });
    v.innerHTML = html + "</div>";
    v.classList.add("ver");
    v.querySelectorAll("a").forEach((a) => (a.onclick = () => { cerrarCapas(); mostrar(+a.dataset.n, 0); }));
    const a = v.querySelector("a.actual"); if (a) a.scrollIntoView({ block: "center" });
  }
  function titulo(s) {
    if (s.dataset.t) return s.dataset.t;
    const h = s.querySelector("h1, h2, .pregunta, .grande, .cita");
    return h ? h.textContent.trim().replace(/\s+/g, " ").slice(0, 70) : "—";
  }

  /* ---------- reloj de sesión ---------- */
  const CLAVE_INICIO = "bnq-inicio";
  function minutosTranscurridos() {
    const ini = +localStorage.getItem(CLAVE_INICIO);
    return ini ? (Date.now() - ini) / 60000 : null;
  }
  function fmt(min) {
    const t = Math.max(0, Math.round(min * 60));
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
    return (h ? h + ":" : "") + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }
  function hhmm(min) { const h = Math.floor(min / 60), m = Math.round(min % 60); return h + ":" + String(m).padStart(2, "0"); }
  function textoReloj() {
    const m = minutosTranscurridos();
    if (m === null) return "Reloj parado — pulsa T para iniciar";
    const plan = slides[actual]._bloque.inicio;
    const dif = m - plan;
    const cls = dif > 3 ? "retraso" : "adelanto";
    return `⏱ ${fmt(m)} · bloque previsto ${hhmm(plan)} · <span class="${cls}">${dif >= 0 ? "+" : "−"}${Math.abs(Math.round(dif))} min</span>`;
  }
  setInterval(() => { if ($("reloj").classList.contains("ver")) $("reloj").innerHTML = textoReloj(); actualizarRelojNotas(); }, 1000);

  /* ---------- notas del ponente ---------- */
  function abrirNotas() {
    notasWin = window.open("", "notas-bnq", "width=900,height=760");
    if (!notasWin) { alert("Permite ventanas emergentes para ver las notas."); return; }
    const d = notasWin.document;
    d.open();
    d.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Notas — Bits, neuronas y qubits</title>
      <style>
        body{background:#0a0e13;color:#e8eef4;font:20px/1.5 Inter,Helvetica,Arial,sans-serif;margin:0;padding:24px 30px}
        #cab{display:flex;justify-content:space-between;font-family:Menlo,monospace;font-size:16px;color:#8fa1b3;border-bottom:1px solid #243243;padding-bottom:10px}
        #num{color:#2fe0d0;font-size:28px} #rel{color:#ffb020}
        h2{font-size:26px;margin:16px 0 8px;color:#fff} #frag{font-family:Menlo,monospace;font-size:14px;color:#ff3d9a}
        #notas{font-size:21px} #notas p{margin:0 0 12px} #notas li{margin-bottom:6px} #notas b{color:#2fe0d0}
        #sig{margin-top:20px;border-top:1px solid #243243;padding-top:10px;color:#8fa1b3;font-size:16px}
        .ctl{margin-top:16px} button{font:16px Menlo,monospace;background:#111821;color:#2fe0d0;border:1px solid #2fe0d0;border-radius:8px;padding:8px 14px;cursor:pointer;margin-right:8px}
      </style></head><body>
      <div id="cab"><span id="num"></span><span id="bloque"></span><span id="rel"></span></div>
      <h2 id="tit"></h2><div id="frag"></div><div id="notas"></div><div id="sig"></div>
      <div class="ctl"><button id="ant">◀ anterior</button><button id="sigb">siguiente ▶</button></div>
      </body></html>`);
    d.close();
    d.getElementById("ant").onclick = () => anterior();
    d.getElementById("sigb").onclick = () => siguiente();
    d.addEventListener("keydown", manejarTecla);
    actualizarNotas();
  }
  function actualizarNotas() {
    if (!notasWin || notasWin.closed) return;
    const d = notasWin.document, s = slides[actual];
    const g = (id) => d.getElementById(id);
    if (!g("num")) return;
    g("num").textContent = `${actual + 1} / ${total}`;
    g("bloque").textContent = s._bloque.nombre;
    g("tit").textContent = titulo(s);
    const fs = frags(s);
    g("frag").textContent = fs.length ? `fragmentos: ${fragVisibles(s)} / ${fs.length}` : "";
    const n = s.querySelector("aside.notas");
    g("notas").innerHTML = n ? n.innerHTML : "<p style='color:#8fa1b3'>(sin notas)</p>";
    const sig = slides[actual + 1];
    g("sig").textContent = sig ? `Siguiente → ${actual + 2}. ${titulo(sig)}` : "Fin";
    actualizarRelojNotas();
  }
  function actualizarRelojNotas() {
    if (!notasWin || notasWin.closed) return;
    const r = notasWin.document.getElementById("rel");
    if (r) r.innerHTML = textoReloj();
  }

  /* ---------- pantalla completa ---------- */
  function pantallaCompleta() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen();
  }

  /* ---------- teclado ---------- */
  function manejarTecla(e) {
    const t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) {
      if (e.key === "Escape") t.blur();
      return;
    }
    const abierta = document.querySelector(".capa.ver");
    if (abierta) { if (e.key === "Escape" || e.key === "b" || e.key === "B" || e.key === "o" || e.key === "O") { cerrarCapas(); e.preventDefault(); } return; }
    switch (e.key) {
      case "ArrowRight": case "ArrowDown": case " ": case "PageDown": case "Enter": siguiente(); break;
      case "ArrowLeft": case "ArrowUp": case "PageUp": case "Backspace": anterior(); break;
      case "Home": mostrar(0, 0); break;
      case "End": mostrar(total - 1, 0); break;
      case "g": case "G": abrirIr(); break;
      case "o": case "O": abrirVista(); break;
      case "n": case "N": abrirNotas(); break;
      case "f": case "F": pantallaCompleta(); break;
      case "b": case "B": case ".": $("negro").classList.add("ver"); break;
      case "?": $("ayuda").classList.add("ver"); break;
      case "T":
        if (confirm("¿Reiniciar el reloj de sesión a 0:00?")) { localStorage.setItem(CLAVE_INICIO, Date.now()); $("reloj").classList.add("ver"); }
        break;
      case "t":
        if (!localStorage.getItem(CLAVE_INICIO)) localStorage.setItem(CLAVE_INICIO, Date.now());
        $("reloj").classList.toggle("ver"); $("reloj").innerHTML = textoReloj();
        break;
      default: return;
    }
    e.preventDefault();
  }
  document.addEventListener("keydown", manejarTecla);

  /* clic en zona vacía: avanzar (no en controles) */
  escenario.addEventListener("click", (e) => {
    if (e.target.closest("button, input, a, label, select, textarea, canvas, .demo, .crono, .ruleta, [data-demo], .noclic")) return;
    if (e.clientX < innerWidth * 0.2) anterior(); else siguiente();
  });
  addEventListener("hashchange", () => { const n = parseInt(location.hash.slice(1), 10); if (n && n - 1 !== actual) mostrar(n - 1, 0); });

  /* ---------- componentes comunes ---------- */
  // Cronómetro de actividad: <div class="crono" data-min="4"></div>
  let audioCtx = null;
  function pitido() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.35, 0.7].forEach((d) => {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
        g.gain.setValueAtTime(0.0001, audioCtx.currentTime + d);
        g.gain.exponentialRampToValueAtTime(0.25, audioCtx.currentTime + d + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + d + 0.28);
        o.start(audioCtx.currentTime + d); o.stop(audioCtx.currentTime + d + 0.3);
      });
    } catch (e) {}
  }
  window.pitido = pitido;
  document.querySelectorAll(".crono").forEach((c) => {
    const min = +c.dataset.min || 3, totalS = min * 60, R = 64, L = 2 * Math.PI * R;
    c.innerHTML = `<svg viewBox="0 0 150 150"><circle class="fondo-c" cx="75" cy="75" r="${R}"/><circle class="arco" cx="75" cy="75" r="${R}" stroke-dasharray="${L}" stroke-dashoffset="0"/></svg>
      <div><span class="t">${String(min).padStart(2, "0")}:00</span><span class="ayuda-c">clic: iniciar / pausar · doble clic: reiniciar</span></div>`;
    let resto = totalS, timer = null;
    const arco = c.querySelector(".arco"), t = c.querySelector(".t");
    const pinta = () => {
      t.textContent = `${String(Math.floor(resto / 60)).padStart(2, "0")}:${String(resto % 60).padStart(2, "0")}`;
      arco.style.strokeDashoffset = L * (1 - resto / totalS);
    };
    c.addEventListener("click", () => {
      if (timer) { clearInterval(timer); timer = null; return; }
      if (resto <= 0) return;
      timer = setInterval(() => { resto--; pinta(); if (resto <= 0) { clearInterval(timer); timer = null; c.classList.add("fin"); pitido(); } }, 1000);
    });
    c.addEventListener("dblclick", () => { clearInterval(timer); timer = null; resto = totalS; c.classList.remove("fin"); pinta(); });
  });

  // Participantes (compartido por la tabla de presentaciones y la ruleta)
  window.Participantes = {
    clave: "bnq-participantes",
    leer() { try { return JSON.parse(localStorage.getItem(this.clave)) || []; } catch (e) { return []; } },
    guardar(l) { localStorage.setItem(this.clave, JSON.stringify(l)); document.dispatchEvent(new CustomEvent("participantes")); },
  };

  // Ruleta: <div class="ruleta"></div>
  document.querySelectorAll(".ruleta").forEach((r) => {
    r.innerHTML = `<div class="nombre">¿Quién empieza?</div>
      <div class="fila"><button class="btn lleno">🎲 dar la palabra</button><button class="btn peq reset">reiniciar ronda</button></div>
      <div class="quedan"></div>`;
    const nom = r.querySelector(".nombre"), quedan = r.querySelector(".quedan");
    let usados = new Set();
    const lista = () => Participantes.leer().map((p) => p.nombre).filter(Boolean);
    const info = () => { const l = lista(); quedan.textContent = l.length ? `quedan ${l.filter((x) => !usados.has(x)).length} de ${l.length}` : "Añade participantes en la diapositiva de presentaciones"; };
    r.querySelector(".lleno").onclick = () => {
      const l = lista().filter((x) => !usados.has(x));
      if (!l.length) { nom.textContent = "¡Ronda completa!"; return; }
      let k = 0;
      const giro = setInterval(() => {
        nom.textContent = l[Math.floor(Math.random() * l.length)];
        if (++k > 14) { clearInterval(giro); const e = l[Math.floor(Math.random() * l.length)]; nom.textContent = e; usados.add(e); info(); }
      }, 70);
    };
    r.querySelector(".reset").onclick = () => { usados = new Set(); nom.textContent = "¿Quién empieza?"; info(); };
    document.addEventListener("participantes", info);
    info();
  });

  /* ---------- arranque ---------- */
  const h = parseInt(location.hash.slice(1), 10);
  // ?todo muestra todos los fragmentos (útil para revisar maquetación)
  mostrar(h ? h - 1 : 0, /[?&]todo/.test(location.search) ? "todos" : 0);
})();
