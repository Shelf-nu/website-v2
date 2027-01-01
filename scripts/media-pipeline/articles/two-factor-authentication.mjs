import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { launchBrowser, createContext, loginToShelf, navigateTo } from "../lib/browser.mjs";
import { screenshot } from "../lib/capture.mjs";
import { toWebP } from "../lib/convert.mjs";
import { upload } from "../lib/upload.mjs";

// Read-only: opens the Security tab and the first setup step. It never presses
// "Email me a code" or "Continue", so the demo account is not changed.
// DRY_RUN=1 keeps the PNG in OUT_DIR and uploads nothing.
const OUT_DIR = process.env.OUT_DIR;

async function main() {
  const tmpDir = OUT_DIR ?? (await mkdtemp(join(tmpdir(), "shelf-2fa-")));
  let browser;
  try {
    browser = await launchBrowser();
    const ctx = await createContext(browser);
    const page = await ctx.newPage();
    page.setDefaultTimeout(45000);
    await loginToShelf(page);

    await navigateTo(page, "/account-details/security");
    await page.getByRole("heading", { name: "Two-factor authentication", exact: true }).waitFor({ state: "visible" });
    await page.getByRole("button", { name: "Set up authenticator app", exact: true }).click();
    await page.getByRole("button", { name: "Email me a code", exact: true }).waitFor({ state: "visible" });
    await page.getByRole("button", { name: "Continue", exact: true }).waitFor({ state: "visible" });
    await page.waitForTimeout(500);
    const shot = await screenshot(page, join(tmpDir, "two-factor-setup.png"));
    await ctx.close();
    if (process.env.DRY_RUN) return console.log(`dry run: ${shot}`);
    console.log(await upload(toWebP(shot), "knowledgebase/two-factor-setup.webp"));
  } finally {
    if (browser) await browser.close();
    if (!OUT_DIR) await rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}
main().catch((err) => { console.error("Failed:", err.message); process.exit(1); });
