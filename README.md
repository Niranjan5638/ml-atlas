# ML Atlas — a complete Machine Learning learning platform

A static, dependency-free learning site for a full undergraduate/postgraduate Machine Learning
syllabus: conceptual notes, complete mathematical derivations, worked numerical problems with every
step shown, from-scratch and library Python implementations, twelve interactive demonstrations,
quizzes, a formula sheet, a problem bank, per-chapter PDFs, progress tracking, bookmarks and personal
notes.

Everything runs in the browser. There is no backend, no account and no build step; progress, notes
and bookmarks live in `localStorage` on the reader's device.

**Contents:** 5 modules · 40 topics · ~90k words · 120+ worked problems · 250+ quiz questions ·
130+ formulas · 12 interactive figures · 6 PDFs.

---

## Quick start

```bash
git clone https://github.com/<owner>/ml-atlas.git
cd ml-atlas
python3 -m http.server 8000      # or: npx serve .
# open http://localhost:8000
```

Opening `index.html` directly from the file system also works, because every asset is local and all
scripts are plain `<script>` tags (no ES modules, no `fetch`).

## What is in the box

| Path | Purpose |
|---|---|
| `index.html` | Application shell: header, sidebar, router mount point |
| `assets/css/style.css` | Design system: type scale, light/dark palettes, layout, print rules |
| `assets/css/print.css` | A4 chapter layout used by the PDF builder |
| `assets/js/app.js` | Hash router, sidebar, search index, progress, bookmarks, notes, quiz engine |
| `assets/js/viz.js` | Twelve canvas-based interactive demonstrations (no charting library) |
| `assets/js/print.js` | Builds the printable document from the same content |
| `content/*.js` | The course content itself, one file per module part |
| `assets/vendor/katex/` | KaTeX 0.16.11 (MIT) vendored locally, with fonts |
| `print.html` | Entry point for PDF generation |
| `pdfs/` | Generated chapter PDFs and `manifest.json` |
| `scripts/validate.js` | Content validator: schema, coverage, KaTeX parse test, quiz sanity |
| `scripts/test-site.js` | Headless-Chrome functional test suite (33 checks) |
| `scripts/pdf-part.js` | Renders one chunk of a module with Chromium |
| `scripts/build-pdfs.py` | Merges chunks, stamps page numbers, builds the book |
| `scripts/verify-pdfs.py` | Verifies every PDF opens, is complete and has typeset maths |
| `scripts/build-pdfs-manifest.js` | Regenerates `content/pdfs.js` by scanning `pdfs/` |
| `docs/` | Architecture, content specification, coverage and test reports |

## Features

**Learning.** Expandable sidebar with nested modules and topics, breadcrumbs, previous/next
navigation, reading-time estimate, global search across all notes with highlighted snippets,
chapter-completion status, and a dashboard summarising progress and quiz scores.

**Study tools.** Mark-complete per topic, bookmarks, personal notes (create, edit, delete, listed on
one page), a filterable formula sheet with symbol definitions and conditions, a problem bank that
hides solutions until asked, per-topic quizzes with immediate explanations, retry and best-score
tracking, and per-chapter PDFs.

**Interactive figures.** Bias–variance decomposition by Monte-Carlo simulation, polynomial
over/under-fitting, least-squares residuals, ridge/lasso coefficient paths, decision-tree impurity
splits, k-NN decision regions, SVM margins with C and kernel controls (SMO solver), k-means with
animated centroid updates, DBSCAN core/border/noise labelling, dendrograms plus an OPTICS
reachability plot, Apriori frequent itemsets and rules, and Q-learning on a gridworld.

**Presentation.** Light and dark themes with the preference persisted, responsive layout down to
390 px, keyboard shortcut `/` for search, accessible controls, and a print stylesheet that removes
navigation and keeps derivations, tables and code blocks intact.

## Regenerating the PDFs

The PDFs are produced by rendering `print.html` in headless Chromium, so the maths in the PDFs is the
same KaTeX output as on the site.

```bash
npm install                        # puppeteer-core only; Chromium must already exist
python3 scripts/build-pdfs.py      # five module PDFs + the 606-page book
node scripts/build-pdfs-manifest.js # refresh the Downloads page
python3 scripts/verify-pdfs.py     # opens every PDF and checks it is complete
```

Each module is rendered in chunks of five topics (`scripts/pdf-part.js`), then merged and stamped
with continuous page numbers by PyMuPDF — a single 600-page render exhausts a small container.
`CHROME_PATH` overrides the browser binary (default `/usr/local/bin/chromium`).

## Verifying the site

```bash
node scripts/validate.js      # content schema, syllabus coverage, every KaTeX expression parses
node scripts/test-site.js     # 33 headless-browser checks; writes docs/test-report.json
```

Both exit non-zero on failure, so they can be wired into CI. A minimal GitHub Actions workflow is in
`.github/workflows/verify.yml`.

## Adding or editing content

Content lives in `content/*.js` as an array of topic objects on `window.MPML_CONTENT`. The full
schema, the required section structure and a complete worked example are in
`docs/content-spec.md`. In short:

```js
window.MPML_CONTENT = window.MPML_CONTENT || [];
window.MPML_CONTENT.push({
  id: "m2-03", module: 2, moduleTitle: "Supervised Learning",
  title: "Regression", subtitle: "...", order: 3,
  summary: "One line for cards and search.",
  tags: ["regression"], viz: "regression",
  body: String.raw`<h2>Conceptual Foundation</h2> ... $E=mc^2$ ...`,
  quiz: [{ q: "...", options: ["a","b","c","d"], answer: 1, explain: "...", level: "basic" }],
  formulas: [{ name: "...", tex: "\\hat\\beta=(X^{T}X)^{-1}X^{T}y", vars: "...", when: "...", topic: "m2-03" }]
});
```

`String.raw` keeps LaTeX backslashes intact; write single backslashes inside it. Run
`node scripts/validate.js` afterwards — it parses every `$...$` and `$$...$$` with KaTeX and fails on
the first broken expression.

## Deployment

The site is fully static, so any static host works. GitHub Pages:

```bash
git push origin main
gh api -X POST repos/<owner>/ml-atlas/pages -f 'source[branch]=main' -f 'source[path]=/'
```

Vercel or Netlify need no configuration at all: build command empty, output directory `.`.

## Architecture decisions

- **No framework, no bundler.** The site must open from disk, survive years without `npm install`,
  and stay readable for a student who wants to see how it works. Vanilla JS at this scale is a few
  hundred lines per concern.
- **Content as data.** Topics are objects, so the same content drives the site, the search index,
  the formula sheet, the problem bank, the quizzes and the PDFs — one source, six outputs.
- **KaTeX, vendored.** Server-side or CDN rendering would make the site fragile; the 1.4 MB of
  KaTeX plus fonts is the price of correct mathematics offline.
- **Canvas over charting libraries.** Each figure is a specific teaching device with its own
  controls; a general chart library would add weight without adding clarity.
- **`localStorage` over accounts.** Progress needs no server, so it needs no sign-up. The trade-off
  is that data does not sync across devices; the dashboard says so explicitly.

## Licence

Code: MIT (see `LICENSE`). The written course notes are released under CC BY 4.0. KaTeX is MIT and
is redistributed unmodified in `assets/vendor/katex/`.

## Status and known limitations

- Deployment configuration is included; whether a live URL is reachable depends on the host and
  network you deploy to.
- Progress is per browser and per device by design; there is no sync.
- The visualisations are two-dimensional teaching models, not general-purpose ML libraries.
