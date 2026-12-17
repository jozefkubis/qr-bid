# QRBid — Architecture Context

**Status:** Draft v0.8 — AUTH-001, BID-001/002/003/004, END-001/002/003 and EDIT-001 approved; other decisions remain open.

## Architecture Goal

Build a small, secure, maintainable QR-code auction SaaS as a **modular monolith in Next.js**. Prioritize the first real parking-space auction and a usable mobile bidding experience. Avoid extra services and speculative abstractions.

## Stack

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Application | Next.js App Router, React, TypeScript | Pages, server-side logic, API boundaries |
| UI | Tailwind CSS | Responsive UI; visual rules live in `ui-context.md` |
| Authentication | Clerk | Sign-in, identity, session verification |
| Database | Supabase PostgreSQL | Auctions, bids, user-linked records |
| Live updates | Supabase Realtime | Display committed auction/bid changes; never validate bids |
| Images | Supabase Storage | Auction photos with access policies |
| Transactional email | Resend | Transactional auction-result notifications from a database outbox |
| User correspondence | Zoho Mail | Communication through the approved [contact mailboxes](legal-decisions.md#kontaktné-adresy) |
| Hosting | Vercel | Deploy Next.js application |
| Version control | GitHub | Source and review history |
| QR and PDF | Libraries to select later | Shareable auction QR and A4 poster export |

No Prisma, Liveblocks, Trigger.dev, Vercel Blob, microservices, or payment provider in the MVP.

## Environment Boundaries

Localhost and Vercel Preview use Supabase DEV and Clerk Development. Vercel Production uses Supabase PROD, Clerk Production and Resend. Database, Storage and Realtime follow the same project URL. See the [Feature 29 audit](feature-specs/29-environment-isolation-audit.md) for verified scope and remaining differences.

## System Boundaries

- `app/` — Routes, pages, layouts, and thin server entry points.
- `components/` — Reusable UI and auction-specific presentation.
- `lib/` — Small infrastructure helpers, including authenticated server access to Clerk and Supabase.
- `features/` — **Optional**, introduce only if feature complexity justifies it; do not scaffold preemptively.
- PostgreSQL — Source of truth for bids, auction timing, and highest valid offer.
- Supabase Storage — Auction images in the `auction-photos` bucket. Stage C uses public object reads for approved unlisted visitor media; authenticated upload/delete policies still require ownership of the active auction.
- Resend — Delivery mechanism, not source of truth for auction state.

Keep domain rules server-side. Browser clients must not be able to write trusted bid state directly.

## Data Model

- **User profile:** Stage A uses an internal UUID and a unique `clerk_user_id` mapped to the verified text `sub` from a native Clerk Third-Party Auth session token. Email remains in Clerk. Feature 15 stores a private display name synchronized from the server-verified Clerk profile and a `preferred_locale` synchronized from the active supported locale; missing locale falls back to `en`. Phone remains unverified and is neither synchronized nor shared by Feature 15.
- **Auction:** Stage B persists an internal UUID, immutable owner profile UUID, title, optional description, public user-authored free-text location, EUR amounts in integer minor units, start/end times and timestamps. Location accepts 2–120 trimmed characters and is not automatically translated; new application-created auctions require it, while records created before the location migration may remain null until explicitly backfilled. Stage C adds ordered photo metadata with cascading deletion. Active/ended presentation is derived from trusted timestamps; bids, cancellation state and broader lifecycle persistence remain in later approved stages.
- **Bid:** auction, bidder identity, amount, accepted timestamp; immutable accepted bid history.
- **Notification delivery:** Feature 15 uses a transactional outbox with stable per-message idempotency, stale-message `superseded` closure, temporary-error retries after 1, 5 and 30 minutes, and a permanent-failure state. Supabase Cron runs the database cycle and invokes the protected existing-app worker through `pg_net`; the dedicated request secret is read from Vault. Delivery failure never moves an already issued 48-hour response deadline.
- **Feature 29 G.8.1 (approved)** — Keep Vercel Hobby and Supabase Cron with zero additional fixed operating costs and no new paid services. HMAC is approved for future worker authorization. The current shared-secret check remains in place. G.8.2 validates local delivery settings before claiming outbox jobs.
- **Feature 29 G.8.3** — After shared-secret authentication, server-only `QRBID_NOTIFICATION_WORKER_MODE` defaults to `disabled`. Only exact `live` with Vercel production markers, approved production origins and production Clerk key types can reach the outbox. `simulate` renders a synthetic message without contacting services. Production configuration is a mandatory pre-merge gate per the Feature 29 checklist.

Store monetary values as exact decimal or integer minor units, **never floating-point arithmetic**. Store timestamps in UTC and render them in the appropriate user-facing time zone. Do not finalize schema or RLS policies before the bid and visibility rules are approved.

## Identity, Visibility, and Authorization

- A registered account may create auctions and bid on other users' auctions.
- Auctions are **unlisted**: accessible by direct URL/QR, without a public catalog. Anyone with the URL can view the permitted public auction detail without signing in.
- Authentication is required to place a bid or manage an auction. A verified email address in Clerk is additionally required to bid.
- [GDPR-004](legal-decisions.md#gdpr-004--minimalizácia-údajov) defines the approved registration data scope and supersedes the earlier phone-collection requirement in AUTH-001. Verify the actual Clerk configuration before changing the registration flow.
- Every server mutation verifies Clerk identity and ownership/permission; never trust user IDs, auction status, price, or deadlines supplied by the browser.
- Stage B auction creation uses a Server Action that re-verifies Clerk identity, derives `owner_id` from the current profile and validates text, exact minor-unit money conversion and a future end time. Database constraints independently enforce title/description bounds, positive safe-range amounts, EUR and `ends_at > starts_at`.
- Owner-scoped auction SELECT/INSERT uses RLS against the verified Clerk `sub` through `profiles`; authenticated UPDATE/DELETE and all anonymous auction grants remain absent until a later stage explicitly needs them.
- Stage C keeps direct auction UPDATE/DELETE grants absent. Narrow authenticated database functions lock the target row, derive ownership from the Clerk JWT mapping and require an active auction before changing or deleting it. Stage D must extend the same locked operations with accepted-bid checks.
- Bid-aware photo metadata and Storage policies must not query the private `bids` table as the caller. They use a narrowly granted `SECURITY DEFINER` boolean helper in the unexposed `private` schema, with an empty search path, while direct `anon` and `authenticated` table access to `bids` remains revoked.
- Public real-auction reads use a parameterized database function that returns only title, public location, description, EUR pricing, times and ordered photo paths. It does not return owner/profile IDs, Clerk subjects, emails or bidder data. Direct anonymous table access remains unavailable.
- Auction photos are limited to five objects of at most 5 MB each and MIME types JPEG, PNG or WebP. The bucket enforces size/type and the server validates them before upload. Object keys use `<auction UUID>/<random UUID>.<extension>`; metadata records the path and stable sort slot. Partial create uploads remove written metadata/objects before rolling back the new auction.
- Authenticated owners receive active-auction Storage SELECT only so the Storage API can resolve objects before an authorized delete. Deletion treats an empty/partial Storage response as failure and keeps database metadata; whole-auction cleanup lists the owned auction folder first so retry can also remove orphaned objects from an earlier partial failure.
- Next.js Server Actions allow a 26 MB multipart body for the maximum five 5 MB photos plus form overhead; individual-file and count validation remains stricter. Hosting request limits must be verified before production deployment and may require direct authenticated Storage uploads if the platform limit is lower.
- Clerk ↔ Supabase identity uses native Clerk Third-Party Auth. User-scoped Supabase clients pass the current Clerk session token. RLS compares the token's verified text `sub` with `profiles.clerk_user_id`; it does not assume `auth.uid()` equals a Clerk ID. `profiles.id` remains an independent internal UUID.
- Enable RLS on exposed Supabase tables and define least-privilege policies. Keep privileged keys on the server only. Protect contact details from public access. After `interest_confirmed`, release only name and verified email symmetrically between the auction owner and the current confirmed bidder through a server-authorized protected flow; do not share phone in MVP. Revoke that pair's result-contact access if the confirmed bidder is marked withdrawn, and do not release contacts to a replacement bidder before their own confirmation.

## Bid Processing — Critical Invariants

Feature 18 derives public auction-scoped bidder numbers from each bidder's first accepted amount, using the strictly increasing amounts enforced by the bid transaction. A separate authenticated RPC uses the verified Clerk subject and returns only the caller's own number. The route resolves the caller's avatar from the current Clerk session outside shared caches.

1. Only an authenticated and authorized bidder can submit a bid.
2. The server/database validates auction eligibility, end time, minimum accepted amount, and the bidder's permission.
3. **Acceptance is atomic and concurrency-safe in PostgreSQL**: concurrent bids cannot both be accepted against the same stale highest amount. The transaction rechecks current state under an appropriate locking/serialization strategy.
4. A rejected bid does not change auction state. Accepted bids have an auditable record.
5. The client never decides whether a bid won or is valid; Supabase Realtime only publishes committed changes.
6. **BID-001 (approved):** The auction owner cannot bid on their own auction. Enforce this against authenticated identity and persisted ownership on the server/database, not only in UI.
7. **BID-002 (approved):** The minimum increment is a lower bound, not a fixed step. A bidder may submit any monetary amount at least the current highest accepted bid plus the auction minimum increment. When there are no accepted bids, BID-003 applies.
8. **BID-003 (approved):** The first accepted bid may equal the starting price; the minimum increment applies only after an accepted bid exists.
9. **BID-004 (approved UI requirement):** Provide a clearly labeled custom bid amount input (e.g. “Enter your own amount”) so bidders can enter any valid amount meeting BID-002/BID-003; any suggested amounts are optional conveniences, never the only way to bid. The server applies the same validation regardless of input method.
10. Idempotency/retry and spam/rate-limit safeguards must be specified before bidding goes live.

**Implementation proposal, not yet approved:** a narrowly scoped server endpoint calling a transactional PostgreSQL function for bid acceptance. Review privilege boundaries, RLS, callable function grants, and identity verification before selecting the exact mechanism.

## Auction Editing

#### Feature 12 Stage D transactional bidding (2026-11-13)

- `bids` stores accepted absolute amounts and a bidder-scoped request UUID. Direct Data API writes are revoked; the only bid mutation is a narrowly granted authenticated database function.
- Bid acceptance derives the bidder from the verified Clerk JWT/profile mapping, locks the auction row, checks an exact request replay before mutable auction state, then validates ownership, database time and the latest minimum in the same transaction. Exact retries return the original accepted record; reuse of the request UUID with another amount is rejected.
- Public auction reads aggregate the current highest amount, count and anonymous amount/time history without returning `bidder_id`. Owner bid summaries are exposed through a separate identity-checked function.
- The same auction-row lock protects owner update/delete decisions. Once a bid exists, details, schedule, photos and deletion are denied; an active owner may publish a timestamped `auction_notes` update instead.

#### Feature 12 Stage E Realtime (2026-11-13)

- An after-insert trigger on accepted `bids` emits a public Supabase Broadcast signal to `auction:{uuid}:bids`. Public channel visibility matches the approved anonymous unlisted detail; the UUID-scoped topic is shareable in the same way as the auction URL.
- The payload contains only `{ changed: true }`. It never carries amount, bidder identity or authoritative auction state. Clients respond by refreshing the server-rendered detail from `get_public_auction`; PostgreSQL remains the only bid validator and source of truth during Realtime outages.
- The trigger function has an empty search path and no direct `PUBLIC`, `anon` or `authenticated` execute grant. The browser uses only the publishable key and removes its channel on unmount.

#### Feature 13 My Bids overview (2026-11-17)

- The protected My Bids list uses one authenticated, bidder-scoped database function. It derives the current profile from the verified Clerk JWT `sub`; the browser cannot select another bidder or provide an identity parameter.
- The function reads the private `bids` table as `SECURITY DEFINER` with an empty search path, has no `PUBLIC` or `anon` execute grant, and is granted only to `authenticated`. Direct client table access remains revoked.
- It returns one row per auction with only card data: auction UUID/title/currency/end time, first photo path, current highest amount, the caller's latest accepted amount/time and a database-derived `leading`, `outbid` or `ended` state. No other bidder ID, profile or contact field crosses the boundary.
- Ended state uses PostgreSQL `statement_timestamp()`. The list is loaded on entry and re-entry; Realtime remains limited to the public auction detail and never determines list state.

- **EDIT-001 (approved):** After the first accepted bid, lock the auction starting price, minimum increment and scheduled end time. Enforce this in server/database authorization and update logic, not only by disabling form fields.
- Whether title, description, images or other fields may be edited after bidding starts remains undecided. Early cancellation is permitted under END-002; the remaining cancellation UX and pre-first-bid editing rules remain open.

## Auction End and Notifications


#### Feature 19 early cancellation (2026-11-27)

- Cancellation is stored on the auction as `cancelled_at` and a trimmed public `cancellation_reason` of 1–500 Unicode characters. It preserves the original deadline, URL and accepted bids. The cancellation status takes precedence over schedule-based display.
- Cancellation, new bid acceptance and finalization start share the auction-row lock and evaluate fresh database time after locking. A cancelled auction is excluded from the Cron candidate scan and the finalization start function. An already accepted bid request still replays with its original amount.
- Photo publication and removal of gallery references share the same auction lock. The authenticated application server stages new objects before publishing references and physically removes objects after deleting references. Server-only Storage writes use the existing secret and a narrowly authorized RPC for gallery metadata. Cancellation preserves all committed references. Physical cleanup failures may leave an unreferenced object.
- The existing public auction Broadcast channel sends a minimal cancellation refresh event. The detail reloads the safe public RPC and preserves Feature 18 bid labels.

- **END-002 (approved):** The auction owner may cancel an auction before its scheduled end, including after accepted bids exist, for personal or other reasons. Cancellation is a distinct terminal state (`cancelled`) from normal completion (`completed`); no winner is declared on cancellation. Accepted bid records remain preserved for audit, and no further bids are accepted. Authorization, status transition and race conditions with concurrent bids must be enforced transactionally on the server/database.
- **END-003 (approved):** The auction owner must provide a non-empty cancellation reason when cancelling early. The reason is stored with the cancelled auction and displayed to people viewing its auction page, including affected bidders. Validate the reason server-side and persist it atomically with the cancellation; do not allow cancelling without a reason. Exact length limits and presentation details remain open.
- Cancellation notifications to affected bidders are planned; precise recipients, timing and delivery guarantees remain to be specified before implementation.

- **END-001 (approved):** Auctions end at their fixed scheduled end time. Accepted bids never automatically extend the deadline.
- Auction end and bid acceptance must be evaluated against trusted server/database time, not a browser countdown. A bid arriving at or after the deadline is rejected, even if the client countdown has not updated. The exact timestamp boundary and transaction semantics must be tested before implementation.
- The final winner is derived from the accepted bids under approved ending rules.
- **WIN-001 (approved):** Rank each account once by its highest valid accepted bid. If the current candidate declines, expires or later withdraws after confirmation, offer sequentially to the next unused account for that account's own highest amount. Continue until a candidate confirms or the ranking is exhausted. Each contacted bidder may accept or decline; no automatic purchase obligation or automatic transfer is created by this fallback workflow.
- **WIN-002 (approved):** Every contacted bidder, including the original highest-ranked bidder, has 48 hours from the moment their offer is made available in My Bids. `issued_at` and `expires_at` use trusted database time, and the exact same deadline appears in the app and email. Failed delivery or retry does not move the deadline.
- **WIN-003 (approved):** If a contacted bidder does not respond before the exact deadline, the offer expires and the system automatically proceeds to the next eligible bidder in rank order. Expiry and advancement must be idempotent and concurrency-safe; a partial unique index must enforce at most one active offer per auction.
- **WIN-004 (approved):** Response versus expiry is decided only after locking the authoritative finalization/offer rows and then evaluating fresh database wall-clock time with `clock_timestamp()`. At `clock_timestamp() >= expires_at` the offer is expired, including exact equality; request arrival time does not override this boundary.
- **WIN-005 (approved):** Confirmation of interest and completion of sale are separate events. After confirmation, both parties receive a result email linking to the protected app area. Only the owner and current confirmed bidder can read each other's name and verified email there; phone is not shared. Result-contact access ends on recorded withdrawal and moves to a replacement bidder only after that bidder confirms.
- **WIN-006 (approved):** Confirming interest authorizes the owner to contact the bidder through the bidder's verified email so both parties can continue their direct discussion. It is not a payment, automatic sale completion or automatic purchase contract inside QRBid. QRBid does not expose or send phone numbers; the owner may voluntarily share their own phone number in a later personal email.
- If no valid bid exists or the ranking is exhausted, close the workflow without a confirmed bidder and notify the owner. A later attempt uses a new auction rather than reopening this finalization.
- Feature 15 implements Supabase Cron approximately once per minute for finalization/expiry and a protected existing-app worker for the transactional outbox. A dedicated worker secret is stored in Supabase Vault and the QRBid server environment. Temporary delivery failures retry after 1, 5 and 30 minutes with stable idempotency; permanent failures are recorded. The migration safely performs no HTTP call until both named Vault secrets are configured.
- In MVP only the owner records a confirmed bidder's withdrawal through **Continue with the next interested bidder**. Recording `sale_completed` sends a separate result e-mail to both parties. Production mail uses `QRBid <aukcie@mail.getqrbid.com>` without a dynamic user Reply-To.
- Emails must respect EN/SK language preference; seller-authored text is not auto-translated.

## Public UI and QR

- Mobile-first auction detail is the main QR destination.
- The bidding UI includes an explicit custom-amount field (BID-004), in addition to any optional quick-bid choices. Display the minimum permitted amount and validation feedback clearly.
- QR encodes the auction's shareable URL; the A4 poster uses that same destination.
- Public access via a link is **not** a guarantee of secrecy: links can be forwarded.
- Design tokens and UI composition belong in `ui-context.md`; coding conventions in `code-standards.md`.

## Internationalization

- `next-intl` provides EN/SK locale routing and message catalogs. User-facing pages always use `/en/...` or `/sk/...`; route identifiers and user-generated auction content are not translated.
- One root `proxy.ts` composes Clerk with locale routing. Explicit locale prefixes always win. Unprefixed legacy URLs use the manually saved `qrbid_locale` cookie, then weighted `Accept-Language` matching for only `en` or `sk`, then English fallback. Czech and other unsupported languages do not imply Slovak.
- A manual switch writes the locale cookie through a validated server action with `SameSite=Lax`, `Path=/`, a one-year lifetime and `Secure` on HTTPS. Visiting a shared localized URL does not overwrite the saved preference.
- Clerk components receive the matching official `@clerk/localizations` resource. Provider-controlled OAuth pages can remain outside QRBid's localization control.

## Open Decisions — Resolve Before Implementation of Affected Features

1. **Resolved (AUTH-001):** Clerk verifies email. The approved data scope is governed by GDPR-004. Collection and synchronization details require verification.
2. **Resolved (BID-001):** Auction owners cannot bid on their own auctions.
3. **Resolved (BID-002):** Minimum increment is a lower bound; higher arbitrary amounts are permitted (subject to currency precision).
4. **Resolved (BID-003):** The first bid may equal the starting price; subsequent bids must meet BID-002.
5. **Resolved (END-001):** Fixed auction end time, without automatic extensions.
6. **Resolved (BID-004):** Bidder can enter a custom monetary amount; optional quick bids do not replace this input.
7. **Resolved (EDIT-001):** Lock starting price, minimum increment and end time after first accepted bid.
8. **Resolved (END-002):** Owner may cancel early even after bids; cancelled is not completed, no winner, retain bid audit history and block new bids.
9. **Resolved (END-003):** Early cancellation requires a reason visible to auction viewers.
10. **Resolved (WIN-001):** On refusal by the highest-ranked bidder, offer sequentially to the next eligible bidder by bid amount; each can accept or decline, until accepted or exhausted.
11. **Resolved (WIN-002):** Every contacted bidder has 48 hours from database-backed availability in My Bids; email failure or retry does not change the deadline.
12. **Resolved (WIN-003):** An unanswered offer expires after 48 hours and the next eligible bidder is contacted automatically.
13. **Resolved (WIN-004):** After locking, database time decides the boundary; equality with `expires_at` means expired.
14. Still open: remaining currency, precision and tie/concurrency questions. LEGAL-002 excludes self-service bid withdrawal or deletion.
15. Auction lifecycle: draft/publish, edits to other fields after first bid, cancellation UX details, precise end semantics.
16. **Resolved for MVP:** current confirmed owner/bidder pair sees only name and verified email after confirmation; phone is not shared and access is removed on withdrawal. Display name comes from the server-verified Clerk profile, while the private QRBid profile persists display name and `preferred_locale` with `en` fallback. Confirming interest permits direct email contact and continued discussion, but is not payment, automatic sale completion or an automatic contract inside QRBid.
17. **Resolved for Stage A:** native Clerk Third-Party Auth, request-scoped user token, text `sub` mapped to an internal profile UUID, and least-privilege profile RLS. Hosted configuration and A/B/anonymous verification remain pending.
18. **Resolved for Feature 15:** approximately minutely Supabase Cron, protected QRBid outbox worker with a Vault-held dedicated secret, stable idempotency and retries after 1, 5 and 30 minutes.
19. **Partially resolved for Stage C:** unlisted auction media uses public object reads, with owner-only active-auction upload/delete; five files, 5 MB each, JPEG/PNG/WebP. The approved retention targets are in GDPR-002. Public media access and participant history require a future implementation and legal and technical review.
20. The initial release is free under LEGAL-006. Future monetization remains open.

## Architecture Invariants

1. One Next.js application; no microservices for MVP.
2. Database is the authority for auction state and accepted bids.
3. All mutations authenticate, authorize, and validate input on the server; RLS provides defense in depth.
4. Accepted bid processing is atomic and race-safe.
5. Private personal data and privileged credentials are never exposed to public clients.
6. Realtime is for display, not enforcement.
7. Changes are made in small, tested increments; unresolved behavior is documented before coding.
