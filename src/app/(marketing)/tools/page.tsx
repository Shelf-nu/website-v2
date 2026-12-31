import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ScanBarcode, ScanQrCode, ScanEye, PenTool, Tag, Calculator, DollarSign, TrendingDown, Barcode, Layers, FileSignature, ClipboardList } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { Pill } from "@/components/ui/pill";
import { PagefindWrapper } from "@/components/search/pagefind-wrapper";
import { CTA } from "@/components/sections/cta";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
    title: 'Free Tools for Asset Management',
    description: 'Free utilities for asset tracking teams. Scan barcodes and QR codes with your camera, generate barcodes in bulk and print label sheets, run depreciation calculations, and manage equipment more efficiently.',
    alternates: { canonical: "https://www.shelf.nu/tools" },
};

const allTools = [
    {
        title: "Barcode Scanner",
        description: "Scan UPC, EAN, Code 128, QR, Data Matrix and more with your camera or from images. Export scans to CSV. No upload required.",
        icon: ScanBarcode,
        href: "/tools/barcode-scanner",
    },
    {
        title: "QR Code Scanner",
        description: "Scan QR codes from your camera or a screenshot. See links, Wi-Fi details and contacts before opening anything.",
        icon: ScanQrCode,
        href: "/tools/qr-code-scanner",
    },
    {
        title: "Blurry QR Code Reader",
        description: "Read a QR code from a blurry, dark or engraved photo. Cleans up the image in your browser when a normal scan fails.",
        icon: ScanEye,
        href: "/tools/blurry-qr-code-reader",
    },
    {
        title: "Barcode Generator",
        description: "Code 128, Code 39, EAN, UPC, Data Matrix and QR. Bulk from a list, CSV or sequence; print on Avery label sheets.",
        icon: Barcode,
        href: "/tools/barcode-generator",
    },
    {
        title: "Bulk Barcode Generator",
        description: "Turn a pasted list or a CSV file into up to 1,000 barcodes. Download a ZIP of PNG or SVG files, or a PDF label sheet.",
        icon: Layers,
        href: "/tools/bulk-barcode-generator",
    },
    {
        title: "Code 128 Barcode Generator",
        description: "Make a Code 128 barcode from any text. Set the size and bar height, then download PNG or SVG.",
        icon: Barcode,
        href: "/tools/code-128-barcode-generator",
    },
    {
        title: "Asset Label Designer",
        description: "Design scan-safe QR labels for equipment and inventory. Export to PDF/PNG.",
        icon: Tag,
        href: "/tools/asset-label-designer",
    },
    {
        title: "QR Code Generator",
        description: "Generate high-density QR codes (PNG & SVG) optimized for industrial asset labels.",
        icon: PenTool,
        href: "/tools/qr-code-generator",
    },
    {
        title: "Equipment Depreciation Calculator",
        description: "Calculate depreciation using 4 methods (Straight-Line, Declining Balance, DDB, Sum-of-Years). Compare side-by-side.",
        icon: Calculator,
        href: "/tools/equipment-depreciation-calculator",
    },
    {
        title: "MACRS Depreciation Calculator",
        description: "IRS tax depreciation with official Publication 946 rates. GDS & ADS systems, all property classes.",
        icon: DollarSign,
        href: "/tools/macrs-depreciation-calculator",
    },
    {
        title: "Salvage Value Calculator",
        description: "Estimate equipment residual value with industry benchmarks for computers, vehicles, furniture, and more.",
        icon: TrendingDown,
        href: "/tools/salvage-value-calculator",
    },
];

const lendingTools = [
    {
        title: "Loan Agreement Maker",
        description: "Pick your rules and get an equipment loan agreement to sign, plus a rules sheet for the wall. Word or print.",
        icon: FileSignature,
        href: "/tools/equipment-loan-agreement",
    },
    {
        title: "Sign-Out Sheet",
        description: "A sign-out log in Excel that turns overdue rows red, and a PDF to print for the counter.",
        icon: ClipboardList,
        href: "/blog/equipment-sign-out-sheet",
    },
];

/** Eight scan-and-label tools in rows of three (3, 3, 2), two for lending, three calculators, so no card sits alone. */
const toolGroups = [
    { title: "Scan and label", tools: allTools.slice(0, 8), columns: "md:grid-cols-2 lg:grid-cols-3" },
    { title: "Lend equipment", tools: lendingTools, columns: "md:grid-cols-2" },
    { title: "Calculators", tools: allTools.slice(8), columns: "md:grid-cols-3" },
];

export default function ToolsIndexPage() {
    return (
        <PagefindWrapper type="Page" title="Free Tools for Asset Management" keywords="tools free tools asset tools tools page">
        <div className="min-h-screen font-sans">
            {/* Custom Header with Grid Pattern */}
            <section className="relative overflow-hidden pt-32 pb-20 md:pt-48 md:pb-32">
                {/* Background Gradient - Exact Match from Features Page */}
                <div className="absolute top-0 inset-x-0 h-[600px] -z-10 bg-grid-pattern bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
                <div className="absolute top-0 inset-x-0 h-[600px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-50/20 via-background to-background pointer-events-none" />

                <Container>
                    <div className="max-w-3xl mx-auto text-center">
                        <div className="mb-6">
                            <Pill>Free Utilities</Pill>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-foreground">
                            Tools for the <span className="text-orange-600">Modern Asset Manager</span>
                        </h1>
                        <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                            Simple, privacy-focused utilities to help you manage equipment and operations. No signup required.
                        </p>
                    </div>
                </Container>
            </section>

            <section className="pb-20 md:pb-32 bg-background">
                <Container>
                    <div className="max-w-6xl mx-auto -mt-12 relative z-10 space-y-14">
                        {toolGroups.map((group) => (
                            <div key={group.title}>
                                <h2 className="mb-5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">{group.title}</h2>
                                <div className={cn("grid gap-6", group.columns)}>
                                    {group.tools.map((tool) => (
                                        <div key={tool.title} className="group relative bg-card border border-border rounded-2xl p-6 shadow-sm transition-all duration-300 hover:shadow-xl hover:border-orange-200/50 hover:-translate-y-1 flex flex-col">
                                            <div className="mb-5 h-12 w-12 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                                <tool.icon className="h-6 w-6 text-orange-600" />
                                            </div>

                                            <h3 className="text-lg font-bold mb-2 text-foreground group-hover:text-orange-600 transition-colors">
                                                {tool.title}
                                            </h3>
                                            <p className="text-sm text-muted-foreground leading-relaxed mb-6 flex-1">
                                                {tool.description}
                                            </p>

                                            <Link
                                                href={tool.href}
                                                className="inline-flex items-center text-sm font-semibold text-orange-600 hover:text-orange-700 gap-2 mt-auto before:absolute before:inset-0"
                                            >
                                                {tool.href.startsWith("/tools/") ? "Open Tool" : "Get the sheet"} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </Container>
            </section>
            <CTA />
        </div>
        </PagefindWrapper>
    );
}
