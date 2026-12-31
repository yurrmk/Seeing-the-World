# Refreshing the places data

`places/*.json` holds real hotels, hostels, restaurants and things to do for every city on the site. It comes from the [Overture Maps](https://overturemaps.org) places data, plus our own short list of well-known sights with one-line notes (`seeds1.txt` to `seeds3.txt`).

Run these in order, with `pyarrow` and `numpy` installed, from this folder. Change the release date in `meta.py` first.

1. `meta.py` and `pull.py` download the places around each city in `cities.py`
2. `build.py` tidies them, and `match.py` finds each well-known sight in the map data
3. `emit.py` picks the best of each kind and writes the files

`manual.txt` has approximate positions for sights the map data doesn't have. `places/airports.json` comes from [OurAirports](https://ourairports.com/data/), which is in the public domain.

The scripts were written for one run in a scratch folder, so check the paths at the top of `emit.py`.
