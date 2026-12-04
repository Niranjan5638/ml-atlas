#!/usr/bin/env node
/* Content validator: schema, syllabus coverage, KaTeX parse test, quiz sanity. */
"use strict";
const fs = require("fs");
const path = require("path");
const katex = require("katex");

const ROOT = path.resolve(__dirname, "..");
const FILES = ["m1.js", "m2a.js", "m2b.js", "m2c.js", "m2d.js", "m2e.js", "m3.js", "m45.js"];

global.window = {};
const errors = [];
const warns = [];

for (const f of FILES) {
  const p = path.join(ROOT, "content", f);
  if (!fs.existsSync(p)) { errors.push(`MISSING FILE content/${f}`); continue; }
  try {
    const code = fs.readFileSync(p, "utf8");
    new Function(code)();
  } catch (e) {
    errors.push(`content/${f}: JS evaluation failed — ${e.message}`);
  }
}

try { new Function(fs.readFileSync(path.join(ROOT, "content/quiz-multi.js"), "utf8"))(); }
catch (e) { errors.push("quiz-multi.js failed: " + e.message); }

// run the same normalisation the browser applies, so validation matches rendering
try { new Function(fs.readFileSync(path.join(ROOT, "assets/js/normalize.js"), "utf8"))(); }
catch (e) { errors.push("normalize.js failed: " + e.message); }

const C = global.window.MPML_CONTENT || [];
if (!C.length) { console.log("FATAL: no content loaded"); process.exit(1); }

const seen = new Set();
const h2Need = [
  ["Conceptual Foundation", /conceptual foundation/i],
  ["Mathematical Foundation", /mathematical foundation/i],
  ["Advantages", /advantages/i],
  ["Worked Numerical Problems", /worked numerical problems/i],
  ["Python Implementation", /python implementation/i],
  ["Exam and Interview Preparation", /exam|interview/i]
];

function textOf(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#\d+;/g, " ")
    .replace(/\s+/g, " ").trim();
}

let totalWords = 0, totalProblems = 0, totalQuiz = 0, totalFormulas = 0, mathExpr = 0;

