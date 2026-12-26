"""Press Mount Everest and the Himalayas into the page, from measured heights.

From the repository root:
    python scripts/everest-relief.py --source .earth-source

The first run downloads about 160 MB into the --source folder; later runs reuse it. The pictures go
to apps/web/src/relief/. Where the heights come from, and the notice their license asks for, is
written in apps/web/src/photos/credits.txt: keep the two in step.

Nothing is drawn by hand. The page lies at the height of Everest Base Camp: whatever is higher
rises out of it, and the valleys below stay almost flat. The page's own dark is the only color;
light and shadow come from the slopes.

Requires Python 3, NumPy and Pillow 11.3 or later.
"""

import argparse
import math
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

# Copernicus DEM GLO-30: one height for every second of latitude and longitude, about 30 meters.
SOURCE = "https://copernicus-dem-30m.s3.amazonaws.com/"
NORTH, WEST = 29, 86
TILES = [
    [f"Copernicus_DSM_COG_10_N{north}_00_E{east:03}_00_DEM" for east in (86, 87)]
    for north in (28, 27)
]
SECONDS = 3600

SUMMIT = (27.9881, 86.9250)
BASE_CAMP = 5364

# Each cut: its size in pixels, the meters one pixel covers, and where the summit lies in it, from
# the left and from the top. The summit stands beside the words: on the right, or on the left where
# a page reads from the right. On a phone it stands above them.
CUTS = {
    "everest": ((2400, 1500), 15, (0.745, 0.29)),
    "everest-rtl": ((2400, 1500), 15, (0.27, 0.29)),
    "everest-small": ((1080, 1320), 14.5, (0.56, 0.18)),
}
# Where the light comes from, in degrees from the top. It follows a mouse from the upper left over
# the top to the upper right, so a phone needs the first one only.
LIGHTS = {"": -45, "-top": 0, "-right": 45}

# From the deepest shadow, which is the page's own dark, over the flat of the relief to the
# brightest edge. Words lie on the relief, so contrast.test.ts reads the brightest color from here.
COLORS = [
    (0.00, (6, 11, 19)),
    (0.22, (11, 17, 26)),
    (0.40, (19, 27, 40)),
    (0.58, (44, 56, 75)),
    (0.78, (98, 112, 134)),
    (0.88, (138, 150, 168)),
]
FLAT = 0.40
QUALITY = 72


def download(folder):
    folder.mkdir(parents=True, exist_ok=True)

    def fetch(name):
        target = folder / f"{name}.tif"
        if target.exists():
            return
        url = f"{SOURCE}{name}/{name}.tif"
        request = urllib.request.Request(url, headers={"User-Agent": "map-maker/1.0"})
        with urllib.request.urlopen(request, timeout=300) as answer:
            data = answer.read()
        if data[:4] not in (b"II*\0", b"MM\0*"):
            raise ValueError(f"{name} is not a TIFF file: {data[:80]!r}")
        target.write_bytes(data)
        print("downloaded", name)

    with ThreadPoolExecutor(4) as pool:
        list(pool.map(fetch, (name for row in TILES for name in row)))


def heights(folder):
    """Four neighboring tiles as one."""

    def tile(name):
        return np.asarray(Image.open(folder / f"{name}.tif"), dtype=np.float32)

    return np.block([[tile(name) for name in row] for row in TILES])


def frame(ground, size, meters, summit):
    """The part of the ground a picture shows, north up, with square pixels."""
    width, height = size
    down = 6371000 * math.pi / 180 / SECONDS
    across = down * math.cos(math.radians(SUMMIT[0]))
    left = (SUMMIT[1] - WEST) * SECONDS - summit[0] * width * meters / across
    top = (NORTH - SUMMIT[0]) * SECONDS - summit[1] * height * meters / down
    box = (left, top, left + width * meters / across, top + height * meters / down)
    return np.asarray(Image.fromarray(ground).resize(size, Image.Resampling.BICUBIC, box=box))


