#!/usr/bin/env python3
"""Versiona las URLs de CSS y JS con un hash del contenido.

El hosting manda `cache-control: max-age=604800` (7 días) sin revalidar, así que
una URL que no cambia se queda pegada en el navegador del visitante aunque el
archivo del servidor sea nuevo. Las imágenes no sufren esto porque cada una
tiene su propio nombre; style.css y main.js sí.

Correr después de tocar el CSS o el JS, antes de commitear.
"""
import hashlib, pathlib, re, sys

RAIZ = pathlib.Path(__file__).parent

def hash_corto(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()[:8]

def main():
    versiones = {a: hash_corto(RAIZ / a) for a in ("css/style.css", "js/main.js")}
    tocados = 0
    for pagina in sorted(RAIZ.glob("*.html")):
        s = original = pagina.read_text(encoding="utf-8")
        for archivo, v in versiones.items():
            s = re.sub(rf'({re.escape(archivo)})(\?v=[0-9a-f]+)?(")', rf'\1?v={v}\3', s)
        if s != original:
            pagina.write_text(s, encoding="utf-8")
            tocados += 1
        print(f"  {pagina.name}")
    for a, v in versiones.items():
        print(f"{a} → v={v}")
    print(f"{tocados} página(s) actualizada(s)")

if __name__ == "__main__":
    sys.exit(main())
