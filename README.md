# HEAD HONDA DGH

Full-stack project scaffold: separate Customer and Admin interfaces sharing one Express API and SQLite database.

## Requirements
- Node.js 20+
- npm

## Run locally
1. Copy `.env.example` to `.env`.
2. Set a random `SESSION_SECRET` (at least 32 characters), `ADMIN_USERNAME`, and a strong `ADMIN_PASSWORD`.
3. Optionally configure verified `COMPANY_PHONE`, `COMPANY_ADDRESS`, and `GOOGLE_MAPS_URL`.
4. Run `npm install`, then `npm start`.
5. Open Customer at `http://localhost:3000/` and Admin at `http://localhost:3000/admin`.

The database is created in `data/dgh.sqlite`. Initial demo products are seeded automatically. The first admin account is created only when the environment credentials are set and the username does not already exist.

## Included in this foundation
- Independent Customer and Admin pages.
- Shared SQLite-backed product and news data.
- Admin session authentication and protected API routes.
- Product creation, image upload (JPG/PNG/WEBP, max 5 MB each), stock updates, sold-out state and hiding.
- News draft/publish workflow.
- Customer inquiry and review submissions; admin inquiry handling and review moderation.
- Basic dashboard summary.

## Not yet production-complete
- Online checkout/order creation and payment are not enabled in this milestone.
- Full product editing (including replacing/removing existing image sets), inventory movement ledger, customer accounts, warranty lookup, appointments, trade-in, staff roles, audit log, backup automation and reporting remain future work.
- Company identity, phone, address, Google Maps link and business history are deliberately placeholders until verified by the business.
- Demo prices and stock are not official quotes.
- Configure HTTPS, strong secrets, persistent storage, backups, secure session storage and deployment monitoring before public use.
- Do not imply official Honda affiliation or authorized dealer status unless confirmed.

Never commit `.env`, database files, uploads, customer data, or real credentials.
