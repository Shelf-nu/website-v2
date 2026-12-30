import { Check, ScanLine, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Pictures for /features/partial-returns. Labels follow the app (shelf.nu:
 * booking-lifecycle-progress.tsx, partial-checkout-drawer.tsx,
 * checkin-receipt.server.ts, explicit-checkin-settings.tsx). People, items
 * and bookings are examples.
 */

const items = [
    { name: "Camera 3", back: "Friday 10:05, Tom Okafor" },
    { name: "Tripod 5", back: "Friday 10:05, Tom Okafor" },
    { name: "Wireless mic 2", back: "Friday 10:06, Tom Okafor" },
    { name: "Lens 24-70 mm", back: null },
    { name: "Light panel 1", back: null },
];

const segments = [
    { label: "Booked", count: 0, color: "bg-gray-300" },
    { label: "Partial", count: 0, color: "bg-amber-500" },
    { label: "Fully out", count: 2, color: "bg-violet-600" },
    { label: "Returned", count: 3, color: "bg-green-500" },
];

/** First screen: one booking, three items back and two still out. */
export function PartialReturn() {
    return (
        <figure data-pagefind-ignore className="mx-auto w-full max-w-xl text-left">
            <div
                role="img"
                aria-label="The booking Short film, day 1, held by Maya Chen. Check-in progress is 3 of 5. The camera, tripod and wireless mic came back on Friday morning. The lens and the light panel are still checked out."
                className="rounded-2xl border border-border bg-orange-50 p-4 dark:bg-orange-950/30 sm:p-6"
            >
                <div aria-hidden="true" className="rounded-xl border border-border bg-card shadow-sm">
                    <div className="border-b border-border p-4">
                        <p className="text-sm font-semibold text-foreground">Short film, day 1</p>
                        <p className="text-xs text-muted-foreground">Maya Chen</p>
                        <div className="mt-4 flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Check-in progress</span>
                            <span className="font-medium text-foreground">3 / 5</span>
                        </div>
                        <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-muted">
                            {segments.map(({ label, count, color }) => (
                                <span key={label} className={color} style={{ width: `${count * 20}%` }} />
                            ))}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            {segments.map(({ label, count, color }) => (
                                <span key={label} className="flex items-center gap-1.5">
                                    <span className={cn("h-2 w-2 rounded-full", color)} />
                                    {label} {count}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div className="px-4 py-1">
                        {items.map(({ name, back }) => (
                            <div key={name} className="flex items-center justify-between gap-3 border-b border-border py-2.5 last:border-b-0">
                                <span className="min-w-0">
                                    <span className="block text-sm font-semibold text-foreground">{name}</span>
                                    {back && <span className="block text-xs text-muted-foreground">{back}</span>}
                                </span>
                                <span
                                    className={cn(
                                        "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium",
                                        back
                                            ? "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300"
                                            : "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
                                    )}
                                >
                                    {back ? "Already checked in" : "Checked out"}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <figcaption className="mt-3 text-center text-xs text-muted-foreground">An example of one booking, three items back and two still out</figcaption>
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

/** The scan list while gear goes out: two scanned, one still to come. */
export function ScanOutScene() {
    return (
        <Frame>
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <ScanLine className="h-4 w-4" /> Scan to check out
            </p>
            <p className="mt-2 text-xs text-muted-foreground">Scanned this session</p>
            {["Camera 3", "Tripod 5"].map((name) => (
                <p key={name} className="mt-2 flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground">
                    {name}
                    <Check className="h-4 w-4 text-green-700 dark:text-green-300" />
                </p>
            ))}
            <p className="mt-2 flex justify-between text-xs text-muted-foreground"><span>Pending</span><span>3</span></p>
            <p className="mt-2 rounded-lg border border-dashed border-border px-3 py-2 text-sm text-muted-foreground">Wireless mic 2, Lens 24-70 mm, Light panel 1</p>
            <span className="mt-2 block rounded-md bg-orange-700 px-3 py-2 text-center text-sm font-semibold text-white">Check out assets</span>
        </Frame>
    );
}

/** A scan that doesn't belong on the booking. */
export function WrongItemScene() {
    return (
        <Frame>
            <p className="text-sm font-semibold text-foreground">Camera 4</p>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
                <X className="h-3 w-3" /> Not in this booking
            </span>
            <p className="mt-4 rounded-md border border-border bg-muted px-3 py-2 text-sm text-foreground">
                This asset is not part of the current booking and cannot be checked out.
            </p>
        </Frame>
    );
}

/** The check-in receipt, cut down to its stamp and a few rows. */
export function ReceiptScene() {
    return (
        <Frame>
            <p className="text-sm font-semibold text-foreground">Check-in receipt</p>
            <p className="mt-3 rounded border-2 border-foreground/70 px-3 py-1.5 text-center text-sm font-semibold text-foreground">Partial return · 2 still out</p>
            {[["Camera 3", "Returned"], ["Tripod 5", "Returned"], ["Wireless mic 2", "Returned"], ["Lens 24-70 mm", "Still out"], ["Light panel 1", "Still out"]].map(([name, state]) => (
                <p key={name} className="flex justify-between gap-3 border-b border-border py-2 text-sm text-foreground last:border-b-0 last:pb-0">
                    <span className="font-semibold">{name}</span>
                    <span className={state === "Still out" ? "font-medium" : "text-muted-foreground"}>{state}</span>
                </p>
            ))}
        </Frame>
    );
}

/** The two booking settings that take the one-click buttons away. */
export function ScanRuleScene() {
    return (
        <div className="not-prose my-8 rounded-2xl border border-border bg-orange-50 p-4 dark:bg-orange-950/30 sm:p-6">
            <div className="rounded-xl border border-border bg-card p-4 text-left shadow-md sm:p-5">
                <p className="text-sm font-semibold text-foreground">Check-in needs each item scanned or selected</p>
                <p className="mt-1 text-xs text-muted-foreground">The workspace owner is never restricted. Base users cannot check in.</p>
                {[["Admins and Managers", true], ["Self Service users", true]].map(([role, on]) => (
                    <div key={String(role)} className="mt-4 flex items-center justify-between border-t border-border pt-4 text-sm font-medium text-foreground">
                        {role}
                        <span className={cn("flex h-5 w-9 items-center rounded-full p-0.5", on ? "justify-end bg-orange-700" : "bg-muted")}>
                            <span className="h-4 w-4 rounded-full bg-white" />
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
