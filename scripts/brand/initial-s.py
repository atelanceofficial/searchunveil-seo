"""
Draws the S that starts the SearchUnveil name as the mark's three threads, and writes it to
apps/web/src/styles/initial-s.css, for app.css to lay over the font's S.

The S is Instrument Sans's own, at the name's width (94), so it has the typeface's shape. Its
stroke is split into three threads like the mark's (BrandMark: edge 1.4, gap 1, centre 2, gap 1,
edge 1.4), with the gaps narrowed to 0.75 since the S is far smaller than the mark. The gaps take
out almost a quarter of the stroke, so the S is drawn heavier than the name's weight (650), to
give that ink back and stand as dark as the letters beside it: at weight 835, carrying on past the
font's boldest (700) the way the S grows from 650 to 700. The split follows the stroke's own width
at every point (a point's place across the stroke is its distance from one side over its
distances from both), so the threads swell and thin with the letter. They run the stroke's whole
length and end open at the S's two cuts, as the mark's threads end.

The S also ends alike at both ends. Instrument Sans tucks its top terminal in, while the bottom
one sweeps out past the bowl above it, like a small wave; here the top end is the bottom end
turned half a turn, so it sweeps out the same way. The two horizontal strokes are the same
thickness to a tenth of a unit, so the turned end joins the top of the letter without a seam.

The outline keeps the font's own curves. Each line between a thread and a gap is a smooth
quadratic spline, the kind TrueType draws with, fitted to within FIT_TOLERANCE font units.

The stylesheet holds the drawing and the em sizes app.css places it with: its ink box from the
letter's origin and baseline, and the room the heavier S takes beyond the plain one.

Usage, from the repository after `npm install` (the font comes from node_modules):

  python3 scripts/brand/initial-s.py [--svg OUT.svg]

  --svg  also writes the drawing as an SVG file, to look at

Needs Python 3.10 or later with fontTools, brotli (to read WOFF2) and NumPy:
pip install fonttools brotli numpy
"""

import argparse
from pathlib import Path

import numpy as np
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import RecordingPen, replayRecording
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

REPOSITORY = Path(__file__).resolve().parents[2]
FONT = (
    REPOSITORY
    / 'node_modules/@fontsource-variable/instrument-sans/files'
    / 'instrument-sans-latin-wdth-normal.woff2'
)
STYLESHEET = REPOSITORY / 'apps/web/src/styles/initial-s.css'

AXES = {'wght': 650, 'wdth': 94}  # .brand__name: font-weight 650, font-stretch 94%
BOLDEST = 700  # the font's heaviest weight
# Weight 835 adds 41 units to the stroke's 133, which the gaps (1.5 of 6.3) take back out.
DRAWN_WEIGHT = 835
# Across the stroke, from one side to the other: edge thread, gap, centre thread, gap, edge.
ACROSS = (1.4, 0.75, 2.0, 0.75, 1.4)
STEP = 1.0  # font units between the traced points of a line between thread and gap
EXTEND = 40  # font units each side is carried on past the cuts, when measuring across
WINDOW = 400  # points either side of the last closest place where the next is looked for
FIT_TOLERANCE = 0.2  # font units: a five-thousandth of a pixel at the name's size
DENSE = 32  # points per spline span when measuring how close the spline comes
DIGITS = 1  # decimals kept in the drawing, in font units


def main():
    parser = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    parser.add_argument('--svg', type=Path, help='also write the drawing as an SVG file')
    options = parser.parse_args()

    ops, advance, plain_advance, em = drawn_s()
    before = ink_box(ops)
    ops = top_like_bottom(ops)
    x0, y0, x1, y1 = ink_box(ops)
    # Where the turned top end reaches further than the letter did, the S takes that much more
    # room, so the next letter keeps its distance.
    advance += max(0.0, x1 - before[2])
    view = f'{x0:.2f} {-y1:.2f} {x1 - x0:.2f} {y1 - y0:.2f}'
    path = ''.join(threads(contour_segments(ops)))
    svg = (
        f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='{view}' preserveAspectRatio='none'>"
        f"<path d='{path}'/></svg>"
    )
    sizes = {
        'left': x0 / em,
        'bottom': y0 / em,
        'width': (x1 - x0) / em,
        'height': (y1 - y0) / em,
        'extra': (advance - plain_advance) / em,
    }
    STYLESHEET.write_text(stylesheet(svg, sizes), encoding='utf-8')
    print(f'wrote {STYLESHEET.relative_to(REPOSITORY)}')
    if options.svg is not None:
        options.svg.write_text(svg + '\n', encoding='utf-8')
        print(f'wrote {options.svg}')


