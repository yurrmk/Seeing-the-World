# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Farway Travel is a static travel-planning site: plain HTML, CSS and JavaScript with no build step, package manager, linter or test suite. GitHub Pages publishes `main` to https://yurrmk.github.io/Seeing-the-World/, so a merge to `main` is a release.

## Commands

```sh
python3 -m http.server 8000        # serve the site at http://localhost:8000
node --check js/pages.js           # syntax-check one file

# Run the cost engine without a browser (it needs DESTINATIONS from destinations.js)
cat js/destinations.js js/engine.js - <<'JS' | node
const q={from:origin("New York"),budget:2500,people:2,nights:7,style:"balanced",month:3,to:""};
console.log(findTrips(q).fits.slice(0,5).map(x=>[x.d.name,x.e.total]));
JS
```

Check page changes in a browser: open the affected `#route`, look for console errors, and try a phone width.

## Architecture

**Shared globals, ordered scripts.** The files in `js/` are classic scripts, not modules. Top-level `const`s are shared across files, so names must be unique site-wide and the `<script>` order at the bottom of `index.html` matters: data (`destinations`, `worldmap`, `photos`), then `engine`, `providers`, `content`, `pages`, `app`.

**Rendering.** `index.html` is only the shell. `app.js` routes on `location.hash`: `html(route)` calls a function on the `pages` object in `pages.js`, which returns an HTML string for `#app`. `#place-<id>` and `#guide-<id>` take an id, and each `EXPERIENCES` key (`luxury`, `backpacking`, `balanced`) is also a route. A new page is a new `pages.<name>` function; add it to `NAV` in `app.js` if it belongs under a menu item.

**Events are delegated by data attribute**, so markup never binds its own handlers:

- `data-act="x"`: click, handled by `acts.x` in `app.js`
- `data-form="x"`: submit, handled by `forms.x`
- `data-live="x"`: filter forms that update results as you type, handled by `live.x`
- `data-trip`, `data-stop`, `data-cost`, `data-pack`, `data-change`: the shared `change` listener

After a state change call `refresh()`, which re-renders and keeps scroll, focus and open `<details>`. `render()` is for navigation. Flight and stay results are async and go through `fill()`, which drops stale responses.

**State** lives in the visitor's browser through `store` in `engine.js` (localStorage, `farway.` prefix). There is no backend: sign-in, reviews and trips are per device.

**Money.** Calculations are in US dollars, and `money(usd)` converts to the display currency. The exceptions are the budgets in `search` and in each trip, which are stored in the display currency: convert them before calculating (`toQuery` does this for searches) and rescale them when the currency changes.

**Cost estimates exist in two places.** `estimate()` in `engine.js` serves the finder, comparison and destination pages. `tripCost()` in `pages.js` serves the multi-stop planner. The accommodation shares `[.41,.48,.54]` are repeated in `STYLES`, `tripCost()` and `providers.js`, so change them together.

**Booking providers.** `providers.js` is the only file that knows where results come from. None is connected, so it returns estimates. `docs/INTEGRATIONS.md` has the server contract.

## Destinations and photos

Each entry in `DESTINATIONS` is keyed by `id`, which also names its `PHOTOS` entry and image files. When adding one:

- `cost` is US dollars per person per day without flights, as `[backpacking, balanced, luxury]`; `acts` are `[kind, title, note]` with kind `see`, `eat`, `move` or `join`.
- `cur` must exist in `RATES.r` in `engine.js`.
- `warn` shows a caution on the page. `avoid` also keeps the place out of "Anywhere" searches and deals.
- Add `photos/<id>.jpg` (960px wide) and `photos/<id>-wide.jpg` (about 1700px, with `"wide": true`), plus author, licence and source in `photos.js`. The credits page is built from that file, and most licences require it.

## Rules to keep

- Never present an estimate as a live price. An item counts as "Live price" only when a connected provider returns both `provider` and `checkedAt`. Never show a booking confirmation without a provider's booking reference.
- Keep provider keys out of this repository: Pages serves every file publicly.
- Pass user-entered and provider text through `esc()` before putting it in a template.
- Keep `prefers-reduced-motion` and the "Pause motion" button working when adding animation.
