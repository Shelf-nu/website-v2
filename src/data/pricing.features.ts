/**
 * Pricing feature types for Shelf.nu
 *
 * IMPORTANT ARCHITECTURE NOTES:
 *
 * Shelf uses a dual gating system:
 *
 * 1. Subscription Tiers (on User model - User.tierId):
 *    - free, tier_1, tier_2, custom
 *    - Controls: import/export, custom field limits, workspace count, branding
 *    - Source: app/database/schema.prisma (TierId enum)
 *
 * 2. Organization Types (on Organization model - Organization.type):
 *    - PERSONAL (single-user) or TEAM (multi-user)
 *    - Controls: bookings, team member invites, collaboration features
 *    - Source: app/database/schema.prisma (OrganizationType enum)
 *
 * 3. Environment-level (ENABLE_PREMIUM_FEATURES flag):
 *    - When disabled (self-hosted mode), all tier-gated features are unlocked
 *    - Source: app/utils/subscription.server.ts
 */

import { addOnPriceSummary, formatUSD, getAddOn } from "./pricing.addons";

// Add-on price labels come from src/data/pricing.addons.ts (verified against
// Stripe), so the comparison table can never disagree with the add-ons section.
const addOnLabel = (id: string) => `Add-on — ${addOnPriceSummary(getAddOn(id)!)}`;

export type AvailabilityState =
    | "included"
    | "not-included"
    | "limited"
    | "requires-team-org" // Requires TEAM organization type (not tier-based)
    | "available-on-request"
    | "unknown";

export interface PricingFeature {
    id: string;
    category: string;
    name: string;
    description?: string;
    // Display availability (using marketing names)
    availability: {
        free: AvailabilityState;
        plus: AvailabilityState;
        team: AvailabilityState;
        enterprise: AvailabilityState;
    };
    // Internal truth (using database tier IDs)
    internalAvailability: {
        free: AvailabilityState;
        tier_1: AvailabilityState;
        tier_2: AvailabilityState;
        custom: AvailabilityState;
    };
    metadata?: {
        free?: string;
        plus?: string;
        team?: string;
        enterprise?: string;
    };
    /**
     * True if feature requires Organization.type === TEAM
     * (independent of subscription tier)
     */
    requiresTeamOrg?: boolean;
    /**
     * True if feature is gated when ENABLE_PREMIUM_FEATURES=true
     * (unlocked in self-hosted mode when flag is false)
     */
    requiresPremiumEnabled?: boolean;
}

