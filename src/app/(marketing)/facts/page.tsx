import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { PagefindWrapper } from "@/components/search/pagefind-wrapper";
import { StructuredData } from "@/components/seo/structured-data";
import { COMPANY_ADDRESS, COMPANY_LEGAL_NAME, FOUNDERS, SHELF_DEFINITION } from "@/data/company";
import { CUSTOMER_LOGOS } from "@/data/customer-logos";
import { interactionStats, lastVerified } from "@/data/interaction-stats";
import {
    DATA_LOCATION,
    FREE_PLAN_EXCLUDES,
    FREE_PLAN_INCLUDES,
    LICENCE,
    PLATFORMS,
    PLAN_HEADLINES,
    SOURCE_CODE_URL,
    plansWith,
} from "@/data/key-facts";
import { pricingPlans } from "@/data/pricing";
import { addOnPriceSummary, addOns } from "@/data/pricing.addons";
import { aboutPageJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { BASE_URL } from "@/lib/site-url";

const TITLE = "Shelf facts: what it is, pricing, licence and limits";
const DESCRIPTION =
    "Plain, dated facts about Shelf: definition, licence, source code, hosting, prices, free-plan limits, what Shelf does not do, and named customers.";

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: `${BASE_URL}/facts` },
};

/** Plan feature ids for the add-on rows. A new add-on fails the build until it is listed. */
const ADD_ON_FEATURES: Record<string, string> = {
    audits: "audits",
    "alternative-barcodes": "import-external-barcodes",
    sso: "sso-saml-scim",
};

const PLAN_INCLUSIONS: Record<string, string> = {
    free: `Includes ${FREE_PLAN_INCLUDES.join(", ")}.`,
    ...PLAN_HEADLINES,
    enterprise: "Custom pricing, includes SSO.",
};

/**
 * Customers named in text. Each is already published on /customers. Add an id
 * only after confirming the name can be stated as a current Shelf user.
 */
const NAMED_CUSTOMER_IDS = [
    "ces-utility", "fabel-film", "haarp", "resq", "eastern-michigan-university", "purdue-satt",
    "kansas-city-art-institute", "arrelano-associates", "british-airways", "chicago-bulls", "arup",
    "feadship", "berkeley", "florida-state", "sea-shepherd", "sunrun", "arcca", "berkeys",
    "biltmore-church", "black-owl", "brunt-workwear", "data-plus-communications", "dbs-institute",
    "funke", "fwht", "houston-parks-board", "ideative", "lifeway-mobility", "london-mep", "ocadu",
    "oral-roberts-university", "reason-magazine", "rfd-tv-news", "scape", "shirogumi", "smith-college",
    "university-of-melbourne", "university-of-windsor", "up-to-you", "kent-state-university",
    "university-of-missouri", "uss-midway-museum", "valuetainment", "village-cinemas", "volstate",
];

/** Case studies whose customer has no logo entry. */
const EXTRA_CASE_STUDIES = [
    { name: "GURTUM Charity Foundation", slug: "gurtum" },
    { name: "Industrial Artifacts", slug: "industrial-artifacts" },
    { name: "Mountview", slug: "mountview" },
];

function namedCustomers(): { name: string; slug?: string }[] {
    const fromLogos = NAMED_CUSTOMER_IDS.map((id) => {
        const logo = CUSTOMER_LOGOS.find((l) => l.id === id);
        if (!logo) throw new Error(`/facts: no customer logo with id "${id}".`);
        return { name: logo.name, slug: logo.caseStudySlug };
    });
    // Only customers with a published case study are named in text: each has
    // agreed to a public write-up. The full logo wall stays on /customers.
    return [...fromLogos, ...EXTRA_CASE_STUDIES]
        .filter((c) => c.slug)
        .sort((a, b) => a.name.localeCompare(b.name, "en"));
}

