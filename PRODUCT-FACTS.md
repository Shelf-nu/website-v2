# Shelf — Product Facts (single source of truth)

> **Purpose:** the canonical, verified facts about Shelf for anyone — human or AI agent — writing or reviewing marketing / KB / AI-discovery content. **Read this before making any product claim.** The content truthfulness-gate and `scripts/check-product-claims.mjs` enforce the highest-risk rules below.
>
> **Why this file exists:** a stale "Native App Coming Soon — join the beta waitlist" claim shipped on the #1-ranking `/knowledge-base/shelf-mobile-app` page *after* the iOS app had launched, because there was no single place that said "the iOS app is live." This is that place.

`lastVerified: 2026-06-10`

## What Shelf is
- Open-source (**AGPL**), **QR-first asset & equipment management** platform (shelf.nu). Public repo: `github.com/Shelf-nu/shelf.nu`.
- For tracking equipment/assets a team **uses** — IT hardware, AV/camera gear, tools, vehicles, lab, education/media. **Not** retail/SKU/stock inventory.

## Mobile / apps
- **Shelf Companion (iPhone): LIVE on the Apple App Store since 2026-05-25** — `https://apps.apple.com/app/id6765639874`. iPhone and **iPad** (a native iPad app since 1.6.0; the App Store lists iPad devices and iPad screenshots; `supportsTablet: true` in apps/companion/app.json), iOS 15.1+, **free**, requires an existing Shelf account. A field **companion**: scan QR/barcodes, run live audits, manage custody, booking check-in/out; syncs with the web workspace.
- **Shelf Companion (Android): LIVE on Google Play since 2026-06-09** — `https://play.google.com/store/apps/details?id=com.shelf.companion`. **Free**, requires an existing Shelf account. Same field companion as the iPhone app (scan QR/barcodes, run live audits, manage custody, booking check-in/out).
- **Web app / PWA:** the full Shelf platform runs in any modern browser (iOS, Android, macOS, Windows, Linux) and installs as a PWA — no app store needed. The web app is the **complete platform / source of truth**; the native apps are optional companions.
- ❌ **Never say:** "native app coming soon", "join the (beta) waitlist", "the upcoming native app", "Android is in development / coming soon", "Shelf has no native app / no app-store option." Both Companion apps (iPhone + Android) are live.
- ✅ **Say:** "Shelf Companion is on the App Store and Google Play — free on iPhone & Android; listing iOS and Android in operatingSystem structured data is now correct; the web app works in any browser."

## Reports (verified 2026-11-08 against shelf.nu main @197f3b4)
- Reports are on the **Plus and Team** plans (`REPORTS_PLAN_TITLE`, apps/webapp/app/modules/reports/plan-copy.ts); Owners and Admins only.
- **CSV export on every report. PDF download on three only: Booking Compliance, Asset Inventory, Custody Snapshot** (`REPORTS_WITH_PDF`, components/reports/report-export-actions.tsx; the generate-pdf route handles only those three). ❌ Never say "chart-based reports export to PDF" or list Top Booked Assets, Monthly Booking Trends, Activity Summary, Utilization or Distribution as PDF reports.
- **Asset Utilization counts booking time only**, not custody. ❌ Never say "based on booking and custody time". For a quantity-tracked pool the **Usage Rate** is booked unit-time over the pool's capacity in the period, rebuilt from the stock ledger and capped at 100% (1 of 14 units for the whole period = 7%); **Days Booked** is booked time rounded up to whole days. Individual assets: days booked ÷ days in the period (`computeQuantityUtilization`, `modules/reports/helpers.server.ts`; verified 2026-11-17 against shelf.nu main @fe58055, shelf.nu#3352).
- Asset Inventory, Asset Distribution and Idle Assets count active assets only; Activity Summary, Utilization and Top Booked Assets keep archived assets' history inside the timeframe.

## Pricing (verify against `/pricing` + `src/data/pricing.ts`)
- **Free** — single user, unlimited assets, QR scanning, custody. $0.
- **Plus** — $34/mo or $190/yr (≈ $15.83/mo).
- **Team** (most popular) — $67/mo or $370/yr (≈ $30.83/mo). Unlocks **bookings/reservations** and multi-user; add-ons: audits, SSO, external barcode import.
- **Enterprise** — custom.
- ❌ **Never** call bookings/reservations or multi-user "free" — they are paid (Team plan). The free tier is single-user.

