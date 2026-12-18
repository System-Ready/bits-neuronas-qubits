# Bits, neuronas y qubits

Autor: **Ginés Carrascal de las Heras**

Presentación HTML para una sesión inspiracional online de 5 horas sobre IA, *machine learning* y computación cuántica: 182 diapositivas numeradas y 25 interactivos. No tiene dependencias; solo usa Google Fonts si hay conexión y, si no, tira de las fuentes del sistema.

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

Como es HTML estático, basta con subir la carpeta `presentacion/` a un repositorio y activar Pages (*Settings → Pages → Deploy from branch → main / root*).

GitHub Pages es **público** para cualquiera que tenga la URL. Para controlar cuándo la ven los alumnos:

- mantén el repositorio sin Pages hasta el día de la sesión y actívalo entonces, o
- desde un repositorio privado (requiere GitHub Pro o Team), activa Pages solo cuando quieras dar acceso.

Los datos de los participantes (tabla y ruleta) se guardan solo en el navegador de quien presenta (localStorage); no se publican.

## Copyright

© 2026 Ginés Carrascal de las Heras. Todos los derechos reservados. Queda prohibida la reproducción, distribución o modificación de este material sin autorización expresa del autor.
