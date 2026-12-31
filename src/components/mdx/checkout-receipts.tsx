import { ChevronDown, Square } from "lucide-react";

/**
 * Pictures for /features/checkout-receipts. Labels follow the app (shelf.nu:
 * booking-overview-pdf.tsx, booking-checkin-receipt-pdf.tsx,
 * pdf-template/config.ts). People, items and bookings are examples.
 */

const items = [
    { name: "Camera 3", qty: 1, code: "SAM-0042" },
    { name: "Tripod 5", qty: 1, code: "SAM-0117" },
    { name: "XLR cable", qty: 10, code: "SAM-0203" },
];

/** First screen: the sheet both people sign when the gear leaves. */
export function SignedHandover() {
    return (
        <figure data-pagefind-ignore className="mx-auto w-full max-w-xl text-left">
            <div
                role="img"
                aria-label="A printed check-out receipt for the booking Short film, day 1. It names Maya Chen as custodian, lists a camera, a tripod and ten cables with their codes, and has two signed and dated lines, one for the custodian and one for the person who issued the gear."
                className="rounded-2xl border border-border bg-orange-50 p-4 dark:bg-orange-950/30 sm:p-6"
            >
                <div aria-hidden="true" className="rounded-sm border border-border bg-white p-5 text-neutral-900 shadow-md sm:p-7">
                    <p className="text-base font-semibold">Check-out receipt - Short film, day 1</p>
                    <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
                        <dt className="font-medium">Custodian</dt>
                        <dd className="text-neutral-600">Maya Chen</dd>
                        <dt className="font-medium">Booking period</dt>
                        <dd className="text-neutral-600">Tuesday 09:00 to Friday 17:00</dd>
                    </dl>
                    <div className="mt-4 grid grid-cols-[1fr_auto_auto] gap-x-5 border-b border-neutral-300 pb-1.5 text-xs font-medium text-neutral-600">
                        <span>Name</span>
                        <span>Qty</span>
                        <span className="w-24">Code</span>
                    </div>
                    {items.map(({ name, qty, code }) => (
                        <div key={name} className="grid grid-cols-[1fr_auto_auto] gap-x-5 border-b border-neutral-200 py-2 text-sm">
                            <span className="font-medium">{name}</span>
                            <span>{qty}</span>
                            <span className="flex w-24 items-center gap-1.5 whitespace-nowrap text-xs tabular-nums text-neutral-600">
                                <Square className="h-3.5 w-3.5" />
                                {code}
                            </span>
                        </div>
                    ))}
                    <div className="mt-6 grid grid-cols-2 gap-6 text-xs text-neutral-600">
                        <SignedLine name="M. Chen" date="12 Jan" label="Custodian signature · date" printed="Maya Chen" />
                        <SignedLine name="T. Okafor" date="12 Jan" label="Issued by · date" />
                    </div>
                </div>
            </div>
            <figcaption className="mt-3 text-center text-xs text-muted-foreground">An example receipt, printed and signed by hand</figcaption>
        </figure>
    );
}

function SignedLine({ name, date, label, printed }: { name: string; date: string; label: string; printed?: string }) {
    return (
        <div>
            <p className="flex items-end justify-between font-serif text-lg italic text-blue-900">
                {name}
                <span className="text-sm">{date}</span>
            </p>
            <p className="border-t border-neutral-500 pt-1">{label}</p>
            {printed && <p className="font-medium text-neutral-900">{printed}</p>}
        </div>
    );
}

function Sheet({ children }: { children: React.ReactNode }) {
    return (
        <div className="not-prose flex min-h-[22rem] items-center rounded-2xl border border-border bg-orange-50 p-4 dark:bg-orange-950/30 lg:p-5">
            <div className="w-full rounded-sm border border-border bg-white p-4 text-left text-neutral-900 shadow-md">{children}</div>
        </div>
    );
}

/** The pull list used to pack: a tick box and the code on every row. */
export function PullListScene() {
    return (
        <Sheet>
            <p className="text-sm font-semibold">Checklist - Short film, day 1</p>
            {[["Camera 3", "Shelf A2", "SAM-0042"], ["Tripod 5", "Rack 1", "SAM-0117"], ["XLR cable, 10", "Drawer 4", "SAM-0203"]].map(([name, place, code]) => (
                <div key={name} className="mt-3 flex items-center justify-between gap-3 border-b border-neutral-200 pb-3 last:border-b-0 last:pb-0">
                    <span>
                        <span className="block text-sm font-medium">{name}</span>
                        <span className="block text-xs text-neutral-600">{place}</span>
                    </span>
                    <span className="flex w-20 items-center gap-1.5 whitespace-nowrap text-xs tabular-nums text-neutral-600">
                        <Square className="h-4 w-4" />
                        {code}
                    </span>
                </div>
            ))}
        </Sheet>
    );
}

/** Picking the sheet in the print dialog. */
export function PickTemplateScene() {
    return (
        <div className="not-prose flex min-h-[22rem] items-center rounded-2xl border border-border bg-orange-50 p-4 dark:bg-orange-950/30 lg:p-5">
            <div className="w-full rounded-xl border border-border bg-card p-4 text-left shadow-md">
                <p className="text-xs text-muted-foreground">Template</p>
                <p className="mt-1 flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm font-medium text-foreground">
                    Check-out receipt <ChevronDown className="h-4 w-4" />
                </p>
                <div className="mt-1 rounded-md border border-border py-1 text-sm text-foreground shadow-sm">
                    <p className="px-3 py-1.5">Checklist</p>
                    <p className="bg-muted px-3 py-1.5 font-medium">Check-out receipt</p>
                    <p className="px-3 py-1.5">Client price list</p>
                </div>
                <span className="mt-4 block rounded-md bg-orange-700 px-3 py-2 text-center text-sm font-semibold text-white">Download PDF</span>
            </div>
        </div>
    );
}

/** The foot of the check-in receipt: what came back, in numbers. */
export function ReturnTotalsScene() {
    return (
        <Sheet>
            <p className="text-sm font-semibold">Check-in receipt</p>
            <p className="mt-3 rounded border-2 border-neutral-700 px-2 py-1.5 text-center text-sm font-semibold">All items accounted for</p>
            <div className="mt-2">
                {[["Units sent out", 12], ["Returned", 11], ["Lost", 1], ["Damaged", 0], ["Still out", 0]].map(([label, n]) => (
                    <p key={label} className="flex justify-between border-b border-neutral-200 py-1.5 text-sm last:border-b-0">
                        <span className="text-neutral-600">{label}</span>
                        <span className="font-medium">{n}</span>
                    </p>
                ))}
            </div>
        </Sheet>
    );
}
