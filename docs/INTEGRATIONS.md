# Connecting booking providers

Nothing is connected today. Every price on the site is an estimate and is labelled that way.

## The trip planner

The trip planner has its own live searches, already written in `server/travel.js`. They need the server, so they stay off on GitHub Pages. Add a key to the server's settings and a "Check live" button appears on the trip page.

| Setting | Turns on | Where to get a key |
| --- | --- | --- |
| `DUFFEL_ACCESS_TOKEN` | flights, with airline, times, layovers and bags | duffel.com |
| `LITEAPI_KEY` | hotels, with photo, rating, room and price for the dates | LiteAPI, by Nuitee |

- Start with a test key. Test results are labelled "Test price" and can't replace an estimate.
- Both were tested against stand-ins that copy the partners' documented replies, never with a real key. Try a test key before going live.
- A live price is a search result, not a booking. The planner never confirms a booking.
- Ratings, photos and free rooms come only from the hotel partner. Without it the planner doesn't show any.
- Hotel prices are asked for with a US guest nationality, which can change the rate for some visitors.

## How the other search pages fit together

For the Flights and Hotels & Hostels pages, `js/providers.js` is the only file that knows where results come from.

1. The page calls `Providers.search("flights" | "stays", query)`.
2. With no server set, it returns estimates.
3. With `FARWAY_CONFIG.apiBase` set and a provider listed in `connected`, it sends `POST {apiBase}/{kind}/search` to your server.
4. Your server adds the secret key, calls the provider and returns `{ "items": [...] }`.

If the server fails, the page goes back to estimates and says so.

**Never put provider keys in this repository or in the page.** GitHub Pages can't keep secrets, so you need a small server or serverless function.

## What each item needs

| Field | Flights | Stays |
| --- | --- | --- |
| `id`, `price` (US dollars), `provider`, `checkedAt` | yes | yes |
| `cabin`, `stops`, `hours`, `label` | yes | |
| `name`, `type`, `city`, `stars`, `amenities`, `unit` | | yes |

An item is marked "Live price" only when it has both `provider` and `checkedAt`.

## Getting access

- **Amadeus:** the self-service portal closed on July 17, 2026, so access now goes through its enterprise sales team.
- **Booking.com:** the Demand API needs a managed affiliate partnership, an API key and an affiliate ID.
- **Expedia, Hostelworld, GetYourGuide:** ask each partner team for current terms. These weren't checked.

## Before taking real bookings

Finish checkout on the provider's own page where possible. Show a confirmation only when the provider returns a booking reference. You will also need secure accounts, a privacy policy and terms.
