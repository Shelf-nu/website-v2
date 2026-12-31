import type { ReactNode } from "react";
import type { Frontmatter } from "@/lib/content/schema";
import { ApprovalQueue } from "@/components/mdx/approval-queue";
import { ReminderTrail } from "@/components/mdx/late-returns";
import { SignedHandover } from "@/components/mdx/checkout-receipts";
import { PartialReturn } from "@/components/mdx/partial-returns";
import { SchoolLoans } from "@/components/mdx/school-loans";

/** Drawn app moments a page can show beside its headline, by `heroScene` name. */
export const heroScenes: Record<NonNullable<Frontmatter["heroScene"]>, ReactNode> = {
    "approval-queue": <ApprovalQueue />,
    "reminder-trail": <ReminderTrail />,
    "partial-return": <PartialReturn />,
    "signed-handover": <SignedHandover />,
    "school-loans": <SchoolLoans />,
};
