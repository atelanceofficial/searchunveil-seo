"""Make the maps of the Earth on the first page from NASA's own files.

From the repository root:
    python scripts/earth-pictures.py --source .earth-source

The first run downloads about 30 MB from NASA into the --source folder; later runs reuse it. The
six maps go to apps/web/src/earth/. What each file shows, and who made it, is written in
apps/web/src/photos/credits.txt: keep the two in step. Afterwards draw the still picture again
with node apps/web/scripts/earth-poster.ts.

Requires Python 3, NumPy and Pillow 11.3 or later (with AVIF).
"""

import argparse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

WIDTH, HEIGHT = 4096, 2048
Image.MAX_IMAGE_PIXELS = None

BLUE_MARBLE = "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/"
BLACK_MARBLE = (
    "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/"
    "144000/144898/BlackMarble_2016_3km.jpg"
)
# Two satellites on four days. Around the equinox both poles get some light.
DAYS = ("2025-09-18", "2025-09-20", "2025-09-22", "2025-09-24")
SHOWN = "2025-09-22"
SATELLITES = ("SNPP", "NOAA20")


def daily(satellite, day):
    return (
        "https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap"
        f"&VERSION=1.3.0&LAYERS=VIIRS_{satellite}_CorrectedReflectance_TrueColor&CRS=EPSG:4326"
        f"&BBOX=-90,-180,90,180&WIDTH={WIDTH}&HEIGHT={HEIGHT}&FORMAT=image/jpeg&TIME={day}"
    )


SOURCES = {
    "sea.jpg": BLUE_MARBLE + "bmng-base/october/world.200410.3x5400x2700.jpg",
    "land.jpg": BLUE_MARBLE
    + "bmng-topography-bathymetry/october/world.topo.bathy.200410.3x5400x2700.jpg",
    "night.jpg": BLACK_MARBLE,
    **{f"{sat}-{day}.jpg": daily(sat, day) for day in DAYS for sat in SATELLITES},
}


def download(folder):
    folder.mkdir(parents=True, exist_ok=True)

    def fetch(item):
        name, url = item
        target = folder / name
        if target.exists():
            return
        request = urllib.request.Request(url, headers={"User-Agent": "map-maker/1.0"})
        with urllib.request.urlopen(request, timeout=120) as answer:
            data = answer.read()
        if data[:2] != b"\xff\xd8":
            raise ValueError(f"{name} is not a JPEG picture: {data[:80]!r}")
        target.write_bytes(data)
        print("downloaded", name)

    with ThreadPoolExecutor(4) as pool:
        list(pool.map(fetch, SOURCES.items()))


def picture(path, how=Image.Resampling.LANCZOS):
    image = Image.open(path).convert("RGB")
    if image.size != (WIDTH, HEIGHT):
        image = image.resize((WIDTH, HEIGHT), how)
    return np.asarray(image, dtype=np.float32) / 255


def water_in(image, slope, limit):
    red, blue = image[..., 0], image[..., 2]
    share = (blue + 0.004) / (red + 0.012)
    return np.clip((share - slope) / 0.6, 0, 1) * np.clip((limit - red) / 0.08, 0, 1)


def day_map(folder):
    """Land from the map with relief. A calm sea that keeps the color of its shallow places."""
    base, land = picture(folder / "sea.jpg"), picture(folder / "land.jpg")
    water = np.maximum(water_in(base, 1.6, 0.42), water_in(land, 1.55, 0.42))[..., None]
    deep = np.array([2, 5, 20], dtype=np.float32) / 255
    shallow = np.clip(base - deep, 0, 1)
    shallow = np.minimum(shallow, np.array([0.10, 0.26, 0.30], dtype=np.float32))
    ocean = np.array([0.011, 0.043, 0.105], dtype=np.float32)
    ocean = ocean + shallow * np.array([0.45, 0.72, 0.62], dtype=np.float32)
    return Image.fromarray(bytes_of(land * (1 - water) + ocean * water))


