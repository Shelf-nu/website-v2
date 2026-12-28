import { Metadata } from "next";
import { Frontmatter } from "./content/schema";
import { ContentType } from "./mdx";
import { pricingPlans, type PricingPlan } from "../data/pricing";
import { addOns } from "@/data/pricing.addons";
import { BASE_URL } from "./site-url";
import {
    COMPANY_ADDRESS,
    COMPANY_LEGAL_NAME,
    COMPANY_NAME,
    FOUNDERS,
    PEOPLE,
    SHELF_DEFINITION,
    type Person,
} from "@/data/company";

const ORGANIZATION_ID = `${BASE_URL}/#organization`;
const SOFTWARE_APPLICATION_ID = `${BASE_URL}/#shelf-software-application`;

/** The one Organization, referenced from Article and BlogPosting. */
function organizationReference() {
    return {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: COMPANY_NAME,
        url: BASE_URL,
    };
}

function personJsonLd(person: Person) {
    return {
        "@type": "Person",
        name: person.name,
        ...(person.jobTitle ? { jobTitle: person.jobTitle } : {}),
        ...(person.url ? { url: person.url } : {}),
    };
}

/* ------------------------------------------------------------------ */
/*  Shared generateMetadata builder for every MDX content type         */
/* ------------------------------------------------------------------ */

type OgType = "article" | "website";

interface ContentSeoConfig {
    /** The ContentType (used for canonical fallback) */
    type: ContentType;
    /** URL path prefix, e.g. "/blog" */
    urlPrefix: string;
    /** OpenGraph type — "article" for editorial content, "website" for product pages */
    ogType: OgType;
    /** Title suffix shown after the | in the tab, e.g. "Shelf Blog" */
    titleSuffix?: string;
}

/**
 * The page's own image as an absolute URL: `image` (blog, updates, features…)
 * or `coverImage` (case studies). Undefined when the frontmatter sets neither.
 */
export function contentImage(fm: Frontmatter): string | undefined {
    const src = fm.image || fm.coverImage;
    if (!src) return undefined;
    return src.startsWith("http") ? src : `${BASE_URL}${src}`;
}

/**
 * Formats Facebook, LinkedIn and X render in a link card. An AVIF or SVG
 * og:image gives a blank card, which is worse than the generic one — but
 * Google Images accepts both, so JSON-LD still uses the page's own image.
 */
const SOCIAL_IMAGE_FORMATS = /\.(jpe?g|png|webp|gif)$/i;

/**
 * The generic share card (public/og.webp) and its looping video. Frame 0 of
 * the video is the card itself, so apps that only read og:image (Slack, X,
 * LinkedIn, WhatsApp…) show the same picture the video starts on; iMessage,
 * Discord and Telegram can play the video. Re-render the video under a new
 * filename (og-video-v2.mp4) instead of overwriting it: preview caches key on
 * the URL.
 */
export const DEFAULT_OG_IMAGE = { url: `${BASE_URL}/og.webp`, width: 1200, height: 800 };
export const DEFAULT_OG_VIDEO = {
    url: `${BASE_URL}/og-video-v1.mp4`,
    secureUrl: `${BASE_URL}/og-video-v1.mp4`,
    type: "video/mp4",
    width: 1200,
    height: 800,
};

/**
 * `updated` from frontmatter, for dateModified. Dropped unless it is a real
 * YYYY-MM-DD calendar date on or after `date`: a modified date before the
 * publish date is a typo, and Google reads it as a conflicting signal.
 */
export function contentModifiedDate(fm: Frontmatter): string | undefined {
    const updated = typeof fm.updated === "string" ? fm.updated : undefined;
    const match = updated?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!updated || !match) return undefined;
    const [year, month, day] = match.slice(1).map(Number);
    // Date.UTC rolls 2025-02-30 over to March 2, so a real date must round-trip.
    const modified = new Date(Date.UTC(year, month - 1, day));
    if (modified.getUTCFullYear() !== year || modified.getUTCMonth() !== month - 1 || modified.getUTCDate() !== day) {
        return undefined;
    }
    if (fm.date && modified.getTime() < new Date(fm.date).getTime()) return undefined;
    return updated;
}

