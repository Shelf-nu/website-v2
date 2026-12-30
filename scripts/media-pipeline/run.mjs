#!/usr/bin/env node

/**
 * CLI runner for the media pipeline.
 *
 * Usage:
 *   node scripts/media-pipeline/run.mjs export-workspace-data
 *   node scripts/media-pipeline/run.mjs all
 */

import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const ARTICLES = {
  "booking-pdf-templates": "articles/booking-pdf-templates.mjs",
  "booking-approval-settings": "articles/booking-approval-settings.mjs",
  "link-field-chip": "articles/link-field-chip.mjs",
  "last-scan-card": "articles/last-scan-card.mjs",
  "scan-history-sheet": "articles/scan-history-sheet.mjs",
  "manager-role": "articles/manager-role.mjs",
  "export-workspace-data": "articles/export-workspace-data.mjs",
  "adding-additional-fields": "articles/adding-additional-fields.mjs",
  "admin-notes-team-members": "articles/admin-notes-team-members.mjs",
  "understanding-sorting": "articles/understanding-sorting.mjs",
  "configure-permissions": "articles/configure-permissions.mjs",
  "kit-location": "articles/kit-location.mjs",
  "last-audit-date": "articles/last-audit-date.mjs",
  "import-update-columns": "articles/import-update-columns.mjs",
  "import-ready-export": "articles/import-ready-export.mjs",
  "import-column-mapping": "articles/import-column-mapping.mjs",
  "booking-draft-and-checkout-confirm": "articles/booking-draft-and-checkout-confirm.mjs",
  "category-color-picker": "articles/category-color-picker.mjs",
  "count-links": "articles/count-links.mjs",
  "activity-summary-details": "articles/activity-summary-details.mjs",
  "date-time-preferences": "articles/date-time-preferences.mjs",
  "low-stock-visibility": "articles/low-stock-visibility.mjs",
  "quantity-overview-free-now": "articles/quantity-overview-free-now.mjs",
  "qt-availability": "articles/qt-availability.mjs",
  "bulk-asset-model": "articles/bulk-asset-model.mjs",
  "asset-model-cover-image": "articles/asset-model-cover-image.mjs",
  "booking-reserve-blocked": "articles/booking-reserve-blocked.mjs",
  "booking-reserve-blocked-named": "articles/booking-reserve-blocked-named.mjs",
  "audit-export-receipt": "articles/audit-export-receipt.mjs",
  "audit-findings": "articles/audit-findings.mjs",
  "stock-columns": "articles/stock-columns.mjs",
  "transfer-ownership-header": "articles/transfer-ownership-header.mjs",
  "kit-code-chips": "articles/kit-code-chips.mjs",
  "bulk-update-row-count": "articles/bulk-update-row-count.mjs",
  "custody-on-location-page": "articles/custody-on-location-page.mjs",
  "dropdown-options": "articles/dropdown-options.mjs",
  "nrm-actions-and-delete": "articles/nrm-actions-and-delete.mjs",
  "booking-compliance-calculation": "articles/booking-compliance-calculation.mjs",
  "report-filter-bar": "articles/report-filter-bar.mjs",
  "checkin-receipt": "articles/checkin-receipt.mjs",
  "checkin-confirm-dialog": "articles/checkin-confirm-dialog.mjs",
  "progressive-checkout-dropdown": "articles/progressive-checkout-dropdown.mjs",
  "repeating-reminders": "articles/repeating-reminders.mjs",
  "top-booked-kits-filter": "articles/top-booked-kits-filter.mjs",
  "custody-source-location": "articles/custody-source-location.mjs",
  "asset-model-view": "articles/asset-model-view.mjs",
  "unsaved-changes-bar": "articles/unsaved-changes-bar.mjs",
  "homepage-refresh": "articles/homepage-refresh.mjs",
  "homepage-refresh-picks": "articles/homepage-refresh-picks.mjs",
  "scanner-mode-on-a-phone": "articles/scanner-mode-on-a-phone.mjs",
  "two-factor-authentication": "articles/two-factor-authentication.mjs",
};

const slug = process.argv[2];

if (!slug) {
  console.log("Usage: node scripts/media-pipeline/run.mjs <article-slug|all>\n");
  console.log("Available articles:");
  for (const [name] of Object.entries(ARTICLES)) {
    console.log(`  ${name}`);
  }
  process.exit(0);
}

const articlesToRun =
  slug === "all" ? Object.entries(ARTICLES) : [[slug, ARTICLES[slug]]];

for (const [name, scriptPath] of articlesToRun) {
  if (!scriptPath) {
    console.error(`Unknown article: ${name}`);
    console.log("Available:", Object.keys(ARTICLES).join(", "));
    process.exit(1);
  }

  console.log(`\n${"=".repeat(60)}`);
  console.log(`Running: ${name}`);
  console.log(`${"=".repeat(60)}\n`);

  await import(resolve(__dirname, scriptPath));
}
