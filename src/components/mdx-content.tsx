import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { ImageZoom } from "@/components/ui/image-zoom";
import { InlineVideo } from "@/components/ui/inline-video";
import { Callout } from "@/components/mdx/callout";
import { StatBlock } from "@/components/mdx/stat-block";
import { PullQuote } from "@/components/mdx/pull-quote";
import { SummaryBox } from "@/components/mdx/summary-box";
import { HeadingAnchor } from "@/components/mdx/heading-anchor";
import { ComparisonTable } from "@/components/mdx/comparison-table";
import { RolePicker } from "@/components/mdx/role-picker";
import { IssueFlow } from "@/components/mdx/issue-flow";
import { CodeBlock } from "@/components/mdx/code-block";
import { TrackingMethodQuiz } from "@/components/mdx/tracking-method-quiz";
import { TrackingDecisionChart } from "@/components/mdx/tracking-decision-chart";
import { AiImportPrompt } from "@/components/mdx/ai-import-prompt";
import { TryShelf } from "@/components/mdx/try-shelf";
import { StepRow, Step, CardGrid, StoryCard, RuleCard, PickShelf } from "@/components/mdx/solution-blocks";
import { MoreTimeScene, NeededNextScene, OverdueListScene } from "@/components/mdx/late-returns";
import { ReceiptScene, ScanOutScene, ScanRuleScene, WrongItemScene } from "@/components/mdx/partial-returns";
import { PickTemplateScene, PullListScene, ReturnTotalsScene } from "@/components/mdx/checkout-receipts";
import { RoomSetups } from "@/components/mdx/room-setups";
import { ApproveScene, HolderScene, LabelScene, RequestScene, ReturnScene, SceneNote, ScanScene } from "@/components/mdx/step-scenes";
import { DownloadLink } from "@/components/analytics/download-link";
import { isTemplateFile } from "@/lib/template-files";
import type { ComponentPropsWithoutRef, JSX } from "react";

type HtmlProps<T extends keyof JSX.IntrinsicElements> = ComponentPropsWithoutRef<T>;

/** The slice of a hast tree that rehypeImageLoading walks. */
interface HastNode {
    type: string;
    tagName?: string;
    properties?: Record<string, unknown>;
    children?: HastNode[];
}

/**
 * Lazy-loads every markdown image after the first. Without it, every body
 * image downloads on page load. The first stays eager because on some KB and
 * update pages it opens the article, and a lazy image in the first viewport
 * delays LCP.
 */
function rehypeImageLoading() {
    return (tree: HastNode) => {
        let seenFirst = false;
        const walk = (node: HastNode) => {
            if (node.type === "element" && node.tagName === "img") {
                if (seenFirst) {
                    node.properties = { ...node.properties, loading: "lazy", decoding: "async" };
                }
                seenFirst = true;
            }
            node.children?.forEach(walk);
        };
        walk(tree);
    };
}