export const pricingFeatures: PricingFeature[] = [
    // ============================================================================
    // ASSET MANAGEMENT
    // ============================================================================
    {
        id: "asset-limit",
        category: "Asset Management",
        name: "Assets",
        description: "Unlimited assets across all plans",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
        metadata: {
            free: "Unlimited",
            plus: "Unlimited",
            team: "Unlimited",
            enterprise: "Unlimited",
        },
    },
    {
        id: "qr-codes",
        category: "Asset Management",
        name: "Asset QR Codes",
        description: "Create, print and scan QR labels for assets",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "tags-categories",
        category: "Asset Management",
        name: "Tags & Categories",
        description: "Unlimited tags and categories for organization",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "asset-models",
        category: "Asset Management",
        name: "Asset Models",
        description:
            "Reusable make/model records that carry a shared photo and specs to every asset built from them",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "quantity-tracking",
        category: "Asset Management",
        name: "Quantity Tracking & Consumables",
        description:
            "Track pooled stock as a single record with a running count, a unit of measure, and low-stock alerts",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "kits",
        category: "Asset Management",
        name: "Kits",
        description: "Create kits of assets and manage them as bundles",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "custom-fields",
        category: "Asset Management",
        name: "Custom Fields",
        description: "Custom properties for asset mapping",
        availability: {
            free: "limited",
            plus: "limited",
            team: "limited",
            enterprise: "limited",
        },
        internalAvailability: {
            free: "limited",
            tier_1: "limited",
            tier_2: "limited",
            custom: "limited",
        },
        metadata: {
            free: "3 custom fields",
            plus: "Unlimited",
            team: "Unlimited",
            enterprise: "Unlimited",
        },
        requiresPremiumEnabled: true,
    },
    {
        id: "asset-reminders",
        category: "Asset Management",
        name: "Asset Reminders",
        description:
            "Email reminders on any asset, once or on a repeating schedule (repeating on paid plans)",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        // Refused in Personal workspaces (PERSONAL_WORKSPACE_REFUSAL, modules/problem-report/service.server.ts); no tier check (shelf.nu #3434, #3478)
        id: "report-an-issue",
        category: "Asset Management",
        name: "Issues",
        description:
            "Every member can report an issue with an asset; owners, administrators and managers get it by email and follow it on the Issues page until it is marked resolved",
        availability: {
            free: "not-included",
            plus: "not-included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "not-included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        // Gated by TierLimit.canUseRecurringReminders (shelf.nu #2685)
        id: "recurring-reminders",
        category: "Asset Management",
        name: "Repeating Reminders",
        description:
            "Reminders that repeat daily, weekly, every 2 weeks, monthly, every 3 or 6 months, or yearly, with an optional end date",
        availability: {
            free: "not-included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
        requiresPremiumEnabled: true,
    },

    // ============================================================================
    // WORKSPACE MANAGEMENT
    // ============================================================================
    {
        id: "workspaces",
        category: "Workspace Management",
        name: "Workspaces",
        description: "Number of organizations/workspaces you can create",
        availability: {
            free: "limited",
            plus: "limited",
            team: "limited",
            enterprise: "included",
        },
        internalAvailability: {
            free: "limited",
            tier_1: "limited",
            tier_2: "limited",
            custom: "included",
        },
        metadata: {
            free: "Personal workspace only",
            plus: "Personal workspace (no limits)",
            team: "1 Team + 1 Personal workspace",
            enterprise: "Custom — based on agreement",
        },
        requiresPremiumEnabled: true,
    },
    {
        id: "hide-shelf-branding",
        category: "Workspace Management",
        name: "Remove Shelf Branding",
        description: "Hide Shelf branding on printable QR labels",
        availability: {
            free: "not-included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
        requiresPremiumEnabled: true,
    },

    // ============================================================================
    // TEAM COLLABORATION
    // ============================================================================
    {
        id: "team-members",
        category: "Team Collaboration",
        name: "Team Members",
        description: "Invite team members to collaborate on your workspace",
        availability: {
            free: "limited",
            plus: "limited",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "limited",
            tier_1: "limited",
            tier_2: "included",
            custom: "included",
        },
        metadata: {
            free: "1 user (you)",
            plus: "1 user (you)",
            team: "Unlimited",
            enterprise: "Unlimited",
        },
    },
    {
        id: "role-based-access",
        category: "Team Collaboration",
        name: "Role-Based Access",
        description: "User roles: Owner, Admin, Manager, Self-service, Base",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        // Per user and ungated: the Security tab checks userData permission
        // only, no tier (account-details.security.tsx, shelf.nu #3608)
        id: "two-factor-authentication",
        category: "Team Collaboration",
        name: "Two-Factor Authentication",
        description:
            "Optional second sign-in step with an authenticator app, for accounts that do not use SSO",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },

    {
        // Gated by TierLimit.canUsePushNotifications, checked on the
        // workspace owner's tier at send time (shelf.nu #3249, #3250)
        id: "push-notifications",
        category: "Team Collaboration",
        name: "Push Notifications",
        description:
            "Shelf Companion pushes for your bookings, audits and asset reminders",
        availability: {
            free: "not-included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
        requiresPremiumEnabled: true,
    },

    // ============================================================================
    // BOOKINGS & RESERVATIONS
    // ============================================================================
    {
        id: "bookings",
        category: "Bookings & Reservations",
        name: "Bookings",
        description:
            "Reserve assets with start/end dates and custodian assignment",
        availability: {
            free: "not-included",
            plus: "not-included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "not-included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "booking-approval",
        category: "Bookings & Reservations",
        name: "Booking approval",
        description:
            "Make reservations by Base or Self-service users wait for an Owner, Administrator or Manager to approve them. One switch per role, off by default.",
        availability: {
            free: "not-included",
            plus: "not-included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "not-included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "booking-calendar",
        category: "Bookings & Reservations",
        name: "Booking Calendar",
        description:
            "Calendar view for asset availability and bookings",
        availability: {
            free: "not-included",
            plus: "not-included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "not-included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "calendar-feed",
        category: "Bookings & Reservations",
        name: "Calendar Feed",
        description:
            "Live, read-only feed of bookings into Google Calendar, Outlook, or Apple Calendar",
        availability: {
            free: "not-included",
            plus: "not-included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "not-included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "availability-view",
        category: "Bookings & Reservations",
        name: "Availability View",
        description:
            "Daily, weekly, and monthly availability views for equipment scheduling",
        availability: {
            free: "not-included",
            plus: "not-included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "not-included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "fixed-period-checkout",
        category: "Bookings & Reservations",
        name: "Fixed Time Period Checkout",
        description:
            "Assign custody with fixed start and end dates",
        availability: {
            free: "not-included",
            plus: "not-included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "not-included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "working-hours",
        category: "Bookings & Reservations",
        name: "Working Hours",
        description:
            "Configure weekly schedules and holiday overrides for availability",
        availability: {
            free: "not-included",
            plus: "not-included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "not-included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "self-checkouts",
        category: "Bookings & Reservations",
        name: "Self-Checkouts",
        description: "Allow members to check out and check in items",
        availability: {
            free: "not-included",
            plus: "not-included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "not-included",
            tier_2: "included",
            custom: "included",
        },
    },

    // ============================================================================
    // SEARCH & FILTERING
    // ============================================================================
    {
        id: "global-search",
        category: "Search & Filtering",
        name: "Global Search",
        description: "Full-text search across assets, bookings, and more",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "advanced-filters",
        category: "Search & Filtering",
        name: "Advanced Filters",
        description: "Filter and sort assets by many properties",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },

    // ============================================================================
    // LOCATION & TRACKING
    // ============================================================================
    {
        id: "locations",
        category: "Location & Tracking",
        name: "Locations",
        description: "Location hierarchy and GPS coordinates for assets",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },

    // ============================================================================
    // TAGS & REQUESTS
    // ============================================================================
    {
        id: "request-unclaimed-tags",
        category: "Tags & Requests",
        name: "Request Unclaimed Tags",
        description:
            "Allow team members to request unclaimed QR tags for new assets",
        availability: {
            free: "not-included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "priority-feature-request",
        category: "Tags & Requests",
        name: "Priority Feature Request",
        description:
            "Submit feature requests with priority visibility to the Shelf team",
        availability: {
            free: "not-included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },

    // ============================================================================
    // DATA IMPORT/EXPORT
    // ============================================================================
    {
        id: "csv-import-assets",
        category: "Data Import/Export",
        name: "Import Assets (CSV)",
        description: "Bulk import assets via CSV file",
        availability: {
            free: "not-included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "csv-export-assets",
        category: "Data Import/Export",
        name: "Export Assets (CSV)",
        description: "Bulk export assets to CSV, in a readable format or an import-ready format for moving assets between workspaces",
        availability: {
            free: "not-included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "import-external-barcodes",
        category: "Data Import/Export",
        name: "Alternative Barcodes",
        description:
            "Keep the barcode or QR labels already on your assets (from Cheqroom or any other system) and scan them directly in Shelf — no re-labeling needed. Supports Code128, Code39, EAN-13, DataMatrix and QR codes from another system, and works with 2D handheld scanners. Shelf's own QR codes are included on every plan; the add-on is only for other codes.",
        availability: {
            free: "not-included",
            plus: "not-included",
            team: "limited",
            enterprise: "limited",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "not-included",
            tier_2: "limited",
            custom: "limited",
        },
        metadata: {
            free: "Not available",
            plus: "Not available",
            team: addOnLabel("alternative-barcodes"),
            enterprise: addOnLabel("alternative-barcodes"),
        },
    },
    {
        id: "import-nrm",
        category: "Data Import/Export",
        name: "Non-Registered Team Members",
        description: "Unlimited non-registered team members across all plans",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
        metadata: {
            free: "Unlimited",
            plus: "Unlimited",
            team: "Unlimited",
            enterprise: "Unlimited",
        },
    },

    // ============================================================================
    // REPORTS & EXPORTS
    // ============================================================================
    {
        id: "reports",
        category: "Reports & Exports",
        name: "Reports",
        description:
            "Ready-to-run reports across bookings, assets, and custody (Booking Compliance, Top Booked Assets, Top Booked Kits, Monthly Booking Trends, Overdue Items, Asset Inventory, Asset Activity Summary, Asset Utilization, Idle Assets, Asset Distribution, Custody Snapshot) with timeframe and filter controls. Every report exports to CSV; Booking Compliance, Asset Inventory and Custody Snapshot also export to PDF. Included on the Plus and Team plans, and open to Administrators and Owners.",
        availability: {
            free: "not-included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "booking-pdf",
        category: "Reports & Exports",
        name: "Booking PDFs (Pull Lists)",
        description:
            "Export booking details as PDF pull lists, with saved PDF templates in every team workspace (Checklist, Check-out receipt with signature lines, or your own layouts with chosen columns and custom fields)",
        availability: {
            free: "not-included",
            plus: "not-included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "not-included",
            tier_2: "included",
            custom: "included",
        },
    },
    {
        id: "qr-export",
        category: "Reports & Exports",
        name: "Bulk Asset Label Export",
        description: "Download multiple asset labels at once",
        availability: {
            free: "included",
            plus: "included",
            team: "included",
            enterprise: "included",
        },
        internalAvailability: {
            free: "included",
            tier_1: "included",
            tier_2: "included",
            custom: "included",
        },
    },

    // ============================================================================
    // ADD-ONS
    // ============================================================================
    {
        id: "audits",
        category: "Add-ons",
        name: "Audits",
        description:
            "Physical inventory verification with structured scan workflows, found/missing/unexpected detection, PDF/CSV reports, and an Audit Completion report in the Reports area",
        availability: {
            free: "limited",
            plus: "limited",
            team: "limited",
            enterprise: "limited",
        },
        internalAvailability: {
            free: "limited",
            tier_1: "limited",
            tier_2: "limited",
            custom: "limited",
        },
        metadata: {
            free: addOnLabel("audits"),
            plus: addOnLabel("audits"),
            team: addOnLabel("audits"),
            enterprise: addOnLabel("audits"),
        },
    },

    // ============================================================================
    // INTEGRATIONS
    // ============================================================================
    {
        id: "sso-saml-scim",
        category: "Integrations",
        name: "SSO / SAML / SCIM",
        description: "Single Sign-On, SAML, and SCIM provisioning",
        availability: {
            free: "not-included",
            plus: "not-included",
            team: "limited",
            enterprise: "included",
        },
        internalAvailability: {
            free: "not-included",
            tier_1: "not-included",
            tier_2: "limited",
            custom: "included",
        },
        metadata: {
            free: "Not available",
            plus: "Not available",
            team: `Add-on — from ${formatUSD(
                getAddOn("sso")!.tiers![0].yearlyPerUser
            )}/user/mo (annual)`,
            enterprise: "Included",
        },
    },

];

/**
 * Helper to get internal tier ID from display name
 */
export function getInternalTierId(
    displayTier: "free" | "plus" | "team" | "enterprise"
): "free" | "tier_1" | "tier_2" | "custom" {
    const mapping = {
        free: "free",
        plus: "tier_1",
        team: "tier_2",
        enterprise: "custom",
    } as const;
    return mapping[displayTier];
}

/**
 * Helper to get display name from internal tier ID
 */
export function getDisplayTierName(
    tierId: "free" | "tier_1" | "tier_2" | "custom"
): "free" | "plus" | "team" | "enterprise" {
    const mapping = {
        free: "free",
        tier_1: "plus",
        tier_2: "team",
        custom: "enterprise",
    } as const;
    return mapping[tierId];
}
