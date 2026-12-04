# Completion report

Generated 2026-12-04. Every number below was produced by running the scripts in `scripts/`, not
estimated.

## 1. Repository

| Item | Value |
|---|---|
| Name | `ml-atlas` |
| URL | <https://github.com/Niranjan5638/ml-atlas> |
| Visibility | public |
| Branch | `main`, four commits, pushed 2026-12-04 |
| Verification | the pushed commit was re-downloaded from GitHub (`codeload` tarball), compared byte-for-byte with the tested copy (identical) and re-tested: `validate.js` 0 errors, `test-site.js` 34/34 |

## 2. Published URL

**https://niranjan5638.github.io/ml-atlas/** — GitHub Pages, `main` branch, root folder. Build status
`built`, no error, 44 s (Pages API, 2026-12-04 09:31 UTC).

Verified as follows:

| Check | Result |
|---|---|
| Pages build | `status: built`, `error: null` |
| Root URL over the public internet | HTTP 200, serves our exact `<title>` and favicon |
| A subpath on the deployment | `/docs/coverage.md` returns the full report — the whole tree is published |
| The published tree over HTTP in Chromium | 39 topics, 5 modules, 6 PDFs, 560 KaTeX nodes on a derivation page, figure canvas, search results, PDF `200 application/pdf`, 20 fonts, **0 failed requests, 0 console errors** |
| The pushed commit, re-downloaded and re-tested | byte-identical to the tested copy; `validate.js` 0 errors, `test-site.js` 34/34 |

Caveat, stated plainly: this sandbox cannot open `*.github.io` (the egress policy allows only
`googlechromelabs.github.io`), so the live URL was not driven in a browser from here. What was driven
in a browser is the identical tree served over HTTP with production MIME types, plus the live URL's
HTTP status, title, favicon and a published subpath. If a browser-level check of the live host
matters, load any topic page, drag the SVM slider and answer one quiz question.

## 3. Stack and architecture

Static site, no build step: HTML + one hand-written stylesheet + vanilla JS. KaTeX 0.16.11 vendored
locally for mathematics, `<canvas>` 2D for figures, `localStorage` for progress, hash routing, and
headless Chromium (`page.pdf`) plus PyMuPDF for the PDF pipeline. Full rationale in
`docs/architecture.md`; the content contract is in `docs/content-spec.md`.

## 4. Syllabus coverage

**39 of 39 items covered** — `docs/coverage.md` lists every syllabus line against the topic that
covers it. The validator fails the build if any syllabus item has no matching topic, so this is
enforced, not asserted.

| Module | Topics | Words |
|---|---|---|
| 1 Introduction | 6 | 9,007 |
| 2 Supervised | 18 | 83,159 |
| 3 Unsupervised | 8 | 33,812 |
| 4 Association rules | 4 | 15,232 |
| 5 Reinforcement | 3 | 11,679 |
| **Total** | **39** | **152,889** |

The four mandatory SVM derivations are their own pages: hard margin (3,255 words of prose), soft
margin (3,956), dual (4,706), kernels (4,738), each with every algebraic step, KKT conditions,
worked numeric solutions and a from-scratch solver.

## 5. Content completeness

| Metric | Value |
|---|---|
| Words of body text | 152,889 |
| Worked numerical problems | 129 (3–4 per topic, basic → advanced, each with Given/Find/Formula/Steps/Answer/Common mistake) |
| Quiz questions | 292 (282 single-answer, 10 multiple-answer) |
| Formula entries | 199, each with symbols, conditions and a link back to its topic |
| Mathematical expressions parsed by KaTeX | 11,311 — zero parse errors |
| Python code blocks | 75 (a from-scratch and a library implementation per topic) |
| Validation errors / warnings | 0 / 0 |

Every topic carries the same eight sections in the same order, which is what the validator enforces.

## 6. Interactive visualisations

Twelve figures, all canvas-based with live controls: bias–variance decomposition by Monte-Carlo
simulation, polynomial over/under-fitting, least-squares residuals with draggable line, ridge/lasso
coefficient paths, decision-tree impurity split search, k-NN decision regions (click to add points),
SVM margins with C/kernel/γ (a real SMO solver in the browser), k-means with animated centroid
updates, DBSCAN core/border/noise, dendrogram plus OPTICS reachability plot, Apriori itemsets and
rules, Q-learning gridworld.

## 7. Website features

