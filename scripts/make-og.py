"""Draws public/og.png (1200x630 social preview) in the v14 style. Run: python3 scripts/make-og.py"""
import io, math, random, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont

root = Path(__file__).resolve().parent.parent
nm = root / "node_modules"
def font(woff2, size, wght=None):
    f = TTFont(str(woff2))
    if wght and "fvar" in f:
        from fontTools.varLib import instancer
        f = instancer.instantiateVariableFont(f, {"wght": wght, "opsz": 96} if any(a.axisTag == "opsz" for a in f["fvar"].axes) else {"wght": wght})
    f.flavor = None
    b = io.BytesIO(); f.save(b); b.seek(0)
    return ImageFont.truetype(b, size)

W, H = 1200, 630
img = Image.new("RGB", (W, H), "#f3f2fd")
glow = Image.new("RGB", (W, H), "#f3f2fd")
g = ImageDraw.Draw(glow)
g.ellipse((700, -120, 1400, 520), fill="#dcd8ff")
g.ellipse((-260, 360, 420, 900), fill="#ffe3d3")
img = Image.blend(img, glow.filter(ImageFilter.GaussianBlur(120)), 1)
d = ImageDraw.Draw(img)
random.seed(4)
cx, cy, R = 930, 320, 190
gold = math.pi * (3 - math.sqrt(5))
for i in range(1400):
    y = 1 - (i / 1399) * 2; r = math.sqrt(1 - y * y); th = gold * i
    x, z = math.cos(th) * r, math.sin(th) * r
    a = 0.6; x1 = x * math.cos(a) - z * math.sin(a); z1 = x * math.sin(a) + z * math.cos(a)
    t = 0.35; y2 = y * math.cos(t) - z1 * math.sin(t); z2 = y * math.sin(t) + z1 * math.cos(t)
    s = 1 / (1.9 - z2 * 0.5); px, py = cx + x1 * R * s * 1.4, cy + y2 * R * s * 1.4
    dep = (z2 + 1.2) / 2.4; mix = min(1, (x1 + 1) / 2)
    col = (int(80 + 175 * mix), int(64 + 42 * mix), int(240 - 197 * mix))
    sz = 1 + dep * 2.4
    d.ellipse((px - sz / 2, py - sz / 2, px + sz / 2, py + sz / 2), fill=col)
bric = font(nm / "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2", 74, 600)
plex = font(nm / "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2", 26)
for i, (x, y, c) in enumerate([(80, 80, "#16132b"), (104, 80, "#ff6a2b"), (80, 104, "#ff6a2b"), (104, 104, "#16132b")]):
    d.ellipse((x - 10, y - 10, x + 10, y + 10), fill=c)
d.text((128, 72), "anzeyl", font=font(nm / "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2", 34, 700), fill="#16132b")
d.text((80, 230), "Tell us the problem.", font=bric, fill="#16132b")
d.text((80, 315), "We'll build the AI.", font=bric, fill="#16132b")
d.text((80, 440), "AI software, websites and apps for every business.", font=plex, fill="#2b2b3a")
d.text((80, 478), "Courses and internships for students. HSR Layout, Bengaluru.", font=plex, fill="#55556a")
out = root / "web/public/og.png"
img.save(out, optimize=True)
print("wrote", out, out.stat().st_size, "bytes")
