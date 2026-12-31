# Farway Travel

Find, compare and plan trips anywhere, on any budget. The site is plain HTML, CSS and JavaScript with no build step, and runs on GitHub Pages.

Customer accounts, bookings, accounting, backups and the business dashboard run on the server in `server/`. See [the business system guide](docs/BUSINESS-SYSTEM.md).

- `js/destinations.js`: places, activities and rough daily costs
- `js/engine.js`: cost estimates, the trip finder and currency
- `js/providers.js`: where booking partners plug in, see `docs/INTEGRATIONS.md`
- `js/content.js`: guides, routes, FAQ and packing list
- `js/pages.js` and `js/app.js`: pages and interaction
- `js/photos.js`: photo credits
- `js/account.js` and `js/server.js`: accounts and bookings, only on when the server runs the site
- `server/`: the server, its database steps, the dashboard and the tests

Prices are estimates, not live offers. Trips, reviews and profiles are saved in the visitor's own browser. On the server, trips are saved to the customer's account. Photos keep their own licences, listed on the photo credits page.
