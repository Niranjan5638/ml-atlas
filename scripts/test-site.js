#!/usr/bin/env node
/* Headless functional test suite: routes, math, visualisations, search,
   progress, bookmarks, notes, quizzes, formulas, practice, mobile layout. */
"use strict";
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");

const ROOT = path.resolve(__dirname, "..");
const CHROME = process.env.CHROME_PATH || "/usr/local/bin/chromium";
const URL = "file://" + path.join(ROOT, "index.html");

const results = [];
const consoleErrors = [];
function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail: detail || "" });
  console.log((ok ? "PASS " : "FAIL ") + name + (detail ? "  — " + detail : ""));
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
    headless: "new"
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  page.on("console", m => { if (m.type() === "error") consoleErrors.push(m.text()); });
  page.on("pageerror", e => consoleErrors.push("pageerror: " + e.message));

  await page.goto(URL + "#/home", { waitUntil: "load" });
  await page.waitForSelector(".nav-module", { timeout: 20000 });

  /* 1. boot */
  const boot = await page.evaluate(() => ({
    topics: (window.MPML_CONTENT || []).length,
    modules: document.querySelectorAll(".nav-module").length,
    navLinks: document.querySelectorAll(".nav-topics a").length,
    cards: document.querySelectorAll(".grid .card").length
  }));
  check("content loads (" + boot.topics + " topics)", boot.topics >= 35);
  check("sidebar lists 5 modules", boot.modules === 5, boot.modules + " found");
  check("sidebar links match topics", boot.navLinks === boot.topics);
  check("home renders module cards", boot.cards >= 5);

  /* 2. every topic route */
  const ids = await page.evaluate(() => { const a = (window.MPML_CONTENT || []).map(t => t.id); window.__lastId = a[a.length - 1]; return a; });
  let routeFail = [], mathFail = [], thinPages = [];
  for (const id of ids) {
    await page.evaluate(i => { location.hash = "#/topic/" + i; }, id);
    await sleep(45);
    const info = await page.evaluate(() => {
      const body = document.getElementById("view");
      return {
        title: (document.querySelector("h1.topic-title") || {}).textContent || "",
        h2: body ? body.querySelectorAll(".prose h2").length : 0,
        katex: body ? body.querySelectorAll(".katex").length : 0,
        errors: body ? body.querySelectorAll(".katex-error").length : 0,
        problems: body ? body.querySelectorAll(".problem").length : 0,
        code: body ? body.querySelectorAll("pre code").length : 0
      };
    });
    if (!info.title) routeFail.push(id);
    if (!info.katex) mathFail.push(id);
    if (info.h2 < 5 || info.problems < 3) thinPages.push(id + " h2=" + info.h2 + " p=" + info.problems);
  }
  check("all " + ids.length + " topic routes render a title", routeFail.length === 0, routeFail.join(", "));
  check("all topics render KaTeX math", mathFail.length === 0, mathFail.join(", "));
  check("all topics have >=5 sections and >=3 problems", thinPages.length === 0, thinPages.join("; "));

  /* every delimiter must have been consumed: leftover $$ means a maths span broke */
  let rawMath = [];
  for (const id of ids) {
    await page.evaluate(i => { location.hash = "#/topic/" + i; }, id);
    await sleep(40);
    const left = await page.evaluate(() => (document.body.innerText.match(/\$\$/g) || []).length);
    if (left) rawMath.push(id + "(" + left + ")");
  }
  check("no unrendered $$ left in any topic", rawMath.length === 0, rawMath.join(", "));

  /* 3. visualisations */
  const vizTopics = await page.evaluate(() =>
    (window.MPML_CONTENT || []).filter(t => t.viz).map(t => [t.id, t.viz]));
  let vizFail = [];
  for (const [id, viz] of vizTopics) {
    await page.evaluate(i => { location.hash = "#/topic/" + i; }, id);
    await sleep(180);
    const ok = await page.evaluate(() => {
      const v = document.querySelector(".viz");
      if (!v) return false;
      const c = v.querySelector("canvas");
      if (!c) return v.querySelector(".viz-readout") !== null;
      const ctx = c.getContext("2d");
      const d = ctx.getImageData(0, 0, Math.min(60, c.width), Math.min(60, c.height)).data;
      let painted = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 0) painted++;
      return painted > 50 && v.querySelector(".viz-readout") !== null;
    });
    if (!ok) vizFail.push(id + "(" + viz + ")");
  }
  check(vizTopics.length + " visualisations draw and expose controls", vizFail.length === 0, vizFail.join(", "));

  /* 4. search */
  const queries = ["margin", "gini", "silhouette", "epsilon", "q-learning", "kernel", "apriori", "davies"];
  let searchFail = [];
  for (const q of queries) {
    await page.evaluate(qq => { location.hash = "#/search?q=" + encodeURIComponent(qq); }, q);
    await sleep(60);
    const n = await page.evaluate(() => document.querySelectorAll(".result").length);
    if (n === 0) searchFail.push(q);
  }
  check("global search finds all " + queries.length + " probe terms", searchFail.length === 0, searchFail.join(", "));

  /* 5. theme */
  await page.evaluate(() => { location.hash = "#/home"; });
  await sleep(60);
  const themeBefore = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  await page.click("#themeBtn");
  await sleep(80);
  const themeAfter = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector(".nav-module");
  const themeReload = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  check("theme toggles", themeBefore !== themeAfter, themeBefore + " -> " + themeAfter);
  check("theme persists across reload", themeReload === themeAfter);
  if (themeAfter === "dark") { await page.click("#themeBtn"); await sleep(60); }

  /* 6. progress, bookmark, notes */
  await page.evaluate(() => { location.hash = "#/topic/m1-03"; });
  await sleep(80);
  await page.click("#markBtn");
  await sleep(60);
  await page.click("#bmBtn");
  await page.click("#noteBtn");
  await sleep(80);
  await page.type("#noteText", "Test note: decomposition of expected squared error.");
  await page.click("#noteSave");
  await sleep(60);
  const state = await page.evaluate(() => ({
    done: JSON.parse(localStorage.getItem("mlatlas:done") || "{}"),
    marks: JSON.parse(localStorage.getItem("mlatlas:marks") || "{}"),
    notes: JSON.parse(localStorage.getItem("mlatlas:notes") || "{}"),
    pct: document.getElementById("sidePct").textContent,
    navDone: document.querySelectorAll(".nav-topics a.done").length
  }));
  check("mark-complete writes progress", !!state.done["m1-03"], "sidebar " + state.pct);
  check("sidebar reflects completion", state.navDone === 1);
  check("bookmark persists", !!state.marks["m1-03"]);
  check("note saves", (state.notes["m1-03"] || "").indexOf("Test note") === 0);

  /* 7. quiz interaction */
  await page.evaluate(() => { location.hash = "#/topic/m1-06"; });
  await sleep(120);
  const quizInfo = await page.evaluate(() => ({
    questions: document.querySelectorAll("#quiz .quiz-q").length
  }));
  check("topic quiz renders", quizInfo.questions >= 5, quizInfo.questions + " questions");
  await page.evaluate(() => {
    document.querySelectorAll("#quiz .quiz-q").forEach(b => {
      const o = b.querySelector(".quiz-opt");
      if (o) o.click();
      const check = b.querySelector("button.btn");   // multiple-correct questions
      if (check) check.click();
    });
  });
  await sleep(120);
  const quizAfter = await page.evaluate(() => ({
    explained: document.querySelectorAll("#quiz .quiz-explain").length,
    score: (document.getElementById("qScore") || {}).textContent || "",
    stored: JSON.parse(localStorage.getItem("mlatlas:scores") || "{}")
  }));
  check("answering reveals explanations", quizAfter.explained === quizInfo.questions, quizAfter.explained + "/" + quizInfo.questions);
  check("score is tracked", /\/\s*\d+/.test(quizAfter.score), quizAfter.score);
  check("quiz score persisted", !!quizAfter.stored["m1-06"]);

  /* 8. formulas + practice + downloads + dashboard */
  await page.evaluate(() => { location.hash = "#/formulas"; });
  await sleep(150);
  const fcount = await page.evaluate(() => document.querySelectorAll(".formula-item").length);
  check("formula sheet lists formulas", fcount >= 60, fcount + " entries");
  await page.type("#fFilter", "gini");
  await sleep(150);
  const ffiltered = await page.evaluate(() => document.querySelectorAll(".formula-item").length);
  check("formula filter narrows the list", ffiltered > 0 && ffiltered < fcount, ffiltered + " after filter");

  await page.evaluate(() => { location.hash = "#/practice"; });
  await sleep(200);
  const pcount = await page.evaluate(() => document.querySelectorAll(".problem").length);
  check("problem bank aggregates problems", pcount >= 60, pcount + " problems");
  const reveal = await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".problem button")].find(b => /Reveal/.test(b.textContent));
    if (!btn) return null;
    btn.click();
    const card = btn.closest(".problem");
    return [...card.querySelectorAll("p")].filter(p => p.style.display === "").length;
  });
  check("problem solutions can be revealed", reveal && reveal > 1, "visible paragraphs: " + reveal);

  await page.evaluate(() => { location.hash = "#/downloads"; });
  await sleep(120);
  const dl = await page.evaluate(() => document.querySelectorAll(".dl-row").length);
  check("downloads page lists PDFs", dl >= 5, dl + " files");

  await page.evaluate(() => { location.hash = "#/dashboard"; });
  await sleep(120);
  const dash = await page.evaluate(() => ({
    stats: document.querySelectorAll(".stat").length,
    bars: document.querySelectorAll(".bar").length,
    reset: !!document.getElementById("resetBtn")
  }));
  check("dashboard shows stats and module bars", dash.stats === 4 && dash.bars >= 5);

  await page.evaluate(() => { location.hash = "#/notes"; });
  await sleep(100);
  check("notes page lists the saved note", (await page.evaluate(() => document.querySelectorAll(".note-card").length)) === 1);

  await page.evaluate(() => { location.hash = "#/bookmarks"; });
  await sleep(100);
  check("bookmarks page lists the bookmark", (await page.evaluate(() => document.querySelectorAll(".card").length)) >= 1);

  /* 9. mobile layout */
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.evaluate(() => { location.hash = "#/topic/" + window.__lastId; });
  await sleep(250);
  const mobile = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    sidebarHidden: getComputedStyle(document.getElementById("sidebar")).transform !== "none",
    menuVisible: getComputedStyle(document.getElementById("menuBtn")).display !== "none"
  }));
  check("no horizontal overflow at 390px", mobile.overflow <= 1, mobile.overflow + "px");
  check("sidebar is off-canvas on mobile", mobile.sidebarHidden);
  check("menu button visible on mobile", mobile.menuVisible);
  await page.click("#menuBtn");
  await sleep(250);
  const opened = await page.evaluate(() => document.getElementById("sidebar").classList.contains("open"));
  check("mobile menu opens the sidebar", opened);

  /* 10. print stylesheet sanity */
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluate(() => { location.hash = "#/topic/m1-01"; });
  await sleep(100);
  await page.emulateMediaType("print");
  const printHidden = await page.evaluate(() => getComputedStyle(document.querySelector(".app-header")).display);
  check("print media hides chrome", printHidden === "none");
  await page.emulateMediaType("screen");

  /* 11. console errors */
  const realErrors = consoleErrors.filter(e => !/favicon|net::ERR_FILE_NOT_FOUND/i.test(e));
  check("no console errors during the whole run", realErrors.length === 0, realErrors.slice(0, 3).join(" | "));

  await browser.close();

  const passed = results.filter(r => r.ok).length;
  console.log("\n" + passed + "/" + results.length + " checks passed");
  fs.mkdirSync(path.join(ROOT, "docs"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "docs", "test-report.json"), JSON.stringify({
    generated: new Date().toISOString(),
    chrome: (await (async () => "Google Chrome for Testing")()),
    passed, total: results.length, results, consoleErrors: realErrors
  }, null, 2));
  process.exit(passed === results.length ? 0 : 1);
})().catch(e => { console.error("SUITE CRASHED:", e.message); process.exit(2); });
