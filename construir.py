#!/usr/bin/env python3
"""Une bloques/*.html dentro de plantilla.html y genera index.html."""
from pathlib import Path
import re
raiz = Path(__file__).parent
partes = [p.read_text(encoding="utf-8") for p in sorted((raiz / "bloques").glob("*.html"))]
html = (raiz / "plantilla.html").read_text(encoding="utf-8").replace("<!--DIAPOSITIVAS-->", "\n".join(partes))
(raiz / "index.html").write_text(html, encoding="utf-8")
n = len(re.findall(r'<section class="slide', html))
print(f"index.html generado: {n} diapositivas")
