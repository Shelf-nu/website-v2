import React from "react";
import { interactionStats } from "@/data/interaction-stats";
import { shelfSoftwareApplicationJsonLd } from "@/lib/seo";
import { BASE_URL } from "@/lib/site-url";

/**
 * Homepage-specific SoftwareApplication JSON-LD.
 *
 * Organization and WebSite schemas are emitted site-wide from the root
 * layout (see src/app/layout.tsx), so this component only emits the
 * product entity, with the homepage's usage counters added.
 */
export function JsonLd() {
    const schema = {
        ...shelfSoftwareApplicationJsonLd(),
        interactionStatistic: interactionStats.map((stat) => ({
            "@type": "InteractionCounter",
            interactionType: stat.interactionType,
            userInteractionCount: stat.userInteractionCount,
            name: stat.name,
        })),
        author: { "@id": `${BASE_URL}/#organization` },
    };

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
    );
}
