#!/usr/bin/env python3
"""Generate optimized WebP images, editorial app icons, and splash screens for JAPAN LIFE.

- Converts existing assets/*.jpg into .webp siblings WITHOUT deleting any .jpg originals.
- Draws a crisp 4x-supersampled geometric Torii gate + rising sun emblem (zero font/tofu risk).
- Outputs PWA icons, Android mipmap legacy & adaptive icons, iOS opaque RGB AppIcons + Contents.json,
  and light/dark splash screens matching the JAPAN LIFE editorial palette.
"""

from __future__ import annotations

import json
import math
import os
from pathlib import Path
from typing import Optional

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets"
ICONS_DIR = ASSETS_DIR / "icons"
SPLASH_DIR = ASSETS_DIR / "splash"
ANDROID_RES_DIR = ROOT / "android" / "app" / "src" / "main" / "res"
IOS_APPICON_DIR = ROOT / "ios" / "App" / "App" / "Assets.xcassets" / "AppIcon.appiconset"
IOS_XCASSETS_DIR = ROOT / "ios" / "App" / "App" / "Assets.xcassets"

# JAPAN LIFE editorial palette (matches css/styles.css)
TORII_TOP = (206, 65, 48)        # Slightly luminous warm vermilion top
TORII_BASE = (196, 58, 43)       # #C43A2B primary Torii Vermilion
TORII_BOTTOM = (164, 42, 30)     # Deep vermilion editorial warmth bottom
CREAM = (250, 248, 245, 255)     # #FAF8F5 Warm Washi Paper
CREAM_RGB = (250, 248, 245)      # #FAF8F5
INK_DARK_RGB = (21, 19, 17)      # #151311 dark theme background
INK_TEXT_RGB = (28, 26, 23)      # #1C1A17 Sumi Ink
MUTED_LIGHT_RGB = (112, 104, 94) # #70685E
MUTED_DARK_RGB = (168, 159, 148) # Warm muted ink for dark splash
SUN_LIGHT = (250, 248, 245, 44)  # Soft translucent sun disc inside emblem
BORDER_SUBTLE = (255, 255, 255, 28)

WEBP_SPECS = [
    ("hero_japan_life.jpg", "hero_japan_life.webp", 1400, 80),
    ("course_jlpt.jpg", "course_jlpt.webp", 960, 80),
    ("course_life_tokyo.jpg", "course_life_tokyo.webp", 960, 80),
    ("course_tokutei.jpg", "course_tokutei.webp", 960, 80),
]

ANDROID_MIPMAPS = {
    "mipmap-mdpi": (48, 108),
    "mipmap-hdpi": (72, 162),
    "mipmap-xhdpi": (96, 216),
    "mipmap-xxhdpi": (144, 324),
    "mipmap-xxxhdpi": (192, 432),
}

IOS_ICON_SPECS = [
    # iPhone
    {"filename": "AppIcon-20@2x.png", "idiom": "iphone", "scale": "2x", "size": "20x20", "px": 40},
    {"filename": "AppIcon-20@3x.png", "idiom": "iphone", "scale": "3x", "size": "20x20", "px": 60},
    {"filename": "AppIcon-29@2x.png", "idiom": "iphone", "scale": "2x", "size": "29x29", "px": 58},
    {"filename": "AppIcon-29@3x.png", "idiom": "iphone", "scale": "3x", "size": "29x29", "px": 87},
    {"filename": "AppIcon-40@2x.png", "idiom": "iphone", "scale": "2x", "size": "40x40", "px": 80},
    {"filename": "AppIcon-40@3x.png", "idiom": "iphone", "scale": "3x", "size": "40x40", "px": 120},
    {"filename": "AppIcon-60@2x.png", "idiom": "iphone", "scale": "2x", "size": "60x60", "px": 120},
    {"filename": "AppIcon-60@3x.png", "idiom": "iphone", "scale": "3x", "size": "60x60", "px": 180},
    # iPad
    {"filename": "AppIcon-20.png", "idiom": "ipad", "scale": "1x", "size": "20x20", "px": 20},
    {"filename": "AppIcon-20@2x.png", "idiom": "ipad", "scale": "2x", "size": "20x20", "px": 40},
    {"filename": "AppIcon-29.png", "idiom": "ipad", "scale": "1x", "size": "29x29", "px": 29},
    {"filename": "AppIcon-29@2x.png", "idiom": "ipad", "scale": "2x", "size": "29x29", "px": 58},
    {"filename": "AppIcon-40.png", "idiom": "ipad", "scale": "1x", "size": "40x40", "px": 40},
    {"filename": "AppIcon-40@2x.png", "idiom": "ipad", "scale": "2x", "size": "40x40", "px": 80},
    {"filename": "AppIcon-76.png", "idiom": "ipad", "scale": "1x", "size": "76x76", "px": 76},
    {"filename": "AppIcon-76@2x.png", "idiom": "ipad", "scale": "2x", "size": "76x76", "px": 152},
    {"filename": "AppIcon-83.5@2x.png", "idiom": "ipad", "scale": "2x", "size": "83.5x83.5", "px": 167},
    # App Store Marketing (opaque 1024x1024 RGB, zero alpha)
    {"filename": "AppIcon-1024.png", "idiom": "ios-marketing", "scale": "1x", "size": "1024x1024", "px": 1024},
]


