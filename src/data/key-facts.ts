/**
 * The plain-language facts that /facts and llms.txt both state. Edit them here
 * so the two cannot drift. Prices come from pricing.ts and pricing.addons.ts.
 * PRODUCT-FACTS.md is the source for every product claim.
 */
import { pricingPlans } from "@/data/pricing";
import { pricingFeatures } from "@/data/pricing.features";

export const SOURCE_CODE_URL = "https://github.com/Shelf-nu/shelf.nu";

export const LICENCE =
    "AGPL-3.0. One exception: the Shelf Companion mobile app (apps/companion/) is source-available under the PolyForm Internal Use License 1.0.0.";

export const PLATFORMS =
    "web (any modern browser, installable as a PWA), iPhone, iPad and Android (Shelf Companion, optional, free with any account).";

export const DATA_LOCATION = "stored in the EU (Frankfurt); application servers in Amsterdam.";

export function planById(id: string) {
    const plan = pricingPlans.find((p) => p.id === id);
    // Fail the build rather than publish "undefined/month".
    if (!plan) throw new Error(`No pricing plan with id "${id}".`);
    return plan;
}

function featureById(id: string) {
    const feature = pricingFeatures.find((f) => f.id === id);
    if (!feature) throw new Error(`No pricing feature with id "${id}".`);
    return feature;
}

/** "Team, Enterprise": the plans that can have an add-on, per the pricing table. */
export function plansWith(featureId: string): string {
    const feature = featureById(featureId);
    const names = { free: "Personal (free)", plus: "Plus", team: "Team", enterprise: "Enterprise" } as const;
    return (Object.keys(names) as (keyof typeof names)[])
        .filter((tier) => feature.availability[tier] !== "not-included")
        .map((tier) => (feature.availability[tier] === "included" ? `${names[tier]} (included)` : names[tier]))
        .join(", ");
}

function freeCustomFields(): string {
    const label = featureById("custom-fields").metadata?.free;
    if (!label) throw new Error("The custom-fields pricing feature has no free-plan label.");
    return label;
}

export const FREE_PLAN_INCLUDES = [
    "unlimited assets",
    "locations",
    "tags and categories",
    "custody",
    "kits",
    "QR code generation",
    "the mobile app",
    freeCustomFields(),
];

export const FREE_PLAN_EXCLUDES = [
    "more than one user",
    "bookings",
    "CSV import or export",
    "reports",
    "repeating reminders",
];

export const PLAN_HEADLINES = {
    plus: "One user; unlimited custom fields, CSV import and export, reports, email support. No bookings.",
    team: `${planById("team").limits.users} users, bookings and calendar, reports. 7-day free trial.`,
    enterprise: "custom pricing, includes SSO.",
};
