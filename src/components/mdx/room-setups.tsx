import { CalendarPlus, CircleCheck, PackageOpen } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The four ways a workspace can combine role and booking approval, for the
 * roles and approvals feature page. Two roles that borrow (Base, Self-service)
 * times approval off or on gives exactly these four; there is no fifth.
 *
 * Behaviour checked in shelf.nu: `packages/permissions/src/matrix.ts` and
 * /knowledge-base/booking-approval.
 */
const setups = [
    {
        name: "Book, then collect",
        fit: "A staffed counter with everyday gear",
        books: "The borrower",
        approves: "Not needed",
        handsOut: "Your staff",
        role: "Base",
        approval: "off",
    },
    {
        name: "Ask, then collect",
        fit: "Expensive gear, new borrowers",
        books: "The borrower asks",
        approves: "Your staff",
        handsOut: "Your staff",
        role: "Base",
        approval: "on",
    },
    {
        name: "Ask, then help yourself",
        fit: "A room nobody staffs all day",
        books: "The borrower asks",
        approves: "Your staff",
        handsOut: "The borrower",
        role: "Self-service",
        approval: "on",
    },
    {
        name: "Help yourself",
        fit: "Colleagues and crews you trust",
        books: "The borrower",
        approves: "Not needed",
        handsOut: "The borrower",
        role: "Self-service",
        approval: "off",
    },
];

export function RoomSetups() {
    return (
        <ul className="not-prose my-8 grid list-none gap-5 p-0 md:grid-cols-2 lg:-mx-28">
            {setups.map((setup) => (
                <li key={setup.name} className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
                    <p className="text-lg font-semibold text-foreground">{setup.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{setup.fit}</p>
                    <dl className="my-5 divide-y divide-border border-y border-border">
                        {[
                            { icon: CalendarPlus, label: "Books", who: setup.books },
                            { icon: CircleCheck, label: "Says yes", who: setup.approves },
                            { icon: PackageOpen, label: "Hands it out", who: setup.handsOut },
                        ].map(({ icon: Icon, label, who }) => (
                            <div key={label} className="flex items-center gap-3 py-3 text-sm">
                                <Icon className="h-5 w-5 shrink-0 text-orange-600" aria-hidden="true" />
                                <dt className="w-24 shrink-0 text-muted-foreground">{label}</dt>
                                <dd
                                    className={cn(
                                        "rounded-full px-3 py-1 font-medium",
                                        who === "Your staff"
                                            ? "bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200"
                                            : who === "Not needed"
                                              ? "px-0 text-muted-foreground"
                                              : "bg-muted text-foreground"
                                    )}
                                >
                                    {who}
                                </dd>
                            </div>
                        ))}
                    </dl>
                    <p className="mt-auto text-sm text-foreground">
                        In Shelf: <strong className="font-semibold">{setup.role}</strong> role, approval{" "}
                        <strong className="font-semibold">{setup.approval}</strong>
                    </p>
                </li>
            ))}
        </ul>
    );
}
