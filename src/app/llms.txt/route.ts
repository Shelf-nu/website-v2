/**
 * llms.txt: the plain-text fact sheet AI agents and answer engines read first.
 *
 * Everything that can change is GENERATED, so this file cannot disagree with
 * the site:
 *
 *   - company facts            → src/data/company.ts
 *   - plan names and prices    → src/data/pricing.ts
 *   - add-on prices            → src/data/pricing.addons.ts
 *   - which plans take add-ons → src/data/pricing.features.ts
 *   - page links               → src/app/sitemap.ts + the MDX frontmatter
 *
 * A new feature, solution, alternative, industry, glossary or case-study page
 * appears here by itself. A new static or tool page needs a title and
 * description in STATIC_PAGES; the build fails until it has one.
 */
import sitemap from "@/app/sitemap";
import { COMPANY_ADDRESS, COMPANY_LEGAL_NAME, FOUNDERS, SHELF_DEFINITION } from "@/data/company";
import { pricingPlans } from "@/data/pricing";
import { addOns, services, addOnPriceSummary, formatUSD } from "@/data/pricing.addons";
import { pricingFeatures } from "@/data/pricing.features";
import { getAllContentMeta, type ContentType } from "@/lib/mdx";
import { BASE_URL } from "@/lib/site-url";

export const dynamic = "force-static";

/** Title and description for the sitemap pages that are not MDX content. */
const STATIC_PAGES: Record<string, [string, string]> = {
    "": ["Homepage", "What Shelf is and who uses it."],
    "/features": ["Features", "All product capabilities in one place."],
    "/pricing": ["Pricing", "Plans, add-on pricing, billing, and feature comparison across tiers."],
    "/solutions": ["Solutions", "Shelf by use case."],
    "/industries": ["Industries", "Shelf by industry."],
    "/alternatives": ["Alternatives", "Comparisons of Shelf with other asset management tools."],
    "/case-studies": ["Case studies", "How teams use Shelf."],
    "/customers": ["Customers", "Testimonials and case studies from teams that use Shelf."],
    "/mobile-app": ["Shelf Companion for iPhone, iPad and Android", "Optional free native app for scanning, audits, custody and booking checkouts. Requires a Shelf account; the web app also works in any phone browser."],
    "/migrate": ["Migrate to Shelf", "Switch from spreadsheets or another asset tool by importing a CSV."],
    "/demo": ["Book a demo", "Schedule a walkthrough with the Shelf team."],
    "/contact": ["Contact", "Reach the Shelf team for sales, support or partnerships."],
    "/about": ["About", "Company mission and team."],
    "/resources": ["Resources", "Help, support and documentation."],
    "/blog": ["Blog", "Articles on asset management practice, product and operations."],
    "/updates": ["Product updates", "Timeline of new features and product improvements."],
    "/glossary": ["Glossary", "Definitions of asset management terms."],
    "/knowledge-base": ["Knowledge base", "Guides and how-to articles for using Shelf."],
    "/security": ["Security", "Security practices, controls and compliance posture."],
    "/terms": ["Terms of Service", "Terms governing use of Shelf."],
    "/privacy": ["Privacy Policy", "How Shelf handles user and customer data."],
    "/brand-assets": ["Brand assets", "Shelf logos, colors and brand guidelines."],
    "/tools": ["Free tools", "Barcode, QR code and depreciation tools that run in the browser."],
    "/tools/qr-code-generator": ["QR Code Generator", "Free QR code generator for asset labels, with PNG and SVG export."],
    "/tools/barcode-scanner": ["Barcode Scanner", "Free online barcode scanner: camera or image, CSV export, runs in the browser."],
    "/tools/qr-code-scanner": ["QR Code Scanner", "Free online QR code scanner: camera or image, shows links, Wi-Fi and contacts before opening."],
    "/tools/blurry-qr-code-reader": ["Blurry QR Code Reader", "Reads blurry, dark, low-contrast and engraved QR codes from a photo, in the browser."],
    "/tools/barcode-generator": ["Barcode Generator", "Free barcode generator (Code 128, Code 39, EAN-13, UPC-A, ITF-14, Data Matrix, QR) with bulk input and label sheets."],
    "/tools/bulk-barcode-generator": ["Bulk Barcode Generator", "Up to 1,000 barcodes from a list or CSV file, as a ZIP of PNG or SVG files or a PDF label sheet."],
    "/tools/code-128-barcode-generator": ["Code 128 Barcode Generator", "Free Code 128 generator with size and text options, PNG and SVG download."],
    "/tools/asset-label-designer": ["Asset Label Designer", "Design printable asset labels."],
    "/tools/macrs-depreciation-calculator": ["MACRS Depreciation Calculator", "MACRS tax depreciation with IRS Pub 946 tables."],
    "/tools/equipment-depreciation-calculator": ["Equipment Depreciation Calculator", "Compare four depreciation methods with full schedules."],
    "/tools/salvage-value-calculator": ["Salvage Value Calculator", "Estimate residual value of equipment at end of useful life."],
};

