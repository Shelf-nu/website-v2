"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";
import { TrustedBy } from "@/components/sections/trusted-by";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { DownloadLink } from "@/components/analytics/download-link";

interface HeroWithSocialProofProps {
    title: string;
    description: string;
    tagline?: string;
    ctas?: {
        primary: { label: string; href: string };
        secondary: { label: string; href: string };
    };
    note?: string;
    image?: { src: string; alt: string; width: number; height: number };
    imageLink?: { label: string; href: string };
    /** A drawn app moment. On wide screens it stands beside the text, on a phone below the buttons. */
    visual?: React.ReactNode;
}

const DEFAULT_CTAS = {
    primary: { label: "Get Started", href: "/pricing?utm_source=shelf_website&utm_medium=cta&utm_content=feature_hero_signup" },
    secondary: { label: "Request a demo", href: "/demo?utm_source=shelf_website&utm_medium=cta&utm_content=feature_hero_demo" },
};

export function HeroWithSocialProof({ title, description, tagline, ctas = DEFAULT_CTAS, note, image, imageLink, visual }: HeroWithSocialProofProps) {
    // With a screenshot or drawing, the hero is tighter so the product shows above the fold.
    const tight = Boolean(image || visual);
    return (
        <section className={`${tight ? "pt-28 md:pt-32" : "pt-32 md:pt-48"} pb-12 md:pb-16 relative overflow-hidden`}>
            {/* Background Gradient */}
            <div className="absolute top-0 inset-x-0 h-[600px] -z-10 bg-grid-pattern bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
            <div className="absolute top-0 inset-x-0 h-[600px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-50/20 via-background to-background pointer-events-none" />

            <Container className="text-center relative z-10">
                <div className={`flex justify-center ${tight ? "mb-5" : "mb-8"}`}>
                    <Breadcrumbs />
                </div>
                <div className={visual ? "mb-16 grid items-center gap-10 lg:grid-cols-2 lg:gap-12 lg:text-left" : undefined}>
                <div>
                {tagline && (
                    <Badge variant="secondary" className={`${tight ? "mb-5" : "mb-8"} bg-orange-50 text-orange-700 border-orange-100/50 px-4 py-1 text-sm`}>
                        {tagline}
                    </Badge>
                )}

                <h1 className={`${tight ? "text-4xl md:text-5xl lg:text-6xl mb-5" : "text-4xl md:text-6xl lg:text-7xl mb-8"} font-bold tracking-tight text-foreground max-w-4xl mx-auto ${visual ? "lg:mx-0" : ""} leading-[1.1]`}>
                    {title}
                </h1>

                <p className={`text-xl md:text-2xl text-muted-foreground ${tight ? "mb-8" : "mb-12"} max-w-2xl mx-auto ${visual ? "lg:mx-0 lg:text-xl" : ""} leading-relaxed`}>
                    {description}
                </p>

                {/* The buttons are the same on every page, so they stay out of the search index */}
                <div data-pagefind-ignore className={`flex flex-col sm:flex-row items-center justify-center gap-4 ${visual ? "lg:justify-start" : note ? "mb-6" : "mb-16"}`}>
                    <Button size="lg" className="bg-orange-600 hover:bg-orange-700 text-white h-12 px-8 text-base shadow-lg shadow-orange-600/20" asChild>
                        <Link href={ctas.primary.href}>
                            {ctas.primary.label} <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                    <Button size="lg" variant="outline" className="h-12 px-8 text-base bg-background/50 backdrop-blur-sm" asChild>
                        <Link href={ctas.secondary.href}>
                            {ctas.secondary.label}
                        </Link>
                    </Button>
                </div>

                {note && (
                    <p className={`text-base text-foreground/80 ${tight ? "mb-10" : "mb-16"} max-w-2xl mx-auto`}>{note}</p>
                )}

                </div>
                {visual}
                </div>

                {image && (
                    <div className={`${imageLink ? "mb-4" : "mb-16"} max-w-5xl mx-auto rounded-xl border border-border/60 shadow-xl overflow-hidden bg-background`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={image.src} alt={image.alt} width={image.width} height={image.height} className="w-full h-auto" />
                    </div>
                )}

                {image && imageLink && (
                    <p className="mb-16 text-sm">
                        <DownloadLink href={imageLink.href} className="font-medium text-orange-700 underline underline-offset-4 hover:text-orange-800">
                            {imageLink.label}
                        </DownloadLink>
                    </p>
                )}

                {/* Social Proof Divider */}
                <div className="border-t border-border/40 pt-12">
                    <p className="text-sm font-medium text-muted-foreground/60 uppercase tracking-widest mb-8">Trusted by innovative teams</p>
                    {/* The strip's own py-20 sat inside this hero's padding: 112px between the label
                        and the logos, and about 270px of empty page below them. */}
                    <div className="-mx-4 md:-mx-8">
                        <TrustedBy showTitle={false} className="py-0" />
                    </div>
                </div>
            </Container>
        </section>
    );
}
