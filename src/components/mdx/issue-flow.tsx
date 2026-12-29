import { ArrowRight, Camera, CheckCircle2, Mail, Wrench } from "lucide-react";

/**
 * Three app moments in a row: a fault is reported, the people in charge get the
 * email, the item is out of service. Drawn from the app's own cards and wording
 * (shelf.nu: report dialog, emails/problem-report.tsx, out-of-service-card.tsx),
 * so it stays sharp on a phone where a screenshot would not. The people and the
 * item are examples.
 */

const panel = "flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm";
const FAULT = "Battery won't charge. The red light blinks twice, then it switches off.";

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
    return (
        <li className="relative flex flex-col">
            <p className="mb-3 flex items-center gap-2.5 text-sm font-semibold text-foreground">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-600 text-xs text-white">{n}</span>
                {title}
            </p>
            {children}
            {n < 3 && (
                <ArrowRight className="absolute -right-[1.35rem] top-1/2 hidden h-5 w-5 text-orange-600 lg:block" aria-hidden="true" />
            )}
        </li>
    );
}

function Item() {
    return (
        <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground/70">
                <Camera className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">Camera 4</p>
                <p className="text-xs text-muted-foreground">Equipment room, shelf B</p>
            </div>
        </div>
    );
}

export function IssueFlow() {
    return (
        <figure className="not-prose my-12 lg:-mx-32">
            <ol className="grid gap-8 lg:grid-cols-3">
                <Step n={1} title="A student reports it">
                    <div className={panel}>
                        <Item />
                        <p className="mt-5 text-xs font-medium text-foreground">What is wrong?</p>
                        <p className="mt-1.5 flex-1 rounded-lg border border-border bg-background px-3 py-2.5 text-sm leading-relaxed text-foreground">{FAULT}</p>
                        <span className="mt-4 self-end rounded-md bg-orange-600 px-4 py-1.5 text-sm font-semibold text-white">Send</span>
                    </div>
                </Step>
                <Step n={2} title="The equipment room hears about it">
                    <div className={panel}>
                        <div className="flex items-center gap-3 border-b border-border pb-4">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground/70">
                                <Mail className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <p className="text-sm font-semibold text-foreground">Issue reported: Camera 4</p>
                        </div>
                        <p className="mt-4 text-xs text-muted-foreground">Reported by Maya</p>
                        <p className="mt-2 flex-1 border-l-2 border-orange-300 pl-3 text-sm leading-relaxed text-foreground">{FAULT}</p>
                        <p className="mt-4 text-xs text-muted-foreground">Reply, and Maya gets the answer.</p>
                    </div>
                </Step>
                <Step n={3} title="It stays put until it's fixed">
                    <div className={panel}>
                        <div className="flex items-start justify-between gap-2">
                            <Item />
                            <span className="shrink-0 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">Out of service</span>
                        </div>
                        <div className="mt-5 flex flex-1 gap-3 rounded-lg border border-border p-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-300">
                                <Wrench className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div>
                                <p className="text-sm text-foreground">Battery fault, sent for repair</p>
                                <p className="mt-1 text-xs text-muted-foreground">Expected back 14 March</p>
                            </div>
                        </div>
                        <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
                            <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0 text-orange-600" aria-hidden="true" />
                            Can&apos;t be booked, checked out or handed over.
                        </p>
                    </div>
                </Step>
            </ol>
            <figcaption className="mt-4 text-center text-xs text-muted-foreground">An example, drawn from the screens in Shelf.</figcaption>
        </figure>
    );
}
