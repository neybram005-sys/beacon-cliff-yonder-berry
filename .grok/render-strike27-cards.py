#!/usr/bin/env python3
"""Original STRIKE 27 share cards. Graphic key art, exact type, exact pixels."""

from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path("/workspace/.grok")
SANS_ITALIC = "/usr/share/fonts/truetype/liberation/LiberationSansNarrow-BoldItalic.ttf"
SANS_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"

BG = np.array([7, 9, 12], dtype=np.float32)
LIME = (214, 255, 63)
TEAL = (14, 143, 120)
EMBER = (255, 90, 54)
CREAM = (244, 241, 234)
INK = (7, 9, 12)


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


def lerp(a, b, t):
    return a * (1 - t) + b * t


def sky(w: int, h: int, horizon: float) -> np.ndarray:
    y = np.linspace(0, 1, h, dtype=np.float32)
    top = np.array([5, 7, 10], dtype=np.float32)
    mid = np.array([10, 22, 22], dtype=np.float32)
    low = np.array([6, 16, 14], dtype=np.float32)
    t_up = np.clip(y / horizon, 0, 1)
    t_dn = np.clip((y - horizon) / (1 - horizon), 0, 1)
    upper = lerp(top, mid, t_up[:, None])
    lower = lerp(mid, low, t_dn[:, None])
    col = np.where((y < horizon)[:, None], upper, lower)
    return np.broadcast_to(col[:, None, :], (h, w, 3)).copy()


def add_glow(arr: np.ndarray, cx: float, cy: float, radius: float, color, strength: float, power: float = 2.0):
    h, w, _ = arr.shape
    # Local window so a full-frame mesh is unnecessary.
    x0 = max(0, int(cx - radius))
    x1 = min(w, int(cx + radius) + 1)
    y0 = max(0, int(cy - radius))
    y1 = min(h, int(cy + radius) + 1)
    if x1 <= x0 or y1 <= y0:
        return
    yy, xx = np.ogrid[y0:y1, x0:x1]
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / radius
    a = np.clip(1 - d, 0, 1) ** power * strength
    col = np.array(color, dtype=np.float32)
    arr[y0:y1, x0:x1] = arr[y0:y1, x0:x1] * (1 - a[..., None]) + col * a[..., None]


def vignette(arr: np.ndarray, amount: float = 0.55):
    h, w, _ = arr.shape
    yy, xx = np.mgrid[0:h, 0:w]
    dx = (xx - w / 2) / (w / 2)
    dy = (yy - h / 2) / (h / 2)
    v = np.clip(1 - amount * (dx ** 2 * 0.65 + dy ** 2), 0.42, 1)
    arr *= v[..., None]


def to_image(arr: np.ndarray) -> Image.Image:
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")


def tracked_width(text: str, face: ImageFont.FreeTypeFont, tracking: float) -> float:
    if not text:
        return 0
    widths = [face.getbbox(ch)[2] - face.getbbox(ch)[0] for ch in text]
    return sum(widths) + tracking * (len(text) - 1)


def draw_tracked(
    draw: ImageDraw.ImageDraw,
    text: str,
    face: ImageFont.FreeTypeFont,
    cx: float,
    cy: float,
    fill,
    tracking: float,
    stroke_width: int = 0,
    stroke_fill=None,
) -> tuple[float, float, float, float]:
    widths = [face.getbbox(ch)[2] - face.getbbox(ch)[0] for ch in text]
    total = sum(widths) + tracking * (max(len(text) - 1, 0))
    ascent, descent = face.getmetrics()
    x = cx - total / 2
    top = cy - ascent / 2
    bottom = cy + descent
    for ch, w in zip(text, widths):
        draw.text(
            (x, cy),
            ch,
            font=face,
            fill=fill,
            stroke_width=stroke_width,
            stroke_fill=stroke_fill,
            anchor="lm",
        )
        x += w + tracking
    left = cx - total / 2
    right = cx + total / 2
    return (left, top, right, bottom)


def fit_tracked(text: str, path: str, target: float, tracking_em: float, start: int) -> tuple[ImageFont.FreeTypeFont, float]:
    size = start
    face = font(path, size)
    tracking = tracking_em * size
    width = tracked_width(text, face, tracking)
    # Scale once from the measured width. Narrow italic is linear enough.
    if width <= 0:
        return face, tracking
    size = max(8, int(size * target / width))
    face = font(path, size)
    tracking = tracking_em * size
    return face, tracking


def quad(p0, p1, p2, n: int):
    pts = []
    for i in range(n):
        t = i / (n - 1)
        u = 1 - t
        x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0]
        y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]
        pts.append((x, y))
    return pts


