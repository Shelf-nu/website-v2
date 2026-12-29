import { Camera, CalendarDays, Laptop, Mic, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * First-screen picture for /features/roles-and-approvals: the bookings list with
 * requests waiting, and one of them open with its Approve button. Statuses and
 * wording follow the app (shelf.nu: booking-status-badge.tsx, bookings._index.tsx,
 * edit-booking-form.tsx). People and bookings are examples.
 */

const bookings = [
    { name: "Field trip", who: "Maya Chen", dates: "9 to 12 March", icon: Laptop, pending: true },
    { name: "Short film, day 1", who: "Tom Okafor", dates: "10 to 11 March", icon: Camera, pending: true },
    { name: "Podcast interview", who: "Lena Fischer", dates: "13 March", icon: Mic, pending: false },
];

function Status({ pending }: { pending: boolean }) {
    return (
        <span className="flex flex-wrap gap-1.5 text-xs font-medium">
            <span className="whitespace-nowrap rounded-full bg-blue-50 px-2 py-0.5 text-blue-700 dark:bg-blue-950 dark:text-blue-300">Reserved</span>
            {pending && (
                <span className="whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-950 dark:text-amber-300">Pending approval</span>
            )}
        </span>
    );
}

export function ApprovalQueue() {
    return (
        <figure data-pagefind-ignore className="mx-auto w-full max-w-xl text-left">
            <div
                role="img"
                aria-label="Shelf's bookings list with two requests marked Pending approval. The first one, Field trip for Maya Chen, is open and shows an Approve button."
                className="rounded-2xl border border-border bg-orange-50 p-4 dark:bg-orange-950/30 sm:p-6"
            >
                <div aria-hidden="true">
                    <div className="rounded-xl border border-border bg-card pb-12 shadow-sm sm:mr-10">
                        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                            <CalendarDays className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-semibold text-foreground">Bookings</span>
                            <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-700 px-1.5 text-xs font-semibold text-white">2</span>
                        </div>
                        {bookings.map(({ name, who, dates, icon: Icon, pending }, i) => (
                            <div key={name} className={cn("flex items-center gap-3 border-b border-border px-4 py-3 last:border-b-0", i === 0 && "bg-orange-50/70 dark:bg-orange-950/40")}>
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground/70">
                                    <Icon className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-semibold text-foreground">{name}</span>
                                    <span className="mb-1.5 block text-xs text-muted-foreground">{who}, {dates}</span>
                                    <Status pending={pending} />
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="relative -mt-12 ml-6 rounded-xl border border-border bg-card p-4 shadow-xl sm:ml-auto sm:w-72">
                        <p className="text-sm font-semibold text-foreground">Field trip</p>
                        <div className="mt-2"><Status pending /></div>
                        <p className="mt-3 flex items-center gap-2 text-sm text-foreground">
                            <UserRound className="h-4 w-4 text-muted-foreground" /> Maya Chen
                        </p>
                        <p className="mt-1.5 flex items-center gap-2 text-sm text-foreground">
                            <Laptop className="h-4 w-4 text-muted-foreground" /> Laptop 12
                        </p>
                        <span className="mt-4 block rounded-md bg-orange-700 px-3 py-2 text-center text-sm font-semibold text-white">Approve</span>
                    </div>
                </div>
            </div>
            <figcaption className="mt-3 text-center text-xs text-muted-foreground">An example, drawn from the screens in Shelf</figcaption>
        </figure>
    );
}
