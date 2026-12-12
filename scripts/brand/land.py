"""Generate the globe's compact scanlines. Run at the repo root:
python scripts/brand/land.py ne_110m_land.geojson
Source: Natural Earth, 1:110m land, public domain.
https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
"""
from pathlib import Path
import json
import sys

coast = json.loads(Path(sys.argv[1]).read_text())
shapes = [f['geometry']['coordinates'] for f in coast['features']]
rows = []
for step in range(-106, 107):
    lat = step * .8
    edges = []
    for polygon in shapes:
        for ring in polygon:
            for (x, y), (u, v) in zip(ring, ring[1:]):
                if (y > lat) != (v > lat):
                    edges.append(round(x + (u-x) * (lat-y) / (v-y), 1))
    if edges:
        assert len(edges) % 2 == 0
        rows.append([round(lat, 1), *sorted(edges)])

target = Path('apps/web/src/art/land.json')
target.write_text(json.dumps(rows, separators=(',', ':'))+'\n')
