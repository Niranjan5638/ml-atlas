#!/usr/bin/env node
/* Renders one chunk of a module to PDF.
   Usage: node scripts/pdf-part.js <module> <fromOrder> <toOrder> <outFile> <cover 0|1>
   Chunking keeps each Chromium render small enough for a 2 GB container. */
"use strict";
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");

const ROOT = path.resolve(__dirname, "..");
const CHROME = process.env.CHROME_PATH || "/usr/local/bin/chromium";

const [mod, from, to, out, cover] = process.argv.slice(2);
if (!mod || !out) { console.error("usage: pdf-part.js <module> <from> <to> <out> <cover>"); process.exit(2); }

const TITLES = {
  1: "Module 1 — Introduction to Machine Learning",
  2: "Module 2 — Supervised Learning",
  3: "Module 3 — Unsupervised Learning",
  4: "Module 4 — Association Rule Mining",
  5: "Module 5 — Reinforcement Learning"
};

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--js-flags=--max-old-space-size=320"],
    headless: "new"
  });
  const page = await browser.newPage();
  const url = "file://" + path.join(ROOT, "print.html") +
    "?module=" + mod + "&from=" + from + "&to=" + to + "&cover=" + cover;
  await page.goto(url, { waitUntil: "load", timeout: 90000 });
  await page.waitForSelector("body[data-rendered='1']", { timeout: 90000 });
  await page.pdf({
    path: out,
    format: "A4",
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<div style="font-size:7.5pt;color:#888;width:100%;padding:0 16mm;font-family:system-ui,sans-serif;">ML Atlas · ' +
      (TITLES[mod] || "Machine Learning") + "</div>",
    footerTemplate: "<div></div>",
    margin: { top: "18mm", bottom: "18mm", left: "16mm", right: "16mm" }
  });
  await browser.close();
  console.log("part written:", out);
})().catch(e => { console.error("part failed:", e.message); process.exit(1); });
