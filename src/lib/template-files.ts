/** A free template or CSV file served from `public/templates/` or `public/csv/`. */
export function isTemplateFile(href: unknown): href is string {
    return typeof href === "string" && /^\/(templates|csv)\//.test(href);
}
