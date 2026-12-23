/**
 * The web scanner at phone width with Scanner mode picked: the Scanner / Camera
 * switch shows as icons and the scan field waits for a keyboard scanner.
 * Read-only: opens /scanner and switches mode, submits nothing.
 *
 * DRY_RUN=1 writes the PNG to OUT_DIR and uploads nothing.
 */
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { launchBrowser, createContext, loginToShelf, navigateTo } from "../lib/browser.mjs";
import { toWebP } from "../lib/convert.mjs";
import { upload } from "../lib/upload.mjs";

async function main() {
  const dryRun = Boolean(process.env.DRY_RUN);
  const tmpDir = (dryRun && process.env.OUT_DIR) || (await mkdtemp(join(tmpdir(), "shelf-scanner-mode-")));
  let browser;
  try {
    browser = await launchBrowser();
    const ctx = await createContext(browser, {
      viewport: { width: 390, height: 700 },
      deviceScaleFactor: 2,
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(30000);
    await loginToShelf(page);
    await navigateTo(page, "/scanner");

    // Both tabs must exist at this width, and picking Scanner must show the field.
    const scannerTab = page.getByRole("tab", { name: "Scanner" });
    await scannerTab.waitFor({ state: "visible" });
    await page.getByRole("tab", { name: "Camera" }).waitFor({ state: "visible" });
    await scannerTab.click();
    await page.getByText("Waiting for scan...").waitFor({ state: "visible" });

    // The pick is remembered on this browser: a reload opens in Scanner mode.
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator('input[name="code"]').waitFor({ state: "visible" });
    await page.waitForTimeout(2500);

    const shot = join(tmpDir, "scanner-mode-on-a-phone.png");
    await page.screenshot({ path: shot });
    if (dryRun) {
      console.log(`  dry run: ${shot}`);
      return;
    }
    console.log(`  ${await upload(toWebP(shot), "knowledgebase/scanner-mode-on-a-phone.webp")}`);
  } finally {
    if (browser) await browser.close();
    if (!dryRun) await rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((err) => {
  console.error("Failed:", err);
  process.exit(1);
});