def ink_box(ops):
    bounds = BoundsPen(None)
    replayRecording(ops, bounds)
    return bounds.bounds


def drawn_s():
    """The S's outline at DRAWN_WEIGHT, each point carried on from where it is at the name's
    weight by the way it moves between that weight and the boldest; its advance, the plain S's,
    and the font's units per em."""
    plain = instancer.instantiateVariableFont(TTFont(FONT), AXES)
    bold = instancer.instantiateVariableFont(TTFont(FONT), {**AXES, 'wght': BOLDEST})
    name = plain.getBestCmap()[ord('S')]
    records = []
    for font in (plain, bold):
        record = RecordingPen()
        font.getGlyphSet()[name].draw(record)
        records.append(record.value)
    share = (DRAWN_WEIGHT - AXES['wght']) / (BOLDEST - AXES['wght'])
    ops = []
    for (op, args), (bold_op, bold_args) in zip(*records):
        if op != bold_op or len(args) != len(bold_args):
            raise ValueError('the S is drawn differently at the two weights')
        moved = np.array(args) + share * (np.array(bold_args) - np.array(args))
        ops.append((op, tuple(map(tuple, moved))))
    plain_advance = plain['hmtx'][name][0]
    advance = plain_advance + share * (bold['hmtx'][name][0] - plain_advance)
    return ops, advance, plain_advance, plain['head'].unitsPerEm


def top_like_bottom(ops):
    """The S with its top end made from its bottom end, turned half a turn about the point
    halfway between the outline's lowest and highest points.

    The outline runs: from its lowest point round the bottom end (1), across the bottom cut (2),
    back along the bottom's inside (3), ..., over the top to its highest point (8), round the top
    end (9), across the top cut (10) and along the top's inside (11). Turned, 1 to 3 take the
    places of 9 to 11, in the same direction."""
    if [op for op, _ in ops][:12] != [
        'moveTo', 'qCurveTo', 'lineTo', 'qCurveTo', 'qCurveTo', 'qCurveTo',
        'lineTo', 'qCurveTo', 'qCurveTo', 'qCurveTo', 'lineTo', 'qCurveTo',
    ]:
        raise ValueError('the S is not drawn as expected')
    lowest = np.array(ops[0][1][0])
    highest = np.array(ops[8][1][-1])
    centre = (lowest + highest) / 2

    def turned(points):
        return [tuple(2 * centre - np.array(point)) for point in points]

    ends_at = np.array(ops[11][1][-1])  # where the top's inside meets the rest of the letter
    inside = turned(ops[3][1])
    gap = np.linalg.norm(np.array(inside[-1]) - ends_at)
    if gap > 2:
        raise ValueError(f'the turned end would leave a seam of {gap:.1f} units')
    # Close the seam exactly, keeping the join's tangent level.
    inside[-1] = tuple(ends_at)
    inside[-2] = (inside[-2][0], ends_at[1])
    out = list(ops)
    out[9] = ('qCurveTo', tuple(turned(ops[1][1])))
    out[10] = ('lineTo', tuple(turned(ops[2][1])))
    out[11] = ('qCurveTo', tuple(inside))
    return out


def stylesheet(svg, sizes):
    """The drawing as a data: URL, so it arrives with the styles and the S never waits for a file
    of its own, and the em sizes app.css places it with."""
    url = 'data:image/svg+xml,' + ''.join(
        {'%': '%25', '<': '%3C', '>': '%3E', '#': '%23', '"': '%22'}.get(c, c) for c in svg
    )
    lengths = ''.join(
        f'    --brand-initial-{key}: {f"{value:.5f}".rstrip("0").rstrip(".")}em;\n'
        for key, value in sizes.items()
    )
    return (
        '/* Made by scripts/brand/initial-s.py from Instrument Sans: change the script, not this '
        'file. */\n'
        '\n'
        '/*\n'
        ' * The S that starts the name, drawn as the mark\'s three threads: Instrument Sans\'s own '
        'S at the\n'
        f' * name\'s width ({AXES["wdth"]}), drawn at weight {DRAWN_WEIGHT} so that with its gaps '
        'it is as dark as the letters\n'
        ' * beside it. Its box is its ink box: from the letter\'s origin (left) and baseline '
        '(bottom), in em.\n'
        ' * Extra is the room the heavier S takes beyond the plain one.\n'
        ' */\n'
        '@layer tokens {\n'
        '  :root {\n'
        f'    --brand-initial-threads: url("{url}");\n'
        f'{lengths}'
        '  }\n'
        '}\n'
    )


