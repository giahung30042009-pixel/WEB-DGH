# Instructions for AI coding agents

## Project identity
Build and maintain HEAD HONDA DGH, a Vietnamese motorcycle retail/customer-support website with two separate interfaces:
- Customer: `/`
- Admin: `/admin`
Both must use the same backend API and database.

## Mandatory workflow
1. Read `README.md` and `docs/PROJECT_HANDOFF.md` before changing code.
2. Inspect the current repository and git status. Never assume the handoff describes code that has not been verified.
3. Diagnose root cause before patching. Prefer small, reviewable changes.
4. For every feature, consider Customer UI, Admin UI, API, database migration, validation, authorization, accessibility, responsive behavior, and tests.
5. Do not claim a test passed unless you ran it and can report the command and result.
6. After changes, summarize files changed, behavior, tests, known limitations, and next steps in Vietnamese.

## Product and business rules
- Customer and Admin are separate interfaces but share one source of truth.
- Admin actions must be authorized on the server, not merely hidden in the browser.
- Product availability states should distinguish available, low stock, sold out, and discontinued/hidden.
- Sold-out products remain viewable but cannot be purchased.
- Stock changes must be auditable. Never treat an order as sold until the business-defined completed/paid state.
- Product images need upload, preview, ordering, replacement, and deletion controls; validate actual file content, MIME, extension, size, and image dimensions.
- News content must support drafts and published posts; only published content is public.
- Customer reviews should default to pending moderation. Only verified purchases may receive a verified-purchase badge.
- Customer personal information must be minimized and protected.
- Do not invent company history, address, phone, prices, promotions, warranty policies, or dealer authorization claims. Keep placeholders until verified by the business.
- Do not imply Honda corporate affiliation or authorized-dealer status unless the owner supplies proof and approved wording.

## Engineering and security requirements
- Keep secrets, database files, uploaded customer data, and environment files out of Git.
- Use environment variables for secrets and deployment configuration.
- Validate and normalize all server inputs; use parameterized SQL.
- Add CSRF protection for session-authenticated state-changing routes, secure cookie settings, rate limits, and production session storage.
- Use role-based access control for future staff roles.
- Add audit events for sensitive admin operations.
- Use safe output encoding and avoid unsafe HTML injection.
- Restrict upload types using content inspection, enforce size limits, generate server-side filenames, and store uploads safely.
- Add database migrations and backups before production use.
- Handle concurrent inventory reservation/checkout in database transactions.
- Avoid adding real payment processing without explicit requirements and a secure provider integration.

## Code style
- Prefer small modules and clear boundaries over a monolithic server file.
- Keep API responses consistent and errors useful but non-sensitive.
- Use semantic HTML, keyboard-accessible controls, responsive layouts, and Vietnamese UI copy.
- Add automated tests for authentication, authorization, product CRUD, inventory, news publication, inquiries, and reviews.
- Keep README setup instructions synchronized with actual implementation.
