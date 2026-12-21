import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { TrackedLink } from "@/components/analytics/tracked-link";

const PLANS = {
    team: {
        query: "plan=team&trial=true&",
        label: "Start a free 7-day Team trial",
    },
    free: {
        query: "",
        label: "Start free",
    },
} as const;

type TryShelfProps = {
    /**
     * Where the box sits, e.g. "blog_qr_tags". Sent as the `location` of the
     * `signup_click` event and as the link's `utm_content`, so each article's
     * clicks can be counted on their own.
     */
    location: string;
    /** Team trial (default) for readers who share equipment, or the free plan. */
    plan?: keyof typeof PLANS;
    /** One or two sentences tying the article's job to Shelf. */
    children: ReactNode;
};

/**
 * Inline sign-up box for guide articles. The copy is the article's own, so it
 * is not site-wide boilerplate, but the box is still kept out of the search
 * index: a button label on many pages would dilute those words for ranking.
 */
export function TryShelf({ location, plan = "team", children }: TryShelfProps) {
    const { query, label } = PLANS[plan];
    const href = `https://app.shelf.nu/join?${query}utm_source=shelf_website&utm_medium=cta&utm_content=${location}`;

    return (
        <aside
            data-pagefind-ignore
            className="not-prose my-8 rounded-xl border border-orange-200/60 bg-orange-50/40 p-5 dark:border-orange-900/30 dark:bg-orange-950/20"
        >
            <div className="text-[15px] leading-relaxed text-foreground [&_p]:m-0">{children}</div>
            <TrackedLink
                href={href}
                eventName="signup_click"
                eventProps={{ location, plan }}
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 transition-colors hover:text-orange-700"
            >
                {label}
                <ArrowRight className="h-4 w-4" />
            </TrackedLink>
        </aside>
    );
}