/**
 * Where a page's own meta description is too loose to quote on its own (it says
 * "free" next to bookings, which are a Team plan feature).
 */
const DESCRIPTION_OVERRIDES: Record<string, string> = {
    "/solutions/equipment-check-in": "Equipment check-in and check-out with custody logs and QR scanning. Custody is on the free plan; bookings are on the Team plan.",
};

/** Blog and knowledge base are large, so only the most quotable pages are listed. */
const KEY_BLOG = [
    "equipment-management-software-for-universities-streamlining-campus-resources",
    "best-equipment-management-software",
    "best-it-asset-management-software-small-teams",
    "asset-panda-pricing",
    "sortly-pricing",
    "assettiger-pricing",
    "equipment-sign-out-sheet",
    "key-sign-out-sheet",
    "asset-register-template",
    "asset-tags-guide",
    "qr-code-asset-tags",
];

const KEY_KNOWLEDGE_BASE = [
    "getting-started",
    "shelf-ios-companion-getting-started",
    "onboarding-your-team-members",
    "adding-new-assets",
    "introduction-to-workspaces",
    "introduction-to-bookings",
    "how-to-test-shelf-for-your-use-case",
    "switching-from-another-asset-tool",
    "importing-assets-to-shelf-csv-guide",
    "bulk-updating-assets-via-csv",
    "inviting-users-via-csv-upload",
    "troubleshooting-csv-import-issues",
    "what-to-do-after-purchasing-assets-tags",
    "alternative-barcodes",
    "run-your-first-audit",
    "free-trial",
    "data-flow-chart",
];

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

const link = (path: string, title: string, description: string) =>
    `- [${oneLine(title)}](${BASE_URL}${path}): ${oneLine(description)}`;

/** Sitemap paths, so this file lists exactly what search engines are offered. */
const sitemapPaths = () => sitemap().map((entry) => entry.url.slice(BASE_URL.length));

/** MDX pages under /<type> that the sitemap lists; `only` picks and orders a subset. */
function contentSection(heading: string, type: ContentType, only?: string[]): string {
    const listed = new Set(sitemapPaths());
    const pages = new Map<string, { title: string; description: string }>(
        getAllContentMeta(type)
            .map((item) => [`/${type}/${item.slug}`, item.frontmatter] as const)
            .filter(([path]) => listed.has(path)),
    );
    const paths = only ? only.map((slug) => `/${type}/${slug}`) : [...pages.keys()].sort();
    const lines = paths.map((path) => {
        const fm = pages.get(path);
        if (!fm) throw new Error(`llms.txt: ${path} is not in the sitemap. Update src/app/llms.txt/route.ts.`);
        return link(path, fm.title, DESCRIPTION_OVERRIDES[path] ?? fm.description);
    });
    return [`## ${heading}`, "", ...lines].join("\n");
}