const components = {
    h1: (props: HtmlProps<"h1">) => (
        <h2 className="mt-8 scroll-m-20 text-4xl font-bold tracking-tight text-foreground lg:text-5xl" {...props} />
    ),
    h2: (props: HtmlProps<"h2">) => {
        const id = props.id || props.children?.toString().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
        if (!id) {
            return <h2 className="mt-12 scroll-m-20 border-b border-border/40 pb-2 text-3xl font-semibold tracking-tight first:mt-0">{props.children}</h2>;
        }
        return (
            <HeadingAnchor
                id={id}
                as="h2"
                className="mt-12 scroll-m-20 border-b border-border/40 pb-2 text-3xl font-semibold tracking-tight first:mt-0"
            >
                {props.children}
            </HeadingAnchor>
        );
    },
    h3: (props: HtmlProps<"h3">) => {
        const id = props.id || props.children?.toString().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
        if (!id) {
            return <h3 className="mt-8 scroll-m-20 text-2xl font-semibold tracking-tight">{props.children}</h3>;
        }
        return (
            <HeadingAnchor
                id={id}
                as="h3"
                className="mt-8 scroll-m-20 text-2xl font-semibold tracking-tight"
            >
                {props.children}
            </HeadingAnchor>
        );
    },
    // h4 gets the same id rule as h2/h3 (no copy-link icon), so deep links
    // such as /knowledge-base/custom-field-types-in-shelf#link-format-… land on the section.
    h4: (props: HtmlProps<"h4">) => {
        const id = props.id || props.children?.toString().toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
        return <h4 className="mt-8 scroll-m-20 text-xl font-semibold tracking-tight" {...props} id={id || undefined} />;
    },
    p: (props: HtmlProps<"p">) => (
        <p className="leading-7 [&:not(:first-child)]:mt-6 text-muted-foreground" {...props} />
    ),
    ul: (props: HtmlProps<"ul">) => (
        <ul className="my-6 ml-6 list-disc [&>li]:mt-2 marker:text-orange-500" {...props} />
    ),
    ol: (props: HtmlProps<"ol">) => (
        <ol className="my-6 ml-6 list-decimal [&>li]:mt-2 marker:text-orange-500" {...props} />
    ),
    li: (props: HtmlProps<"li">) => <li className="leading-7 text-muted-foreground" {...props} />,
    blockquote: (props: HtmlProps<"blockquote">) => (
        <blockquote
            className="mt-6 border-l-4 border-orange-500 pl-6 italic text-foreground bg-orange-50/50 dark:bg-orange-950/20 py-3 pr-4 rounded-r-lg"
            {...props}
        />
    ),
    a: (props: HtmlProps<"a">) => {
        const className = "break-words font-medium text-foreground underline decoration-orange-500/30 decoration-2 underline-offset-4 hover:decoration-orange-500 transition-all";
        // Template downloads are counted (`template_download`).
        return isTemplateFile(props.href) ? (
            <DownloadLink className={className} {...props} href={props.href} />
        ) : (
            <Link className={className} {...(props as ComponentPropsWithoutRef<typeof Link>)} />
        );
    },
    img: (props: HtmlProps<"img">) => (
        <ImageZoom
            src={typeof props.src === "string" ? props.src : undefined}
            alt={props.alt}
            loading={props.loading}
            decoding={props.decoding}
            className="rounded-xl border border-border/50 bg-muted shadow-sm w-full"
        />
    ),
    hr: (props: HtmlProps<"hr">) => <hr className="my-8 md:my-12 border-border/40" {...props} />,
    table: (props: HtmlProps<"table">) => (
        <div className="my-6 w-full overflow-x-auto rounded-lg border border-border/40 shadow-sm">
            <table className="w-full text-sm" {...props} />
        </div>
    ),
    tr: (props: HtmlProps<"tr">) => (
        <tr className="m-0 border-t border-border/40 p-0 even:bg-muted/30" {...props} />
    ),
    th: (props: HtmlProps<"th">) => (
        <th
            className="border-none px-4 py-3 text-left font-bold [&[align=center]]:text-center [&[align=right]]:text-right bg-muted/50"
            {...props}
        />
    ),
    td: (props: HtmlProps<"td">) => (
        <td
            className="border-none px-4 py-3 text-left [&[align=center]]:text-center [&[align=right]]:text-right text-muted-foreground"
            {...props}
        />
    ),
    pre: (props: HtmlProps<"pre">) => <CodeBlock>{props.children}</CodeBlock>,
    code: (props: HtmlProps<"code">) => (
        <code
            className="relative break-words rounded bg-muted/80 px-[0.3rem] py-[0.2rem] font-mono text-[0.9em] font-semibold text-orange-800 dark:text-orange-300"
            {...props}
        />
    ),
    Button,
    Link,
    Image,
    Callout,
    StatBlock,
    PullQuote,
    SummaryBox,
    ComparisonTable,
    RolePicker,
    IssueFlow,
    InlineVideo,
    TrackingMethodQuiz,
    TrackingDecisionChart,
    AiImportPrompt,
    TryShelf,
    StepRow,
    RequestScene,
    ApproveScene,
    MoreTimeScene,
    NeededNextScene,
    OverdueListScene,
    ReceiptScene,
    ScanOutScene,
    ScanRuleScene,
    WrongItemScene,
    PickTemplateScene,
    PullListScene,
    ReturnTotalsScene,
    RoomSetups,
    ScanScene,
    LabelScene,
    ReturnScene,
    HolderScene,
    SceneNote,
    Step,
    CardGrid,
    StoryCard,
    RuleCard,
    PickShelf,
};

/**
 * next-mdx-remote 6 strips every JS expression from MDX by default (blockJS).
 * Our MDX comes only from content/ in this repo, and a few articles pass data
 * as props, e.g. <ComparisonTable rows={[...]} /> and <StatBlock stats={[...]} />.
 * The default would silently drop those props and render empty tables, so JS
 * stays on. blockDangerousJS stays at its default (true): an expression that
 * reaches eval, Function, process, require or .constructor fails the build.
 */
const mdxOptions = {
    blockJS: false,
    mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeImageLoading] },
};

export function MDXContent({ source }: { source: string }) {
    return (
        <div className="prose prose-zinc dark:prose-invert max-w-none">
            <MDXRemote source={source} components={components} options={mdxOptions} />
        </div>
    );
}
