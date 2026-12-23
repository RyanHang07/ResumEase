"""Rasterizes the app icon tile into favicon.ico and apple-icon.png.

Needs cairosvg and Pillow (dev only). Run after export-icon-svgs.mts:
    python3 scripts/build-icons.py
"""
import io
import pathlib

import cairosvg
from PIL import Image

root = pathlib.Path(__file__).resolve().parent.parent
tile = (root / "scripts" / ".icon-tile.svg").read_bytes()
small_tile = (root / "scripts" / ".icon-tile-small.svg").read_bytes()


def render(svg: bytes, size: int) -> Image.Image:
    png = cairosvg.svg2png(bytestring=svg, output_width=size, output_height=size)
    return Image.open(io.BytesIO(png)).convert("RGBA")


# 16 and 32 px use the heavier small cut; 48 px uses the full mark
render(tile, 48).save(
    root / "src" / "app" / "favicon.ico",
    sizes=[(16, 16), (32, 32), (48, 48)],
    append_images=[render(small_tile, 16), render(small_tile, 32)],
)
render(tile, 180).save(root / "src" / "app" / "apple-icon.png")
for name in (".icon-tile.svg", ".icon-tile-small.svg"):
    (root / "scripts" / name).unlink()
