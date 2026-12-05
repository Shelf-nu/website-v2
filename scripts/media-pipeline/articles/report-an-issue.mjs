/**
 * Report an issue (shelf.nu#3434, renamed by shelf.nu#3478): the asset page's
 * Actions menu and the dialog, plus a look at the Issues page.
 *
 * Read-only: opens the menu and the dialog, asserts their text, shoots the
 * dialog and closes it with Cancel. Nothing is sent, so nobody is emailed.
 * On the Issues page it only reads the labels; no issue is resolved.
 *
 * OUT_DIR=<dir> keeps the PNG there for a look before uploading.
 * UPLOAD=1 converts to WebP and uploads it.
 */
import { mkdtemp, rm, copyFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { launchBrowser, createContext, loginToShelf, navigateTo } from "../lib/browser.mjs";
import { screenshot } from "../lib/capture.mjs";
import { toWebP } from "../lib/convert.mjs";
import { upload } from "../lib/upload.mjs";

const BUCKET_PREFIX = "knowledgebase";
const RESERVED = new Set(["new", "import", "import-update", "advanced"]);

async function main() {
  const tmpDir = await mkdtemp(join(tmpdir(), "shelf-report-an-issue-"));
  let browser;
  try {
    browser = await launchBrowser();
    const ctx = await createContext(browser);
    const page = await ctx.newPage();
    page.setDefaultTimeout(60000);
    await loginToShelf(page);

    await navigateTo(page, "/assets");
    await page.waitForSelector('a[href^="/assets/"]');
    const href = await page.evaluate((reserved) => {
      const links = Array.from(document.querySelectorAll('a[href^="/assets/"]'));
      // Skip the demo workspace's own test rows so the shot shows real gear.
      const hit = links
        .filter((a) => !/\b(zz|test|qa)\b/i.test(a.closest("tr")?.innerText ?? a.innerText))
        .map((a) => (a.getAttribute("href") ?? "").split("?")[0].split("/")[2] ?? "")
        .find((id) => id.length > 6 && !reserved.includes(id));
      return hit ?? null;
    }, [...RESERVED]);
    if (!href) throw new Error("no asset link found on /assets");

    await navigateTo(page, `/assets/${href}/overview`);
    const actions = page.getByRole("button", { name: /Actions/ }).first();
    await actions.waitFor({ state: "visible" });
    await page.waitForTimeout(1500);
    await actions.click();

    // The menu is a Radix popper without role="menu" on the wrapper.
    const menu = page.locator("[data-radix-popper-content-wrapper]").first();
    await menu.waitFor({ state: "visible" });
    const item = menu.getByText("Report an issue", { exact: true });
    await item.waitFor({ state: "visible", timeout: 15000 });
    console.log("menu item visible: Report an issue");
    console.log("menu:", JSON.stringify((await menu.innerText()).split("\n")));
    await item.click();

    const dialog = page.getByRole("alertdialog");
    await dialog.waitFor({ state: "visible" });
    const text = await dialog.innerText();
    console.log("dialog text:", JSON.stringify(text));
    for (const expected of [
      "Report an issue",
      "owners, administrators and managers",
      "What is wrong?",
      "Cancel",
      "Send",
    ]) {
      if (!text.includes(expected)) throw new Error(`dialog is missing "${expected}"`);
    }
    const placeholder = await dialog.locator("textarea").getAttribute("placeholder");
    console.log("placeholder:", placeholder);

    await dialog.evaluate((el) => el.setAttribute("data-shot", "report-an-issue"));
    await page.waitForTimeout(600);
    const shot = await screenshot(page, join(tmpDir, "report-an-issue-dialog.png"), {
      selector: '[data-shot="report-an-issue"]',
    });
    if (process.env.OUT_DIR) {
      await copyFile(shot, join(process.env.OUT_DIR, "report-an-issue-dialog.png"));
    }

    await dialog.getByRole("button", { name: "Cancel" }).click();
    await dialog.waitFor({ state: "hidden" });

    // The Issues page: labels only. Row text is other people's words, so it
    // is counted, never printed or shot.
    // A log-only look, after the shot is taken: a slow page must not lose the shot.
    try {
      await navigateTo(page, "/issues");
      await page.getByRole("heading", { name: "Issues" }).first().waitFor({ state: "visible" });
      const issues = await page.evaluate(() => ({
        sidebar: Array.from(document.querySelectorAll('a[href="/issues"]')).map((a) => a.innerText.trim()),
        search: document.querySelector('input[name="s"]')?.getAttribute("placeholder") ?? null,
        filter: document.querySelector('[aria-label="Filter by status"]')?.innerText ?? null,
        headers: Array.from(document.querySelectorAll("th")).map((th) => th.innerText.trim()),
        rows: document.querySelectorAll("tbody tr").length,
        buttons: [...new Set(Array.from(document.querySelectorAll("tbody button")).map((b) => b.innerText.trim()).filter((t) => t === "Mark resolved" || t === "Reopen"))],
        empty: /No open issues/.test(document.body.innerText),
      }));
      console.log("issues page:", JSON.stringify(issues));
    } catch (err) {
      console.log("issues page: not read:", String(err).split("\n")[0]);
    }
    await ctx.close();

    if (process.env.UPLOAD === "1") {
      const webp = toWebP(shot);
      const url = await upload(webp, `${BUCKET_PREFIX}/report-an-issue-dialog.webp`);
      console.log(`  ✅ ${url}`);
    }
  } finally {
    if (browser) await browser.close();
    await rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((err) => {
  console.error("❌ Failed:", err);
  process.exit(1);
});