function staticSection(heading: string, include: (path: string) => boolean): string {
    const lines = sitemapPaths()
        .filter((path) => path.split("/").length <= 2 || path.startsWith("/tools/"))
        .filter(include)
        .map((path) => {
            const page = STATIC_PAGES[path];
            if (!page) throw new Error(`llms.txt: add a title and description for "${path}" to STATIC_PAGES.`);
            return link(path, page[0], page[1]);
        });
    return [`## ${heading}`, "", ...lines].join("\n");
}

function planById(id: string) {
    const plan = pricingPlans.find((p) => p.id === id);
    // Fail the build rather than publish "undefined/month".
    if (!plan) throw new Error(`llms.txt: no pricing plan with id "${id}".`);
    return plan;
}

/** "Team, Enterprise": the plans that can have an add-on, per the pricing table. */
function plansWith(featureId: string): string {
    const feature = pricingFeatures.find((f) => f.id === featureId);
    if (!feature) throw new Error(`llms.txt: no pricing feature with id "${featureId}".`);
    const names = { free: "Personal (free)", plus: "Plus", team: "Team", enterprise: "Enterprise" } as const;
    return (Object.keys(names) as (keyof typeof names)[])
        .filter((tier) => feature.availability[tier] !== "not-included")
        .map((tier) => (feature.availability[tier] === "included" ? `${names[tier]} (included)` : names[tier]))
        .join(", ");
}

function keyFacts(): string {
    const plus = planById("plus");
    const team = planById("team");
    const a = COMPANY_ADDRESS;
    return [
        "## Key facts",
        "",
        `- What it is: ${SHELF_DEFINITION}`,
        "- Licence: AGPL-3.0. One exception: the Shelf Companion mobile app (apps/companion/) is source-available under the PolyForm Internal Use License 1.0.0.",
        "- Source code: https://github.com/Shelf-nu/shelf.nu",
        "- Platforms: web (any modern browser, installable as a PWA), iPhone, iPad and Android (Shelf Companion, optional, free with any account).",
        `- Company: ${COMPANY_LEGAL_NAME}, ${a.streetAddress}, ${a.addressLocality}, ${a.addressRegion} ${a.postalCode}, ${a.addressCountry}. Founded by ${FOUNDERS.map((f) => f.name).join(" and ")}.`,
        "- Data location: stored in the EU (Frankfurt); application servers in Amsterdam.",
        `- Personal plan: free forever, no credit card. Includes unlimited assets, locations, tags and categories, custody, kits, QR code generation, the mobile app and 3 custom fields. Does not include: more than one user, bookings, CSV import or reports.`,
        `- Plus plan: ${plus.priceMonthly}/month or ${plus.priceYearly}/year. One user; unlimited custom fields, CSV import and export, reports, email support. No bookings.`,
        `- Team plan: ${team.priceMonthly}/month or ${team.priceYearly}/year per workspace. Unlimited users, bookings and calendar, reports. 7-day free trial.`,
        "- Enterprise plan: custom pricing, includes SSO.",
        "- Plans are priced per workspace in USD. Shelf does not charge per asset, and Team has no per-seat charge.",
        `- Audits add-on: ${addOnPriceSummary(addOns.find((x) => x.id === "audits")!)}. Plans: ${plansWith("audits")}. The workspace owner can add it on any plan.`,
        `- Alternative Barcodes add-on: ${addOnPriceSummary(addOns.find((x) => x.id === "alternative-barcodes")!)}. Plans: ${plansWith("import-external-barcodes")}.`,
        `- SSO/SAML add-on: ${addOnPriceSummary(addOns.find((x) => x.id === "sso")!)}. Plans: ${plansWith("sso-saml-scim")}.`,
        `- Last updated: ${new Date().toISOString().slice(0, 10)}`,
    ].join("\n");
}

