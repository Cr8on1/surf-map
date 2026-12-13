#!/usr/bin/env python3
"""Swell map data for the surf report apps.

Usage: python3 fetch.py GRID OUT STEP_HOURS
  grid.json        -> site/map.json    3   Central America, 0.5 degree, every 6 hours
  basin_grid.json  -> site/basin.json  6   the whole Pacific, 3 degrees, twice a day
Reads the grid (sea points; Atlantic/Caribbean cells listed in skip), asks Open-Meteo Marine for the
primary swell at every point, and writes 7 days in STEP_HOURS steps, packed as bytes.
Longitudes below -180 (the western Pacific, kept continuous across the date line) are sent as lon + 360.

Byte layout, per frame, three blocks of len(pts) bytes each:
  height in decimetres (255 = no data) | period in seconds (255 = no data) | direction / 2 (255 = no data)
The direction is where the swell comes FROM, in degrees, like the rest of the app.
If any request still fails after retries, the script exits without writing, so the last good map stays up.
"""
import base64, json, os, sys, time, urllib.request, urllib.error
from datetime import datetime, timedelta, timezone

GRID, OUT, STEP_H = sys.argv[1], sys.argv[2], int(sys.argv[3])
G = json.load(open(GRID))
PTS = [(G['lat0'] + r * G['step'], G['lon0'] + c * G['step']) for r, c in G['pts']]
DAYS, CHUNK = 7, 150
URL = ('https://marine-api.open-meteo.com/v1/marine?latitude={la}&longitude={lo}'
       '&hourly=swell_wave_height,swell_wave_period,swell_wave_direction'
       f'&forecast_days={DAYS}&timezone=America%2FCosta_Rica&cell_selection=sea')


def get(url):
    for k in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'surf-map (github.com/Cr8on1/surf-map)'}), timeout=60) as r:
                return json.load(r)
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
            print('retry', k + 1, e, file=sys.stderr); time.sleep(10 * (k + 1))
    sys.exit('Open-Meteo did not answer; keeping the last map.')


res = []
for i in range(0, len(PTS), CHUNK):
    part = PTS[i:i + CHUNK]
    j = get(URL.format(la=','.join(f'{a:.2f}' for a, _ in part), lo=','.join(f'{(b + 360 if b < -180 else b):.2f}' for _, b in part)))
    res += j if isinstance(j, list) else [j]
    time.sleep(2)
if len(res) != len(PTS): sys.exit('Wrong number of points back; keeping the last map.')

T = res[0]['hourly']['time']
idx = [k for k in range(len(T)) if int(T[k][11:13]) % STEP_H == 0]
n = len(PTS); buf = bytearray()
for k in idx:
    H, P, D = bytearray(n), bytearray(n), bytearray(n)
    for p, r in enumerate(res):
        h = r['hourly']
        hv, pv, dv = h['swell_wave_height'][k], h['swell_wave_period'][k], h['swell_wave_direction'][k]
        H[p] = 255 if hv is None else min(254, round(hv * 10))
        P[p] = 255 if pv is None else min(254, round(pv))
        D[p] = 255 if dv is None else round(dv / 2) % 180
    buf += H + P + D

os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True)
out = {'updated': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), 't0': T[idx[0]], 'stepH': STEP_H, 'frames': len(idx),
       'grid': {k: G[k] for k in ('lat0', 'lon0', 'step', 'rows', 'cols')}, 'pts': G['pts'], 'skip': G.get('skip', []),
       'data': base64.b64encode(bytes(buf)).decode()}
json.dump(out, open(OUT, 'w'), separators=(',', ':'))
print(OUT, 'points', n, 'frames', len(idx), 'from', T[idx[0]], 'bytes', os.path.getsize(OUT))