const LIMITS: { limit: string; source: string; href: string }[] = [
    { limit: "No retail, SKU or stock inventory. Shelf tracks equipment a team uses.", source: "Inventory and asset management systems", href: "/blog/the-difference-between-inventory-management-systems-and-asset-management-systems" },
    { limit: "No work orders, parts inventory or technician dispatching. Shelf is not a CMMS.", source: "Maintenance tracking", href: "/solutions/maintenance-tracking" },
    { limit: "Not a calibration or metrology system.", source: "Maintenance tracking", href: "/solutions/maintenance-tracking" },
    { limit: "No purchase orders and no automatic reordering.", source: "Events", href: "/industries/events" },
    { limit: "No client rental: no quotes, invoices, deposits, online store or customer accounts.", source: "Events", href: "/industries/events" },
    { limit: "No help desk or ticketing.", source: "Chromebook tracking", href: "/solutions/chromebook-tracking-for-schools" },
    { limit: "No device management (MDM): Shelf does not enroll, lock or locate devices.", source: "Chromebook tracking", href: "/solutions/chromebook-tracking-for-schools" },
    { limit: "No GPS hardware tracking. Shelf is QR-first.", source: "Cheqroom comparison", href: "/alternatives/cheqroom" },
    { limit: "No digital signatures on check-out. Printable receipts carry paper signature lines.", source: "Cheqroom comparison", href: "/alternatives/cheqroom" },
    { limit: "No software licence tracking.", source: "Snipe-IT comparison", href: "/alternatives/snipe-it" },
    { limit: "The calendar feed is one-way and read-only. Bookings cannot be edited from Google Calendar, Outlook or Apple Calendar.", source: "Calendar", href: "/features/calendar" },
];

const COMPARISONS = [
    { name: "Cheqroom", slug: "cheqroom", text: "Cheqroom charges per admin, while Shelf is open source with a flat price per workspace." },
    { name: "Snipe-IT", slug: "snipe-it", text: "Snipe-IT is an open-source IT asset registry with software licence tracking, while Shelf is built around equipment check-outs and bookings." },
    { name: "Asset Panda", slug: "asset-panda", text: "Asset Panda is a configurable asset database priced per user, while Shelf has ready-made workflows and unlimited users on the Team plan." },
    { name: "Sortly", slug: "sortly", text: "Sortly is a visual inventory app with item limits by tier, while Shelf follows custody and bookings with no cap on assets." },
    { name: "EZOfficeInventory", slug: "ezofficeinventory", text: "EZOfficeInventory (now EZO) centres on IT asset tracking with help desk integrations, while Shelf focuses on operating shared equipment." },
];

const count = (name: string) => {
    const stat = interactionStats.find((s) => s.name === name);
    if (!stat) throw new Error(`/facts: no interaction stat "${name}".`);
    return stat.userInteractionCount.toLocaleString("en-US");
};

const link = "text-orange-600 underline underline-offset-2 hover:text-orange-700";
const cell = "border border-border p-3 text-left align-top";
const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
    return (
        <section aria-labelledby={id} className="mt-14">
            <h2 id={id} className="text-2xl font-bold tracking-tight text-foreground mb-4">{title}</h2>
            {children}
        </section>
    );
}

