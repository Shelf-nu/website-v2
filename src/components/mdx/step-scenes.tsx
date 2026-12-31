import { Camera, Check, Laptop, Mic, QrCode, UserRound } from "lucide-react";

/**
 * Small drawn app moments for the steps on solution pages. They use the app's
 * own wording (shelf.nu: edit-booking-form.tsx, asset-custody-card.tsx) and stay
 * readable on a phone, where a screenshot would not. People and items are
 * examples; put `<SceneNote />` under the row to say so.
 */

function Frame({ children }: { children: React.ReactNode }) {
    return (
        <div className="not-prose flex min-h-[22rem] items-center rounded-2xl border border-border bg-orange-50 p-4 dark:bg-orange-950/30 lg:p-5">
            <div className="w-full rounded-xl border border-border bg-card p-4 text-left shadow-md">{children}</div>
        </div>
    );
}

function Item({ name, detail }: { name: string; detail: string }) {
    const Icon = /laptop|macbook/i.test(name) ? Laptop : /recorder|microphone/i.test(name) ? Mic : Camera;
    return (
        <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground/70">
                <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">{name}</p>
                <p className="text-xs text-muted-foreground">{detail}</p>
            </div>
        </div>
    );
}

const button = "mt-4 block rounded-md bg-orange-700 px-3 py-2 text-center text-sm font-semibold text-white";

interface SceneProps {
    item: string;
    detail: string;
}

interface BookingProps extends SceneProps {
    booking: string;
    from: string;
    to: string;
}

/** A borrower asks for an item for certain dates. */
export function RequestScene({ item, detail, booking, from, to }: BookingProps) {
    return (
        <Frame>
            <p className="text-xs text-muted-foreground">New booking</p>
            <p className="mb-4 text-sm font-semibold text-foreground">{booking}</p>
            <div className="mb-4 grid grid-cols-2 gap-2">
                {[["Start date", from], ["End date", to]].map(([label, value]) => (
                    <div key={label}>
                        <p className="mb-1 text-xs text-muted-foreground">{label}</p>
                        <p className="rounded-md border border-border px-2 py-1.5 text-sm text-foreground">{value}</p>
                    </div>
                ))}
            </div>
            <Item name={item} detail={detail} />
            <span className={button}>Request reservation</span>
        </Frame>
    );
}

/** Staff open the request and approve it. The items are held meanwhile. */
export function ApproveScene({ item, detail, booking, from, to, borrower }: BookingProps & { borrower: string }) {
    return (
        <Frame>
            <p className="text-sm font-semibold text-foreground">{booking}</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs font-medium">
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700 dark:bg-blue-950 dark:text-blue-300">Reserved</span>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-800 dark:bg-amber-950 dark:text-amber-300">Pending approval</span>
            </div>
            <dl className="my-4 grid gap-2 text-sm">
                <div>
                    <dt className="text-xs text-muted-foreground">Custodian</dt>
                    <dd className="text-foreground">{borrower}</dd>
                </div>
                <div>
                    <dt className="text-xs text-muted-foreground">Dates</dt>
                    <dd className="text-foreground">{from} to {to}</dd>
                </div>
            </dl>
            <Item name={item} detail={detail} />
            <span className={button}>Approve</span>
        </Frame>
    );
}

/** The desk scans a label and the item comes up. */
export function ScanScene({ item, detail }: SceneProps) {
    return (
        <Frame>
            <div className="-mx-4 -mt-4 mb-4 flex justify-center rounded-t-xl bg-zinc-800 py-6">
                <div className="relative p-3">
                    {["left-0 top-0 border-l-2 border-t-2", "right-0 top-0 border-r-2 border-t-2", "bottom-0 left-0 border-b-2 border-l-2", "bottom-0 right-0 border-b-2 border-r-2"].map((corner) => (
                        <span key={corner} className={`absolute h-5 w-5 border-white ${corner}`} />
                    ))}
                    <div className="rounded-md bg-white px-3 pb-1.5 pt-2 text-center text-zinc-900">
                        <QrCode className="mx-auto h-16 w-16" strokeWidth={1.75} aria-hidden="true" />
                        <p className="mt-1 text-[11px] font-semibold">{item}</p>
                    </div>
                </div>
            </div>
            <div className="flex items-center justify-between gap-2">
                <Item name={item} detail={detail} />
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300">
                    <Check className="h-4 w-4" aria-hidden="true" />
                </span>
            </div>
            <span className={button}>Check out</span>
        </Frame>
    );
}

/** A printed label, shown whole. */
export function LabelScene({ src, alt }: { src: string; alt: string }) {
    return (
        <div className="not-prose flex min-h-[22rem] items-center justify-center rounded-2xl border border-border bg-orange-50 p-8 dark:bg-orange-950/30">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} width={640} height={640} loading="lazy" className="h-60 w-60 object-contain" />
        </div>
    );
}

/** The same item after its return scan: free for the next person. */
export function ReturnScene({ item, detail, when }: SceneProps & { when: string }) {
    return (
        <Frame>
            <Item name={item} detail={detail} />
            <span className="mt-3 inline-block rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-950 dark:text-green-300">
                Available
            </span>
            <div className="mt-4 flex gap-3 rounded-lg border border-border p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300">
                    <Check className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                    <p className="text-sm font-semibold text-foreground">Checked in</p>
                    <p className="text-xs text-muted-foreground">{when}</p>
                </div>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Free to book or check out again.</p>
        </Frame>
    );
}

/** The item's page names the person who has it and when it is due. */
export function HolderScene({ item, detail, holder, booking, from, to }: BookingProps & { holder: string }) {
    return (
        <Frame>
            <Item name={item} detail={detail} />
            <span className="mt-3 inline-block rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                Checked out
            </span>
            <div className="mt-4 flex gap-3 rounded-lg border border-border p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted text-foreground/70">
                    <UserRound className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="text-sm text-foreground">
                    In custody of <strong className="font-semibold">{holder}</strong> via{" "}
                    <span className="underline">{booking}</span>
                </p>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
                <div>
                    <dt className="text-xs text-muted-foreground">Out since</dt>
                    <dd className="text-foreground">{from}</dd>
                </div>
                <div>
                    <dt className="text-xs text-muted-foreground">Due back</dt>
                    <dd className="font-semibold text-foreground">{to}</dd>
                </div>
            </dl>
        </Frame>
    );
}

export function SceneNote() {
    return <p className="not-prose mb-8 text-center text-xs text-muted-foreground">An example, drawn from the screens in Shelf.</p>;
}