/** Central config per content type. */
export const CONTENT_SEO: Record<string, ContentSeoConfig> = {
    blog:             { type: "blog",           urlPrefix: "/blog",           ogType: "article", titleSuffix: "Shelf Blog" },
    "knowledge-base": { type: "knowledge-base", urlPrefix: "/knowledge-base", ogType: "article", titleSuffix: "Shelf Knowledge Base" },
    updates:          { type: "updates",        urlPrefix: "/updates",        ogType: "article", titleSuffix: "Shelf Updates" },
    features:         { type: "features",       urlPrefix: "/features",       ogType: "website" },
    solutions:        { type: "solutions",      urlPrefix: "/solutions",      ogType: "website" },
    "case-studies":   { type: "case-studies",    urlPrefix: "/case-studies",   ogType: "article", titleSuffix: "Shelf Case Studies" },
    alternatives:     { type: "alternatives",   urlPrefix: "/alternatives",   ogType: "website" },
    industries:       { type: "industries",     urlPrefix: "/industries",     ogType: "website" },
    glossary:         { type: "glossary",       urlPrefix: "/glossary",       ogType: "website" },
};

/**
 * Builds a complete Metadata object for an MDX content page.
 * Respects frontmatter.seo overrides, canonicalUrl, date, image, author.
 */
export function buildContentMetadata(
    slug: string,
    frontmatter: Frontmatter,
    configKey: string,
): Metadata {
    const cfg = CONTENT_SEO[configKey];
    if (!cfg) {
        // Fallback for unknown types
        return { title: frontmatter.title, description: frontmatter.description };
    }

    const title = frontmatter.seo?.title || frontmatter.title;
    const description = frontmatter.seo?.description || frontmatter.description;
    const canonical = frontmatter.canonicalUrl
        ? (frontmatter.canonicalUrl.startsWith("http") ? frontmatter.canonicalUrl : `${BASE_URL}${frontmatter.canonicalUrl}`)
        : `${BASE_URL}${cfg.urlPrefix}/${slug}`;
    const pageImage = contentImage(frontmatter);
    const socialImage = pageImage && SOCIAL_IMAGE_FORMATS.test(new URL(pageImage).pathname)
        ? pageImage
        : undefined;
    // Only the generic card's size is known. Page images come in whatever size
    // they were uploaded at (1920×1080, 1600×1066…), so they get no size, and
    // the generic card's video only goes with the generic card.
    const ogImage = socialImage ?? DEFAULT_OG_IMAGE.url;
    const ogImages = socialImage ? [{ url: socialImage }] : [DEFAULT_OG_IMAGE];
    const modifiedTime = contentModifiedDate(frontmatter);

    const metadata: Metadata = {
        title,
        description,
        alternates: { canonical },
        openGraph: {
            title,
            description,
            url: canonical,
            type: cfg.ogType,
            siteName: "Shelf",
            images: ogImages,
            ...(socialImage ? {} : { videos: [DEFAULT_OG_VIDEO] }),
            ...(cfg.ogType === "article" && frontmatter.date
                ? { publishedTime: frontmatter.date }
                : {}),
            ...(cfg.ogType === "article" && modifiedTime
                ? { modifiedTime }
                : {}),
            ...(cfg.ogType === "article" && frontmatter.author
                ? { authors: [frontmatter.author] }
                : {}),
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [ogImage],
        },
    };

    // Respect noindex if frontmatter says so
    if (frontmatter.seo?.noindex) {
        metadata.robots = { index: false, follow: false };
    }

    // Add keywords if available
    if (frontmatter.seo?.keywords?.length) {
        metadata.keywords = frontmatter.seo.keywords;
    }

    return metadata;
}

