# Mantenimiento

Notas para editar y publicar la presentación.

## Uso

Abre `index.html` en Chrome o Edge. Pulsa **?** para ver los atajos y **N** para abrir las notas del ponente. El guion completo está en `notas/guion.md`.

## Estructura

```
index.html          ← generado: no lo edites a mano
plantilla.html      ← esqueleto (CSS y scripts)
bloques/NN_*.html   ← contenido, un archivo por bloque
construir.py        ← une los bloques en index.html
css/estilo.css
js/motor.js         ← navegación, numeración, notas, reloj, cronómetros, ruleta
js/demos/*.js       ← interactivos (comun, ml, complejidad, cuantica)
img/libros/         ← ilustraciones de los libros (comprimidas)
img/generadas/      ← portadas opcionales (ver prompts_imagenes.md)
notas/              ← guion y fuentes
```

Después de editar un bloque, ejecuta `python3 construir.py`.

- **Fragmentos**: los elementos con la clase `f` aparecen uno a uno.
- **Notas del ponente**: cada diapositiva las lleva dentro de `<aside class="notas">`.
- **Revisión**: con `index.html?todo#N` se ven todos los fragmentos a la vez.

## Publicar en GitHub Pages

Está publicada desde este repositorio con Pages (*Settings → Pages → Deploy from branch → main / root*).

GitHub Pages es **público** para cualquiera que tenga la URL. Para controlar cuándo la ven los alumnos:

- mantén el repositorio sin Pages hasta el día de la sesión y actívalo entonces, o
- desde un repositorio privado (requiere GitHub Pro o Team), activa Pages solo cuando quieras dar acceso.

Los datos de los participantes (tabla y ruleta) se guardan solo en el navegador de quien presenta (localStorage); no se publican.

## Versión PDF

```
python3 herramientas/generar_pdf.py            # → bits-neuronas-qubits.pdf (~36 MB)
python3 herramientas/generar_pdf.py --calidad 55   # más ligero
```

Captura cada diapositiva con Chrome sin interfaz, con todos los fragmentos visibles y las demos en su estado inicial; tarda unos 3 minutos. Necesita macOS (usa `sips`) y Google Chrome. El PDF no se versiona: se publica como recurso de una *release*:

```
gh release create vX.Y bits-neuronas-qubits.pdf --title "…" --notes "…"
```