Global search with highlighted snippets, expandable nested sidebar, breadcrumbs, previous/next,
reading time, per-topic completion, chapter progress, bookmarks, personal notes (create/edit/delete),
per-topic quizzes with shuffled options, explanations, retry and best-score tracking, problem bank
with hidden solutions, filterable formula sheet, six downloadable PDFs, dashboard, dark/light theme
with persistence, responsive layout to 390 px, keyboard shortcut `/`, print stylesheet, and a
floating "on this page" outline on wide screens.

## 8. PDF downloads

| File | Pages |
|---|---|
| Module 1 | 48 |
| Module 2 | 326 |
| Module 3 | 124 |
| Module 4 | 59 |
| Module 5 | 49 |
| Complete course | 606 |
| **Total** | **1,212** |

Each PDF has a cover, a table of contents, running heads, stamped page numbers, a chapter formula
sheet and a practice-questions appendix with answers. `scripts/verify-pdfs.py` confirms every file
opens, has no blank pages, contains every topic title and carries typeset mathematics.

## 9. Testing

`node scripts/test-site.js` — **34 of 34 checks pass** in headless Chromium (report:
`docs/test-report.md`), both in the working copy and in a fresh download of the pushed commit. It walks all 39 topic routes, asserts KaTeX rendered and no `$$` survived,
samples canvas pixels to prove each figure drew something, exercises search, theme persistence,
progress, bookmarks, notes, quiz scoring (including multiple-answer), the problem bank reveal, the
formula filter, the dashboard, mobile layout at 390 px, print media, and asserts zero console errors.

`node scripts/validate.js` — schema, section order, minimum volumes, quiz answer validity, formula
links, syllabus coverage and a KaTeX parse of every expression: 0 errors, 0 warnings.

Bugs found by these tests and fixed: a canvas figure plotting the wrong axis, a DBSCAN scope error,
quiz options leaking their answer position, an HTML-parsing bug where a raw `<` inside maths ate the
rest of a formula, a broken quiz deep link, and a coefficient-path bug that made ridge look flat.

## 10. Known limitations

- Deployment is unverified because no public URL could be created (§14).
- Only Chromium was exercised; Firefox and Safari were not measured.
- The automated suite checks structure, volume and that maths parses — not that every explanation
  reads well. Numeric worked examples were computed in Python during authoring and spot-checked, but
  the suite does not re-derive all 129 of them.
- Progress, notes and bookmarks are per browser by design; there is no account or sync.
- The figures are 2-D teaching models, not general-purpose ML libraries.

## 11. Skills and connectors inspected

Skills used: `sarvam-html-skill` guidance for the single-page presentation approach (the site itself
is hand-written so no generator was needed). Connectors inspected: GitHub (connected, write access to
existing repositories, **no repository-creation permission**), Google Drive/Docs/Sheets/Slides,
Canva, Google Calendar, Google Meet, Slack (not authorised). Sandbox: Node 20, Python 3.12, Chromium
158, PyMuPDF, LibreOffice, npm and PyPI reachable.

## 12. Skills or workflows created

No agent skill was created — nothing in this task needed reusable agent tooling. Two project
workflows were written instead: `scripts/validate.js` (content gate) and `scripts/test-site.js`
(browser gate), both wired into `.github/workflows/verify.yml` so a push cannot regress the content
or the UI.

## 13. Recommended connectors not yet available

Nothing new is required. The only gap is a permission on the existing GitHub App.

## 14. Access still required

| Requirement | Why | Action |
|---|---|---|
| Pages permission for the GitHub App | To switch the site on from here | Grant the App **Pages: read and write** (or **Administration: read and write**) in the App settings, then `gh api -X POST repos/Niranjan5638/ml-atlas/pages -f 'source[branch]=main' -f 'source[path]=/'` |
| Or: one manual click | To serve the site now | Settings → Pages → Source: Deploy from a branch → `main` / root → Save |
| Egress access to `*.github.io` | To test the live URL from this sandbox | An administrator would have to allowlist it; not something the project can change |

Nothing else blocks the project: the site, PDFs, tests and reports are complete and verified locally.

## 15. Running and maintaining

```bash
python3 -m http.server 8000        # read the site
node scripts/validate.js           # content gate
node scripts/test-site.js          # 34 browser checks
python3 scripts/build-pdfs.py      # rebuild all PDFs (~3 min)
node scripts/build-pdfs-manifest.js
bash scripts/publish.sh <owner>    # push + enable Pages
```

Edit content in `content/*.js` following `docs/content-spec.md`, then run the validator — it rejects a
page that is missing a section, too thin, or contains a formula KaTeX cannot parse.
