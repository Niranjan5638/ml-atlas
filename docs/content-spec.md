# Content file specification — ML Learning Platform

Every content file is a plain browser script (no modules, no imports, no build step). It appends
topic objects to the global array `window.MPML_CONTENT`.

## 1. File skeleton

```js
/* Module 2 — part A: supervised learning basics */
window.MPML_CONTENT = window.MPML_CONTENT || [];
window.MPML_CONTENT.push(
{
  id: "m2-01",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Introduction to Supervised Learning",
  subtitle: "Learning a mapping from labelled inputs to outputs",
  order: 1,
  summary: "One or two sentences, at most 220 characters, used on cards and in search results.",
  tags: ["supervised", "labels"],
  viz: null,
  body: String.raw`...HTML...`,
  quiz: [
    {
      q: "Question text, may contain $x$ math.",
      options: ["Option A", "Option B", "Option C", "Option D"],
      answer: 1,
      explain: "Why the answer is right and why the others are wrong.",
      level: "basic"
    }
  ],
  formulas: [
    {
      name: "Mean squared error",
      tex: "\\mathrm{MSE}=\\frac{1}{n}\\sum_{i=1}^{n}(y_i-\\hat{y}_i)^2",
      vars: "n = number of samples, y_i = observed value, \\hat{y}_i = predicted value",
      when: "Regression targets with Gaussian noise; sensitive to outliers.",
      topic: "m2-05"
    }
  ]
},
{
  /* next topic ... */
}
);
```

Hard rules:
- `body` MUST be a `String.raw` template literal. LaTeX is written with SINGLE backslashes inside it
  (`\alpha`, `\sum`, `\frac{a}{b}`) and they are preserved exactly because of `String.raw`.
- Never use a backtick or the sequence `${` inside `body` (it would end or interpolate the template).
- `formulas[].tex` is a normal double-quoted JS string, so backslashes must be DOUBLED there
  (`"\\alpha"`). Keep `tex` free of `$` delimiters.
- `answer` is a 0-based index, or an array of indices for multiple-correct-answer questions.
- `level` is one of `"basic"`, `"intermediate"`, `"advanced"`.
- `viz` is either `null` or one of the exact ids listed in section 5.
- Do not put citation markers, `<script>`, inline styles, or `onclick` attributes anywhere.
- Text must be plain English, factual, and must not invent exam statistics, benchmark numbers or
  citations. Numeric examples you compute yourself are fine — show the arithmetic.
- Files must be valid JavaScript: `node --check file.js` must pass.
- Only ASCII in code; typographic characters (—, ×, ≤, α) are allowed in prose text and headings.

## 2. Math delimiters

- Inline: `$...$` — e.g. `the margin is $2/\lVert w \rVert$`
- Display: `$$...$$` on its own lines.

Every `$...$` and `$$...$$` is rendered by KaTeX, so it must be valid KaTeX (no `\begin{align}`
without `\begin{aligned}`, no `\text` with unescaped `%`, no `\label`, no `\tag`). Prefer
`\begin{aligned}` inside `$$...$$` for multi-line derivations.

## 3. Required body structure

Use these `<h2>` section headings, in this order. Skip only a section marked optional.

1. `<h2>Conceptual Foundation</h2>` — precise definition, detailed explanation, intuition, why the
   concept exists, the problem it solves, how it works, key terminology, real-world applications,
   a concrete example, and connections to other ML concepts. Use `<h3>` sub-headings inside.
2. `<h2>Mathematical Foundation</h2>` — notation table or list, every important formula in `$$...$$`,
   an explanation of every symbol, step-by-step derivations with intermediate algebra (never jump
   from the first line to the final result), assumptions and conditions, geometric or probabilistic
   interpretation, properties, and limitations of the formulation.
3. `<h2>Algorithm and Working</h2>` (optional where not applicable) — overview, numbered execution
   steps, pseudocode in a `<pre><code class="lang-text">` block, training vs prediction procedure,
   time and space complexity, hyperparameters and how to choose them.
4. `<h2>Advantages, Disadvantages and Limitations</h2>` — two lists plus assumptions, failure cases,
   computational requirements, when to use it and when another method is better.
5. `<h2>Worked Numerical Problems</h2>` — AT LEAST THREE problems (one basic, one intermediate, one
   advanced/interview). Each uses this exact wrapper:

```html
<div class="problem">
<p class="p-title">Problem 1 (basic) — short title</p>
<p><strong>Given.</strong> ...</p>
<p><strong>Find.</strong> ...</p>
<p><strong>Formula.</strong> ...</p>
<p><strong>Step 1.</strong> ... with the arithmetic shown ...</p>
<p><strong>Step 2.</strong> ...</p>
<p><strong>Answer.</strong> ...</p>
<p class="p-note"><strong>Common mistake.</strong> ...</p>
</div>
```

   Every problem shows the substitution and the arithmetic — never just the final answer.