function pricingSection(): string {
    const lines: string[] = ["## Pricing details", "", "### Plans (per workspace, USD)", ""];
    for (const plan of pricingPlans) {
        const price =
            plan.billing === "custom"
                ? "Custom pricing, contact sales"
                : plan.priceMonthly === "$0"
                  ? "Free forever"
                  : `${plan.priceMonthly}/month or ${plan.priceYearly}/year`;
        lines.push(`- ${plan.name}: ${price}. ${plan.description}`);
    }

    lines.push("", "### Add-ons", "");
    for (const addOn of addOns) {
        lines.push(`- ${addOn.name}: ${addOnPriceSummary(addOn)}. ${addOn.description}`);
    }
    lines.push(
        "",
        "Audits and Alternative Barcodes are free to enable during the 7-day Team trial. SSO is set up together with the Shelf team on a paid plan.",
    );

    const sso = addOns.find((a) => a.id === "sso");
    if (sso?.tiers) {
        lines.push("", "SSO is licensed per user who signs in via SSO. Bands are cumulative:");
        for (const tier of sso.tiers) {
            const range = tier.to === null ? `${tier.from}+` : `${tier.from}–${tier.to}`;
            const monthly =
                tier.monthlyPerUser === null
                    ? "no monthly-billing option for this band"
                    : `${formatUSD(tier.monthlyPerUser)}/user/mo on monthly billing`;
            lines.push(`- Users ${range}: ${formatUSD(tier.yearlyPerUser)}/user/mo on annual billing; ${monthly}.`);
        }
        if (sso.unlimitedEnquiryThreshold) {
            lines.push(
                `- An unlimited-user SSO licence is also available, quoted per organization: ${BASE_URL}/contact. Above roughly ${sso.unlimitedEnquiryThreshold} SSO users it usually works out cheaper than per-seat billing.`,
            );
        }
    }

    lines.push("", "### One-time services", "");
    for (const service of services) {
        lines.push(`- ${service.name}: from ${formatUSD(service.priceFrom)}, one time. ${service.description}`);
    }

    lines.push(
        "",
        "Non-profit organizations, including non-profit schools and universities, receive 10% off the Team plan, all add-ons, and SSO on annual billing.",
    );
    return lines.join("\n");
}

const ELSEWHERE = `## Elsewhere

- [Sign up free](https://app.shelf.nu/join): Create a free Shelf account, no credit card required.
- [Documentation](https://docs.shelf.nu): Product documentation for end users and admins.
- [GitHub repository](https://github.com/Shelf-nu/shelf.nu): Open-source code and self-hosting instructions.
- [Shelf Companion on the App Store](https://apps.apple.com/app/id6765639874): iPhone and iPad app, free.
- [Shelf Companion on Google Play](https://play.google.com/store/apps/details?id=com.shelf.companion): Android app, free.
- [Product updates feed (JSON Feed)](${BASE_URL}/updates/feed.json): The 50 newest updates with title, date, summary and full text.
- [Product updates feed (RSS)](${BASE_URL}/updates/rss.xml): The same updates as RSS 2.0.
- [Full content bundle](${BASE_URL}/llms-full.txt): The site's content in a single file.`;

export function GET() {
    const isHubOrPage = (path: string) => !path.startsWith("/tools");
    const body = [
        `# Shelf\n\n> ${SHELF_DEFINITION}`,
        keyFacts(),
        staticSection("Main pages", isHubOrPage),
        contentSection("Features", "features"),
        contentSection("Solutions", "solutions"),
        contentSection("Industries", "industries"),
        contentSection("Alternatives", "alternatives"),
        staticSection("Tools", (path) => path.startsWith("/tools")),
        contentSection("Case studies", "case-studies"),
        contentSection("Glossary", "glossary"),
        contentSection("Guides, comparisons and templates (selected blog posts)", "blog", KEY_BLOG),
        contentSection("Knowledge base (selected)", "knowledge-base", KEY_KNOWLEDGE_BASE),
        pricingSection(),
        ELSEWHERE,
    ].join("\n\n");

    return new Response(`${body}\n`, {
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
        },
    });
}
