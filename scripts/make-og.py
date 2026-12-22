"""Draws public/og.png (1200x630 social preview) in the v14 style. Run: python3 scripts/make-og.py"""
import math, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

root = Path(__file__).resolve().parent.parent
nm = root / "node_modules"
def font(woff2, size, wght=None):
    f = ImageFont.truetype(str(woff2), size)  # Pillow's own FreeType reads woff2, so no fonttools or brotli needed
    if wght:
        f.set_variation_by_axes([{b"Weight": wght}.get(a["name"], a["default"]) for a in f.get_variation_axes()])
    return f

W, H = 1200, 630
img = Image.new("RGB", (W, H), "#f9f3f6")
glow = Image.new("RGB", (W, H), "#f9f3f6")
g = ImageDraw.Draw(glow)
g.ellipse((700, -120, 1400, 520), fill="#e4ccd9")
g.ellipse((-260, 360, 420, 900), fill="#e8d6e0")
img = Image.blend(img, glow.filter(ImageFilter.GaussianBlur(120)), 1)
d = ImageDraw.Draw(img)
random.seed(4)
cx, cy, R = 1000, 300, 175
gold = math.pi * (3 - math.sqrt(5))
for i in range(1400):
    y = 1 - (i / 1399) * 2; r = math.sqrt(1 - y * y); th = gold * i
    x, z = math.cos(th) * r, math.sin(th) * r
    a = 0.6; x1 = x * math.cos(a) - z * math.sin(a); z1 = x * math.sin(a) + z * math.cos(a)
    t = 0.35; y2 = y * math.cos(t) - z1 * math.sin(t); z2 = y * math.sin(t) + z1 * math.cos(t)
    s = 1 / (1.9 - z2 * 0.5); px, py = cx + x1 * R * s * 1.4, cy + y2 * R * s * 1.4
    dep = (z2 + 1.2) / 2.4; mix = min(1, (x1 + 1) / 2)
    col = (int(90 + 136 * mix), int(22 + 48 * mix), int(72 + 52 * mix))
    sz = 1 + dep * 2.4
    d.ellipse((px - sz / 2, py - sz / 2, px + sz / 2, py + sz / 2), fill=col)
bric = font(nm / "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2", 74, 600)
plex = font(nm / "@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2", 26)
logo = Image.open(root / "web/public/logo.png").convert("RGBA").resize((48, 48), Image.LANCZOS)
img.paste(logo, (80, 70), logo)
d.text((140, 72), "anzeyl", font=font(nm / "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2", 34, 700), fill="#24101c")
d.text((80, 230), "Tell us the problem.", font=bric, fill="#24101c")
d.text((80, 315), "We'll build the AI.", font=bric, fill="#24101c")
d.text((80, 440), "AI software, websites and apps for every business.", font=plex, fill="#43293a")
d.text((80, 478), "Courses and internships for students. HSR Layout, Bengaluru.", font=plex, fill="#674d5e")
out = root / "web/public/og.png"
img.save(out, optimize=True)
print("wrote", out, out.stat().st_size, "bytes")