def ensure_dirs() -> None:
    ICONS_DIR.mkdir(parents=True, exist_ok=True)
    SPLASH_DIR.mkdir(parents=True, exist_ok=True)
    for folder in ANDROID_MIPMAPS:
        (ANDROID_RES_DIR / folder).mkdir(parents=True, exist_ok=True)
    IOS_APPICON_DIR.mkdir(parents=True, exist_ok=True)


def convert_webp_images() -> list[tuple[str, int, int, tuple[int, int], tuple[int, int]]]:
    results = []
    for src_name, dst_name, max_w, quality in WEBP_SPECS:
        src = ASSETS_DIR / src_name
        dst = ASSETS_DIR / dst_name
        if not src.exists():
            raise FileNotFoundError(f"Missing original asset: {src}")
        orig_bytes = src.stat().st_size
        with Image.open(src) as im:
            orig_size = im.size
            rgb = im.convert("RGB")
            if rgb.width > max_w:
                new_h = round(rgb.height * (max_w / rgb.width))
                rgb = rgb.resize((max_w, new_h), Image.Resampling.LANCZOS)
            new_size = rgb.size
            rgb.save(dst, format="WEBP", quality=quality, method=6)
        new_bytes = dst.stat().st_size
        results.append((src_name, orig_bytes, new_bytes, orig_size, new_size))
    return results


def make_gradient_background(size: int) -> Image.Image:
    """Create a subtle vertical/radial warm Torii vermilion background."""
    bg = Image.new("RGBA", (size, size), (*TORII_BASE, 255))
    # Build a smooth vertical gradient strip and resize horizontally for speed
    strip = Image.new("RGBA", (1, size))
    for y in range(size):
        t = y / max(1, size - 1)
        # Smooth ease
        e = t * t * (3 - 2 * t)
        r = round(TORII_TOP[0] * (1 - e) + TORII_BOTTOM[0] * e)
        g = round(TORII_TOP[1] * (1 - e) + TORII_BOTTOM[1] * e)
        b = round(TORII_TOP[2] * (1 - e) + TORII_BOTTOM[2] * e)
        strip.putpixel((0, y), (r, g, b, 255))
    bg = strip.resize((size, size), Image.Resampling.BILINEAR)

    # Smooth warm upper glow (Gaussian-blurred to avoid concentric banding)
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    cx, cy = size * 0.5, size * 0.34
    rad = size * 0.44
    gd.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), fill=(255, 200, 175, 42))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=size * 0.20))
    return Image.alpha_composite(bg, glow)


