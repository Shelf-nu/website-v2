#!/usr/bin/env node
/**
 * check-product-claims — flags stale / false product claims across the site,
 * in BOTH marketing copy and structured data (what Google + AI answer engines
 * read). Source of truth: PRODUCT-FACTS.md — update the rules below when the
 * facts there change. Exits non-zero on any hit, so CI + the growth IC catch
 * staleness before it ships. Real cases this guards (each shipped or nearly):
 *   • "Native App Coming Soon / join the beta waitlist" on the #1 mobile-app KB page
 *   • "Coming Soon: Bookings on Mobile … upcoming Shelf native app" on /features/bookings
 *   • a "Mobile App — Coming Soon" badge in the homepage feature nav
 *   • an Android operatingSystem in JSON-LD when no native Android app exists yet
 *
 * Usage:
 *   node scripts/check-product-claims.mjs                       # full-repo scan (push to main + weekly cron)
 *   node scripts/check-product-claims.mjs --changed <files...>  # PR: scan only the files the PR changed
 */
import { readFileSync, readdirSync, statSync } from "fs";
import { join } from "path";

// Both Shelf Companion apps are LIVE — iPhone (App Store, 2026-05-25) and
// Android (Google Play, 2026-06-09) — and do scanning, audits, custody, and
// booking check-in/out. So ANY "coming soon" / waitlist framing for the
// mobile / native / iPhone / Android app is now stale (the per-rule `unless`
// Android exception was removed), and listing iOS *and* Android in
// operatingSystem structured data is correct. These run over BOTH copy
// (content) and code (src badges, JSON-LD), matched per line — so phrasing
// variants ("Mobile App … Coming Soon", "Coming Soon: Bookings on Mobile")
// are caught, not just one exact string.
const MOBILE_LIVE_RULES = [
  { re: /(mobile|native|iphone|ios|android)[ -]?app[^\n]{0,40}coming soon/i,
    why: "Shelf Companion is LIVE on iPhone and Android — don't label the app 'coming soon'." },
  { re: /coming soon[^\n]{0,40}(on mobile|mobile|native app|iphone|ios app|android|companion)/i,
    why: "Shelf Companion is LIVE — don't say the mobile app / bookings-on-mobile is 'coming soon'." },
  { re: /upcoming[^\n]{0,30}native[^\n]{0,12}app/i,
    why: "The native Shelf Companion app already shipped (iPhone + Android)." },
  { re: /join the (beta )?waitlist/i,
    why: "Both apps are live — link to the App Store / Google Play, not a waitlist." },
];

