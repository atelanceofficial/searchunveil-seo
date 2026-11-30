#!/usr/bin/env python3
"""Draws the cover's threads as vector lines, so they stay sharp at every size and density.

Two ribbons of fine strands twist, loop and stream away, like the brand mark's threads: a broad
brass one that curls beside the words, and a narrower mist one that crosses it. Where a ribbon
turns edge-on its strands draw together into a single bright line, and open out again.

Usage: python3 scripts/brand/hero-threads.py [OUT]
Writes apps/web/src/assets/hero/threads.svg by default. Pure Python, no dependencies, and the same
drawing on every run.
"""
import math
import sys
from pathlib import Path

WIDTH, HEIGHT = 2000, 1000
OUT = Path(__file__).resolve().parents[2] / 'apps/web/src/assets/hero/threads.svg'


def centripetal(points, per_segment=60):
    """Samples a centripetal Catmull-Rom spline through `points`: smooth, and never cusped or
    self-crossing between two of them, so loops stay round."""
    pts = [points[0]] + list(points) + [points[-1]]
    out = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]

        def knot(t, a, b):
            return t + max(math.dist(a, b), 1e-6) ** 0.5

        t0 = 0.0
        t1 = knot(t0, p0, p1)
        t2 = knot(t1, p1, p2)
        t3 = knot(t2, p2, p3)
        for step in range(per_segment):
            t = t1 + (t2 - t1) * step / per_segment

            def lerp(a, b, ta, tb):
                if tb == ta:
                    return a
                return tuple(a[k] + (b[k] - a[k]) * (t - ta) / (tb - ta) for k in range(2))

            a1, a2, a3 = lerp(p0, p1, t0, t1), lerp(p1, p2, t1, t2), lerp(p2, p3, t2, t3)
            b1, b2 = lerp(a1, a2, t0, t2), lerp(a2, a3, t1, t3)
            out.append(lerp(b1, b2, t1, t2))
    out.append(points[-1])
    return out


def resample(line, count):
    """`count` points evenly spaced along the line's length, each with its unit normal."""
    lengths = [0.0]
    for a, b in zip(line, line[1:]):
        lengths.append(lengths[-1] + math.dist(a, b))
    total = lengths[-1]
    points = []
    j = 0
    for i in range(count):
        target = total * i / (count - 1)
        while j < len(line) - 2 and lengths[j + 1] < target:
            j += 1
        span = lengths[j + 1] - lengths[j] or 1.0
        f = (target - lengths[j]) / span
        a, b = line[j], line[j + 1]
        points.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f))
    normals = []
    for i in range(count):
        a, b = points[max(i - 1, 0)], points[min(i + 1, count - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        size = math.hypot(dx, dy) or 1.0
        normals.append((-dy / size, dx / size))
    return points, normals


def curvature(points, smoothing=4):
    """Signed curvature at each point (positive towards the normal's side), averaged over a few
    neighbours so that strands follow it smoothly."""
    raw = []
    for i in range(len(points)):
        a, b, c = points[max(i - 1, 0)], points[i], points[min(i + 1, len(points) - 1)]
        ab, bc, ac = math.dist(a, b), math.dist(b, c), math.dist(a, c)
        cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])
        raw.append(0.0 if ab * bc * ac == 0 else 2 * cross / (ab * bc * ac))
    return [sum(raw[max(i - smoothing, 0):i + smoothing + 1])
            / len(raw[max(i - smoothing, 0):i + smoothing + 1]) for i in range(len(raw))]


def path(points):
    """A smooth path through the points: Catmull-Rom turned into cubic Béziers, written relative
    to the rounded previous point so no rounding error builds up."""
    def r(v):
        text = f'{round(v, 1):.1f}'.rstrip('0').rstrip('.')
        return '0' if text in ('-0', '') else text

    pts = [points[0]] + list(points) + [points[-1]]
    x, y = round(points[0][0], 1), round(points[0][1], 1)
    out = [f'M{r(x)} {r(y)}']
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        end = (round(p2[0], 1), round(p2[1], 1))
        if i == 1:
            c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
            out.append('c' + ' '.join(r(v) for v in (c1[0] - x, c1[1] - y, c2[0] - x, c2[1] - y,
                                                    end[0] - x, end[1] - y)))
        else:
            # The curve is smooth, so each first control point mirrors the one before it.
            out.append('s' + ' '.join(r(v) for v in (c2[0] - x, c2[1] - y, end[0] - x, end[1] - y)))
        x, y = end
    return ''.join(out).replace(' -', '-')


