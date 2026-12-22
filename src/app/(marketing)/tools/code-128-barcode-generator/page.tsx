import { Metadata } from 'next';
import Link from 'next/link';
import bwipjs from 'bwip-js/node';
import { ArrowRight } from 'lucide-react';
import { Code128Generator } from '@/components/tools/code128-generator';
import { TryShelf } from '@/components/mdx/try-shelf';
import { Container } from '@/components/ui/container';
import { PagefindWrapper } from "@/components/search/pagefind-wrapper";
import { buildToolPageJsonLd } from "@/lib/tool-jsonld";
import { CODE128_DEFAULTS } from "@/lib/barcode-generator";
import { renderSvg } from "@/lib/barcode-render";

const TITLE = 'Free Code 128 Barcode Generator (PNG & SVG)';
const DESCRIPTION = 'Create a Code 128 barcode from any text. Set the size, bar height and text, then download it as PNG or SVG. Free, runs in your browser, no signup, nothing uploaded.';
const URL = 'https://www.shelf.nu/tools/code-128-barcode-generator';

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

const CODE_SETS = [
    { name: "Set A", holds: "Capital letters, digits, punctuation and control codes (ASCII 0 to 95)" },
    { name: "Set B", holds: "Capital and lowercase letters, digits and punctuation (ASCII 32 to 127)" },
    { name: "Set C", holds: "Pairs of digits, 00 to 99. One symbol holds two digits" },
];

const FAQS = [
    {
        question: "Is this Code 128 generator free?",
        answer: "Yes. There is no signup, no watermark and no limit on how often you use it. The barcode is drawn in your browser and nothing you type is sent to a server.",
    },
    {
        question: "What characters can Code 128 encode?",
        answer: "All 128 ASCII characters: capital and lowercase letters, digits, punctuation and control codes. This tool accepts the printable ones, from space to tilde, up to 80 characters per barcode.",
    },
    {
        question: "Do I need to add a check digit?",
        answer: "No. Every Code 128 barcode ends in a check character, and the generator calculates it for you. It is part of the bars and is not shown in the text under them.",
    },
    {
        question: "Is Code 128 the same as GS1-128?",
        answer: "No. GS1-128 is a subset of Code 128 that starts with a special FNC1 character and carries GS1 application identifiers, mostly on shipping labels. This tool makes plain Code 128.",
    },
    {
        question: "Can I make many Code 128 barcodes at once?",
        answer: "Yes, with the Shelf Bulk Barcode Generator. Paste a list or upload a CSV file and download all the barcodes as a ZIP file or a PDF label sheet.",
    },
];

const linkClass = "text-orange-600 hover:underline";

