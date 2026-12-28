#!/usr/bin/env python3
"""Generate app/font-perspective.js — Perspective+ public glyph atlas.

Clean-room: glyph shapes from Noto Sans (Condensed) SemiBold outlines
(SIL OFL 1.1, licenses/OFL-1.1.txt), rasterized once at master cap
height with 4-bit alpha, packed base64. Advances are NOT taken from
the font: pen advance comes from the measured ADV rows in
app/perspective.js (guide-figure metrics), so layout is unchanged.
No proprietary font/glyphs are embedded; this replaces the squeezed
system-font (Arial Narrow fallback) path in the public build.
"""
import base64, json
from PIL import Image, ImageDraw, ImageFont

MASTER_CAP = 44  # px cap height in atlas; drawn scaled to role size
FAMILIES = {
    "cond": "/usr/share/fonts/truetype/noto/NotoSans-CondensedSemiBold.ttf",
    "reg": "/usr/share/fonts/truetype/noto/NotoSans-SemiBold.ttf",
}
CHARS = [chr(c) for c in range(32, 127)] + list("°Δ✓→←↑↓◆●▲▼↔·—–−×÷≤≥")

def render(path):
    # Find font size giving MASTER_CAP cap height via 'H' ink.
    lo, hi = 10, 200
    for _ in range(24):
        mid = (lo + hi) / 2
        f = ImageFont.truetype(path, int(mid))
        im = Image.new("L", (200, 200), 0)
        ImageDraw.Draw(im).text((20, 20), "H", font=f, fill=255)
        h = im.getbbox()[3] - im.getbbox()[1]
        if h < MASTER_CAP: lo = mid
        else: hi = mid
    font = ImageFont.truetype(path, int(round((lo + hi) / 2)))
    # Baseline/cap-top reference from H.
    im = Image.new("L", (300, 300), 0)
    ImageDraw.Draw(im).text((40, 40), "H", font=font, fill=255)
    cap_top = im.getbbox()[1]
    glyphs = {}
    for ch in CHARS:
        if ch == " ":
            glyphs[ch] = [0, 0, 0, 0, ""]
            continue
        im = Image.new("L", (300, 300), 0)
        ImageDraw.Draw(im).text((40, 40), ch, font=font, fill=255)
        bbox = im.getbbox()
        if not bbox:
            glyphs[ch] = [0, 0, 0, 0, ""]
            continue
        ink = im.crop(bbox)
        # Bearing: ink left relative to pen origin (40).
        bearing = bbox[0] - 40
        top = bbox[1] - cap_top
        px = list(ink.getdata())
        nib = bytearray()
        for i in range(0, len(px), 2):
            a = px[i] >> 4
            b = (px[i + 1] >> 4) if i + 1 < len(px) else 0
            nib.append((a << 4) | b)
        glyphs[ch] = [ink.width, ink.height, bearing, top,
                      base64.b64encode(bytes(nib)).decode()]
    return glyphs

data = {fam: render(p) for fam, p in FAMILIES.items()}
out = (
    '"use strict";\n'
    "// Perspective+ public glyph atlas: original rasterization of Noto\n"
    "// Sans / Noto Sans Condensed SemiBold (SIL OFL 1.1,\n"
    "// licenses/OFL-1.1.txt) by tools/generate-perspective-font.py.\n"
    "// Master cap 44px, 4-bit alpha packed base64; glyph = [w,h,\n"
    "// bearing,top,data]. Pen advances come from measured ADV rows in\n"
    "// perspective.js, not from this font. No proprietary assets.\n"
    f"const PERSP_FONT_CAP={MASTER_CAP};\n"
    "const PERSP_FONT=" + json.dumps(data, ensure_ascii=False,
                                      separators=(",", ":")) + ";\n"
)
open("app/font-perspective.js", "w").write(out)
print("wrote app/font-perspective.js", len(out))
