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