def blur(values, reach):
    """Close to a Gaussian: three running means, with the edges carried on."""
    side = max(1, round(math.sqrt(4 * reach * reach + 1)) // 2)
    for _ in range(3):
        for axis in (0, 1):
            line = np.moveaxis(values, axis, 0)
            line = np.concatenate(
                [np.repeat(line[:1], side + 1, 0), line, np.repeat(line[-1:], side, 0)]
            )
            total = np.cumsum(line, axis=0, dtype=np.float64)
            mean = (total[2 * side + 1 :] - total[: -2 * side - 1]) / (2 * side + 1)
            values = np.moveaxis(mean.astype(np.float32), 0, axis)
    return values


def median(values, reach):
    """The middle one of the values around every point."""
    side = round(reach)
    around = np.pad(values, side, mode="edge")
    height, width = values.shape
    result = np.empty_like(values)
    # In strips: every point brings its whole neighborhood along.
    for top in range(0, height, 100):
        bottom = min(height, top + 100)
        strip = np.stack(
            [
                around[top + side + y : bottom + side + y, side + x : side + x + width]
                for y in range(-side, side + 1, 2)
                for x in range(-side, side + 1, 2)
            ]
        )
        middle = len(strip) // 2
        result[top:bottom] = np.partition(strip, middle, axis=0)[middle]
    return result


def repaired(ground, meters):
    """On the steepest walls the heights around a point speak for it.

    Radar sees such walls badly, and their heights jump up and down side by side. Around a crest
    they only rise, so crests stay as they were measured.
    """
    jump = ground - median(ground, 90 / meters)
    up, down = (blur(np.maximum(way * jump, 0), 120 / meters) for way in (1, -1))
    rough = blur(np.clip(np.minimum(up, down) / 2.5 - 1, 0, 1), 60 / meters)
    return ground + rough * (blur(median(ground, 180 / meters), 60 / meters) - ground)


def rise(ground, soft=200, kept=0.3):
    """What is higher than the page rises out of it. A little of the valleys stays visible."""
    above = BASE_CAMP + soft * np.logaddexp(0, (ground - BASE_CAMP) / soft)
    return kept * ground + (1 - kept) * above


def keep_crests(across, down, meters, rounds=3, alike=0.15, reach=34):
    """Smooth the faces and keep the crests: a slope only mixes with neighbors that slope alike."""
    wide = reach / meters
    side = math.ceil(wide * 1.7)
    # np.roll brings the opposite edge in, so the edges get a margin that is cut off again.
    margin = rounds * side
    across, down = (np.pad(slope, margin, mode="edge") for slope in (across, down))
    offsets = [
        (y, x)
        for y in range(-side, side + 1)
        for x in range(-side, side + 1)
        if x * x + y * y <= side * side + 1
    ]
    for _ in range(rounds):
        sums = [np.zeros_like(across) for _ in range(3)]
        for offset in offsets:
            one, other = (np.roll(slope, offset, (0, 1)) for slope in (across, down))
            share = np.exp(((one - across) ** 2 + (other - down) ** 2) / (-2 * alike * alike))
            share *= math.exp((offset[0] ** 2 + offset[1] ** 2) / (-2 * wide * wide))
            sums[0] += one * share
            sums[1] += other * share
            sums[2] += share
        across, down = sums[0] / sums[2], sums[1] / sums[2]
    inside = slice(margin, -margin)
    return across[inside, inside], down[inside, inside]


def surface(ground, meters):
    """The direction every point of the relief faces, and how open the sky above it is."""
    relief = rise(blur(repaired(ground, meters), 20 / meters))
    down, across = np.gradient(relief, meters)
    # A low relief: steep walls are held back, so that they keep their shape.
    steep = np.hypot(across, down) + 1e-6
    held = (0.75 * np.tanh(steep / 0.75 * 0.6) / steep).astype(np.float32)
    across, down = keep_crests(across * held, down * held, meters)
    up = 1 / np.sqrt(1 + across * across + down * down)
    open_sky = sum(
        np.tanh((relief - blur(relief, reach / meters)) / (reach * 0.9)) for reach in (100, 250, 650)
    )
    return (-across * up, -down * up, up), open_sky / 3


def lit(facing, open_sky, side, steepness=44):
    """Daylight from one side, and a faint gloss where a slope mirrors it toward the reader."""
    turn, climb = math.radians(side), math.radians(steepness)
    light = (math.sin(turn) * math.cos(climb), -math.cos(turn) * math.cos(climb), math.sin(climb))
    bright = sum(a * b for a, b in zip(facing, light, strict=True))
    half = (light[0], light[1], light[2] + 1)
    length = math.sqrt(sum(part * part for part in half))
    gloss = np.clip(sum(a * b / length for a, b in zip(facing, half, strict=True)), 0, 1) ** 30
    return FLAT + bright - light[2] + 0.16 * (gloss - (half[2] / length) ** 30) + 0.10 * open_sky


def colored(values):
    steps, colors = zip(*COLORS, strict=True)
    channels = [np.interp(values, steps, [color[part] for color in colors]) for part in range(3)]
    return Image.fromarray((np.stack(channels, axis=-1) + 0.5).astype(np.uint8))


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--source", type=Path, default=Path(".earth-source"))
    parser.add_argument("--output", type=Path, default=Path("apps/web/src/relief"))
    options = parser.parse_args()
    download(options.source)
    options.output.mkdir(parents=True, exist_ok=True)
    ground = heights(options.source)

    def draw(name):
        size, meters, summit = CUTS[name]
        shape = surface(frame(ground, size, meters, summit), meters)
        for ending, side in LIGHTS.items():
            if name == "everest-small" and ending:
                continue
            target = options.output / f"{name}{ending}.avif"
            colored(lit(*shape, side)).save(target, quality=QUALITY, speed=3)
            print(f"{target.name}: {target.stat().st_size // 1024} KB")

    with ThreadPoolExecutor(len(CUTS)) as pool:
        list(pool.map(draw, CUTS))


if __name__ == "__main__":
    main()
