import { Frontmatter } from "@/lib/content/schema";
import { HeroWithSocialProof } from "./shared/hero-with-social-proof";
import { RelatedContent } from "./shared/related-content";

import { Container } from "@/components/ui/container";
import { CTA } from "@/components/sections/cta";
import { ApprovalQueue } from "@/components/mdx/approval-queue";
import { ReminderTrail } from "@/components/mdx/late-returns";
import { PartialReturn } from "@/components/mdx/partial-returns";

const heroScenes = { "approval-queue": <ApprovalQueue />, "reminder-trail": <ReminderTrail />, "partial-return": <PartialReturn /> };

interface LayoutProps {
    frontmatter: Frontmatter;
    children: React.ReactNode;
}

export function FeatureLayout({ frontmatter, children }: LayoutProps) {
    return (
        <>
            <div className="flex min-h-screen flex-col">
                <HeroWithSocialProof
                    title={frontmatter.title}
                    description={frontmatter.description}
                    tagline="Feature"
                    visual={frontmatter.heroScene && heroScenes[frontmatter.heroScene]}
                />

                <main className="flex-1">
                    <Container className="py-16">
                        <div className="prose prose-lg dark:prose-invert max-w-3xl mx-auto">
                            {children}
                        </div>
                    </Container>
                </main>

                <CTA />

                {frontmatter.related && <RelatedContent related={frontmatter.related} />}
            </div>
        </>
    );
}
