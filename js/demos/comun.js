/* Utilidades compartidas por las demos */
window.DEMOS = window.DEMOS || {};
window.U = {
  col: { fondo: "#0c131b", linea: "#243243", texto: "#e8eef4", tenue: "#8fa1b3", cian: "#2fe0d0", magenta: "#ff3d9a", ambar: "#ffb020", verde: "#7cf06a", violeta: "#a98bff", rojo: "#ff5a5a" },
  // crea un canvas que ocupa el elemento (en px de diseño 1920×1080)
  lienzo(el, w, h) {
    const c = document.createElement("canvas");
    w = w || el.clientWidth; h = h || el.clientHeight;
    const k = 2; // supermuestreo para nitidez al escalar
    c.width = w * k; c.height = h * k; c.style.width = w + "px"; c.style.height = h + "px";
    const ctx = c.getContext("2d"); ctx.scale(k, k);
    el.appendChild(c);
    c.W = w; c.H = h;
    return { c, ctx, w, h };
  },
  // posición del ratón en coordenadas del canvas (corrige el escalado del escenario)
  raton(c, e) {
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.W, y: ((e.clientY - r.top) / r.height) * c.H };
  },
  // control deslizante con salida; devuelve el input
  slider(cont, etiqueta, min, max, paso, valor, fmt, alCambiar) {
    const l = document.createElement("label");
    l.innerHTML = `${etiqueta} <input type="range" min="${min}" max="${max}" step="${paso}" value="${valor}"><output></output>`;
    const inp = l.querySelector("input"), out = l.querySelector("output");
    const upd = () => { out.textContent = fmt ? fmt(+inp.value) : inp.value; alCambiar && alCambiar(+inp.value); };
    inp.addEventListener("input", upd);
    cont.appendChild(l);
    out.textContent = fmt ? fmt(+inp.value) : inp.value;
    return inp;
  },
  boton(cont, texto, fn, clase) {
    const b = document.createElement("button");
    b.className = "btn " + (clase || ""); b.textContent = texto; b.onclick = fn;
    cont.appendChild(b); return b;
  },
  barra(cont) { const d = document.createElement("div"); d.className = "ctl"; cont.appendChild(d); return d; },
  texto(ctx, t, x, y, o = {}) {
    ctx.font = `${o.peso || 400} ${o.tam || 22}px ${o.mono ? "JetBrains Mono, Menlo, monospace" : "Inter, Helvetica, Arial, sans-serif"}`;
    ctx.fillStyle = o.color || U.col.texto; ctx.textAlign = o.al || "left"; ctx.textBaseline = o.base || "middle";
    ctx.fillText(t, x, y);
  },
  rng(sem) { let s = sem || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); },
  gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); },
  formato(n) {
    if (!isFinite(n)) return "∞";
    if (n < 1e6) return Math.round(n).toLocaleString("es-ES");
    const e = Math.floor(Math.log10(n)); const m = n / 10 ** e;
    const sup = String(e).split("").map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]).join("");
    return `${m.toFixed(1).replace(".", ",")}·10${sup}`;
  },
  // bucle de animación que se detiene al salir de la diapositiva
  bucle(fn) {
    let id = null, vivo = false;
    const paso = (t) => { if (!vivo) return; fn(t); id = requestAnimationFrame(paso); };
    return { entrar() { if (!vivo) { vivo = true; id = requestAnimationFrame(paso); } }, salir() { vivo = false; cancelAnimationFrame(id); } };
  },
};