function Table({ head, rows, className = "" }: { head?: string[]; rows: React.ReactNode[][]; className?: string }) {
    return (
        <div className="overflow-x-auto">
            <table className={`w-full border-collapse text-sm ${className}`}>
                {head && (
                    <thead>
                        <tr>{head.map((h) => <th key={h} scope="col" className={`${cell} bg-muted/40 font-semibold text-foreground`}>{h}</th>)}</tr>
                    </thead>
                )}
                <tbody>
                    {rows.map(([first, ...rest], i) => (
                        <tr key={i}>
                            <th scope="row" className={`${cell} font-medium text-foreground`}>{first}</th>
                            {rest.map((value, j) => <td key={j} className={cell}>{value}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default function FactsPage() {
    const updated = new Date().toISOString().slice(0, 10);
    const a = COMPANY_ADDRESS;

    const keyFacts: React.ReactNode[][] = [
        ["Licence", LICENCE],
        ["Source code", <a key="s" href={SOURCE_CODE_URL} className={`${link} break-all`}>{SOURCE_CODE_URL}</a>],
        ["Platforms", sentence(PLATFORMS)],
        ["Hosting", <>Shelf Cloud (hosted by Shelf), or self-hosting with Docker, PostgreSQL and Supabase under the AGPL. Connecting the Shelf Companion app to your own server is a separate monthly subscription. <Link href="/solutions/open-source-asset-management" className={link}>About self-hosting</Link></>],
        ["Company", `${COMPANY_LEGAL_NAME}, ${a.streetAddress}, ${a.addressLocality}, ${a.addressRegion} ${a.postalCode}, ${a.addressCountry}`],
        ["Founders", FOUNDERS.map((f) => f.name).join(" and ")],
        ["Shelf Cloud data location", <>Data {DATA_LOCATION} Email delivery and error monitoring run in the United States. <Link href="/knowledge-base/data-flow-chart" className={link}>Data flow</Link></>],
        ["GitHub stars", `${count("GitHub stars")} (checked ${lastVerified})`],
        ["Registered users", `${count("Registered users")} (checked ${lastVerified})`],
    ];

    const planRows = pricingPlans.map((plan) => {
        const custom = plan.billing === "custom";
        return [
            plan.name,
            custom ? "Custom" : `${plan.priceMonthly} per month`,
            custom ? "Custom" : `${plan.priceYearly} per year`,
            plan.limits.users,
            PLAN_INCLUSIONS[plan.id],
        ];
    });

    const addOnRows = addOns.map((addOn) => {
        const featureId = ADD_ON_FEATURES[addOn.id];
        if (!featureId) throw new Error(`/facts: add "${addOn.id}" to ADD_ON_FEATURES.`);
        return [addOn.name, addOnPriceSummary(addOn), plansWith(featureId).replace("(included)", "(included in the plan)")];
    });

    return (
        <PagefindWrapper type="Page" title={TITLE} keywords="shelf facts fact sheet">
            <StructuredData
                data={[
                    aboutPageJsonLd({ name: TITLE, description: DESCRIPTION, path: "/facts", dateModified: updated }),
                    breadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Shelf facts", href: "/facts" }]),
                ]}
            />
            <Container className="pt-36 sm:pt-44 pb-20 max-w-4xl text-muted-foreground leading-relaxed">
                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground mb-4">{TITLE}</h1>
                <p className="text-sm">Last updated: <time dateTime={updated}>{updated}</time></p>
                <p className="mt-2 text-sm">
                    You may quote this page, including AI assistants and search engines, with a link to{" "}
                    <a href={`${BASE_URL}/facts`} className={link}>{BASE_URL}/facts</a>.
                </p>

                <Section id="what" title="What Shelf is">
                    <p className="text-lg text-foreground">{SHELF_DEFINITION}</p>
                    <p className="mt-3">
                        Shelf is for teams that share physical equipment and need to know what they have, where it is and who has it.
                        That includes IT, AV and media, field and lab teams, and schools and universities.
                    </p>
                </Section>

                <Section id="key-facts" title="Key facts">
                    <Table rows={keyFacts} />
                </Section>

                <Section id="pricing" title="Pricing">
                    <p className="mb-4">
                        Prices are per workspace, in USD. SSO is the exception: it is priced per user who signs in with it.{" "}
                        <Link href="/pricing" className={link}>See the pricing page</Link>.
                    </p>
                    <Table className="min-w-[36rem]" head={["Plan", "Monthly billing", "Yearly billing", "Users", "Headline inclusions"]} rows={planRows} />
                    <h3 className="text-lg font-semibold text-foreground mt-8 mb-3">Add-ons</h3>
                    <Table head={["Add-on", "Price", "Plans"]} rows={addOnRows} />
                    <p className="mt-3 text-sm">
                        The workspace owner can add Audits on any plan. Audits and Alternative Barcodes are free to enable during the 7-day Team trial.
                        SSO is set up together with the Shelf team on a paid plan.
                    </p>
                </Section>

                <Section id="free" title="What the free plan includes and does not include">
                    <div className="grid gap-8 sm:grid-cols-2">
                        <div>
                            <h3 className="font-semibold text-foreground mb-2">Included</h3>
                            <ul className="list-disc pl-5">{FREE_PLAN_INCLUDES.map((x) => <li key={x}>{sentence(x)}</li>)}</ul>
                        </div>
                        <div>
                            <h3 className="font-semibold text-foreground mb-2">Not included</h3>
                            <ul className="list-disc pl-5">{FREE_PLAN_EXCLUDES.map((x) => <li key={x}>{sentence(x)}</li>)}</ul>
                        </div>
                    </div>
                </Section>

                <Section id="limits" title="What Shelf does not do">
                    <ul className="list-disc pl-5 space-y-2">
                        {LIMITS.map((l) => (
                            <li key={l.limit}>{l.limit} <Link href={l.href} className={`${link} text-sm`}>Source: {l.source}</Link></li>
                        ))}
                    </ul>
                </Section>

                <Section id="customers" title="Who uses Shelf">
                    <p className="mb-4">Organizations with a published case study. More are shown on the <Link href="/customers" className={link}>customers</Link> page.</p>
                    <ul className="list-disc pl-5 sm:columns-2 gap-10">
                        {namedCustomers().map((c) => (
                            <li key={c.name} className="break-inside-avoid">
                                {c.name}
                                {c.slug && <> (<Link href={`/case-studies/${c.slug}`} className={link}>case study</Link>)</>}
                            </li>
                        ))}
                    </ul>
                </Section>

                <Section id="compare" title="How Shelf compares">
                    <ul className="list-disc pl-5 space-y-2">
                        {COMPARISONS.map((c) => (
                            <li key={c.slug}>{c.text} <Link href={`/alternatives/${c.slug}`} className={`${link} text-sm`}>Shelf and {c.name}</Link></li>
                        ))}
                    </ul>
                </Section>
            </Container>
        </PagefindWrapper>
    );
}
