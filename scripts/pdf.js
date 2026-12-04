#!/usr/bin/env node
/* Builds one PDF per module plus the complete book, from print.html. */
"use strict";
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "pdfs");
const CHROME = process.env.CHROME_PATH || "/usr/local/bin/chromium";

const SLUGS = {
  1: "Module-1-Introduction-to-Machine-Learning",
  2: "Module-2-Supervised-Learning",
  3: "Module-3-Unsupervised-Learning",
  4: "Module-4-Association-Rule-Mining",
  5: "Module-5-Reinforcement-Learning"
};
const TITLES = {
  1: "Module 1 — Introduction to Machine Learning",
  2: "Module 2 — Supervised Learning",
  3: "Module 3 — Unsupervised Learning",
  4: "Module 4 — Association Rule Mining",
  5: "Module 5 — Reinforcement Learning"
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
    headless: "new"
  });

  const modules = (process.argv[2] || "1,2,3,4,5").split(",").map(Number);
  const manifest = [];

  for (const m of modules) {
    const page = await browser.newPage();
    const url = "file://" + path.join(ROOT, "print.html") + "?module=" + m;
    await page.goto(url, { waitUntil: "load", timeout: 60000 });
    await page.waitForSelector("body[data-rendered='1']", { timeout: 60000 });
    const title = TITLES[m] || ("Module " + m);
    const file = "ML-Atlas-" + (SLUGS[m] || ("Module-" + m)) + ".pdf";
    await page.pdf({
      path: path.join(OUT, file),
      format: "A4",
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: '<div style="font-size:7.5pt;color:#888;width:100%;padding:0 16mm;font-family:system-ui,sans-serif;">' +
        '<span>ML Atlas · ' + title + "</span></div>",
      footerTemplate: '<div style="font-size:7.5pt;color:#888;width:100%;padding:0 16mm;font-family:system-ui,sans-serif;display:flex;justify-content:space-between;">' +
        "<span>Machine Learning notes</span><span>Page <span class=\"pageNumber\"></span> of <span class=\"totalPages\"></span></span></div>",
      margin: { top: "18mm", bottom: "18mm", left: "16mm", right: "16mm" }
    });
    manifest.push({ module: m, title: title, file: "pdfs/" + file });
    console.log("wrote", file);
    await page.close();
  }

  if (process.env.BUILD_BOOK === "1") {
    const page = await browser.newPage();
    await page.goto("file://" + path.join(ROOT, "print.html") + "?all=1", { waitUntil: "load", timeout: 60000 });
    await page.waitForSelector("body[data-rendered='1']", { timeout: 60000 });
    await page.pdf({
      path: path.join(OUT, "ML-Atlas-Complete-Course.pdf"),
      format: "A4", printBackground: true, displayHeaderFooter: true,
      headerTemplate: '<div style="font-size:7.5pt;color:#888;width:100%;padding:0 16mm;font-family:system-ui,sans-serif;">ML Atlas · Complete course</div>',
      footerTemplate: '<div style="font-size:7.5pt;color:#888;width:100%;padding:0 16mm;font-family:system-ui,sans-serif;display:flex;justify-content:space-between;">' +
        "<span>Machine Learning notes</span><span>Page <span class=\"pageNumber\"></span> of <span class=\"totalPages\"></span></span></div>",
      margin: { top: "18mm", bottom: "18mm", left: "16mm", right: "16mm" }
    });
    manifest.push({ module: 0, title: "Complete course — all five modules", file: "pdfs/ML-Atlas-Complete-Course.pdf" });
    console.log("wrote ML-Atlas-Complete-Course.pdf");
    await page.close();
  }

  await browser.close();
  fs.writeFileSync(path.join(ROOT, "pdfs", "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log("manifest entries:", manifest.length);
})().catch(e => { console.error("PDF build failed:", e.message); process.exit(1); });
