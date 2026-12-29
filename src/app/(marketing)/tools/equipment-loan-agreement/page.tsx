import { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Check, PenLine } from "lucide-react";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { PagefindWrapper } from "@/components/search/pagefind-wrapper";
import { CTA } from "@/components/sections/cta";
import { LoanAgreementMaker } from "@/components/tools/loan-agreement-maker";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { buildToolPageJsonLd } from "@/lib/tool-jsonld";

const URL = "https://www.shelf.nu/tools/equipment-loan-agreement";
const TITLE = "Equipment Loan Agreement Template: Free, Word or PDF";
const DESCRIPTION =
    "Answer a few questions and get an equipment loan agreement for your room, plus a one-page rules sheet. Edit it in Word or print it. Free, no sign-up.";

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: URL },
    openGraph: { title: `${TITLE} | Shelf`, description: DESCRIPTION },
};

const link = "text-orange-600 hover:underline";

type Faq = { question: string; answer: string; content?: ReactNode };

/** One list feeds the visible questions and the structured data, so they can't drift apart. */
const FAQS: Faq[] = [
    {
        question: "Is this legal advice?",
        answer: "No. It's a starting point based on what schools and universities publish. What you may charge, and who can sign, depends on where you are. Before first use, show it to whoever handles contracts or risk at your organization.",
    },
    {
        question: "What if the borrower is under 18?",
        answer: "Choose \"Students under 18\". The agreement then also asks a parent or guardian to sign, because a signature from a minor may not bind them. Check your school's rules on charging families before you ask anyone to pay.",
    },
    {
        question: "Do borrowers sign every time, or once a term?",
        answer: "Both are common. One signature per term saves time at the counter, but you still need a record of each loan: what left, when it's due and its condition. Sign at every loan when the items are expensive or the borrowers change often.",
    },
    {
        question: "How is this different from a sign-out sheet?",
        answer: "The agreement says what the borrower promises. A sign-out sheet records who has what right now. Most rooms need both. We have a free sign-out sheet for Excel and print.",
        content: (
            <>
                The agreement says what the borrower promises. A sign-out sheet records who has what right now. Most rooms need both. We have a{" "}
                <Link href="/blog/equipment-sign-out-sheet" className={link}>free sign-out sheet</Link> for Excel and print.
            </>
        ),
    },
    {
        question: "Can I use it for renting equipment out for money?",
        answer: "No. It's written for lending at no charge, inside a school, a university, a club or a workplace. Renting to customers needs other terms, such as payment, deposit and insurance.",
    },
    {
        question: "Does Shelf see what I type?",
        answer: "No. The agreement is made in your browser, and what you type isn't sent to us. We count how often the buttons are used and which borrower and late-return options were picked, without any names.",
    },
];

/** Read at the source on 29 December 2026. Rules change, so each row links to the page. */
const ROOMS = [
    { name: "Barnard College", unit: "Media Center", href: "https://mediacenter.barnard.edu/equipment-room", length: "3 business days", late: "No fines. No borrowing for a week for every day late." },
    { name: "University of Kansas", unit: "Journalism", href: "https://journalism.ku.edu/resource-center-equipment-checkout-policy", length: "Up to 2 days", late: "First a written warning, then a week, a month, and the rest of the semester without borrowing." },
    { name: "Tufts University", unit: "Film and Media Studies", href: "https://as.tufts.edu/fms/resources/equipment-checkout", length: "5 days", late: "15 USD late fee. Three late returns in a semester: no borrowing for a month." },
    { name: "University of Vermont", unit: "Libraries", href: "https://libraries.uvm.edu/about/library-policy/media-equipment-loans", length: "Typically 3 days", late: "5 USD per day for each item. Campus police hear about it three days after the due date." },
    { name: "Rhode Island School of Design", unit: "Media Resources", href: "https://policies.risd.edu/policiesv2/student-equipment-loan-policy/", length: "5 business days", late: "10 USD per day. Treated as lost after 30 days. Borrowers can appeal." },
    { name: "Hampshire College", unit: "Media Services", href: "https://www.hampshire.edu/library/media-services/media-services-loan-policy", length: "Up to 7 days for most items", late: "Billed the full price after two weeks." },
];