export default function Code128BarcodeGeneratorPage() {
    // Drawn at build time so the default barcode shows without loading the
    // 1 MB barcode engine; the engine loads when someone uses the tool.
    const initialSvg = renderSvg(
        bwipjs,
        { symbology: "code128", showText: CODE128_DEFAULTS.showText },
        CODE128_DEFAULTS.value,
        CODE128_DEFAULTS.heightMm,
    );

    const jsonLd = buildToolPageJsonLd({
        name: "Shelf Code 128 Barcode Generator",
        url: URL,
        description:
            "Free in-browser Code 128 barcode generator with size, bar height and text options and PNG and SVG download.",
        faqs: FAQS,
    });

    return (
        <PagefindWrapper
            type="Page"
            title={TITLE}
            keywords="code 128 barcode generator, code 128 generator, code128 generator, code 128 barcode, code 128 barcode maker, code 128 svg"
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
                                Free <span className="text-orange-600">Code 128 Barcode Generator</span>
                            </h1>
                            <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                                Type your text and download a Code 128 barcode as PNG or SVG. Set the size, the bar height and whether the text shows. No signup, nothing uploaded.
                            </p>
                        </div>
                    </Container>
                </section>

                <section className="pb-16 md:pb-24 -mt-12 relative z-10">
                    <Container>
                        <div className="bg-background rounded-2xl border shadow-xl p-4 sm:p-6 md:p-10">
                            <Code128Generator initialSvg={initialSvg} />
                        </div>
                    </Container>
                </section>

                <section className="py-16 bg-muted/20 border-t border-border/50">
                    <Container className="max-w-4xl space-y-14">
                        <div className="space-y-4">
                            <h2 className="text-3xl font-bold tracking-tight">What is Code 128?</h2>
                            <p className="text-muted-foreground leading-relaxed">
                                Code 128 is a high-density linear barcode, defined in the ISO/IEC 15417 standard. It can encode all 128 ASCII characters: capital and lowercase letters, digits, punctuation and control codes. Every barcode ends in a mandatory check character, which the generator calculates for you.
                            </p>
                            <p className="text-muted-foreground leading-relaxed">
                                Code 128 has three code sets. You don&apos;t pick one. The generator switches between them for you, and runs of digits go into Set C. That is why 12345678 makes a narrower barcode than ABCDEFGH.
                            </p>
                            <div className="overflow-x-auto rounded-xl border border-border bg-card">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/50 text-left">
                                        <tr>
                                            <th scope="col" className="p-3 font-semibold">Code set</th>
                                            <th scope="col" className="p-3 font-semibold">What it holds</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {CODE_SETS.map((s) => (
                                            <tr key={s.name} className="border-t border-border align-top">
                                                <th scope="row" className="p-3 font-semibold text-left whitespace-nowrap">{s.name}</th>
                                                <td className="p-3 text-muted-foreground">{s.holds}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h2 className="text-3xl font-bold tracking-tight">Code 128, Code 39 or QR Code?</h2>
                            <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
                                <li><strong className="text-foreground">Code 128</strong> is the usual choice for asset tags, shipping labels and internal IDs. It takes lowercase letters and stays compact.</li>
                                <li><strong className="text-foreground">Code 39</strong> holds 43 characters: capital letters, digits, space and - . $ / + %. It needs more width than Code 128 for the same value. Pick it when a scanner or system asks for it.</li>
                                <li><strong className="text-foreground">QR Code</strong> fits when people scan with a phone camera, or when the value is long, such as a link.</li>
                            </ul>
                            <p className="text-sm text-muted-foreground">
                                Need a whole list? Use the <Link href="/tools/bulk-barcode-generator" className={linkClass}>Bulk Barcode Generator</Link>. For Code 39, EAN, UPC, Data Matrix and QR, use the <Link href="/tools/barcode-generator" className={linkClass}>Barcode Generator</Link>.
                            </p>
                        </div>

                        <div className="space-y-4">
                            <h2 className="text-3xl font-bold tracking-tight">Print tips for Code 128</h2>
                            <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
                                <li><strong className="text-foreground">Keep the white margin.</strong> Code 128 needs a blank quiet zone on the left and right, at least 10 times the width of the narrowest bar. The PNG and SVG include it, so don&apos;t crop it.</li>
                                <li><strong className="text-foreground">Don&apos;t stretch it.</strong> Scale the width and height together. Use the SVG for print, so the bars stay sharp at any size.</li>
                                <li><strong className="text-foreground">Print dark bars on a light background.</strong> Black on white is the safe choice.</li>
                                <li><strong className="text-foreground">Shorten long values.</strong> Each extra character makes the barcode wider. If it no longer fits the label, shorten the value or switch to a QR Code or Data Matrix.</li>
                                <li><strong className="text-foreground">Scan one before you print them all.</strong> Check a printed label with your scanner, or with the <Link href="/tools/barcode-scanner" className={linkClass}>Barcode Scanner</Link>.</li>
                            </ul>
                        </div>

                        <TryShelf location="tool_code128">
                            <p>
                                Printing Code 128 asset tags? Shelf tracks who has each item, where it is and when it is due back. Every asset gets a Shelf QR code, and the Alternative Barcodes add-on lets you attach and scan the Code 128 labels you already have. The add-on is free to enable during the Team trial.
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
                    </Container>
                </section>
            </div>
        </PagefindWrapper>
    );
}