# The letter --------------------------------------------------------------------------------


def contour_segments(ops):
    """The S's one contour as segments: ('line', p0, p1) or ('quad', p0, control, p1)."""
    if sum(1 for op, _ in ops if op == 'moveTo') != 1:
        raise ValueError('expected an S of one contour')
    segments, start, current = [], None, None
    for op, args in ops:
        if op == 'moveTo':
            start = current = np.array(args[0], float)
        elif op == 'lineTo':
            end = np.array(args[0], float)
            segments.append(('line', current, end))
            current = end
        elif op == 'qCurveTo':
            *controls, end = [np.array(p, float) for p in args]
            for i, control in enumerate(controls):
                # TrueType leaves out the on-curve points halfway between two control points.
                to = end if i == len(controls) - 1 else (control + controls[i + 1]) / 2
                segments.append(('quad', current, control, to))
                current = to
        elif op in ('closePath', 'endPath'):
            if np.linalg.norm(current - start) > 1e-6:
                segments.append(('line', current, start))
        else:
            raise ValueError(f'unexpected {op} in the S')
    return segments


def sides(segments):
    """The stroke's two sides, each running from one cut to the other, and the two cuts: the
    straight horizontal lines that end Instrument Sans's S at either end."""
    cuts = [
        i
        for i, (kind, p0, *_, p1) in enumerate(segments)
        if kind == 'line' and abs(p0[1] - p1[1]) < 0.5
    ]
    if len(cuts) != 2:
        raise ValueError(f'expected two cuts in the S, found {len(cuts)}')
    first, second = cuts
    side_a = segments[first + 1 : second]
    side_b = segments[second + 1 :] + segments[:first]
    return side_a, side_b, segments[first], segments[second]


def sample(segments, step=0.25):
    """Points along segments, close enough together to measure distances from."""
    points = [segments[0][1]]
    for kind, p0, *rest in segments:
        if kind == 'line':
            (p1,) = rest
            count = max(1, int(np.ceil(np.linalg.norm(p1 - p0) / step)))
            t = np.linspace(0, 1, count + 1)[1:, None]
            points.extend(p0 + t * (p1 - p0))
        else:
            control, p1 = rest
            length = np.linalg.norm(control - p0) + np.linalg.norm(p1 - control)
            count = max(2, int(np.ceil(length / step)))
            t = np.linspace(0, 1, count + 1)[1:, None]
            points.extend((1 - t) ** 2 * p0 + 2 * (1 - t) * t * control + t**2 * p1)
    return np.array(points)


def inside(point, segments):
    """Whether a point is inside the letter (even-odd crossings)."""
    polygon = sample(segments, step=1.0)
    x, y = polygon[:, 0], polygon[:, 1]
    xn, yn = np.roll(x, -1), np.roll(y, -1)
    spans = (y > point[1]) != (yn > point[1])
    at = (xn - x) * (point[1] - y) / np.where(yn == y, 1e-12, yn - y) + x
    return bool((spans & (point[0] < at)).sum() % 2)


# The threads -------------------------------------------------------------------------------


class Side:
    """Distances from one side of the stroke. The side is carried on straight past both cuts, so
    that near a cut a point is measured across the stroke, not to the corner where the side
    meets the cut: the threads then run cleanly into the cuts."""

    def __init__(self, segments):
        reach = np.arange(EXTEND, 0, -0.25)[:, None]
        first, last = segments[0], segments[-1]
        before = first[1] + reach * unit(first[1] - first[2])
        after = last[-1] + reach[::-1] * unit(last[-1] - last[-2])
        own = sample(segments)
        points = np.vstack([before, own, after])
        self.start, self.vector = points[:-1], np.diff(points, axis=0)
        self.length2 = np.maximum((self.vector**2).sum(axis=1), 1e-12)
        # Where the side itself begins and ends among the points.
        self.ends = (len(before), len(before) + len(own) - 2)

    def nearest(self, point, near):
        """The closest place on the side among those near the last one found: across a narrow
        counter another part of the same side can come as close, and must not be taken for
        the stroke's other edge."""
        low, high = max(0, near - WINDOW), min(len(self.start), near + WINDOW + 1)
        start, vector = self.start[low:high], self.vector[low:high]
        along = np.clip(((point - start) * vector).sum(axis=1) / self.length2[low:high], 0, 1)
        closest = start + along[:, None] * vector
        distance = np.hypot(*(point - closest).T)
        i = int(np.argmin(distance))
        return distance[i], closest[i], low + i


