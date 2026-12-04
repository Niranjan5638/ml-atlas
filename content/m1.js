/* Module 1 — Introduction to Machine Learning (reference content) */
window.MPML_CONTENT = window.MPML_CONTENT || [];
window.MPML_CONTENT.push(
{
  id: "m1-01",
  module: 1,
  moduleTitle: "Introduction to Machine Learning",
  title: "Introduction to Machine Learning",
  subtitle: "What it means for a program to learn from data, and why that is different from being programmed",
  order: 1,
  summary: "Machine learning fits a function to data instead of hand-coding rules, and is judged by how well it generalises to data it has not seen.",
  tags: ["definition", "generalisation", "hypothesis class", "inductive bias"],
  viz: null,
  body: String.raw`
<p class="lead">Machine learning is the study of algorithms whose performance on a task improves with
experience, where experience arrives as data. The output of learning is not a rule you wrote; it is a
function you estimated, and its worth is measured on cases it has never met.</p>

<h2>Conceptual Foundation</h2>
<h3>Definition</h3>
<p>Tom Mitchell's widely used formulation says a computer program is said to learn from experience
$E$ with respect to some task $T$ and performance measure $P$ if its performance at $T$, as measured
by $P$, improves with experience $E$. Formally, learning is the problem of using a finite sample
drawn from an unknown distribution $P(X,Y)$ to select a hypothesis $h$ from a hypothesis class $H$
such that $h$ has low expected loss on future draws from the same distribution.</p>

<h3>Why it exists</h3>
<p>Some tasks have no tractable rule. Nobody can write down the exact rule that decides whether a
photograph contains a cat, or that prices a used car, or that transcribes a conversation. In each
case the mapping exists and examples of it are cheap, so we invert the usual direction: instead of
writing the rule and applying it to data, we supply data and search for a rule that explains it.
The classic statement of the problem — a program that improves with experience — predates modern
hardware by decades; what changed is the amount of data and compute available to fit flexible
models.</p>

<h3>How it works, end to end</h3>
<div class="steps"><ol>
<li><strong>Frame the problem.</strong> Decide what is predicted, from what, and how success will be
measured. A wrong performance measure produces a model that is excellent at the wrong thing.</li>
<li><strong>Collect and split data.</strong> Training data fits parameters; validation data chooses
hyperparameters; test data is touched once, at the end, to estimate generalisation error.</li>
<li><strong>Choose a hypothesis class.</strong> Linear models, trees, kernels, neural networks. This
choice encodes an inductive bias — the assumption about which patterns are plausible.</li>
<li><strong>Choose a loss function.</strong> Squared error for regression, cross-entropy for
classification, hinge loss for margins. The loss defines what "wrong" means.</li>
<li><strong>Optimise.</strong> Find the parameters that minimise empirical risk, usually with a
gradient method or a closed form.</li>
<li><strong>Evaluate and iterate.</strong> Compare validation error, diagnose bias or variance,
adjust capacity or regularisation, and repeat.</li>
</ol></div>

<h3>Key terminology</h3>
<ul>
<li><strong>Feature</strong> — a measurable input variable; collectively the vector $x \in \mathbb{R}^d$.</li>
<li><strong>Label / target</strong> — the output $y$, discrete for classification and real for regression.</li>
<li><strong>Sample</strong> — one pair $(x_i, y_i)$; the dataset is $\{(x_i,y_i)\}_{i=1}^{n}$.</li>
<li><strong>Hypothesis</strong> — a candidate function $h: \mathcal{X} \to \mathcal{Y}$.</li>
<li><strong>Parameters</strong> — numbers learned from data (weights). <strong>Hyperparameters</strong> — numbers chosen before fitting (regularisation strength, tree depth, $k$).</li>
<li><strong>Generalisation</strong> — performance on data not used for fitting.</li>
<li><strong>Inductive bias</strong> — the set of assumptions that lets a learner prefer one hypothesis over another consistent with the same data.</li>
</ul>

<h3>Applications you already use</h3>
<p>Spam filtering and fraud detection (classification), demand and price forecasting (regression),
face unlock and medical imaging (vision), speech recognition, machine translation, recommendation
rankings, predictive maintenance from sensor streams, and crop-yield estimation from satellite
imagery. In each case the deployed artefact is a fitted function plus a decision threshold.</p>

<div class="callout tip"><p class="c-title">The central intuition</p>
<p>Every learner faces the same trade: a model flexible enough to capture the real pattern is also
flexible enough to memorise the noise. Learning is the art of being flexible in the right places,
and the rest of this course is mostly about how to control that flexibility.</p></div>

<h3>How it connects to the rest of the course</h3>
<p>Supervised learning (Module 2) is the case where labels exist. Unsupervised learning (Module 3)
finds structure without labels. Association rule mining (Module 4) finds co-occurrence patterns in
transaction data. Reinforcement learning (Module 5) learns from reward rather than labels. All four
share the same skeleton: a hypothesis class, a loss, an optimiser, and a generalisation question.</p>

<h2>Mathematical Foundation</h2>
<h3>Risk, empirical risk and generalisation error</h3>
<p>Let $P(X,Y)$ be the unknown joint distribution. The <em>true risk</em> of a hypothesis $h$ is its
expected loss:</p>
$$R(h)=\mathbb{E}_{(X,Y)\sim P}\big[L\big(Y,h(X)\big)\big]$$
<p>We cannot compute $R(h)$ because $P$ is unknown. What we can compute is the <em>empirical
risk</em> on the sample we hold:</p>
$$\hat{R}_n(h)=\frac{1}{n}\sum_{i=1}^{n}L\big(y_i,h(x_i)\big)$$
<p>Learning replaces the uncomputable objective with the computable one. That substitution is the
source of every difficulty in the subject, because low $\hat{R}_n$ does not by itself imply low
$R$. The gap is the generalisation error:</p>
$$\text{generalisation gap}=R(h)-\hat{R}_n(h)$$

<h3>Why the gap must be controlled</h3>
<p>Suppose $H$ is the set of all functions from $\mathcal{X}$ to $\mathcal{Y}$, and the sample is
finite and distinct. Then the hypothesis that predicts $y_i$ on each training point and $0$ elsewhere
has $\hat{R}_n = 0$ and arbitrary true risk. With an unrestricted hypothesis class, empirical risk
minimisation is meaningless. Restricting $H$ — by architecture, by a penalty, by early stopping —
is what makes the estimate trustworthy.</p>

<h3>Uniform convergence, informally</h3>
<p>For a finite hypothesis class of size $|H|$, Hoeffding's inequality gives, for any $\delta \in (0,1)$,
with probability at least $1-\delta$ and simultaneously for all $h \in H$:</p>
$$R(h)\le \hat{R}_n(h)+\sqrt{\frac{\ln|H|+\ln(1/\delta)}{2n}}$$
<p>Read the bound in three parts: error falls with more data ($n$), rises with a richer class
($|H|$), and rises as you demand more confidence (smaller $\delta$). Infinite classes are handled
by capacity measures — VC dimension, Rademacher complexity — that play the role of $\ln|H|$. The
practical lesson is the one that governs everything that follows: capacity must grow more slowly
than the sample.</p>

<h3>No free lunch</h3>
<p>Averaged over all possible target functions, every learner has the same expected off-training-set
error. Therefore no algorithm is universally best; each succeeds on the subset of problems whose
structure matches its inductive bias. Choosing an algorithm is choosing an assumption.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<ul>
<li><strong>Advantages.</strong> Handles tasks with no explicit rule; adapts to new data by
refitting; scales to high-dimensional inputs; often exceeds hand-written heuristics.</li>
<li><strong>Disadvantages.</strong> Requires representative data; can encode and amplify bias in
that data; predictions are often hard to explain; performance is sensitive to distribution shift.</li>
</ul>
<p><strong>Assumptions.</strong> Training and deployment data come from the same distribution
(i.i.d. sampling, stationarity). <strong>Failure cases.</strong> Label noise, sampling bias, leakage
of the target into the features, and non-stationary environments all break this assumption quietly
— the model looks accurate in validation and fails in production.</p>

<h2>Worked Numerical Problems</h2>
<div class="problem">
<p class="p-title">Problem 1 (basic) — empirical risk of a constant classifier</p>
<p><strong>Given.</strong> Five labelled samples with true labels $y=(1,0,1,1,0)$ and a model that
predicts $1$ for every input, using 0-1 loss.</p>
<p><strong>Find.</strong> The empirical risk.</p>
<p><strong>Formula.</strong> $\hat{R}_n=\frac{1}{n}\sum_i \mathbb{1}[h(x_i)\ne y_i]$.</p>
<p><strong>Step 1.</strong> Compare prediction with truth: $(1\ne1)=0$, $(1\ne0)=1$, $(1\ne1)=0$,
$(1\ne1)=0$, $(1\ne0)=1$.</p>
<p><strong>Step 2.</strong> Sum the mistakes: $0+1+0+0+1=2$.</p>
<p><strong>Step 3.</strong> Divide by $n=5$: $\hat{R}_5=2/5=0.40$.</p>
<p><strong>Answer.</strong> Empirical risk (error rate) $=0.40$; accuracy $=0.60$.</p>
<p class="p-note"><strong>Common mistake.</strong> Dividing by $n-1$. Empirical risk always divides
by $n$; the $n-1$ correction belongs to the unbiased sample variance, not to a risk estimate.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — generalisation bound with a finite class</p>
<p><strong>Given.</strong> A hypothesis class with $|H|=2^{10}=1024$ members, a sample of $n=5000$
and confidence $1-\delta=0.95$, so $\ln(1/\delta)=\ln 20\approx 2.996$. The empirical risk of the
chosen hypothesis is $\hat{R}_n=0.08$.</p>
<p><strong>Find.</strong> The upper bound on true risk.</p>
<p><strong>Step 1.</strong> Compute the complexity term:
$\ln|H|+\ln(1/\delta)=10\ln 2+2.996=6.931+2.996=9.927$.</p>
<p><strong>Step 2.</strong> Divide by $2n$: $9.927/10000=9.927\times10^{-4}$.</p>
<p><strong>Step 3.</strong> Square root: $\sqrt{9.927\times10^{-4}}=0.03151$.</p>
<p><strong>Step 4.</strong> Add to empirical risk: $0.08+0.0315=0.1115$.</p>
<p><strong>Answer.</strong> With 95% confidence, $R(h)\le 0.112$.</p>
<p class="p-note"><strong>Common mistake.</strong> Treating the bound as tight. It is a
worst-case guarantee; the true error is usually far below it. It is useful for comparing capacity,
not for reporting accuracy.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — how much data for a target gap</p>
<p><strong>Given.</strong> The same class of $1024$ hypotheses, $\delta=0.05$. You need the
complexity term to be at most $0.02$.</p>
<p><strong>Find.</strong> The minimum $n$.</p>
<p><strong>Step 1.</strong> Set $\sqrt{9.927/(2n)}\le 0.02$.</p>
<p><strong>Step 2.</strong> Square both sides: $9.927/(2n)\le 0.0004$.</p>
<p><strong>Step 3.</strong> Rearrange: $n\ge 9.927/(2\times0.0004)=9.927/0.0008=12409$.</p>
<p><strong>Answer.</strong> About $12{,}410$ samples — roughly $12$ per hypothesis in the class.
Note the $\ln|H|$ dependence: doubling the number of hypotheses adds only one to $\ln|H|$, so data
requirements grow far more slowly than class size.</p>
<p class="p-note"><strong>Common mistake.</strong> Assuming error falls as $1/n$. It falls as
$1/\sqrt{n}$: quadrupling the data halves the gap, not quarters it.</p>
</div>

<h2>Python Implementation</h2>
<p>The first block makes the core idea executable without any library: fit a hypothesis by
minimising empirical risk over a small grid, then measure the gap on held-out data.</p>
<pre><code class="lang-python">import numpy as np

rng = np.random.default_rng(0)

# A true (unknown to the learner) rule plus noise
true_f = lambda x: 1.5 * x + 0.5
X = rng.uniform(-2, 2, size=200)
y = true_f(X) + rng.normal(0, 0.4, size=200)

# split: 140 train, 60 test
idx = rng.permutation(len(X))
tr, te = idx[:140], idx[140:]

def empirical_risk(a, b, xi, yi):
    return np.mean((yi - (a * xi + b)) ** 2)

# grid search over the hypothesis class "straight lines"
best = None
for a in np.linspace(0, 3, 301):
    for b in np.linspace(-1, 2, 301):
        r = empirical_risk(a, b, X[tr], y[tr])
        if best is None or r < best[0]:
            best = (r, a, b)

train_risk, a_hat, b_hat = best
test_risk = empirical_risk(a_hat, b_hat, X[te], y[te])
print(f"h(x) = {a_hat:.2f}x + {b_hat:.2f}")
print(f"empirical risk (train) = {train_risk:.4f}")
print(f"true risk estimate (test) = {test_risk:.4f}")
print(f"generalisation gap = {test_risk - train_risk:.4f}")
</code></pre>
<p>Expected output is close to <code>h(x) = 1.50x + 0.50</code>, with train and test risk both near
$0.16=\sigma^2$ and a gap of a few thousandths. The gap is small because the hypothesis class is
small and the sample is large. Change the class to degree-15 polynomials and the training risk will
collapse toward zero while the test risk climbs — that is the subject of the next four topics.</p>

<p>The same experiment with a library is three lines, which is why scikit-learn is the default tool
for the practical part of this course:</p>
<pre><code class="lang-python">from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error

model = LinearRegression().fit(X[tr, None], y[tr])
pred_tr = model.predict(X[tr, None])
pred_te = model.predict(X[te, None])
print("coef, intercept:", model.coef_[0], model.intercept_)
print("train MSE:", mean_squared_error(y[tr], pred_tr))
print("test  MSE:", mean_squared_error(y[te], pred_te))
</code></pre>
<p><code>LinearRegression</code> minimises the same sum of squares, but by the closed-form normal
equations instead of a grid search, so it is exact and instant. The printed gap should match the
grid-search gap to within the grid resolution.</p>

<h2>Exam and Interview Preparation</h2>
<h3>Short answers</h3>
<ul>
<li><em>Define machine learning.</em> Improving performance $P$ at task $T$ with experience $E$; in
practice, estimating a function from a finite sample so that expected loss on new data is low.</li>
<li><em>Why not simply memorise the training set?</em> Because the objective is performance on unseen
data; a lookup table has zero empirical risk and no generalisation.</li>
<li><em>What is inductive bias?</em> The assumptions that let a learner generalise from finite data;
it appears as the hypothesis class, the loss, or the regulariser.</li>
</ul>
<h3>Long answers</h3>
<ul>
<li>Derive the uniform-convergence bound and explain each term's effect on the required sample size.</li>
<li>Distinguish empirical risk, true risk and generalisation gap with an example where the first is
zero and the second is large.</li>
</ul>
<h3>Common misconceptions</h3>
<ul>
<li>"More features always help." They raise capacity and, without more data or regularisation, raise
variance.</li>
<li>"A model with 99% training accuracy is good." Training accuracy measures fit, not learning.</li>
<li>"Machine learning finds causality." It finds association in the observed distribution.</li>
</ul>
`,
  quiz: [
    {
      q: "A model achieves 0.02 error on the training set and 0.31 on held-out data. This is best described as",
      options: ["underfitting", "a large generalisation gap", "high bias", "label leakage"],
      answer: 1,
      explain: "The gap between empirical and held-out risk is the generalisation gap. It usually indicates too much capacity for the data, but the term itself is the gap.",
      level: "basic"
    },
    {
      q: "In the bound $R(h) \\le \\hat{R}_n(h) + \\sqrt{(\\ln|H|+\\ln(1/\\delta))/2n}$, doubling $n$ changes the complexity term by a factor of",
      options: ["1/2", "1/4", "1/sqrt(2)", "no change"],
      answer: 2,
      explain: "The term is proportional to $1/\\sqrt{n}$, so doubling n multiplies it by 1/sqrt(2) ≈ 0.707. Error falls slowly with data.",
      level: "intermediate"
    },
    {
      q: "Which of these is a hyperparameter rather than a parameter?",
      options: ["A weight learned by gradient descent", "A split threshold chosen by a tree learner", "The ridge penalty strength lambda", "The intercept of a fitted line"],
      answer: 2,
      explain: "Lambda is chosen before or outside the fitting objective, typically by cross-validation. Split thresholds and weights are learned from data.",
      level: "basic"
    },
    {
      q: "The no-free-lunch theorem implies",
      options: ["deep networks are always better", "no learner is best across all problems", "more data is always better than more capacity", "every problem is learnable"],
      answer: 1,
      explain: "Averaged over all target functions all learners tie; each wins only on problems whose structure matches its inductive bias.",
      level: "basic"
    },
    {
      q: "Training data must be split into train, validation and test because",
      options: ["it makes the dataset smaller and faster", "hyperparameter choice leaks information if it uses the test set", "test data must be labelled first", "validation error is always higher"],
      answer: 1,
      explain: "Selecting hyperparameters on the test set leaks its information into the model, so the reported error is optimistic. The test set is used once.",
      level: "intermediate"
    },
    {
      q: "Predicting tomorrow's temperature from today's is an example of",
      options: ["clustering", "supervised learning with a real-valued target", "reinforcement learning", "association rule mining"],
      answer: 1,
      explain: "There are labelled pairs and the target is continuous, so it is regression — a supervised task.",
      level: "basic"
    }
  ],
  formulas: [
    { name: "True risk", tex: "R(h)=\\mathbb{E}_{(X,Y)\\sim P}\\left[L(Y,h(X))\\right]", vars: "P = unknown data distribution, L = loss, h = hypothesis", when: "The quantity learning would minimise with unlimited data.", topic: "m1-01" },
    { name: "Empirical risk", tex: "\\hat{R}_n(h)=\\frac{1}{n}\\sum_{i=1}^{n}L(y_i,h(x_i))", vars: "n = sample size, (x_i,y_i) = training pairs", when: "The computable surrogate actually minimised in practice.", topic: "m1-01" },
    { name: "Uniform convergence bound (finite class)", tex: "R(h)\\le\\hat{R}_n(h)+\\sqrt{\\frac{\\ln|H|+\\ln(1/\\delta)}{2n}}", vars: "|H| = number of hypotheses, delta = confidence parameter", when: "Finite hypothesis class, i.i.d. sampling, bounded loss in [0,1].", topic: "m1-01" }
  ]
},
{
  id: "m1-02",
  module: 1,
  moduleTitle: "Introduction to Machine Learning",
  title: "Types of Machine Learning",
  subtitle: "Supervised, unsupervised, self-supervised, semi-supervised and reinforcement learning — and the axes that cut across them",
  order: 2,
  summary: "The taxonomy of learning problems by the kind of signal available: labels, structure, rewards, or the data itself.",
  tags: ["taxonomy", "supervised", "unsupervised", "reinforcement", "semi-supervised"],
  viz: null,
  body: String.raw`
<p class="lead">Learning problems are classified by the supervision signal: what the learner is told
about the right answer. Everything else — the algorithm, the loss, the evaluation — follows from
that.</p>

<h2>Conceptual Foundation</h2>
<h3>The primary division</h3>
<ul>
<li><strong>Supervised learning.</strong> Every example carries a target. The learner estimates
$f:\mathcal{X}\to\mathcal{Y}$ from pairs. Two sub-cases: regression (continuous $\mathcal{Y}$) and
classification (discrete $\mathcal{Y}$).</li>
<li><strong>Unsupervised learning.</strong> No targets. The learner looks for structure — clusters,
low-dimensional manifolds, densities, frequent co-occurrences.</li>
<li><strong>Semi-supervised learning.</strong> A small labelled set plus a large unlabelled set. The
unlabelled data shapes the decision boundary through assumptions such as cluster structure or
manifold smoothness.</li>
<li><strong>Self-supervised learning.</strong> Labels are manufactured from the data itself — predict
a masked word, predict the next token, predict whether two augmented views come from the same image.
This is how large language and vision models are pretrained, and it is the reason unlabelled text is
useful.</li>
<li><strong>Reinforcement learning.</strong> No labels and no fixed dataset. An agent acts, receives
scalar rewards, and must learn a policy that maximises long-run return. The data distribution itself
depends on the agent's choices.</li>
</ul>

<h3>Why the distinction matters</h3>
<p>The supervision signal determines what can be measured, what can be guaranteed, and what can go
wrong. Supervised learning has a well-defined loss and clean evaluation. Unsupervised learning has
no ground truth, so evaluation is indirect and contested. Reinforcement learning has delayed,
correlated, high-variance feedback, so sample efficiency and stability dominate the engineering.
Choosing the wrong framing — treating a sequential decision problem as a one-step prediction, for
instance — produces a model that is accurate and useless.</p>

<h3>Axes that cut across the taxonomy</h3>
<ul>
<li><strong>Batch vs online.</strong> Fit once on a fixed sample, or update continuously as data
streams in.</li>
<li><strong>Parametric vs non-parametric.</strong> A fixed number of parameters (linear regression,
neural network) versus a model whose complexity grows with the data (k-NN, kernel methods,
Gaussian processes).</li>
<li><strong>Instance-based vs model-based.</strong> Store the data and compare at prediction time
versus compress the data into parameters.</li>
<li><strong>Generative vs discriminative.</strong> Model $P(X,Y)$ and apply Bayes, or model
$P(Y\mid X)$ directly.</li>
<li><strong>Shallow vs deep.</strong> Hand-designed features with a simple model, versus learned
representations.</li>
<li><strong>Transductive vs inductive.</strong> Predict only for the given unlabelled points, or
build a rule usable on any future input.</li>
</ul>

<h3>Applications, by type</h3>
<p>Supervised: credit scoring, disease diagnosis, spam filtering. Unsupervised: customer
segmentation, anomaly detection in network traffic, topic discovery. Semi-supervised: medical imaging
where labels need an expert but images are plentiful. Self-supervised: pretraining for translation,
speech, code completion. Reinforcement: robot locomotion, traffic-signal control, game playing,
inventory replenishment.</p>

<div class="callout note"><p class="c-title">Terminology</p>
<p>"Unsupervised" is a statement about the data, not about the algorithm: k-means and PCA are
unsupervised, but so is a supervised model used to produce embeddings. Likewise, "self-supervised" is
supervised learning whose labels required no human.</p></div>

<h2>Mathematical Foundation</h2>
<h3>One objective, different signals</h3>
<p>Supervised learning minimises an empirical risk with observed targets:</p>
$$\hat{\theta}=\arg\min_{\theta}\ \frac{1}{n}\sum_{i=1}^{n}L\big(y_i,f_\theta(x_i)\big)$$
<p>Unsupervised learning has no $y$, so the objective must be constructed from $X$ alone. Clustering
minimises within-cluster dispersion:</p>
$$\hat{\theta}=\arg\min_{\theta}\ \sum_{k=1}^{K}\sum_{x\in C_k}\lVert x-\mu_k\rVert^2$$
<p>Dimensionality reduction minimises reconstruction error, as in PCA:</p>
$$\min_{W}\ \sum_{i}\big\lVert x_i-WW^{T}x_i\big\rVert^2\quad\text{s.t.}\quad W^{T}W=I$$
<p>Self-supervised learning defines a pseudo-target $y_i=g(x_i)$ by a transformation $g$ — masking,
cropping, shuffling — and then minimises an ordinary supervised loss on $(g(x_i), x_i)$.</p>
<p>Reinforcement learning maximises expected discounted return, an objective that depends on the
policy's own future actions:</p>
$$J(\pi)=\mathbb{E}_{\pi}\left[\sum_{t=0}^{\infty}\gamma^{t}R_{t+1}\right]$$
<p>The expectation is over trajectories generated by $\pi$, so the objective changes as the policy
changes. That single fact — a non-stationary data distribution — is what makes RL harder than
supervised learning.</p>

<h3>Assumptions that make semi-supervised learning work</h3>
<p>Unlabelled data helps only under an assumption linking the marginal $P(X)$ to the conditional
$P(Y\mid X)$. Three standard ones: the <em>smoothness</em> assumption (nearby points share labels),
the <em>cluster</em> assumption (each connected high-density region has one label), and the
<em>manifold</em> assumption (data lie on a low-dimensional surface). If none holds, unlabelled data
can hurt.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<table class="tbl"><thead><tr><th>Type</th><th>Signal</th><th>Strength</th><th>Weakness</th></tr></thead><tbody>
<tr><td>Supervised</td><td>Labelled pairs</td><td>Clear objective, measurable accuracy</td><td>Labels are expensive; limited to what was labelled</td></tr>
<tr><td>Unsupervised</td><td>Structure only</td><td>No labelling cost; finds unknown structure</td><td>No ground truth; evaluation is subjective</td></tr>
<tr><td>Semi-supervised</td><td>Few labels + many points</td><td>Cheap accuracy gains when assumptions hold</td><td>Can degrade if the assumptions fail</td></tr>
<tr><td>Self-supervised</td><td>Derived labels</td><td>Scales to billions of examples</td><td>Pretraining objective may not match the downstream task</td></tr>
<tr><td>Reinforcement</td><td>Reward</td><td>Solves sequential decisions</td><td>High variance, slow, reward design is hard</td></tr>
</tbody></table>

<h2>Worked Numerical Problems</h2>
<div class="problem">
<p class="p-title">Problem 1 (basic) — counting the label budget</p>
<p><strong>Given.</strong> A dataset of $50{,}000$ images. Labelling costs ₹40 per image; a
pretrained self-supervised encoder plus fine-tuning on $2{,}000$ labels costs ₹40 per label plus
₹60{,}000 for compute.</p>
<p><strong>Find.</strong> Which is cheaper, and by how much.</p>
<p><strong>Step 1.</strong> Full supervision: $50{,}000\times40=$ ₹20,00,000.</p>
<p><strong>Step 2.</strong> Fine-tuning route: $2{,}000\times40=80{,}000$, plus $60{,}000$ compute
$=$ ₹1,40,000.</p>
<p><strong>Step 3.</strong> Ratio: $20{,}00{,}000/1{,}40{,}000\approx14.3$.</p>
<p><strong>Answer.</strong> The self-supervised route is about ₹18,60,000 cheaper — roughly $14\times$.
The saving exists only because the pretraining used unlabelled data.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting compute and engineering cost. Labels are
not the only cost, and pretraining is not free.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — expected return in a two-step task</p>
<p><strong>Given.</strong> An agent has two actions. Action A pays $+2$ now and, with probability
$0.8$, leads to a state worth $10$; otherwise worth $0$. Action B pays $+6$ now and always leads to a
state worth $4$. Discount $\gamma=0.9$.</p>
<p><strong>Find.</strong> The expected discounted return of each action.</p>
<p><strong>Step 1.</strong> Action A: $2+0.9\times(0.8\times10+0.2\times0)=2+0.9\times8=2+7.2=9.2$.</p>
<p><strong>Step 2.</strong> Action B: $6+0.9\times4=6+3.6=9.6$.</p>
<p><strong>Answer.</strong> A returns $9.2$, B returns $9.6$: the greedy policy chooses B, even though
A has the higher best case. Reward now versus reward later is exactly what $\gamma$ prices.</p>
<p class="p-note"><strong>Common mistake.</strong> Adding the immediate reward twice, or discounting
the immediate reward. The reward at $t=0$ has $\gamma^0=1$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — when unlabelled data helps</p>
<p><strong>Given.</strong> Two classes are separated by a boundary at $x=0.5$. You have $4$ labelled
points and $400$ unlabelled points forming two tight clusters with centres $0.2$ and $0.8$.</p>
<p><strong>Find.</strong> Why a semi-supervised method can beat a supervised one trained on the same
4 labels, and when it cannot.</p>
<p><strong>Step 1.</strong> With 4 labels a flexible supervised boundary can sit anywhere between
them; its variance is high.</p>
<p><strong>Step 2.</strong> The cluster assumption says each high-density cluster carries one label,
so the boundary should lie in the low-density gap between centres — near $0.5$.</p>
<p><strong>Step 3.</strong> Unlabelled points locate that gap, so they constrain the boundary without
adding labels.</p>
<p><strong>Answer.</strong> Unlabelled data helps because it reveals the low-density region; if the
classes were not cluster-aligned (say labels alternate within one cluster), the same method would be
actively harmful.</p>
<p class="p-note"><strong>Common mistake.</strong> Assuming unlabelled data is always beneficial. It
is beneficial only in proportion to how well the cluster/manifold assumption holds.</p>
</div>

<h2>Python Implementation</h2>
<p>One dataset, three framings, to make the taxonomy concrete. The from-scratch block shows that the
difference is the objective, not the optimiser.</p>
<pre><code class="lang-python">import numpy as np
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split

X, y = load_iris(return_X_y=True)

# 1) supervised: use the labels
from sklearn.linear_model import LogisticRegression
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0)
sup = LogisticRegression(max_iter=1000).fit(Xtr, ytr)
print("supervised accuracy:", sup.score(Xte, yte))

# 2) unsupervised: throw the labels away and look for structure
from sklearn.cluster import KMeans
km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(X)
print("cluster sizes:", np.bincount(km.labels_))

# 3) semi-supervised: 10 labels, the rest unlabelled
from sklearn.semi_supervised import SelfTrainingClassifier
y_semi = np.full_like(y, -1)
labelled = np.random.default_rng(0).choice(len(y), 10, replace=False)
y_semi[labelled] = y[labelled]
semi = SelfTrainingClassifier(LogisticRegression(max_iter=1000)).fit(X, y_semi)
print("semi-supervised accuracy:", semi.score(X, y))
</code></pre>
<p>The supervised model reaches roughly 0.95 on the held-out split. The cluster sizes are about
$[50, 62, 38]$ — close to the true $[50,50,50]$, but the mapping from cluster index to species is
not known and cannot be assumed. The semi-supervised model with only ten labels typically lands
between the supervised score and chance, which is the honest picture: the unlabelled points help,
but ten labels are still very few.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Question</th><th>Supervised</th><th>Unsupervised</th><th>Reinforcement</th></tr></thead><tbody>
<tr><td>What is given</td><td>$(x,y)$ pairs</td><td>$x$ only</td><td>reward after acting</td></tr>
<tr><td>What is learned</td><td>$P(y\mid x)$ or $f(x)$</td><td>density, clusters, factors</td><td>policy or value function</td></tr>
<tr><td>Typical loss</td><td>cross-entropy, squared error</td><td>reconstruction, dispersion</td><td>temporal-difference error</td></tr>
<tr><td>Evaluation</td><td>held-out accuracy</td><td>silhouette, likelihood, downstream task</td><td>return over many episodes</td></tr>
<tr><td>Main failure</td><td>distribution shift</td><td>meaningless clusters</td><td>reward hacking, instability</td></tr>
</tbody></table>

<h2>Exam and Interview Preparation</h2>
<h3>Short answers</h3>
<ul>
<li><em>Difference between supervised and unsupervised?</em> Presence of targets; consequently a
direct loss versus a constructed objective.</li>
<li><em>Is clustering classification?</em> No — classification maps to known labels; clustering
discovers groups whose meaning must be assigned afterwards.</li>
<li><em>Why is self-supervised learning not unsupervised?</em> It has targets, but they are generated
from the data rather than annotated.</li>
</ul>
<h3>Long answers</h3>
<ul>
<li>Compare the three assumptions that justify semi-supervised learning, and give a dataset where
each fails.</li>
<li>Explain why the RL objective is non-stationary and what that implies for validation.</li>
</ul>
<h3>Common misconceptions</h3>
<ul>
<li>"Unsupervised learning is easier because there are no labels." It is harder to evaluate, not
easier to solve.</li>
<li>"Reinforcement learning is always sequential supervised learning." The feedback is evaluative,
not instructive: a reward says how good an action was, not what the right action was.</li>
</ul>
`,
  quiz: [
    {
      q: "A model predicts the next word of a sentence from the preceding words. This is",
      options: ["unsupervised learning", "self-supervised learning", "reinforcement learning", "association rule mining"],
      answer: 1,
      explain: "The target is derived from the data (the next token) rather than annotated, so it is self-supervised — a supervised loss on automatically generated labels.",
      level: "basic"
    },
    {
      q: "Which is a non-parametric model?",
      options: ["Logistic regression", "k-nearest neighbours", "A 3-layer perceptron", "Linear discriminant analysis"],
      answer: 1,
      explain: "k-NN keeps the training data and its effective complexity grows with n; the others have a fixed parameter count.",
      level: "basic"
    },
    {
      q: "Semi-supervised learning can hurt performance when",
      options: ["there are more unlabelled than labelled points", "the cluster assumption is violated", "the model is linear", "labels are balanced"],
      answer: 1,
      explain: "Methods that propagate labels through high-density regions fail when classes do not align with those regions.",
      level: "intermediate"
    },
    {
      q: "The key structural difference between RL and supervised learning is",
      options: ["RL uses neural networks", "the data distribution depends on the policy being learned", "RL has no loss function", "RL always needs more data"],
      answer: 1,
      explain: "Actions change the state distribution, so the learner trains on data it generates — a moving target that supervised learning does not face.",
      level: "intermediate"
    },
    {
      q: "Dimensionality reduction is an example of",
      options: ["supervised regression", "unsupervised learning", "reinforcement learning", "semi-supervised learning"],
      answer: 1,
      explain: "PCA and similar methods use only the inputs, constructing an objective (e.g. reconstruction error) without targets.",
      level: "basic"
    },
    {
      q: "Batch learning differs from online learning in that",
      options: ["batch learning cannot generalise", "batch learning fits once on a fixed sample while online learning updates continuously", "online learning needs no labels", "batch learning is always more accurate"],
      answer: 1,
      explain: "The distinction is about the data arrival model, not the algorithm family.",
      level: "basic"
    }
  ],
  formulas: [
    { name: "Supervised empirical risk", tex: "\\hat{\\theta}=\\arg\\min_{\\theta}\\frac{1}{n}\\sum_{i=1}^{n}L(y_i,f_\\theta(x_i))", vars: "theta = parameters, L = loss, (x_i,y_i) = labelled pairs", when: "Regression or classification with observed targets.", topic: "m1-02" },
    { name: "k-means objective (unsupervised)", tex: "\\min_{\\{C_k\\}}\\sum_{k=1}^{K}\\sum_{x\\in C_k}\\lVert x-\\mu_k\\rVert^2", vars: "C_k = cluster k, mu_k = its centroid", when: "Partitional clustering with K fixed.", topic: "m1-02" },
    { name: "Discounted return (RL)", tex: "G_t=\\sum_{k=0}^{\\infty}\\gamma^{k}R_{t+k+1}", vars: "gamma in [0,1) = discount factor, R = reward", when: "Continuing or episodic tasks with a reward signal.", topic: "m1-02" }
  ]
},
{
  id: "m1-03",
  module: 1,
  moduleTitle: "Introduction to Machine Learning",
  title: "Bias-Variance Trade-Off",
  subtitle: "Why expected test error splits into three parts, and how model complexity moves error between them",
  order: 3,
  summary: "Expected squared error decomposes into irreducible noise plus squared bias plus variance; complexity trades the last two against each other.",
  tags: ["bias", "variance", "decomposition", "complexity", "generalisation"],
  viz: "bias-variance",
  body: String.raw`
<p class="lead">A model can be wrong in two different ways: consistently wrong in the same direction,
or unstable across samples. The bias-variance decomposition turns that sentence into an identity,
and the identity tells you which knob to turn.</p>

<h2>Conceptual Foundation</h2>
<h3>The two failures</h3>
<p><strong>Bias</strong> is the error of the average model: how far the average prediction sits from
the truth. A straight line fitted to a curve has high bias — every sample produces a similar wrong
answer. <strong>Variance</strong> is how much the fitted model moves when the training sample changes:
a degree-15 polynomial has high variance — replace a few points and the curve swings wildly.</p>

<h3>Why the trade-off exists</h3>
<p>Flexibility buys the ability to fit the signal and, unavoidably, the noise. Restricting a model —
fewer features, shallower trees, stronger penalty — reduces variance but limits the patterns it can
represent, raising bias. There is no setting that minimises both, because both are functions of the
same capacity parameter moving in opposite directions.</p>

<div class="callout tip"><p class="c-title">Intuition from shooting</p>
<p>Bias is where your shots cluster relative to the bullseye; variance is how spread out the cluster
is. A tight cluster far from the target is high bias, low variance. A wide scatter centred on the
target is low bias, high variance. Test error is the expected distance from the bullseye, and it
counts both.</p></div>

<h3>Where each shows up</h3>
<ul>
<li>High bias: training and test error both high and close together; the model cannot fit even the
training data.</li>
<li>High variance: training error low, test error much higher; the gap is the symptom.</li>
<li>Both acceptable: the curves meet at their minimum — the capacity that matches the data.</li>
</ul>

<h3>What changes each one</h3>
<table class="tbl"><thead><tr><th>Action</th><th>Effect on bias</th><th>Effect on variance</th></tr></thead><tbody>
<tr><td>More features / deeper model</td><td>decreases</td><td>increases</td></tr>
<tr><td>More training data</td><td>unchanged</td><td>decreases</td></tr>
<tr><td>Stronger regularisation</td><td>increases</td><td>decreases</td></tr>
<tr><td>Averaging many models (bagging)</td><td>roughly unchanged</td><td>decreases</td></tr>
<tr><td>Boosting</td><td>decreases</td><td>can increase</td></tr>
</tbody></table>
<p>Note the asymmetry in the second row: more data does not fix bias. If the model class cannot
represent the truth, a million more samples will not help — the error floor is the bias.</p>

<h2>Mathematical Foundation</h2>
<h3>Setting and notation</h3>
<p>Let the data be generated as $y=f(x)+\varepsilon$ with $\mathbb{E}[\varepsilon]=0$ and
$\operatorname{Var}(\varepsilon)=\sigma^2$. A learning algorithm produces $\hat{f}$ from a random
training set $D$. Fix a test point $x_0$; the randomness is in $D$ and in $\varepsilon$.</p>

<h3>Derivation of the decomposition</h3>
<p>Expected squared prediction error at $x_0$:</p>
$$\mathbb{E}\big[(y-\hat{f}(x_0))^2\big]=\mathbb{E}\big[(f(x_0)+\varepsilon-\hat{f}(x_0))^2\big]$$
<p>Write $\hat{f}$ for $\hat{f}(x_0)$ and $f$ for $f(x_0)$, then expand the square:</p>
$$\mathbb{E}\big[(f+\varepsilon-\hat{f})^2\big]=\mathbb{E}\big[(f-\hat{f})^2\big]+2\,\mathbb{E}\big[\varepsilon(f-\hat{f})\big]+\mathbb{E}[\varepsilon^2]$$
<p>The cross term vanishes: $\varepsilon$ is independent of $D$ (hence of $\hat{f}$) and
$\mathbb{E}[\varepsilon]=0$, so
$\mathbb{E}[\varepsilon(f-\hat{f})]=\mathbb{E}[\varepsilon]\,\mathbb{E}[f-\hat{f}]=0$.
The last term is $\operatorname{Var}(\varepsilon)=\sigma^2$. Now add and subtract
$\mathbb{E}[\hat{f}]$ inside the first term:</p>
$$\mathbb{E}\big[(f-\hat{f})^2\big]=\mathbb{E}\Big[\big((f-\mathbb{E}[\hat{f}])+(\mathbb{E}[\hat{f}]-\hat{f})\big)^2\Big]$$
$$=(f-\mathbb{E}[\hat{f}])^2+2(f-\mathbb{E}[\hat{f}])\,\mathbb{E}\big[\mathbb{E}[\hat{f}]-\hat{f}\big]+\mathbb{E}\big[(\hat{f}-\mathbb{E}[\hat{f}])^2\big]$$
<p>The middle term is zero because $\mathbb{E}[\mathbb{E}[\hat{f}]-\hat{f}]=\mathbb{E}[\hat{f}]-\mathbb{E}[\hat{f}]=0$.
What remains is the squared distance from the truth to the average prediction, plus the variance of
the prediction around its own mean:</p>
$$\mathbb{E}\big[(y-\hat{f}(x_0))^2\big]=\underbrace{\big(f(x_0)-\mathbb{E}[\hat{f}(x_0)]\big)^2}_{\text{bias}^2}+\underbrace{\mathbb{E}\big[(\hat{f}(x_0)-\mathbb{E}[\hat{f}(x_0)])^2\big]}_{\text{variance}}+\underbrace{\sigma^2}_{\text{noise}}$$

<h3>Reading the identity</h3>
<ul>
<li>Only the noise term is unavoidable; it is the error of the best possible predictor
$\mathbb{E}[y\mid x]=f(x)$.</li>
<li>Bias and variance are properties of the <em>algorithm</em> at $x_0$, not of one fitted model.
You cannot read bias off a single fit; you need the distribution over training sets.</li>
<li>Integrating over $x_0$ with the input distribution gives the same decomposition for expected
test error.</li>
<li>For 0-1 loss the decomposition is not an exact sum of three terms; the analogous result is
$P(\text{error})=$ noise $+$ bias-like term $+$ variance-like term $-$ a positive interaction term.
State this if asked; the squared-loss version is the clean identity.</li>
</ul>

<h3>Why variance grows with capacity</h3>
<p>For ordinary least squares with $p$ parameters and $n$ samples, the variance at a point is
$\sigma^2\,\lVert x_0^{T}(X^{T}X)^{-1}x_0\rVert$, which grows as $p$ approaches $n$ and explodes when
the design is nearly collinear. Regularisation adds $\lambda I$ to $X^{T}X$, which shrinks the inverse
and hence the variance — at the cost of bias, as derived in the regularisation topic.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<p>The decomposition is a diagnostic, not a guarantee. Its limitations: it is exact only for squared
loss; it requires knowing $f$, which is available only in simulation; and it ignores estimation
error in $\sigma^2$. Its value is that it converts a vague worry ("is my model too complex?") into
two measurable symptoms — a gap (variance) or a floor (bias).</p>

<h2>Worked Numerical Problems</h2>
<div class="problem">
<p class="p-title">Problem 1 (basic) — computing bias and variance from repeated fits</p>
<p><strong>Given.</strong> At a test point $x_0$ the true value is $f(x_0)=10$. Five models were
fitted on five different training samples, predicting $8, 9, 10, 11, 12$. Noise variance
$\sigma^2=1$.</p>
<p><strong>Find.</strong> Bias$^2$, variance and expected squared error.</p>
<p><strong>Step 1.</strong> Mean prediction: $(8+9+10+11+12)/5=50/5=10$.</p>
<p><strong>Step 2.</strong> Bias$^2=(f-\mathbb{E}\hat{f})^2=(10-10)^2=0$.</p>
<p><strong>Step 3.</strong> Variance: deviations $-2,-1,0,1,2$, squares $4,1,0,1,4$, sum $10$,
average $10/5=2$.</p>
<p><strong>Step 4.</strong> Total $=0+2+1=3$.</p>
<p><strong>Answer.</strong> Bias$^2=0$, variance $=2$, expected squared error $=3$. This model is
unbiased but unstable.</p>
<p class="p-note"><strong>Common mistake.</strong> Dividing the variance by $n-1$ here. This is the
variance of a random variable over the distribution of training sets, so it uses $1/n$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — choosing capacity from the decomposition</p>
<p><strong>Given.</strong> Two candidate models for the same problem with $\sigma^2=1$:
model A has bias$^2=4.0$, variance $0.5$; model B has bias$^2=0.05$, variance $12.0$.</p>
<p><strong>Find.</strong> Expected test error of each, and which to deploy.</p>
<p><strong>Step 1.</strong> A: $4.0+0.5+1=5.5$.</p>
<p><strong>Step 2.</strong> B: $0.05+12.0+1=13.05$.</p>
<p><strong>Step 3.</strong> Compare: A is lower by $7.55$.</p>
<p><strong>Answer.</strong> Deploy A. B's near-zero bias is irrelevant: its variance is $24\times$
A's, and the noise floor of $1$ is common to both. The correct move is to regularise B toward A —
which is exactly what a penalty does.</p>
<p class="p-note"><strong>Common mistake.</strong> Choosing the model with the smallest bias. On
finite data, variance is usually the larger and more controllable term.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — how much variance does a penalty remove</p>
<p><strong>Given.</strong> A linear model with one standardised feature, $n=25$ samples, noise
variance $\sigma^2=1$. Unregularised, $\operatorname{Var}(\hat\beta)=\sigma^2/\sum_i x_i^2$ with
$\sum_i x_i^2=25$, so the variance is $0.04$. A ridge penalty $\lambda$ gives
$\operatorname{Var}(\hat\beta_\lambda)=\sigma^2\sum x_i^2/(\sum x_i^2+\lambda)^2$ and bias
$\beta\lambda/(\sum x_i^2+\lambda)$ with true $\beta=2$.</p>
<p><strong>Find.</strong> Bias$^2+$variance for $\lambda=0, 10, 40$.</p>
<p><strong>Step 1.</strong> $\lambda=0$: variance $=1\times25/625=0.04$, bias $=0$, total $0.04$.</p>
<p><strong>Step 2.</strong> $\lambda=10$: denominator $(35)^2=1225$, variance $=25/1225=0.0204$;
bias $=2\times10/35=0.571$, bias$^2=0.327$. Total $=0.347$.</p>
<p><strong>Step 3.</strong> $\lambda=40$: denominator $65^2=4225$, variance $=25/4225=0.0059$;
bias $=80/65=1.231$, bias$^2=1.515$. Total $=1.521$.</p>
<p><strong>Answer.</strong> Here $\lambda=0$ is optimal: with a well-conditioned design and
$n=25$, variance is already small, so any penalty only adds bias. The same calculation with
$\sum x_i^2=0.25$ (poorly scaled features) reverses the conclusion — which is why standardising
features before penalising is not optional.</p>
<p class="p-note"><strong>Common mistake.</strong> Assuming regularisation always helps. It helps
when variance dominates, and hurts when it does not.</p>
</div>

<h2>Python Implementation</h2>
<p>The decomposition is directly measurable by simulation: fix a true function, draw many training
sets, and compute the average prediction at each test point.</p>
<pre><code class="lang-python">import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(0)
f = lambda x: 0.5 + 0.34 * np.sin(2 * np.pi * x)
sigma, n_train, reps = 0.15, 20, 200

xtr = np.linspace(0.02, 0.98, n_train)
xte = np.linspace(0, 1, 60)

def fit(degree, x, y):
    return np.polyfit(x, y, degree)          # least squares, same as normal equations

def bias_variance(degree):
    preds = np.empty((reps, len(xte)))
    for r in range(reps):
        ytr = f(xtr) + rng.normal(0, sigma, n_train)
        preds[r] = np.polyval(fit(degree, xtr, ytr), xte)
    mean_pred = preds.mean(axis=0)
    bias2 = np.mean((mean_pred - f(xte)) ** 2)
    var   = np.mean(preds.var(axis=0))
    return bias2, var, bias2 + var + sigma ** 2

for d in (1, 3, 9, 15):
    b2, v, tot = bias_variance(d)
    print(f"degree {d:2d}: bias^2={b2:.4f}  var={v:.4f}  total={tot:.4f}")

degs = range(1, 16)
err = [bias_variance(d)[2] for d in degs]
plt.plot(list(degs), err, marker="o")
plt.xlabel("polynomial degree"); plt.ylabel("expected squared error")
plt.title("Bias-variance trade-off"); plt.show()
</code></pre>
<p>Expected shape: at degree 1 the total is dominated by bias$^2$ (roughly $0.06$); it falls to a
minimum near degree 3, where bias$^2$ and variance are comparable; by degree 15 the variance term
dominates and the total rises above $0.1$. The noise term $\sigma^2=0.0225$ never disappears — it is
the floor of the curve. This is the fastest way to see the trade-off without a textbook.</p>

<p>The practical version, when $f$ is unknown, is to estimate the two components from learning
curves — training error approximates bias$^2+\sigma^2$ in the limit, and the gap approximates
variance:</p>
<pre><code class="lang-python">from sklearn.model_selection import learning_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import LinearRegression

for d in (1, 9):
    model = make_pipeline(PolynomialFeatures(d), LinearRegression())
    sizes, train, test = learning_curve(model, xtr[:, None],
                                        f(xtr) + rng.normal(0, sigma, n_train),
                                        train_sizes=np.linspace(0.2, 1.0, 5), cv=5)
    print(d, "train err:", 1 - train.mean(axis=1), "cv err:", 1 - test.mean(axis=1))
</code></pre>
<p>For the degree-9 model the two curves stay far apart even at the largest sample size: variance is
the problem, and the fix is more data or more regularisation, not a better optimiser.</p>

<h2>Exam and Interview Preparation</h2>
<h3>Short answers</h3>
<ul>
<li><em>Define bias and variance of an estimator at a point.</em> Bias $=f-\mathbb{E}\hat f$;
variance $=\mathbb{E}[(\hat f-\mathbb{E}\hat f)^2]$.</li>
<li><em>Which term does more data reduce?</em> Variance. Bias is a property of the model class.</li>
<li><em>Does the trade-off hold for 0-1 loss?</em> Not as an exact sum; there is an extra interaction
term, but the qualitative tension remains.</li>
</ul>
<h3>Long answers</h3>
<ul>
<li>Derive the decomposition for squared loss, stating every independence assumption used.</li>
<li>Given a learning curve where train and validation error converge to a high value, diagnose the
problem and list three remedies in order of cost.</li>
</ul>
<h3>Derivation question</h3>
<p>Show that for $y=f(x)+\varepsilon$ with $\mathbb{E}\varepsilon=0$, the expected squared error
decomposes as stated, and explain why the cross term vanishes.</p>
<h3>Common misconceptions</h3>
<ul>
<li>"Bias and variance can both be reduced by a bigger model." Capacity moves them in opposite
directions; ensembling and more data are the exceptions that reduce variance without adding bias.</li>
<li>"Variance is noise." Noise is irreducible error in the target; variance is instability of the
estimator.</li>
</ul>
`,
  quiz: [
    {
      q: "A model has training error 0.01 and test error 0.35. The dominant term is most likely",
      options: ["bias squared", "variance", "irreducible noise", "none of these"],
      answer: 1,
      explain: "A large train-test gap indicates the fitted function changes a lot across samples: high variance.",
      level: "basic"
    },
    {
      q: "In the decomposition, which term cannot be reduced by any algorithm?",
      options: ["bias squared", "variance", "sigma squared (noise)", "the cross term"],
      answer: 2,
      explain: "Noise is the variance of y around f(x); even the true regression function incurs it.",
      level: "basic"
    },
    {
      q: "Adding 10x more training data will most directly reduce",
      options: ["bias", "variance", "noise", "the hypothesis class size"],
      answer: 1,
      explain: "More data stabilises the estimate (variance) but cannot help a model class that cannot represent the truth (bias).",
      level: "intermediate"
    },
    {
      q: "Bagging mainly reduces",
      options: ["bias", "variance", "noise", "the number of features"],
      answer: 1,
      explain: "Averaging many models fitted to bootstrap samples cancels their independent fluctuations, leaving bias roughly unchanged.",
      level: "intermediate"
    },
    {
      q: "For 0-1 loss the bias-variance decomposition",
      options: ["is an exact sum of three non-negative terms", "has an additional interaction term", "does not exist", "equals the squared-loss decomposition"],
      answer: 1,
      explain: "For classification the decomposition includes a term that can be negative, so the clean three-term identity holds only for squared loss.",
      level: "advanced"
    },
    {
      q: "A model with very high bias will show",
      options: ["low training error, high test error", "high training error and high test error close together", "low training error and low test error", "zero noise"],
      answer: 1,
      explain: "The model cannot even fit the training data, so both errors are high and the gap is small.",
      level: "basic"
    }
  ],
  formulas: [
    { name: "Bias-variance decomposition", tex: "\\mathbb{E}\\big[(y-\\hat f(x_0))^2\\big]=\\text{bias}^2+\\text{variance}+\\sigma^2", vars: "bias = f(x0) - E[f_hat(x0)], variance = E[(f_hat - E f_hat)^2], sigma^2 = noise", when: "Squared-error loss, i.i.d. sampling, noise independent of the training set.", topic: "m1-03" },
    { name: "Bias squared", tex: "\\text{bias}^2=\\big(f(x_0)-\\mathbb{E}_D[\\hat f(x_0)]\\big)^2", vars: "f = true function, E_D = expectation over training sets", when: "Any estimator; requires repeated sampling to estimate.", topic: "m1-03" },
    { name: "Variance", tex: "\\text{Var}=\\mathbb{E}_D\\big[(\\hat f(x_0)-\\mathbb{E}_D\\hat f(x_0))^2\\big]", vars: "f_hat = fitted model", when: "Same setting; measures instability across samples.", topic: "m1-03" },
    { name: "OLS prediction variance", tex: "\\operatorname{Var}(\\hat y_0)=\\sigma^2 x_0^{T}(X^{T}X)^{-1}x_0", vars: "x_0 = test point, X = design matrix, sigma^2 = noise variance", when: "Linear regression with fixed design; shows variance growth with p and collinearity.", topic: "m1-03" }
  ]
},
{
  id: "m1-04",
  module: 1,
  moduleTitle: "Introduction to Machine Learning",
  title: "Overfitting",
  subtitle: "When a model learns the sample instead of the pattern, and how to detect and control it",
  order: 4,
  summary: "Overfitting is low training error with high test error: the model has fitted noise, so its performance does not transfer.",
  tags: ["overfitting", "generalisation gap", "regularisation", "validation"],
  viz: "overfitting",
  body: String.raw`
<p class="lead">Overfitting is the failure mode where a model describes its training data more
precisely than it describes reality. It is diagnosed by a gap, not by an absolute number, and it is
controlled by capacity, data and regularisation — in that order of cost.</p>

<h2>Conceptual Foundation</h2>
<h3>Definition</h3>
<p>A hypothesis overfits when its empirical risk is low but its true risk is high: it has fitted
structure that exists in the sample but not in the population. Formally, overfitting is present when
$\hat{R}_n(h)$ is much smaller than $R(h)$, so that the generalisation gap is large and positive.</p>

<h3>What it looks like</h3>
<ul>
<li>Training loss keeps falling while validation loss bottoms out and rises.</li>
<li>The fitted function has wiggles that track individual points — high-frequency structure no
plausible data-generating process would produce.</li>
<li>Small changes in the training set produce large changes in predictions (high variance).</li>
<li>Learned weights become large with opposite signs, cancelling on training points but not
elsewhere.</li>
</ul>

<h3>Why it happens</h3>
<p>Three ingredients are enough: a flexible model, a small sample, and noise. With $p$ parameters
and $n$ observations, a model can interpolate up to $n$ points exactly whenever $p\ge n$. Real data
always contain noise, mislabelled examples and sampling artefacts, and a flexible model cannot
distinguish those from signal — it minimises the loss it can see.</p>

<h3>How to detect it</h3>
<div class="steps"><ol>
<li><strong>Hold out data.</strong> Compare training and validation error on the same metric. A gap
that persists across folds is evidence.</li>
<li><strong>Learning curves.</strong> Plot error against training-set size. Curves that converge to a
high value mean bias; curves that stay far apart mean variance.</li>
<li><strong>Cross-validation.</strong> $k$-fold CV gives a less noisy estimate and exposes
fold-to-fold instability.</li>
<li><strong>Compare against a trivial baseline.</strong> If a model beats the baseline in validation
by a suspiciously large margin, suspect leakage — the target or a proxy of it present in the
features.</li>
</ol></div>

<h3>How to control it</h3>
<table class="tbl"><thead><tr><th>Lever</th><th>How it works</th><th>Cost</th></tr></thead><tbody>
<tr><td>More data</td><td>Reduces variance directly</td><td>Often expensive or impossible</td></tr>
<tr><td>Reduce capacity</td><td>Fewer features, shallower trees, smaller network</td><td>Raises bias</td></tr>
<tr><td>Regularise</td><td>Penalty on weight magnitude</td><td>Needs a tuned strength</td></tr>
<tr><td>Early stopping</td><td>Stop when validation error rises</td><td>Needs a validation split</td></tr>
<tr><td>Ensemble</td><td>Average models to cancel variance</td><td>More compute</td></tr>
<tr><td>Data augmentation</td><td>Adds plausible variation</td><td>Domain knowledge required</td></tr>
</tbody></table>

<h2>Mathematical Foundation</h2>
<h3>The interpolation threshold</h3>
<p>Consider fitting $n$ distinct points with a polynomial of degree $d$, so there are $p=d+1$
parameters. The Vandermonde system $V\beta=y$ has an exact solution whenever $p\ge n$, so training
error is zero for any labels — including random ones. The model has not learned $f$; it has solved a
linear system. Consequently, training error alone is uninformative once $p$ approaches $n$.</p>

<h3>Weight growth and the variance of predictions</h3>
<p>For ridge regression the fitted weights are $\hat\beta=(X^{T}X+\lambda I)^{-1}X^{T}y$. As
$\lambda\to0$ and the design becomes ill-conditioned, the smallest eigenvalue of $X^{T}X$ approaches
zero, so $\lVert\hat\beta\rVert$ and $\operatorname{Var}(\hat y_0)$ grow without bound. Overfitting in
linear models is therefore visible as large weights.</p>

<h3>Model selection criteria</h3>
<p>Penalised likelihood criteria estimate test error from training error plus a complexity charge.
For a model with $k$ parameters, $n$ samples and Gaussian errors:</p>
$$\text{AIC}=2k-2\ln\hat L,\qquad \text{BIC}=k\ln n-2\ln\hat L$$
<p>For regression with residual sum of squares RSS, the small-sample corrected form is</p>
$$\text{AIC}_c=n\ln\!\left(\frac{\text{RSS}}{n}\right)+2k+\frac{2k(k+1)}{n-k-1}$$
<p>BIC charges more per parameter when $n>e^2\approx7.4$, so it selects smaller models than AIC.</p>

<h3>Double descent (worth knowing)</h3>
<p>Classical theory says test error is U-shaped in capacity. Empirically, heavily over-parameterised
models can improve again past the interpolation threshold: at $p=n$ the estimator is unstable, and
beyond it the minimum-norm interpolant becomes smooth again. This does not contradict the
bias-variance view; it shows that capacity alone is the wrong coordinate — the right one is the
effective capacity of the fitted solution.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<p>Overfitting is not a property of an algorithm but of an algorithm-data pair: the same model
overfits a 100-row dataset and generalises on a million rows. Detection always costs data
(a validation split) or computation (cross-validation). And a large gap is not always overfitting:
if the validation set is drawn from a different distribution, the gap measures shift, not variance.</p>

<h2>Worked Numerical Problems</h2>
<div class="problem">
<p class="p-title">Problem 1 (basic) — measuring the gap</p>
<p><strong>Given.</strong> Two models on the same split. Model A: train MSE $0.18$, validation MSE
$0.22$. Model B: train MSE $0.01$, validation MSE $0.42$.</p>
<p><strong>Find.</strong> Which overfits, and by how much.</p>
<p><strong>Step 1.</strong> Gap A $=0.22-0.18=0.04$; ratio $0.22/0.18=1.22$.</p>
<p><strong>Step 2.</strong> Gap B $=0.42-0.01=0.41$; ratio $0.42/0.01=42$.</p>
<p><strong>Step 3.</strong> Compare validation errors directly: A $0.22<$ B $0.42$.</p>
<p><strong>Answer.</strong> B overfits severely. Deploy A: it is worse on training data and better on
the data that matters.</p>
<p class="p-note"><strong>Common mistake.</strong> Reporting the ratio alone. A ratio can look huge
when both errors are tiny and practically identical; always report the absolute gap and the
validation error.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — AIC versus BIC on the same fits</p>
<p><strong>Given.</strong> $n=200$ observations. Model 1: $k=3$ parameters, RSS $=180$. Model 2:
$k=8$ parameters, RSS $=160$. Use $\text{AIC}=n\ln(\text{RSS}/n)+2k$ and
$\text{BIC}=n\ln(\text{RSS}/n)+k\ln n$.</p>
<p><strong>Find.</strong> Which model each criterion selects.</p>
<p><strong>Step 1.</strong> Model 1: $\text{RSS}/n=0.9$, $\ln 0.9=-0.10536$,
$n\ln(\cdot)=-21.07$. AIC $=-21.07+6=-15.07$. BIC $=-21.07+3\times5.298=-21.07+15.89=-5.18$.</p>
<p><strong>Step 2.</strong> Model 2: $\text{RSS}/n=0.8$, $\ln 0.8=-0.22314$,
$n\ln(\cdot)=-44.63$. AIC $=-44.63+16=-28.63$. BIC $=-44.63+8\times5.298=-44.63+42.39=-2.24$.</p>
<p><strong>Step 3.</strong> Lower is better. AIC: model 2 ($-28.63<-15.07$). BIC: model 1
($-5.18<-2.24$).</p>
<p><strong>Answer.</strong> AIC prefers the larger model, BIC the smaller — BIC's charge of
$\ln 200=5.30$ per parameter exceeds AIC's charge of $2$.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting that AIC and BIC are on a log scale and
only differences are meaningful; their absolute values have no interpretation.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — how much data removes a given gap</p>
<p><strong>Given.</strong> In a simulation the variance term at a test point is $0.30$ with $n=500$
training samples and falls as $1/n$; bias$^2=0.02$; noise $\sigma^2=0.05$.</p>
<p><strong>Find.</strong> The sample size at which the total expected error falls below $0.10$.</p>
<p><strong>Step 1.</strong> Variance at $n$: $0.30\times(500/n)$.</p>
<p><strong>Step 2.</strong> Total $=0.02+0.05+150/n=0.07+150/n$.</p>
<p><strong>Step 3.</strong> Require $150/n<0.03$, so $n>5000$.</p>
<p><strong>Answer.</strong> About $5000$ samples. Observe the ceiling: as $n\to\infty$ the error
approaches $0.07$, so no amount of data reaches $0.05$ — that floor is bias plus noise, and only a
better model class lowers the bias part.</p>
<p class="p-note"><strong>Common mistake.</strong> Collecting data to fix a bias problem. If the
asymptote of the learning curve is above target, the model class must change.</p>
</div>

<h2>Python Implementation</h2>
<pre><code class="lang-python">import numpy as np

rng = np.random.default_rng(1)
n = 30
x = np.sort(rng.uniform(0, 1, n))
y_true = np.sin(2 * np.pi * x)
y = y_true + rng.normal(0, 0.2, n)

xtr, ytr = x[:20], y[:20]
xva, yva = x[20:], y[20:]

for d in (1, 3, 9, 17):
    coef = np.polyfit(xtr, ytr, d)
    tr = np.mean((np.polyval(coef, xtr) - ytr) ** 2)
    va = np.mean((np.polyval(coef, xva) - yva) ** 2)
    print(f"degree {d:2d}  train {tr:.4f}  val {va:.4f}  gap {va - tr:+.4f}")
</code></pre>
<p>Expect the training error to fall monotonically to essentially zero at degree 17 (which has 18
parameters for 20 points) while validation error rises after degree 3. The gap changes sign and
grows: that is the signature to look for.</p>

<p>Two standard remedies, in code:</p>
<pre><code class="lang-python">from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import RidgeCV
from sklearn.model_selection import cross_val_score

# 1) regularisation: choose lambda by cross-validation instead of guessing
pipe = make_pipeline(PolynomialFeatures(9), RidgeCV(alphas=np.logspace(-4, 2, 30)))
scores = cross_val_score(pipe, np.r_[xtr, xva][:, None], np.r_[ytr, yva],
                         cv=5, scoring="neg_mean_squared_error")
print("CV MSE:", -scores.mean())

# 2) early stopping in a boosting model
from sklearn.ensemble import GradientBoostingRegressor
gb = GradientBoostingRegressor(n_estimators=2000, learning_rate=0.05,
                               validation_fraction=0.2, n_iter_no_change=20,
                               random_state=0).fit(xtr[:, None], ytr)
print("trees actually used:", gb.n_estimators_)
</code></pre>
<p><code>RidgeCV</code> picks the penalty that minimises cross-validated error, which is a direct
estimate of the quantity you care about. <code>n_iter_no_change</code> stops boosting when the
internal validation loss stops improving; the printed tree count is usually far below 2000, and
everything after the stopping point would have been overfitting.</p>

<h2>Exam and Interview Preparation</h2>
<h3>Short answers</h3>
<ul>
<li><em>Define overfitting in one sentence.</em> Low empirical risk with high true risk: the model
has fitted noise.</li>
<li><em>Three signs?</em> Diverging train/validation curves, wiggly decision boundaries, large
weights.</li>
<li><em>Does more data always fix it?</em> It reduces the variance part; a bias problem remains.</li>
</ul>
<h3>Long answers</h3>
<ul>
<li>Explain, with the interpolation argument, why training error is meaningless once $p\ge n$.</li>
<li>Describe how $k$-fold cross-validation estimates generalisation error and where it fails
(temporal data, grouped data, small $k$).</li>
</ul>
<h3>Common misconceptions</h3>
<ul>
<li>"Overfitting means the model is too complex." Complexity is relative to sample size and noise
level.</li>
<li>"Dropout/regularisation is always safe." Both add bias; on an underfitting model they make
things worse.</li>
<li>"Validation error equals test error." Validation error is optimistic after you have used it to
choose hyperparameters.</li>
</ul>
`,
  quiz: [
    {
      q: "The clearest single symptom of overfitting is",
      options: ["high training error", "a large positive train-validation gap", "high bias", "low model capacity"],
      answer: 1,
      explain: "Overfitting is defined by the gap between empirical and true risk; the gap is what you can measure.",
      level: "basic"
    },
    {
      q: "A polynomial of degree 25 fitted to 20 points will have training error",
      options: ["equal to the noise variance", "exactly zero", "higher than test error", "undefined"],
      answer: 1,
      explain: "26 parameters for 20 equations gives an exact fit for any labels, so the residual sum of squares is zero.",
      level: "intermediate"
    },
    {
      q: "Which remedy does NOT reduce variance?",
      options: ["Adding more training data", "Increasing model capacity", "Ridge regularisation", "Bagging"],
      answer: 1,
      explain: "More capacity increases variance; the other three reduce it.",
      level: "basic"
    },
    {
      q: "BIC penalises each parameter by ln(n) rather than 2, so compared with AIC it",
      options: ["selects larger models", "selects smaller models", "is identical for n > 7", "cannot be used in regression"],
      answer: 1,
      explain: "For n > e² ≈ 7.4, ln n > 2, so BIC charges more per parameter and prefers simpler models.",
      level: "advanced"
    },
    {
      q: "Early stopping works because",
      options: ["it reduces the learning rate", "validation error starts rising once the model begins fitting noise", "it removes features", "it increases the training set"],
      answer: 1,
      explain: "Training longer first reduces bias, then increases variance; stopping at the validation minimum picks the best point on that curve.",
      level: "intermediate"
    },
    {
      q: "A model shows 99% validation accuracy but 62% on a fresh sample from production. The most likely cause is",
      options: ["overfitting to the validation set or distribution shift", "insufficient capacity", "too much regularisation", "the noise term"],
      answer: 0,
      explain: "Either repeated tuning made the validation set optimistic, or production data come from a different distribution — neither is classic variance.",
      level: "advanced"
    }
  ],
  formulas: [
    { name: "Generalisation gap", tex: "\\text{gap}=R(h)-\\hat R_n(h)", vars: "R = true risk, R_hat = empirical risk", when: "Any supervised model; a large positive gap suggests overfitting.", topic: "m1-04" },
    { name: "AIC", tex: "\\text{AIC}=2k-2\\ln\\hat L", vars: "k = parameters, L_hat = maximised likelihood", when: "Comparing models fitted by maximum likelihood on the same data.", topic: "m1-04" },
    { name: "BIC", tex: "\\text{BIC}=k\\ln n-2\\ln\\hat L", vars: "n = sample size, k = parameters", when: "Consistent model selection; prefers smaller models than AIC.", topic: "m1-04" },
    { name: "AIC for regression (small sample)", tex: "\\text{AIC}_c=n\\ln\\!\\left(\\frac{\\text{RSS}}{n}\\right)+2k+\\frac{2k(k+1)}{n-k-1}", vars: "RSS = residual sum of squares", when: "Gaussian errors and n/k below about 40.", topic: "m1-04" }
  ]
},
{
  id: "m1-05",
  module: 1,
  moduleTitle: "Introduction to Machine Learning",
  title: "Underfitting",
  subtitle: "When the model is too simple for the signal, and why more data cannot rescue it",
  order: 5,
  summary: "Underfitting is high error on both training and test data: the hypothesis class cannot represent the pattern.",
  tags: ["underfitting", "bias", "capacity", "learning curves"],
  viz: null,
  body: String.raw`
<p class="lead">Underfitting is the mirror image of overfitting and the more expensive mistake,
because no amount of data fixes it. The model is too rigid for the signal; the error floor is bias.</p>

<h2>Conceptual Foundation</h2>
<h3>Definition</h3>
<p>A hypothesis underfits when it has high empirical risk as well as high true risk: it cannot even
represent the training data. In bias-variance language, bias dominates and the two error curves meet
at a value well above the noise floor.</p>

<h3>What it looks like</h3>
<ul>
<li>Training and validation error are close to each other but both are high.</li>
<li>The residual plot shows structure — curvature, clusters, a trend — not random scatter.</li>
<li>A straight line fitted to a curve leaves systematic errors at both ends.</li>
<li>Adding features or capacity improves both training and validation error.</li>
</ul>

<h3>Why it happens</h3>
<ul>
<li><strong>The class is too small.</strong> A linear model cannot represent an interaction or a
periodic pattern.</li>
<li><strong>The features are wrong.</strong> The signal is in a variable that was not measured, or
entered in a form (e.g. only a sum) that destroys it.</li>
<li><strong>Regularisation is too strong.</strong> Over-penalising drives weights toward zero, which
is underfitting by another route.</li>
<li><strong>Training stopped too early.</strong> An under-trained model is an underfitted model.</li>
<li><strong>Labels are wrong.</strong> If a large fraction of labels is noise, the achievable accuracy
is capped; the model looks underfitted because no model can do better.</li>
</ul>

<h3>Diagnosing it properly</h3>
<div class="steps"><ol>
<li>Compute training error on the final model, not just validation error.</li>
<li>Compare with the noise floor: if the Bayes error is unknown, fit a very flexible model to
estimate the best achievable error.</li>
<li>Plot residuals against each feature; systematic shape means missing structure.</li>
<li>Run a learning curve: if the two curves converge to the same high value, it is bias, not
variance.</li>
</ol></div>

<h3>Fixes, cheapest first</h3>
<ul>
<li>Add the missing feature or a transformation (log, square, interaction).</li>
<li>Increase capacity: polynomial terms, deeper trees, more layers, more neighbours' information.</li>
<li>Reduce the regularisation strength or remove the penalty.</li>
<li>Train longer, or fix a learning rate that is too small to make progress.</li>
<li>Change the model family entirely — the signal may be non-linear or non-additive.</li>
</ul>

<h2>Mathematical Foundation</h2>
<h3>Approximation versus estimation error</h3>
<p>Total error splits into an approximation part and an estimation part. Let
$h^{*}=\arg\min_{h\in H}R(h)$ be the best hypothesis in the class. Then</p>
$$R(\hat h)-R_{\text{Bayes}}=\underbrace{\big(R(h^{*})-R_{\text{Bayes}}\big)}_{\text{approximation}}+\underbrace{\big(R(\hat h)-R(h^{*})\big)}_{\text{estimation}}$$
<p>Underfitting is large approximation error: $R(h^*)$ itself is far above the Bayes rate, so no
sample size helps. Overfitting is large estimation error. This is the decomposition to quote when
asked why "more data" and "more capacity" are different remedies.</p>

<h3>Linear model on quadratic truth</h3>
<p>Suppose the truth is $y=\beta_0+\beta_1x+\beta_2x^2+\varepsilon$ but we fit
$\hat y=a+bx$. The best linear approximation minimises $\mathbb{E}[(f(x)-a-bx)^2]$ over $a,b$,
which yields a residual equal to the part of $\beta_2x^2$ orthogonal to $\{1,x\}$. Because $x^2$ has
a non-zero projection on both, the fitted line is biased at every point except where the projection
vanishes. The bias does not shrink as $n\to\infty$; it is a property of the class.</p>

<h3>How much bias does the omitted term cost?</h3>
<p>With $x\sim\mathcal{U}[-1,1]$, $\mathbb{E}[x^2]=1/3$, $\mathbb{E}[x]=0$,
$\mathbb{E}[x^3]=0$, $\mathbb{E}[x^4]=1/5$. Projecting $x^2$ onto $\{1,x\}$ gives
$\text{proj}=1/3$. The residual is $x^2-1/3$, whose mean square is
$\mathbb{E}[x^4]-2(1/3)\mathbb{E}[x^2]+1/9=1/5-2/9+1/9=1/5-1/9=4/45\approx0.0889$.
So the irreducible bias of the linear fit is $\beta_2^2\times0.0889$ — a number you can compute
without any data.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<p>Underfitting has one advantage: such models are stable and cheap, and they fail visibly rather
than silently. The disadvantage is that the error is not recoverable by data collection. Detecting it
requires knowing the training error, which is why teams that only monitor validation metrics often
misdiagnose a bias problem as a data problem and buy more data that cannot help.</p>

<h2>Worked Numerical Problems</h2>
<div class="problem">
<p class="p-title">Problem 1 (basic) — reading a learning curve</p>
<p><strong>Given.</strong> A model trained at $n=200, 1000, 5000$ samples gives training MSE
$1.42, 1.40, 1.39$ and validation MSE $1.55, 1.47, 1.42$. Noise variance is estimated at $0.25$.</p>
<p><strong>Find.</strong> The diagnosis.</p>
<p><strong>Step 1.</strong> The gap at $n=5000$ is $1.42-1.39=0.03$ — essentially closed.</p>
<p><strong>Step 2.</strong> Both curves are converging to about $1.4$, which is $5.6\times$ the noise
floor $0.25$.</p>
<p><strong>Step 3.</strong> More data moved the validation error by only $0.13$ over a $25\times$
increase in $n$.</p>
<p><strong>Answer.</strong> Underfitting. The asymptote is set by bias, so the fix is a richer model
or better features, not more data.</p>
<p class="p-note"><strong>Common mistake.</strong> Reading the falling validation curve as "more data
is working". The relevant number is the asymptote, not the last step.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — bias from omitting a quadratic term</p>
<p><strong>Given.</strong> Truth $y=2+3x+1.5x^2+\varepsilon$ with $x\sim\mathcal{U}[-1,1]$ and
$\sigma^2=0.3$. You fit a straight line by least squares.</p>
<p><strong>Find.</strong> The asymptotic bias$^2$ of the fit and the total expected error.</p>
<p><strong>Step 1.</strong> Projection of $x^2$ on $\{1,x\}$ is $1/3$ (computed above).</p>
<p><strong>Step 2.</strong> Mean square of the residual: $\mathbb{E}[(x^2-1/3)^2]=4/45=0.0889$.</p>
<p><strong>Step 3.</strong> Bias$^2=\beta_2^2\times0.0889=1.5^2\times0.0889=2.25\times0.0889=0.200$.</p>
<p><strong>Step 4.</strong> Total expected error $=$ bias$^2+$variance$+$noise. With large $n$ the
variance tends to zero, so total $\to0.200+0.3=0.500$.</p>
<p><strong>Answer.</strong> The linear model can never beat $0.50$ mean squared error here, while the
correct quadratic model achieves $0.30$ — the noise floor. That $0.20$ is pure approximation
error.</p>
<p class="p-note"><strong>Common mistake.</strong> Adding a squared term but forgetting the
interaction/cross terms when the truth has several features; the omitted structure is what costs.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — over-regularisation as underfitting</p>
<p><strong>Given.</strong> Ridge regression on standardised features with $\hat\beta=(X^{T}X+\lambda I)^{-1}X^{T}y$.
The unpenalised solution has $\hat\beta_{\text{OLS}}=(1.8,-0.9,2.4)$ and
$\operatorname{diag}(X^{T}X)=(25,25,25)$. Let $\lambda=100$.</p>
<p><strong>Find.</strong> The ridge solution if features were orthogonal, and the shrinkage factor.</p>
<p><strong>Step 1.</strong> For an orthogonal design $X^{T}X=\text{diag}(25,25,25)$, so
$\hat\beta_j=\hat\beta_{\text{OLS},j}\cdot\frac{25}{25+\lambda}$.</p>
<p><strong>Step 2.</strong> Factor $=25/125=0.2$.</p>
<p><strong>Step 3.</strong> New coefficients: $(0.36,-0.18,0.48)$.</p>
<p><strong>Answer.</strong> An $80\%$ shrinkage toward zero. The model now predicts roughly one fifth
of the signal it should — textbook underfitting caused by regularisation, not by the model family.
$\lambda$ must be tuned, not chosen by magnitude.</p>
<p class="p-note"><strong>Common mistake.</strong> Using a large default $\lambda$ "for safety". Any
penalty large enough to stabilise also distorts; cross-validate it.</p>
</div>

<h2>Python Implementation</h2>
<pre><code class="lang-python">import numpy as np

rng = np.random.default_rng(3)
n = 400
x = rng.uniform(-1, 1, n)
y = 2 + 3 * x + 1.5 * x ** 2 + rng.normal(0, 0.55, n)   # sigma^2 = 0.3

def fit_eval(degree):
    X = np.vander(x, degree + 1, increasing=True)
    beta, *_ = np.linalg.lstsq(X, y, rcond=None)
    pred = X @ beta
    return np.mean((pred - y) ** 2)

for d in (1, 2, 3, 8):
    print(f"degree {d}: MSE = {fit_eval(d):.4f}")

# residual structure is the tell: a linear fit leaves a parabola
X1 = np.vander(x, 2, increasing=True)
b1, *_ = np.linalg.lstsq(X1, y, rcond=None)
resid = y - X1 @ b1
print("corr(residual, x^2) =", np.corrcoef(resid, x ** 2)[0, 1].round(3))
</code></pre>
<p>The degree-1 model plateaus near $0.50$ (bias $0.20$ plus noise $0.30$), while degree 2 reaches
about $0.30$ — the noise floor. The residual correlation with $x^2$ is strongly positive for the
linear fit and near zero for the quadratic one: structured residuals are the fingerprint of
underfitting.</p>

<p>The library route, with a learning curve that separates bias from variance:</p>
<pre><code class="lang-python">from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import PolynomialFeatures
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import learning_curve

for d in (1, 2):
    pipe = make_pipeline(PolynomialFeatures(d), LinearRegression())
    sizes, tr, va = learning_curve(pipe, x[:, None], y, cv=5,
                                   train_sizes=np.linspace(0.1, 1.0, 6),
                                   scoring="neg_mean_squared_error")
    print(d, "train MSE:", (-tr.mean(axis=1)).round(3), "cv MSE:", (-va.mean(axis=1)).round(3))
</code></pre>
<p>For degree 1 both curves flatten at about $0.5$ and stay together — high bias. For degree 2 they
flatten at about $0.3$ — the floor set by the noise.</p>

<h2>Exam and Interview Preparation</h2>
<h3>Short answers</h3>
<ul>
<li><em>Define underfitting.</em> High empirical and high true risk; the class cannot represent the
signal.</li>
<li><em>Why can't more data help?</em> The error floor is approximation error, which is independent
of $n$.</li>
<li><em>Give three remedies.</em> More capacity, better features, less regularisation.</li>
</ul>
<h3>Long answers</h3>
<ul>
<li>Distinguish approximation error from estimation error, and map each to underfitting and
overfitting.</li>
<li>Given a learning curve with both curves flat and high, derive the conclusion and the cheapest
fix.</li>
</ul>
<h3>Common misconceptions</h3>
<ul>
<li>"Underfitting means the model is simple." It means the model is too simple <em>for the data</em>;
a 100-layer network with a huge penalty can underfit.</li>
<li>"Low variance means a good model." A constant predictor has zero variance and maximum bias.</li>
</ul>
`,
  quiz: [
    {
      q: "Training MSE 1.39 and validation MSE 1.42 with a noise floor of 0.25 indicates",
      options: ["overfitting", "underfitting", "a well-fitted model", "label leakage"],
      answer: 1,
      explain: "Both errors are close but far above the achievable floor: the model class is too rigid.",
      level: "basic"
    },
    {
      q: "Which change is most likely to fix underfitting?",
      options: ["Increase the regularisation strength", "Add interaction features and raise capacity", "Collect more data", "Remove features"],
      answer: 1,
      explain: "Underfitting needs more representational power; the other options reduce it.",
      level: "basic"
    },
    {
      q: "The part of the error that does not shrink as n grows is",
      options: ["estimation error", "approximation error", "variance", "sampling noise in the validation set"],
      answer: 1,
      explain: "Approximation error depends on the hypothesis class, not on how much data you have.",
      level: "intermediate"
    },
    {
      q: "Structured (non-random) residuals indicate",
      options: ["the model has captured the signal", "the model is missing structure", "the noise is Gaussian", "the sample is too large"],
      answer: 1,
      explain: "Pattern in residuals means the fitted function leaves predictable variation unexplained.",
      level: "basic"
    },
    {
      q: "A ridge penalty of lambda = 100 with diag(X^T X) = 25 shrinks coefficients by a factor of",
      options: ["0.8", "0.25", "0.2", "5"],
      answer: 2,
      explain: "The factor is 25/(25+100) = 0.2, so 80% of each coefficient is removed.",
      level: "advanced"
    },
    {
      q: "An underfitted model typically has",
      options: ["high bias, low variance", "low bias, high variance", "high bias, high variance", "low bias, low variance"],
      answer: 0,
      explain: "Rigid models produce similar predictions across samples (low variance) but are consistently wrong (high bias).",
      level: "basic"
    }
  ],
  formulas: [
    { name: "Error decomposition by class", tex: "R(\\hat h)-R_{\\text{Bayes}}=\\big(R(h^*)-R_{\\text{Bayes}}\\big)+\\big(R(\\hat h)-R(h^*)\\big)", vars: "h* = best hypothesis in H, R_Bayes = lowest possible risk", when: "Any supervised problem; separates approximation from estimation error.", topic: "m1-05" },
    { name: "Bias of an omitted quadratic term", tex: "\\text{bias}^2=\\beta_2^2\\,\\mathbb{E}\\big[(x^2-\\mathbb{E}[x^2\\mid 1,x])^2\\big]", vars: "beta_2 = true quadratic coefficient", when: "Linear fit to quadratic truth; for x uniform on [-1,1] the expectation is 4/45.", topic: "m1-05" },
    { name: "Ridge shrinkage (orthogonal design)", tex: "\\hat\\beta_j^{\\text{ridge}}=\\hat\\beta_j^{\\text{OLS}}\\cdot\\frac{\\sum_i x_{ij}^2}{\\sum_i x_{ij}^2+\\lambda}", vars: "lambda = penalty strength", when: "Standardised, uncorrelated features; shows over-penalisation as a source of bias.", topic: "m1-05" }
  ]
},
{
  id: "m1-06",
  module: 1,
  moduleTitle: "Introduction to Machine Learning",
  title: "Regularization",
  subtitle: "Adding a penalty to the loss to trade a little bias for a lot of variance",
  order: 6,
  summary: "Ridge shrinks weights smoothly, lasso drives some to exactly zero, and both turn an unstable fit into a stable one.",
  tags: ["regularization", "ridge", "lasso", "elastic net", "shrinkage"],
  viz: "regularization",
  body: String.raw`
<p class="lead">Regularisation is the deliberate introduction of bias to buy stability. It is the
cheapest way to control variance, and the only one that also performs feature selection.</p>

<h2>Conceptual Foundation</h2>
<h3>Definition</h3>
<p>Regularisation adds a penalty term $\Omega(\theta)$ to the empirical risk:</p>
$$\hat\theta=\arg\min_{\theta}\ \hat R_n(\theta)+\lambda\,\Omega(\theta)$$
<p>The penalty is large when the parameters are large, so the optimiser prefers solutions with small
weights. $\lambda\ge0$ is a hyperparameter: at $\lambda=0$ the model is unregularised, and as
$\lambda\to\infty$ all weights go to zero.</p>

<h3>Why penalise magnitude</h3>
<p>Large weights make predictions sensitive to inputs, and sensitivity is variance. In linear
regression, large coefficients arise from collinearity — nearly duplicate features let the fit
cancel huge opposite weights — and such solutions transfer badly. Penalising magnitude restores a
unique, stable solution even when $X^{T}X$ is singular, which is why ridge regression is the standard
tool when $p>n$.</p>

<h3>The three standard penalties</h3>
<table class="tbl"><thead><tr><th>Name</th><th>Penalty</th><th>Behaviour</th></tr></thead><tbody>
<tr><td>Ridge (L2)</td><td>$\lambda\sum_j\beta_j^2$</td><td>Shrinks all coefficients smoothly; keeps correlated features together</td></tr>
<tr><td>Lasso (L1)</td><td>$\lambda\sum_j|\beta_j|$</td><td>Drives some coefficients to exactly zero; performs selection</td></tr>
<tr><td>Elastic net</td><td>$\lambda_1\sum|\beta_j|+\lambda_2\sum\beta_j^2$</td><td>Selection plus grouping of correlated features</td></tr>
</tbody></table>

<h3>Why L1 produces exact zeros</h3>
<p>The L1 ball has corners on the axes. The constraint region $\lVert\beta\rVert_1\le t$ touches the
elliptical contours of the loss at a corner far more often than at a smooth face, and a corner has
some coordinates exactly zero. Geometrically this is the whole story; algebraically it is the
soft-threshold operator derived below.</p>

<div class="callout warn"><p class="c-title">Penalise the right scale</p>
<p>Never penalise an intercept, and always standardise features first. A feature measured in
thousands gets a small coefficient and is barely penalised, while one measured in fractions gets a
large coefficient and is penalised hard — the penalty would then encode units rather than
importance.</p></div>

<h2>Mathematical Foundation</h2>
<h3>Ridge regression: closed form</h3>
<p>Objective:</p>
$$J(\beta)=\lVert y-X\beta\rVert^2+\lambda\lVert\beta\rVert^2$$
<p>Expand and differentiate:</p>
$$J(\beta)=y^{T}y-2y^{T}X\beta+\beta^{T}X^{T}X\beta+\lambda\beta^{T}\beta$$
$$\frac{\partial J}{\partial\beta}=-2X^{T}y+2X^{T}X\beta+2\lambda\beta$$
<p>Set to zero and solve:</p>
$$(X^{T}X+\lambda I)\hat\beta=X^{T}y\quad\Longrightarrow\quad\hat\beta_{\text{ridge}}=(X^{T}X+\lambda I)^{-1}X^{T}y$$
<p>Adding $\lambda I$ shifts every eigenvalue of $X^{T}X$ up by $\lambda$, so the matrix is invertible
even when $X^{T}X$ is not, and the inverse's largest eigenvalue is bounded by $1/\lambda$.</p>

<h3>Ridge as shrinkage in the eigenbasis</h3>
<p>Let $X^{T}X=Q\Lambda Q^{T}$ with $\Lambda=\operatorname{diag}(\lambda_1,\dots,\lambda_p)$. Then</p>
$$\hat\beta_{\text{ridge}}=Q(\Lambda+\lambda I)^{-1}\Lambda Q^{T}\hat\beta_{\text{OLS}}$$
<p>So along the $j$-th principal direction of the design, the OLS coefficient is multiplied by
$\frac{\lambda_j}{\lambda_j+\lambda}$. Directions with large variance are barely shrunk; directions
with tiny variance — the unstable, collinear ones — are shrunk almost to nothing. That is precisely
the behaviour we want, and it explains why ridge is a stabiliser rather than a selector: the factor
is never exactly zero.</p>

<h3>Lasso: the soft-threshold solution</h3>
<p>With orthonormal features the lasso objective decouples:</p>
$$\min_{\beta_j}\ \big(\hat\beta_j^{\text{OLS}}-\beta_j\big)^2+\lambda|\beta_j|$$
<p>The subgradient condition gives the soft-threshold estimator:</p>
$$\hat\beta_j^{\text{lasso}}=\operatorname{sign}(\hat\beta_j^{\text{OLS}})\max\big(|\hat\beta_j^{\text{OLS}}|-\lambda/2,\ 0\big)$$
<p>Any coefficient whose OLS value is smaller than the threshold is set exactly to zero. This is the
algebraic counterpart of the corner geometry.</p>

<h3>Bayesian reading</h3>
<p>Ridge is the MAP estimate under a Gaussian prior $\beta\sim\mathcal{N}(0,\tau^2 I)$ with
$\lambda=\sigma^2/\tau^2$; lasso is the MAP estimate under a Laplace prior. Regularisation is
therefore a statement of prior belief that large weights are unlikely.</p>

<h3>Choosing $\lambda$</h3>
<p>Cross-validate. The ridge objective has a closed form for each $\lambda$, so a grid of 100 values
costs one eigendecomposition plus cheap solves. Use <code>RidgeCV</code> or
<code>LassoCV</code> with an inner CV loop, and report the one-standard-error rule choice if you want
a sparser model.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<ul>
<li><strong>Advantages.</strong> Stabilises collinear designs; enables $p>n$; reduces variance;
lasso gives interpretable sparse models; cheap to fit for a whole path of $\lambda$.</li>
<li><strong>Disadvantages.</strong> Introduces bias; requires standardisation; lasso arbitrarily picks
one of several correlated features; $\lambda$ needs tuning; the penalty assumes nothing about
structure (no grouping unless elastic net).</li>
<li><strong>Limitations.</strong> Regularisation cannot fix a missing feature or a wrong model family.
It reduces variance; it does not reduce approximation error.</li>
</ul>

<h2>Worked Numerical Problems</h2>
<div class="problem">
<p class="p-title">Problem 1 (basic) — ridge versus OLS in closed form</p>
<p><strong>Given.</strong> $X^{T}X=\begin{pmatrix}4&2\\2&3\end{pmatrix}$,
$X^{T}y=\begin{pmatrix}10\\8\end{pmatrix}$, $\lambda=1$.</p>
<p><strong>Find.</strong> The OLS and ridge solutions.</p>
<p><strong>Step 1.</strong> OLS: $\det=12-4=8$; inverse $=\frac{1}{8}\begin{pmatrix}3&-2\\-2&4\end{pmatrix}$.</p>
<p><strong>Step 2.</strong> $\hat\beta_{\text{OLS}}=\frac{1}{8}\begin{pmatrix}3(10)-2(8)\\ -2(10)+4(8)\end{pmatrix}=\frac{1}{8}\begin{pmatrix}14\\12\end{pmatrix}=\begin{pmatrix}1.75\\1.50\end{pmatrix}$.</p>
<p><strong>Step 3.</strong> Ridge: $X^{T}X+I=\begin{pmatrix}5&2\\2&4\end{pmatrix}$, $\det=20-4=16$.</p>
<p><strong>Step 4.</strong> $\hat\beta_{\text{ridge}}=\frac{1}{16}\begin{pmatrix}4(10)-2(8)\\ -2(10)+5(8)\end{pmatrix}=\frac{1}{16}\begin{pmatrix}24\\20\end{pmatrix}=\begin{pmatrix}1.50\\1.25\end{pmatrix}$.</p>
<p><strong>Answer.</strong> Ridge shrinks $(1.75,1.50)$ to $(1.50,1.25)$ — about $14\%$ and $17\%$.
The shrinkage is unequal because the two directions have different curvature.</p>
<p class="p-note"><strong>Common mistake.</strong> Adding $\lambda$ to every entry of $X^{T}X$ instead
of only the diagonal. The penalty term is $\lambda I$, not $\lambda J$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — lasso soft thresholding</p>
<p><strong>Given.</strong> Orthonormal features with OLS coefficients
$\hat\beta^{\text{OLS}}=(3.0,\ -1.5,\ 0.8,\ 0.2)$ and $\lambda=2$.</p>
<p><strong>Find.</strong> The lasso solution.</p>
<p><strong>Step 1.</strong> Threshold $=\lambda/2=1.0$.</p>
<p><strong>Step 2.</strong> $|3.0|-1.0=2.0$, sign $+$, so $\beta_1=2.0$.</p>
<p><strong>Step 3.</strong> $|-1.5|-1.0=0.5$, sign $-$, so $\beta_2=-0.5$.</p>
<p><strong>Step 4.</strong> $|0.8|-1.0<0$, so $\beta_3=0$. Similarly $\beta_4=0$.</p>
<p><strong>Answer.</strong> $\hat\beta^{\text{lasso}}=(2.0,\ -0.5,\ 0,\ 0)$: two features removed
entirely. Raising $\lambda$ to $6$ thresholds everything to zero.</p>
<p class="p-note"><strong>Common mistake.</strong> Applying the threshold to the raw coefficient
without the sign, which flips negative coefficients positive.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — effective degrees of freedom</p>
<p><strong>Given.</strong> Ridge on a design with eigenvalues $\Lambda=(8,2,0.5)$ and $\lambda=2$.</p>
<p><strong>Find.</strong> The effective degrees of freedom and the fraction of variance removed in
each direction.</p>
<p><strong>Step 1.</strong> Shrinkage factors $\lambda_j/(\lambda_j+\lambda)$: $8/10=0.80$,
$2/4=0.50$, $0.5/2.5=0.20$.</p>
<p><strong>Step 2.</strong> Effective degrees of freedom
$\text{df}(\lambda)=\sum_j\frac{\lambda_j}{\lambda_j+\lambda}=0.80+0.50+0.20=1.50$.</p>
<p><strong>Step 3.</strong> Variance removed: $20\%$, $50\%$, $80\%$ respectively.</p>
<p><strong>Answer.</strong> Although the model has 3 parameters, it behaves like 1.5 free parameters.
The weak direction (eigenvalue $0.5$) is almost entirely suppressed — which is exactly where the
instability lived.</p>
<p class="p-note"><strong>Common mistake.</strong> Reporting $p$ as the model's complexity. Under
regularisation, $\text{df}(\lambda)<p$ is the honest count, and it is what AIC/BIC need.</p>
</div>

<h2>Python Implementation</h2>
<p>From scratch, both penalties, on the same data — enough to see the paths without a library:</p>
<pre><code class="lang-python">import numpy as np

rng = np.random.default_rng(0)
n, p = 80, 6
X = rng.normal(size=(n, p))
X[:, 1] = 0.95 * X[:, 0] + 0.1 * rng.normal(size=n)   # collinear pair
beta_true = np.array([2.0, 1.5, 0.0, 0.0, -1.0, 0.0])
y = X @ beta_true + rng.normal(0, 0.4, n)

# standardise
Xc = (X - X.mean(0)) / X.std(0)
yc = y - y.mean()

def ridge(lam):
    return np.linalg.solve(Xc.T @ Xc + lam * np.eye(p), Xc.T @ yc)

def lasso(lam, iters=500):
    b = np.zeros(p)
    col_sq = (Xc ** 2).sum(0)
    r = yc.copy()
    for _ in range(iters):
        for j in range(p):
            rho = Xc[:, j] @ (r + Xc[:, j] * b[j])
            new = np.sign(rho) * max(abs(rho) - lam / 2, 0.0) / col_sq[j]
            r -= Xc[:, j] * (new - b[j])
            b[j] = new
    return b

for lam in (0.0, 5.0, 20.0, 60.0):
    print(f"lambda={lam:5.1f}  ridge={np.round(ridge(lam), 3)}  lasso={np.round(lasso(lam), 3)}")
</code></pre>
<p>At $\lambda=0$ both match OLS and the collinear pair shows large opposite weights. As $\lambda$
grows, ridge shrinks the pair together while lasso drops one of them to exactly zero — the standard
demonstration that L1 selects and L2 stabilises.</p>

<p>The library route, with cross-validated strength:</p>
<pre><code class="lang-python">from sklearn.linear_model import RidgeCV, LassoCV, ElasticNetCV
from sklearn.metrics import mean_squared_error

ridge = RidgeCV(alphas=np.logspace(-3, 3, 50)).fit(Xc, yc)
lasso = LassoCV(cv=5, random_state=0).fit(Xc, yc)
enet  = ElasticNetCV(l1_ratio=[0.2, 0.5, 0.8, 0.95], cv=5, random_state=0).fit(Xc, yc)

for name, m in (("ridge", ridge), ("lasso", lasso), ("elastic net", enet)):
    print(f"{name:12s} alpha={m.alpha_:.3f}  coefs={np.round(m.coef_, 3)}")
    print(f"{'':12s} train MSE={mean_squared_error(yc, m.predict(Xc)):.4f}")
</code></pre>
<p>Expect the lasso to zero out the three irrelevant features exactly and the ridge to keep small
non-zero values for them. Elastic net sits between the two, which is why it is the default when
features are correlated and you still want sparsity.</p>

<h2>Exam and Interview Preparation</h2>
<h3>Short answers</h3>
<ul>
<li><em>Why does ridge have a closed form but lasso does not?</em> The L2 penalty is differentiable
everywhere; the L1 penalty has a kink at zero, so the solution needs subgradient or coordinate-descent
methods.</li>
<li><em>Which penalty performs feature selection?</em> L1, because it yields exact zeros.</li>
<li><em>Why not penalise the intercept?</em> It shifts the predictions; shrinking it introduces bias
with no stability benefit.</li>
</ul>
<h3>Long answers</h3>
<ul>
<li>Derive the ridge closed form and show the eigenvalue shrinkage factor. Interpret the two limits
$\lambda\to0$ and $\lambda\to\infty$.</li>
<li>Derive the soft-threshold estimator for orthonormal design and explain the geometry of the L1
ball.</li>
</ul>
<h3>Common misconceptions</h3>
<ul>
<li>"Regularisation prevents overfitting, so more is better." Too much produces underfitting, as the
shrinkage factor shows.</li>
<li>"Ridge removes features." It only shrinks; coefficients stay non-zero.</li>
<li>"Lasso is always better because it is sparse." With correlated features it picks one arbitrarily,
which may be the wrong one.</li>
</ul>
`,
  quiz: [
    {
      q: "Ridge regression differs from OLS by",
      options: ["adding lambda*I to X^T X before inverting", "removing features", "using the L1 norm", "changing the loss to 0-1"],
      answer: 0,
      explain: "The closed form is (X^T X + lambda I)^-1 X^T y; the penalty shifts the diagonal, guaranteeing invertibility.",
      level: "basic"
    },
    {
      q: "Lasso can produce exactly zero coefficients because",
      options: ["it uses a differentiable penalty", "the L1 ball has corners on the axes", "it normalises the features", "it uses gradient descent"],
      answer: 1,
      explain: "The loss contours touch the diamond-shaped constraint region at corners, where some coordinates are exactly zero.",
      level: "intermediate"
    },
    {
      q: "With orthonormal features, lambda = 4 and an OLS coefficient of 1.2, the lasso coefficient is",
      options: ["1.2", "0.2", "-0.8", "0"],
      answer: 3,
      explain: "The soft threshold is lambda/2 = 2. Since |1.2| < 2, the coefficient is set exactly to zero. A value of 0.2 would require lambda/2 = 1.",
      level: "advanced"
    },
    {
      q: "Effective degrees of freedom of ridge with eigenvalues (8,2,0.5) and lambda = 2 is",
      options: ["3", "1.5", "0.5", "2"],
      answer: 1,
      explain: "Sum of lambda_j/(lambda_j + lambda) = 0.8 + 0.5 + 0.2 = 1.5.",
      level: "advanced"
    },
    {
      q: "Features must be standardised before penalisation because",
      options: ["the penalty is otherwise scale-dependent", "standardisation removes outliers", "it speeds up the solver", "lasso requires unit variance to converge"],
      answer: 0,
      explain: "A coefficient's size depends on the units of its feature, so an unstandardised penalty punishes units, not importance.",
      level: "intermediate"
    },
    {
      q: "Elastic net is preferred over lasso when",
      options: ["p > n", "features are strongly correlated and sparsity is still wanted", "the target is binary", "the design is orthogonal"],
      answer: 1,
      explain: "The L2 component groups correlated features so they enter or leave together, avoiding lasso's arbitrary choice.",
      level: "intermediate"
    }
  ],
  formulas: [
    { name: "Regularised objective", tex: "\\hat\\theta=\\arg\\min_{\\theta}\\ \\hat R_n(\\theta)+\\lambda\\,\\Omega(\\theta)", vars: "lambda >= 0 = penalty strength, Omega = penalty function", when: "Any model; the general form of ridge, lasso, weight decay.", topic: "m1-06" },
    { name: "Ridge closed form", tex: "\\hat\\beta_{\\text{ridge}}=(X^{T}X+\\lambda I)^{-1}X^{T}y", vars: "X = design matrix, y = target, lambda = penalty", when: "Squared loss with an L2 penalty; invertible for any lambda > 0.", topic: "m1-06" },
    { name: "Ridge shrinkage factor", tex: "\\hat\\beta_{\\text{ridge}}=Q(\\Lambda+\\lambda I)^{-1}\\Lambda Q^{T}\\hat\\beta_{\\text{OLS}}", vars: "Q, Lambda = eigenvectors and eigenvalues of X^T X", when: "Shows direction-dependent shrinkage; large-variance directions are barely penalised.", topic: "m1-06" },
    { name: "Lasso soft threshold", tex: "\\hat\\beta_j=\\operatorname{sign}(\\hat\\beta_j^{\\text{OLS}})\\max\\big(|\\hat\\beta_j^{\\text{OLS}}|-\\lambda/2,\\ 0\\big)", vars: "Orthonormal design assumed", when: "L1 penalty with uncorrelated standardised features.", topic: "m1-06" },
    { name: "Effective degrees of freedom (ridge)", tex: "\\text{df}(\\lambda)=\\sum_{j=1}^{p}\\frac{\\lambda_j}{\\lambda_j+\\lambda}", vars: "lambda_j = eigenvalues of X^T X", when: "Reporting the true complexity of a penalised linear model.", topic: "m1-06" }
  ]
}
);