def draw_torii_emblem(canvas_size: int, scale: float = 0.62, y_offset: float = 0.01) -> Image.Image:
    """Render crisp geometric Myojin Torii gate + rising sun disc on transparent RGBA layer.

    Drawn purely with vector polygon coordinates (4x supersampled by callers) so there is zero
    dependency on system fonts and zero tofu/missing-glyph risk.
    """
    layer = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)

    cx = canvas_size * 0.5
    cy = canvas_size * (0.5 + y_offset)
    u = canvas_size * scale  # unit box for emblem

    # 1. Soft rising sun disc behind the Torii gate
    sun_r = u * 0.31
    sun_cy = cy - u * 0.04
    draw.ellipse(
        (cx - sun_r, sun_cy - sun_r, cx + sun_r, sun_cy + sun_r),
        fill=SUN_LIGHT,
    )

    # 2. Subtle hairline outer stamp ring for editorial Hanko balance
    ring_r = u * 0.46
    ring_w = max(2, round(u * 0.012))
    draw.ellipse(
        (cx - ring_r, cy - ring_r, cx + ring_r, cy + ring_r),
        outline=(250, 248, 245, 52),
        width=ring_w,
    )

    # 3. Torii gate geometry (in normalized coordinates relative to u)
    # Upper curved lintel (kasagi)
    kasagi_half_w = 0.42 * u
    kasagi_center_top = cy - 0.245 * u
    kasagi_center_bot = cy - 0.168 * u
    tip_lift = 0.064 * u
    samples = 36

    top_pts = []
    bot_pts = []
    for i in range(samples + 1):
        nx = -1.0 + 2.0 * (i / samples)
        curve = (abs(nx) ** 2.35) * tip_lift
        x = cx + nx * kasagi_half_w
        # Slight widening taper towards the upturned tips
        thickness = (kasagi_center_bot - kasagi_center_top) * (1.0 - 0.16 * (nx ** 2))
        y_top = kasagi_center_top - curve
        y_bot = y_top + thickness
        top_pts.append((x, y_top))
        bot_pts.append((x, y_bot))

    draw.polygon(top_pts + list(reversed(bot_pts)), fill=CREAM)

    # Secondary sub-lintel (shimagi) right beneath kasagi center
    shimagi_half = 0.39 * u
    shimagi_top = kasagi_center_bot - 0.008 * u
    shimagi_bot = kasagi_center_bot + 0.044 * u
    draw.rounded_rectangle(
        (cx - shimagi_half, shimagi_top, cx + shimagi_half, shimagi_bot),
        radius=max(2, round(0.014 * u)),
        fill=CREAM,
    )

    # Lower horizontal tie beam (nuki)
    nuki_half = 0.365 * u
    nuki_top = cy - 0.032 * u
    nuki_bot = cy + 0.028 * u
    draw.rounded_rectangle(
        (cx - nuki_half, nuki_top, cx + nuki_half, nuki_bot),
        radius=max(2, round(0.012 * u)),
        fill=CREAM,
    )

    # Central plaque / tablet (gakuzuka) connecting shimagi and nuki
    plaque_hw = 0.046 * u
    draw.rounded_rectangle(
        (cx - plaque_hw, shimagi_bot - 0.01 * u, cx + plaque_hw, nuki_top + 0.01 * u),
        radius=max(1, round(0.01 * u)),
        fill=CREAM,
    )

    # Two slightly inward-angled pillars (hashira) with clean plinth feet (nemaki)
    pillar_top_y = shimagi_bot - 0.012 * u
    pillar_bot_y = cy + 0.345 * u
    top_center_x = 0.205 * u
    bot_center_x = 0.228 * u
    pillar_top_hw = 0.038 * u
    pillar_bot_hw = 0.046 * u

    for sign in (-1, 1):
        tx = cx + sign * top_center_x
        bx = cx + sign * bot_center_x
        poly = [
            (tx - pillar_top_hw, pillar_top_y),
            (tx + pillar_top_hw, pillar_top_y),
            (bx + pillar_bot_hw, pillar_bot_y),
            (bx - pillar_bot_hw, pillar_bot_y),
        ]
        draw.polygon(poly, fill=CREAM)

        # Clean base plinth (nemaki)
        base_hw = pillar_bot_hw * 1.32
        base_top = pillar_bot_y - 0.048 * u
        draw.rounded_rectangle(
            (bx - base_hw, base_top, bx + base_hw, pillar_bot_y + 0.012 * u),
            radius=max(1, round(0.012 * u)),
            fill=CREAM,
        )

    # Minimalist crisp horizon bar grounding the Torii
    horizon_hw = 0.33 * u
    horizon_top = pillar_bot_y + 0.036 * u
    horizon_bot = horizon_top + 0.024 * u
    draw.rounded_rectangle(
        (cx - horizon_hw, horizon_top, cx + horizon_hw, horizon_bot),
        radius=max(1, round(0.012 * u)),
        fill=(250, 248, 245, 195),
    )

    return layer