## Tracking methods (verified 2026-07-03 against product origin/main)
- Two tracking types, chosen at creation and **immutable**: **individually tracked** (default, one record per item) and **quantity-tracked** (one record with a count). ❌ Never say or imply items can be converted or merged between the two — no conversion exists.
- **Asset Models** group *individually tracked* units under one template (every unit keeps its own QR/custody/history). Grouping is editable anytime; quantity-tracked pools can NOT join a model. Asset Models and quantity tracking are on **every plan** (role-gated, not plan-gated).
- **Book-by-model** ("reserve 4x of a model, scan any 4 at pickup") is LIVE in production since 2026-06-29 (PR #2337). It rides on bookings, so it is **Team plan**. Keep "Asset Models on every plan" separate from "book by model" (paid).
- **Low-stock alerts** (re-verified 2026-10-28 against product origin/main + app.shelf.nu): set a Min quantity on a quantity-tracked asset. When free stock drops to or below it, every **Owner and Admin** gets an email, and whoever made the change sees an in-app notice. It fires on stock adjustments (web and phone), custody assignments, asset edits that change the quantity or the Min quantity (a title-only edit does not check) and **booking check-in consumption**. It fires once per dip, and a **"back in stock"** email follows when stock recovers. The asset list has a **Needs reordering** filter. ❌ Recipients are set by role (Owner + Admin); never say a user can choose who gets the alert.

## Calendar feed (verified 2026-09-17 against product origin/main + a live feed fetched from app.shelf.nu)
- **Subscribable booking calendar feed: LIVE since 2026-07-09** (shelf.nu PR #2602 merged; production migration applied the same day). Calendar page → **Subscribe** (or Account Settings → Calendars) → **Generate calendar link** gives a secret `https://app.shelf.nu/api/calendar/feed/<token>.ics` URL; the **Add to calendar** button opens it as `webcal://`.
- Works with **Google Calendar, Outlook, Apple Calendar** (any RFC 5545 client). **Team and Enterprise plans.**
- **One-way, read-only.** Includes reserved / ongoing / overdue / complete bookings from ~1 month back to 1 year ahead (drafts, cancelled, archived excluded). Each event: booking name + asset count, custodian (omitted if the member can't see custody), asset list, link to the booking, and a **reminder 1 day before the booking ends** ("Equipment due back tomorrow").
- Scope mirrors the member's in-app visibility: admins who see all bookings get the whole workspace (a shared team calendar); self-service/base get their own bookings.
- Calendar apps refresh subscribed calendars on their own schedule; the feed itself is cached for 5 minutes.
- ❌ **Never say:** "two-way calendar sync", "edit bookings from Outlook/Google", "real-time / instant sync", or that two-way sync is on the roadmap. None is built or committed.

## Booking approval (verified 2026-11-18 against shelf.nu main @669be38 + a read-only check on app.shelf.nu, shelf.nu#3322)
- **Opt-in, per requesting role.** Workspace settings → Bookings → **Booking approval** card has two switches, **Base users request bookings** and **Self service users request bookings**. Both are off by default. Owners and Administrators change them (`workingHours:update`); Managers cannot.
- **A request is a RESERVED booking with no approval stamp, never a new status.** It holds its items like any reservation, shows a **Pending approval** badge, and reports, exports and the calendar read it as Reserved. Never write "Pending" as a booking status.
- **Who approves:** Owner, Administrator, Manager (`booking:approve`). Base and Self-service cannot approve, their own requests included. Their own reservations (Owner, Administrator, Manager) are approved in the same write.
- **Approving and checking out are two steps.** A pending request cannot be checked out by anyone, approvers included, on any path (web, scan, bulk, mobile API). After approval a Self-service user checks out themself; a Base user's booking is checked out by an Administrator or Manager.
- **Saying no:** Revert to Draft takes an optional reason (500 characters), emailed to the custodian under "What to change". Re-reserving makes it pending again. An ended request cannot be approved.
- **Emails:** "Booking request received" replaces the reserved confirmation for a request; "Booking approved" goes out on approval.
- **Switching off:** new reservations by that role are final; waiting requests stay pending while either switch is on; both off releases them.
- **Plan:** no gate of its own. It rides on bookings, so it is Team (and Enterprise).
- **Companion:** the server guard applies to every phone build today. The phone's own **Pending approval** badge and **Approve request** button are merged but NOT on phones on 2026-11-18 (no production OTA or store build carries shelf.nu#3322). Until one does, say "approve in the web app".

## Facts settled by fixes (verified 2026-11-18 against shelf.nu main @669be38)
- **SSO sign-in started from the identity provider's dashboard** (an Okta tile, Microsoft My Apps) shows a **Continue to Shelf?** step naming the account before it signs in. A sign-in started at Shelf's own SSO page completes only in the browser that started it; opened elsewhere, the link reads "This sign-in link has expired or was opened in a different browser." (shelf.nu#3421)
- **Asset Activity Summary shows an asset's first location** ("Location set to ...", or "N units placed at ..." for a pool) for assets created from 2026-11-17 on, by any create path including import. There is no backfill: older assets have no first-arrival row. (shelf.nu#3418)
- **Web scanners keep the scanned list when a save gets no answer** and show a notice instead of an error page; the list is kept in the browser for twelve hours per signed-in user on the booking, kit and location scanners and the bulk-action scanner. (shelf.nu#3407)
- **Settings cards have link anchors** on Settings → General, Bookings and Emails (for example `/settings/bookings#automation`), with a copy-link icon beside the card title. The Booking approval card has no anchor yet. (shelf.nu#3423)

## Asset reminders (verified 2026-10-27 against product origin/main + a live test on app.shelf.nu)
- One-time reminders on **every plan**. **Repeating reminders** (daily, weekly, every 2 weeks, monthly, every 3 months, every 6 months, yearly, optional end date) on **Plus, Team and Enterprise only** (shelf.nu PR #2685, live 2026-10-27). Free = Repeat locked to "Never".
- Each repeat email names the next date; each occurrence that is sent writes a note on the asset. Archived asset = series shows **Paused**, advances silently (no email, no note) and resumes once reinstated.
- Reminder statuses, exactly as the list shows them: **Pending**, **Sending**, **Reminder sent**, **Paused**, **Not sent** (`reminder-status.ts`). **Not sent** = a one-time reminder whose date passed while its asset was archived; it is never sent later, even after a reinstate (`worker.server.ts`). The label is "Reminder sent", not "Sent". (verified 2026-11-19 against shelf.nu main @c505c29)
- Reminders are **not** driven by date custom fields (still set by hand). No work orders.
- ❌ **Never say:** "reminders do not repeat", "set the next reminder after each service" as the only option, or that repeating reminders are free.

## Overdue booking emails (verified 2026-12-08 against shelf.nu main @ac6fbb8, shelf.nu#3503; web deploy of that commit succeeded 2026-12-07)
- **An overdue booking is reminded every day.** The **Overdue** email and push go out at the end time; after that a **Still overdue** email (subject "⚠️ Still overdue (<booking>)", body "It was due back N days ago") goes out every 24 hours, counted from the booking's end time, to the same recipients as the Overdue email, with a push to the custodian. It stops when the booking is no longer Overdue (checked in, extended, cancelled, deleted).
- **No setting, no other interval, no plan gate of its own** (bookings themselves are Team). No booking note per reminder. Bookings that were already overdue at the 2026-12-07 deploy (about 15:00 UTC) have no queued reminder and got the single Overdue email.
- Do not write that the overdue email is sent once or does not repeat.

## Booking PDF templates (verified 2026-11-10 against shelf.nu main @a914d27, shelf.nu#3354 and #3371)
- The saved booking PDF layouts are **PDF templates** (model `PdfTemplate`; until 2026-11-09 "PDF documents"). **Every team workspace** has them, whatever its plan (`canUsePdfTemplates` reads only the workspace type: `apps/webapp/app/modules/pdf-template/access.ts`); the old plan gate `canCustomizePdfDocuments` is gone. A **personal workspace** has no templates and no card: it prints the built-in **Checklist** and the print dialog has no **Template** dropdown.
- Managed by Owners and Administrators under **Settings → Bookings**, card **PDF templates** (`requirePermission` on `workingHours: update`, `settings.bookings.tsx`). Strings: **New template name**, **Add template**, **Edit template**, **Save template**, **Duplicate**, **Make default**, **Delete**, badge **Default template**. New team workspaces start with **Checklist** (default) and **Check-out receipt**.
- Inactive custom fields are not offered and never print; one already on a template stays, marked *inactive*.
- ❌ **Never say:** "PDF documents", "Settings → General → PDF documents", "on paid plans a workspace keeps named PDF documents", or that a plan "does not include" the layouts. `scripts/check-product-claims.mjs` guards the old card name, settings path, button labels and plan gate (`PDF_TEMPLATE_RULES`, added in the pipeline PR of 2026-11-10).

## Booking delete and Discard draft (verified 2026-11-10 against shelf.nu main @a914d27, shelf.nu#3365)
- **Base and Self-service hold no `booking:delete`** on any path (web, mobile, bulk): `packages/permissions/src/matrix.ts`. Both hold `booking:archive` (Base gained it 2026-11-10), scoped to bookings they hold or created.
- **Discard draft** archives a DRAFT and nothing else (`archiveBooking({ discardDraft: true })`); it is offered on a draft to anyone who can archive but not delete, today Base and Self-service, in the booking page **Actions** menu and the bookings list row menu, with no confirmation on the web. It writes the status note *discarded the draft* and sets `archivedWithoutCheckin`. Owners, Administrators and Managers keep **Delete** on drafts and never see Discard draft.
- Companion: `canDiscardDraft` in the booking payload; the **Discard draft** action is live from Companion 1.8.0 (App Store release 2026-11-11, Google Play 1.8.0; build from c376ffcda contains shelf.nu#3365, verified 2026-11-13). Older builds hide Delete for Base and Self-service because the server computes `canDelete`.
- **Usage reports** (Top Booked Assets, Top Booked Kits, Monthly Booking Trends, Asset Utilization) share `REAL_BOOKING_WHERE` (`modules/reports/helpers.server.ts`): no drafts, no cancellations, and no booking archived before any check-out (`archivedWithoutCheckin: false`), discarded drafts included.
- ❌ **Never say:** "Self-service and Base users can delete their own booking while it is a Draft". A `check-product-claims` rule for this phrase (and for "with CSV/PDF export" on report rows) is queued in the pipeline state file until the three open PRs that correct the phrase have merged; see follow-up `claims-rules-after-pipeline-prs-merge`.

## Audits: unit counts and photo provenance (verified 2026-11-10 against shelf.nu main @a914d27, shelf.nu#3337 and #3136; both migrations ran on production 2026-11-09)
- Scanning a **quantity-tracked asset** on the web audit scan page asks **How many did you find?** (field **Units found**, button **All here (N)**, **Discard scan**; recount via a second scan or **Edit count**, dialog **Update count**). Labels from `auditCountLabel` in `@shelf/labels`: **8 of 14 pcs**, **16 of 14 pcs (+2)**, **0 of 14 pcs**, **14 pcs expected**, **3 pcs counted** (unexpected pool), **Not counted** (scan from a build that sent no count). Expected units = the units in the audit's scope (location placement, kit, custody), whole pool when unscoped. Overview, Complete Audit dialog and receipt add a **Units counted** line; the receipt adds a **Quantity** column. The Expected/Found/Not scanned/Unexpected tiles count assets, not units.
- Every audit photo stores `captureSource` (**Shelf app camera**, **Photo library**, **Web upload**, **Phone app**) and `capturedAt` (EXIF `DateTimeOriginal`). Flags from `describeAuditPhoto`: **Old photo** = taken more than 24 h before upload; **No date** = no capture time. Photos uploaded before the release show their upload time and are never flagged. Shown on the audit overview, scan details, Findings, preview and the receipt (which prints a key line).
- **Companion:** the count sheet (**Count units** / **Record**, re-scan opens **Update count**) and the camera/library photo source are live from Companion 1.8.0 (both stores, 2026-11-11; Audits and photo uploads were repaired for 1.8.0 by production OTAs a7b49fee and 09560efb on 2026-11-12, shelf.nu#3402, #3401; verified 2026-11-13 against shelf.nu main @daec944). Versions before 1.8.0 record a pool scan without a count (**Not counted**) and store photos as **Phone app**. The phone has no **All here** button and no **Edit count**: those are web-only.

## Hosting, data location and sub-processors (verified 2026-09-18 against product origin/main + live production)
- **Data:** Supabase (database, sign-in accounts, file storage) in AWS **eu-central-1, Frankfurt, Germany**.
- **Application servers:** Fly.io in **Amsterdam, the Netherlands**. Fly.io is compute only; it holds no customer data at rest. Cloudflare sits in front of app.shelf.nu.
- **Email:** Resend, sending through **Amazon SES in the United States** (sign-in codes, invitations, notifications).
- **Full sub-processor list:** Supabase, Fly.io, Cloudflare, Resend (Amazon SES), Stripe, Sentry (US), Microsoft Clarity, Crisp, PostHog, MapTiler, OpenStreetMap Nominatim. Canonical wording lives on `/knowledge-base/data-flow-chart` and `/privacy`.
- **Workspace isolation is in application code**: every query is scoped to the workspace, and a lint rule flags any query that is not. RLS is enabled with **zero policies**.
- ❌ **Never say:** "Row Level Security" / "RLS policies", "Frankfurt (Fly.io EU region)", "Fly.io Frankfurt", or "customer data does not leave the EU" (email delivery and error monitoring run in the US). `scripts/check-product-claims.mjs` enforces the first two.
- ✅ **Say:** "Data stored in the EU (Frankfurt), application servers in Amsterdam." "SOC 2 Type 2 certified infrastructure" is accurate (Supabase is SOC 2 Type 2); keep it.

## Users per plan and roles (verified 2026-11-09 against shelf.nu main @197f3b4)
- **Personal (free) and Plus: one user.** A personal workspace cannot invite anyone (`assertUserCanInviteUsersToWorkspace`, `apps/webapp/app/utils/subscription.server.ts`). **Team and Enterprise: unlimited users**, at a flat price per workspace, not per seat (`src/data/pricing.ts`).
- Not every feature is on every plan: bookings (and book by model) are Team; Reports are Plus and Team; repeating reminders are Plus, Team and Enterprise.
- ❌ **Never say:** "unlimited users on all plans" / "on every plan", or "all features are available on every plan". `scripts/check-product-claims.mjs` enforces both (`PLAN_CLAIM_RULES`).
- **Manager role** (Team workspaces, since 2026-10-15): sees, creates, checks out, checks in, cancels and deletes every booking, assigns custody to anyone, creates and runs audits; reads the team but does not change workspace settings, billing or members; no dashboard or Reports. Adds and edits assets and kits only when the workspace owner switches that on (`packages/permissions/src/matrix.ts`, shelf.nu#3306).
- **Model reservations hold against named bookings:** when other bookings reserved every free unit of a model for the dates, its units show **Reserved by model** in **Manage assets** and cannot be ticked (`components/booking/availability-label.tsx`, shelf.nu#3023).

## Social proof (verify before quoting)
- "3,000+ teams"; **5.0 on G2**. Marquee customers incl. Chicago Bulls, UC Berkeley, British Airways, Kent State, USS Midway Museum, University of Missouri (`src/data/customer-logos.ts`).

## Comparison-content rules
- Be **honest** in competitor comparisons — don't claim Shelf wins on every axis. Where a competitor is genuinely stronger (e.g. deeper integrations, CMMS depth, enterprise features), say so.
- Lead with the real, uncopyable wedge: **genuinely free + AGPL open-source + self-host + QR-first.**

## Workspace access and visibility (verified 2026-11-16 against shelf.nu main @7ea81cb)
- **A lapsed Team workspace is refused on the web AND on the phone.** A Team workspace whose owner's tier limit is back to `free` or `tier_1` (trial or subscription ended), or one a Shelf admin disabled, shows **Workspace disabled** in the browser, and since shelf.nu#3367 the mobile API refuses it too (403 "Workspace inactive"), reads and writes, so Shelf Companion cannot keep working in it. Personal workspaces are never refused for their tier; a custom tier limit never counts as lapsed; self-hosted with premium features off, only the admin switch refuses. Data is kept. Shelf staff (the system `ADMIN` role, not a workspace Administrator) are never refused on either surface (`isAdmin` in `routes/_layout+/_layout.tsx`, `getMobileWorkspaceInactiveReason` in `modules/api/mobile-auth.server.ts`); never write that exception into customer copy.
- **On an individually tracked asset, the Checked out badge's hover card follows the visibility toggles** (shelf.nu#3409, `/api/assets/:id/ongoing-booking`): it names the booking holding the asset only when the viewer may see its custodian (custody visibility, or their own booking), and links to it only when they may open it (booking visibility, or their own booking). This fact covers individual assets only; a quantity-tracked asset's badge uses a different card (`quantity-breakdown`), so never extend the sentence to pooled stock.

## Barcode values (verified 2026-11-17 against shelf.nu main @fe58055, shelf.nu#3414)
- **A barcode value is taken only while it is attached to an asset or a kit.** Deleting the asset or kit (single or bulk), or removing the barcode in the edit form, frees the value at once; the next asset, kit or import that submits it takes it with the type it submitted (`releaseUnattachedBarcodes`, `modules/barcode/service.server.ts`). A value a live asset or kit holds is still refused, and the error names that item. ❌ Never say a deleted item's barcode stays reserved or cannot be reused.

## Maintenance — the "agentically compiled" part
1. A scheduled IC (GitHub Action and/or Claude routine) re-verifies the volatile facts — App Store listing, GitHub releases/tags, the pricing config, the latest `/content/updates` changelog — refreshes `lastVerified` + this file, and opens an issue if reality has drifted.
2. `scripts/check-product-claims.mjs` runs in CI and on the IC cadence: it greps content for the ❌ phrasings above and fails/flags, so a stale claim can never quietly ship again. (This is what would have caught the mobile-app page.) Update its patterns when the facts here change.
3. Every content workflow (e.g. the `/alternatives` wedge) and its truthfulness-verifier must read this file first.
