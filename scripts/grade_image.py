#!/usr/bin/env python3
# Firstdle image grading + encoding step (inc-038 pipeline; grade
# baked in per inc-039 fix1 / PLAN-V4B).
#
# Host-side build tooling, called by scripts/fetch_images.js — never
# loaded by the game. Takes a downloaded photograph and writes two
# WebP files within the adopted caps (480x360, <= MAX_BYTES):
#
#   colour: the photo crop-filled to 480x360, then the adopted light
#           grade baked in — gentle exposure normalisation
#           (autocontrast, 1% cutoff), saturation 0.88 (the adopted
#           0.85-0.9 band), contrast 1.05, a warm paper multiply at
#           7%, fine grain at 3%, and a light unsharp mask. The grade
#           lives in the files: CSS filters on 3D-flipping elements
#           flicker on mobile Safari.
#   cy:     a cyanotype variant of the graded image — its luminance
#           mapped through a blueprint duotone ramp (deep blueprint
#           shadows, blueprint midtones, pale paper-blue highlights)
#           for the card back faces.
#
# Encoding uses Pillow's libwebp binding with a quality ladder
# (80 -> 30) until the file fits the cap; nothing is written unless a
# rung fits, so a failure never clobbers an existing file. (The
# inc-038 pipeline shelled out to cwebp; cwebp 1.3.2 was lost when
# the VM was replaced and the package lock was held, and Pillow —
# already this step's dependency — encodes the same format to the
# same caps.)
#
# Usage: grade_image.py <input> <colour-out.webp> <cy-out.webp> <max-bytes>
# Prints one JSON line: {"colour": {"bytes": N, "q": Q}, "cy": {...}}
# Exits 3 when no quality rung fits the cap. Requires Pillow.

import io
import json
import sys

from PIL import Image, ImageChops, ImageEnhance, ImageFilter, ImageOps

SIZE = (480, 360)
SATURATION = 0.88
CONTRAST = 1.05
WARM_MULTIPLY = 0.07
GRAIN = 0.03
GRAIN_BLUR = 0.7
PAPER = (244, 239, 228)
CY_BLACK = "#0A2A44"
CY_MID = "#1E4A6B"
CY_WHITE = "#EAF2F8"
QUALITY_LADDER = [80, 70, 60, 50, 40, 35, 30, 25]


def grade(im):
    im = ImageOps.autocontrast(im, cutoff=1)
    im = ImageEnhance.Color(im).enhance(SATURATION)
    im = ImageEnhance.Contrast(im).enhance(CONTRAST)
    warm = Image.new("RGB", im.size, PAPER)
    im = Image.blend(im, ImageChops.multiply(im, warm), WARM_MULTIPLY)
    noise = Image.effect_noise(im.size, 28).filter(ImageFilter.GaussianBlur(GRAIN_BLUR)).convert("RGB")
    im = Image.blend(im, noise, GRAIN)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.5, percent=35, threshold=2))
    return im


def encode(im, max_bytes):
    for q in QUALITY_LADDER:
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=q, method=4)
        data = buf.getvalue()
        if len(data) <= max_bytes:
            return data, q
    return None, None


def main():
    src, colour_out, cy_out = sys.argv[1], sys.argv[2], sys.argv[3]
    max_bytes = int(sys.argv[4])
    fitted = ImageOps.fit(Image.open(src).convert("RGB"), SIZE, Image.LANCZOS)
    graded = grade(fitted)
    cy = ImageOps.colorize(graded.convert("L"), black=CY_BLACK, mid=CY_MID, white=CY_WHITE)
    colour_data, colour_q = encode(graded, max_bytes)
    cy_data, cy_q = encode(cy, max_bytes)
    if colour_data is None or cy_data is None:
        print(json.dumps({"error": "no quality rung fits the cap"}))
        sys.exit(3)
    with open(colour_out, "wb") as f:
        f.write(colour_data)
    with open(cy_out, "wb") as f:
        f.write(cy_data)
    print(json.dumps({
        "colour": {"bytes": len(colour_data), "q": colour_q},
        "cy": {"bytes": len(cy_data), "q": cy_q},
    }))


if __name__ == "__main__":
    main()
