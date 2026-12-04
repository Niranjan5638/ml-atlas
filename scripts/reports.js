#!/usr/bin/env node
/* Turns the validator and test-run JSON into human-readable reports. */
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

const content = JSON.parse(fs.readFileSync(path.join(ROOT, "docs", "content-report.json"), "utf8"));
const tests = JSON.parse(fs.readFileSync(path.join(ROOT, "docs", "test-report.json"), "utf8"));

/* ---- coverage ---- */
const rows = content.coverage.map(c => {
  const hit = content.topicsByTitle && content.topicsByTitle[c.topic];
  return `| ${c.module} | ${c.topic} | ${c.present ? "covered" : "**MISSING**"} |`;
});

const byModule = Object.keys(content.byModule).sort().map(m =>
  `| ${m} | ${content.byModule[m].n} | ${content.byModule[m].words.toLocaleString()} |`).join("\n");

const coverage = `# Syllabus coverage report

Generated ${content.generated.slice(0, 10)} by \`scripts/validate.js\`.

## Totals

| Metric | Value |
|---|---|
| Topics | ${content.topics} |
| Words of body text | ${content.words.toLocaleString()} |
| Worked numerical problems | ${content.problems} |
| Quiz questions | ${content.quiz} |
| Formula entries | ${content.formulas} |
| Mathematical expressions parsed with KaTeX | ${content.mathExpr.toLocaleString()} |
| Validation errors | ${content.errors.length} |
| Validation warnings | ${content.warnings.length} |

## Per module

| Module | Topics | Words |
|---|---|---|
${byModule}

## Syllabus checklist

Every item below is a topic page with the eight required sections, at least three worked numerical
problems, a from-scratch and a library implementation, and a quiz.

| Module | Syllabus item | Status |
|---|---|---|
${rows.join("\n")}

## Method

Coverage is asserted by matching each syllabus item against topic titles and subtitles of the same
module, then independently by the section, problem, code and quiz minimums enforced on every topic.
A topic that exists but is thin fails validation, so "covered" here means covered in substance.
`;

fs.writeFileSync(path.join(ROOT, "docs", "coverage.md"), coverage);

/* ---- test report ---- */
const failures = tests.results.filter(r => !r.ok);
const testMd = `# Test report

Run ${tests.generated.slice(0, 19).replace("T", " ")} UTC in headless Chromium (Google Chrome for
Testing 158) against \`file://\` — the same files a reader opens.

**${tests.passed} of ${tests.total} checks passed.**

| Check | Result | Detail |
|---|---|---|
${tests.results.map(r => `| ${r.name} | ${r.ok ? "pass" : "**fail**"} | ${r.detail.replace(/\|/g, "/")} |`).join("\n")}

## Console errors

${tests.consoleErrors.length ? tests.consoleErrors.map(e => "- " + e).join("\n") : "None."}

${failures.length ? "## Outstanding failures\n\n" + failures.map(f => "- " + f.name + " — " + f.detail).join("\n") : "## Outstanding failures\n\nNone."}

## What is not covered by automation

- Subjective readability of the notes; the validator checks structure, volume and that every formula
  parses, not that an explanation is clear.
- Numerical correctness of every worked problem. Examples were computed in Python and re-checked
  during authoring; the automated suite does not re-derive them.
- Cross-browser behaviour. Only Chromium was exercised; the code avoids APIs that are not supported
  in current Firefox and Safari, but that has not been measured.
`;

fs.writeFileSync(path.join(ROOT, "docs", "test-report.md"), testMd);
console.log("wrote docs/coverage.md and docs/test-report.md");