// Code-only claims that feed Google + LLMs directly (structured data).
// Run on .ts/.tsx only — prose MDX can legitimately mention iOS without Android
// (e.g. an iPhone-specific KB step), which would false-positive here.
const SRC_ONLY_RULES = [
  { re: /operatingSystem"?\s*:\s*"(?=[^"]*\biOS\b)(?![^"]*\bAndroid\b)[^"]*"/i,
    why: "Shelf Companion is LIVE on Android (Google Play, 2026-06-09) — platform operatingSystem structured data must list Android alongside iOS (e.g. \"Web, iOS, Android\")." },
];

// Hardcoded prices are the other way stale claims ship. Every price the site
// publishes must come from src/data/pricing.ts or src/data/pricing.addons.ts
// (the latter verified against Stripe) so one edit updates every surface.
// This caught nothing historically because nothing checked — meanwhile the
// pricing FAQ published "Alternative Barcodes ($170/yr)" for months while a
// live monthly price for the same add-on went unmentioned.
const PRICE_RULES = [
  { re: /\$\d[\d,]*(\.\d{2})?\s*\/\s*(mo|month|yr|year|user)/i,
    why: "Hardcoded price. Import it from src/data/pricing.addons.ts (add-ons) or src/data/pricing.ts (plans) instead — see the add-on price helpers." },
  { re: /\$\d[\d,]*(\.\d{2})?\s*(per|a)\s+(month|year|user|seat)/i,
    why: "Hardcoded price. Import it from src/data/pricing.addons.ts or src/data/pricing.ts instead." },
];

// Files allowed to contain literal price strings: the data modules that ARE
// the source of truth, plus PRODUCT-FACTS.md which documents them for humans.
const PRICE_RULE_EXEMPT = [
  "src/data/pricing.ts",
  "src/data/pricing.addons.ts",
  "src/data/pricing-audit.txt",
  "PRODUCT-FACTS.md",
];

// ---------------------------------------------------------------------------
// THIS REPOSITORY IS PUBLIC.
//
// Anything committed here — source, comments, commit messages — is world
// readable, permanently, including via the commit history after a later edit.
// Business internals have no business being in it. This rule exists because
// they were: a PR description and several code comments carried per-add-on
// subscriber counts, a named customer with their invoice number, and a
// negotiated licence price we had explicitly decided not to publish.
//
// Only prices and facts we publish on the website belong in this repo.
// Everything else stays in Stripe, PostHog, or the sales tooling.
// ---------------------------------------------------------------------------
// Never legitimate anywhere in the repo.
const CONFIDENTIAL_RULES = [
  { re: /\b(acct|prod|price|sub|cus|in|txn|ch)_[A-Za-z0-9]{14,}\b/,
    why: "Stripe object identifier in a public repo. Reference the product by name, not by id." },
  { re: /\binvoice\s+[A-Z0-9]{6,}-\d{3,}/i,
    why: "Invoice number in a public repo. Never reference a customer invoice in source." },
];

// Our own business volumes. Scoped to code, NOT content — comparison pages
// legitimately cite a competitor's published customer count ("Sortly ... over
// 30,000 customers"), which is a public fact about someone else, not ours.
const OUR_METRICS_RULES = [
  { re: /\b\d[\d,]*\s+(paying\s+)?(subscribers?|subscriptions?)\b/i,
    why: "Subscriber count in a public repo. Our business volumes belong in Stripe, not in source or comments." },
  { re: /\b(active|paying)\s+subscriptions?\s*[:=]?\s*\d/i,
    why: "Subscriber count in a public repo. Our business volumes belong in Stripe." },
  { re: /\bMRR\b[^\n]{0,20}[$€£]\s?\d/i,
    why: "Revenue figure in a public repo. MRR belongs in Stripe, not in source or comments." },
];

const MOBILE_LIVE_RULES_EXTRA = [
  { re: /android[^\n]{0,30}(in development|coming|not yet|planned|on the roadmap)/i,
    why: "Shelf Companion for Android is LIVE on Google Play (2026-06-09) — don't describe it as in development or planned." },
  { re: /(ios|iphone)[- ]only[^\n]{0,20}(app|companion)/i,
    why: "Shelf Companion ships on BOTH iPhone and Android — don't call it iOS-only." },
];

MOBILE_LIVE_RULES.push(...MOBILE_LIVE_RULES_EXTRA);

// Booking PDF layouts are "PDF templates" under Settings > Bookings, in every team
// workspace, since shelf.nu#3354 (2026-11-09; see PRODUCT-FACTS.md "Booking PDF
// templates"). The old name, the old settings path and the old plan gate were
// corrected across the KB on 2026-11-10. Narrow on purpose: "PDF document" as plain
// English (a PDF file) stays legal.
const PDF_TEMPLATE_RULES = [
  { re: /PDF documents? card|Settings (→|->|,) General[^\n]{0,24}PDF documents|(New|Add|Save) document\b(?! (file|upload))|plan (does not|doesn't) include PDF documents|the \*\*Document\*\* dropdown/i,
    why: "Booking PDF layouts are 'PDF templates': card PDF templates under Settings > Bookings, buttons Add template / Save template, Template dropdown, in every team workspace (shelf.nu#3354). Don't describe the old PDF documents card or a plan gate." },
  { re: /on paid plans[^\n]{0,80}PDF (documents|templates)/i,
    why: "PDF templates are in every team workspace, whatever its plan (shelf.nu#3354)." },
];
MOBILE_LIVE_RULES.push(...PDF_TEMPLATE_RULES);

// Hosting facts, verified 2026-09-18 against product origin/main and live
// production (see PRODUCT-FACTS.md, "Hosting, data location and
// sub-processors"). Both claims below shipped on this site and in sales
// documents before they were caught.
const INFRA_RULES = [
  { re: /row[- ]level security|\bRLS\b/i,
    why: "RLS is enabled with zero policies. Workspace isolation is in application code (workspace-scoped queries plus a lint rule). Don't claim RLS or RLS policies." },
  { re: /frankfurt[^\n]{0,12}fly\.io|fly\.io[^\n]{0,12}frankfurt/i,
    why: "Fly.io runs the application servers in Amsterdam. Frankfurt (AWS eu-central-1) is where Supabase holds the data. Don't attribute Frankfurt to Fly.io." },
];

// Plan claims (pr-kb-analyzer follow-up run 2026-11-09, verified against
// shelf.nu main @197f3b4; see PRODUCT-FACTS.md "Users per plan and roles").
// Registered through INFRA_RULES, the same way MOBILE_LIVE_RULES_EXTRA is, so
// the TARGETS lines stay as they are.
const PLAN_CLAIM_RULES = [
  { re: /unlimited users (on|across|in) (all|every) (shelf )?(plans?|tiers?)/i,
    why: "Personal (free) and Plus are single-user; unlimited users are on Team and Enterprise only. Corrected on alternatives/upkeep (2026-11-09)." },
  { re: /all features (are )?(available )?(on|in) every plan/i,
    why: "Bookings are Team, Reports Plus and Team, repeating reminders Plus and up. Corrected on alternatives/asset-guru (2026-11-09)." },
  { re: /maintenance scheduling is not the use case/i,
    why: "Repeating asset reminders (Plus and Team) cover service dates; say what Shelf has and lacks (no work orders). Corrected on alternatives/upkeep (2026-11-09)." },
];

INFRA_RULES.push(...PLAN_CLAIM_RULES);

// Overdue bookings are reminded daily since shelf.nu#3503 (2026-12-07). See
// PRODUCT-FACTS.md "Overdue booking emails".
const OVERDUE_REMINDER_RULES = [
  { re: /overdue (booking )?(email|notice) is sent \*{0,2}once|no repeat of the overdue/i,
    why: "An overdue booking gets a Still overdue email every 24 hours until it is resolved (shelf.nu#3503); the overdue email is no longer a one-off." },
];

INFRA_RULES.push(...OVERDUE_REMINDER_RULES);

const DOES_NOT_HAPPEN_BY_ITSELF_RULES = [
  // Added 2027-01-01 (pr-kb-analyzer run, shelf.nu main @a69b8f7). See
  // PRODUCT-FACTS.md "Workspaces, locations and check-out".
  { re: /(reservation|booking) (begins|starts), custody transfers/i,
    why: "Nothing is checked out when the start time passes; someone checks the booking out (modules/booking/worker.server.ts has no check-out job)." },
  { re: /see across all workspaces|cross-workspace visibility|central(ized)? oversight|unified view across all teams|with workspace filtering|\b(administrators?|admins?|management|organization) (retains?|maintains?|keeps?) ((organi[sz]ation(al|-wide|-level)?|institution-wide|cross-department) (visibility|oversight)|(visibility|oversight) across (all|the|every)\b)/i,
    why: "Each workspace is separate and there is no combined view; people who work in several switch between them with one account." },
  { re: /location,? and availability update automatically|QR scan(s|ning)? updates? (its |the )?locations? (instantly|automatically)|location can update automatically|updates? an asset's last known location/i,
    why: "A scan records where it happened; the asset's location changes only when someone updates it (Update location)." },
];

INFRA_RULES.push(...DOES_NOT_HAPPEN_BY_ITSELF_RULES);

// NOTE: PRICE_RULES deliberately do NOT run over `content`. Blog posts and
// comparison pages legitimately quote competitor pricing ("Reftab Business
// $125/mo") and equipment budget ranges ("$1,200 - $1,800/yr") — those are
// editorial facts about the world, not Shelf's own prices, and gating them
// would make the check unusable (97 hits, ~90 of them noise). Shelf's own
// prices are rendered from src/, which is where the rule bites.
// Corrected claims (website PR from the pr-kb-analyzer run of 2026-11-08,
// verified against shelf.nu main @197f3b4). See PRODUCT-FACTS.md "Reports".
const CORRECTED_CLAIMS = [
  { re: /Select all (?:X|XX|N|\d+) (?:audits|assets|kits|bookings|items)\b/i,
    why: "The bulk-selection link reads 'Select all N entries', whatever the list holds, and sits beside the selected count; there is no banner (components/list/list-title.tsx, corrected 2026-12-28)." },
  { re: /(\*\*)?Release custody(\*\*)? and (\*\*)?Update asset model(\*\*)? warn only/i,
    why: "Since shelf.nu#3571 the bulk Release custody dialog warns about skipped quantity-tracked assets under Select all, like Assign custody, Update location and Add to kit; only Update asset model still warns from the loaded page alone (corrected 2026-12-18)." },
  { re: /Relink new code/i,
    why: "The asset and kit Actions menus say 'Relink QR Code' (dialog 'Change QR Code'); 'Relink new code' is not a Shelf label (corrected 2026-12-17, shelf.nu#3553)." },
  { re: /reserved, or in maintenance/i,
    why: "'In maintenance' is not an asset status, and 'reserved' is not one for an individually tracked asset: those read available, in custody, checked out or out of service (shelf.nu#3492; website-v2#501)." },
  { re: /(?<!\b(?:cannot|can't|not|never)\s(?:\w+\s)?)see every booking in the workspace(?![,;]?\s*\(?\s*(?:except|but not|other than|apart from)\s+(?:(?:the\s+)?drafts?\s+(?:that\s+)?(?:other people|others|someone else|other members)|(?:other people's|others'|someone else's|other members')\s+drafts?|drafts?\s+(?:created|made)\s+by\s+(?:someone else|other people|others|other members)))/i,
    why: "A Draft booking is visible only to its creator, for every role (shelf.nu#3532). Name the drafts exception." },
  { re: /chart(-based)? reports[^\n]{0,40}PDF|PDF[^\n]{0,40}chart(-based)? reports|reports with charts[^\n]{0,40}PDF/i,
    why: "Only Booking Compliance, Asset Inventory and Custody Snapshot download as PDF (REPORTS_WITH_PDF); 'chart-based reports' is the wrong set." },
  { re: /based on booking and custody time/i,
    why: "Asset Utilization counts booking time only, not custody." },
  { re: /^\|\s*\*\*Maintenance scheduling\*\*\s*\|[^\n]*\|\s*No\s*\|\s*$/i,
    why: "Shelf has repeating asset reminders (Plus and Team) for service dates; a bare 'No' in the Maintenance scheduling row is wrong. Say 'Partly' and name what is missing (work orders)." },
  // Added 2026-11-20, once the PRs that corrected these phrases had merged
  // (website-v2#479, #480, #481, #488).
  { re: /reports?[^\n]{0,160}with CSV\/PDF export/i, unless: /Booking Compliance|Asset Inventory|Custody Snapshot/,
    why: "Every report exports to CSV; only Booking Compliance, Asset Inventory and Custody Snapshot download as PDF (corrected on 12 pages 2026-11-10)." },
  { re: /(?<![-\w\/])(self[- ]service|base)( users?| members?)?[^\n.;:,]{0,80}\b(can|may) (delete|\*\*delete\*\*)[^\n]{0,40}(booking|draft)/i,
    why: "Self-service and Base users cannot delete bookings (shelf.nu#3365); a draft is dropped with Discard draft." },
  { re: /\*\*Pending\*\*,? \*\*Sent\*\*|- \*\*Sent\*\*: Notification/i,
    why: "The reminder status reads Reminder sent, and Not sent exists (reminder-status.ts, website-v2#488)." },
  { re: /without (a|an) (Shelf )?account[^\n]{0,60}gets the email/i, unless: /\b(never|not|neither|no longer)\b[^\n]{0,40}gets the email/i,
    why: "A booking custodian without a Shelf account gets neither email nor push (notification-recipients.server.ts, website-v2#488)." },
  { re: /timeline of every product improvement/i,
    why: "/updates is selective since the Public voice rules (website-v2#478, #488)." },
  // Added 2026-12-10 (pr-kb-analyzer run, shelf.nu main @af91763), once the
  // PRs that corrected or settled these had merged (website-v2#490-#495).
  { re: /Update Location has no other blockers/i,
    why: "The scanner's Update location action also blocks archived and quantity-tracked assets (shelf.nu#3448)." },
  { re: /single assigned scanner/i,
    why: "An audit can have several assignees since shelf.nu#2988 (website-v2#492)." },
  { re: /no list of open (reports|issues)|track it as open or resolved/i, unless: /\bIssues page\b/,
    why: "Reported issues are listed on the Issues page (Open / Resolved) for Owners, Administrators and Managers (shelf.nu#3478)." },
  { re: /\*\*Report a problem\*\*/,
    why: "The asset page action is labelled Report an issue (shelf.nu#3478)." },
  { re: /no Report an issue screen|issues are reported (and followed )?(only in the web app|in the web app (only|today))/i,
    why: "Shelf Companion has Report an issue on the asset screen since the OTA of 2026-12-22 (shelf.nu#3539)." },
  { re: /only place that supports batch processing|barcode scanners (work |are supported )?only on (the )?desktop/i,
    why: "Scanner mode is on the web scan pages at every width, and several of them collect batches (shelf.nu#3590)." },
  { re: /barcodes?[^\n]{0,120}(there is no limit|no (quantity )?limits?\b|with no limit)|unlimited barcodes/i,
    why: "An asset or kit can hold up to 100 barcodes (MAX_BARCODES_PER_ITEM, shelf.nu#3519)." },
  { re: /(only )?if (the booking|it) was reserved more than an hour ahead/i,
    why: "A reservation made less than an hour before its start gets its checkout reminder right away (shelf.nu#3517)." },
  // Added 2026-12-19 (pr-kb-analyzer run, shelf.nu main @c70719c).
  { re: /\b(adding|registering)\b[^\n.;,]{0,60}\b(codes?|barcodes?)\b[^\n.;,]{0,30}\b(is|are) (still |only )?(a )?web(-only| job| only)|\badd(ing)? (a )?(code|barcode)s? (is|are) only (possible )?on the web/i,
    unless: /\b(adding|registering)\b[^\n.;,]{0,60}\b(codes?|barcodes?)\b[^\n.;,]{0,30}\b(is|are) (still )?not (a )?web/i,
    why: "Shelf Companion 1.8.0 adds a code to an asset or kit with Add code since the OTA of 2026-12-18 (shelf.nu#3575)." },
  // Added 2026-12-22 (pr-kb-analyzer run, shelf.nu main @7593cc5).
  { re: /some, but not all, units out\.\*?"/i,
    why: "The progress bar tooltip now ends '...units out, or some, but not all, units back.' (shelf.nu#3578)." },
  { re: /shows a dash in both columns|are added up and stop at the pool/i,
    why: "Every check-out path fills the Checked out on/by columns (shelf.nu#3564); shared hand-placed and kit units at a location are counted once, not added and capped (shelf.nu#3599)." },
  // Added 2026-12-24 (pr-kb-analyzer run, shelf.nu main @fcc34fb).
  { re: /out of service is (done|only possible) (only )?(in|on) the web|(app|companion) has no \*{0,2}(take out of service|put back in service)/i,
    why: "Shelf Companion takes an asset out of service and puts it back since the OTA of 2026-12-23 (shelf.nu#3493)." },
  { re: /barcode_(ExternalQR|EAN13)[^\n]{0,60}silently (ignored|dropped)/i,
    unless: /barcode_(ExternalQR|EAN13)[^\n]{0,60}\b(not|never) silently (ignored|dropped)/i,
    why: "Without the Alternative Barcodes add-on, the import's mapping step sets all five barcode columns to Skip, in plain sight (fieldAllowed)." },
  { re: /barcode_(Code128|Code39|DataMatrix)[^\n]{0,80}hard-fails|value in any (of the five )?barcode columns?[^\n.]{0,30}refuse/i,
    why: "Without the Alternative Barcodes add-on, the barcode columns are set to Skip and the rest of the file imports (fieldAllowed, run in the app 2026-12-26)." },
  { re: /can still check out without adjusting the date/i,
    why: "A check-out before the start is judged from now with or without Adjust Date, so a reservation in between refuses both (shelf.nu#3562)." },
];

const TARGETS = [
  // public/llms.txt is now GENERATED by src/app/llms.txt/route.ts, so the
  // route file (under "src") is what needs scanning — the old public/ path is
  // kept off the list deliberately rather than silently matching nothing.
  { roots: ["content"], exts: [".mdx", ".md", ".txt"], rules: [...MOBILE_LIVE_RULES, ...INFRA_RULES, ...CORRECTED_CLAIMS] },
  { roots: ["src"], exts: [".ts", ".tsx"], rules: [...MOBILE_LIVE_RULES, ...INFRA_RULES, ...SRC_ONLY_RULES, ...PRICE_RULES, ...CORRECTED_CLAIMS] },
];

function collect(p, exts, out) {
  let s;
  try { s = statSync(p); } catch { return; }
  if (s.isDirectory()) {
    for (const f of readdirSync(p)) collect(join(p, f), exts, out);
  } else if (exts.some((e) => p.endsWith(e))) {
    out.push(p);
  }
}

// The source-of-truth data modules are allowed to hold literal prices — they
// are where every other surface reads them from. Everything else must import.
function stripExemptRules(filePath, rules) {
  const p = filePath.replace(/^\.\//, "");
  if (!PRICE_RULE_EXEMPT.includes(p)) return rules;
  return rules.filter((r) => !PRICE_RULES.includes(r));
}

// Map a file path to the rule set that applies, or null if it is out of scope
// (not under a scanned root, or the wrong extension). Drives --changed mode.
function rulesForFile(filePath) {
  const p = filePath.replace(/^\.\//, "");
  for (const { roots, exts, rules } of TARGETS) {
    const underRoot = roots.some((r) => p === r || p.startsWith(`${r}/`));
    if (underRoot && exts.some((e) => p.endsWith(e))) {
      return stripExemptRules(p, rules);
    }
  }
  return null;
}

// Build the scan list. On a PR, CI passes the PR's changed files after
// `--changed`, so we gate only on the claims the PR actually touches — never on
// pre-existing claims in files it didn't change (which would block unrelated
// work). With no `--changed` (push to main + the weekly cron) we fall back to
// the full-repo scan that catches drift anywhere on the site.
const changedMode = process.argv.includes("--changed");
const argFiles = process.argv.slice(2).filter((a) => !a.startsWith("-"));

const workList = []; // { file, rules }
if (changedMode) {
  for (const f of argFiles) {
    const rules = rulesForFile(f);
    if (rules) workList.push({ file: f, rules });
  }
} else {
  for (const { roots, exts, rules } of TARGETS) {
    const files = [];
    for (const r of roots) collect(r, exts, files);
    for (const f of files) workList.push({ file: f, rules: stripExemptRules(f, rules) });
  }
}

let hits = 0;
for (const { file, rules } of workList) {
  let lines;
  try {
    lines = readFileSync(file, "utf8").split("\n");
  } catch {
    continue; // file deleted/renamed away in the PR — nothing to scan
  }
  // Code comments are never rendered to a user, and they are where we document
  // WHY a rule exists (e.g. "published $170/yr while a live monthly price went
  // unmentioned", "described Android as in development"). Scanning them turns
  // every explanation into a self-inflicted failure. Only applies to .ts/.tsx —
  // in MDX a leading `*` is a bullet or bold marker, not a comment.
  const isCode = /\.tsx?$/.test(file);

  // Track block-comment state rather than testing each line in isolation: a
  // `/*` opener followed by an unprefixed continuation line (no leading `*`)
  // would otherwise be scanned as code and fail CI on a price mentioned
  // purely in prose.
  let inBlockComment = false;
  const isComment = (line) => {
    if (!isCode) return false;
    const trimmed = line.trim();
    if (inBlockComment) {
      if (trimmed.includes("*/")) inBlockComment = false;
      return true;
    }
    if (trimmed.startsWith("//")) return true;
    if (trimmed.startsWith("/*") || trimmed.startsWith("*")) {
      // Opener without a closer on the same line starts a block.
      if (trimmed.startsWith("/*") && !trimmed.includes("*/")) inBlockComment = true;
      return true;
    }
    return false;
  };

  lines.forEach((line, i) => {
    if (isComment(line)) return;
    for (const { re, unless, why } of rules) {
      if (re.test(line) && !(unless && unless.test(line))) {
        console.log(`✗ ${file}:${i + 1}  [${why}]`);
        console.log(`    ${line.trim()}`);
        hits++;
      }
    }
  });
}

// Confidential-data sweep. Deliberately a FULL-REPO scan even in --changed
// mode, and deliberately scans comments too: the leak this guards against was
// introduced entirely in comments and prose, and once pushed to a public repo
// it is permanent regardless of any later edit.
{
  const codeFiles = [];
  collect("src", [".ts", ".tsx"], codeFiles);
  collect("scripts", [".mjs", ".js"], codeFiles);
  collect("data", [".json"], codeFiles);

  const allFiles = [...codeFiles];
  collect("content", [".mdx", ".md"], allFiles);

  const scan = (list, rules) => {
    for (const file of list) {
      let lines;
      try { lines = readFileSync(file, "utf8").split("\n"); } catch { continue; }
      lines.forEach((line, i) => {
        for (const { re, why } of rules) {
          if (re.test(line)) {
            console.log(`✗ ${file}:${i + 1}  [CONFIDENTIAL — ${why}]`);
            console.log(`    ${line.trim().slice(0, 160)}`);
            hits++;
          }
        }
      });
    }
  };

  scan(allFiles, CONFIDENTIAL_RULES);
  scan(codeFiles, OUR_METRICS_RULES);
}

const scope = changedMode
  ? `${workList.length} changed file(s)`
  : `${workList.length} files`;
if (hits > 0) {
  console.error(`\n${hits} stale product claim(s) found across ${scope}. Fix per PRODUCT-FACTS.md.`);
  process.exit(1);
}
console.log(`✓ check-product-claims: no stale product claims across ${scope}.`);
