import { Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shared sections for solution pages, so the pages look like one family.
 * Each page brings its own pictures and words.
 *
 * On wide screens the grids reach past the text column. The headings inside
 * stay ordinary MDX headings, so they keep their ids and search value.
 */

/** Three steps side by side, each a `<Step>`. */
export function StepRow({ children }: { children: React.ReactNode }) {
    return <div className="my-8 grid gap-10 lg:-mx-28 lg:grid-cols-3 lg:gap-8">{children}</div>;
}

/** One step: a picture (a scene from `step-scenes.tsx`), then its text. */
export function Step({ children }: { children: React.ReactNode }) {
    return <div className="[&_h3]:mt-6">{children}</div>;
}

/** A grid of `<StoryCard>` or `<RuleCard>`, two or three across. */
export function CardGrid({ columns = 3, children }: { columns?: 2 | 3; children: React.ReactNode }) {
    return (
        <div className={cn("my-8 grid gap-5 lg:-mx-28", columns === 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
            {children}
        </div>
    );
}

interface StoryCardProps {
    /** File name in /logos without the extension. Without a logo the name is the headline. */
    logo?: string;
    /** Leave out for a use case without a customer: the card shows a tool icon. */
    name?: string;
    children: React.ReactNode;
}

export function StoryCard({ logo, name, children }: StoryCardProps) {
    return (
        <div className="flex flex-col rounded-2xl border border-border bg-card p-6 text-base shadow-sm [&_p]:mb-3 [&_p]:mt-0">
            <div className="mb-4 flex h-14 items-center">
                {logo ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                        src={`/logos/${logo}.webp`}
                        alt={name ?? ""}
                        loading="lazy"
                        className="m-0 max-h-14 w-auto max-w-[160px] object-contain dark:rounded dark:bg-white dark:p-1"
                    />
                ) : name ? (
                    <span className="text-2xl font-semibold tracking-tight text-foreground">{name}</span>
                ) : (
                    <Wrench className="h-8 w-8 text-orange-600" aria-hidden="true" />
                )}
            </div>
            {children}
        </div>
    );
}

/** A plain tinted card for a rule or a feature. */
export function RuleCard({ children }: { children: React.ReactNode }) {
    return (
        <div className="rounded-2xl bg-muted/50 p-6 text-base [&_h3]:mt-0 [&_h3]:text-xl [&_p]:mb-0">{children}</div>
    );
}

interface PickShelfProps {
    /** A real screen from Shelf, stored in /public. */
    src: string;
    alt: string;
    width: number;
    height: number;
    /** What the screen shows, in one line. */
    caption: string;
    /** A phone screenshot: shown narrow, cut off below the first items. */
    phone?: boolean;
    children: React.ReactNode;
}

/**
 * The reasons to pick Shelf beside one real screen, for the top of a
 * comparison page. The children are ordinary MDX headings with one or two lines each.
 */
export function PickShelf({ src, alt, width, height, caption, phone = false, children }: PickShelfProps) {
    return (
        <div className="my-8 grid gap-8 rounded-2xl border border-border bg-orange-50 p-6 text-base dark:bg-orange-950/30 sm:p-8 md:grid-cols-2 md:items-center">
            <div className="[&_h3]:!mb-1 [&_h3]:mt-6 [&_h3]:text-xl [&_h3:first-child]:mt-0 [&_p]:!my-0">{children}</div>
            <figure className="not-prose order-first m-0 md:order-none">
                <div
                    className={cn(
                        "overflow-hidden border border-border bg-card shadow-md",
                        phone ? "mx-auto h-[25rem] w-full max-w-[17rem] rounded-t-[2rem] border-b-0" : "rounded-xl"
                    )}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={src}
                        alt={alt}
                        width={width}
                        height={height}
                        className={phone ? "h-auto w-full" : "h-72 w-full object-cover object-left-top"}
                    />
                </div>
                <figcaption className="mt-3 text-center text-sm text-muted-foreground">{caption}</figcaption>
            </figure>
        </div>
    );
}
