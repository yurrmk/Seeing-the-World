# The business system

One Node server in `server/` with a PostgreSQL database. It serves the travel site, the customer accounts and the business dashboard at `/admin/`. GitHub Pages still shows the site by itself, but accounts and bookings need this server.

## Try it on your computer

You need Node 22 or newer and PostgreSQL 14 or newer.

```sh
npm ci
cp .env.example .env     # fill in DATABASE_URL, ENCRYPTION_KEY, ADMIN_EMAIL and ADMIN_PASSWORD
npm run dev              # http://localhost:3000 and http://localhost:3000/admin/
```

The database tables are made at the first start.

## Put it online

Any host that runs Node or Docker with PostgreSQL works. The server must stay awake, because it sends emails and makes the daily backup itself.

1. Create a PostgreSQL database.
2. Run `npm ci --omit=dev` and `npm start`, or build the `Dockerfile`.
3. Set `NODE_ENV=production` and the settings below.
4. Point the health check at `/api/health`.
5. Sign in at `/admin/`, then remove `ADMIN_PASSWORD`.

On Render, `render.yaml` does steps 1 to 4.

**Save `ENCRYPTION_KEY` in a password manager.** Private details and every backup are locked with it. If it's lost, they can't be opened, and changing it makes older data unreadable.

## Settings

| Setting | For | Needed |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL | yes |
| `ENCRYPTION_KEY` | private details, receipts and backups | yes |
| `APP_URL` | links in emails, sign-in safety | yes |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | the first administrator | first start |
| `SMTP_URL`, `MAIL_FROM` | all emails, and so registration | to open to customers |
| `BACKUP_S3_ENDPOINT`, `_BUCKET`, `_REGION`, `_ACCESS_KEY_ID`, `_SECRET_ACCESS_KEY` | cloud backups | strongly advised |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | card payments | optional |
| `DUFFEL_ACCESS_TOKEN`, `LITEAPI_KEY` | live flight and hotel prices in the trip planner, see [the guide](INTEGRATIONS.md) | optional |
| `BUSINESS_TIMEZONE`, `BACKUP_HOUR`, `BACKUP_KEEP_DAYS`, `BUSINESS_NAME` | preferences | optional |

**Email.** Use any SMTP service. Verify your own domain with it, or messages land in spam. Then open Emails in the dashboard and use "Send me the saved version".

**Cloud backups.** Make a private bucket and a key that can read, write, list and delete in that bucket only. For Cloudflare R2 the endpoint is `https://<account id>.r2.cloudflarestorage.com` and the region is `auto`.

**Stripe.** Check first that Stripe serves the country where the business is registered. Add a webhook to `https://your-site/api/stripe/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `refund.updated` and `refund.failed`. Make refunds from the dashboard, not from Stripe, so the books stay right. Without Stripe, record bank and cash payments by hand.

## How a booking works

1. A customer plans a trip and chooses "Ask us to book this trip". Nothing is booked.
2. Staff add the real flights and stays, with cost, price and supplier, and send the quote.
3. The customer accepts or pays.
4. Staff book with the suppliers, enter each supplier's reference, and confirm. The system refuses to confirm without them.
5. After the trip, staff mark it as completed.

## How the books work

All money is in US dollars, stored as whole cents. Every event makes one balanced entry:

| Event | Debit | Credit |
| --- | --- | --- |
| Payment before confirmation | Bank, cash or Stripe | Customer deposits |
| Confirmed: the price | Customers owe us | Trips sold, not yet travelled |
| Confirmed: money already paid | Customer deposits | Customers owe us |
| Confirmed: supplier costs | Prepaid travel costs | We owe travel suppliers |
| Completed: the sale | Trips sold, not yet travelled | Trip sales |
| Completed: the costs | Flight, hotel and other costs | Prepaid travel costs |
| Expense | Its category | Bank, cash or unpaid bills |
| Refund of unused money | Customer deposits | Bank, cash or Stripe |
| Goodwill refund | Goodwill refunds | Bank, cash or Stripe |

- Revenue counts when a trip is completed, at the full price, with supplier costs shown apart. **Ask an accountant** whether you should instead report only your commission. That depends on your supplier contracts and local rules. Sales tax isn't worked out for you.
- Entries can't be edited or deleted, in the dashboard or the database. Mistakes are reversed.
- Reports has a "Do the books match?" check that compares the books with the bookings, payments and bills.
- Use Journal for owner money, loans, equipment, tax, and moving Stripe payouts to the bank (debit Bank account, credit Stripe balance).

## Backups

- Made every day at `BACKUP_HOUR`, tried again each hour after a failure, and by hand from the dashboard.
- One encrypted file holds every record, including receipts. It's read back and checked before it counts as good.
- Kept for `BACKUP_KEEP_DAYS`, and never fewer than the newest seven.
- When one fails, administrators get an email and the dashboard shows it. If the whole server is down it can't email you, so add an outside uptime check on `/api/health`.

**To restore,** open Backups, choose one and enter your password. A safety backup is made first and everyone is signed out. Card payments taken after the backup was made won't be in it, so compare with Stripe afterwards.

**On a new server,** use the same `ENCRYPTION_KEY` and storage settings, start it, then:

```sh
npm run backup:list
npm run backup:restore -- <backup id> --yes
npm run books:check
```

A backup can only be restored into the same database version. For an older one, start the matching release first, restore, then update.

Practise a restore every few months.

## Who can do what

| | Agent | Accountant | Administrator |
| --- | --- | --- | --- |
| Bookings, quotes, travel updates | change | see | change |
| Customers | see | see | switch on and off |
| Suppliers | change, no bank details | change | change |
| Payments, refunds, expenses, books, reports | | change | change |
| Emails | see, send again | | change wording |
| Backups, team, settings, activity log | | | change |

## Versions and releases

- `main` is what's live. `develop` collects finished work. Start new work from `develop` on its own branch and open a pull request.
- Tests run on every pull request.
- **To release:** add a section to `CHANGELOG.md`, merge `develop` into `main`, then `git tag v1.1.0 && git push origin v1.1.0`. A release page is made from the changelog.
- **To go back:** in GitHub open Actions, "Go back to an earlier release", and enter the tag. It prepares a branch for you to check and merge. Most hosts also have a rollback button, which is faster.
- Hosts that offer a deploy link can be started from GitHub: save the link as the `DEPLOY_HOOK_URL` secret.
- Database steps in `server/migrations/` only add. Never edit one that has run, so an older release keeps working. New tables also go in `TABLES` in `server/backup.js`; a test fails if one is forgotten.

## Tests

```sh
createdb farway_test
TEST_DATABASE_URL=postgres://localhost/farway_test npm test
```

The tests erase that database. They run the real server against real PostgreSQL, with small stand-ins for the mail server, Stripe and cloud storage.
