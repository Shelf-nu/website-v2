"use client";

import { trackEvent } from "@/lib/analytics";
import { isTemplateFile } from "@/lib/template-files";
import type { ComponentPropsWithoutRef } from "react";

/**
 * A plain anchor for a template file that fires `template_download` on click.
 * Not a `Link`: the target is a static file, not a route.
 */
export function DownloadLink({ href, onClick, ...props }: ComponentPropsWithoutRef<"a"> & { href: string }) {
    return (
        <a
            {...props}
            href={href}
            onClick={(e) => {
                if (isTemplateFile(href)) {
                    trackEvent("template_download", { file: href, page: window.location.pathname });
                }
                onClick?.(e);
            }}
        />
    );
}