/* ------------------------------------------------------------------ */
/*  JSON-LD helpers                                                    */
/* ------------------------------------------------------------------ */

interface BreadcrumbItem {
    name: string;
    href: string;
}

/**
 * Renders a BreadcrumbList JSON-LD script tag.
 */
export function breadcrumbJsonLd(items: BreadcrumbItem[]): Record<string, unknown> {
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.name,
            item: item.href.startsWith("http") ? item.href : `${BASE_URL}${item.href}`,
        })),
    };
}

/**
 * Renders a BlogPosting JSON-LD object. Use for blog posts.
 */
export function blogPostingJsonLd(slug: string, fm: Frontmatter): Record<string, unknown> {
    const image = contentImage(fm);
    const modified = contentModifiedDate(fm);
    return {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: fm.title,
        description: fm.description,
        url: `${BASE_URL}/blog/${slug}`,
        ...(fm.date ? { datePublished: fm.date } : {}),
        ...(modified ? { dateModified: modified } : {}),
        ...(image ? { image } : {}),
        author: fm.author
            ? personJsonLd(PEOPLE[fm.author] ?? { name: fm.author })
            : organizationReference(),
        publisher: {
            ...organizationReference(),
            logo: { "@type": "ImageObject", url: `${BASE_URL}/logo.png` },
        },
        mainEntityOfPage: {
            "@type": "WebPage",
            "@id": `${BASE_URL}/blog/${slug}`,
        },
    };
}

/**
 * Renders an Article JSON-LD object. Use for KB articles, updates, case studies, etc.
 */
export function articleJsonLd(
    urlPath: string,
    fm: Frontmatter,
): Record<string, unknown> {
    const image = contentImage(fm);
    const modified = contentModifiedDate(fm);
    return {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: fm.title,
        description: fm.description,
        url: `${BASE_URL}${urlPath}`,
        ...(fm.date ? { datePublished: fm.date } : {}),
        ...(modified ? { dateModified: modified } : {}),
        ...(image ? { image } : {}),
        author: organizationReference(),
        publisher: {
            ...organizationReference(),
            logo: { "@type": "ImageObject", url: `${BASE_URL}/logo.png` },
        },
        mainEntityOfPage: {
            "@type": "WebPage",
            "@id": `${BASE_URL}${urlPath}`,
        },
    };
}

/* ------------------------------------------------------------------ */
/*  SoftwareApplication JSON-LD                                        */
/* ------------------------------------------------------------------ */

/**
 * The one Shelf product entity. The homepage, /pricing and every alternatives
 * page emit it under the same @id, so they must not disagree with each other.
 */
function shelfProductEntity(plans: PricingPlan[]): Record<string, unknown> {
    return {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "@id": SOFTWARE_APPLICATION_ID,
        name: "Shelf",
        description: SHELF_DEFINITION,
        applicationCategory: "BusinessApplication",
        applicationSubCategory: "Asset Tracking Software",
        operatingSystem: "Web, iOS, Android",
        url: BASE_URL,
        downloadUrl: "https://app.shelf.nu",
        offers: shelfOffers(plans),
    };
}

/** The product entity as the homepage and alternatives pages emit it. */
export function shelfSoftwareApplicationJsonLd(): Record<string, unknown> {
    return {
        ...shelfProductEntity(pricingPlans),
        aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: "5",
            ratingCount: "10",
        },
        featureList:
            "QR code asset tracking, Equipment check-in/check-out, Booking calendar, Custom fields, Multi-location support, Team collaboration, CSV import/export, Self-hosting option",
    };
}

