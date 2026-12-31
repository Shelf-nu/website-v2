export interface Frontmatter {
    title: string;
    slug: string;
    description: string;

    layout: string; // solution | feature | industry | alternative | blog | case-study | glossary

    canonicalUrl: string;

    seo: {
        title: string;
        description: string;
        keywords?: string[];
        noindex?: boolean;
    };

    personas?: string[];

    stage: "TOFU" | "MOFU" | "BOFU";
    intent: "informational" | "commercial" | "transactional";

    /**
     * Topic cluster the page belongs to.
     *
     * Content overwhelmingly uses a bare string (`cluster: "education"`) — 78
     * files at the time of writing, against 2 that use the object form. Nothing
     * reads this field: its only appearances in code are this declaration and
     * the default in `getContentBySlug`. Both shapes are accepted so the type
     * matches reality rather than flagging every new page that follows the
     * majority convention. Prefer the string form for new content.
     */
    cluster: string | {
        name: string;
        role: "pillar" | "supporting";
    };

    related?: {
        solutions?: string[];
        features?: string[];
        case_studies?: string[];
        glossary?: string[];
    };

    schemaType?: string;

    // Blog
    /** Leave the cover image out of the article body (it stays the share and card image). */
    hideCoverImage?: boolean;

    // Solutions
    heroTagline?: string;
    /** Headline on the page itself, when `title` must stay short for cards and breadcrumbs. */
    heroTitle?: string;
    /** Per-page hero buttons. Omit to keep the default Get Started / Request a demo pair. */
    heroCtas?: {
        primary: { label: string; href: string };
        secondary: { label: string; href: string };
    };
    /** One short line under the hero buttons, for the page's strongest fact. */
    heroNote?: string;
    /** A real product screenshot shown under the hero buttons, above the logo strip. */
    heroImage?: { src: string; alt: string; width: number; height: number };
    /** A drawn app moment beside the headline (see shared/hero-scenes.tsx). */
    heroScene?: "approval-queue" | "reminder-trail" | "partial-return" | "signed-handover" | "school-loans";
    /** A small text link under heroImage, e.g. a free download. */
    heroImageLink?: { label: string; href: string };
    problemStatements?: string[];
    keyFeatures?: string[];
    ctaText?: string;

    // Industries
    industry?: string | string[];
    useCases?: string[];
    audience?: string[];

    // Alternatives
    competitor?: string;
    competitorFeatures?: string[];
    comparisonTable?: Record<string, unknown>[];
    /** Suppress the layout-injected "Quick comparison" table — use when the MDX body has its own comparison content. */
    hideLayoutTable?: boolean;
    whyShelf?: string[];

    // Glossary
    definition?: string;
    longDefinition?: string;
    examples?: string[];

    // Blog
    date?: string;
    /** Last substantive revision. Emitted as dateModified; also stands in for `date` when that is missing. */
    updated?: string;
    tags?: string[];
    readingTime?: string;
    image?: string;
    category?: string;
    author?: string;
    authorRole?: string;

    // Updates (product changelog)
    readMoreUrl?: string;
    /** Show this entry in the app's Updates panel (read from /updates/feed.json). */
    inApp?: boolean;
    /** Workspace roles that see it in the app; omitted = every role. */
    appRoles?: string[];

    // Case studies
    customer?: string | {
        name: string;
        industry?: string;
        size?: string;
        founded?: string;
        headquarters?: string;
        website?: string;
        logo?: string;
        quote?: string;
    };
    logo?: string;
    coverImage?: string;
    /** Looping, silent cover video. Takes the cover slot when present; coverImage stays the fallback. */
    heroVideo?: string;
    /** Poster for heroVideo. Also shown in place of the loop when the reader prefers reduced motion. */
    heroVideoPoster?: string;
    /** Credit for customer-supplied cover media, rendered under it. */
    mediaCredit?: { text: string; href?: string };
    organization?: string;
    industryPage?: string;
    summary?: string;
    challenge?: string;
    solution?: string;
    results?: string[];
    quotes?: (string | { quote: string; author: string; role: string })[];
    location?: string;
    team_size?: string;
    featured_metrics?: { label: string; value: string }[];
    /** "Are they like me?" spec sheet, shown under the metrics. Sector, scale, what they replaced. */
    profile?: { label: string; value: string }[];
    /** Closing CTA copy for this story. Falls back to the generic case-study wording. */
    cta?: { title?: string; body?: string };
    nextStudy?: {
        title: string;
        slug: string;
        organization?: string;
        description?: string;
        image?: string;
    };
}
