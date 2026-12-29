"use client";

import { useMemo, useRef, useState } from "react";
import { FileText, Info, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import {
    buildAgreement,
    cautions,
    DEFAULT_ANSWERS,
    DOCUMENT_CSS,
    toHtml,
    toPrintPage,
    type Answers,
    type Gear,
} from "@/lib/loan-agreement";

const TOOL = "loan_agreement";

type Option<T extends string> = { value: T; label: string };

function Choice<T extends string>({ legend, options, value, onChange }: {
    legend: string;
    options: Option<T>[];
    value: T;
    onChange: (value: T) => void;
}) {
    return (
        <fieldset>
            <legend className="mb-2 text-sm font-medium text-foreground">{legend}</legend>
            <div className="flex flex-wrap gap-2">
                {options.map((option) => (
                    <label key={option.value} className={chip(value === option.value)}>
                        <input
                            type="radio"
                            name={legend}
                            value={option.value}
                            checked={value === option.value}
                            onChange={() => onChange(option.value)}
                            className="sr-only"
                        />
                        {option.label}
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

function chip(selected: boolean) {
    return cn(
        "cursor-pointer rounded-lg border px-3 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2",
        selected
            ? "border-orange-600 bg-orange-50 font-medium text-orange-900 dark:bg-orange-950/40 dark:text-orange-200"
            : "border-border bg-card text-muted-foreground hover:border-orange-300"
    );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="space-y-5 border-t border-border pt-6 first:border-0 first:pt-0">
            <h2 className="text-lg font-semibold text-foreground">{title}</h2>
            {children}
        </div>
    );
}

const GEAR: Option<Gear>[] = [
    { value: "camera", label: "Cameras" },
    { value: "audio", label: "Audio" },
    { value: "stage", label: "Lights and stage" },
    { value: "computers", label: "Laptops and tablets" },
    { value: "tools", label: "Tools" },
];

export function LoanAgreementMaker() {
    const [answers, setAnswers] = useState<Answers>(DEFAULT_ANSWERS);
    const [paper, setPaper] = useState<"letter" | "a4">("letter");
    const [failed, setFailed] = useState(false);
    const started = useRef(false);

    function set<K extends keyof Answers>(key: K, value: Answers[K]) {
        setAnswers((current) => ({ ...current, [key]: value }));
        if (!started.current) {
            started.current = true;
            trackEvent("tool_interact", { tool: TOOL, action: "start" });
        }
    }

    const blocks = useMemo(() => buildAgreement(answers), [answers]);
    const html = useMemo(() => toHtml(blocks), [blocks]);
    const notes = cautions(answers);

    // Only which buttons and options people pick is counted, never what they type.
    function track(action: string) {
        trackEvent("tool_interact", { tool: TOOL, action, borrower: answers.borrower, late: answers.late });
    }

    async function downloadWord() {
        setFailed(false);
        try {
            const { toDocx } = await import("@/lib/loan-agreement-docx");
            const file = new Blob([toDocx(blocks, paper) as BlobPart], {
                type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            });
            const url = URL.createObjectURL(file);
            const link = document.createElement("a");
            link.href = url;
            link.download = "equipment-loan-agreement.docx";
            link.className = "ph-no-capture";
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 10_000);
            track("download_word");
        } catch {
            setFailed(true);
        }
    }

    function print() {
        document.getElementById("loan-agreement-print")?.remove();
        const frame = document.createElement("iframe");
        frame.id = "loan-agreement-print";
        frame.title = "Print version";
        frame.className = "ph-no-capture";
        frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
        frame.onload = () => {
            frame.contentWindow?.focus();
            frame.contentWindow?.print();
        };
        frame.srcdoc = toPrintPage(blocks, paper);
        document.body.appendChild(frame);
        track("print");
    }

    return (
        // ph-no-capture keeps typed names and the preview out of click tracking and session replay.
        <div className="ph-no-capture grid items-start gap-10 lg:grid-cols-12" data-pagefind-ignore>
            <style>{DOCUMENT_CSS}</style>

            <div className="space-y-6 lg:col-span-5">
                <Group title="Your room">
                    <div>
                        <Label htmlFor="la-room">Name of the room or organization</Label>
                        <Input id="la-room" className="mt-1.5 text-base md:text-sm" maxLength={80} autoComplete="off" placeholder="Film department equipment room" value={answers.room} onChange={(e) => set("room", e.target.value)} />
                    </div>
                    <div>
                        <Label htmlFor="la-contact">Where borrowers can reach you (optional)</Label>
                        <Input id="la-contact" className="mt-1.5 text-base md:text-sm" maxLength={80} autoComplete="off" placeholder="Email, phone or room number" value={answers.contact} onChange={(e) => set("contact", e.target.value)} />
                    </div>
                    <Choice legend="Who borrows?" value={answers.borrower} onChange={(v) => set("borrower", v)} options={[
                        { value: "adults", label: "Students or members, 18+" },
                        { value: "minors", label: "Students under 18" },
                        { value: "staff", label: "Staff" },
                    ]} />
                    <fieldset>
                        <legend className="mb-2 text-sm font-medium text-foreground">What do you lend?</legend>
                        <div className="flex flex-wrap gap-2">
                            {GEAR.map(({ value, label }) => {
                                const on = answers.gear.includes(value);
                                return (
                                    <label key={value} className={chip(on)}>
                                        <input
                                            type="checkbox"
                                            checked={on}
                                            onChange={() => set("gear", GEAR.map((g) => g.value).filter((g) => (g === value ? !on : answers.gear.includes(g))))}
                                            className="sr-only"
                                        />
                                        {label}
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>
                </Group>

                <Group title="The loan">
                    <Choice legend="When do they sign?" value={answers.signing} onChange={(v) => set("signing", v)} options={[
                        { value: "loan", label: "At every loan" },
                        { value: "term", label: "Once per term or year" },
                    ]} />
                    <Choice legend="How long may they keep it?" value={answers.length} onChange={(v) => set("length", v)} options={[
                        { value: "1", label: "1 day" },
                        { value: "2", label: "2 days" },
                        { value: "3", label: "3 days" },
                        { value: "5w", label: "5 working days" },
                        { value: "7", label: "7 days" },
                        { value: "term", label: "Whole term" },
                    ]} />
                    <Choice legend="Can they extend it?" value={answers.renew} onChange={(v) => set("renew", v)} options={[
                        { value: "once", label: "Once, if nobody is waiting" },
                        { value: "ask", label: "Staff decide" },
                        { value: "no", label: "No" },
                    ]} />
                    <Choice legend="May it leave the site?" value={answers.place} onChange={(v) => set("place", v)} options={[
                        { value: "anywhere", label: "Yes" },
                        { value: "ask", label: "Ask first" },
                        { value: "site", label: "No" },
                    ]} />
                    <div className="space-y-3">
                        <Check label="Only for course work, approved projects or work, not private or paid jobs" checked={answers.projectOnly} onChange={(v) => set("projectOnly", v)} />
                        <Check label="Some equipment needs training first" checked={answers.training} onChange={(v) => set("training", v)} />
                    </div>
                </Group>

                <Group title="When something goes wrong">
                    <Choice legend="What happens when it's late?" value={answers.late} onChange={(v) => set("late", v)} options={[
                        { value: "warn", label: "Warning, then a pause" },
                        { value: "pause", label: "A week's pause per day late" },
                        { value: "fee", label: "A late fee" },
                    ]} />
                    {answers.late === "fee" && (
                        <div>
                            <Label htmlFor="la-fee">Fee for each day late</Label>
                            <Input id="la-fee" className="mt-1.5 text-base md:text-sm" maxLength={30} autoComplete="off" placeholder="5 USD per item" value={answers.fee} onChange={(e) => set("fee", e.target.value)} />
                        </div>
                    )}
                    <Choice legend="When do you treat it as lost?" value={answers.lostAfter} onChange={(v) => set("lostAfter", v)} options={[
                        { value: "7", label: "7 days late" },
                        { value: "14", label: "14 days late" },
                        { value: "30", label: "30 days late" },
                    ]} />
                    <Choice legend="Who pays for damage or loss?" value={answers.damage} onChange={(v) => set("damage", v)} options={[
                        { value: "careless", label: "Borrower, if careless" },
                        { value: "case", label: "We decide case by case" },
                        { value: "all", label: "Always the borrower" },
                    ]} />
                </Group>
            </div>

            <div id="agreement" className="scroll-mt-28 lg:sticky lg:top-24 lg:col-span-7">
                <div className="mb-4 flex flex-wrap items-center gap-3">
                    <Button type="button" onClick={downloadWord} className="gap-2 bg-orange-600 text-white hover:bg-orange-700">
                        <FileText className="h-4 w-4" /> Download for Word
                    </Button>
                    <Button type="button" variant="outline" onClick={print} className="gap-2">
                        <Printer className="h-4 w-4" /> Print or save as PDF
                    </Button>
                    <label className="flex items-center gap-2 text-sm text-muted-foreground">
                        Paper
                        <select value={paper} onChange={(e) => setPaper(e.target.value as "letter" | "a4")} className="h-10 rounded-md border border-input bg-background px-2 text-base text-foreground md:text-sm">
                            <option value="letter">US Letter</option>
                            <option value="a4">A4</option>
                        </select>
                    </label>
                </div>
                {failed && <p role="alert" className="mb-4 text-sm text-red-700 dark:text-red-400">The Word file couldn&apos;t be made in this browser. Printing or saving as PDF still works.</p>}
                {notes.length > 0 && (
                    <div className="mb-4 space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100" aria-live="polite">
                        {notes.map((note) => (
                            <p key={note} className="flex gap-2"><Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{note}</p>
                        ))}
                    </div>
                )}
                {/* toHtml escapes everything the visitor types. */}
                <div
                    role="region"
                    aria-label="Preview of your agreement"
                    tabIndex={0}
                    className="la-doc la-preview max-h-[75vh] overflow-y-auto rounded-xl border border-border bg-white p-5 text-[11px] shadow-sm sm:p-10 sm:text-[13px]"
                    dangerouslySetInnerHTML={{ __html: html }}
                />
                <p className="mt-3 text-sm text-muted-foreground">
                    Two pages: the agreement to sign, then the rules to put on the wall. What you type stays in this browser. Shelf never receives it, and it&apos;s gone when you close the page.
                </p>
            </div>
        </div>
    );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
    return (
        <label className="flex cursor-pointer items-start gap-3 text-sm text-foreground">
            <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-orange-600" />
            {label}
        </label>
    );
}
