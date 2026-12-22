import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BarcodeGenerator } from '@/components/tools/barcode-generator';
import { TryShelf } from '@/components/mdx/try-shelf';
import { Container } from '@/components/ui/container';
import { PagefindWrapper } from "@/components/search/pagefind-wrapper";
import { buildToolPageJsonLd } from "@/lib/tool-jsonld";
import { MAX_BULK } from "@/lib/barcode-generator";

const TITLE = 'Free Bulk Barcode Generator (List or CSV to ZIP & PDF)';
const MAX = MAX_BULK.toLocaleString("en-US");
const DESCRIPTION = `Make up to ${MAX} barcodes at once from a pasted list or a CSV file. Code 128, Code 39, EAN-13, UPC-A, QR and Data Matrix. Download a ZIP of PNG or SVG files, or a PDF.`;
const URL = 'https://www.shelf.nu/tools/bulk-barcode-generator';

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: {
        canonical: URL,
    },
    openGraph: {
        title: `${TITLE} | Shelf`,
        description: DESCRIPTION,
    },
};

const SAMPLE_VALUES = ["ASSET-0001", "ASSET-0002", "ASSET-0003", "ASSET-0004", "ASSET-0005", "ASSET-0006"].join("\n");

const STEPS = [
    {
        title: "1. Add your values",
        text: "Paste one value per line, upload a CSV file and pick the column that holds your codes, or let the Sequence option count for you (ASSET-0001, ASSET-0002 and so on).",
    },
    {
        title: "2. Pick the barcode type",
        text: "Every line is checked against the type you choose. A line that can't be encoded is listed with its line number and the reason, and left out. EAN and UPC check digits are calculated, or verified if you typed them.",
    },
    {
        title: "3. Download the batch",
        text: "Get a ZIP with one PNG or one SVG per barcode, numbered in the order of your list and named after the value. Or download one PDF laid out for an Avery label sheet and print it at 100% scale.",
    },
];

const FAQS = [
    {
        question: "How many barcodes can I generate at once?",
        answer: `Up to ${MAX} per batch, so your browser stays responsive. For a longer list, run it in batches. There is no limit on the number of batches, no signup and no watermark.`,
    },
    {
        question: "Which barcode types can I make in bulk?",
        answer: "Code 128, Code 39, EAN-13, UPC-A, EAN-8, ITF-14, Data Matrix and QR Code. One batch uses one type.",
    },
    {
        question: "Is my list or CSV file uploaded?",
        answer: "No. The barcodes are drawn in your browser and CSV files are read on your device. Nothing you paste or upload is sent to a server.",
    },
    {
        question: "Can I generate barcodes from Excel or Google Sheets?",
        answer: "Yes. Copy the column and paste it into the list box, one value per line. Or save the sheet as CSV, upload it and pick the column that holds your codes.",
    },
    {
        question: "What happens to values that are not valid?",
        answer: "They are skipped and listed with the line number and the reason, for example an EAN-13 with the wrong number of digits or a Code 39 value with lowercase letters. The valid values are still generated.",
    },
];

const RELATED = [
    {
        href: "/tools/code-128-barcode-generator",
        title: "Code 128 Barcode Generator",
        text: "One Code 128 barcode with size and height options, as PNG or SVG.",
    },
    {
        href: "/tools/barcode-generator",
        title: "Free Barcode Generator",
        text: "Single barcodes in every type, with PNG, SVG and PDF download.",
    },
    {
        href: "/tools/barcode-scanner",
        title: "Free Barcode Scanner",
        text: "Decode a barcode from a photo to check your labels.",
    },
];