6. `<h2>Python Implementation</h2>` — a from-scratch NumPy implementation AND a scikit-learn (or
   relevant library) implementation, each in `<pre><code class="lang-python">`. After each block add
   a short paragraph on what the important lines do and what output to expect and how to read it.
   Code must be runnable with only numpy / pandas / matplotlib / scikit-learn (state the imports).
7. `<h2>Comparison</h2>` (optional) — a `<table class="tbl">` comparing the method with its closest
   alternatives across assumptions, cost, strengths and typical use.
8. `<h2>Exam and Interview Preparation</h2>` — short-answer questions with answers, long-answer
   questions with an outline, derivation-based questions, and a bulleted list of common
   misconceptions. Never claim a question "appears every year"; call them practice questions.

Content volume per topic: roughly 1,200–2,500 words of body text, at least 6 quiz MCQs, and 2–6
formula entries. Depth beats breadth: a reader must be able to derive and implement the method from
your page alone.

## 4. Reusable body components

```html
<div class="callout note"><p class="c-title">Note</p><p>...</p></div>
<div class="callout tip"><p class="c-title">Intuition</p><p>...</p></div>
<div class="callout warn"><p class="c-title">Pitfall</p><p>...</p></div>
<div class="steps"><ol><li>...</li></ol></div>
<table class="tbl"><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>
<pre><code class="lang-python">import numpy as np</code></pre>
<p class="lead">A short standfirst paragraph under the title.</p>
```

## 5. Available visualization ids (use the exact string, or null)

| id | topic it belongs to |
|----|---------------------|
| `bias-variance` | bias-variance trade-off |
| `overfitting` | overfitting / regularization |
| `regression` | linear & polynomial regression, residuals |
| `regularization` | L1/L2 shrinkage paths |
| `tree-split` | decision tree entropy/Gini split search |
| `knn` | k-nearest neighbours decision regions |
| `svm-margin` | SVM margin, C, kernels |
| `kmeans` | k-means centroid animation |
| `dbscan` | DBSCAN core/border/noise |
| `hierarchical` | dendrogram + OPTICS reachability |
| `apriori` | frequent itemsets, support/confidence |
| `rl-grid` | Q-learning gridworld |

## 6. Module / id numbering

`id` = `m<module>-<two-digit order>`, e.g. `m2-07`. Keep the `order` values contiguous and unique
inside your file. Do not reuse an id from another file.

## 7. Example of a complete (short) topic

```js
{
  id: "m2-01",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Introduction to Supervised Learning",
  subtitle: "Learning a mapping from labelled inputs to outputs",
  order: 1,
  summary: "Supervised learning fits a function from labelled input-output pairs and generalises to unseen inputs.",
  tags: ["supervised", "labels", "generalisation"],
  viz: null,
  body: String.raw`
<p class="lead">Supervised learning is the branch of machine learning in which a model is fitted to
examples that already carry the answer.</p>

<h2>Conceptual Foundation</h2>
<h3>Definition</h3>
<p>Given a training set $D=\{(x_i,y_i)\}_{i=1}^{n}$ drawn from an unknown distribution $P(X,Y)$,
supervised learning searches a hypothesis class $H$ for the function $h$ that minimises expected
loss on new draws from $P$.</p>

<h2>Mathematical Foundation</h2>
<p>The quantity we would like to minimise is the risk</p>
$$R(h)=\mathbb{E}_{(X,Y)\sim P}\big[L(Y,h(X))\big]$$
<p>where $L$ is the loss function. Because $P$ is unknown we minimise the empirical risk instead:</p>
$$\hat{R}_n(h)=\frac{1}{n}\sum_{i=1}^{n}L\big(y_i,h(x_i)\big)$$

<div class="problem">
<p class="p-title">Problem 1 (basic) — empirical risk of a constant predictor</p>
<p><strong>Given.</strong> $y=(2,4,6)$, and the constant predictor $h(x)=4$.</p>
<p><strong>Find.</strong> The squared-error empirical risk.</p>
<p><strong>Step 1.</strong> Residuals: $(2-4)=-2$, $(4-4)=0$, $(6-4)=2$.</p>
<p><strong>Step 2.</strong> Square and average: $\frac{1}{3}(4+0+4)=\frac{8}{3}\approx 2.67$.</p>
<p><strong>Answer.</strong> $\hat{R}_3=2.67$.</p>
<p class="p-note"><strong>Common mistake.</strong> Dividing by $n-1$; empirical risk always uses $n$.</p>
</div>
`,
  quiz: [
    {
      q: "Which problem is supervised?",
      options: ["Clustering customers", "Predicting house price from features", "Finding frequent itemsets", "Learning to play a game from rewards"],
      answer: 1,
      explain: "Only price prediction has labelled targets; the others are unsupervised or reinforcement learning.",
      level: "basic"
    }
  ],
  formulas: [
    { name: "Empirical risk", tex: "\\hat{R}_n(h)=\\frac{1}{n}\\sum_{i=1}^{n}L(y_i,h(x_i))", vars: "n = samples, L = loss, h = hypothesis", when: "Any supervised problem with a chosen loss.", topic: "m2-01" }
  ]
}
```
