# Connecting booking providers

Nothing is connected today. Every price on the site is an estimate and is labelled that way.

## How it fits together

`js/providers.js` is the only file that knows where results come from.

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
