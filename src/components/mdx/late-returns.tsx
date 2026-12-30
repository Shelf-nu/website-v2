import { Bell, Check, Laptop, Mail, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Pictures for /features/late-returns. Subjects, timing and labels follow the
 * app (shelf.nu: push/messages.ts, booking/worker.server.ts,
 * overdue-items-content.tsx, next-reservation-badge.tsx,
 * extend-booking-dialog.tsx). People and bookings are examples.
 */

const mails = [
    { when: "Tuesday 16:00", subject: "Checkin reminder", note: "Due back in 1 hour", icon: Bell, tone: "quiet" },
    { when: "Tuesday 17:00", subject: "Overdue booking", note: "The deadline has passed", icon: TriangleAlert, tone: "late" },
    { when: "Wednesday 17:00", subject: "Still overdue", note: "Due back 1 day ago", icon: TriangleAlert, tone: "late" },
    { when: "Thursday 17:00", subject: "Still overdue", note: "Due back 2 days ago", icon: TriangleAlert, tone: "late" },
    { when: "Friday 09:10", subject: "Booking complete", note: "Checked in, so the reminders stop", icon: Check, tone: "done" },
] as const;

const tones = {
    quiet: "bg-muted text-foreground/70",
    late: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    done: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
};

/** First screen: the emails one late booking sends, until it comes back. */
export function ReminderTrail() {
    return (
        <figure data-pagefind-ignore className="mx-auto w-full max-w-xl text-left">
            <div
                role="img"
                aria-label="The emails Shelf sends Maya Chen for one late booking: a reminder an hour before it is due on Tuesday, an overdue email at the deadline, a still overdue email on Wednesday and on Thursday, and booking complete once it is checked in on Friday."
                className="rounded-2xl border border-border bg-orange-50 p-4 dark:bg-orange-950/30 sm:p-6"
            >
                <div aria-hidden="true" className="rounded-xl border border-border bg-card shadow-sm">
                    <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground/70">
                            <Laptop className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-sm font-semibold text-foreground">Field trip</span>
                            <span className="block text-xs text-muted-foreground">Maya Chen has Laptop 12, due Tuesday 17:00</span>
                        </span>
                        <Mail className="ml-auto h-4 w-4 shrink-0 text-muted-foreground" />
                    </div>
                    <div className="relative px-4 py-4">
                        <span className="absolute bottom-10 left-[31px] top-10 w-px bg-border" />
                        {mails.map(({ when, subject, note, icon: Icon, tone }) => (
                            <div key={when} className="relative flex gap-3 py-2">
                                <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-4 ring-card", tones[tone])}>
                                    <Icon className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1 sm:flex sm:items-start sm:justify-between sm:gap-3">
                                    <span className="block">
                                        <span className="block text-sm font-semibold text-foreground">{subject}</span>
                                        <span className="block text-xs text-muted-foreground">{note}</span>
                                    </span>
                                    <span className="block text-xs text-muted-foreground sm:pt-0.5">{when}</span>
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <figcaption className="mt-3 text-center text-xs text-muted-foreground">An example of the emails for one late booking</figcaption>
        </figure>
    );
}

function Frame({ children }: { children: React.ReactNode }) {
    return (
        <div className="not-prose flex min-h-[22rem] items-center rounded-2xl border border-border bg-orange-50 p-4 dark:bg-orange-950/30 lg:p-5">
            <div className="w-full rounded-xl border border-border bg-card p-4 text-left shadow-md">{children}</div>
        </div>
    );
}

const late = [
    { booking: "Short film, day 1", who: "Tom Okafor", days: "4 days" },
    { booking: "Site survey", who: "Lena Fischer", days: "2 days" },
    { booking: "Podcast interview", who: "Sam Ortiz", days: "1 day" },
];

/** The Overdue Items report, cut down to what fits a phone. */
export function OverdueListScene() {
    return (
        <Frame>
            <p className="text-sm font-semibold text-foreground">Overdue Items</p>
            <div className="mt-3 flex justify-between border-b border-border pb-2 text-xs text-muted-foreground">
                <span>Booking</span>
                <span>Days Overdue</span>
            </div>
            {late.map(({ booking, who, days }) => (
                <div key={booking} className="flex items-center justify-between gap-3 border-b border-border py-3 last:border-b-0 last:pb-0">
                    <span className="min-w-0">
                        <span className="block text-sm font-semibold text-foreground">{booking}</span>
                        <span className="block text-xs text-muted-foreground">{who}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">{days}</span>
                </div>
            ))}
        </Frame>
    );
}

/** A late booking's items, one of them reserved next by somebody else. */
export function NeededNextScene() {
    return (
        <Frame>
            <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-foreground">Short film, day 1</p>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">Overdue</span>
            </div>
            {[["Camera 3", true], ["Tripod 5", false]].map(([item, needed]) => (
                <div key={String(item)} className="mt-3 rounded-lg border border-border p-3">
                    <p className="text-sm font-semibold text-foreground">{item}</p>
                    {needed ? (
                        <>
                            <span className="mt-2 inline-block rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-foreground">Needed 12 March, 09:00</span>
                            <p className="mt-2 text-xs text-muted-foreground">Reserved next by another booking</p>
                        </>
                    ) : (
                        <p className="mt-1 text-xs text-muted-foreground">Checked out</p>
                    )}
                </div>
            ))}
        </Frame>
    );
}

/** Moving the end date, with the next reservation in view. */
export function MoreTimeScene() {
    return (
        <Frame>
            <p className="text-sm font-semibold text-foreground">Change end date</p>
            <p className="mb-1 mt-4 text-xs text-muted-foreground">End Date</p>
            <p className="rounded-md border border-border px-2 py-1.5 text-sm text-foreground">11 March, 17:00</p>
            <p className="mt-4 rounded-md border border-border bg-muted px-3 py-2 text-sm text-foreground">No other booking has these items reserved until 12 March, 09:00.</p>
            <span className="mt-4 block rounded-md bg-orange-700 px-3 py-2 text-center text-sm font-semibold text-white">Submit</span>
        </Frame>
    );
}
