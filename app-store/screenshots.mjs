// Takes the App Store screenshots (iPhone 6.9 inch, 1320 x 2868) from the
// app's own bundled screens (mobile/www), served on http://localhost so the
// live site accepts its calls exactly as it does from the iPhone app.
// Signed-in screens are taken only when IGG_REVIEW_EMAIL and
// IGG_REVIEW_PASSWORD are set (the App Review demo account).
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.env.APP_BASE || "http://localhost";
const OUT = process.env.OUT_DIR || "app-store/screenshots";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 440, height: 956 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  userAgent:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148",
});
const page = await context.newPage();
page.on("console", (m) => { if (m.type() === "error") console.log("console:", m.text()); });

const settle = async () => {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(1500);
};
const shot = async (name) => {
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log("saved", name);
};
const go = async (hash) => {
  await page.goto(`${BASE}/index.html#${hash}`);
  await settle();
};

await go("/app");
await shot("01-home");

await go("/app/request/lawn-mowing");
await shot("02-lawn-mowing-request");
const size = page.getByLabel(/lawn size/i).first();
if (await size.count()) {
  await size.fill("2000");
  const front = page.getByRole("button", { name: /front yard/i }).first();
  if (await front.count()) await front.click().catch(() => {});
  await settle();
}
const total = page.getByText(/Estimated total/i).first();
if (await total.count()) {
  await total.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 200));
  await settle();
  await shot("03-lawn-mowing-price");
}

await go("/app/request/tree-trimming");
await shot("04-tree-trimming-request");

const email = process.env.IGG_REVIEW_EMAIL;
const password = process.env.IGG_REVIEW_PASSWORD;
if (email && password) {
  await go("/login");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.locator("#password").press("Enter");
  await page.waitForURL(/#\/app/, { timeout: 20000 }).catch(() => {});
  await settle();
  await go("/app/jobs");
  await shot("05-my-jobs");
  const job = page.locator('a[href*="/app/jobs/"]').first();
  if (await job.count()) {
    await job.click();
    await settle();
    await shot("06-job-detail");
    const msgs = page.getByText(/Messages/i).first();
    if (await msgs.count()) {
      await msgs.scrollIntoViewIfNeeded();
      await settle();
      await shot("07-job-messages");
    }
  }
} else {
  console.log("No demo account secrets, skipped signed-in screens.");
}

await browser.close();