/** /facts: a page about the product and company, both referenced by @id. */
export function aboutPageJsonLd(opts: {
    name: string;
    description: string;
    path: string;
    dateModified: string;
}): Record<string, unknown> {
    return {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        "@id": `${BASE_URL}${opts.path}`,
        url: `${BASE_URL}${opts.path}`,
        name: opts.name,
        description: opts.description,
        dateModified: opts.dateModified,
        isPartOf: { "@id": `${BASE_URL}/#website` },
        about: [{ "@id": SOFTWARE_APPLICATION_ID }, { "@id": ORGANIZATION_ID }],
        publisher: { "@id": ORGANIZATION_ID },
    };
}

/* ------------------------------------------------------------------ */
/*  FAQ JSON-LD                                                        */
/* ------------------------------------------------------------------ */

export interface FaqItem {
    question: string;
    answer: string;
}

/**
 * Renders a FAQPage JSON-LD object for rich snippet eligibility.
 * Pass an array of { question, answer } pairs.
 */
export function faqJsonLd(items: FaqItem[]): Record<string, unknown> {
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: items.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
                "@type": "Answer",
                text: item.answer,
            },
        })),
    };
}

/**
 * Extracts FAQ question/answer pairs from MDX content.
 * Supports two patterns:
 *   1. ### Heading questions under a ## FAQ section
 *   2. **Bold** questions with answers on the next line(s)
 * Strips markdown formatting from answers for clean JSON-LD.
 */
