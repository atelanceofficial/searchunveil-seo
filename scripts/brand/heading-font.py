"""Build the lightweight Newsreader face used by SearchUnveil headings.

Run after npm install with Python 3.10+, fontTools and brotli installed.
The optical size axis, kerning, and outlines stay intact at the cover weight.
Other weights and characters continue to use the full Fontsource files.
"""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

repo = Path(__file__).resolve().parents[2]
source = repo / 'node_modules/@fontsource-variable/newsreader'
dest = repo / 'apps/web/src/art/type'
dest.mkdir(exist_ok=True)
(dest / 'OFL.txt').write_bytes((source / 'LICENSE').read_bytes())

for part in ('latin', 'latin-ext'):
    font = TTFont(source / f'files/newsreader-{part}-standard-normal.woff2',
                  recalcTimestamp=False)
    if part == 'latin-ext':
        keep = subset.Subsetter()
        keep.populate(text='ĞğİŞş')
        keep.subset(font)
    instantiateVariableFont(font, {'wght': 382}, inplace=True)
    font.save(dest / f'heading-{part}.woff2')
