import { Laptop, MapPin, Mic, Microscope, UserRound, Wrench, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * First-screen picture for /industries/education: one school's gear across
 * several rooms, with who has each item, and the one loan that is late.
 * Statuses and wording follow the app (shelf.nu: assets-list.tsx,
 * asset-status-badge.tsx, bookings.ts). People and items are examples.
 */

const pill = "inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium";
const checkedOut = "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300";
const available = "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300";
const overdue = "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300";

const gear: { name: string; room: string; holder?: string; icon: LucideIcon }[] = [
    { name: "Laptop 12", room: "Library desk", holder: "Maya Chen", icon: Laptop },
    { name: "Field recorder 3", room: "Media room", holder: "Tom Okafor", icon: Mic },
    { name: "Microscope 7", room: "Biology lab", icon: Microscope },
    { name: "Cordless drill 2", room: "Theatre workshop", holder: "Lena Fischer", icon: Wrench },
];

export function SchoolLoans() {
    return (
        <figure data-pagefind-ignore className="mx-auto w-full max-w-xl text-left">
            <div
                role="img"
                aria-label="Shelf's asset list for a school: Laptop 12 is checked out to Maya Chen, Field recorder 3 to Tom Okafor and Cordless drill 2 to Lena Fischer, and Microscope 7 is available. Tom Okafor's booking, Radio project, is open and marked Overdue."
                className="rounded-2xl border border-border bg-orange-50 p-4 dark:bg-orange-950/30 sm:p-6"
            >
                <div aria-hidden="true">
                    <div className="rounded-xl border border-border bg-card pb-10 shadow-sm sm:mr-8">
                        <p className="border-b border-border px-4 py-3 text-sm font-semibold text-foreground">Assets</p>
                        {gear.map(({ name, room, holder, icon: Icon }) => (
                            <div key={name} className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-b-0">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground/70">
                                    <Icon className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-semibold text-foreground">{name}</span>
                                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                        <MapPin className="h-3 w-3 shrink-0" /> {room}
                                    </span>
                                </span>
                                <span className="shrink-0 text-right">
                                    <span className={cn(pill, holder ? checkedOut : available)}>{holder ? "Checked out" : "Available"}</span>
                                    {holder && <span className="mt-1 block text-xs font-medium text-foreground">{holder}</span>}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="relative -mt-10 ml-6 rounded-xl border border-border bg-card p-4 shadow-xl sm:ml-auto sm:w-72">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-foreground">Radio project</p>
                            <span className={cn(pill, overdue)}>Overdue</span>
                        </div>
                        <p className="mt-3 flex items-center gap-2 text-sm text-foreground">
                            <UserRound className="h-4 w-4 text-muted-foreground" /> Tom Okafor
                        </p>
                        <p className="mt-1.5 flex items-center gap-2 text-sm text-foreground">
                            <Mic className="h-4 w-4 text-muted-foreground" /> Field recorder 3
                        </p>
                        <p className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
                            Due back <span className="font-semibold text-foreground">9 March, 17:00</span>
                        </p>
                    </div>
                </div>
            </div>
            <figcaption className="mt-3 text-center text-xs text-muted-foreground">An example, drawn from the screens in Shelf</figcaption>
        </figure>
    );
}