export function extractFaqsFromMdx(mdxSource: string): FaqItem[] {
    const faqs: FaqItem[] = [];

    // Find the FAQ section (## FAQ, ## FAQs, ## Frequently Asked Questions)
    const faqSectionMatch = mdxSource.match(
        /^##\s+(?:FAQ|FAQs|Frequently Asked Questions)\s*$/m
    );
    if (!faqSectionMatch || faqSectionMatch.index === undefined) return faqs;

    // Get content from FAQ heading to the next ## heading or end of file
    const faqStart = faqSectionMatch.index + faqSectionMatch[0].length;
    const nextSectionMatch = mdxSource.slice(faqStart).match(/^## /m);
    const faqContent = nextSectionMatch
        ? mdxSource.slice(faqStart, faqStart + nextSectionMatch.index!)
        : mdxSource.slice(faqStart);

    // Pattern 1: ### Question heading followed by paragraph(s)
    const h3Pattern = /^###\s+(.+?)\s*\n([\s\S]*?)(?=\n###\s|\n---|\n## |$)/gm;
    let match;
    while ((match = h3Pattern.exec(faqContent)) !== null) {
        const question = match[1].trim();
        const answer = stripMarkdown(match[2].trim());
        if (question && answer) {
            faqs.push({ question, answer });
        }
    }

    // Pattern 2: **Bold question?** followed by answer text
    if (faqs.length === 0) {
        const boldPattern = /\*\*(.+?\?)\*\*\s*\n([\s\S]*?)(?=\n\*\*|\n---|\n## |$)/gm;
        while ((match = boldPattern.exec(faqContent)) !== null) {
            const question = match[1].trim();
            const answer = stripMarkdown(match[2].trim());
            if (question && answer) {
                faqs.push({ question, answer });
            }
        }
    }

    return faqs;
}

/** Strip markdown syntax for clean plain-text output in JSON-LD */
function stripMarkdown(text: string): string {
    return text
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // [link text](url) → link text
        .replace(/!\[.*?\]\(.*?\)/g, "")           // images
        .replace(/#{1,6}\s/g, "")                  // headings
        .replace(/\*\*([^*]+)\*\*/g, "$1")         // bold
        .replace(/\*([^*]+)\*/g, "$1")             // italic
        .replace(/`([^`]+)`/g, "$1")               // inline code
        .replace(/\n{2,}/g, " ")                   // collapse paragraphs
        .replace(/\n/g, " ")                       // collapse line breaks
        .replace(/\s{2,}/g, " ")                   // collapse spaces
        .trim();
}

/* ------------------------------------------------------------------ */
/*  Site-wide identity JSON-LD                                         */
/* ------------------------------------------------------------------ */

/**
 * Renders the Organization JSON-LD object for Shelf. Emitted site-wide
 * from the root layout. Uses a stable @id so other schemas (publisher,
 * author references) can link to it without duplicating the entity.
 */
export function organizationJsonLd(): Record<string, unknown> {
    return {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: COMPANY_NAME,
        alternateName: "Shelf Asset Management",
        legalName: COMPANY_LEGAL_NAME,
        description: SHELF_DEFINITION,
        address: { "@type": "PostalAddress", ...COMPANY_ADDRESS },
        founder: FOUNDERS.map(personJsonLd),
        url: BASE_URL,
        logo: { "@type": "ImageObject", url: `${BASE_URL}/logo.png` },
        sameAs: [
            "https://github.com/Shelf-nu/shelf.nu",
            "https://www.linkedin.com/company/shelf-inc/",
            // Canonical Wikidata entity — feeds Google's Knowledge Graph and
            // disambiguates Shelf (shelf.nu) from the unrelated Shelf.io.
            "https://www.wikidata.org/wiki/Q140313354",
            // Authoritative review + app-store profiles — strengthen entity
            // resolution for AI/answer engines and help disambiguate the
            // "shelf app" brand collision. All verified as the official Shelf listing.
            "https://www.g2.com/products/shelf-asset-management/reviews",
            "https://www.capterra.com/p/10018377/Shelf/",
            "https://alternativeto.net/software/shelf-nu/",
            "https://www.crunchbase.com/organization/shelf-a6f9",
            "https://www.producthunt.com/products/shelf-7",
            "https://apps.apple.com/app/id6765639874",
            "https://play.google.com/store/apps/details?id=com.shelf.companion",
        ],
        contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer support",
            url: `${BASE_URL}/contact`,
        },
    };
}

/**
 * Renders the WebSite JSON-LD object for shelf.nu. Emitted site-wide
 * from the root layout. Stable @id for cross-schema references.
 */
export function websiteJsonLd(): Record<string, unknown> {
    return {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${BASE_URL}/#website`,
        url: BASE_URL,
        name: "Shelf",
        publisher: { "@id": ORGANIZATION_ID },
    };
}

/* ------------------------------------------------------------------ */
/*  Pricing JSON-LD                                                    */
/* ------------------------------------------------------------------ */

const toAmount = (price: string) => parseInt(price.replace(/[^0-9]/g, ""), 10);

/** A flat per-workspace rate for one billing period. */
function workspaceRate(price: number, billingDuration: "P1M" | "P1Y") {
    return {
        "@type": "UnitPriceSpecification",
        price: String(price),
        priceCurrency: "USD",
        unitText: "WORKSPACE",
        billingDuration,
        referenceQuantity: {
            "@type": "QuantitativeValue",
            value: 1,
            unitCode: billingDuration === "P1M" ? "MON" : "ANN",
        },
    };
}

/**
 * An Offer per priced plan and add-on, sourced from src/data/pricing.ts and
 * pricing.addons.ts.
 *
 * Plans whose billing is "custom" (i.e. Enterprise) are omitted because they
 * have no fixed price; they are described in the page content and reachable via
 * the demo CTA.
 */
function shelfOffers(plans: PricingPlan[]) {
    const offers = plans
        .filter((plan) => plan.billing !== "custom")
        .map((plan) => {
            const monthly = toAmount(plan.priceMonthly);
            const url = plan.href.startsWith("http") ? plan.href : `${BASE_URL}${plan.href}`;
            return {
                "@type": "Offer",
                name: plan.name,
                description: plan.description,
                price: String(monthly),
                priceCurrency: "USD",
                url,
                category: monthly === 0 ? "Free" : "Subscription",
                availability: "https://schema.org/InStock",
                ...(monthly > 0 && {
                    priceSpecification: [
                        workspaceRate(monthly, "P1M"),
                        workspaceRate(toAmount(plan.priceYearly), "P1Y"),
                    ],
                }),
            };
        });

    // Add-on offers, so agents parsing structured data get the same numbers a
    // human reads on the page. Per-seat add-ons (SSO) advertise their entry
    // rate with a UnitPriceSpecification carrying the per-user unit, since a
    // bare `price` would read as a flat workspace fee.
    const addOnOffers = addOns.flatMap((addOn) => {
        const entryTier = addOn.tiers?.[0];
        // Monthly where one exists, else the flat annual figure. Never fall
        // back to 0 — an add-on with no monthly price and no tiers is a
        // permitted shape, and emitting price "0" would advertise a paid
        // add-on as free in structured data. Omit the offer instead.
        const price = entryTier
            ? entryTier.yearlyPerUser
            : (addOn.priceMonthly ?? addOn.priceYearly);
        if (price === null || price === undefined) return [];

        // Per-seat add-ons recur monthly per user; flat add-ons recur monthly
        // per workspace. billingDuration states how long a single charge
        // covers, so it is one month in both cases — not a year, which would
        // claim the per-user rate buys twelve months.
        //
        // billingDuration takes an ISO-8601 Duration directly. There is NO
        // `billingPeriod` property on UnitPriceSpecification — an earlier
        // version of this code invented one, which is what tripped the
        // schema.org validator on /pricing.
        // https://schema.org/UnitPriceSpecification
        const isPerSeat = Boolean(entryTier);
        const isMonthlyRate = isPerSeat || addOn.priceMonthly !== null;

        return [{
            "@type": "Offer",
            name: `${addOn.name} add-on`,
            description: addOn.description,
            price: String(price),
            priceCurrency: "USD",
            url: `${BASE_URL}/pricing`,
            category: "Add-on",
            availability: "https://schema.org/InStock",
            priceSpecification: {
                "@type": "UnitPriceSpecification",
                price: String(price),
                priceCurrency: "USD",
                unitText: isPerSeat ? "USER" : "WORKSPACE",
                billingIncrement: 1,
                billingDuration: isMonthlyRate ? "P1M" : "P1Y",
                ...(isPerSeat && { referenceQuantity: {
                    "@type": "QuantitativeValue",
                    value: 1,
                    unitCode: "MON",
                } }),
            },
        }];
    });

    return [...offers, ...addOnOffers];
}

/** The product entity as /pricing emits it. */
export function pricingSoftwareApplicationJsonLd(
    plans: PricingPlan[]
): Record<string, unknown> {
    return shelfProductEntity(plans);
}

/* ------------------------------------------------------------------ */
/*  CollectionPage / ItemList JSON-LD                                  */
/* ------------------------------------------------------------------ */

export interface CollectionItem {
    name: string;
    url: string;
    description?: string;
}

/**
 * Renders a CollectionPage JSON-LD object with an embedded ItemList of
 * its children. Use on index pages (/features, /solutions, etc.) to
 * communicate site hierarchy to crawlers and LLMs.
 *
 * Cap items at a reasonable count (~30) when the index is large.
 */
export function collectionPageJsonLd(opts: {
    name: string;
    description: string;
    url: string;
    items: CollectionItem[];
}): Record<string, unknown> {
    const pageUrl = opts.url.startsWith("http") ? opts.url : `${BASE_URL}${opts.url}`;
    return {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: opts.name,
        description: opts.description,
        url: pageUrl,
        isPartOf: { "@id": `${BASE_URL}/#website` },
        mainEntity: {
            "@type": "ItemList",
            numberOfItems: opts.items.length,
            itemListElement: opts.items.map((item, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: item.url.startsWith("http") ? item.url : `${BASE_URL}${item.url}`,
                name: item.name,
                ...(item.description ? { description: item.description } : {}),
            })),
        },
    };
}