def paint_trail(base: Image.Image, pts, color, r0: float, r1: float, a0: int, a1: int):
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    n = len(pts)
    for i, (x, y) in enumerate(pts):
        t = i / (n - 1)
        r = r0 + (r1 - r0) * t
        a = int(a0 + (a1 - a0) * t)
        draw.ellipse((x - r, y - r, x + r, y + r), fill=(*color, a))
    base.alpha_composite(overlay)


def paint_polygon(base: Image.Image, pts, fill):
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    ImageDraw.Draw(overlay).polygon(pts, fill=fill)
    base.alpha_composite(overlay)


def pitch_edges(y, y0, y1, back, front):
    t = (y - y0) / (y1 - y0)
    xl = back[0] + (front[0] - back[0]) * t
    xr = back[1] + (front[1] - back[1]) * t
    return xl, xr


def draw_pitch(base: Image.Image, box):
    """box: y0, y1, back (xl, xr), front (xl, xr) in pixels."""
    w, h = base.size
    y0, y1, back, front = box
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    bands = 10
    for i in range(bands):
        ya = y0 + (y1 - y0) * i / bands
        yb = y0 + (y1 - y0) * (i + 1) / bands
        a_l, a_r = pitch_edges(ya, y0, y1, back, front)
        b_l, b_r = pitch_edges(yb, y0, y1, back, front)
        shade = (11, 46, 38, 235) if i % 2 == 0 else (7, 32, 27, 235)
        draw.polygon([(a_l, ya), (a_r, ya), (b_r, yb), (b_l, yb)], fill=shade)
    # Touchlines and halfway line.
    line = (*LIME, 150)
    bl, br = pitch_edges(y0, y0, y1, back, front)
    fl, fr = pitch_edges(y1, y0, y1, back, front)
    draw.line([(bl, y0), (br, y0), (fr, y1), (fl, y1), (bl, y0)], fill=line, width=max(2, w // 600))
    my = (y0 + y1) * 0.46
    ml, mr = pitch_edges(my, y0, y1, back, front)
    draw.line([(ml, my), (mr, my)], fill=line, width=max(2, w // 700))
    # Perspective center circle: a wide ellipse sitting on the halfway line.
    cx = (ml + mr) / 2
    rx = (mr - ml) * 0.16
    ry = (y1 - y0) * 0.09
    draw.ellipse((cx - rx, my - ry, cx + rx, my + ry * 0.55), outline=line, width=max(2, w // 700))
    base.alpha_composite(overlay)


def shade(color, factor: float):
    return tuple(max(0, min(255, int(c * factor))) for c in color)


def draw_player(base: Image.Image, x: float, y: float, s: float, color, alpha: int = 255):
    """Running cloth-kit figure. y is the ground line under the feet. Faces right.
    Shirt is the kit colour; shorts and socks are separate cloth, no crest or number.
    """
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    shirt = (*color, alpha)
    shorts = (*shade(color, 0.55), alpha)
    sock = (*shade(color, 0.82), alpha)
    skin = (232, 196, 168, alpha)
    limb = max(4, int(s * 0.15))

    def P(px, py):
        return (x + px * s, y - py * s)

    hip = P(0.02, 0.52)
    # Socks and boots, then shorts over the hips.
    draw.line([hip, P(0.22, 0.32), P(0.62, 0.04)], fill=sock, width=limb, joint="curve")
    draw.line([hip, P(-0.22, 0.30), P(-0.48, 0.02)], fill=sock, width=limb, joint="curve")
    draw.ellipse([*P(0.50, 0.08), *P(0.74, -0.02)], fill=(20, 22, 24, alpha))
    draw.ellipse([*P(-0.58, 0.07), *P(-0.36, -0.02)], fill=(20, 22, 24, alpha))
    draw.polygon(
        [P(-0.22, 0.50), P(0.26, 0.52), P(0.20, 0.28), P(-0.18, 0.28)],
        fill=shorts,
    )
    # Shirt torso and a bent arm. Plain cloth — no badge.
    draw.polygon(
        [P(-0.16, 0.50), P(0.22, 0.52), P(0.18, 0.96), P(-0.10, 0.98)],
        fill=shirt,
    )
    draw.line([P(0.04, 0.86), P(-0.22, 0.66), P(-0.06, 0.46)], fill=shirt, width=int(limb * 0.9), joint="curve")
    hx, hy = P(0.16, 1.12)
    hr = s * 0.145
    draw.ellipse((hx - hr, hy - hr, hx + hr, hy + hr), fill=skin)
    base.alpha_composite(overlay)


def draw_camera(base: Image.Image, x: float, y: float, s: float, face: int = 1):
    """High-contrast sideline broadcast camera. (x, y) is the body centre."""
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    cream = (244, 241, 234, 255)
    ink = (12, 16, 20, 255)
    bw, bh = 1.7 * s, 0.95 * s
    sign = 1 if face >= 0 else -1
    bx0 = x - bw / 2
    by0 = y - bh / 2
    # Tripod, light so it reads on the grass.
    foot_y = y + 1.85 * s
    d.line([(x, y + bh * 0.35), (x - 0.85 * s, foot_y)], fill=cream, width=max(4, int(s * 0.11)))
    d.line([(x, y + bh * 0.35), (x + 0.7 * s, foot_y)], fill=cream, width=max(4, int(s * 0.11)))
    d.line([(x - 0.15 * s, y + bh * 0.45), (x + 0.05 * s, foot_y)], fill=(180, 176, 166, 255), width=max(3, int(s * 0.08)))
    # Body.
    d.rounded_rectangle((bx0, by0, bx0 + bw, by0 + bh), radius=max(6, s * 0.14), fill=cream)
    d.rounded_rectangle((bx0 + 0.08 * s, by0 + 0.1 * s, bx0 + bw - 0.08 * s, by0 + bh - 0.1 * s), radius=max(4, s * 0.08), outline=ink, width=max(2, int(s * 0.04)))
    # Top handle / viewfinder.
    d.rounded_rectangle((x - 0.28 * s, by0 - 0.22 * s, x + 0.34 * s, by0 + 0.06 * s), radius=max(3, s * 0.06), fill=ink)
    # Ember tally.
    d.ellipse((bx0 + 0.16 * s, by0 + 0.16 * s, bx0 + 0.40 * s, by0 + 0.40 * s), fill=(*EMBER, 255))
    # Lens barrel pointing along `face`.
    barrel_w, barrel_h = 0.95 * s, 0.72 * s
    if sign > 0:
        lx0 = bx0 + bw - 0.12 * s
    else:
        lx0 = bx0 - barrel_w + 0.12 * s
    ly0 = y - barrel_h / 2
    d.rounded_rectangle((lx0, ly0, lx0 + barrel_w, ly0 + barrel_h), radius=barrel_h / 2, fill=(20, 90, 78, 255))
    cx = lx0 + barrel_w - barrel_h / 2 if sign > 0 else lx0 + barrel_h / 2
    cy = y
    r = barrel_h * 0.46
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=ink)
    d.ellipse((cx - r * 0.55, cy - r * 0.55, cx + r * 0.55, cy + r * 0.55), outline=(*LIME, 255), width=max(2, int(s * 0.06)))
    d.ellipse((cx - r * 0.45, cy - r * 0.5, cx - r * 0.15, cy - r * 0.2), fill=(*LIME, 230))
    base.alpha_composite(overlay)


def draw_ball(base: Image.Image, cx: float, cy: float, r: float):
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    # Soft contact shadow.
    draw.ellipse((cx - r * 0.9, cy + r * 0.72, cx + r * 0.9, cy + r * 1.05), fill=(0, 0, 0, 90))
    draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(*CREAM, 255))
    # Panel seams — graphic, not a licensed ball pattern.
    seam = (14, 40, 38, 210)
    draw.arc((cx - r * 0.72, cy - r * 0.95, cx + r * 0.15, cy + r * 0.2), 200, 20, fill=seam, width=max(2, int(r * 0.06)))
    draw.arc((cx - r * 0.2, cy - r * 0.15, cx + r * 0.95, cy + r * 0.85), 200, 30, fill=seam, width=max(2, int(r * 0.06)))
    draw.line([(cx - r * 0.15, cy - r * 0.55), (cx + r * 0.45, cy + r * 0.15)], fill=seam, width=max(2, int(r * 0.05)))
    # Lime kiss-light on the upper left.
    draw.arc((cx - r * 0.78, cy - r * 0.78, cx + r * 0.1, cy + r * 0.1), 200, 330, fill=(*LIME, 180), width=max(2, int(r * 0.07)))
    base.alpha_composite(overlay)


def draw_lockup(
    base: Image.Image,
    cx: float,
    cy: float,
    target_width: float,
    stroke: int,
    include_tag: bool = True,
) -> dict:
    face, tracking = fit_tracked("STRIKE", SANS_ITALIC, target_width, 0.04, 200)
    # "27" is two glyphs; match the STRIKE cap height rather than the full width.
    num = font(SANS_ITALIC, int(face.size * 0.92))
    num_tracking = 0.02 * num.size
    gap = face.size * 0.06
    bar_h = max(3, face.size // 28)
    ascent, _ = face.getmetrics()
    nascent, _ = num.getmetrics()
    block_h = ascent + gap + bar_h + gap + nascent
    # cy is the vertical center of the whole lockup.
    strike_cy = cy - block_h / 2 + ascent / 2
    sw = tracked_width("STRIKE", face, tracking)
    nw = tracked_width("27", num, num_tracking)
    plate_w = max(sw, nw) + face.size * 0.55
    plate_top = cy - block_h / 2 - face.size * 0.16
    plate_bot = cy + block_h / 2 + face.size * 0.08
    scrim = Image.new("RGBA", base.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(scrim)
    extra = face.size * (0.42 if include_tag else 0.08)
    sd.ellipse(
        (cx - plate_w * 0.62, plate_top - face.size * 0.08, cx + plate_w * 0.62, plate_bot + extra),
        fill=(7, 9, 12, 160),
    )
    scrim = scrim.filter(ImageFilter.GaussianBlur(radius=max(8, face.size * 0.14)))
    base.alpha_composite(scrim)
    draw = ImageDraw.Draw(base)
    sbox = draw_tracked(draw, "STRIKE", face, cx, strike_cy, CREAM, tracking, stroke, LIME)
    bar_y = sbox[3] + gap
    bar_w = nw * 0.72
    draw.rectangle((cx - bar_w / 2, bar_y, cx + bar_w / 2, bar_y + bar_h), fill=LIME)
    ncy = bar_y + bar_h + gap + nascent / 2
    nbox = draw_tracked(draw, "27", num, cx, ncy, CREAM, num_tracking, stroke, (14, 143, 120))
    tbox = nbox
    if include_tag:
        tag_size = max(12, int(face.size * 0.16))
        tag_face = font(SANS_BOLD, tag_size)
        tag_tracking = tag_size * 0.42
        tag_cy = nbox[3] + tag_size * 0.95
        tbox = draw_tracked(draw, "NIGHT LEAGUE", tag_face, cx, tag_cy, LIME, tag_tracking, 0, None)
    return {"strike": sbox, "num": nbox, "tag": tbox, "face": face.size}


def corner_marks(base: Image.Image, inset: int, length: int, color, width: int):
    draw = ImageDraw.Draw(base)
    w, h = base.size
    pts = [
        (inset, inset, inset + length, inset, inset, inset + length),
        (w - inset, inset, w - inset - length, inset, w - inset, inset + length),
        (inset, h - inset, inset + length, h - inset, inset, h - inset - length),
        (w - inset, h - inset, w - inset - length, h - inset, w - inset, h - inset - length),
    ]
    for x, y, x2, y2, x3, y3 in pts:
        draw.line([(x, y), (x2, y2)], fill=color, width=width)
        draw.line([(x, y), (x3, y3)], fill=color, width=width)


def build_og() -> Image.Image:
    w, h = 2400, 1260
    arr = sky(w, h, 0.62)
    # Floodlight blooms.
    for cx, cy, r, col, st in (
        (420, 150, 520, (230, 245, 210), 0.55),
        (1200, 90, 640, (214, 255, 190), 0.42),
        (1980, 170, 500, (255, 170, 120), 0.28),
        (1680, 980, 700, (20, 90, 70), 0.35),
    ):
        add_glow(arr, cx, cy, r, col, st, 2.2)
    vignette(arr, 0.62)
    im = to_image(arr).convert("RGBA")

    # Stand band.
    paint_polygon(im, [(180, 700), (2220, 700), (2400, 860), (0, 860)], (4, 8, 10, 180))
    # Light cones.
    paint_polygon(im, [(420, 80), (180, 820), (760, 820)], (214, 255, 200, 26))
    paint_polygon(im, [(1200, 40), (860, 840), (1540, 840)], (244, 241, 234, 22))
    paint_polygon(im, [(1980, 100), (1680, 820), (2320, 780)], (255, 90, 54, 30))

    draw_pitch(im, (760, 1180, (520, 1880), (-80, 2480)))

    # Curve trail, then ball. Trail sits under the lockup, ending at the ball.
    trail = quad((360, 1100), (980, 1040), (1980, 920), 90)
    paint_trail(im, trail, LIME, 8, 26, 0, 170)
    # Ember kiss at the start of the curve.
    paint_trail(im, trail[:18], EMBER, 4, 10, 0, 120)

    draw_player(im, 720, 1120, 200, TEAL)
    draw_player(im, 1760, 1040, 110, EMBER, alpha=230)
    draw_ball(im, 1980, 900, 104)

    # Lamp heads.
    lamps = ImageDraw.Draw(im)
    for cx, cy in ((420, 150), (1200, 96), (1980, 168)):
        lamps.rounded_rectangle((cx - 46, cy - 16, cx + 46, cy + 16), radius=8, fill=(244, 241, 234, 230))
        lamps.rectangle((cx - 4, cy + 16, cx + 4, cy + 70), fill=(20, 24, 22, 220))

    boxes = draw_lockup(im, 1200, 640, 1320, stroke=4)
    corner_marks(im, 54, 46, LIME, 4)
    # Foreground sideline camera, below the lockup, lens aimed at the pitch.
    draw_camera(im, 280, 1080, 150, face=1)
    rgb = im.convert("RGB")
    rgb = rgb.resize((1200, 630), Image.Resampling.LANCZOS)
    # Scale boxes from 2x to 1x for the gate.
    boxes = {k: tuple(v / 2 for v in box) if k != "face" else box / 2 for k, box in boxes.items()}
    return rgb, boxes


def build_banner() -> Image.Image:
    w, h = 2400, 528
    arr = sky(w, h, 0.55)
    add_glow(arr, 360, 40, 380, (220, 245, 200), 0.6, 2.0)
    add_glow(arr, 1500, 60, 460, (214, 255, 180), 0.28, 2.0)
    add_glow(arr, 2100, 180, 420, (255, 120, 70), 0.34, 1.8)
    add_glow(arr, 1750, 420, 360, (12, 80, 64), 0.4, 2.0)
    vignette(arr, 0.4)
    im = to_image(arr).convert("RGBA")
    paint_polygon(im, [(900, 250), (2400, 230), (2400, 360), (700, 340)], (4, 8, 10, 160))
    paint_polygon(im, [(1500, 20), (1320, 470), (1880, 470)], (244, 241, 234, 18))
    paint_polygon(im, [(2140, 30), (1880, 470), (2460, 420)], (255, 90, 54, 36))
    draw_pitch(im, (300, 500, (980, 2100), (620, 2500)))
    trail = quad((1280, 430), (1680, 300), (2140, 250), 70)
    paint_trail(im, trail, LIME, 6, 18, 0, 180)
    draw_player(im, 1480, 460, 140, TEAL)
    draw_ball(im, 1860, 230, 64)
    lamps = ImageDraw.Draw(im)
    for cx, cy in ((360, 48), (1500, 36)):
        lamps.rounded_rectangle((cx - 36, cy - 12, cx + 36, cy + 12), radius=6, fill=(244, 241, 234, 230))
    # Lockup in the left half, sitting above the midline, clear of the bottom strip.
    boxes = draw_lockup(im, 520, 210, 560, stroke=3, include_tag=False)
    # Broadcast camera in the right foreground. Scenery only — no lettering.
    draw_camera(im, 2140, 340, 100, face=-1)
    rgb = im.convert("RGB")
    rgb = rgb.resize((1200, 264), Image.Resampling.LANCZOS)
    boxes = {k: tuple(v / 2 for v in box) if k != "face" else box / 2 for k, box in boxes.items()}
    return rgb, boxes


def assert_og(boxes, w=1200, h=630):
    for name, box in boxes.items():
        if name == "face":
            continue
        l, t, r, b = box
        assert l >= 36, (name, box)
        assert t >= 28, (name, box)
        assert r <= w - 36, (name, box)
        assert b <= h - 28, (name, box)


def assert_banner(boxes, w=1200, h=264):
    for name, box in boxes.items():
        if name == "face":
            continue
        l, t, r, b = box
        assert l >= 24, (name, box)
        assert t >= 12, (name, box)
        assert r <= w * 0.50, (name, box, "right half")
        assert b <= h * 0.80, (name, box, "bottom fifth")


def main():
    og, og_boxes = build_og()
    banner, banner_boxes = build_banner()
    assert_og(og_boxes)
    assert_banner(banner_boxes)
    og_path = ROOT / "og-raw.png"
    banner_path = ROOT / "banner-raw.png"
    og.save(og_path, "PNG")
    banner.save(banner_path, "PNG")
    print("og", og.size, {k: tuple(round(x, 1) for x in v) if k != "face" else v for k, v in og_boxes.items()})
    print("banner", banner.size, {k: tuple(round(x, 1) for x in v) if k != "face" else v for k, v in banner_boxes.items()})


if __name__ == "__main__":
    main()
