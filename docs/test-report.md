# Test report

Run 2026-12-04 09:06:18 UTC in headless Chromium (Google Chrome for
Testing 158) against `file://` — the same files a reader opens.

**34 of 34 checks passed.**

| Check | Result | Detail |
|---|---|---|
| content loads (39 topics) | pass |  |
| sidebar lists 5 modules | pass | 5 found |
| sidebar links match topics | pass |  |
| home renders module cards | pass |  |
| all 39 topic routes render a title | pass |  |
| all topics render KaTeX math | pass |  |
| all topics have >=5 sections and >=3 problems | pass |  |
| no unrendered $$ left in any topic | pass |  |
| 19 visualisations draw and expose controls | pass |  |
| global search finds all 8 probe terms | pass |  |
| theme toggles | pass | light -> dark |
| theme persists across reload | pass |  |
| mark-complete writes progress | pass | sidebar 3% |
| sidebar reflects completion | pass |  |
| bookmark persists | pass |  |
| note saves | pass |  |
| topic quiz renders | pass | 7 questions |
| answering reveals explanations | pass | 7/7 |
| score is tracked | pass | 1 / 7 |
| quiz score persisted | pass |  |
| formula sheet lists formulas | pass | 199 entries |
| formula filter narrows the list | pass | 6 after filter |
| problem bank aggregates problems | pass | 129 problems |
| problem solutions can be revealed | pass | visible paragraphs: 9 |
| downloads page lists PDFs | pass | 6 files |
| dashboard shows stats and module bars | pass |  |
| notes page lists the saved note | pass |  |
| bookmarks page lists the bookmark | pass |  |
| no horizontal overflow at 390px | pass | 0px |
| sidebar is off-canvas on mobile | pass |  |
| menu button visible on mobile | pass |  |
| mobile menu opens the sidebar | pass |  |
| print media hides chrome | pass |  |
| no console errors during the whole run | pass |  |

## Console errors

None.

## Outstanding failures

None.

## What is not covered by automation

- Subjective readability of the notes; the validator checks structure, volume and that every formula
  parses, not that an explanation is clear.
- Numerical correctness of every worked problem. Examples were computed in Python and re-checked
  during authoring; the automated suite does not re-derive them.
- Cross-browser behaviour. Only Chromium was exercised; the code avoids APIs that are not supported
  in current Firefox and Safari, but that has not been measured.