def render_icon(size: int, *, rounded: bool = False, circle: bool = False, emblem_scale: float = 0.72) -> Image.Image:
    """Render an icon at 4x supersampling and downsample with Lanczos."""
    hi = max(size * 4, 512)
    base = make_gradient_background(hi)
    emblem = draw_torii_emblem(hi, scale=emblem_scale, y_offset=0.0)
    combined = Image.alpha_composite(base, emblem)

    if rounded or circle:
        mask = Image.new("L", (hi, hi), 0)
        md = ImageDraw.Draw(mask)
        if circle:
            inset = round(hi * 0.02)
            md.ellipse((inset, inset, hi - inset, hi - inset), fill=255)
        else:
            radius = round(hi * 0.22)
            md.rounded_rectangle((0, 0, hi - 1, hi - 1), radius=radius, fill=255)
            # Hairline inner highlight for editorial crispness
            border_layer = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
            bd = ImageDraw.Draw(border_layer)
            bd.rounded_rectangle(
                (round(hi * 0.012), round(hi * 0.012), hi - round(hi * 0.012), hi - round(hi * 0.012)),
                radius=round(radius * 0.94),
                outline=BORDER_SUBTLE,
                width=max(2, round(hi * 0.012)),
            )
            combined = Image.alpha_composite(combined, border_layer)
        out = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
        out.paste(combined, (0, 0), mask)
        return out.resize((size, size), Image.Resampling.LANCZOS)

    # Full-bleed opaque RGB (required for iOS App Store icon & maskable icon)
    return combined.convert("RGB").resize((size, size), Image.Resampling.LANCZOS)


def render_adaptive_foreground(size: int) -> Image.Image:
    """Android adaptive icon foreground (66dp/108dp safe zone -> ~0.56 scale)."""
    hi = max(size * 4, 432)
    layer = draw_torii_emblem(hi, scale=0.56, y_offset=0.0)
    return layer.resize((size, size), Image.Resampling.LANCZOS)


def load_font(paths: list[str], size: int, index: int = 0) -> Optional[ImageFont.FreeTypeFont]:
    for p in paths:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size=size, index=index)
            except Exception:
                try:
                    return ImageFont.truetype(p, size=size)
                except Exception:
                    continue
    return None


def find_jp_font_index(ttc_path: str) -> int:
    if not os.path.exists(ttc_path):
        return 0
    for idx in range(10):
        try:
            f = ImageFont.truetype(ttc_path, size=24, index=idx)
            family, style = f.getname()
            if "JP" in family or "JP" in style:
                return idx
        except Exception:
            break
    return 0


