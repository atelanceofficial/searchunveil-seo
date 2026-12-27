"""Press Mount Everest and the Ganges Delta into the page, from measured heights.

From the repository root:
    python scripts/earth-reliefs.py --source .earth-source

The first run downloads about 250 MB into the --source folder; later runs reuse it. The pictures go
to apps/web/src/relief/. Where the heights come from, and the notice their license asks for, is
written in apps/web/src/photos/credits.txt: keep the two in step.

Nothing is drawn by hand. The page's own dark is the only color; light and shadow come from the
slopes. At Mount Everest the page lies at the height of the Base Camp: whatever is higher rises out
of it, and the valleys below stay almost flat. In the Ganges Delta it lies at the height of the
water: the mangrove forest rises out of it, and the arms of the river run through it.

Requires Python 3, NumPy and Pillow 11.3 or later.
"""

import argparse
import math
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image

# Copernicus DEM GLO-30: one height for every second of latitude and longitude, about 30 meters.
SOURCE = "https://copernicus-dem-30m.s3.amazonaws.com/"
SECONDS = 3600


@dataclass(frozen=True)
class Place:
    """Four tiles around a point, given in degrees north and east."""

    north: int
    west: int
    point: tuple[float, float]
    quality: int

    def tiles(self):
        return [
            [f"Copernicus_DSM_COG_10_N{north}_00_E{east:03}_00_DEM" for east in self._columns()]
            for north in (self.north - 1, self.north - 2)
        ]

    def _columns(self):
        return self.west, self.west + 1


EVEREST = Place(29, 86, (27.9881, 86.9250), quality=72)
BASE_CAMP = 5364
DELTA = Place(23, 88, (21.88, 89.2), quality=58)

# Each cut: its place, its size in pixels, the meters one pixel covers, and where the point lies in
# it, from the left and from the top. The summit stands beside the words: on the right, or on the
# left where a page reads from the right. On a phone it stands above them. The delta has no such
# center, so one cut serves both directions.
CUTS = {
    "everest": (EVEREST, (2400, 1500), 15, (0.745, 0.29)),
    "everest-rtl": (EVEREST, (2400, 1500), 15, (0.27, 0.29)),
    "everest-small": (EVEREST, (1080, 1320), 14.5, (0.56, 0.18)),
    "delta": (DELTA, (2400, 1500), 52, (0.5, 0.5)),
    "delta-small": (DELTA, (1080, 1320), 36, (0.5, 0.3)),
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
        list(pool.map(fetch, (tile for p in (EVEREST, DELTA) for row in p.tiles() for tile in row)))


def heights(folder, place):
    """The four tiles of a place as one."""

    def tile(name):
        return np.asarray(Image.open(folder / f"{name}.tif"), dtype=np.float32)

    return np.block([[tile(name) for name in row] for row in place.tiles()])


def frame(ground, place, size, meters, at):
    """The part of the ground a picture shows, north up, with square pixels."""
    width, height = size
    down = 6371000 * math.pi / 180 / SECONDS
    across = down * math.cos(math.radians(place.point[0]))
    left = (place.point[1] - place.west) * SECONDS - at[0] * width * meters / across
    top = (place.north - place.point[0]) * SECONDS - at[1] * height * meters / down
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


def slopes(relief, meters, steepest, gain=1.0):
    """How the relief rises toward the right and toward the bottom.

    A low relief: steep walls are held back, so that they keep their shape.
    """
    down, across = np.gradient(relief, meters)
    steep = np.hypot(across, down) + 1e-6
    held = (steepest * np.tanh(steep / steepest * gain) / steep).astype(np.float32)
    return across * held, down * held


def facing(across, down):
    """The direction every point faces: to the right, to the bottom and up to the reader."""
    up = 1 / np.sqrt(1 + across * across + down * down)
    return -across * up, -down * up, up


def mountains(ground, meters):
    """Where every point of the relief faces, and its own tone: lighter under the open sky."""
    relief = rise(blur(repaired(ground, meters), 20 / meters))
    across, down = keep_crests(*slopes(relief, meters, steepest=0.75, gain=0.6), meters)
    open_sky = sum(
        np.tanh((relief - blur(relief, reach / meters)) / (reach * 0.9)) for reach in (100, 250, 650)
    )
    return facing(across, down), 0.10 * (open_sky / 3)


def forest(ground, meters):
    """The same for the delta. The water keeps the page's own dark, the forest rises out of it.

    The trees are only some five to fifteen meters high. The relief makes the banks a step that
    rounds off toward the wide arms, and raises the crowns eight times. The higher the trees,
    the lighter their tone.
    """
    trees = np.clip(ground, 0, 16)
    land = blur(np.clip((trees - 0.3) / 1.6, 0, 1), 40 / meters)
    relief = 125 * blur(land, 60 / meters) + 155 * blur(land, 730 / meters)
    relief += 8 * blur(trees, 70 / meters)
    height = np.clip(blur(trees, 50 / meters) / 14, 0, 1)
    shadow = np.clip(blur(land, 310 / meters) - land, 0, 1)
    tone = (0.28 + 0.26 * height) * land - 0.34 - 0.10 * shadow
    return facing(*slopes(relief, meters, steepest=1.0)), tone


def lit(faces, tone, side, steepness=44):
    """Daylight from one side, and a faint gloss where a slope mirrors it toward the reader."""
    turn, climb = math.radians(side), math.radians(steepness)
    light = (math.sin(turn) * math.cos(climb), -math.cos(turn) * math.cos(climb), math.sin(climb))
    bright = sum(a * b for a, b in zip(faces, light, strict=True))
    half = (light[0], light[1], light[2] + 1)
    length = math.sqrt(sum(part * part for part in half))
    gloss = np.clip(sum(a * b / length for a, b in zip(faces, half, strict=True)), 0, 1) ** 30
    return FLAT + bright - light[2] + 0.16 * (gloss - (half[2] / length) ** 30) + tone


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
    ground = {place: heights(options.source, place) for place in (EVEREST, DELTA)}
    surface = {EVEREST: mountains, DELTA: forest}

    def draw(name):
        place, size, meters, at = CUTS[name]
        shape = surface[place](frame(ground[place], place, size, meters, at), meters)
        for ending, side in LIGHTS.items():
            if name.endswith("-small") and ending:
                continue
            target = options.output / f"{name}{ending}.avif"
            colored(lit(*shape, side)).save(target, quality=place.quality, speed=3)
            print(f"{target.name}: {target.stat().st_size // 1024} KB")

    with ThreadPoolExecutor(len(CUTS)) as pool:
        list(pool.map(draw, CUTS))


if __name__ == "__main__":
    main()