for (const t of C) {
  const tag = t.id || "(no id)";
  for (const k of ["id", "module", "title", "order", "body"]) {
    if (t[k] === undefined || t[k] === "") errors.push(`${tag}: missing field "${k}"`);
  }
  if (seen.has(t.id)) errors.push(`${tag}: duplicate id`);
  seen.add(t.id);

  const body = String(t.body || "");
  if (/\[cite:/.test(body)) errors.push(`${tag}: contains a [cite:...] marker`);
  if (/<script/i.test(body)) errors.push(`${tag}: contains a <script> tag`);
  if (/\son[a-z]+\s*=/i.test(body.replace(/<pre[\s\S]*?<\/pre>/g, "").replace(/<code[\s\S]*?<\/code>/g, ""))) {
    warns.push(`${tag}: inline event handler attribute`);
  }

  // required sections
  for (const [label, re] of h2Need) {
    if (!re.test(body)) errors.push(`${tag}: missing required section "${label}"`);
  }

  // words
  const w = textOf(body).split(/\s+/).filter(Boolean).length;
  totalWords += w;
  if (w < 700) errors.push(`${tag}: only ${w} words of body text (minimum 700)`);
  else if (w < 1100) warns.push(`${tag}: ${w} words (below the 1,100 target)`);

  // problems
  const probs = (body.match(/class="problem"/g) || []).length;
  totalProblems += probs;
  if (probs < 3) errors.push(`${tag}: ${probs} worked problems (minimum 3)`);
  if (probs >= 3 && !/p-note/.test(body)) warns.push(`${tag}: no "common mistake" notes`);

  // python
  const py = (body.match(/class="lang-python"/g) || []).length;
  if (py < 1) errors.push(`${tag}: no python code block`);

  // math: balanced delimiters and KaTeX parse
  const dollars = (body.match(/\$/g) || []).length;
  if (dollars % 2 !== 0) errors.push(`${tag}: odd number of $ delimiters (${dollars})`);
  const displays = body.match(/\$\$([\s\S]+?)\$\$/g) || [];
  const rest = body.replace(/\$\$[\s\S]+?\$\$/g, " ");
  const inlines = rest.match(/\$([^$\n]{1,400}?)\$/g) || [];
  const check = (raw, display) => {
    const tex = raw.replace(/^\$\$?/, "").replace(/\$\$?$/, "").trim();
    if (!tex) return;
    mathExpr++;
    try {
      katex.renderToString(tex, { throwOnError: true, displayMode: display, strict: "ignore" });
    } catch (e) {
      errors.push(`${tag}: KaTeX error "${e.message.split("\n")[0]}" in: ${tex.slice(0, 90)}`);
    }
  };
  displays.forEach(m => check(m, true));
  inlines.forEach(m => check(m, false));

  // quiz
  const qs = t.quiz || [];
  totalQuiz += qs.length;
  if (qs.length < 5) errors.push(`${tag}: ${qs.length} quiz questions (minimum 5)`);
  qs.forEach((q, i) => {
    const where = `${tag} quiz[${i + 1}]`;
    if (!q.q) errors.push(`${where}: no question text`);
    if (!Array.isArray(q.options) || q.options.length < 2) errors.push(`${where}: fewer than 2 options`);
    if (q.answer === undefined) errors.push(`${where}: no answer`);
    const idx = Array.isArray(q.answer) ? q.answer : [q.answer];
    idx.forEach(a => { if (!(a >= 0 && a < (q.options || []).length)) errors.push(`${where}: answer index ${a} out of range`); });
    if (!q.explain || q.explain.length < 20) errors.push(`${where}: explanation missing or too short`);
    if (["basic", "intermediate", "advanced"].indexOf(q.level) === -1) warns.push(`${where}: level "${q.level}"`);
  });

  // formulas
  const fs2 = t.formulas || [];
  totalFormulas += fs2.length;
  if (fs2.length < 2) warns.push(`${tag}: only ${fs2.length} formula entries`);
  fs2.forEach((f, i) => {
    if (!f.name || !f.tex) errors.push(`${tag} formula[${i + 1}]: missing name or tex`);
    if (!f.vars) warns.push(`${tag} formula[${i + 1}]: no variable definitions`);
    try {
      katex.renderToString(String(f.tex), { throwOnError: true, displayMode: true, strict: "ignore" });
      mathExpr++;
    } catch (e) {
      errors.push(`${tag} formula[${i + 1}]: KaTeX error "${e.message.split("\n")[0]}"`);
    }
    if (f.topic && f.topic !== t.id && !C.some(x => x.id === f.topic)) {
      warns.push(`${tag} formula[${i + 1}]: topic link ${f.topic} does not exist`);
    }
  });

  // viz id must exist in the renderer
  if (t.viz) {
    const vizSrc = fs.readFileSync(path.join(ROOT, "assets/js/viz.js"), "utf8");
    if (vizSrc.indexOf('V["' + t.viz + '"]') === -1) errors.push(`${tag}: viz "${t.viz}" is not implemented in viz.js`);
  }
}

/* ---------------- syllabus coverage ---------------- */
const SYLLABUS = [
  [1, "Introduction to Machine Learning", /introduction to machine learning/i],
  [1, "Types of Machine Learning", /types of machine learning/i],
  [1, "Bias-Variance Trade-Off", /bias.variance/i],
  [1, "Overfitting", /^overfitting$/i],
  [1, "Underfitting", /^underfitting$/i],
  [1, "Regularization", /regulariz/i],
  [2, "Introduction to Supervised Learning", /introduction to supervised/i],
  [2, "Types of Supervised Learning", /types of supervised/i],
  [2, "Regression", /^regression$/i],
  [2, "Types of Regression", /types of regression/i],
  [2, "Regression Evaluation Metrics", /regression evaluation metrics/i],
  [2, "Classification", /^classification$/i],
  [2, "Types of Classification", /types of classification/i],
  [2, "Naive Bayes", /naive bayes/i],
  [2, "Decision Trees", /^decision trees?$/i],
  [2, "Gini Index Classifier", /gini/i],
  [2, "K-Nearest Neighbours", /nearest neighbo/i],
  [2, "Support Vector Machines", /support vector machine/i],
  [2, "Soft-Margin SVM", /soft.margin/i],
  [2, "Hard-Margin SVM", /hard.margin/i],
  [2, "Dual Formulation", /dual formulation/i],
  [2, "Kernel-Based SVM", /kernel/i],
  [2, "Confusion Matrix", /confusion matrix/i],
  [2, "Classification Metrics", /classification evaluation metrics/i],
  [3, "Introduction to Unsupervised Learning", /introduction to unsupervised/i],
  [3, "Types of Unsupervised Learning", /types of unsupervised/i],
  [3, "Clustering", /^clustering$/i],
  [3, "K-Means Clustering", /k.means/i],
  [3, "DBSCAN", /dbscan/i],
  [3, "OPTICS", /optics/i],
  [3, "Hierarchical Clustering", /hierarchical clustering/i],
  [3, "Dunn / Silhouette / Davies-Bouldin", /silhouette|davies|dunn/i],
  [4, "Introduction to Association Rule Mining", /introduction to association/i],
  [4, "Apriori Algorithm", /apriori/i],
  [4, "ECLAT Algorithm", /eclat/i],
  [4, "Association Rule Metrics", /association rule evaluation|rule evaluation metrics/i],
  [5, "Introduction to Reinforcement Learning", /introduction to reinforcement/i],
  [5, "Types of Reinforcement Learning", /types of reinforcement/i],
  [5, "RL Evaluation Metrics", /reinforcement learning evaluation/i]
];

const missing = [];
for (const [mod, name, re] of SYLLABUS) {
  const hit = C.some(t => t.module === mod && (re.test(t.title) || re.test(t.subtitle || "")));
  if (!hit) missing.push(`Module ${mod}: ${name}`);
}
if (missing.length) errors.push("SYLLABUS GAPS:\n   - " + missing.join("\n   - "));

/* ---------------- report ---------------- */
const byModule = {};
C.forEach(t => {
  byModule[t.module] = byModule[t.module] || { n: 0, words: 0 };
  byModule[t.module].n++;
  byModule[t.module].words += textOf(String(t.body || "")).split(/\s+/).filter(Boolean).length;
});

console.log("=== CONTENT REPORT ===");
console.log(`topics: ${C.length}   words: ${totalWords.toLocaleString()}   problems: ${totalProblems}   quiz MCQs: ${totalQuiz}   formulas: ${totalFormulas}   math expressions parsed: ${mathExpr}`);
Object.keys(byModule).sort().forEach(m => {
  console.log(`  module ${m}: ${byModule[m].n} topics, ${byModule[m].words.toLocaleString()} words`);
});
console.log(`\nerrors: ${errors.length}   warnings: ${warns.length}`);
errors.slice(0, 60).forEach(e => console.log("  ERROR " + e));
warns.slice(0, 25).forEach(w => console.log("  warn  " + w));
if (warns.length > 25) console.log(`  … ${warns.length - 25} more warnings`);

fs.writeFileSync(path.join(ROOT, "docs", "content-report.json"), JSON.stringify({
  generated: new Date().toISOString(), topics: C.length, words: totalWords,
  problems: totalProblems, quiz: totalQuiz, formulas: totalFormulas, mathExpr,
  byModule, errors, warnings: warns,
  coverage: SYLLABUS.map(([m, n]) => ({ module: m, topic: n, present: !missing.some(x => x.includes(n)) }))
}, null, 2));

process.exit(errors.length ? 1 : 0);