def unit(vector):
    return vector / np.linalg.norm(vector)


class Across:
    """A point's place across the stroke, 0 on side A and 1 on side B, and how it changes. It
    follows the stroke along: each measurement starts from where the last one found the sides."""

    def __init__(self, side_a, side_b):
        self.a, self.b = Side(side_a), Side(side_b)
        self.near_a = self.near_b = 0

    def from_cut(self, first):
        """Start at a cut: side A runs from the first cut to the second, side B back."""
        self.near_a = self.a.ends[0 if first else 1]
        self.near_b = self.b.ends[1 if first else 0]

    def at(self, point):
        da, ca, self.near_a = self.a.nearest(point, self.near_a)
        db, cb, self.near_b = self.b.nearest(point, self.near_b)
        towards_a = (point - ca) / max(da, 1e-9)
        towards_b = (point - cb) / max(db, 1e-9)
        return da / (da + db), (db * towards_a - da * towards_b) / (da + db) ** 2


def on_cut(across, cut, level, first):
    """Where the line at `level` across the stroke meets a cut."""
    _, low, high = cut
    low, high = low.copy(), high.copy()
    across.from_cut(first)
    below = across.at(low)[0] < level
    for _ in range(60):
        middle = (low + high) / 2
        across.from_cut(first)
        if (across.at(middle)[0] < level) == below:
            low = middle
        else:
            high = middle
    return (low + high) / 2


def trace(across, level, first_cut, second_cut, inward):
    """The line at `level` across the stroke, from the first cut to the second, as points
    STEP apart: each step goes along the line, then settles back onto it."""
    end = on_cut(across, second_cut, level, first=False)
    point = on_cut(across, first_cut, level, first=True)
    across.from_cut(first=True)
    end_y = second_cut[1][1]
    end_left, end_right = sorted((second_cut[1][0], second_cut[2][0]))
    points, heading = [point], inward
    for _ in range(20000):
        _, gradient = across.at(point)
        along = np.array([-gradient[1], gradient[0]]) / np.linalg.norm(gradient)
        if along @ heading < 0:
            along = -along
        step = point + STEP * along
        for _ in range(4):
            value, gradient = across.at(step)
            step = step - (value - level) * gradient / (gradient @ gradient)
        heading = (step - point) / np.linalg.norm(step - point)
        crossed = (point[1] - end_y) * (step[1] - end_y) <= 0
        if crossed and end_left - 1 <= step[0] <= end_right + 1 and len(points) > 10:
            points.append(end)
            return np.array(points)
        points.append(step)
        point = step
    raise RuntimeError(f'the line at {level:.3f} never reached the second cut')


def basis(t, knots, degree=2):
    """B-spline basis functions at each t (Cox-de Boor)."""
    t = np.clip(t, knots[degree], knots[-degree - 1] - 1e-9)
    count = len(knots) - 1
    b = np.array([(knots[i] <= t) & (t < knots[i + 1]) for i in range(count)], float).T
    for d in range(1, degree + 1):
        higher = np.zeros((len(t), count - d))
        for i in range(count - d):
            left = knots[i + d] - knots[i]
            right = knots[i + d + 1] - knots[i + 1]
            if left > 0:
                higher[:, i] += (t - knots[i]) / left * b[:, i]
            if right > 0:
                higher[:, i] += (knots[i + d + 1] - t) / right * b[:, i + 1]
        b = higher
    return b


def fit(points):
    """A quadratic spline from the first point to the last, within FIT_TOLERANCE of every
    point, with as few spans as will do (found by doubling, then halving). Its knots are evenly
    spaced, so its on-curve points fall halfway between its control points: TrueType's kind."""
    chord = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(points, axis=0).T))])
    share = chord / chord[-1]

    def attempt(spans):
        knots = np.concatenate([[0, 0], np.arange(spans + 1), [spans, spans]]).astype(float)
        dense_t = np.linspace(0, spans, spans * DENSE + 1)
        dense_basis = basis(dense_t, knots)
        t = share * spans
        for _ in range(12):
            b = basis(t, knots)
            rest = points - np.outer(b[:, 0], points[0]) - np.outer(b[:, -1], points[-1])
            inner = np.linalg.lstsq(b[:, 1:-1], rest, rcond=None)[0]
            controls = np.vstack([points[0], inner, points[-1]])
            t, error = closest(points, dense_basis @ controls, dense_t, t)
        return controls, error

    low, high = 1, 4
    best = attempt(high)
    while best[1] > FIT_TOLERANCE:
        low, high = high, high * 2
        if high > 512:
            raise RuntimeError('no spline fits')
        best = attempt(high)
    while high - low > 1:
        middle = (low + high) // 2
        tried = attempt(middle)
        if tried[1] <= FIT_TOLERANCE:
            high, best = middle, tried
        else:
            low = middle
    return best


