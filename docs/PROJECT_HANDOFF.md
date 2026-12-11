# HEAD HONDA DGH — Project Handoff for Codex

Updated: 2026-12-11
Repository: `giahung30042009-pixel/WEB-DGH`
Default branch: `main`

## 1. Project goal

Create a real full-stack website system for HEAD HONDA Dương Gia Hòa with:
- A public Customer website.
- A separate Admin website.
- One backend and one shared database as the single source of truth.
- Vietnamese-first responsive UI.
- Admin-managed products, photos, inventory, orders, customers, news, promotions, support requests, reviews, and company content.

The site should be useful on desktop and mobile. Treat the current implementation as an MVP scaffold, not a production-ready dealer platform.

## 2. Project history and decisions

The project began as a single-file HTML demo named `head_honda_dgh(1).html`.
The prototype had product cards, search/filter concepts, cart/checkout mockups, account mockups, and an Admin demo embedded in the same customer page. Product visuals were emojis/placeholders; several workflows only displayed demo messages. Data relied on browser localStorage.

The user then requested:
- Split Customer and Admin into separate websites.
- Shared real backend/database.
- Admin can add/edit/hide products, update stock and sold quantities, upload/replace product images, and mark products sold out.
- Keep sold-out products visible but disable purchase.
- Add company introduction/history page for HEAD HONDA Dương Gia Hòa.
- Add News & Promotions, editable by Admin, including free oil-change campaigns, old-for-new trade-in, promotions, events, notices.
- Add direct phone contact and specialist messaging/live chat.
- Customer inquiry/contact form delivered to Admin.
- Customer purchase-experience reviews delivered to Admin, with moderation.
- Store address and Google Maps directions.
- Previously discussed support categories: vehicle registration/plate assistance, installment consultation, warranty, plus maintenance.
- Additional suggestions: compare up to 3 bikes, test-ride booking, service booking, warranty lookup, installment estimate, newsletter, FAQ, restock notification, favorites, trade-in application.
- Admin features: dashboard, product/image management, inventory movements, order management, customer profiles, service requests, inquiries, news CMS, promotions, review moderation, website content, reports, staff roles, audit log, backups.

## 3. Current repository structure (verify before relying on this)

Expected files committed in the initial full-stack scaffold:
```
AGENTS.md
README.md
package.json
.env.example
.gitignore
server.js
src/db.js
public/
  customer/index.html
  admin/index.html
  assets/site.css
  assets/customer.js
  assets/admin.js
uploads/.gitkeep (if present)
data/ (runtime only; must not be committed)
docs/PROJECT_HANDOFF.md
```

## 4. Current implementation snapshot

Stack:
- Node.js 20+
- Express
- SQLite via better-sqlite3
- express-session with SQLite session store
- bcryptjs
- Helmet
- express-rate-limit
- Multer for image uploads

Customer UI currently includes:
- Homepage/hero and navigation.
- Product list and text search.
- Price, category, engine, colors, stock display.
- Sold-out display.
- News & promotions list.
- Company introduction placeholder.
- Inquiry form categories: buying consultation, registration, installment, warranty, maintenance, trade-in, other.
- Review submission form.
- Phone/address/Google Maps placeholders read from public settings API.

Admin UI currently includes:
- Session login.
- Dashboard counters.
- Add product form with multi-image upload.
- Basic stock editing and product hiding.
- News create, draft/publish.
- Inquiry list and basic status update.
- Review list and approve/reject.
- Order list display only.

Backend/database currently includes:
- Public API: health, public settings, products, published news, inquiries create, reviews create.
- Admin API: login/logout/me, summary, product list/create/update/hide, orders list, inquiries list/update, reviews list/moderate, news list/create/publish/draft.
- SQLite tables: users, products, orders, inquiries, reviews, news.
- Seed products are demonstration data only.
- Admin account is created on first database initialization only if ADMIN_USERNAME and ADMIN_PASSWORD are supplied in environment.

## 5. Important known limitations and audit findings

Do not describe this as production-ready.

### Incomplete business workflows
- No customer-facing checkout/order creation API or order form in the current scaffold.
- No payment provider.
- Orders table exists but is not yet a complete workflow.
- No stock reservation or transactional checkout.
- No full customer accounts/profile/order history.
- No real warranty lookup.
- No registration/plate application workflow beyond inquiry type.
- No appointment booking workflow.
- No full trade-in appraisal workflow.
- No staff accounts/roles beyond single admin role.
- No inventory ledger (receipts, issues, adjustments, per-variant stock).
- No reliable sales accounting/reporting.
- No company content CMS beyond static placeholder.
- No complete promotions management.
- No live chat integration.
- No real Honda product catalog integration or verified product imagery.
- Product image edit/replace/reorder/delete UI is incomplete.
- Product edit UI is limited; current basic admin allows stock adjustment and hide.
- News editing is limited; create and status change exist.
- No audit log, backup/restore, monitoring, or deployment setup.
- No automated test suite confirmed.

### Security and correctness work required
- Add CSRF protection for session-based mutations.
- Ensure production cookies, HTTPS, trusted proxy, and production session store are configured correctly.
- Improve upload validation: current MIME-only check is insufficient; inspect actual file signatures, image dimensions, reject SVG and malformed files.
- Add per-user authorization and staff RBAC.
- Validate all admin patch statuses and IDs against allowlists and existence.
- Add audit logs for price, image, stock, order, review, and content changes.
- Add pagination and query limits to admin/public lists.
- Add security headers/CSP configuration compatible with actual frontend.
- Review session SQLite storage lifecycle and production persistence.
- Add database migrations and backup/restore.
- Ensure product price and inventory values are stored safely (consider integer VND rather than floating-point).
- Implement stock changes and order state transitions with database transactions.
- Add idempotency and concurrency controls for checkout.
- Add abuse prevention and privacy retention rules for inquiry/review forms.
- Confirm that static admin HTML being reachable is acceptable; every protected API must remain server-authorized.
- Verify no runtime secrets or personal/customer data are committed.

