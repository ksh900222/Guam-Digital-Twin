"""Read raw Chrome frames from tools/render-check.js. Requires Pillow and numpy."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

root = Path(sys.argv[1])
reports = {side: json.loads((root / side / 'report.json').read_text())
           for side in ['before', 'after', 'LDR', 'NO_MSAA', 'old', 'new']}


def frame(side, name):
    record = reports[side][name]
    for key in ('x', 'z', 'eye', 'pitch', 'yaw', 'utc', 'quality', 'ray'):
        assert record[key] == reports['after'][name][key], (side, name, key)
    with Image.open(root / side / (name + '.png')) as raw:
        assert raw.size == (1280, 760)
        return np.array(raw.convert('RGB'), dtype=np.int16)


for side in ['before', 'after']:
    print(side)
    for name in ['low', 'bridge', 'high']:
        crop = frame(side, name)[290:440, 800:1280]
        r, g, b = crop.transpose(2, 0, 1)
        mask = (r > 220) & (g > 154) & (b < 0.82 * g)
        print(name, 'gold pixels', mask.sum(), 'mean RGB', crop.mean((0, 1)).round(2))
    for first, last in [('walk', 'z12897'), ('z12899', 'z12901')]:
        delta = abs(frame(side, first) - frame(side, last)).max(2)[294:515, 260:1230]
        print(first, last, '>=16', round(100 * (delta >= 16).mean(), 2), '%')

for path in ['LDR', 'NO_MSAA']:
    hdr = frame('after', 'bridge')
    other = frame(path, 'bridge')
    peak = abs(hdr - other).max(2)
    print(path, 'mean max difference', round(peak.mean(), 2),
          '>=16', round(100 * (peak >= 16).mean(), 2), '%',
          'highlights >=245', (other.max(2) >= 245).sum(), 'vs', (hdr.max(2) >= 245).sum())
for phase in ['old', 'new']:
    print(phase, reports[phase]['lod'])
    for key in ['walkFrames', 'cross']:
        elapsed, faces, z = np.array(reports[phase][key]).T
        print(key, 'frames', len(z), 'ms p50/p95/max',
              np.percentile(elapsed, [50, 95, 100]).round(2),
              'cube faces max/total', faces.max(), faces.sum())