def closest(points, dense, dense_t, t):
    """For each point, the parameter of the closest place on the spline, looked for near its
    current one, and the largest distance from a point to the spline."""
    centre = np.clip(np.round(t * DENSE).astype(int), 0, len(dense) - 2)
    window = np.arange(-2 * DENSE, 2 * DENSE + 1)
    index = np.clip(centre[:, None] + window[None, :], 0, len(dense) - 2)
    start, vector = dense[index], dense[index + 1] - dense[index]
    along = np.clip(
        ((points[:, None, :] - start) * vector).sum(-1) / np.maximum((vector**2).sum(-1), 1e-12),
        0,
        1,
    )
    gap = points[:, None, :] - (start + along[..., None] * vector)
    distance = np.hypot(gap[..., 0], gap[..., 1])
    best = distance.argmin(axis=1)
    rows = np.arange(len(points))
    segment = index[rows, best]
    new_t = dense_t[segment] + along[rows, best] * (dense_t[segment + 1] - dense_t[segment])
    return new_t, distance[rows, best].max()


def threads(segments):
    """The three threads, each a closed path: along side A, the centre, along side B."""
    side_a, side_b, first_cut, second_cut = sides(segments)
    across = Across(side_a, side_b)
    # Into the stroke from the first cut: the side of the cut the letter is on.
    _, p0, p1 = first_cut
    down, up = np.array([0.0, -1.0]), np.array([0.0, 1.0])
    inward = down if inside((p0 + p1) / 2 + 2 * down, segments) else up
    if not inside((p0 + p1) / 2 + 2 * inward, segments):
        raise ValueError('cannot tell which way the stroke runs from its first cut')
    lines = []
    for level in np.cumsum(ACROSS)[:-1] / sum(ACROSS):
        points = trace(across, level, first_cut, second_cut, inward)
        controls, error = fit(points)
        print(f'line at {level:.3f} across: {len(controls)} control points, within {error:.3f}')
        lines.append(controls)
    a_edge, centre_a, centre_b, b_edge = lines
    return [
        move(side_a[0][1]) + draw(side_a) + to(a_edge[-1]) + spline(a_edge[::-1]) + 'Z',
        move(centre_a[0]) + spline(centre_a) + to(centre_b[-1]) + spline(centre_b[::-1]) + 'Z',
        move(b_edge[0]) + spline(b_edge) + to(side_b[0][1]) + draw(side_b) + 'Z',
    ]


# SVG path data, y turned down --------------------------------------------------------------


def number_pair(point, digits=DIGITS):
    x, y = round(float(point[0]), digits), round(-float(point[1]), digits)
    return f'{x:g} {y:g}'.replace(' -', '-')


def move(point):
    return f'M{number_pair(point)}'


def to(point):
    return f'L{number_pair(point)}'


def draw(segments):
    """The font's own segments, unchanged."""
    return ''.join(
        f'L{number_pair(rest[0])}'
        if kind == 'line'
        else f'Q{number_pair(rest[0])} {number_pair(rest[1])}'
        for kind, _, *rest in segments
    )


def spline(controls):
    """A quadratic spline from its control points: Q, then T for each smooth continuation. The
    control points are rounded first and each on-curve point put exactly halfway between two of
    them, so the control point each T reflects to is exactly the next one."""
    flip = np.array([1, -1])
    c = np.round(controls * flip, DIGITS) * flip
    if len(c) == 3:
        return f'Q{number_pair(c[1])} {number_pair(c[2])}'
    out = [f'Q{number_pair(c[1])} {number_pair((c[1] + c[2]) / 2, DIGITS + 1)}']
    out += [f'T{number_pair((c[i] + c[i + 1]) / 2, DIGITS + 1)}' for i in range(2, len(c) - 2)]
    out.append(f'T{number_pair(c[-1])}')
    return ''.join(out)


if __name__ == '__main__':
    main()
