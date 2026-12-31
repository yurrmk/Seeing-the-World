# Refreshing the places data

`places/*.json` holds real hotels, hostels, restaurants and things to do for every city on the site. It comes from the [Overture Maps](https://overturemaps.org) places data, plus our own short list of well-known sights with one-line notes (`seeds1.txt` to `seeds3.txt` for the first 48 places, `world/` for every other country and territory). The files in `world/` also hold each place's guide, costs and warnings.

Run these in order, with `pyarrow` and `numpy` installed, from this folder. Change the release date in `meta.py` first.

1. `meta.py` and `pull.py` download the places around each city in `cities.py`
2. `build.py` tidies them, and `match.py` finds each well-known sight in the map data
3. `emit.py` picks the best of each kind and writes the files. It reads OurAirports' `airports.csv` from the path in `AIRPORTS`
4. `moves.py` corrects sights that the map data puts in the wrong spot (`moves.txt`), and removes the position of any sight we couldn't place
5. `guides.py` writes the `world/` guides into `js/destinations.js`

Set `PLACES=world` or `PLACES=first` to run only one of the two groups. `drop.txt` lists wrong matches to ignore, `stay.txt` adds lodging in very small places, `air.txt` tidies airport names, and `nat.py` lists the cuisines that count as local food.

Warnings in `world/` follow government travel advice as it stood on 31 December 2026. Check them again before each release.

`manual.txt` has approximate positions for sights the map data doesn't have. `places/airports.json` comes from [OurAirports](https://ourairports.com/data/), which is in the public domain.