def night_map(folder):
    """The lights alone: whatever is brighter and warmer than moonlit ground."""
    image = picture(folder / "night.jpg", Image.Resampling.BOX)
    warm = image[..., 0] * 0.55 + image[..., 1] * 0.45
    lights = np.clip(warm - image[..., 2] * 0.42 - 0.045, 0, 1) * 1.45
    return Image.fromarray((np.clip(lights, 0, 1) ** 0.8 * 255).astype(np.uint8))


def cloud_map(folder):
    """What is whiter than the clear ground beneath it, from one day's two satellites."""
    white = {
        (sat, day): picture(folder / f"{sat}-{day}.jpg").min(axis=2)
        for day in DAYS
        for sat in SATELLITES
    }
    # The second darkest of eight passes is the ground without clouds.
    clear = np.partition(np.stack(list(white.values())), 1, axis=0)[1]
    one, other = white["SNPP", SHOWN], white["NOAA20", SHOWN]
    # The satellites cross half an orbit apart, so sunlight never glitters twice on the same sea.
    both = np.minimum(one, other) * 0.8 + np.maximum(one, other) * 0.2
    room = 0.93 - clear + 1e-3
    cover = np.clip((both - clear) / room, 0, 1)
    # Fine structure comes from a single pass, so that edges stay sharp.
    fine = np.clip((one - clear) / room, 0, 1)
    cover = np.where(
        cover > 0.02, np.clip(cover * 0.72 + np.minimum(fine, cover * 1.6) * 0.28, 0, 1), cover
    )
    cover = np.clip((cover - 0.10) / 0.86, 0, 1)
    cover = cover * cover * (3 - 2 * cover) * 0.35 + cover * 0.65
    return Image.fromarray((np.clip(close_poles(cover), 0, 1) * 255).astype(np.uint8))


def close_poles(cover):
    """The satellites need daylight. Mirror the neighboring clouds over the two dark caps."""
    top = round((90 - 81.2) / 180 * HEIGHT)
    bottom = round((90 + 72.2) / 180 * HEIGHT)
    closed = cover.copy()
    for step, row in enumerate(range(top - 1, -1, -1)):
        closed[row] = np.roll(cover[top + step], step * 3)
    filled = closed.copy()
    for step, row in enumerate(range(bottom, HEIGHT)):
        filled[row] = np.roll(closed[bottom - 1 - step], step * 3)
    rows = np.arange(HEIGHT)[:, None]
    seam = np.clip(1 - np.abs(rows - top) / 14, 0, 1) + np.clip(1 - np.abs(rows - bottom) / 14, 0, 1)
    return filled * (1 - seam) + soften(filled, 3, 6) * seam


def soften(values, down, across):
    for _ in range(2):
        total = sum(np.roll(values, shift, axis=1) for shift in range(-across, across + 1))
        values = total / (2 * across + 1)
        rows = np.arange(values.shape[0])
        total = sum(
            values[np.clip(rows + shift, 0, values.shape[0] - 1)] for shift in range(-down, down + 1)
        )
        values = total / (2 * down + 1)
    return values


def bytes_of(values):
    return (np.clip(values, 0, 1) * 255 + 0.5).astype(np.uint8)


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--source", type=Path, default=Path(".earth-source"))
    parser.add_argument("--output", type=Path, default=Path("apps/web/src/earth"))
    options = parser.parse_args()
    download(options.source)
    options.output.mkdir(parents=True, exist_ok=True)
    day, night, clouds = (make(options.source) for make in (day_map, night_map, cloud_map))
    # Phones receive the small maps.
    for suffix, width, blur in (("", WIDTH, 0.6), ("-small", WIDTH // 2, 0.35)):
        size = (width, width // 2)
        for name, image, quality in (("day", day, 80), ("night", night, 60)):
            image.resize(size, Image.Resampling.LANCZOS).save(
                options.output / f"{name}{suffix}.webp", quality=quality, method=6
            )
        clouds.resize(size, Image.Resampling.LANCZOS).filter(ImageFilter.GaussianBlur(blur)).save(
            options.output / f"clouds{suffix}.avif", quality=42, speed=6
        )
    for file in sorted(options.output.glob("*.*")):
        if file.suffix in (".webp", ".avif"):
            print(f"{file.name}: {file.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
