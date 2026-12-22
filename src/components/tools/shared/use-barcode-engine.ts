"use client";

import { useCallback, useRef, useState } from "react";
import type * as Render from "@/lib/barcode-render";

type RenderModule = typeof Render;
type Bwip = Awaited<ReturnType<RenderModule["loadBwip"]>>;
export type BarcodeEngine = { bwip: Bwip; render: RenderModule };

/**
 * Lazy barcode engine shared by the generator tools. bwip-js (~1 MB) loads on
 * the first call to `ensureEngine` / `getEngine`, not with the page.
 */
export function useBarcodeEngine() {
    const [engine, setEngine] = useState<BarcodeEngine | null>(null);
    const [engineError, setEngineError] = useState<string | null>(null);
    const engineRef = useRef<Promise<BarcodeEngine> | null>(null);

    const getEngine = useCallback((): Promise<BarcodeEngine> => {
        if (!engineRef.current) {
            setEngineError(null);
            const loading = import("@/lib/barcode-render").then(async (render) => {
                const loaded = { bwip: await render.loadBwip(), render };
                setEngine(loaded);
                return loaded;
            });
            loading.catch(() => {
                engineRef.current = null;
                setEngineError("The barcode engine didn't load. Check your connection and try again.");
            });
            engineRef.current = loading;
        }
        return engineRef.current;
    }, []);

    const ensureEngine = useCallback(() => {
        getEngine().catch(() => undefined);
    }, [getEngine]);

    return { engine, engineError, getEngine, ensureEngine };
}
