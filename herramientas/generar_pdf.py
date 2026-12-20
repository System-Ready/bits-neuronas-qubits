#!/usr/bin/env python3
"""Genera bits-neuronas-qubits.pdf a partir de index.html.

Hace una captura 1920×1080 de cada diapositiva con Chrome sin interfaz
(todos los fragmentos visibles, demos en su estado inicial), la comprime
a JPEG con `sips` (macOS) y une las imágenes en un PDF imprimiendo con
Chrome una página HTML auxiliar.

Uso:  python3 herramientas/generar_pdf.py [--calidad 70] [--salida ruta.pdf]
Requisitos: Google Chrome (o CHROME=/ruta/al/binario) y macOS (sips).
"""
import argparse, os, re, shutil, subprocess, sys, tempfile, pathlib
from concurrent.futures import ThreadPoolExecutor

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")

def chrome(*args):
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=1", "--allow-file-access-from-files", *args],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120, check=False)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--calidad", type=int, default=70, help="calidad JPEG (1-100)")
    ap.add_argument("--salida", default=str(RAIZ / "bits-neuronas-qubits.pdf"))
    ap.add_argument("--hilos", type=int, default=4)
    a = ap.parse_args()

    html = (RAIZ / "index.html").read_text(encoding="utf-8")
    total = len(re.findall(r'<section class="slide', html))
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="bnq-pdf-"))
    url = (RAIZ / "index.html").as_uri()

    def captura(n):
        png, jpg = tmp / f"{n:03d}.png", tmp / f"{n:03d}.jpg"
        for _ in range(3):
            chrome("--window-size=1920,1080", "--virtual-time-budget=2500",
                   f"--screenshot={png}", f"{url}?todo#{n}")
            if png.exists() and png.stat().st_size > 10_000: break
        subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", str(a.calidad),
                        str(png), "--out", str(jpg)], stdout=subprocess.DEVNULL, check=True)
        png.unlink()
        print(f"\r  {n}/{total}", end="", flush=True)

    print(f"Capturando {total} diapositivas…")
    with ThreadPoolExecutor(a.hilos) as ex:
        list(ex.map(captura, range(1, total + 1)))
    print()

    pags = "\n".join(f'<img src="{n:03d}.jpg">' for n in range(1, total + 1))
    (tmp / "pdf.html").write_text(f"""<!doctype html><meta charset="utf-8"><style>
@page {{ size: 1920px 1080px; margin: 0 }} html,body {{ margin:0; background:#000 }}
img {{ display:block; width:1920px; height:1080px; page-break-after: always; break-after: page }}
</style>{pags}""", encoding="utf-8")
    salida = pathlib.Path(a.salida).resolve()
    chrome("--no-pdf-header-footer", f"--print-to-pdf={salida}", (tmp / "pdf.html").as_uri())
    shutil.rmtree(tmp)
    if not salida.exists(): sys.exit("No se generó el PDF")
    print(f"PDF: {salida} ({salida.stat().st_size/1e6:.1f} MB, {total} páginas)")

if __name__ == "__main__":
    main()