const IN_SHELF: ReactNode[] = [
    <>Holds a request until you approve it. See <Link href="/knowledge-base/booking-approval" className={link}>booking approval</Link>.</>,
    <>Limits how long a booking may be, how far ahead it must be made, and <Link href="/knowledge-base/working-hours-set-operating-schedules-for-your-workspace" className={link}>the hours you&apos;re open</Link>.</>,
    <>Emails borrowers who have a Shelf login before the return time, when it passes, and every day after that until it&apos;s back.</>,
    <>Keeps the history of every loan, so you can see who had it last.</>,
];

const ON_PAPER: ReactNode[] = [
    <>The signature. Shelf has no electronic signatures. It can print a <Link href="/knowledge-base/how-to-generate-a-pdf-overview-of-your-reserved-assets-bookings" className={link}>check-out receipt</Link> with lines to sign.</>,
    <>Late fees and repair charges. Shelf doesn&apos;t calculate or collect them.</>,
    <>A pause for someone who is often late. Shelf shows who is late, but doesn&apos;t block them by itself.</>,
    <>Who is enrolled in which course. Rights in Shelf follow a person&apos;s role, not their timetable.</>,
];

export default function EquipmentLoanAgreementPage() {
    const jsonLd = buildToolPageJsonLd({
        name: "Shelf Equipment Loan Agreement Maker",
        url: URL,
        description:
            "Free maker for equipment loan agreements. Answers about borrowers, loan length, late returns and damage become an agreement to sign and a one-page rules sheet, as a Word file or in print.",
        faqs: FAQS.map(({ question, answer }) => ({ question, answer })),
    });

    return (
        <PagefindWrapper
            type="Page"
            title="Equipment Loan Agreement Template"
            keywords="equipment loan agreement, equipment loan agreement template, equipment loan policy, equipment lending agreement, equipment checkout agreement, equipment borrowing agreement, camera loan agreement, loan agreement"
        >
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

            <div className="min-h-screen font-sans">
                <section className="relative overflow-hidden pb-10 pt-32 md:pb-12 md:pt-40">
                    <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[600px] bg-grid-pattern bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
                    <Container>
                        <div className="mx-auto max-w-3xl text-center">
                            <Link href="/tools" className="mb-6 inline-flex items-center rounded-full border border-orange-200 bg-orange-50/50 px-3 py-1 text-sm font-medium text-orange-800 backdrop-blur-sm transition-colors hover:bg-orange-100">
                                <ArrowRight className="mr-1 h-3 w-3 rotate-180" /> Back to Tools
                            </Link>
                            <h1 className="mb-5 text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl">
                                An equipment loan agreement <span className="whitespace-nowrap text-orange-600">for your room</span>
                            </h1>
                            <p className="mx-auto max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
                                Pick your rules and watch the agreement change. Then edit it in Word or print it, with a one-page rules sheet for the wall. Free, no sign-up.
                            </p>
                            <a href="#agreement" className={`mt-4 inline-block text-sm font-medium lg:hidden ${link}`}>Skip to the agreement</a>
                        </div>
                    </Container>
                </section>

                <section className="pb-20 md:pb-28">
                    <Container>
                        <LoanAgreementMaker />
                    </Container>
                </section>

                <section className="border-t border-border/50 bg-muted/20 py-16 md:py-24">
                    <Container className="max-w-4xl space-y-20">
                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold tracking-tight">How six equipment rooms handle late returns</h2>
                            <p className="max-w-2xl text-muted-foreground">
                                Not sure what&apos;s fair? These are published rules, read on 29 December 2026. Some charge money. Others only pause borrowing, which needs no invoices.
                            </p>
                            <div className="divide-y divide-border rounded-xl border border-border bg-card">
                                {ROOMS.map((room) => (
                                    <div key={room.name} className="grid gap-1 p-5 text-sm md:grid-cols-[1.3fr_1fr_2fr] md:gap-6">
                                        <div>
                                            <a href={room.href} target="_blank" rel="noopener" className="font-semibold text-foreground underline decoration-orange-300 underline-offset-4 hover:text-orange-600">{room.name}</a>
                                            <div className="text-muted-foreground">{room.unit}</div>
                                        </div>
                                        <div><span className="text-muted-foreground md:hidden">Loan: </span>{room.length}</div>
                                        <div><span className="text-muted-foreground md:hidden">Late: </span>{room.late}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold tracking-tight">Settle these before you print</h2>
                            <div className="grid gap-6 md:grid-cols-3">
                                <div className="rounded-xl border border-border bg-card p-6">
                                    <h3 className="mb-2 font-semibold">Will you really do it?</h3>
                                    <p className="text-sm text-muted-foreground">A fee nobody collects teaches people that the rules are optional. If you can&apos;t send invoices, choose a pause.</p>
                                </div>
                                <div className="rounded-xl border border-border bg-card p-6">
                                    <h3 className="mb-2 font-semibold">Who can make an exception?</h3>
                                    <p className="text-sm text-muted-foreground">Someone will be ill or stuck in traffic. Name one person who may say yes, so the answer doesn&apos;t depend on who is at the counter.</p>
                                </div>
                                <div className="rounded-xl border border-border bg-card p-6">
                                    <h3 className="mb-2 font-semibold">What was it like before?</h3>
                                    <p className="text-sm text-muted-foreground">You can&apos;t discuss damage without knowing the condition when it left. Fill in that column at the counter, together with the borrower.</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold tracking-tight">Which rules can Shelf keep for you?</h2>
                            <p className="max-w-2xl text-muted-foreground">
                                The agreement works without Shelf. If you&apos;d rather not chase returns by hand, this is what our Team plan takes over, and what it doesn&apos;t.
                            </p>
                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-6 dark:border-orange-900/40 dark:bg-orange-950/10">
                                    <h3 className="mb-4 font-semibold">Shelf does this</h3>
                                    <ul className="space-y-3 text-sm">
                                        {IN_SHELF.map((item, i) => (
                                            <li key={i} className="flex gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" aria-hidden="true" /><span>{item}</span></li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="rounded-xl border border-border bg-card p-6">
                                    <h3 className="mb-4 font-semibold">This stays with you</h3>
                                    <ul className="space-y-3 text-sm">
                                        {ON_PAPER.map((item, i) => (
                                            <li key={i} className="flex gap-3"><PenLine className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" /><span>{item}</span></li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                                <Button asChild>
                                    <TrackedLink href="/demo?utm_source=shelf_website&utm_medium=cta&utm_content=tool_loan_agreement" eventName="demo_cta" eventProps={{ location: "tool_loan_agreement" }}>
                                        Book a demo <ArrowRight className="ml-2 h-4 w-4" />
                                    </TrackedLink>
                                </Button>
                                <Link href="/solutions/camera-equipment-check-out" className={`text-sm font-medium ${link}`}>
                                    See how a camera room runs on Shelf
                                </Link>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold tracking-tight">Questions</h2>
                            <dl className="grid gap-x-10 gap-y-8 md:grid-cols-2">
                                {FAQS.map(({ question, answer, content }) => (
                                    <div key={question}>
                                        <dt className="mb-2 font-semibold text-foreground">{question}</dt>
                                        <dd className="text-sm leading-relaxed text-muted-foreground">{content ?? answer}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </Container>
                </section>

                <CTA />
            </div>
        </PagefindWrapper>
    );
}