export default function BulkBarcodeGeneratorPage() {
    const jsonLd = buildToolPageJsonLd({
        name: "Shelf Bulk Barcode Generator",
        url: URL,
        description:
            `Free in-browser bulk barcode generator: up to ${MAX} Code 128, Code 39, EAN-13, UPC-A, EAN-8, ITF-14, Data Matrix or QR codes from a list or CSV file, downloaded as a ZIP of PNG or SVG files or as a PDF label sheet.`,
        faqs: FAQS,
    });

    return (
        <PagefindWrapper
            type="Page"
            title={TITLE}
            keywords="bulk barcode generator, batch barcode generator, barcode generator csv, multiple barcode generator, barcodes from excel, barcode zip download"
        >
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            <div className="min-h-screen font-sans">
                <section className="relative overflow-hidden pt-28 pb-20 md:pt-36 md:pb-24">
                    <div className="absolute top-0 inset-x-0 h-[600px] -z-10 bg-grid-pattern bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
                    <div className="absolute top-0 inset-x-0 h-[600px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-50/20 via-background to-background pointer-events-none" />

                    <Container>
                        <div className="max-w-3xl mx-auto text-center">
                            <Link href="/tools" className="inline-flex items-center rounded-full border border-orange-200 bg-orange-50/50 px-3 py-1 text-sm font-medium text-orange-800 backdrop-blur-sm mb-5 hover:bg-orange-100 transition-colors">
                                <ArrowRight className="h-3 w-3 mr-1 rotate-180" /> Back to Tools
                            </Link>
                            <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4 text-foreground">
                                Free <span className="text-orange-600">Bulk Barcode Generator</span>
                            </h1>
                            <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                                Paste a list or upload a CSV, pick a type, and download every barcode as a ZIP of PNG or SVG files or as one printable PDF. No signup, nothing uploaded.
                            </p>
                        </div>
                    </Container>
                </section>

                <section className="pb-16 md:pb-24 -mt-12 relative z-10">
                    <Container>
                        <div className="bg-background rounded-2xl border shadow-xl p-4 sm:p-6 md:p-10">
                            <BarcodeGenerator lockedMode="bulk" tool="bulk_barcode_generator" sampleValues={SAMPLE_VALUES} />
                        </div>
                    </Container>
                </section>

                <section className="py-16 bg-muted/20 border-t border-border/50">
                    <Container className="max-w-4xl space-y-14">
                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold tracking-tight">How to make barcodes in bulk</h2>
                            <div className="grid md:grid-cols-3 gap-6">
                                {STEPS.map((s) => (
                                    <div key={s.title} className="bg-card p-6 rounded-xl border border-border">
                                        <h3 className="font-semibold mb-2">{s.title}</h3>
                                        <p className="text-sm text-muted-foreground">{s.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <TryShelf location="tool_bulk_barcode">
                            <p>
                                Labelling equipment so you can track it? In Shelf, every asset gets its own QR code when you add it. The Alternative Barcodes add-on lets you attach and scan the Code 128, Code 39, EAN-13 and Data Matrix labels you already printed, and it is free to enable during the Team trial.
                            </p>
                        </TryShelf>

                        <div className="space-y-8">
                            <h2 className="text-3xl font-bold tracking-tight">FAQ</h2>
                            <div className="grid gap-6 md:grid-cols-2">
                                {FAQS.map((f, i) => (
                                    <div key={f.question} className={i === FAQS.length - 1 && FAQS.length % 2 === 1 ? "space-y-2 md:col-span-2" : "space-y-2"}>
                                        <h3 className="font-semibold text-foreground">{f.question}</h3>
                                        <p className="text-sm text-muted-foreground leading-relaxed">{f.answer}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-6 pt-8 border-t border-border">
                            <h2 className="text-2xl font-bold tracking-tight">Related free tools</h2>
                            <div className="grid sm:grid-cols-3 gap-6">
                                {RELATED.map((r) => (
                                    <Link key={r.href} href={r.href} className="group block p-4 rounded-xl border border-border hover:border-orange-300 hover:bg-orange-50/30 transition-colors">
                                        <div className="font-semibold text-foreground group-hover:text-orange-600 transition-colors mb-1">{r.title}</div>
                                        <div className="text-sm text-muted-foreground">{r.text}</div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </Container>
                </section>
            </div>
        </PagefindWrapper>
    );
}
