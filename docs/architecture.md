# Architecture and technology decisions

## Constraint that drove everything

The deliverable is an educational reference that a student must be able to open in five years, on a
phone, offline, with no install and no server. That rules out a database, an authentication service
and a build step, and it pushes mathematics rendering, search and persistence into the browser.

## Stack

| Concern | Decision | Why |
|---|---|---|
| Runtime | Static HTML + CSS + vanilla ES5-compatible JS | Opens from `file://`; no transpiler, no bundler, no runtime dependency |
| Routing | Hash router (`#/topic/m2-14`) | Works on any static host and from disk; deep links survive a refresh |
| Mathematics | KaTeX 0.16.11, vendored (JS + CSS + fonts, 1.4 MB) | Renders synchronously, no network at page load, correct output in print/PDF |
| Styling | One hand-written stylesheet with CSS custom properties | Light/dark are one attribute flip; no preprocessor to rebuild |
| Figures | `<canvas>` 2D, hand-written geometry | Each figure is a specific teaching device; a charting library would add weight and remove control |
| Search | In-browser inverted scan over stripped body text | 90k words is small enough to scan on demand; no index to build or ship |
| Persistence | `localStorage` (`mlatlas:*` keys) | No account, no server, no privacy surface |
| PDFs | Headless Chromium `page.pdf()` on `print.html` | Reuses the exact KaTeX output; A4, page numbers, no duplicate content pipeline |
| Tests | Node validator + `puppeteer-core` driving the system Chromium | Real browser, real rendering; catches KaTeX failures, dead routes, canvas figures that draw nothing |

## Information architecture

```
Home (dashboard summary)
├── Module 1 … 5  (#/module/N)         chapter overview cards
│   └── Topic     (#/topic/<id>)       the page a student actually studies
│       ├── body: 8 fixed sections
│       ├── interactive figure (mounted after the opening paragraphs)
│       ├── quiz (immediate feedback, best score stored)
│       └── previous / next
├── Search        (#/search?q=)        ranked topic hits with highlighted snippets
├── Formula sheet (#/formulas)         every formula, filterable, linked to its topic
├── Problem bank  (#/practice)          every worked problem, solutions hidden
├── Quizzes       (#/quiz?m=N)         per-module index of topic quizzes
├── Downloads     (#/downloads)        generated chapter PDFs
├── Bookmarks     (#/bookmarks)
├── My notes      (#/notes)
└── Dashboard     (#/dashboard)        progress, quiz accuracy, incomplete topics
```

Every topic page has exactly one canonical URL, so search results, formula links, bookmarks and
notes all point at the same address.

## Content pipeline

One source, six outputs:

```
content/*.js  ──┬─→ topic pages            (app.js renders body + KaTeX)
                ├─→ search index           (stripTags of body, scored in runSearch)
                ├─→ formula sheet          (topic.formulas flattened)
                ├─→ problem bank           (parsed .problem nodes)
                ├─→ quizzes                (topic.quiz)
                └─→ PDFs                   (print.js builds print.html → Chromium)
```

Content is data, not markup baked into pages, which is why a single validator run can prove syllabus
coverage and that every mathematical expression parses.

## Fixed content contract

Each topic carries the same eight sections in the same order (see `docs/content-spec.md`):
Conceptual Foundation · Mathematical Foundation · Algorithm and Working · Advantages, Disadvantages
and Limitations · Worked Numerical Problems · Python Implementation · Comparison · Exam and Interview
Preparation. Uniformity is what makes the sidebar, the search snippets, the problem bank and the PDFs
predictable, and it is what lets `scripts/validate.js` reject a half-finished page.

## Failure modes and how they are handled

| Failure | Handling |
|---|---|
| Broken LaTeX in content | `validate.js` parses every expression with KaTeX and fails the build |
| A figure that silently draws nothing | `test-site.js` samples canvas pixels and requires painted area |
| Dead route | Test suite walks every topic id and asserts a rendered title |
| `localStorage` blocked (private mode) | All reads/writes wrapped in `try/catch`; the site degrades to a stateless reader |
| KaTeX missing | `math()` no-ops, leaving readable source instead of a blank page |
| Very long equations on mobile | `.katex-display` scrolls horizontally instead of overflowing the page |
| Print/PDF | Dedicated `print.css`, navigation removed, `break-inside: avoid` on problems, code and tables |

## Performance

- No network requests after the first load except none at all: fonts, KaTeX and content are local.
- First paint needs `index.html`, `style.css`, KaTeX CSS and the content scripts; the rest is idle.
- The k-NN and SVM figures evaluate a coarse grid (6–8 px cells) on the CPU and complete in tens of
  milliseconds; slider handlers redraw directly with no debounce needed.
- Search scans ~90k words per keystroke after a 220 ms debounce; measured well under 30 ms in
  Chromium.

## Accessibility

Semantic landmarks (`header`, `nav`, `main`), a skip link, `aria-expanded` on the sidebar toggle and
module buttons, `aria-pressed` on stateful buttons, focus-visible rings, 4.5:1 contrast in both
themes, keyboard shortcut `/` for search, `Escape` to close the sidebar, and figures labelled with
`role="img"` plus a text alternative. Motion respects `prefers-reduced-motion`.

## Scaling notes

If the course grows past a few hundred topics, the only structural change needed is to move the
search index into a Web Worker and to paginate the problem bank; the content contract and router
stay as they are. Server-side accounts would replace the `store` object in `app.js` and nothing else.
