# surf-map
Swell map data for the surf report apps. A GitHub Action runs fetch.py every 6 hours and publishes on GitHub Pages:
- map.json: Central America, 0.5 degree, 3-hour steps, 7 days
- basin.json: the whole Pacific, 3 degree, 6-hour steps (refreshed twice a day)
- land.json / basin_land.json: coastlines
Weather data by Open-Meteo.com (CC BY 4.0). Coastline: GSHHG (Wessel & Smith, LGPL) along Costa Rica, Natural Earth (public domain) elsewhere.