def render_splash(width: int, height: int, dark: bool) -> Image.Image:
    bg_rgb = INK_DARK_RGB if dark else CREAM_RGB
    fg_rgb = CREAM_RGB if dark else INK_TEXT_RGB
    muted_rgb = MUTED_DARK_RGB if dark else MUTED_LIGHT_RGB
    accent_ring = (196, 58, 43, 38 if dark else 26)
    corner_accent = (196, 58, 43, 24 if dark else 18)

    img = Image.new("RGBA", (width, height), (*bg_rgb, 255))

    cx = width // 2
    cy = int(height * 0.44)

    # Alpha-composited 2x-supersampled whisper-soft editorial sun halos & hairline accents
    overlay_hi = Image.new("RGBA", (width * 2, height * 2), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay_hi)
    hcx, hcy = cx * 2, cy * 2
    # Very gentle radial sun wash behind icon
    wash = Image.new("RGBA", (width * 2, height * 2), (0, 0, 0, 0))
    wd = ImageDraw.Draw(wash)
    wr = int(width * 0.62)
    wd.ellipse((hcx - wr, hcy - wr, hcx + wr, hcy + wr), fill=(196, 58, 43, 24 if dark else 14))
    wash = wash.filter(ImageFilter.GaussianBlur(radius=140))
    overlay_hi = Image.alpha_composite(overlay_hi, wash)
    od = ImageDraw.Draw(overlay_hi)

    for mult, alpha in ((0.44, 34 if dark else 26), (0.31, 52 if dark else 38)):
        r = int(width * 2 * mult)
        od.ellipse((hcx - r, hcy - r, hcx + r, hcy + r), outline=(196, 58, 43, alpha), width=4)

    # Subtle top & bottom framing accent lines
    line_w = int(width * 0.10) * 2
    od.rounded_rectangle((hcx - line_w, 336, hcx + line_w, 344), radius=4, fill=(196, 58, 43, 120 if dark else 95))
    od.rounded_rectangle((hcx - 88, (height - 176) * 2, hcx + 88, (height - 172) * 2), radius=4, fill=(196, 58, 43, 110 if dark else 85))

    img = Image.alpha_composite(img, overlay_hi.resize((width, height), Image.Resampling.LANCZOS))

    # Centered rounded app icon with soft Gaussian-blurred drop shadow
    icon_size = 264
    shadow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    ix = cx - icon_size // 2
    iy = cy - icon_size // 2
    shadow_alpha = 115 if dark else 48
    sd.rounded_rectangle(
        (ix + 10, iy + 22, ix + icon_size - 10, iy + icon_size + 22),
        radius=58,
        fill=(0, 0, 0, shadow_alpha),
    )
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=22))
    img = Image.alpha_composite(img, shadow)

    icon_img = render_icon(icon_size, rounded=True, emblem_scale=0.72)
    img.alpha_composite(icon_img, (ix, iy))

    # Crisp editorial wordmark & Japanese tagline (with safe font fallback)
    latin_font = load_font(
        [
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        ],
        size=64,
    )
    sub_font_path = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
    jp_idx = find_jp_font_index(sub_font_path)
    jp_font = load_font([sub_font_path], size=32, index=jp_idx)
    caption_font = load_font(
        [
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        ],
        size=28,
    )

    draw = ImageDraw.Draw(img)
    title_y = iy + icon_size + 68
    if latin_font is not None:
        title = "JAPAN LIFE"
        # Subtle letter-spacing for refined editorial feel
        spacing = 8
        total_w = sum(draw.textlength(ch, font=latin_font) for ch in title) + spacing * (len(title) - 1)
        x_cur = cx - total_w / 2
        for ch in title:
            draw.text((x_cur, title_y), ch, fill=fg_rgb, font=latin_font)
            x_cur += draw.textlength(ch, font=latin_font) + spacing
        next_y = title_y + 92
    else:
        next_y = title_y + 20

    if jp_font is not None:
        tagline = "日本生活・日本語・学院"
        tw = draw.textlength(tagline, font=jp_font)
        draw.text((cx - tw / 2, next_y), tagline, fill=muted_rgb, font=jp_font)

    if caption_font is not None:
        ver_label = "OFFLINE-FIRST · 10 LANGUAGES"
        spacing = 3
        vw = sum(draw.textlength(ch, font=caption_font) for ch in ver_label) + spacing * (len(ver_label) - 1)
        x_cur = cx - vw / 2
        vy = height - 246
        for ch in ver_label:
            draw.text((x_cur, vy), ch, fill=muted_rgb, font=caption_font)
            x_cur += draw.textlength(ch, font=caption_font) + spacing

    return img.convert("RGB")


