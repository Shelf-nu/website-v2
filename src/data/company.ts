/**
 * Company facts for machine-readable surfaces (JSON-LD and llms.txt).
 *
 * Only facts the site already publishes belong here:
 *   - legal name and address: the footer (components/layout/footer.tsx)
 *   - founders and their LinkedIn profiles: /about and the OSS Capital blog post
 *   - Carlos's title: the homepage founder letter
 */
export const COMPANY_NAME = "Shelf";
export const COMPANY_LEGAL_NAME = "Shelf Asset Management, Inc.";

export const COMPANY_ADDRESS = {
    streetAddress: "1111b South Governors Avenue, STE 6801",
    addressLocality: "Dover",
    addressRegion: "DE",
    postalCode: "19904",
    addressCountry: "US",
} as const;

/** The one-sentence definition. Wording follows PRODUCT-FACTS.md "What Shelf is". */
export const SHELF_DEFINITION =
    "Shelf is an open-source (AGPL), QR-first asset and equipment management platform for asset tracking and equipment booking, for equipment a team uses (IT hardware, AV and camera gear, tools, vehicles, lab, education and media gear), not retail, SKU or stock inventory.";

export type Person = {
    name: string;
    jobTitle?: string;
    url?: string;
};

/** Keyed by the `author` slug used in blog frontmatter. */
export const PEOPLE: Record<string, Person> = {
    "carlos-virreira": {
        name: "Carlos Virreira",
        jobTitle: "Founder & CEO",
        url: "https://www.linkedin.com/in/carlosvirreira/",
    },
    "nikolay-bonev": {
        name: "Nikolay Bonev",
        url: "https://www.linkedin.com/in/nbonev/",
    },
};

export const FOUNDERS: Person[] = [PEOPLE["carlos-virreira"], PEOPLE["nikolay-bonev"]];