def ribbon(spine, strands, width, turns, phase, samples, opacity):
    """Strands across a ribbon `width` wide that turns `turns` half-turns along its spine."""
    centre, normals = resample(centripetal(spine), samples)
    bend = curvature(centre)
    drawn = []
    for n in range(strands):
        k = -1 + 2 * n / (strands - 1)
        line = []
        for i, ((cx, cy), (nx, ny)) in enumerate(zip(centre, normals)):
            s = i / (samples - 1)
            # Narrow where the ribbon enters and leaves, broad through its middle.
            span = width * (0.32 + 0.68 * math.sin(math.pi * s) ** 0.7)
            offset = k * span * math.cos(phase + turns * math.pi * s)
            # On the inside of a tight bend, strands stop short of the bend's centre, so they
            # bunch smoothly instead of folding back on themselves.
            if offset * bend[i] > 0:
                limit = 0.7 / abs(bend[i])
                offset = math.copysign(limit * math.tanh(abs(offset) / limit), offset)
            line.append((cx + nx * offset, cy + ny * offset))
        # Strands near the ribbon's edges are fainter, so it reads as a band with depth.
        alpha = opacity * (0.42 + 0.58 * (1 - abs(k) ** 1.6))
        drawn.append((path(line), alpha))
    return drawn


def curl(centre, radii, start, end, steps):
    """Points around an ellipse, clockwise on screen from angle `start` to `end` (degrees)."""
    (cx, cy), (rx, ry) = centre, radii
    return [(cx + rx * math.cos(math.radians(a)), cy + ry * math.sin(math.radians(a)))
            for a in (start + (end - start) * i / steps for i in range(steps + 1))]


# The broad ribbon comes down from above the words, curls once round beside them, crosses itself
# and streams away to the right. It joins the curl along its tangent, so the turn stays smooth.
BRASS = ([(170, -160), (310, 10), (484, 177)]
         + curl((440, 520), (250, 260), -40, 262, 10)
         + [(720, 290), (1000, 420), (1300, 560), (1600, 520), (1880, 430), (2200, 400)])
# The narrow one rises from below, passes under the curl and runs on beside the broad one.
MIST = [(120, 1150), (330, 930), (560, 760), (800, 580), (1040, 440), (1320, 360), (1620, 360),
        (1900, 420), (2200, 480)]


def gradient(name, stops):
    rows = ''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
    return (f'<linearGradient id="{name}" gradientUnits="userSpaceOnUse" x1="0" y1="0" '
            f'x2="{WIDTH}" y2="0">{rows}</linearGradient>')


def group(name, drawn, stroke):
    lines = ''.join(f'<path d="{d}" stroke-opacity="{a:.2f}"/>' for d, a in drawn)
    return (f'<g fill="none" stroke="url(#{name})" stroke-width="{stroke}" '
            f'vector-effect="non-scaling-stroke" stroke-linecap="round">{lines}</g>')


def svg():
    brass = ribbon(BRASS, strands=21, width=120, turns=3, phase=0.5, samples=90, opacity=1)
    mist = ribbon(MIST, strands=13, width=64, turns=2, phase=1.9, samples=60, opacity=0.95)
    defs = ''.join([
        # Champagne where the threads are brightest, warming to copper, cooling as they leave.
        gradient('brass', [(0, '#f3e2b8', 0.9), (0.3, '#e7c991', 1), (0.55, '#d59a78', 0.9),
                           (0.8, '#a7b7c9', 0.55), (1, '#a7b7c9', 0)]),
        gradient('mist', [(0, '#a5d5cf', 0.5), (0.35, '#a5d5cf', 0.95), (0.7, '#9aa6dd', 0.7),
                          (1, '#9aa6dd', 0)]),
    ])
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}">'
            f'<defs>{defs}</defs>{group("mist", mist, 1.1)}{group("brass", brass, 1.25)}</svg>\n')


if __name__ == '__main__':
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT
    target.write_text(svg(), encoding='utf-8')
    print(f'{target}: {target.stat().st_size} bytes')