def generate_icons_and_splashes() -> None:
    # PWA & Web icons
    render_icon(192, rounded=True, emblem_scale=0.72).save(ICONS_DIR / "icon-192.png", "PNG", optimize=True)
    render_icon(512, rounded=True, emblem_scale=0.72).save(ICONS_DIR / "icon-512.png", "PNG", optimize=True)
    # Maskable icon: full-bleed opaque RGB with extra safe zone (0.58)
    render_icon(512, rounded=False, emblem_scale=0.58).save(ICONS_DIR / "icon-512-maskable.png", "PNG", optimize=True)
    # Apple Touch Icon: opaque RGB 180x180
    render_icon(180, rounded=False, emblem_scale=0.70).save(ICONS_DIR / "apple-touch-icon.png", "PNG", optimize=True)
    # Favicon 32x32
    render_icon(32, rounded=True, emblem_scale=0.78).save(ICONS_DIR / "favicon-32.png", "PNG", optimize=True)

    # Android mipmap launcher icons
    for folder, (legacy_px, fg_px) in ANDROID_MIPMAPS.items():
        out_dir = ANDROID_RES_DIR / folder
        render_icon(legacy_px, rounded=True, emblem_scale=0.72).save(out_dir / "ic_launcher.png", "PNG", optimize=True)
        render_icon(legacy_px, circle=True, emblem_scale=0.66).save(out_dir / "ic_launcher_round.png", "PNG", optimize=True)
        render_adaptive_foreground(fg_px).save(out_dir / "ic_launcher_foreground.png", "PNG", optimize=True)

    # iOS AppIcon.appiconset — ALL opaque RGB PNGs (NO alpha channel!)
    rendered_cache: dict[int, Image.Image] = {}
    contents_images = []
    for spec in IOS_ICON_SPECS:
        px = spec["px"]
        if px not in rendered_cache:
            rendered_cache[px] = render_icon(px, rounded=False, emblem_scale=0.70).convert("RGB")
        target_path = IOS_APPICON_DIR / spec["filename"]
        if not target_path.exists():
            rendered_cache[px].save(target_path, "PNG", optimize=True)
        contents_images.append(
            {
                "filename": spec["filename"],
                "idiom": spec["idiom"],
                "scale": spec["scale"],
                "size": spec["size"],
            }
        )

    # Validate zero alpha channel on every generated iOS icon
    for fn in sorted({s["filename"] for s in IOS_ICON_SPECS}):
        p = IOS_APPICON_DIR / fn
        with Image.open(p) as im:
            if im.mode != "RGB":
                raise RuntimeError(f"iOS icon {p} has mode {im.mode}, expected opaque RGB")

    # Root Assets.xcassets/Contents.json
    root_contents = {"info": {"author": "xcode", "version": 1}}
    (IOS_XCASSETS_DIR / "Contents.json").write_text(json.dumps(root_contents, indent=2) + "\n", encoding="utf-8")

    appicon_contents = {
        "images": contents_images,
        "info": {"author": "xcode", "version": 1},
    }
    (IOS_APPICON_DIR / "Contents.json").write_text(json.dumps(appicon_contents, indent=2) + "\n", encoding="utf-8")

    # Splash screens (1284x2778 portrait light & dark)
    render_splash(1284, 2778, dark=False).save(SPLASH_DIR / "splash-light.png", "PNG", optimize=True)
    render_splash(1284, 2778, dark=True).save(SPLASH_DIR / "splash-dark.png", "PNG", optimize=True)


def main() -> None:
    ensure_dirs()
    # Clean any stale icon files before re-rendering iOS icons
    for old_png in IOS_APPICON_DIR.glob("*.png"):
        old_png.unlink()

    webp_results = convert_webp_images()
    generate_icons_and_splashes()

    print("=== WebP Optimization Results ===")
    total_orig = 0
    total_new = 0
    for name, orig_b, new_b, orig_wh, new_wh in webp_results:
        total_orig += orig_b
        total_new += new_b
        pct = (1 - new_b / orig_b) * 100
        print(
            f"  {name}: {orig_wh[0]}x{orig_wh[1]} ({orig_b:,} B) -> "
            f"{name.replace('.jpg', '.webp')}: {new_wh[0]}x{new_wh[1]} ({new_b:,} B) [{pct:.1f}% smaller]"
        )
    total_pct = (1 - total_new / total_orig) * 100 if total_orig else 0.0
    print(f"  TOTAL: {total_orig:,} B -> {total_new:,} B ({total_pct:.1f}% reduction)")

    # Confirm all original JPGs still exist
    for src_name, *_ in webp_results:
        assert (ASSETS_DIR / src_name).exists(), f"Original JPG disappeared: {src_name}"

    print("\n=== Generated Icons & Splash Screens ===")
    for folder in (ICONS_DIR, SPLASH_DIR, IOS_APPICON_DIR):
        files = sorted(folder.iterdir())
        print(f"  {folder.relative_to(ROOT)}: {len(files)} files")
    android_count = sum(len(list((ANDROID_RES_DIR / m).glob("*.png"))) for m in ANDROID_MIPMAPS)
    print(f"  android/app/src/main/res/mipmap-*: {android_count} PNG files")


if __name__ == "__main__":
    main()
