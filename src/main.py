from pathlib import Path
import random


ANCHO = 1200
ALTO = 700
COLUMNAS = 8
FILAS = 5


def crear_fondo():
    # Una semilla fija hace que el dibujo conserve la misma forma al generarse.
    azar = random.Random(12)
    nodos = []

    # Ubica las neuronas en una cuadrícula con pequeñas variaciones aleatorias.
    for fila in range(FILAS):
        for columna in range(COLUMNAS):
            x = 70 + columna * (ANCHO - 140) / (COLUMNAS - 1)
            y = 60 + fila * (ALTO - 120) / (FILAS - 1)
            x += azar.uniform(-25, 25)
            y += azar.uniform(-25, 25)
            nodos.append((x, y))

    # Conecta cada neurona con sus vecinas y anima el brillo de cada conexión.
    lineas = []
    for fila in range(FILAS):
        for columna in range(COLUMNAS):
            indice = fila * COLUMNAS + columna
            for dx, dy in ((1, 0), (0, 1), (1, 1), (-1, 1)):
                siguiente_columna = columna + dx
                siguiente_fila = fila + dy
                if siguiente_columna < 0 or siguiente_columna >= COLUMNAS:
                    continue
                if siguiente_fila >= FILAS:
                    continue

                x1, y1 = nodos[indice]
                x2, y2 = nodos[siguiente_fila * COLUMNAS + siguiente_columna]
                duracion = azar.uniform(8, 13)
                inicio = azar.uniform(-duracion, 0)
                lineas.append(
                    f'<line x1="{x1:.1f}" y1="{y1:.1f}" '
                    f'x2="{x2:.1f}" y2="{y2:.1f}" '
                    'stroke="#29c8f2" stroke-width="1" opacity=".2">'
                    f'<animate attributeName="opacity" '
                    f'values=".08;.55;.08" dur="{duracion:.1f}s" '
                    f'begin="{inicio:.1f}s" repeatCount="indefinite"/>'
                    '</line>'
                )

    # Hace que cada neurona pulse cambiando de tamaño y opacidad.
    puntos = []
    for x, y in nodos:
        duracion = azar.uniform(5, 10)
        inicio = azar.uniform(-duracion, 0)
        puntos.append(
            f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3" '
            'fill="#54dcff" opacity=".65">'
            f'<animate attributeName="r" values="2;5;2" '
            f'dur="{duracion:.1f}s" begin="{inicio:.1f}s" '
            'repeatCount="indefinite"/>'
            f'<animate attributeName="opacity" values=".35;1;.35" '
            f'dur="{duracion:.1f}s" begin="{inicio:.1f}s" '
            'repeatCount="indefinite"/>'
            '</circle>'
        )

    # Mueve la red completa lentamente para dar movimiento al fondo.
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" '
        f'viewBox="0 0 {ANCHO} {ALTO}" preserveAspectRatio="xMidYMid slice">'
        '<rect width="100%" height="100%" fill="#07162f"/>'
        '<g>'
        '<animateTransform attributeName="transform" type="translate" '
        'values="0 0; 8 -6; -4 5; 0 0" dur="24s" '
        'repeatCount="indefinite"/>'
        + ''.join(lineas) + ''.join(puntos) + '</g>'
        '</svg>'
    )
    # Guarda el SVG donde lo carga el CSS de la página de inicio.
    destino = Path(__file__).resolve().parent / "assets" / "red-neuronal.svg"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(svg, encoding="utf-8")
    print(f"Fondo animado generado en: {destino}")


if __name__ == "__main__":
    crear_fondo()