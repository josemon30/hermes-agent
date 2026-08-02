#!/usr/bin/env python3
"""
Genera los elementos graficos del PIPC: matrices PO/SC, organigrama de la
UIPC, pictogramas de senalizacion conforme a NOM-026-STPS / NOM-003-SEGOB,
grafica de distribucion de riesgos y diagrama de clases de fuego.

El documento de referencia incluye estos graficos; se reproducen aqui
dibujados de origen, no fotografiados, para que salgan limpios a impresion.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).parent / "gfx"
OUT.mkdir(exist_ok=True)

AZUL = (31, 56, 100)
GRIS = (89, 89, 89)
GRIS_C = (217, 217, 217)
BLANCO = (255, 255, 255)
ROJO = (192, 0, 0)
VERDE = (0, 124, 66)
AMAR = (247, 181, 0)
AZUL_S = (0, 82, 155)
NEGRO = (25, 25, 25)

NIV = ["BAJA", "MEDIA", "ALTA"]
S = 3  # supersampling


def font(sz, bold=False):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
              else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        try:
            return ImageFont.truetype(p, sz)
        except OSError:
            pass
    return ImageFont.load_default()


def ctext(d, box, txt, f, fill):
    x0, y0, x1, y1 = box
    l, t, r, b = d.textbbox((0, 0), txt, font=f)
    d.text((x0 + (x1 - x0 - (r - l)) / 2 - l, y0 + (y1 - y0 - (b - t)) / 2 - t), txt, font=f, fill=fill)


def matriz(po: str, sc: str, name: str) -> None:
    """Matriz 3x3 de probabilidad contra severidad, con la celda resultante marcada."""
    W, H = 620 * S, 400 * S
    im = Image.new("RGB", (W, H), BLANCO)
    d = ImageDraw.Draw(im)
    f = font(13 * S, True)
    fs = font(12 * S)
    ft = font(11 * S, True)

    ml, mt = 150 * S, 90 * S
    cw, ch = 130 * S, 78 * S

    # rotulos de eje
    d.text((ml, 34 * S), "SEVERIDAD DE LAS CONSECUENCIAS (SC)", font=ft, fill=AZUL)
    tmp = Image.new("RGB", (300 * S, 22 * S), BLANCO)
    ImageDraw.Draw(tmp).text((0, 0), "PROBABILIDAD (PO)", font=ft, fill=AZUL)
    im.paste(tmp.rotate(90, expand=True), (18 * S, mt + 10 * S))

    pi, si = NIV.index(po), NIV.index(sc)
    for r in range(3):          # filas = probabilidad
        for c in range(3):      # columnas = severidad
            x0, y0 = ml + c * cw, mt + r * ch
            score = (r + 1) * (c + 1)
            if score >= 6:
                base = (250, 214, 214)
            elif score >= 3:
                base = (253, 240, 205)
            else:
                base = (223, 240, 226)
            hit = (r == pi and c == si)
            d.rectangle([x0, y0, x0 + cw, y0 + ch], fill=base,
                        outline=AZUL if hit else GRIS_C, width=(4 if hit else 2) * S)
            if hit:
                d.rectangle([x0 + 7 * S, y0 + 7 * S, x0 + cw - 7 * S, y0 + ch - 7 * S],
                            outline=AZUL, width=2 * S)
                ctext(d, (x0, y0, x0 + cw, y0 + ch), "✕", font(30 * S, True), AZUL)

    for c in range(3):
        ctext(d, (ml + c * cw, mt - 34 * S, ml + (c + 1) * cw, mt - 6 * S), NIV[c], f, AZUL)
    for r in range(3):
        ctext(d, (ml - 140 * S, mt + r * ch, ml - 12 * S, mt + (r + 1) * ch), NIV[r], f, AZUL)

    y = mt + 3 * ch + 26 * S
    for i, (lbl, col) in enumerate([("Riesgo bajo", (223, 240, 226)),
                                    ("Riesgo medio", (253, 240, 205)),
                                    ("Riesgo alto", (250, 214, 214))]):
        x = ml + i * 140 * S
        d.rectangle([x, y, x + 26 * S, y + 22 * S], fill=col, outline=GRIS_C, width=2 * S)
        d.text((x + 34 * S, y + 3 * S), lbl, font=fs, fill=GRIS)

    im.resize((W // S, H // S), Image.LANCZOS).save(OUT / name)


def organigrama() -> None:
    W, H = 900 * S, 560 * S
    im = Image.new("RGB", (W, H), BLANCO)
    d = ImageDraw.Draw(im)
    fb = font(14 * S, True)
    fn = font(12 * S)

    def caja(cx, cy, w, h, t1, t2=None, fill=AZUL, fg=BLANCO):
        x0, y0 = cx - w // 2, cy - h // 2
        d.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=8 * S, fill=fill, outline=AZUL, width=2 * S)
        if t2:
            ctext(d, (x0, y0 + 6 * S, x0 + w, y0 + h // 2 + 4 * S), t1, fb, fg)
            ctext(d, (x0, y0 + h // 2, x0 + w, y0 + h - 6 * S), t2, fn, fg)
        else:
            ctext(d, (x0, y0, x0 + w, y0 + h), t1, fb, fg)
        return (cx, y0, cx, y0 + h)

    cx = W // 2
    caja(cx, 55 * S, 420 * S, 70 * S, "RESPONSABLE DEL INMUEBLE", "Titular o representante designado")
    d.line([cx, 90 * S, cx, 125 * S], fill=AZUL, width=3 * S)
    caja(cx, 160 * S, 420 * S, 70 * S, "COORDINADOR GENERAL DE LA UIPC", "Suplente designado")
    d.line([cx, 195 * S, cx, 230 * S], fill=AZUL, width=3 * S)
    caja(cx, 265 * S, 340 * S, 60 * S, "JEFE DE BRIGADAS")
    d.line([cx, 295 * S, cx, 340 * S], fill=AZUL, width=3 * S)

    brig = ["Prevención y\ncombate de\nincendios", "Evacuación", "Primeros\nauxilios", "Búsqueda\ny rescate", "Comunicación"]
    n = len(brig)
    bw, gap = 150 * S, 22 * S
    total = n * bw + (n - 1) * gap
    x0 = (W - total) // 2
    d.line([x0 + bw // 2, 340 * S, x0 + total - bw // 2, 340 * S], fill=AZUL, width=3 * S)
    for i, b in enumerate(brig):
        bx = x0 + i * (bw + gap) + bw // 2
        d.line([bx, 340 * S, bx, 375 * S], fill=AZUL, width=3 * S)
        y0 = 375 * S
        d.rounded_rectangle([bx - bw // 2, y0, bx + bw // 2, y0 + 120 * S], radius=8 * S,
                            fill=(238, 242, 249), outline=AZUL, width=2 * S)
        lines = b.split("\n")
        lh = 22 * S
        sy = y0 + (120 * S - len(lines) * lh) // 2
        for j, ln in enumerate(lines):
            ctext(d, (bx - bw // 2, sy + j * lh, bx + bw // 2, sy + (j + 1) * lh), ln, fn, AZUL)

    im.resize((W // S, H // S), Image.LANCZOS).save(OUT / "organigrama.png")


def señal(kind: str, name: str) -> None:
    """Pictogramas de seguridad conforme a la geometria y color normalizados."""
    W = 240 * S
    im = Image.new("RGB", (W, W), BLANCO)
    d = ImageDraw.Draw(im)
    m = 20 * S

    if kind in ("salida", "ruta", "botiquin", "reunion"):
        d.rectangle([m, m + 30 * S, W - m, W - m - 30 * S], fill=VERDE)
        c = BLANCO
        if kind == "salida":
            d.rectangle([W - 92 * S, 78 * S, W - 58 * S, W - 78 * S], outline=c, width=5 * S)
            d.ellipse([70 * S, 92 * S, 92 * S, 114 * S], fill=c)
            d.line([81 * S, 114 * S, 81 * S, 148 * S], fill=c, width=8 * S)
            d.line([81 * S, 148 * S, 62 * S, 176 * S], fill=c, width=8 * S)
            d.line([81 * S, 148 * S, 104 * S, 174 * S], fill=c, width=8 * S)
            d.line([81 * S, 124 * S, 112 * S, 118 * S], fill=c, width=8 * S)
        elif kind == "ruta":
            d.polygon([(148 * S, 120 * S), (196 * S, 120 * S), (196 * S, 100 * S), (226 * S, 132 * S),
                       (196 * S, 164 * S), (196 * S, 144 * S), (148 * S, 144 * S)], fill=c)
            d.ellipse([44 * S, 92 * S, 66 * S, 114 * S], fill=c)
            d.line([55 * S, 114 * S, 55 * S, 148 * S], fill=c, width=8 * S)
            d.line([55 * S, 148 * S, 36 * S, 176 * S], fill=c, width=8 * S)
            d.line([55 * S, 148 * S, 78 * S, 174 * S], fill=c, width=8 * S)
        elif kind == "botiquin":
            d.rectangle([84 * S, 62 * S, 156 * S, 92 * S], fill=c)
            d.rectangle([70 * S, 92 * S, 170 * S, 178 * S], fill=c)
            d.rectangle([110 * S, 108 * S, 130 * S, 162 * S], fill=VERDE)
            d.rectangle([93 * S, 125 * S, 147 * S, 145 * S], fill=VERDE)
        else:
            d.ellipse([96 * S, 62 * S, 144 * S, 110 * S], fill=c)
            d.polygon([(120 * S, 112 * S), (170 * S, 180 * S), (70 * S, 180 * S)], fill=c)
    elif kind in ("extintor", "alarma"):
        d.rectangle([m, m + 30 * S, W - m, W - m - 30 * S], fill=ROJO)
        c = BLANCO
        if kind == "extintor":
            d.rounded_rectangle([96 * S, 82 * S, 144 * S, 180 * S], radius=10 * S, fill=c)
            d.rectangle([112 * S, 62 * S, 128 * S, 84 * S], fill=c)
            d.line([128 * S, 72 * S, 168 * S, 96 * S], fill=c, width=7 * S)
        else:
            d.ellipse([92 * S, 92 * S, 148 * S, 148 * S], fill=c)
            for r in (34, 48):
                d.arc([120 * S - r * S, 120 * S - r * S, 120 * S + r * S, 120 * S + r * S],
                      start=210, end=330, fill=c, width=6 * S)
    elif kind in ("nofumar", "noacceso"):
        d.ellipse([m, m, W - m, W - m], fill=BLANCO, outline=ROJO, width=16 * S)
        if kind == "nofumar":
            d.rectangle([66 * S, 112 * S, 160 * S, 130 * S], fill=NEGRO)
            d.rectangle([160 * S, 108 * S, 176 * S, 134 * S], fill=NEGRO)
        else:
            d.ellipse([106 * S, 66 * S, 134 * S, 94 * S], fill=NEGRO)
            d.line([120 * S, 96 * S, 120 * S, 140 * S], fill=NEGRO, width=10 * S)
            d.line([120 * S, 140 * S, 98 * S, 174 * S], fill=NEGRO, width=10 * S)
            d.line([120 * S, 140 * S, 142 * S, 174 * S], fill=NEGRO, width=10 * S)
        d.line([56 * S, 184 * S, 184 * S, 56 * S], fill=ROJO, width=16 * S)
    elif kind in ("peligro", "inflamable"):
        d.polygon([(120 * S, 30 * S), (W - 18 * S, W - 40 * S), (18 * S, W - 40 * S)], fill=AMAR, outline=NEGRO)
        if kind == "peligro":
            d.rectangle([112 * S, 96 * S, 128 * S, 152 * S], fill=NEGRO)
            d.ellipse([110 * S, 162 * S, 130 * S, 182 * S], fill=NEGRO)
        else:
            d.polygon([(120 * S, 94 * S), (142 * S, 138 * S), (130 * S, 134 * S),
                       (136 * S, 178 * S), (104 * S, 178 * S), (110 * S, 134 * S), (98 * S, 138 * S)], fill=NEGRO)
    else:  # obligacion (azul)
        d.ellipse([m, m, W - m, W - m], fill=AZUL_S)
        d.arc([76 * S, 78 * S, 164 * S, 166 * S], start=180, end=360, fill=BLANCO, width=20 * S)
        d.rectangle([76 * S, 120 * S, 164 * S, 140 * S], fill=BLANCO)

    im.resize((W // S, W // S), Image.LANCZOS).save(OUT / name)


def barras(datos, name, titulo) -> None:
    W, H = 760 * S, 380 * S
    im = Image.new("RGB", (W, H), BLANCO)
    d = ImageDraw.Draw(im)
    fb, fn = font(14 * S, True), font(12 * S)
    d.text((30 * S, 20 * S), titulo, font=fb, fill=AZUL)
    x0, y0, h = 90 * S, 90 * S, 220 * S
    mx = max(v for _, v in datos) or 1
    bw = 100 * S
    gap = 46 * S
    for i, (lbl, v) in enumerate(datos):
        bx = x0 + i * (bw + gap)
        bh = int(h * v / mx)
        col = [(250, 160, 160), (250, 214, 130), (150, 205, 165)][i % 3]
        d.rectangle([bx, y0 + h - bh, bx + bw, y0 + h], fill=col, outline=AZUL, width=2 * S)
        ctext(d, (bx, y0 + h - bh - 30 * S, bx + bw, y0 + h - bh - 4 * S), str(v), fb, AZUL)
        ctext(d, (bx, y0 + h + 8 * S, bx + bw, y0 + h + 36 * S), lbl, fn, GRIS)
    d.line([x0 - 20 * S, y0 + h, x0 + len(datos) * (bw + gap), y0 + h], fill=GRIS, width=2 * S)
    im.resize((W // S, H // S), Image.LANCZOS).save(OUT / name)


def clases_fuego() -> None:
    W, H = 820 * S, 200 * S
    im = Image.new("RGB", (W, H), BLANCO)
    d = ImageDraw.Draw(im)
    fb, fn = font(30 * S, True), font(11 * S)
    datos = [("A", "Sólidos", (0, 124, 66)), ("B", "Líquidos", (192, 0, 0)),
             ("C", "Eléctrico", (0, 82, 155)), ("D", "Metales", (247, 181, 0)), ("K", "Grasas", (90, 40, 110))]
    bw = 140 * S
    x0 = (W - (len(datos) * bw + (len(datos) - 1) * 24 * S)) // 2
    for i, (l, t, c) in enumerate(datos):
        bx = x0 + i * (bw + 24 * S)
        d.ellipse([bx + 24 * S, 24 * S, bx + bw - 24 * S, 24 * S + (bw - 48 * S)], fill=c)
        ctext(d, (bx + 24 * S, 24 * S, bx + bw - 24 * S, 24 * S + (bw - 48 * S)), l, fb, BLANCO)
        ctext(d, (bx, 160 * S, bx + bw, 188 * S), t, fn, GRIS)
    im.resize((W // S, H // S), Image.LANCZOS).save(OUT / "clases_fuego.png")


if __name__ == "__main__":
    for po in NIV:
        for sc in NIV:
            matriz(po, sc, f"m_{po}_{sc}.png")
    organigrama()
    for k, n in [("salida", "s_salida.png"), ("ruta", "s_ruta.png"), ("botiquin", "s_botiquin.png"),
                 ("reunion", "s_reunion.png"), ("extintor", "s_extintor.png"), ("alarma", "s_alarma.png"),
                 ("nofumar", "s_nofumar.png"), ("noacceso", "s_noacceso.png"), ("peligro", "s_peligro.png"),
                 ("inflamable", "s_inflamable.png"), ("obligacion", "s_obligacion.png")]:
        señal(k, n)
    clases_fuego()
    print(f"{len(list(OUT.glob('*.png')))} graficos -> {OUT.name}/")
