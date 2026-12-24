import {
    QrCode,
    ClipboardCheck,
    Users,
    CalendarCheck,
    BarChart2,
    WifiOff,
    type LucideIcon,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Feature cards                                                      */
/* ------------------------------------------------------------------ */

export interface MobileAppFeature {
    title: string;
    description: string;
    icon: LucideIcon;
}

export const mobileAppFeatures: MobileAppFeature[] = [
    {
        title: "QR & Barcode Scanning",
        description:
            "Scan Shelf QR labels to instantly pull up any asset. Standard barcodes (Code128, EAN-13, DataMatrix) scan too with the Alternative Barcodes add-on.",
        icon: QrCode,
    },
    {
        title: "Field Audits",
        description:
            "Walk an audit on-site — scan assets, watch found/expected counts update in real time, count pooled stock by units, attach a condition note or photo to any scan and read them back later, take a mis-scan back off, and complete the audit with a closing note when done. Scanned rows say where each asset lives, and anything the audit did not expect is counted separately.",
        icon: ClipboardCheck,
    },
    {
        title: "Custody Management",
        description:
            "Assign or release asset custody right from the field — hand off equipment to a teammate with a few taps.",
        icon: Users,
    },
    {
        title: "Bookings, End to End",
        description:
            "Create, edit, and reserve bookings from the phone with availability-aware asset, kit, and model pickers, book a number of units of stock, then scan gear out one item at a time or scan reserved units to assign and check out, extend a running booking, and record what comes back on return. Each asset screen lists what it is booked for. Read the month as a calendar or the week as a list.",
        icon: CalendarCheck,
    },
    {
        title: "Live Dashboard",
        description:
            "See asset counts, active bookings, overdue items, and status breakdowns at a glance.",
        icon: BarChart2,
    },
    {
        title: "Built for the Floor",
        description:
            "Tap a Shelf QR with the phone camera and jump straight to the asset. Links in descriptions, notes and custom fields open inside the app. Walk, scan, act — the app is built for moments away from the desk.",
        icon: WifiOff,
    },
];

/* ------------------------------------------------------------------ */
/*  Built-for comparison columns                                       */
/* ------------------------------------------------------------------ */

/** What the Companion app is for: the moments you are standing next to the gear. */
export const builtForApp = [
    "Scan a label with the camera and the asset opens",
    "Walk an audit: scan what is there, note what is not, add a photo",
    "Hand custody over, or take it back, on the spot",
    "Check a booking's gear out and back in where the gear is",
    "Correct a stock count on the shelf, with a reason attached",
    "Report an issue with the item in your hand (Team workspaces)",
    "Take a broken item out of service so nobody books it (owners, administrators and managers)",
    "Get a push when your booking is due, your audit is assigned, or a reminder names you (from 1.7.0, paid plans)",
    "Sign in against your organization's own Shelf server (from 1.5.0)",
];

/** The web app is the whole product; this is what you would do at a desk anyway. */
export const bestOnWeb = [
    "Everything the app does, in any browser, plus scanning with a laptop camera or a USB scanner",
    "Setting up the workspace: custom fields, locations, users and roles",
    "Creating and configuring audits, then reviewing the findings",
    "Bulk imports, exports and large edits",
    "Bookings with the availability view and PDF pull lists",
    "Reports, the dashboard and CSV or PDF exports",
];

/* ------------------------------------------------------------------ */
/*  FAQ                                                                */
/* ------------------------------------------------------------------ */

export interface MobileAppFAQ {
    question: string;
    answer: string;
    /** Optional "read more" link shown under the answer */
    href?: string;
    linkLabel?: string;
}

export const mobileAppFaqs: MobileAppFAQ[] = [
    {
        question: "Do I have to install the Shelf Companion app to use Shelf?",
        answer: "No — the app is optional, not required. You have three ways to use Shelf on your phone: (1) the Shelf web app in any modern phone browser, with full access to bookings, custody, audits, and everything else; (2) install the web app as a Progressive Web App (PWA) on your home screen for a native-feeling icon and fullscreen experience, no App Store needed; or (3) Shelf Companion — an optional native app for iPhone, iPad and Android, focused on field workflows like scanning, audits, and custody handoffs. Many teams use a mix: admins on the web, field crews on the Companion app. Same workspace, same data, same login on every path.",
    },
    {
        question: "Where can I get the app?",
        answer: "Shelf Companion is live on the App Store (iPhone and iPad) and Google Play (Android phones and tablets). Search for \"Shelf Companion\", or download directly — iOS: https://apps.apple.com/app/id6765639874 · Android: https://play.google.com/store/apps/details?id=com.shelf.companion. Sign in with your existing Shelf account.",
    },
    {
        question: "Can I use the app with a self-hosted Shelf server?",
        answer: "Yes, from version 1.5.0. Tap \"Connect to a private server\" on the sign-in screen and enter your organization's domain — the field takes your work email, your company's domain, or your Shelf server address. The app then points itself at your instance, and you sign in with your password or your company's single sign-on against your own server. Two things have to be true first: Shelf has to register your domain, and your instance has to be reachable from the phone over HTTPS. Registration comes with a private-server license from Shelf, billed as a monthly subscription, so contact sales to set it up; the change itself is on Shelf's side and needs no new app build. A domain Shelf has not registered is refused rather than quietly sent to Shelf Cloud. You can return to Shelf Cloud at any time from the sign-in screen or from Settings. See: /knowledge-base/connect-shelf-companion-to-your-own-server",
    },
    {
        question: "Can I correct a scan I did not mean to make during an audit?",
        answer: "Yes, from version 1.5.0. Tap the scanned row to open its notes and photos, then tap Remove scan at the foot of the sheet and confirm. An asset the audit expected goes back to Not scanned; an asset that was never on the list leaves the audit, because nothing but the scan put it there. The counts recount from the rows. Notes and photos you already attached stay on the audit, because evidence hangs off the audit's row for the asset rather than off the scan. A Completed or Cancelled audit refuses the change, on the phone and on the web alike.",
    },
    {
        question: "Do I need a Shelf account?",
        answer: "Yes. The app connects to your existing Shelf workspace — same login, same organizations, same data, same permissions. You don't create a separate account.",
    },
    {
        question: "Is it free?",
        answer: "Yes. The app is free with any Shelf account, including the free tier. Nothing is sold through the app. Pricing for the web platform stays exactly the same. The one part that depends on your plan is push notifications, which are included in Plus, Team and Enterprise.",
    },
    {
        question: "Is it available on Android?",
        answer: "Yes — Shelf Companion is now live on Google Play, free with any Shelf account. You can also use Shelf in any Android phone browser, or install it as a PWA on your home screen.",
    },
    {
        question: "Does it work on an iPad or a tablet?",
        answer: "Yes, from version 1.6.0. Shelf Companion runs as a real iPad app and fills an Android tablet's screen. On a larger tablet held sideways (and a 13-inch iPad either way), the tab bar becomes a sidebar on the left. Phones look the same as before.",
    },
    {
        question: "Does the app send push notifications?",
        answer: "Yes, from version 1.7.0, on the Plus, Team and Enterprise plans. You get a push when a booking you are the custodian of is reserved, changed, due to go out or come back, or overdue; when you are assigned an audit and before it is due; and when an asset reminder that includes you comes due. Tap it to open that booking, audit or asset. Turn push on in the app under Settings, Notifications, and switch off any kind there or under Account settings on the web. Emails keep arriving as before.",
        href: "/knowledge-base/push-notifications-on-shelf-companion",
        linkLabel: "Push notifications on Shelf Companion",
    },
    {
        question: "Can I capture audit evidence (photos, notes) from the app?",
        answer: "Yes. Each scanned row during an audit carries an Add photo/note action — tap it to write a condition note and attach a photo taken with the camera or picked from your photo library. Once a row holds evidence, the action becomes a count of what it carries, and rows on the audit's asset list say what they hold (\"1 note, 2 photos\") and open the full record: every note and photo, with who recorded it and when. Notes and photos are counted separately. Everything lands on the same audit record you see on the web.",
    },
    {
        question: "Does the app track my location?",
        answer: "Not continuously, and never in the background. The app can attach the phone's location to a QR scan, so an asset's record shows where it was last seen. That is the same thing the web scanner has always done with the browser's location. It asks once, the first time you open the scanner, and declining changes nothing else: scanning keeps working, the scans just carry no coordinates. Location is only read while the app is open, never in the background, and it is never used for advertising or shared with third parties. See the Mobile Application section of our privacy policy for the full disclosure.",
    },
    {
        question: "Can I manage my whole organization from the app?",
        answer: "The app is purpose-built for field operations — scanning, audits, custody, bookings. Admin tasks like user management, bulk imports, custom fields, and reporting stay on the web app. They work together.",
    },
];
