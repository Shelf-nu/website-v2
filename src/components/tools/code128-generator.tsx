"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Download, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useBarcodeEngine } from "@/components/tools/shared/use-barcode-engine";
import { trackEvent } from "@/lib/analytics";
import { CODE128_DEFAULTS, fileStem, validateValue } from "@/lib/barcode-generator";

const TOOL = "code128_generator";

const BAR_WIDTHS = [
    { px: 2, label: "Small (2 px bars)" },
    { px: 3, label: "Medium (3 px bars)" },
    { px: 4, label: "Large (4 px bars)" },
    { px: 6, label: "Extra large (6 px bars)" },
    { px: 8, label: "Print (8 px bars)" },
];
const DEFAULT_BAR_PX = 4;
const HEIGHT_RANGE = { min: 5, max: 40 };
/** renderSvg draws at 8 units per module. */
const SVG_UNITS_PER_MODULE = 8;

const selectClass =
    "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

export function Code128Generator({ initialSvg }: { initialSvg: string }) {
    const { engine, engineError, getEngine, ensureEngine } = useBarcodeEngine();

    const [value, setValue] = useState<string>(CODE128_DEFAULTS.value);
    const [barPx, setBarPx] = useState(DEFAULT_BAR_PX);
    const [heightMm, setHeightMm] = useState<number>(CODE128_DEFAULTS.heightMm);
    const [showText, setShowText] = useState<boolean>(CODE128_DEFAULTS.showText);

    const height = Math.min(HEIGHT_RANGE.max, Math.max(HEIGHT_RANGE.min, Number.isFinite(heightMm) ? heightMm : CODE128_DEFAULTS.heightMm));
    const settings = useMemo(() => ({ symbology: "code128" as const, showText }), [showText]);
    const isDefaultView = value === CODE128_DEFAULTS.value && height === CODE128_DEFAULTS.heightMm && showText === CODE128_DEFAULTS.showText;

    useEffect(() => {
        if (!isDefaultView) ensureEngine();
    }, [isDefaultView, ensureEngine]);

    const check = useMemo(() => validateValue("code128", value), [value]);

    const preview = useMemo((): { svg: string | null; error: string | null } => {
        if (!check.ok) return { svg: null, error: check.error };
        if (!engine) return { svg: isDefaultView ? initialSvg : null, error: null };
        try {
            return { svg: engine.render.renderSvg(engine.bwip, settings, check.value, height), error: null };
        } catch (err) {
            return { svg: null, error: engine.render.cleanError(err) };
        }
    }, [check, engine, settings, height, isDefaultView, initialSvg]);

    const previewSrc = useMemo(
        () => (preview.svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(preview.svg)}` : null),
        [preview.svg],
    );

    const pngSize = useMemo(() => {
        const vb = preview.svg?.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
        if (!vb) return null;
        const k = barPx / SVG_UNITS_PER_MODULE;
        return { width: Math.round(Number(vb[1]) * k), height: Math.round(Number(vb[2]) * k) };
    }, [preview.svg, barPx]);

    const firedRef = useRef(false);
    useEffect(() => {
        if (!preview.svg || isDefaultView || firedRef.current) return;
        const t = setTimeout(() => {
            firedRef.current = true;
            trackEvent("tool_interact", { tool: TOOL, action: "generate_single", symbology: "code128" });
        }, 1500);
        return () => clearTimeout(t);
    }, [preview.svg, isDefaultView]);

    const download = async (format: "png" | "svg") => {
        if (!check.ok) return;
        const name = `code128-${fileStem(check.value)}`;
        try {
            const { render, bwip } = engine ?? (await getEngine());
            if (format === "svg") {
                const svg = render.renderSvg(bwip, settings, check.value, height);
                render.downloadBlob(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), `${name}.svg`);
            } else {
                const png = await render.renderPng(bwip, settings, check.value, { scale: barPx, heightMm: height });
                render.downloadBlob(png, `${name}.png`);
            }
            trackEvent("tool_interact", { tool: TOOL, action: `download_${format}`, symbology: "code128", mode: "single" });
        } catch (err) {
            console.error("Barcode download failed:", err);
        }
    };

    return (
        <div
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            onPointerDownCapture={ensureEngine}
            onFocusCapture={ensureEngine}
            onKeyDownCapture={ensureEngine}
        >
            <div className="lg:col-span-5 space-y-6 min-w-0">
                <div className="space-y-2">
                    <Label htmlFor="c128-value">Text to encode</Label>
                    <Input
                        id="c128-value"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        placeholder={CODE128_DEFAULTS.value}
                        className="font-mono"
                        autoComplete="off"
                        spellCheck={false}
                        aria-invalid={!check.ok}
                        aria-describedby="c128-value-msg"
                    />
                    <div id="c128-value-msg" aria-live="polite" className="min-h-5 text-xs">
                        {preview.error ? (
                            <span className="flex items-start gap-1.5 text-red-600">
                                <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" /> {preview.error}
                            </span>
                        ) : (
                            <span className="text-muted-foreground">Letters, digits and punctuation, up to 80 characters. Spaces at the start and end are removed.</span>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="c128-size">PNG size</Label>
                        <select
                            id="c128-size"
                            value={barPx}
                            onChange={(e) => setBarPx(Number(e.target.value))}
                            className={selectClass}
                        >
                            {BAR_WIDTHS.map((w) => (
                                <option key={w.px} value={w.px}>{w.label}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="c128-height">Bar height</Label>
                        <Input
                            id="c128-height"
                            type="number"
                            inputMode="decimal"
                            min={HEIGHT_RANGE.min}
                            max={HEIGHT_RANGE.max}
                            step={1}
                            value={Number.isFinite(heightMm) ? heightMm : ""}
                            onChange={(e) => setHeightMm(e.target.value === "" ? NaN : Number(e.target.value))}
                            onBlur={() => setHeightMm(height)}
                        />
                    </div>
                </div>
                <p className="text-xs text-muted-foreground -mt-3">
                    Bar height runs from {HEIGHT_RANGE.min} (short) to {HEIGHT_RANGE.max} (tall).
                    {pngSize && <> The PNG will be about {pngSize.width} × {pngSize.height} px. The SVG scales to any size.</>}
                </p>

                <div className="flex items-start justify-between gap-4">
                    <div>
                        <Label htmlFor="c128-show-text">Show text under the barcode</Label>
                        <p className="text-xs text-muted-foreground mt-1">Prints the value in readable characters below the bars.</p>
                    </div>
                    <Switch id="c128-show-text" checked={showText} onCheckedChange={setShowText} />
                </div>

                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ShieldCheck className="h-4 w-4 text-orange-600 shrink-0" />
                    Runs in your browser. Nothing is uploaded.
                </p>
                {engineError && (
                    <p role="alert" className="flex items-center gap-2 text-sm text-red-600">
                        <AlertCircle className="h-4 w-4 shrink-0" /> {engineError}
                    </p>
                )}
            </div>

            <div className="lg:col-span-7 min-w-0">
                <Card className="p-4 sm:p-8 flex flex-col items-center justify-center min-h-[320px] bg-muted/30 border-dashed">
                    {previewSrc ? (
                        <div className="flex flex-col items-center gap-6 w-full">
                            <div className="bg-white p-3 sm:p-4 rounded-xl shadow-sm border w-full flex justify-center">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={previewSrc}
                                    alt={`Code 128 barcode for ${check.ok ? check.value : value}`}
                                    className="max-w-full h-auto w-full sm:max-w-md max-h-56 object-contain"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-2 sm:gap-3 w-full max-w-md">
                                <Button onClick={() => download("png")} className="w-full px-2">
                                    <Download className="mr-1.5 h-4 w-4" />
                                    Download PNG
                                </Button>
                                <Button onClick={() => download("svg")} variant="outline" className="w-full px-2">
                                    <Download className="mr-1.5 h-4 w-4" />
                                    Download SVG
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center text-muted-foreground">
                            {check.ok && !engineError ? (
                                <Loader2 className="h-8 w-8 mx-auto animate-spin opacity-40" />
                            ) : (
                                <p className="text-sm max-w-xs">Enter a valid value to see the barcode.</p>
                            )}
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
}