## 6. Data and truthfulness rules

The initial six products and their prices/stock are illustrative demo data, not verified store inventory or official Honda prices. Clearly label them as sample data or replace only with owner-confirmed data.

The following are intentionally blank until the business verifies them:
- Official business phone.
- Full address.
- Google Maps link.
- Company history, founding date, achievements, staff names/photos.
- Store opening hours.
- Promotions and terms.
- Warranty/service policies.
- Dealer/brand affiliation claims.

Do not use the official Honda logo or product images in a way that falsely implies the site is Honda's corporate site. Use brand assets only where permitted and preserve brand guidelines. Clearly identify the business and its actual relationship to Honda based on verified facts.

## 7. Setup and local development

Requirements: Node.js 20+, npm.

```bash
cp .env.example .env
# Edit .env: set unique SESSION_SECRET (32+ random characters),
# ADMIN_USERNAME, ADMIN_PASSWORD; optionally verified business contact details.
npm install
npm start
```

Customer: `http://localhost:3000/`
Admin: `http://localhost:3000/admin`
Health: `http://localhost:3000/api/health`

Do not commit `.env`, `data/`, uploads containing customer or business data, or credentials.

## 8. Recommended next implementation sequence

### Phase 0 — Inspect and stabilize (do this first)
1. Inspect all current source files and Git history.
2. Install dependencies and run app.
3. Fix startup/runtime errors.
4. Add a test harness and baseline tests.
5. Audit all API routes, authorization, uploads, and session settings.
6. Add migrations rather than modifying existing DB assumptions unsafely.

### Phase 1 — Product and inventory
- Full product CRUD.
- Multi-image upload, preview, ordering, replacement, deletion.
- Product variants by color/model/year where appropriate.
- Product status: active, low_stock, sold_out, discontinued; visibility separate from stock status.
- Inventory movement ledger: opening balance, receiving, sale, adjustment, return.
- Atomic stock update and stock audit.
- Keep sold-out product detail public but disable checkout.

### Phase 2 — Orders and customers
- Customer checkout/inquiry-to-order workflow.
- Customer contact/address validation and privacy notice.
- Order statuses with defined transitions.
- Stock reservation and transactional decrement.
- Customer records and order history.
- Sales count only when the agreed order status is fulfilled/paid; document this business rule.
- Export CSV only with role checks and privacy safeguards.

### Phase 3 — News, promotions, company CMS
- Create/edit/delete/preview/schedule/publish news.
- Cover and inline image management.
- Categories: free oil change, trade-in, promotions, events, service notices, company news.
- Company profile/history and showroom gallery CMS.
- SEO metadata, slugs, canonical URLs, sitemap.

### Phase 4 — Customer care
- Inquiry queue, assignment, status, notes, follow-up.
- Phone link using verified phone.
- Zalo OA / Messenger / live chat integration only after account details and consent.
- Reviews pending moderation, response, verified-purchase marker.
- Service/maintenance booking.
- Registration/plate assistance, installment consultation, warranty intake.
- Test-ride booking and trade-in intake.
- FAQ and restock notification.

### Phase 5 — Admin governance and production
- Staff roles and permissions.
- Audit log.
- Reports and analytics.
- Backup/restore, retention, monitoring.
- CSRF, CSP, rate limits, upload hardening, production session store.
- Deployment with HTTPS and persistent storage.
- Accessibility and performance review.

## 9. UI/UX direction

- Visual identity: clean Honda-inspired red, white, dark charcoal, but do not misrepresent official corporate affiliation.
- Clear hierarchy, high-quality real product imagery, readable product specs and prices.
- Mobile-first responsive layouts.
- Customer navigation should be simple: Home, Products, News & Promotions, Services/Support, About, Store/Contact, Cart/Profile as implemented.
- Admin should use a dashboard/sidebar with clear modules, search, filters, empty/loading/error/success states, confirmations for destructive actions.
- Accessible forms, labels, focus states, keyboard operation, sufficient contrast.
- Avoid emoji as primary product imagery.
- Do not fabricate company facts or product details.

## 10. User's working preferences

- User communicates in Vietnamese and prefers practical step-by-step guidance.
- Use concise explanations, but be thorough for architecture and implementation plans.
- When user asks for code changes, act as a senior full-stack engineer: diagnose, plan, implement, test, audit, and report.
- Explain risky commands and avoid destructive operations without confirmation.
- Do not claim successful tests without executing them.
- End major coding milestones with a short list of concrete next steps.
- Skills vocabulary used in prior project discussions:
  - ARCHITECT: system architecture/data flow/structure.
  - UI-CRAFT: responsive and accessible UI.
  - CLEAN-CODER: modular code, validation, no hardcoded secrets.
  - SELF-AUDIT: bugs/security/performance review.
  - ROOT-FIX: evidence-based diagnosis and minimal fix.
  - WEB-EXPLAIN: explain files/flows/runbook.
  - WEB-UPGRADE: diagnosis, safe plan, implementation, verification.

## 11. Immediate instruction to Codex

Start by inspecting the actual repository state and git diff. Read this handoff and AGENTS.md. Do not blindly trust this document over current code. Run the project and report actual results. Then produce a prioritized stabilization plan and implement Phase 0 before adding more features. Preserve existing user work; do not overwrite unknown files or reset the branch.
