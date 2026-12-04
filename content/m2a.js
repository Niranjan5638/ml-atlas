/* Module 2 — part A: supervised learning basics, regression, regression metrics */
window.MPML_CONTENT = window.MPML_CONTENT || [];
window.MPML_CONTENT.push(
{
  id: "m2-01",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Introduction to Supervised Learning",
  subtitle: "Learning a mapping from labelled inputs to outputs",
  order: 1,
  summary: "Supervised learning fits a function from labelled input-output pairs, chosen to minimise average loss, so that it predicts correctly on unseen inputs.",
  tags: ["supervised", "labels", "empirical risk", "generalisation", "loss function"],
  viz: null,
  body: String.raw`
<p class="lead">Supervised learning is the branch of machine learning in which a model is fitted to examples that already carry the right answer, so that it can supply that answer for inputs it has never seen. Everything else in this module — regression, regularisation, evaluation metrics — is machinery built on top of this one idea.</p>

<h2>Conceptual Foundation</h2>

<h3>Definition</h3>
<p>Let the input space be $\mathcal{X}$ (for example $\mathbb{R}^d$) and the output space be $\mathcal{Y}$ (for example $\mathbb{R}$ for a quantity, or $\{1,\dots,K\}$ for a class). A <strong>supervised learning algorithm</strong> receives a training sample</p>
$$D=\{(x_1,y_1),(x_2,y_2),\dots,(x_n,y_n)\},\qquad x_i\in\mathcal{X},\; y_i\in\mathcal{Y}$$
<p>assumed to be drawn independently from an unknown joint distribution $P(X,Y)$, together with a hypothesis class $\mathcal{H}$ and a loss function $L$. It returns a hypothesis $h\in\mathcal{H}$ whose average loss on future, unseen draws from the same $P$ is as small as possible. The pairs $(x_i,y_i)$ are called <em>labelled</em> examples: the presence of $y_i$ is exactly what makes the learning supervised.</p>

<p>The word "supervised" is a metaphor. There is no teacher in the loop; the labels act as a supervisor because they tell the learner what the correct output was for each input it has already seen. The learner never receives feedback on inputs it has not seen, which is why the whole problem reduces to one question: will a function that fits the past also fit the future?</p>

<h3>The problem it solves</h3>
<p>Many tasks that humans perform well cannot be written down as rules. A radiologist cannot state a closed-form rule that maps pixel intensities to "tumour" or "no tumour", yet can label thousands of images. Supervised learning converts that tacit skill into a fitted function: it needs examples of the input-output relationship, not a description of it. The moment a task can be posed as "here are many $(x,y)$ pairs, predict $y$ for new $x$", supervised learning becomes applicable. This is why it dominates applied machine learning — credit scoring, machine translation, speech recognition, demand forecasting, defect detection on a production line, crop yield estimation from weather and soil records.</p>

<h3>The three ingredients</h3>
<div class="steps"><ol>
<li><strong>Data.</strong> A finite sample of labelled pairs, ideally representative of the population the model will meet in deployment.</li>
<li><strong>Hypothesis class.</strong> The set of functions the learner is allowed to return — all straight lines, all degree-3 polynomials, all depth-5 decision trees, all neural networks with a given architecture. The class fixes the model's <em>capacity</em>.</li>
<li><strong>Loss and optimiser.</strong> A numeric penalty for a wrong prediction, plus a procedure that searches the class for the member with the smallest penalty on the data.</li>
</ol></div>
<p>Change any one ingredient and you get a different algorithm. Linear regression and logistic regression share the same hypothesis class shape but differ in loss; a decision tree and a polynomial fit share the same loss but differ in class.</p>

<h3>Key terminology</h3>
<table class="tbl">
<thead><tr><th>Term</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>Feature / input / predictor</td><td>A measured attribute $x_{ij}$, the $j$-th attribute of the $i$-th example.</td></tr>
<tr><td>Label / target / response</td><td>The value $y_i$ the model must predict.</td></tr>
<tr><td>Sample / instance</td><td>One row $(x_i,y_i)$ of the dataset.</td></tr>
<tr><td>Training set</td><td>The pairs the optimiser is allowed to see.</td></tr>
<tr><td>Test (hold-out) set</td><td>Pairs held back to estimate performance on unseen data.</td></tr>
<tr><td>Hypothesis $h$</td><td>One candidate function mapping $\mathcal{X}\to\mathcal{Y}$.</td></tr>
<tr><td>Loss $L(y,h(x))$</td><td>Penalty for predicting $h(x)$ when the truth is $y$.</td></tr>
<tr><td>Empirical risk</td><td>Average loss on the training set.</td></tr>
<tr><td>Generalisation</td><td>Low loss on data not used for training.</td></tr>
<tr><td>Capacity</td><td>How flexible the hypothesis class is.</td></tr>
<tr><td>Hyperparameter</td><td>A choice made before fitting (degree, $k$, $\lambda$) rather than learned from the data.</td></tr>
</tbody>
</table>

<h3>A concrete example</h3>
<p>A state agriculture department records, for 500 plots, the seasonal rainfall in millimetres, the mean temperature in degrees Celsius, the nitrogen applied in kilograms per hectare, and the realised yield in quintals per hectare. The task is to predict yield for a new plot from the first three columns. Here $d=3$, $\mathcal{Y}=\mathbb{R}$, the loss is naturally squared error, and the model is a regressor. If instead the department recorded whether each plot was classified "irrigated" or "rain-fed", and the target were that label, the same features would define a classification problem. The features do not determine the task type — the target does.</p>

<h3>Connections to other parts of machine learning</h3>
<ul>
<li><strong>Unsupervised learning</strong> has the same data but no $y$; it seeks structure (clusters, low-dimensional embeddings, densities). Supervised learning is strictly more informative per example, and correspondingly more expensive to obtain, because every example needs a human or instrument to supply the label.</li>
<li><strong>Semi-supervised learning</strong> uses a small labelled set plus a large unlabelled set; it is a boundary case discussed in the next topic.</li>
<li><strong>Reinforcement learning</strong> receives a scalar reward after acting, not a correct output for a given input, and the data distribution depends on the agent's own choices.</li>
<li><strong>Bias-variance, regularisation, cross-validation and the metrics of topic 5</strong> all exist to answer the same question: is the fitted $h$ good on unseen data, or only on the data it was fitted to?</li>
</ul>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$n$</td><td>Number of training examples.</td></tr>
<tr><td>$d$</td><td>Number of features.</td></tr>
<tr><td>$x_i\in\mathbb{R}^d$</td><td>Feature vector of example $i$.</td></tr>
<tr><td>$y_i\in\mathcal{Y}$</td><td>Label of example $i$.</td></tr>
<tr><td>$h\in\mathcal{H}$</td><td>A hypothesis from the hypothesis class.</td></tr>
<tr><td>$L(y,h(x))$</td><td>Loss of predicting $h(x)$ when the truth is $y$.</td></tr>
<tr><td>$R(h)$</td><td>Risk: expected loss over the true distribution.</td></tr>
<tr><td>$\hat{R}_n(h)$</td><td>Empirical risk: average loss over the training sample.</td></tr>
</tbody>
</table>

<h3>Risk and empirical risk</h3>
<p>The quantity we actually care about is the expected loss on new data, called the <strong>risk</strong>:</p>
$$R(h)=\mathbb{E}_{(X,Y)\sim P}\big[L\big(Y,h(X)\big)\big]$$
<p>Because $P$ is unknown and we only have $n$ samples, $R(h)$ cannot be computed. The only available surrogate is its sample average, the <strong>empirical risk</strong>:</p>
$$\hat{R}_n(h)=\frac{1}{n}\sum_{i=1}^{n}L\big(y_i,h(x_i)\big)$$
<p><strong>Empirical risk minimisation (ERM)</strong> returns</p>
$$h^{*}=\arg\min_{h\in\mathcal{H}}\;\hat{R}_n(h)$$
<p>This is the template for every algorithm in this module. Least squares (topic 3) is ERM with $L=(y-h(x))^2$ over the class of affine functions. Logistic regression (topic 4) is ERM with the logistic loss over the same class. A decision tree is ERM with a greedy search over a different class.</p>

<h3>Common loss functions</h3>
<table class="tbl">
<thead><tr><th>Name</th><th>Definition</th><th>Used for</th></tr></thead>
<tbody>
<tr><td>Squared error</td><td>$L=(y-h(x))^2$</td><td>Regression with roughly symmetric noise</td></tr>
<tr><td>Absolute error</td><td>$L=\lvert y-h(x)\rvert$</td><td>Regression with outliers</td></tr>
<tr><td>0-1 loss</td><td>$L=\mathbb{1}\big[h(x)\neq y\big]$</td><td>Classification accuracy</td></tr>
<tr><td>Logistic / log loss</td><td>$L=-\big[y\log p+(1-y)\log(1-p)\big]$</td><td>Binary classification with probabilities</td></tr>
<tr><td>Cross-entropy</td><td>$L=-\sum_{k=1}^{K}y_k\log p_k$</td><td>Multi-class classification</td></tr>
</tbody>
</table>
<p>The choice of loss encodes what "wrong" means, and it is not cosmetic: squared error punishes large deviations quadratically, so a single bad outlier can dominate the fit, while absolute error punishes them linearly.</p>

<h3>Why the training error is not the answer</h3>
<p>Suppose $\mathcal{H}$ is the set of all functions from $\mathcal{X}$ to $\mathcal{Y}$. Then the function that memorises the training set, $h(x_i)=y_i$ for every $i$ and $h(x)=0$ elsewhere, has $\hat{R}_n(h)=0$ exactly, yet is useless. This shows that ERM alone is meaningless without a restriction on $\mathcal{H}$: the goal is small risk, not small empirical risk. The gap</p>
$$R(h)-\hat{R}_n(h)$$
<p>is the <strong>generalisation gap</strong>. It shrinks as $n$ grows and grows as the capacity of $\mathcal{H}$ grows. Formally, for a finite class of size $\lvert\mathcal{H}\rvert$, Hoeffding's inequality gives, with probability at least $1-\delta$ for every $h$ simultaneously,</p>
$$R(h)\le\hat{R}_n(h)+\sqrt{\frac{\log\lvert\mathcal{H}\rvert+\log(1/\delta)}{2n}}$$
<p>so capacity enters through $\log\lvert\mathcal{H}\rvert$ and data through $1/\sqrt{n}$. This is the precise sense in which "more data helps" and "a bigger model needs more data".</p>

<h3>Decomposition of the expected error</h3>
<p>Write the true regression function as $f(x)=\mathbb{E}[Y\mid X=x]$ and suppose $Y=f(X)+\varepsilon$ with $\mathbb{E}[\varepsilon]=0$ and $\mathrm{Var}(\varepsilon)=\sigma^2$, with $\varepsilon$ independent of the fitted model. Fix a test point $x_0$ and let $\hat{f}$ be the fitted function (random, because it depends on the random training set). Then</p>
$$\mathbb{E}\big[(y_0-\hat{f}(x_0))^2\big]=\underbrace{\sigma^2}_{\text{noise}}+\underbrace{\big(f(x_0)-\mathbb{E}\hat{f}(x_0)\big)^2}_{\text{bias}^2}+\underbrace{\mathrm{Var}\big(\hat{f}(x_0)\big)}_{\text{variance}}$$
<p>Derivation, step by step. Write $y_0=f(x_0)+\varepsilon$. Expanding the square,</p>
$$\mathbb{E}\big[(f(x_0)+\varepsilon-\hat{f}(x_0))^2\big]=\mathbb{E}\big[(f(x_0)-\hat{f}(x_0))^2\big]+2\,\mathbb{E}\big[\varepsilon\,(f(x_0)-\hat{f}(x_0))\big]+\mathbb{E}[\varepsilon^2]$$
<p>The middle term vanishes because $\varepsilon$ is independent of $\hat{f}$ and has mean zero. The last term is $\sigma^2$. For the first term, add and subtract $\mathbb{E}\hat{f}(x_0)$ inside the bracket:</p>
$$\mathbb{E}\big[(f(x_0)-\hat{f}(x_0))^2\big]=\mathbb{E}\Big[\big(\underbrace{f(x_0)-\mathbb{E}\hat{f}(x_0)}_{a}+\underbrace{\mathbb{E}\hat{f}(x_0)-\hat{f}(x_0)}_{b}\big)^2\Big]=a^2+\mathbb{E}[b^2]$$
<p>because the cross term is $2a\,\mathbb{E}[\mathbb{E}\hat{f}(x_0)-\hat{f}(x_0)]=0$. Since $a$ is a constant, $a^2$ is the squared bias and $\mathbb{E}[b^2]=\mathrm{Var}(\hat{f}(x_0))$. Adding $\sigma^2$ completes the identity. The three terms are irreducible noise, bias (error from the class being too rigid) and variance (error from the class being too sensitive to the particular sample).</p>

<h3>Assumptions and limitations of the formulation</h3>
<ul>
<li><strong>i.i.d. sampling.</strong> Training pairs are independent draws from the same $P$ that will generate test pairs. Time series, panel data and user-interaction logs routinely violate independence.</li>
<li><strong>Distribution match.</strong> The deployment distribution equals the training distribution. Under covariate shift or concept drift the guarantee is void, however small the training error.</li>
<li><strong>Correct labels.</strong> $y_i$ is the truth. Human labels carry noise, and noisy labels inflate the achievable accuracy ceiling.</li>
<li><strong>Loss matches the objective.</strong> Minimising squared error optimises the conditional mean, which is not the right target if over-prediction and under-prediction have asymmetric costs.</li>
<li><strong>Prediction is not causation.</strong> A supervised model learns $P(Y\mid X)$; it says nothing about what happens if you intervene on $X$. A model that predicts loan default well does not tell you whether raising the interest rate reduces default.</li>
</ul>

<h2>Algorithm and Working</h2>
<p>Every supervised pipeline follows the same five-stage skeleton; only the contents of stage 3 change from algorithm to algorithm.</p>
<div class="steps"><ol>
<li><strong>Frame the task.</strong> Decide whether $y$ is continuous (regression) or categorical (classification), and choose a loss that reflects the real cost of error.</li>
<li><strong>Prepare the data.</strong> Clean, impute, scale, encode categorical features, and split into training, validation and test sets <em>before</em> looking at any test statistic.</li>
<li><strong>Choose a hypothesis class and fit.</strong> Run the optimiser (closed form, iterative, or greedy) to minimise empirical risk plus any regulariser.</li>
<li><strong>Tune hyperparameters on validation data.</strong> Degree, $k$, $\lambda$, tree depth. Never tune on the test set.</li>
<li><strong>Evaluate once on the test set.</strong> Report the metric of topic 5, and compare against a trivial baseline such as predicting the training mean.</li>
</ol></div>

<p>Pseudocode for the generic training loop:</p>
<pre><code class="lang-text">INPUT : training pairs D = {(x_i, y_i)}, i = 1..n
        hypothesis class H, loss L, regulariser Omega, strength lambda
OUTPUT: fitted hypothesis h

1. initialise h in H (random or closed-form start)
2. repeat until a stopping rule fires:
3.     compute empirical objective
           J(h) = (1/n) * sum_i L(y_i, h(x_i)) + lambda * Omega(h)
4.     compute gradient (or the exact optimum, if available)
5.     update h in the direction that reduces J(h)
6. return h

PREDICT(x_new):
7. return h(x_new)</code></pre>

<p><strong>Training versus prediction.</strong> Training is expensive and happens once; prediction is cheap and happens many times. A least-squares fit costs $O(nd^2+d^3)$ once and $O(d)$ per prediction. A $k$-nearest-neighbour model has almost no training cost but $O(nd)$ per prediction, because it keeps the data and searches it. This asymmetry — not accuracy alone — decides what can be deployed at scale.</p>

<p><strong>Hyperparameters.</strong> These control capacity, not parameters. The standard recipe is $k$-fold cross-validation: split the training data into $k$ folds, fit on $k-1$ and score on the held-out fold, average the scores, and pick the hyperparameter with the best average. Typical values are $k=5$ or $k=10$; leave-one-out is the extreme case $k=n$.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Directly optimises what is usually wanted: accuracy on a well-defined target.</li>
<li>Performance is measurable — a held-out score is an unbiased estimate of future performance, subject to the assumptions above.</li>
<li>Mature theory (ERM, generalisation bounds) and mature tooling; almost every problem shape has a known good starting model.</li>
<li>Interpretability is often available: coefficients, split rules, feature importances.</li>
</ul>
<h3>Disadvantages</h3>
<ul>
<li>Requires labelled data, which is the scarcest resource in most projects — annotation is slow, expensive and error-prone.</li>
<li>Cannot discover structure it was not told to predict; it will happily learn a spurious target.</li>
<li>Sensitive to distribution shift, label noise and leakage between train and test.</li>
<li>Large capacity models are opaque and can encode social bias present in the labels.</li>
</ul>
<h3>Assumptions, failure cases and when to use something else</h3>
<p>Use supervised learning when a labelled target exists, when the target is genuinely predictable from the features, and when the deployment distribution is close to the training distribution. Prefer unsupervised methods when no labels exist and the goal is exploration; prefer reinforcement learning when decisions change future data. The classic failure cases are <em>leakage</em> (a feature computed after the outcome, such as a post-treatment lab test), <em>class imbalance</em> (accuracy hides the minority class), and <em>feedback loops</em> (a model that predicts who gets a loan changes who applies next year, invalidating its own training distribution).</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — empirical risk of a classifier under 0-1 loss</p>
<p><strong>Given.</strong> Six labelled examples with true labels $y=(1,0,1,1,0,1)$ and a fitted classifier whose predictions are $\hat{y}=(1,0,1,0,0,1)$.</p>
<p><strong>Find.</strong> The 0-1 empirical risk and the accuracy.</p>
<p><strong>Formula.</strong> $\hat{R}_6=\frac{1}{6}\sum_{i=1}^{6}\mathbb{1}[\hat{y}_i\neq y_i]$.</p>
<p><strong>Step 1.</strong> Compare position by position: $(1,1)$ agree, $(0,0)$ agree, $(1,1)$ agree, $(1,0)$ <em>disagree</em>, $(0,0)$ agree, $(1,1)$ agree.</p>
<p><strong>Step 2.</strong> Count the disagreements: exactly one, at position 4.</p>
<p><strong>Step 3.</strong> Average: $\hat{R}_6=\frac{1}{6}\times 1=0.1667$.</p>
<p><strong>Step 4.</strong> Accuracy is the complement: $1-0.1667=\frac{5}{6}=0.8333$.</p>
<p><strong>Answer.</strong> Empirical risk $0.1667$; accuracy $83.33\%$.</p>
<p class="p-note"><strong>Common mistake.</strong> Dividing by the number of distinct classes or by $n-1$. Empirical risk always divides by the number of examples $n=6$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — training error versus test error</p>
<p><strong>Given.</strong> A fixed model $\hat{y}=2x+1$. On six training points $x=(1,2,3,4,5,6)$ the observed targets are $y=(3.5,\,4.6,\,7.9,\,8.8,\,11.3,\,11.9)$. On four held-out points $x=(7,8,9,10)$ the targets are $y=(15.8,\,15.6,\,20.1,\,20.1)$.</p>
<p><strong>Find.</strong> Training MSE, test MSE, and the generalisation gap.</p>
<p><strong>Formula.</strong> $\mathrm{MSE}=\frac{1}{n}\sum_i(y_i-\hat{y}_i)^2$.</p>
<p><strong>Step 1.</strong> Training predictions: $2(1)+1=3$, $5$, $7$, $9$, $11$, $13$.</p>
<p><strong>Step 2.</strong> Training residuals: $3.5-3=0.5$, $4.6-5=-0.4$, $7.9-7=0.9$, $8.8-9=-0.2$, $11.3-11=0.3$, $11.9-13=-1.1$.</p>
<p><strong>Step 3.</strong> Squares: $0.25$, $0.16$, $0.81$, $0.04$, $0.09$, $1.21$. Sum $=2.56$, so training $\mathrm{MSE}=2.56/6=0.4267$.</p>
<p><strong>Step 4.</strong> Test predictions: $15$, $17$, $19$, $21$. Test residuals: $15.8-15=0.8$, $15.6-17=-1.4$, $20.1-19=1.1$, $20.1-21=-0.9$.</p>
<p><strong>Step 5.</strong> Squares: $0.64+1.96+1.21+0.81=4.62$, so test $\mathrm{MSE}=4.62/4=1.155$.</p>
<p><strong>Step 6.</strong> Gap $=1.155-0.4267=0.7283$.</p>
<p><strong>Answer.</strong> Train MSE $0.4267$, test MSE $1.155$, gap $0.7283$ — the model does roughly $2.7$ times worse on unseen data.</p>
<p class="p-note"><strong>Common mistake.</strong> Reporting only the training error. Training error is a property of the fit, not of the model's usefulness; only held-out error estimates risk.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced / interview) — ERM with squared loss predicts the mean, with absolute loss the median</p>
<p><strong>Given.</strong> Targets $y=(1,\,2,\,3,\,4,\,100)$ and the constant hypothesis class $h(x)=c$ for $c\in\mathbb{R}$.</p>
<p><strong>Find.</strong> The ERM solution under squared loss and under absolute loss, and the loss values at each optimum.</p>
<p><strong>Formula.</strong> $\hat{R}(c)=\frac{1}{n}\sum_i(y_i-c)^2$ or $\frac{1}{n}\sum_i\lvert y_i-c\rvert$.</p>
<p><strong>Step 1 (squared loss).</strong> Differentiate and set to zero:
$$\frac{d}{dc}\sum_{i=1}^{n}(y_i-c)^2=\sum_{i=1}^{n}-2(y_i-c)=0\;\Longrightarrow\;\sum_i y_i=nc\;\Longrightarrow\;c^{*}=\bar{y}$$
So $c^{*}=(1+2+3+4+100)/5=110/5=22$.</p>
<p><strong>Step 2.</strong> Squared errors at $c=22$: $(-21)^2=441$, $(-20)^2=400$, $(-19)^2=361$, $(-18)^2=324$, $78^2=6084$. Sum $=7610$, so $\mathrm{MSE}=7610/5=1522$.</p>
<p><strong>Step 3 (absolute loss).</strong> The subgradient of $\sum_i\lvert y_i-c\rvert$ is the count of points below $c$ minus the count above; it is zero whenever $c$ splits the data into equal halves. So $c^{*}=\text{median}(y)=3$.</p>
<p><strong>Step 4.</strong> Absolute errors at $c=3$: $2,1,0,1,97$. Sum $=101$, so $\mathrm{MAE}=101/5=20.2$. For comparison, at the mean $c=22$ the absolute errors are $21,20,19,18,78$, sum $=156$, $\mathrm{MAE}=31.2$.</p>
<p><strong>Answer.</strong> Squared loss gives $c^{*}=22$ with MSE $1522$; absolute loss gives $c^{*}=3$ with MAE $20.2$, which beats the MAE at the mean ($31.2$). One extreme value moves the mean by $19$ units but the median not at all.</p>
<p class="p-note"><strong>Common mistake.</strong> Assuming the mean is always the "safe" summary. It is optimal only for squared loss; the median is optimal for absolute loss, and the mode for 0-1 loss.</p>
</div>

<h2>Python Implementation</h2>
<p>A complete, minimal supervised learner: the nearest-centroid classifier. It is ERM over a very small class — one representative point per class — and it makes the training/prediction split explicit. Only numpy is required.</p>
<pre><code class="lang-python">import numpy as np

rng = np.random.default_rng(0)
X = np.vstack([rng.normal([2, 3], 0.8, size=(20, 2)),
               rng.normal([6, 7], 0.8, size=(20, 2))])
y = np.array([0] * 20 + [1] * 20)

# ---- training: estimate one centroid per class ----
def fit(X, y):
    classes = np.unique(y)
    return {c: X[y == c].mean(axis=0) for c in classes}

# ---- prediction: assign each point to the nearest centroid ----
def predict(X, centroids):
    names = list(centroids)
    C = np.stack([centroids[c] for c in names])        # (K, d)
    d2 = ((X[:, None, :] - C[None, :, :]) ** 2).sum(2)  # (n, K)
    return np.array(names)[d2.argmin(axis=1)]

centroids = fit(X, y)
print("centroids:", centroids)
print("training accuracy:", (predict(X, centroids) == y).mean())

# honest estimate on data the model never saw
idx = rng.permutation(len(X))
tr, te = idx[:30], idx[30:]
c2 = fit(X[tr], y[tr])
print("test accuracy:", (predict(X[te], c2) == y[te]).mean())</code></pre>
<p>The training step is a single pass that averages the rows of each class, so it costs $O(nd)$. Prediction computes the squared distance from every test point to every centroid using broadcasting — the shape trick <code>X[:, None, :] - C[None, :, :]</code> produces an $(n,K,d)$ array — and takes the arg-min, costing $O(nKd)$. The centroids printed should sit near $(2,3)$ and $(6,7)$ with accuracy close to $1.0$ on this well-separated synthetic data, and the test accuracy should be similar to the training accuracy; a large drop would signal overfitting to the 30 training rows.</p>

<p>The same task with scikit-learn, which also lets you swap in a stronger hypothesis class:</p>
<pre><code class="lang-python">import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(0)
X = np.vstack([rng.normal([2, 3], 0.8, size=(20, 2)),
               rng.normal([6, 7], 0.8, size=(20, 2))])
y = np.array([0] * 20 + [1] * 20)

Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.25,
                                      random_state=42, stratify=y)

knn = KNeighborsClassifier(n_neighbors=5).fit(Xtr, ytr)
print("kNN      train/test:", knn.score(Xtr, ytr), knn.score(Xte, yte))

logit = make_pipeline(StandardScaler(),
                      LogisticRegression()).fit(Xtr, ytr)
print("logistic train/test:", logit.score(Xtr, ytr), logit.score(Xte, yte))
print("coefficients:", logit[-1].coef_, logit[-1].intercept_)</code></pre>
<p><code>train_test_split</code> implements the hold-out protocol of stage 2; <code>stratify=y</code> keeps the class balance identical in both halves, which matters when one class is rare. <code>score</code> returns accuracy, i.e. one minus the 0-1 empirical risk. Both models should reach near-perfect accuracy here because the two clouds are far apart; the interesting observation is that the $k$-NN model needs the whole training set at prediction time while the logistic model stores only three numbers, so identical accuracy does not mean identical cost. Replace the synthetic data with the real one and the numbers will change — the code, not the numbers, is the reusable part.</p>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<ol>
<li><em>Define supervised learning in one sentence.</em> Given a labelled sample from an unknown distribution, choose a hypothesis from a fixed class that minimises expected loss on future draws from the same distribution.</li>
<li><em>What distinguishes regression from classification?</em> The output space: $\mathcal{Y}=\mathbb{R}$ (or $\mathbb{R}^k$) versus a finite set of labels. The features are irrelevant to the distinction.</li>
<li><em>Why can a model with zero training error still be a bad model?</em> Because empirical risk is a sample average, not the risk. A high-capacity class can memorise the sample and still generalise poorly.</li>
<li><em>What is the role of the loss function?</em> It defines what counts as an error and hence what the optimiser targets; it must match the real cost structure of the application.</li>
</ol>
<h3>Long-answer questions (with outline)</h3>
<ol>
<li><em>Derive and interpret the bias-variance decomposition.</em> Outline: define $f(x)=\mathbb{E}[Y\mid X=x]$ and $Y=f(X)+\varepsilon$; expand the squared test error; show the cross term vanishes by independence and zero mean; split the remaining term into squared bias and variance; state the consequences (capacity trade-off, why ensembles reduce variance, why more data reduces variance but not bias).</li>
<li><em>Explain ERM and its failure modes.</em> Outline: risk versus empirical risk; ERM definition; the memorisation counterexample; uniform convergence bound; the role of capacity control (regularisation, constraints, early stopping); examples of leakage.</li>
</ol>
<h3>Derivation-based questions</h3>
<ol>
<li>Show that for a constant predictor the ERM solution under squared loss is the sample mean (Problem 3, Steps 1-2).</li>
<li>Show that the empirical risk of the always-predict-the-majority classifier equals $1-\hat{p}_{\max}$, where $\hat{p}_{\max}$ is the largest class frequency.</li>
</ol>
<h3>Common misconceptions</h3>
<ul>
<li>"Supervised learning needs a human in the loop during training." It needs labels in the data, not a human watching the optimiser.</li>
<li>"More features always help." Irrelevant features add variance and, with limited data, can hurt more than help.</li>
<li>"Low training error means a good model." It means a flexible model and a memorised sample.</li>
<li>"The test set can be used to choose the model." Choosing on the test set makes the test score optimistic; use validation data or cross-validation.</li>
<li>"A supervised model that predicts well can be used to decide what to change." Prediction is not causation.</li>
</ul>
`,
  quiz: [
    {
      q: "Which of these is a supervised learning problem?",
      options: [
        "Grouping customers into segments without any predefined segment labels",
        "Predicting the selling price of a used car from its age, mileage and brand",
        "Finding items that are frequently bought together",
        "Teaching a robot to walk using only a reward signal"
      ],
      answer: 1,
      explain: "Price prediction has a labelled continuous target, so it is supervised regression. Clustering and frequent-itemset mining are unsupervised, and reward-only learning is reinforcement learning.",
      level: "basic"
    },
    {
      q: "The empirical risk of a hypothesis $h$ on $n$ examples is",
      options: [
        "$\\frac{1}{n-1}\\sum_i L(y_i,h(x_i))$",
        "$\\frac{1}{n}\\sum_i L(y_i,h(x_i))$",
        "$\\mathbb{E}_{(X,Y)\\sim P}[L(Y,h(X))]$",
        "$\\sum_i L(y_i,h(x_i))$"
      ],
      answer: 1,
      explain: "Empirical risk is the plain average of the loss over the n training examples. The $n-1$ version is the unbiased sample variance convention, the expectation is the true risk, and the last option is the unnormalised sum.",
      level: "basic"
    },
    {
      q: "A model achieves training MSE $0.4$ and test MSE $1.2$. The best description is",
      options: [
        "It is underfitting; increase capacity",
        "It has a generalisation gap of about $0.8$, suggesting overfitting or a distribution shift",
        "It is perfectly generalising because training error is low",
        "The test set must be mislabelled"
      ],
      answer: 1,
      explain: "The gap between held-out and training error is $1.2-0.4=0.8$. That pattern indicates the model fits sample-specific noise, or that the test data comes from a different distribution. Underfitting would show high error on both.",
      level: "intermediate"
    },
    {
      q: "For a constant predictor fitted by ERM, the optimal constant under absolute loss is the",
      options: ["mean of the targets", "median of the targets", "mode of the targets", "maximum of the targets"],
      answer: 1,
      explain: "The absolute loss is minimised by any median, because moving the constant towards an extreme point increases the total distance. The mean minimises squared loss and the mode minimises 0-1 loss.",
      level: "intermediate"
    },
    {
      q: "Which statement about the bias-variance decomposition is correct?",
      options: [
        "Increasing model capacity always reduces total expected error",
        "Irreducible noise can be removed by using a larger training set",
        "Variance falls as the training set grows, while bias is unaffected by sample size for a fixed class",
        "Bias and variance are both zero for a model that fits the training data exactly"
      ],
      answer: 2,
      explain: "Variance measures sensitivity to the particular sample, so more data stabilises the fit. Bias is a property of the hypothesis class and does not shrink with n. Noise is irreducible, and a perfectly fitting model typically has large variance.",
      level: "advanced"
    },
    {
      q: "A bank builds a model to predict loan default and includes, as a feature, whether the account was frozen after default. The model reports $99\\%$ test accuracy. The most likely explanation is",
      options: [
        "The model is genuinely excellent",
        "Target leakage: the feature is a consequence of the outcome, not a predictor available at decision time",
        "The test set is too large",
        "Logistic regression cannot overfit"
      ],
      answer: 1,
      explain: "A feature recorded after the outcome encodes the label, so the model reads the answer instead of predicting it. This is leakage, and it typically shows up as an implausibly high score rather than as an error.",
      level: "advanced"
    },
    {
      q: "Which pair correctly matches a loss function to its usual task?",
      options: [
        "0-1 loss and house price prediction",
        "Squared error and multi-class image labelling",
        "Logistic (log) loss and binary classification with probabilities",
        "Absolute error and ranking search results"
      ],
      answer: 2,
      explain: "Log loss is the standard surrogate for binary probabilistic classification. 0-1 loss suits classification, squared error suits regression, and absolute error is a robust regression loss.",
      level: "basic"
    },
    {
      q: "The generalisation bound for a finite hypothesis class contains the term $\\sqrt{\\log\\lvert H\\rvert/(2n)}$. This implies",
      options: [
        "Doubling the data halves the bound",
        "A class ten times larger needs a much larger sample to reach the same bound",
        "The bound is independent of model capacity",
        "The bound applies only to regression"
      ],
      answer: 1,
      explain: "The bound grows with the logarithm of the class size and shrinks with the square root of n. Doubling n only reduces the bound by a factor of about $1.41$, not $2$, and the result holds for any bounded loss.",
      level: "advanced"
    }
  ],
  formulas: [
    {
      name: "Risk (expected loss)",
      tex: "R(h)=\\mathbb{E}_{(X,Y)\\sim P}\\big[L(Y,h(X))\\big]",
      vars: "h = hypothesis, L = loss function, P = unknown joint distribution of inputs and labels",
      when: "The target quantity of supervised learning; never computable in practice, only estimated.",
      topic: "m2-01"
    },
    {
      name: "Empirical risk",
      tex: "\\hat{R}_n(h)=\\frac{1}{n}\\sum_{i=1}^{n}L\\big(y_i,h(x_i)\\big)",
      vars: "n = number of training examples, y_i = observed label, h(x_i) = prediction",
      when: "The computable surrogate that every training algorithm minimises.",
      topic: "m2-01"
    },
    {
      name: "Empirical risk minimisation",
      tex: "h^{*}=\\arg\\min_{h\\in\\mathcal{H}}\\hat{R}_n(h)",
      vars: "H = hypothesis class, h* = fitted hypothesis",
      when: "The template behind least squares, logistic regression, SVMs and tree induction.",
      topic: "m2-01"
    },
    {
      name: "Bias-variance decomposition",
      tex: "\\mathbb{E}\\big[(y_0-\\hat{f}(x_0))^2\\big]=\\sigma^2+\\big(f(x_0)-\\mathbb{E}\\hat{f}(x_0)\\big)^2+\\mathrm{Var}\\big(\\hat{f}(x_0)\\big)",
      vars: "sigma^2 = irreducible noise variance, f = true regression function, f-hat = fitted function",
      when: "Diagnosing whether more data (variance) or a richer model (bias) will help.",
      topic: "m2-01"
    },
    {
      name: "Uniform convergence bound (finite class)",
      tex: "R(h)\\le\\hat{R}_n(h)+\\sqrt{\\frac{\\log\\lvert\\mathcal{H}\\rvert+\\log(1/\\delta)}{2n}}",
      vars: "|H| = number of hypotheses, delta = confidence level, n = sample size",
      when: "Reasoning about how capacity and sample size trade off; holds with probability at least 1 - delta.",
      topic: "m2-01"
    }
  ]
},
{
  id: "m2-02",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Types of Supervised Learning",
  subtitle: "Regression versus classification, and the axes that separate supervised algorithms",
  order: 2,
  summary: "Supervised methods are classified by target type (regression or classification) and by how they store knowledge: parametric or non-parametric, model-based or instance-based, batch or online.",
  tags: ["regression", "classification", "parametric", "non-parametric", "online learning", "semi-supervised"],
  viz: null,
  body: String.raw`
<p class="lead">"Supervised learning" is one name for a family of very different algorithms. Four axes separate them, and knowing which cell of the grid a method occupies tells you its cost, its data requirements and its failure modes before you run a single experiment.</p>

<h2>Conceptual Foundation</h2>

<h3>Axis 1: the type of target — regression versus classification</h3>
<p>The single most important division is by the output space $\mathcal{Y}$.</p>
<ul>
<li><strong>Regression</strong> has a continuous, ordered target: $\mathcal{Y}=\mathbb{R}$ or $\mathcal{Y}=\mathbb{R}^{k}$. Yield in quintals per hectare, temperature in degrees Celsius, the number of units sold next month. Order and distance are meaningful: predicting $7$ when the truth is $9$ is a smaller error than predicting $2$.</li>
<li><strong>Classification</strong> has a categorical target: $\mathcal{Y}=\{1,\dots,K\}$ with no arithmetic between the labels. Whether a transaction is fraudulent, whether a cell image is malignant, which of ten digits a handwritten character represents. Predicting class 3 when the truth is class 5 is not "two units wrong"; it is simply wrong, unless the classes happen to be ordered.</li>
</ul>
<p>Classification splits further. <em>Binary</em> ($K=2$) is the common case and has its own machinery — the confusion matrix, precision and recall, ROC curves. <em>Multi-class</em> ($K>2$) is usually handled by one-vs-rest or by a softmax over $K$ scores. <em>Multi-label</em> allows several labels per instance simultaneously (a news article tagged with three topics), which is $K$ independent binary decisions rather than one $K$-way decision. <em>Ordinal</em> classification sits in between: the labels are ordered but the gaps are not measurable, as in a five-point satisfaction scale.</p>
<p>The distinction is about the target, not the features or the algorithm. The same features can serve a regression task (predict the price) and a classification task (predict the price band). And a classifier can be built out of a regressor by thresholding, which is exactly what logistic regression does — it fits a real-valued score and then maps it to a probability.</p>

<h3>Axis 2: parametric versus non-parametric</h3>
<p>A <strong>parametric</strong> model commits in advance to a functional form with a fixed, finite number of parameters, and fitting means estimating those parameters. Linear regression with $d$ features has exactly $d+1$ parameters whether you have 20 examples or 20 million. The amount of information the model can retain about the data is capped by that number.</p>
<p>A <strong>non-parametric</strong> model makes no such fixed-size commitment: the number of effective parameters grows with the training set. A $k$-nearest-neighbour model stores all $n$ examples; a histogram estimator with bin width $h$ has roughly $1/h$ bins regardless of $n$, but a kernel density estimate carries one kernel per observation. Note the terminology trap: "non-parametric" does not mean "no parameters". It means the parameter count is not fixed before seeing the data.</p>
<div class="callout note"><p class="c-title">Note</p><p>The practical consequence is in the learning curve. A parametric model's error usually plateaus once $n$ is large enough to pin down its fixed parameter set; a non-parametric model keeps improving as $n$ grows, but its prediction cost grows too.</p></div>

<h3>Axis 3: instance-based versus model-based</h3>
<p>This axis is about <em>what is kept after training</em>. A <strong>model-based</strong> learner compresses the training set into a compact set of parameters and then discards the data: logistic regression keeps $d+1$ numbers, a decision tree keeps its split structure. An <strong>instance-based</strong> (memory-based, "lazy") learner keeps the training examples themselves and defers all work to prediction time, as $k$-NN and kernel regression do.</p>
<p>Instance-based learning is a subset of non-parametric learning, and model-based is usually parametric, but the two axes are not identical. A support vector machine is model-based (it keeps only the support vectors, a subset of the data, plus their weights) yet non-parametric in the sense that the number of support vectors grows with $n$. The distinction that matters operationally is the train/predict cost split: model-based training is expensive and prediction is cheap; instance-based training is nearly free and prediction requires a search over stored examples.</p>

<h3>Axis 4: batch versus online</h3>
<p>A <strong>batch</strong> (offline) learner sees the whole training set at once, minimises the total empirical risk, and produces one final model. An <strong>online</strong> learner processes one example (or a small mini-batch) at a time and updates its parameters after each, so the model is usable at every moment and can track a distribution that changes.</p>
<p>Online learning matters when data arrives as a stream — click logs, sensor readings, transactions — when the dataset does not fit in memory, or when the distribution drifts and a model fitted to last year's data is stale. Stochastic gradient descent is the canonical online algorithm, and mini-batch SGD is the compromise that dominates deep learning: it behaves like batch in its vectorised efficiency and like online in its noise and its ability to escape poor regions.</p>

<h3>Semi-supervised learning: the boundary case</h3>
<p>Between supervised and unsupervised lies <strong>semi-supervised learning</strong>: a small labelled set $D_L=\{(x_i,y_i)\}_{i=1}^{l}$ together with a much larger unlabelled set $D_U=\{x_j\}_{j=l+1}^{l+u}$, with $u\gg l$. It is a boundary case because the objective still targets labels (so it is not unsupervised) but the unlabelled points influence the fit (so it is not purely supervised). Typical techniques are <em>self-training</em> (fit on the labelled set, pseudo-label the most confident unlabelled points, refit) and <em>label propagation</em> (spread labels through a similarity graph over all points). It works only when the unlabelled data reveals the structure the labels follow — the cluster assumption, that points in the same dense region share a label. When that assumption fails, unlabelled data can make the model worse, because pseudo-labels reinforce the model's own errors.</p>

<h3>Real-world examples of each cell</h3>
<table class="tbl">
<thead><tr><th>Task</th><th>Type</th><th>Parametric?</th><th>Model or instance</th></tr></thead>
<tbody>
<tr><td>Predicting crop yield from rainfall and soil nitrogen</td><td>Regression</td><td>Parametric (linear)</td><td>Model-based</td></tr>
<tr><td>Classifying an email as spam</td><td>Binary classification</td><td>Parametric (Naive Bayes)</td><td>Model-based</td></tr>
<tr><td>Diagnosing a tumour from a scanned image</td><td>Binary classification</td><td>Non-parametric (deep network, millions of weights that grow with architecture)</td><td>Model-based</td></tr>
<tr><td>Recommending a product from similar users</td><td>Classification or ranking</td><td>Non-parametric ($k$-NN)</td><td>Instance-based</td></tr>
<tr><td>Detecting fraud in a live transaction stream</td><td>Binary classification</td><td>Parametric</td><td>Model-based, online</td></tr>
</tbody>
</table>

<h2>Mathematical Foundation</h2>

<h3>Formal definitions of the two target types</h3>
<p>Regression assumes</p>
$$Y=f(X)+\varepsilon,\qquad \mathbb{E}[\varepsilon\mid X]=0,\qquad \mathrm{Var}(\varepsilon\mid X)=\sigma^2$$
<p>so that $f(x)=\mathbb{E}[Y\mid X=x]$ is the target function and the squared-error-optimal prediction is the conditional mean. Classification assumes</p>
$$Y\in\{1,\dots,K\},\qquad P(Y=k\mid X=x)=p_k(x),\qquad \sum_{k=1}^{K}p_k(x)=1$$
<p>and the 0-1-optimal prediction is the Bayes classifier</p>
$$h^{*}(x)=\arg\max_{k\in\{1,\dots,K\}}p_k(x)$$
<p>whose error is the Bayes error $\mathbb{E}_X\big[1-\max_k p_k(X)\big]$ — the irreducible floor for that problem. The two settings differ in the loss, in the form of the output (a number versus a distribution over labels), and in the evaluation metrics, which is why topic 5 is about regression metrics and classification has its own set.</p>

<h3>Parametric versus non-parametric, formally</h3>
<p>A parametric model is a family $\{h_\theta:\theta\in\Theta\subseteq\mathbb{R}^{p}\}$ with $p$ fixed and independent of $n$. Fitting returns $\hat\theta\in\mathbb{R}^p$, and the storage cost of the fitted model is $O(p)$, constant in $n$. A non-parametric model's effective dimension $p(n)$ is an increasing function of $n$; for $k$-NN, storage is $O(nd)$, and for a kernel density estimate with one kernel per point it is also $O(nd)$.</p>
<p>This is why the sample complexity differs. For a parametric class, the estimation error of $\hat\theta$ typically decays as $O(\sqrt{p/n})$, so beyond $n\approx p$ the curve flattens. For a non-parametric class in $d$ dimensions, the best achievable mean-squared error for a sufficiently smooth target decays only as $O(n^{-4/(4+d)})$ — the curse of dimensionality. At $d=10$ the exponent is $-4/14\approx-0.286$, so multiplying the data by ten reduces error by only $10^{0.286}\approx1.93$. This single exponent explains why non-parametric methods are attractive in low dimensions and hopeless in high ones without further structure.</p>

<h3>Batch versus online, formally</h3>
<p>Batch ERM solves</p>
$$\hat\theta_{\text{batch}}=\arg\min_{\theta}\frac{1}{n}\sum_{i=1}^{n}\ell(\theta;z_i),\qquad z_i=(x_i,y_i)$$
<p>Online learning instead performs, for $t=1,2,3,\dots$,</p>
$$\theta_{t+1}=\theta_t-\eta_t\,\nabla_\theta\,\ell(\theta_t;z_t)$$
<p>where $\eta_t>0$ is the learning rate and $z_t$ is the example revealed at step $t$. Classical stochastic approximation guarantees convergence to a stationary point when the step sizes satisfy the Robbins-Monro conditions</p>
$$\sum_{t=1}^{\infty}\eta_t=\infty,\qquad \sum_{t=1}^{\infty}\eta_t^{2}<\infty$$
<p>The first condition ensures the iterates can travel arbitrarily far, so the initialisation is forgotten; the second ensures the accumulated noise stays finite, so the iterates settle. A constant step size violates the second condition and makes the iterates oscillate in a neighbourhood of the optimum — which is exactly what you want under concept drift, since a decaying rate would freeze the model in the past. Practical schedules therefore choose between $\eta_t=\eta_0$ (tracking) and $\eta_t=\eta_0/\sqrt{t}$ or $\eta_0/(1+\lambda t)$ (converging).</p>

<h3>Semi-supervised objective</h3>
<p>A generic semi-supervised criterion adds an unlabelled term to the empirical risk:</p>
$$J(\theta)=\underbrace{\frac{1}{l}\sum_{i=1}^{l}\ell\big(y_i,h_\theta(x_i)\big)}_{\text{supervised}}+\underbrace{\gamma\,\frac{1}{u}\sum_{j=l+1}^{l+u}\Omega\big(h_\theta(x_j)\big)}_{\text{structure on unlabelled data}}$$
<p>where $\Omega$ penalises violations of the assumption being made — for example, that predictions should be stable under small input perturbations (consistency regularisation), or that nearby points in a similarity graph should receive similar scores. The weight $\gamma$ trades the two terms; $\gamma=0$ recovers ordinary supervised learning.</p>

<h3>Assumptions and limitations</h3>
<ul>
<li>The regression formulation assumes the conditional mean exists and the noise is homoscedastic enough for a single $\sigma^2$ to describe it.</li>
<li>The classification formulation assumes each instance has exactly one true label; multi-label and noisy-label settings need modification.</li>
<li>Parametric models assume the true function lies in (or near) the chosen family. If it does not, no amount of data removes the bias.</li>
<li>Non-parametric models assume smoothness or local constancy of $f$, and degrade sharply as $d$ grows.</li>
<li>Online learning assumes the gradient estimate is unbiased and that step sizes are tuned to the noise level.</li>
<li>Semi-supervised learning assumes the unlabelled data's cluster structure matches the label structure. Violating this can hurt, not help.</li>
</ul>

<h2>Algorithm and Working</h2>
<p>Choosing the type is a decision procedure, not a matter of taste. Run it in this order:</p>
<div class="steps"><ol>
<li>Look at the target. Continuous and ordered? Regression. Finite set of categories? Classification. Ordered categories with unknown gaps? Ordinal classification.</li>
<li>Ask whether you need probabilities or only a decision. Probabilities require a calibrated model (logistic regression, softmax, calibrated trees).</li>
<li>Ask how much data you have relative to $d$. Small $n$ with large $d$ favours parametric models with regularisation; large $n$ with small $d$ makes non-parametric methods competitive.</li>
<li>Ask whether data arrives as a stream. If yes, choose an algorithm with an incremental update (SGD, Naive Bayes with running counts) rather than one that needs a full refit.</li>
<li>Ask whether unlabelled data is available in bulk. If yes, and the cluster assumption is plausible, consider a semi-supervised variant.</li>
</ol></div>

<p>Pseudocode for the online branch of this taxonomy:</p>
<pre><code class="lang-text">INPUT : initial parameters theta_0, step-size schedule eta_t, loss gradient
OUTPUT: parameters theta_T usable at any time

1. theta <- theta_0
2. for t = 1, 2, 3, ... as examples z_t arrive:
3.     g <- gradient of loss(theta ; z_t)      # unbiased estimate of full gradient
4.     theta <- theta - eta_t * g
5.     (optional) evaluate on a held-out probe set, log the running loss
6. return theta                                 # valid at every t, not only at the end</code></pre>

<p><strong>Complexity.</strong> For a linear model in $d$ dimensions: one batch gradient step over $n$ examples costs $O(nd)$; one online step costs $O(d)$; memory is $O(d)$ for the parameters plus $O(1)$ per streamed example. A $k$-NN model needs $O(nd)$ memory and $O(nd)$ per prediction. A parametric model with $p$ parameters needs $O(p)$ memory and $O(p)$ per prediction, independent of $n$.</p>

<p><strong>Hyperparameters by type.</strong> Parametric: regularisation strength and the functional form (degree, interaction terms). Non-parametric: the smoothing parameter — $k$ in $k$-NN, bandwidth in kernel regression, bin width in a histogram. Online: the step size and its schedule, and the mini-batch size. Semi-supervised: the weight $\gamma$ and the confidence threshold for pseudo-labelling.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages of the parametric / model-based / batch cell</h3>
<ul>
<li>Compact model, fast prediction, small memory footprint.</li>
<li>Fast to fit when a closed form exists; easy to interpret through coefficients.</li>
<li>Stable and statistically efficient when the assumed form is close to correct.</li>
</ul>
<h3>Advantages of the non-parametric / instance-based / online cells</h3>
<ul>
<li>No commitment to a functional form; can represent highly curved decision boundaries.</li>
<li>Improves with more data instead of plateauing.</li>
<li>Online methods handle streaming data, memory limits and drift; instance-based methods adapt instantly when a new example is added.</li>
</ul>
<h3>Disadvantages and failure cases</h3>
<ul>
<li>Parametric models underfit when the true relationship is outside the family, and a misspecified form gives confidently wrong extrapolations.</li>
<li>Non-parametric models suffer the curse of dimensionality, need the whole dataset at prediction time, and are vulnerable to irrelevant features that distort distance metrics.</li>
<li>Instance-based models cannot explain their predictions and are sensitive to feature scaling.</li>
<li>Online models are noisy, order-sensitive, and need a step-size schedule; a single bad example can move the parameters noticeably.</li>
<li>Semi-supervised methods can amplify their own mistakes through pseudo-labelling.</li>
</ul>
<p><strong>When to use what.</strong> Use parametric regression when $n$ is modest, $d$ is large, and interpretability matters. Use tree ensembles or non-parametric regression when the relationship is non-linear, interactions matter, and $n$ is large. Use online learning whenever the data is a stream or the distribution drifts. Use classification with calibrated probabilities whenever a decision threshold must be chosen by cost rather than by default.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — assigning each task to a type</p>
<p><strong>Given.</strong> Six tasks: (a) predict tomorrow's maximum temperature; (b) decide whether a credit-card transaction is fraudulent; (c) predict the number of dengue cases next week; (d) assign a news article to one of eight sections; (e) predict a student's grade band A-F; (f) tag a photograph with all objects present.</p>
<p><strong>Find.</strong> The learning type of each.</p>
<p><strong>Formula.</strong> Regression if $\mathcal{Y}$ is continuous and ordered; classification if $\mathcal{Y}$ is a finite unordered set; multi-label if several labels may hold at once; ordinal if the labels are ordered.</p>
<p><strong>Step 1.</strong> (a) temperature in degrees Celsius is continuous and ordered — regression.</p>
<p><strong>Step 2.</strong> (b) two outcomes, no order — binary classification. (c) a count, which is discrete but ordered and can be modelled as a regression target (Poisson regression) — regression.</p>
<p><strong>Step 3.</strong> (d) eight unordered categories — multi-class classification. (e) five ordered bands with unequal gaps — ordinal classification, often modelled with an ordered logit.</p>
<p><strong>Step 4.</strong> (f) several labels may be true simultaneously — multi-label classification, i.e. one independent binary decision per tag.</p>
<p><strong>Answer.</strong> (a) regression, (b) binary classification, (c) regression, (d) multi-class classification, (e) ordinal classification, (f) multi-label classification.</p>
<p class="p-note"><strong>Common mistake.</strong> Treating a count target as classification because it is discrete. Discreteness alone does not make a target categorical; what matters is whether the values are ordered and whether arithmetic between them is meaningful.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — counting parameters of parametric and non-parametric models</p>
<p><strong>Given.</strong> A dataset with $n=1000$ examples and $d=20$ features, and four candidate models: (i) multiple linear regression; (ii) a polynomial in one feature of degree 3; (iii) a $k$-nearest-neighbour regressor; (iv) a fully grown binary decision tree with 400 internal nodes.</p>
<p><strong>Find.</strong> The number of free parameters each model stores, and how that number changes if $n$ doubles.</p>
<p><strong>Formula.</strong> Linear: $p=d+1$. Polynomial of degree $m$ in one variable: $p=m+1$. $k$-NN: stored values $=n\cdot d$ (plus $n$ labels). Tree with $M$ internal nodes: one split threshold and one predicted value per node.</p>
<p><strong>Step 1.</strong> Linear regression: $p=20+1=21$ — one slope per feature plus an intercept.</p>
<p><strong>Step 2.</strong> Degree-3 polynomial: $p=3+1=4$ (intercept, $x$, $x^2$, $x^3$).</p>
<p><strong>Step 3.</strong> $k$-NN: $1000\times20=20{,}000$ stored feature values plus $1000$ labels.</p>
<p><strong>Step 4.</strong> Tree: $400$ internal nodes each hold a feature index and a threshold, and there are $401$ leaves holding a prediction — about $400\times2+401=1201$ stored numbers.</p>
<p><strong>Step 5.</strong> Double $n$ to 2000. The linear model still has $21$ parameters and the polynomial still $4$; $k$-NN now stores $40{,}000$ values; the tree grows to roughly twice as many nodes only if it is grown to purity on the larger sample.</p>
<p><strong>Answer.</strong> $21$, $4$, $20{,}000$, and about $1201$ respectively. Only the instance-based and tree models grow with $n$; the first two are parametric with fixed size.</p>
<p class="p-note"><strong>Common mistake.</strong> Calling $k$-NN "parameter-free". It has $n\cdot d$ stored values; the correct description is that the parameter count is not fixed in advance and grows linearly with the sample size.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced / interview) — one stochastic gradient descent step, and its effect on the loss</p>
<p><strong>Given.</strong> A linear model $\hat{y}=w_1x_1+w_2x_2$ with current weights $w=(0,0)$. One streamed example $x=(2,1)$ with target $y=5$. Learning rate $\eta=0.1$. Loss is $\ell=\frac{1}{2}(y-\hat{y})^2$.</p>
<p><strong>Find.</strong> The updated weights, and the loss before and after the update.</p>
<p><strong>Formula.</strong> $\dfrac{\partial\ell}{\partial w_j}=-(y-\hat{y})\,x_j$, and $w\leftarrow w-\eta\nabla_w\ell$.</p>
<p><strong>Step 1.</strong> Prediction: $\hat{y}=0\cdot2+0\cdot1=0$. Residual $r=y-\hat{y}=5-0=5$. Loss $=\frac{1}{2}(5)^2=12.5$.</p>
<p><strong>Step 2.</strong> Gradient: $\partial\ell/\partial w_1=-5\times2=-10$ and $\partial\ell/\partial w_2=-5\times1=-5$.</p>
<p><strong>Step 3.</strong> Update: $w_1=0-0.1\times(-10)=+1.0$ and $w_2=0-0.1\times(-5)=+0.5$.</p>
<p><strong>Step 4.</strong> Re-evaluate on the same example: $\hat{y}=1.0\times2+0.5\times1=2.5$, residual $=5-2.5=2.5$, loss $=\frac{1}{2}(2.5)^2=3.125$.</p>
<p><strong>Answer.</strong> $w=(1.0,\,0.5)$; loss fell from $12.5$ to $3.125$, a reduction of $75\%$ in one step. A second identical step would overshoot past $y$ only if $\eta$ were much larger; with $\eta=0.1$ the residual is multiplied by $(1-\eta\lVert x\rVert^2)=1-0.1\times5=0.5$ each step, so the residual halves every iteration.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting the sign. The gradient is negative when the prediction is too small, and subtracting a negative gradient increases the weight — which is the direction that reduces the residual.</p>
</div>

<h2>Python Implementation</h2>
<p>A from-scratch online (stochastic) linear regressor. It processes one example at a time, which is the defining property of the online branch, and uses only numpy.</p>
<pre><code class="lang-python">import numpy as np

rng = np.random.default_rng(7)
n, d = 200, 3
X = rng.normal(size=(n, d))
w_true = np.array([2.0, -1.0, 0.5])
b_true = 1.5
y = X @ w_true + b_true + rng.normal(scale=0.1, size=n)

w = np.zeros(d)
b = 0.0

def sgd_epoch(X, y, w, b, eta):
    order = rng.permutation(len(X))
    for i in order:                      # one example at a time
        x, t = X[i], y[i]
        err = (w @ x + b) - t            # residual of the current example
        w -= eta * err * x               # gradient of 0.5 * err**2
        b -= eta * err
    return w, b

for epoch in range(20):
    eta = 0.1 / (1 + 0.1 * epoch)        # decaying step size
    w, b = sgd_epoch(X, y, w, b, eta)

print("estimated w:", np.round(w, 3))
print("estimated b:", round(b, 3))
print("train MSE   :", round(float(np.mean((X @ w + b - y) ** 2)), 4))</code></pre>
<p>Each iteration touches a single row, so one epoch costs $O(nd)$ arithmetic but only $O(d)$ memory at any instant — the model never holds the dataset, which is the point of the online setting. The step size decays as <code>0.1/(1+0.1*epoch)</code>, a schedule of the form $\eta_0/(1+\lambda t)$ that satisfies the Robbins-Monro conditions. After 20 epochs the estimated weights should be close to $(2.0,-1.0,0.5)$ and the intercept close to $1.5$; the residual MSE should be near the noise variance $0.01$, since that is the irreducible part.</p>

<p>The same stream, handled by scikit-learn's incremental API:</p>
<pre><code class="lang-python">import numpy as np
from sklearn.linear_model import SGDRegressor, LinearRegression
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(7)
n, d = 200, 3
X = rng.normal(size=(n, d))
y = X @ np.array([2.0, -1.0, 0.5]) + 1.5 + rng.normal(scale=0.1, size=n)

sc = StandardScaler().fit(X)
Xs = sc.transform(X)

online = SGDRegressor(learning_rate="invscaling", eta0=0.01,
                      max_iter=1, random_state=0, warm_start=True)
for _ in range(30):
    online.partial_fit(Xs, y)            # one pass over a chunk each call
print("SGD coef:", np.round(online.coef_ / sc.scale_, 3),
      "intercept:", round(float(online.intercept_[0]), 3))

batch = LinearRegression().fit(X, y)
print("OLS coef:", np.round(batch.coef_, 3),
      "intercept:", round(batch.intercept_, 3))</code></pre>
<p><code>partial_fit</code> is the incremental entry point: calling it repeatedly with chunks is the online protocol, while <code>fit</code> is the batch protocol. <code>warm_start=True</code> keeps the parameters between calls instead of resetting them. Because <code>SGDRegressor</code> works on the scaled features, the coefficients are divided back by <code>sc.scale_</code> to be comparable with the unscaled OLS fit. The three slope coefficients should land close to the true $(2.0,-1.0,0.5)$ in both fits, with OLS slightly closer because it uses all the data simultaneously while SGD carries the noise of one-example updates. The intercept is a different story: SGD reaches roughly $1.0$ where the truth is $1.5$, because the scaler centres the features, so the intercept only receives the residual mean as its gradient signal and converges much more slowly than the slopes. Give it more epochs, or raise <code>eta0</code> for the intercept, and the gap closes — a useful reminder that "online" does not mean "converged".</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Property</th><th>Parametric / model-based</th><th>Non-parametric / instance-based</th></tr></thead>
<tbody>
<tr><td>Parameters after fitting</td><td>Fixed count $p$, independent of $n$</td><td>Grows with $n$ (often $O(nd)$)</td></tr>
<tr><td>Training cost</td><td>Can be expensive (iterative optimisation)</td><td>Almost free (store the data)</td></tr>
<tr><td>Prediction cost</td><td>$O(p)$, constant</td><td>$O(nd)$ per query</td></tr>
<tr><td>Memory</td><td>$O(p)$</td><td>$O(nd)$</td></tr>
<tr><td>Behaviour as $n\to\infty$</td><td>Error plateaus at the model's bias</td><td>Error keeps falling (slowly in high $d$)</td></tr>
<tr><td>High-dimensional data</td><td>Handles it well</td><td>Degrades (curse of dimensionality)</td></tr>
<tr><td>Interpretability</td><td>Good (coefficients, splits)</td><td>Poor (case-based)</td></tr>
<tr><td>Adapting to new data</td><td>Requires refit or online updates</td><td>Immediate — just add the example</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<ol>
<li><em>Give the formal difference between regression and classification.</em> Regression has $\mathcal{Y}\subseteq\mathbb{R}^{k}$ with an ordered, metric target; classification has $\mathcal{Y}=\{1,\dots,K\}$ with no metric. The optimal predictors are the conditional mean and the conditional arg-max respectively.</li>
<li><em>Is $k$-NN parametric or non-parametric?</em> Non-parametric: its effective parameter count grows with $n$ (it stores $n\cdot d$ values). It is also instance-based, since it keeps the data rather than a summary.</li>
<li><em>State the Robbins-Monro conditions.</em> $\sum_t\eta_t=\infty$ and $\sum_t\eta_t^2<\infty$; the first removes initialisation dependence, the second damps gradient noise.</li>
<li><em>Why is semi-supervised learning called a boundary case?</em> It uses unlabelled data (like unsupervised learning) but optimises a supervised objective on a small labelled subset.</li>
</ol>
<h3>Long-answer questions (with outline)</h3>
<ol>
<li><em>Compare parametric and non-parametric regression.</em> Outline: definitions and parameter counts; sample complexity and the $n^{-4/(4+d)}$ rate; train/predict cost asymmetry; bias-variance interpretation; concrete examples; guidance on choosing.</li>
<li><em>Explain batch versus online learning with the SGD update rule.</em> Outline: full-gradient versus stochastic-gradient objectives; the update equation; step-size schedules and their convergence meaning; drift tracking; practical mini-batching.</li>
</ol>
<h3>Derivation-based questions</h3>
<ol>
<li>Derive the SGD update for squared loss from $\ell=\frac{1}{2}(y-w^{\top}x)^2$ (Problem 3, Steps 1-3), and show that with a fixed $\eta$ the residual is multiplied by $1-\eta\lVert x\rVert^2$ each step.</li>
<li>Show that the Bayes classifier minimises 0-1 risk pointwise, by arguing that for each $x$ the loss is minimised by choosing the class with the largest posterior.</li>
</ol>
<h3>Common misconceptions</h3>
<ul>
<li>"Non-parametric means no parameters." It means the parameter count is not fixed in advance.</li>
<li>"A count target must be a classification problem." Counts are ordered; Poisson regression is a regression method.</li>
<li>"Online learning is just batch learning on small batches." It is a different contract: the model must be valid after every single update.</li>
<li>"Semi-supervised learning always helps." It helps only when the cluster assumption holds; otherwise pseudo-labels amplify errors.</li>
<li>"Instance-based methods do not learn." They learn by retaining examples; the learning is deferred, not absent.</li>
</ul>
`,
  quiz: [
    {
      q: "Which target type requires ordinal classification rather than plain multi-class classification?",
      options: [
        "Predicting which of 10 digits is written in an image",
        "Predicting a customer satisfaction rating on a 1-5 scale where the gaps are not equal",
        "Predicting whether an email is spam",
        "Predicting next month's rainfall"
      ],
      answer: 1,
      explain: "The satisfaction scale is ordered but the distances between levels are not measurable, which is the definition of an ordinal target. Digit recognition is unordered multi-class, spam is binary, and rainfall is continuous.",
      level: "basic"
    },
    {
      q: "A $k$-nearest-neighbour regressor with $n=500$ examples and $d=8$ features stores approximately how many values after training?",
      options: ["9", "500", "4000", "It stores nothing after training"],
      answer: 2,
      explain: "It keeps the training set: $500\\times8=4000$ feature values plus 500 labels. Nine would be the parameter count of a linear model, and storing nothing describes a model-based learner.",
      level: "basic"
    },
    {
      q: "Which statement about parametric models is correct?",
      options: [
        "Their error keeps falling at the same rate as $n$ grows, indefinitely",
        "The number of parameters is fixed before seeing the data and does not grow with $n$",
        "They cannot be used for classification",
        "They always have lower test error than non-parametric models"
      ],
      answer: 1,
      explain: "By definition the parameter count is fixed in advance, which caps what the model can retain and makes its error plateau. Parametric classifiers such as logistic regression are common, and neither family dominates universally.",
      level: "intermediate"
    },
    {
      q: "The Robbins-Monro conditions for stochastic approximation require",
      options: [
        "$\\sum_t \\eta_t < \\infty$ and $\\sum_t \\eta_t^2 < \\infty$",
        "$\\sum_t \\eta_t = \\infty$ and $\\sum_t \\eta_t^2 < \\infty$",
        "$\\sum_t \\eta_t = \\infty$ and $\\sum_t \\eta_t^2 = \\infty$",
        "a constant step size $\\eta_t = \\eta$"
      ],
      answer: 1,
      explain: "Divergent sum of step sizes lets the iterates reach the optimum; a finite sum of squared step sizes damps the noise. A constant step size violates the second condition and causes oscillation around the optimum.",
      level: "advanced"
    },
    {
      q: "Self-training in semi-supervised learning can degrade performance mainly because",
      options: [
        "unlabelled data always has a different distribution",
        "confident but wrong pseudo-labels reinforce the model's existing errors",
        "it requires more parameters than supervised learning",
        "it cannot use gradient descent"
      ],
      answer: 1,
      explain: "Self-training trusts the model's own high-confidence predictions. If those are wrong, they enter the training set as facts and the error compounds. Unlabelled data is not necessarily from a different distribution.",
      level: "advanced"
    },
    {
      q: "Which model is model-based but non-parametric?",
      options: [
        "Multiple linear regression",
        "A support vector machine, which keeps only the support vectors",
        "$k$-nearest neighbours",
        "Logistic regression"
      ],
      answer: 1,
      explain: "An SVM discards most of the data and keeps a compact decision function, so it is model-based, but the number of support vectors grows with $n$, so it is non-parametric. Linear and logistic regression are parametric; $k$-NN is instance-based.",
      level: "intermediate"
    },
    {
      q: "For a linear model with $d=12$ features, a polynomial of degree 4 in a single feature, and a dataset of $n=50$, the parameter counts are respectively",
      options: ["12 and 4", "13 and 5", "12 and 5", "13 and 4"],
      answer: 1,
      explain: "The linear model has one slope per feature plus an intercept: $12+1=13$. A degree-4 polynomial in one variable has coefficients for $x^0$ through $x^4$: $4+1=5$. The sample size does not change either count.",
      level: "basic"
    },
    {
      q: "A fraud detector is retrained from scratch every night on the previous 90 days of transactions. This is",
      options: [
        "online learning",
        "batch learning with periodic refitting",
        "semi-supervised learning",
        "instance-based learning"
      ],
      answer: 1,
      explain: "The model sees the whole window at once and produces one final model, which is batch learning; the nightly schedule is periodic refitting, not online updating. Online learning would update parameters after each transaction.",
      level: "intermediate"
    }
  ],
  formulas: [
    {
      name: "Bayes classifier (0-1 optimal)",
      tex: "h^{*}(x)=\\arg\\max_{k\\in\\{1,\\dots,K\\}}P(Y=k\\mid X=x)",
      vars: "K = number of classes, P(Y=k|X=x) = posterior class probability",
      when: "Classification with 0-1 loss; gives the lowest achievable error rate (Bayes error).",
      topic: "m2-02"
    },
    {
      name: "Stochastic gradient descent update",
      tex: "\\theta_{t+1}=\\theta_t-\\eta_t\\,\\nabla_\\theta\\,\\ell(\\theta_t;z_t)",
      vars: "theta = parameters, eta_t = step size, z_t = the example observed at step t, ell = per-example loss",
      when: "Online and mini-batch training; the update rule behind SGDRegressor and neural network training.",
      topic: "m2-02"
    },
    {
      name: "Robbins-Monro step-size conditions",
      tex: "\\sum_{t=1}^{\\infty}\\eta_t=\\infty,\\qquad\\sum_{t=1}^{\\infty}\\eta_t^{2}<\\infty",
      vars: "eta_t = learning rate at step t",
      when: "Checking that a step-size schedule guarantees convergence of stochastic approximation.",
      topic: "m2-02"
    },
    {
      name: "Non-parametric minimax rate",
      tex: "\\mathrm{MSE}\\asymp n^{-\\frac{4}{4+d}}",
      vars: "n = sample size, d = input dimension, for a twice-differentiable target function",
      when: "Reasoning about how fast non-parametric error falls; shows the curse of dimensionality.",
      topic: "m2-02"
    },
    {
      name: "Semi-supervised objective",
      tex: "J(\\theta)=\\frac{1}{l}\\sum_{i=1}^{l}\\ell\\big(y_i,h_\\theta(x_i)\\big)+\\gamma\\,\\frac{1}{u}\\sum_{j=l+1}^{l+u}\\Omega\\big(h_\\theta(x_j)\\big)",
      vars: "l = labelled count, u = unlabelled count, gamma = weight on the unlabelled term, Omega = structural penalty",
      when: "Framing semi-supervised training; gamma = 0 recovers ordinary supervised learning.",
      topic: "m2-02"
    }
  ]
},
{
  id: "m2-03",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Regression",
  subtitle: "Estimating the conditional mean, and the least-squares solution behind it",
  order: 3,
  summary: "Regression estimates the conditional expectation of a continuous target, and ordinary least squares finds it by solving the normal equations derived from the sum-of-squares objective.",
  tags: ["regression", "least squares", "normal equations", "residuals", "Gauss-Markov"],
  viz: "regression",
  body: String.raw`
<p class="lead">Regression is the supervised problem in which the target is a number, and the thing we are really estimating is the average value of that number for each input. Ordinary least squares is the oldest and most analysed solution, and every regularised or non-linear variant in the next topic is a modification of it.</p>

<h2>Conceptual Foundation</h2>

<h3>What regression is</h3>
<p>Given a continuous target $Y$ and features $X$, regression estimates the <strong>regression function</strong></p>
$$f(x)=\mathbb{E}[Y\mid X=x]$$
<p>the mean of $Y$ among all units in the population that share the feature value $x$. This is a statement about a conditional average, not about any single individual. A regression that predicts a yield of $42$ quintals per hectare for a plot with $800$ mm of rain is saying that plots with $800$ mm of rain average $42$; a particular plot may give $38$ or $47$.</p>
<p>Why the conditional mean and not something else? Because among all functions $g$ of $X$, the one that minimises the mean squared error is exactly $g(x)=\mathbb{E}[Y\mid X=x]$. The argument is a one-line completion of the square: for any $g$,</p>
$$\mathbb{E}\big[(Y-g(X))^2\mid X=x\big]=\mathrm{Var}(Y\mid X=x)+\big(\mathbb{E}[Y\mid X=x]-g(x)\big)^2$$
<p>The first term does not involve $g$, and the second is minimised at zero by setting $g(x)=\mathbb{E}[Y\mid X=x]$. So squared-error regression is, by construction, an estimator of the conditional mean. Change the loss to absolute error and the target becomes the conditional median; change it to a quantile loss and you are estimating a conditional quantile. The loss chooses the functional.</p>

<h3>Simple versus multiple linear regression</h3>
<p><strong>Simple linear regression</strong> uses one feature: $\hat{y}=\beta_0+\beta_1x$. It is the version that can be drawn on paper, and it is where the geometry of least squares is easiest to see.</p>
<p><strong>Multiple linear regression</strong> uses $d$ features: $\hat{y}=\beta_0+\beta_1x_1+\dots+\beta_dx_d$. "Linear" refers to linearity in the <em>parameters</em> $\beta_j$, not in the features: $x_1^2$, $\log x_2$ and $x_1x_3$ can all be columns of the design matrix, and the model remains a linear regression.</p>
<p>The coefficient $\beta_j$ has a precise reading that students often get wrong: it is the expected change in $Y$ for a one-unit increase in $x_j$ <em>holding all other features fixed</em>. In a simple regression with one feature, "holding others fixed" is vacuous; in a multiple regression it is a strong statement, and it is why coefficients can flip sign when a correlated feature is added (omitted-variable bias).</p>

<h3>Why use a straight line at all</h3>
<p>Three reasons. First, a first-order Taylor expansion of any smooth $f$ around a point is linear, so a linear model is a locally correct approximation. Second, the linear model is the maximum-likelihood solution under Gaussian noise, so it is statistically efficient when that assumption is roughly true. Third, it is a baseline: any more complex model must beat it on held-out data to justify its extra cost and reduced interpretability.</p>

<h3>Terminology</h3>
<table class="tbl">
<thead><tr><th>Term</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>Intercept $\beta_0$</td><td>Predicted $Y$ when every feature is zero; often outside the data range and then not interpretable.</td></tr>
<tr><td>Slope / coefficient $\beta_j$</td><td>Change in the conditional mean of $Y$ per unit change in $x_j$, other features held fixed.</td></tr>
<tr><td>Fitted value $\hat{y}_i$</td><td>$x_i^{\top}\hat\beta$, the model's prediction for training example $i$.</td></tr>
<tr><td>Residual $e_i$</td><td>$y_i-\hat{y}_i$, the observed error on a training point. Not the same as the true error $\varepsilon_i$.</td></tr>
<tr><td>Design matrix $X$</td><td>The $n\times(d+1)$ matrix whose first column is all ones and whose remaining columns are the features.</td></tr>
<tr><td>Leverage $h_{ii}$</td><td>The $i$-th diagonal of the hat matrix; how much point $i$ can pull its own fitted value.</td></tr>
</tbody>
</table>

<h3>A concrete example</h3>
<p>A cooperative wants to forecast wheat yield in quintals per hectare from three inputs: irrigation hours, nitrogen applied in kilograms per hectare, and sowing date expressed as days after 1 November. Fitting a linear model gives, say, $\hat{y}=18.4+0.021\,x_{\text{irr}}+0.064\,x_{\text{N}}-0.12\,x_{\text{date}}$. The reading is: one extra kilogram of nitrogen is associated with $0.064$ quintals more yield, at fixed irrigation and sowing date. Note "associated with" — the coefficient is a partial correlation, and if farmers who apply more nitrogen also irrigate more, the split between the two effects is identified only by the variation that is not shared.</p>

<h3>Connections to other concepts</h3>
<p>Least squares is the special case of maximum likelihood with Gaussian errors, the special case of the generalised linear model with an identity link, and the special case of ridge regression with $\lambda=0$. The residual diagnostics developed here are the template for checking any model; the $R^2$ defined here is generalised in topic 5; and the shrinkage idea in topic 4 exists because the estimator below is unbiased but can have large variance when features are correlated.</p>

<h2>Mathematical Foundation</h2>

<h3>Model and notation</h3>
<p>Stack the data into a matrix. Let $X$ be $n\times(d+1)$ with first column of ones, $y$ be $n\times1$, and $\beta=(\beta_0,\beta_1,\dots,\beta_d)^{\top}$ be $(d+1)\times1$. The model is</p>
$$y=X\beta+\varepsilon,\qquad \mathbb{E}[\varepsilon\mid X]=0,\qquad \mathrm{Cov}(\varepsilon\mid X)=\sigma^2 I_n$$
<p>with $n$ observations, $p=d+1$ parameters, and $I_n$ the $n\times n$ identity. The residual vector is $e=y-X\hat\beta$, and the <strong>residual sum of squares</strong> is</p>
$$S(\beta)=\sum_{i=1}^{n}\big(y_i-x_i^{\top}\beta\big)^2=\lVert y-X\beta\rVert^2=(y-X\beta)^{\top}(y-X\beta)$$

<h3>Deriving the normal equations</h3>
<p>Expand the objective first, so that the derivative is mechanical:</p>
$$S(\beta)=y^{\top}y-y^{\top}X\beta-\beta^{\top}X^{\top}y+\beta^{\top}X^{\top}X\beta$$
<p>Since $y^{\top}X\beta$ is a scalar it equals its transpose $\beta^{\top}X^{\top}y$, so the two middle terms combine:</p>
$$S(\beta)=y^{\top}y-2\beta^{\top}X^{\top}y+\beta^{\top}X^{\top}X\beta$$
<p><strong>Step 1 — differentiate.</strong> Using $\partial(\beta^{\top}a)/\partial\beta=a$ and $\partial(\beta^{\top}A\beta)/\partial\beta=2A\beta$ for symmetric $A$ (and $X^{\top}X$ is always symmetric):</p>
$$\frac{\partial S}{\partial\beta}=-2X^{\top}y+2X^{\top}X\beta$$
<p><strong>Step 2 — set the gradient to zero.</strong> A sum of squares is convex, so a stationary point is the global minimum:</p>
$$-2X^{\top}y+2X^{\top}X\beta=0\;\Longrightarrow\;X^{\top}X\beta=X^{\top}y$$
<p>These are the <strong>normal equations</strong>.</p>
<p><strong>Step 3 — solve.</strong> If $X$ has full column rank $d+1$ (no feature is an exact linear combination of the others, and $n\ge d+1$), then $X^{\top}X$ is positive definite and invertible:</p>
$$\hat\beta=(X^{\top}X)^{-1}X^{\top}y$$
<p><strong>Step 4 — second-order check.</strong> $\partial^2S/\partial\beta\partial\beta^{\top}=2X^{\top}X\succ0$, confirming a minimum rather than a saddle.</p>

<h3>The same derivation for simple linear regression</h3>
<p>With one feature, write $\hat{y}_i=\beta_0+\beta_1x_i$ and $S(\beta_0,\beta_1)=\sum_{i=1}^{n}(y_i-\beta_0-\beta_1x_i)^2$. Take the two partial derivatives and set both to zero.</p>
<p><strong>With respect to $\beta_0$.</strong> By the chain rule, each term contributes $-2(y_i-\beta_0-\beta_1x_i)$:</p>
$$\frac{\partial S}{\partial\beta_0}=-2\sum_{i=1}^{n}\big(y_i-\beta_0-\beta_1x_i\big)=0$$
<p>Divide by $-2$ and split the sum:</p>
$$\sum_{i=1}^{n}y_i-n\beta_0-\beta_1\sum_{i=1}^{n}x_i=0\;\Longrightarrow\;n\beta_0+\beta_1\sum_i x_i=\sum_i y_i$$
<p><strong>With respect to $\beta_1$.</strong> Each term contributes $-2x_i(y_i-\beta_0-\beta_1x_i)$:</p>
$$\frac{\partial S}{\partial\beta_1}=-2\sum_{i=1}^{n}x_i\big(y_i-\beta_0-\beta_1x_i\big)=0\;\Longrightarrow\;\beta_0\sum_i x_i+\beta_1\sum_i x_i^2=\sum_i x_iy_i$$
<p><strong>Solve the first normal equation for $\beta_0$.</strong> Divide by $n$ and write $\bar{x}=\frac{1}{n}\sum x_i$, $\bar{y}=\frac{1}{n}\sum y_i$:</p>
$$\beta_0=\bar{y}-\beta_1\bar{x}$$
<p>so the fitted line passes through the point of means $(\bar{x},\bar{y})$. Substitute into the second normal equation:</p>
$$\Big(\bar{y}-\beta_1\bar{x}\Big)\sum_i x_i+\beta_1\sum_i x_i^2=\sum_i x_iy_i$$
<p>and since $\sum_i x_i=n\bar{x}$,</p>
$$n\bar{x}\bar{y}-\beta_1 n\bar{x}^2+\beta_1\sum_i x_i^2=\sum_i x_iy_i$$
<p>Collect $\beta_1$:</p>
$$\beta_1\Big(\sum_i x_i^2-n\bar{x}^2\Big)=\sum_i x_iy_i-n\bar{x}\bar{y}$$
<p><strong>Rewrite both sides as deviations.</strong> Expanding $\sum_i(x_i-\bar{x})(y_i-\bar{y})$ gives $\sum x_iy_i-\bar{y}\sum x_i-\bar{x}\sum y_i+n\bar{x}\bar{y}=\sum x_iy_i-n\bar{x}\bar{y}-n\bar{x}\bar{y}+n\bar{x}\bar{y}=\sum x_iy_i-n\bar{x}\bar{y}$. Likewise $\sum_i(x_i-\bar{x})^2=\sum x_i^2-n\bar{x}^2$. Hence</p>
$$\beta_1=\frac{\sum_i(x_i-\bar{x})(y_i-\bar{y})}{\sum_i(x_i-\bar{x})^2}=\frac{S_{xy}}{S_{xx}},\qquad \beta_0=\bar{y}-\beta_1\bar{x}$$

<h3>The $2\times2$ closed form</h3>
<p>The two normal equations in matrix form are $X^{\top}X\beta=X^{\top}y$ with</p>
$$X^{\top}X=\begin{pmatrix}n & \sum x_i\\ \sum x_i & \sum x_i^2\end{pmatrix},\qquad X^{\top}y=\begin{pmatrix}\sum y_i\\ \sum x_iy_i\end{pmatrix}$$
<p>For a $2\times2$ matrix $\begin{pmatrix}a & b\\ b & c\end{pmatrix}$ the inverse is $\frac{1}{ac-b^2}\begin{pmatrix}c & -b\\ -b & a\end{pmatrix}$. Here $a=n$, $b=\sum x_i$, $c=\sum x_i^2$ and</p>
$$ac-b^2=n\sum x_i^2-\Big(\sum x_i\Big)^2=n\sum(x_i-\bar{x})^2=nS_{xx}$$
<p>so</p>
$$\begin{pmatrix}\beta_0\\ \beta_1\end{pmatrix}=\frac{1}{nS_{xx}}\begin{pmatrix}\sum x_i^2 & -\sum x_i\\ -\sum x_i & n\end{pmatrix}\begin{pmatrix}\sum y_i\\ \sum x_iy_i\end{pmatrix}$$
<p>Multiplying out gives the two expressions used in practice:</p>
$$\beta_1=\frac{n\sum x_iy_i-\sum x_i\sum y_i}{n\sum x_i^2-\big(\sum x_i\big)^2},\qquad \beta_0=\frac{\sum x_i^2\sum y_i-\sum x_i\sum x_iy_i}{n\sum x_i^2-\big(\sum x_i\big)^2}$$
<p>These are identical to the deviation forms above; the numerator and denominator are both multiplied by $n$. The deviation form is numerically safer because it never subtracts two large nearly equal numbers.</p>

<h3>Properties of the least-squares fit</h3>
<p>From $X^{\top}(y-X\hat\beta)=0$, i.e. $X^{\top}e=0$, three properties follow immediately:</p>
<ul>
<li><strong>Residuals are orthogonal to every column of $X$.</strong> In particular, if the model has an intercept, $\sum_i e_i=0$.</li>
<li><strong>$\sum_i x_{ij}e_i=0$ for every feature $j$</strong>, so each feature is uncorrelated with the residuals in the sample.</li>
<li><strong>The fitted values have the same mean as $y$</strong>, and the regression surface passes through $(\bar{x}_1,\dots,\bar{x}_d,\bar{y})$.</li>
</ul>
<p>Geometrically, $\hat{y}=X\hat\beta=X(X^{\top}X)^{-1}X^{\top}y=Hy$ where $H$ is the symmetric idempotent <em>hat matrix</em>; $\hat{y}$ is the orthogonal projection of $y$ onto the column space of $X$, and $e$ is the perpendicular from $y$ to that subspace. Least squares is Pythagoras: $\lVert y\rVert^2=\lVert\hat{y}\rVert^2+\lVert e\rVert^2$ when the model includes an intercept.</p>
<p>Statistically, the <strong>Gauss-Markov theorem</strong> states that under $\mathbb{E}[\varepsilon\mid X]=0$ and $\mathrm{Cov}(\varepsilon\mid X)=\sigma^2I$, $\hat\beta$ is the best linear unbiased estimator: among all linear unbiased estimators it has the smallest variance, with</p>
$$\mathrm{Cov}(\hat\beta)=\sigma^2(X^{\top}X)^{-1},\qquad \hat\sigma^2=\frac{\sum_i e_i^2}{n-d-1}$$
<p>The divisor $n-d-1$ (not $n$) makes $\hat\sigma^2$ unbiased, because $d+1$ degrees of freedom were spent estimating $\beta$.</p>

<h3>Assumptions, and what breaks without them</h3>
<table class="tbl">
<thead><tr><th>Assumption</th><th>What fails if violated</th></tr></thead>
<tbody>
<tr><td>Linearity in parameters</td><td>Systematic curvature in the residuals; biased predictions inside and outside the data range.</td></tr>
<tr><td>Full column rank of $X$</td><td>$X^{\top}X$ is singular; coefficients are not identified (perfect collinearity). Near-collinearity inflates variance.</td></tr>
<tr><td>Exogeneity $\mathbb{E}[\varepsilon\mid X]=0$</td><td>Omitted-variable bias; coefficients do not estimate causal effects.</td></tr>
<tr><td>Homoscedasticity $\mathrm{Var}(\varepsilon\mid X)=\sigma^2$</td><td>Standard errors are wrong; the fit is still unbiased but inefficient.</td></tr>
<tr><td>Uncorrelated errors</td><td>Time-series and clustered data give over-confident standard errors.</td></tr>
<tr><td>Normality of $\varepsilon$ (only for tests)</td><td>$t$ and $F$ tests lose their exact validity; the estimates remain unbiased.</td></tr>
</tbody>
</table>
<p>The first four are needed for the estimates to mean what we think; normality is needed only for finite-sample inference, and with large $n$ the central limit theorem takes over.</p>

<h2>Algorithm and Working</h2>
<p>Fitting a linear regression by least squares:</p>
<div class="steps"><ol>
<li>Assemble the design matrix $X$ with a leading column of ones; optionally centre and scale the features.</li>
<li>Form $X^{\top}X$ and $X^{\top}y$, or go straight to a QR or SVD factorisation of $X$.</li>
<li>Solve the normal equations for $\hat\beta$ — by Cholesky on $X^{\top}X$, or better by QR, which avoids squaring the condition number.</li>
<li>Compute fitted values $\hat{y}=X\hat\beta$ and residuals $e=y-\hat{y}$.</li>
<li>Estimate $\hat\sigma^2=\sum e_i^2/(n-d-1)$ and the standard errors from $\hat\sigma^2(X^{\top}X)^{-1}$.</li>
<li>Run residual diagnostics: plot $e$ against $\hat{y}$ and against each feature; check for curvature, funnelling and outliers.</li>
</ol></div>

<pre><code class="lang-text">INPUT : X (n x p, first column ones), y (n), tolerance
OUTPUT: beta_hat, residuals, sigma_hat

1. Q, R <- qr(X)                     # X = Q R, Q orthogonal, R upper triangular
2. beta_hat <- solve_upper_triangular(R, Q^T y)
3. y_hat <- X beta_hat
4. e <- y - y_hat
5. sigma_hat <- sqrt(sum(e^2) / (n - p))
6. se <- sigma_hat * sqrt(diag(inverse(X^T X)))
7. return beta_hat, e, sigma_hat, se</code></pre>

<p><strong>Complexity.</strong> Forming $X^{\top}X$ costs $O(nd^2)$; inverting or factorising it costs $O(d^3)$; so fitting is $O(nd^2+d^3)$ and prediction is $O(d)$ per point. Memory is $O(nd)$ for the data and $O(d^2)$ for the cross-product matrix. When $d$ is in the thousands, forming $X^{\top}X$ explicitly is the bottleneck, which is one motivation for the iterative methods used in large-scale settings.</p>

<p><strong>Numerical caution.</strong> Never compute $\hat\beta$ by explicitly inverting $X^{\top}X$ in production code. Forming $X^{\top}X$ squares the condition number $\kappa$, so a design with $\kappa(X)=10^{4}$ gives $\kappa(X^{\top}X)=10^{8}$ and loses eight digits. Use <code>numpy.linalg.lstsq</code>, which uses an SVD, or a QR solve.</p>

<p><strong>Hyperparameters.</strong> Ordinary least squares has none — the fit is unique given the data. The choices that remain are structural: which features enter, whether to add polynomial or interaction terms, whether to standardise (this changes the intercept and the interpretation of coefficients, not the fitted values), and how to handle categorical features (dummy coding with one level dropped to avoid exact collinearity with the intercept).</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Closed-form solution: no tuning, no random initialisation, no convergence criteria.</li>
<li>Coefficients are directly interpretable as partial effects, with standard errors and confidence intervals attached.</li>
<li>Efficient and unbiased under the Gauss-Markov conditions; the estimator is BLUE.</li>
<li>Extremely fast for moderate $d$; a good baseline that is hard to beat when the true relationship is close to linear.</li>
<li>The whole diagnostic toolkit (residual plots, leverage, Cook's distance, variance inflation factors) is well developed.</li>
</ul>
<h3>Disadvantages</h3>
<ul>
<li>Very sensitive to outliers, because the loss grows quadratically; one bad point can swing a slope.</li>
<li>Cannot capture non-linearity or interactions unless they are added by hand.</li>
<li>Unstable when features are correlated: coefficients become large with opposite signs and their standard errors explode.</li>
<li>Breaks down when $d$ approaches or exceeds $n$; $X^{\top}X$ becomes singular.</li>
<li>Assumes a constant noise variance and independent errors, which fails for heteroscedastic and time-series data.</li>
</ul>
<p><strong>When another method is better.</strong> Use ridge or lasso (topic 4) when features are correlated or $d$ is large. Use polynomial or spline regression when residuals show curvature. Use a robust loss (Huber, quantile) when outliers are present. Use a tree ensemble when interactions are numerous and unknown. Use Poisson or log-linear models when the target is a count or strictly positive.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — fitting a simple linear regression from raw sums</p>
<p><strong>Given.</strong> Five observations: $x=(1,2,3,4,5)$ and $y=(2,4,5,4,5)$.</p>
<p><strong>Find.</strong> $\hat\beta_1$, $\hat\beta_0$, the fitted values, the residuals, SSE and $R^2$.</p>
<p><strong>Formula.</strong> $\beta_1=\dfrac{n\sum x_iy_i-\sum x_i\sum y_i}{n\sum x_i^2-(\sum x_i)^2}$, $\beta_0=\bar{y}-\beta_1\bar{x}$.</p>
<p><strong>Step 1.</strong> Sums: $\sum x_i=15$, $\sum y_i=20$, so $\bar{x}=3$, $\bar{y}=4$. Also $\sum x_i^2=1+4+9+16+25=55$ and $\sum x_iy_i=2+8+15+16+25=66$.</p>
<p><strong>Step 2.</strong> Numerator $=5(66)-15(20)=330-300=30$. Denominator $=5(55)-15^2=275-225=50$.</p>
<p><strong>Step 3.</strong> $\hat\beta_1=30/50=0.6$. Then $\hat\beta_0=4-0.6\times3=4-1.8=2.2$.</p>
<p><strong>Step 4.</strong> Fitted values $\hat{y}=2.2+0.6x$: $2.8$, $3.4$, $4.0$, $4.6$, $5.2$.</p>
<p><strong>Step 5.</strong> Residuals $e=y-\hat{y}$: $-0.8$, $+0.6$, $+1.0$, $-0.6$, $-0.2$. Their sum is $0$, as required with an intercept.</p>
<p><strong>Step 6.</strong> $\mathrm{SSE}=0.64+0.36+1.00+0.36+0.04=2.40$. $\mathrm{SST}=\sum(y_i-\bar{y})^2=(2-4)^2+(4-4)^2+(5-4)^2+(4-4)^2+(5-4)^2=4+0+1+0+1=6.00$.</p>
<p><strong>Step 7.</strong> $R^2=1-\mathrm{SSE}/\mathrm{SST}=1-2.40/6.00=1-0.40=0.60$.</p>
<p><strong>Answer.</strong> $\hat{y}=2.2+0.6x$, $\mathrm{SSE}=2.40$, $R^2=0.60$: the model explains $60\%$ of the variation in $y$.</p>
<p class="p-note"><strong>Common mistake.</strong> Using $\sum x_i^2-n\bar{x}^2$ with $n\bar{x}$ miscomputed, or dividing the numerator by $n$ twice. Check by verifying that $\sum e_i=0$ and that the line passes through $(3,4)$: $2.2+0.6\times3=4.0$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — multiple regression by solving the normal equations</p>
<p><strong>Given.</strong> Five observations with features $x_1=(1,2,3,4,5)$, $x_2=(2,1,4,3,5)$ and target $y=(3,5,9,7,11)$.</p>
<p><strong>Find.</strong> $\hat\beta=(\hat\beta_0,\hat\beta_1,\hat\beta_2)^{\top}$ by solving $X^{\top}X\hat\beta=X^{\top}y$, plus $R^2$ and the adjusted $R^2$.</p>
<p><strong>Formula.</strong> $X^{\top}X\hat\beta=X^{\top}y$; $\mathrm{adj}\,R^2=1-\dfrac{\mathrm{SSE}/(n-d-1)}{\mathrm{SST}/(n-1)}$.</p>
<p><strong>Step 1.</strong> Build the cross-products. $\sum x_1=15$, $\sum x_2=15$, $\sum x_1^2=55$, $\sum x_2^2=55$, $\sum x_1x_2=2+2+12+12+25=53$, $\sum y=35$.</p>
<p><strong>Step 2.</strong> $X^{\top}y$: $\sum y=35$; $\sum x_1y=3+10+27+28+55=123$; $\sum x_2y=6+5+36+21+55=123$. So the system is</p>
$$5\hat\beta_0+15\hat\beta_1+15\hat\beta_2=35$$
$$15\hat\beta_0+55\hat\beta_1+53\hat\beta_2=123$$
$$15\hat\beta_0+53\hat\beta_1+55\hat\beta_2=123$$
<p><strong>Step 3.</strong> Subtract the third equation from the second: $2\hat\beta_1-2\hat\beta_2=0$, so $\hat\beta_1=\hat\beta_2$. (This is not luck — the two features have identical sums of squares and the two right-hand sides are equal, so the system is symmetric in them.)</p>
<p><strong>Step 4.</strong> Put $\hat\beta_1=\hat\beta_2=b$. The first equation becomes $5\hat\beta_0+30b=35$, i.e. $\hat\beta_0=7-6b$. The second becomes $15\hat\beta_0+108b=123$.</p>
<p><strong>Step 5.</strong> Substitute: $15(7-6b)+108b=123\Rightarrow105-90b+108b=123\Rightarrow18b=18\Rightarrow b=1$. Then $\hat\beta_0=7-6=1$.</p>
<p><strong>Step 6.</strong> Fitted values $\hat{y}=1+x_1+x_2$: $4$, $4$, $8$, $8$, $11$. Residuals: $-1$, $+1$, $+1$, $-1$, $0$; sum $=0$.</p>
<p><strong>Step 7.</strong> $\mathrm{SSE}=1+1+1+1+0=4$. $\bar{y}=7$, so $\mathrm{SST}=16+4+4+0+16=40$. $R^2=1-4/40=0.90$.</p>
<p><strong>Step 8.</strong> Adjusted: $n=5$, $d=2$, so $n-d-1=2$. $\mathrm{adj}\,R^2=1-\dfrac{4/2}{40/4}=1-\dfrac{2}{10}=0.80$.</p>
<p><strong>Answer.</strong> $\hat{y}=1+x_1+x_2$, $R^2=0.90$, adjusted $R^2=0.80$. Note the sample is small ($n=5$, three parameters), so the adjustment costs a full tenth of the explanatory power — a warning that $R^2$ on tiny samples is optimistic.</p>
<p class="p-note"><strong>Common mistake.</strong> Dropping the intercept column. Without it, the first normal equation disappears and the residuals no longer sum to zero; the fitted values here would no longer match the mean of $y$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced / interview) — residual diagnostics and a test on the slope</p>
<p><strong>Given.</strong> The fit of Problem 1: $\hat{y}=2.2+0.6x$, $\mathrm{SSE}=2.40$, $S_{xx}=10$, $n=5$.</p>
<p><strong>Find.</strong> The residual standard error, the standard error of $\hat\beta_1$, the $t$ statistic, and whether the slope is significant at the $5\%$ level.</p>
<p><strong>Formula.</strong> $s=\sqrt{\mathrm{SSE}/(n-2)}$, $\mathrm{SE}(\hat\beta_1)=s/\sqrt{S_{xx}}$, $t=\hat\beta_1/\mathrm{SE}(\hat\beta_1)$ with $n-2$ degrees of freedom.</p>
<p><strong>Step 1.</strong> Degrees of freedom: $n-2=5-2=3$. $s=\sqrt{2.40/3}=\sqrt{0.80}=0.8944$ quintals — the typical size of a residual.</p>
<p><strong>Step 2.</strong> $\mathrm{SE}(\hat\beta_1)=0.8944/\sqrt{10}=0.8944/3.1623=0.2828$.</p>
<p><strong>Step 3.</strong> $t=0.6/0.2828=2.121$.</p>
<p><strong>Step 4.</strong> Compare with the two-sided $5\%$ critical value for $3$ degrees of freedom, $t_{0.975,3}=3.182$. Since $2.121<3.182$, the null hypothesis $\beta_1=0$ is not rejected.</p>
<p><strong>Step 5.</strong> Cross-check the residual properties from the normal equations: $\sum e_i=-0.8+0.6+1.0-0.6-0.2=0$ and $\sum x_ie_i=-0.8+1.2+3.0-2.4-1.0=0$. Both hold, confirming the fit is the least-squares solution rather than merely a plausible line.</p>
<p><strong>Answer.</strong> $s=0.8944$, $\mathrm{SE}(\hat\beta_1)=0.2828$, $t=2.121$, $p>0.05$: with only three degrees of freedom there is not enough evidence to declare the slope non-zero, even though $R^2=0.60$ looks respectable. This is the central lesson of small-sample regression — a high $R^2$ and a non-significant slope are perfectly compatible.</p>
<p class="p-note"><strong>Common mistake.</strong> Using $n-1$ degrees of freedom instead of $n-2$ for the simple regression, or treating $R^2=0.60$ as proof of a real relationship. $R^2$ measures fit on this sample; the $t$ test measures whether the slope could plausibly be zero.</p>
</div>

<h2>Python Implementation</h2>
<p>Least squares from scratch: build the design matrix, solve the normal equations, then compute standard errors and diagnostics. Only numpy is needed.</p>
<pre><code class="lang-python">import numpy as np

x = np.array([1., 2., 3., 4., 5.])
y = np.array([2., 4., 5., 4., 5.])

X = np.column_stack([np.ones_like(x), x])      # design matrix, intercept first
p = X.shape[1]
n = len(y)

beta, *_ = np.linalg.lstsq(X, y, rcond=None)   # SVD-based, numerically stable
yhat = X @ beta
e = y - yhat
sse = float(e @ e)
sst = float(((y - y.mean()) ** 2).sum())
sigma2 = sse / (n - p)

XtX_inv = np.linalg.inv(X.T @ X)
se = np.sqrt(np.diag(sigma2 * XtX_inv))
t_stat = beta / se

print("beta      :", np.round(beta, 4))        # [2.2 0.6]
print("residuals :", np.round(e, 4))           # [-0.8 0.6 1.0 -0.6 -0.2]
print("SSE, SST  :", round(sse, 4), round(sst, 4))
print("R2        :", round(1 - sse / sst, 4))  # 0.6
print("sigma_hat :", round(np.sqrt(sigma2), 4))
print("std errors:", np.round(se, 4))
print("t stats   :", np.round(t_stat, 4))

# residual properties implied by X^T e = 0
print("sum e     :", round(float(e.sum()), 10))
print("sum x*e   :", round(float((x * e).sum()), 10))</code></pre>
<p><code>lstsq</code> returns the least-squares solution via singular value decomposition, which is what you should use instead of <code>inv(X.T @ X)</code> whenever features might be nearly collinear — here the two give identical answers because the problem is tiny and well conditioned. <code>sigma2</code> divides by <code>n - p</code>, the residual degrees of freedom, which is what makes the standard errors unbiased. The printed values should match Problem 1 exactly: coefficients $[2.2,\,0.6]$, residuals $[-0.8,\,0.6,\,1.0,\,-0.6,\,-0.2]$, $R^2=0.6$, and both residual sums at machine zero.</p>

<p>The same fit with scikit-learn, which also exposes the diagnostics through the model object:</p>
<pre><code class="lang-python">import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score, mean_squared_error

x = np.array([1., 2., 3., 4., 5.]).reshape(-1, 1)
y = np.array([2., 4., 5., 4., 5.])

model = LinearRegression().fit(x, y)
print("slope     :", round(float(model.coef_[0]), 4))
print("intercept :", round(float(model.intercept_), 4))
yhat = model.predict(x)
print("fitted    :", np.round(yhat, 4))
print("MSE       :", round(mean_squared_error(y, yhat), 4))
print("R2        :", round(r2_score(y, yhat), 4))

# multiple regression on the Problem 2 data
X2 = np.column_stack([np.array([1., 2., 3., 4., 5.]),
                      np.array([2., 1., 4., 3., 5.])])
y2 = np.array([3., 5., 9., 7., 11.])
m2 = LinearRegression().fit(X2, y2)
print("coefs     :", np.round(m2.coef_, 4), "intercept:", round(float(m2.intercept_), 4))</code></pre>
<p><code>LinearRegression</code> adds the intercept column for you, so the input must be two-dimensional (hence <code>reshape(-1, 1)</code> for a single feature). It solves by least squares internally and stores <code>coef_</code> and <code>intercept_</code> separately rather than as one $\beta$ vector. The simple-regression output should read slope $0.6$, intercept $2.2$, MSE $0.48$ (that is $2.40/5$) and $R^2=0.6$; the multiple-regression output should read coefficients $[1.0,\,1.0]$ with intercept $1.0$, matching Problem 2.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Aspect</th><th>Linear regression (OLS)</th><th>Polynomial regression</th><th>Tree / ensemble</th></tr></thead>
<tbody>
<tr><td>Captures curvature</td><td>No, unless terms are added</td><td>Yes, up to the chosen degree</td><td>Yes, automatically</td></tr>
<tr><td>Extrapolation</td><td>Linear, often unreasonable but smooth</td><td>Wild outside the data range at high degree</td><td>Constant beyond the training range</td></tr>
<tr><td>Interpretability</td><td>Coefficients with standard errors</td><td>Weak beyond low degree</td><td>Feature importances only</td></tr>
<tr><td>Fitting cost</td><td>Closed form, $O(nd^2+d^3)$</td><td>Same, on an expanded design</td><td>Greedy, $O(nd\log n)$ per tree</td></tr>
<tr><td>Outlier sensitivity</td><td>High</td><td>High</td><td>Moderate</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<ol>
<li><em>What does the regression function $\mathbb{E}[Y\mid X=x]$ mean?</em> The population mean of $Y$ among all units with feature value $x$; it is the squared-error-optimal predictor.</li>
<li><em>State the normal equations.</em> $X^{\top}X\hat\beta=X^{\top}y$, obtained by setting $\partial\lVert y-X\beta\rVert^2/\partial\beta=0$.</li>
<li><em>Why does $\sum_i e_i=0$ hold?</em> Because the design matrix contains a column of ones, and $X^{\top}e=0$ makes the residual orthogonal to that column.</li>
<li><em>What is the difference between a residual and an error?</em> A residual is observed, $y_i-\hat{y}_i$; an error is the unobservable $\varepsilon_i=y_i-\mathbb{E}[Y\mid X=x_i]$.</li>
</ol>
<h3>Long-answer questions (with outline)</h3>
<ol>
<li><em>Derive the least-squares estimator for multiple regression and state its properties.</em> Outline: objective in matrix form; expansion; gradient; normal equations; invertibility condition; $X^{\top}e=0$ consequences; Gauss-Markov and $\mathrm{Cov}(\hat\beta)=\sigma^2(X^{\top}X)^{-1}$; geometric projection interpretation.</li>
<li><em>Discuss the assumptions of the linear regression model and how to check them.</em> Outline: the six assumptions of the table above; residual-versus-fitted plot for linearity and homoscedasticity; Q-Q plot for normality; Durbin-Watson for autocorrelation; VIF for collinearity; leverage and Cook's distance for influential points.</li>
</ol>
<h3>Derivation-based questions</h3>
<ol>
<li>Derive $\hat\beta_1=S_{xy}/S_{xx}$ and $\hat\beta_0=\bar{y}-\hat\beta_1\bar{x}$ from the two scalar normal equations, showing the substitution (worked in full above).</li>
<li>Show that the $2\times2$ determinant $n\sum x_i^2-(\sum x_i)^2$ equals $nS_{xx}$, and hence that the closed form and the deviation form of $\hat\beta_1$ agree.</li>
<li>Show that $H=X(X^{\top}X)^{-1}X^{\top}$ is symmetric and idempotent, and interpret $\hat{y}=Hy$ as a projection.</li>
</ol>
<h3>Common misconceptions</h3>
<ul>
<li>"Linear means a straight line in the features." It means linear in the parameters; $x^2$ and $\log x$ are allowed.</li>
<li>"A large coefficient means an important feature." Coefficient size depends on the feature's units; standardise before comparing.</li>
<li>"$R^2=0.9$ means the model is good." It means it fits this sample; it says nothing about bias, extrapolation or causality.</li>
<li>"Least squares requires normal errors." Normality is needed only for exact $t$ and $F$ tests; the estimator itself needs only zero-mean, homoscedastic, uncorrelated errors.</li>
<li>"Adding a feature can lower $R^2$." $R^2$ never decreases when a feature is added; adjusted $R^2$ can, and that is the point of the adjustment.</li>
</ul>
`,
  quiz: [
    {
      q: "The least-squares estimator in multiple regression is",
      options: [
        "$\\hat\\beta=(X^{\\top}X)^{-1}X^{\\top}y$",
        "$\\hat\\beta=(X^{\\top}y)^{-1}X^{\\top}X$",
        "$\\hat\\beta=X^{-1}y$",
        "$\\hat\\beta=(X^{\\top}X)X^{\\top}y$"
      ],
      answer: 0,
      explain: "Solving the normal equations $X^{\\top}X\\hat\\beta=X^{\\top}y$ by left-multiplying with the inverse of $X^{\\top}X$ gives the estimator. The second option is not dimensionally valid, $X$ is generally not square, and the fourth omits the inverse.",
      level: "basic"
    },
    {
      q: "For the data $x=(1,2,3,4,5)$, $y=(2,4,5,4,5)$, the least-squares slope and intercept are",
      options: ["$\\beta_1=0.5$, $\\beta_0=2.5$", "$\\beta_1=0.6$, $\\beta_0=2.2$", "$\\beta_1=0.6$, $\\beta_0=4.0$", "$\\beta_1=1.0$, $\\beta_0=0.0$"],
      answer: 1,
      explain: "The numerator is $5(66)-15(20)=30$ and the denominator is $5(55)-225=50$, so the slope is $0.6$; the intercept is $\\bar{y}-0.6\\bar{x}=4-1.8=2.2$. The third option confuses the intercept with $\\bar{y}$.",
      level: "basic"
    },
    {
      q: "Which property follows from $X^{\\top}e=0$?",
      options: [
        "The residuals are normally distributed",
        "The residuals are orthogonal to every column of the design matrix, so they sum to zero when an intercept is present",
        "The model has no bias",
        "The residuals have constant variance"
      ],
      answer: 1,
      explain: "Orthogonality is an algebraic consequence of the normal equations. Normality, unbiasedness and homoscedasticity are separate assumptions about the noise, not consequences of the fit.",
      level: "intermediate"
    },
    {
      q: "The Gauss-Markov theorem states that under its assumptions the OLS estimator is",
      options: [
        "the maximum likelihood estimator for any error distribution",
        "the best linear unbiased estimator",
        "consistent only when the errors are normal",
        "unbiased even when errors correlate with the features"
      ],
      answer: 1,
      explain: "BLUE: minimum variance among linear unbiased estimators. Maximum likelihood requires normality, consistency does not need normality but does need exogeneity, and correlation between errors and features breaks unbiasedness entirely.",
      level: "intermediate"
    },
    {
      q: "Adding an irrelevant feature to a linear regression will",
      options: [
        "always decrease $R^2$ and always increase adjusted $R^2$",
        "never decrease $R^2$, and typically decrease adjusted $R^2$",
        "leave both $R^2$ and adjusted $R^2$ unchanged",
        "make the normal equations singular"
      ],
      answer: 1,
      explain: "$R^2$ is non-decreasing because the larger model can always set the new coefficient to zero, and the fit is at least as good. Adjusted $R^2$ penalises the extra parameter and usually falls when the feature adds nothing.",
      level: "advanced"
    },
    {
      q: "Residuals plotted against fitted values show a clear funnel shape, widening as $\\hat{y}$ grows. This indicates",
      options: [
        "non-linearity",
        "heteroscedasticity, so the standard errors are unreliable",
        "perfect collinearity",
        "that the intercept should be removed"
      ],
      answer: 1,
      explain: "A fan or funnel means the error variance changes with the fitted level, violating homoscedasticity. The coefficient estimates stay unbiased but their standard errors, and therefore the t and F tests, are wrong. Curvature would appear as a systematic curve, not a changing spread.",
      level: "intermediate"
    },
    {
      q: "Why is it numerically preferable to solve least squares by QR or SVD rather than by inverting $X^{\\top}X$?",
      options: [
        "QR gives a different, better estimator",
        "Forming $X^{\\top}X$ squares the condition number, amplifying rounding error",
        "Inversion is impossible for $n>1000$",
        "The normal equations are only valid for simple regression"
      ],
      answer: 1,
      explain: "The condition number of $X^{\\top}X$ is the square of that of $X$, so ill-conditioning is magnified and precision is lost. QR and SVD work on $X$ directly and give the same mathematical solution with better numerical behaviour.",
      level: "advanced"
    },
    {
      q: "In $\\hat{y}=1+x_1+x_2$ fitted to five observations with $\\mathrm{SSE}=4$ and $\\mathrm{SST}=40$, the adjusted $R^2$ is",
      options: ["0.90", "0.80", "0.75", "0.60"],
      answer: 1,
      explain: "$R^2=1-4/40=0.90$. With $n=5$ and $d=2$, the residual degrees of freedom are $5-3=2$, so adjusted $R^2=1-(4/2)/(40/4)=1-2/10=0.80$.",
      level: "advanced"
    }
  ],
  formulas: [
    {
      name: "Regression function",
      tex: "f(x)=\\mathbb{E}[Y\\mid X=x]",
      vars: "Y = continuous target, X = feature vector",
      when: "The population quantity that least-squares regression estimates.",
      topic: "m2-03"
    },
    {
      name: "Sum-of-squares objective",
      tex: "S(\\beta)=\\lVert y-X\\beta\\rVert^{2}=\\sum_{i=1}^{n}\\big(y_i-x_i^{\\top}\\beta\\big)^2",
      vars: "X = n x p design matrix, y = target vector, beta = parameter vector",
      when: "The objective minimised by ordinary least squares.",
      topic: "m2-03"
    },
    {
      name: "Normal equations and OLS solution",
      tex: "X^{\\top}X\\hat\\beta=X^{\\top}y,\\qquad\\hat\\beta=(X^{\\top}X)^{-1}X^{\\top}y",
      vars: "Requires X to have full column rank so that X'X is invertible",
      when: "Any least-squares fit; solve by QR or SVD rather than explicit inversion.",
      topic: "m2-03"
    },
    {
      name: "Simple linear regression closed form",
      tex: "\\hat\\beta_1=\\frac{S_{xy}}{S_{xx}}=\\frac{\\sum_i(x_i-\\bar{x})(y_i-\\bar{y})}{\\sum_i(x_i-\\bar{x})^2},\\qquad\\hat\\beta_0=\\bar{y}-\\hat\\beta_1\\bar{x}",
      vars: "S_xy = sample covariance numerator, S_xx = sum of squared deviations of x",
      when: "One-feature regression; equivalent to the raw-sum form with n times both numerator and denominator.",
      topic: "m2-03"
    },
    {
      name: "Coefficient covariance and residual variance",
      tex: "\\mathrm{Cov}(\\hat\\beta)=\\sigma^2(X^{\\top}X)^{-1},\\qquad\\hat\\sigma^2=\\frac{\\sum_i e_i^2}{n-d-1}",
      vars: "sigma^2 = error variance, d = number of features, e_i = residuals",
      when: "Standard errors and t tests for coefficients; needs homoscedastic, uncorrelated errors.",
      topic: "m2-03"
    }
  ]
},
{
  id: "m2-04",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Types of Regression",
  subtitle: "Linear, polynomial, ridge, lasso, elastic net, logistic, Poisson and quantile regression",
  order: 4,
  summary: "Every common regression variant modifies the linear model in one of three ways: by expanding the features, by penalising the coefficients, or by changing the link between the linear score and the target.",
  tags: ["ridge", "lasso", "elastic net", "logistic regression", "polynomial", "Poisson regression"],
  viz: "regularization",
  body: String.raw`
<p class="lead">The regression family is not a list to memorise. Each member changes exactly one thing about ordinary least squares — the feature space, the penalty on the coefficients, or the mapping from the linear score to the target — and knowing which one tells you when to reach for it.</p>

<h2>Conceptual Foundation</h2>

<h3>The three axes of variation</h3>
<p>Write the general form as $\hat{y}=g^{-1}\big(\beta_0+\beta_1x_1+\dots+\beta_dx_d\big)$, where $g$ is the <em>link function</em>. Every variant below changes one of three components:</p>
<ul>
<li><strong>The feature space.</strong> Replace $x_j$ by $x_j^2$, $\log x_j$ or products $x_jx_k$. The model is still linear in $\beta$, so the same normal equations apply to an expanded design matrix. This gives polynomial and spline regression.</li>
<li><strong>The penalty.</strong> Add a term $\lambda\,\Omega(\beta)$ to the sum of squares to shrink coefficients. This gives ridge ($\Omega=\lVert\beta\rVert_2^2$), lasso ($\Omega=\lVert\beta\rVert_1$) and elastic net (a mixture).</li>
<li><strong>The link.</strong> Keep the linear score but transform it. The logit link gives logistic regression (a classifier), the log link gives Poisson regression (counts), and no link at all with a different loss gives quantile regression.</li>
</ul>

<h3>Simple and multiple linear regression</h3>
<p>The baseline: $\hat{y}=\beta_0+\sum_j\beta_jx_j$, fitted by least squares. Simple regression has one feature and can be plotted; multiple regression has several and requires the matrix formulation. Their strength is interpretability and speed; their weakness is rigidity and sensitivity to correlated features. Both are covered in detail in the previous topic and are not repeated here.</p>

<h3>Polynomial regression</h3>
<p>Polynomial regression of degree $m$ fits $\hat{y}=\beta_0+\beta_1x+\beta_2x^2+\dots+\beta_mx^m$. Mechanically it is linear regression on the expanded features $(x,x^2,\dots,x^m)$, so the normal equations, the hat matrix and the $R^2$ all apply unchanged. What changes is conditioning: the columns $x$ and $x^2$ are almost collinear for $x$ in a narrow range, so $X^{\top}X$ becomes ill-conditioned quickly and high-degree fits oscillate wildly between observations. Two standard remedies are to centre and scale $x$ before expanding, and to use an orthogonal polynomial basis (Chebyshev or Legendre) instead of raw powers. In more than one feature the number of terms explodes: degree $m$ in $d$ features has $\binom{d+m}{m}$ terms, which is $286$ for $d=10$ and $m=3$.</p>

<h3>Ridge regression ($L_2$ penalty)</h3>
<p>Ridge adds $\lambda\sum_j\beta_j^2$ to the sum of squares. The effect is <em>shrinkage</em>: coefficients are pulled towards zero, but never exactly to zero. It exists for three reasons. First, when features are correlated, OLS coefficients can be huge with opposite signs and enormous variance; ridge trades a little bias for a large reduction in variance. Second, when $d\ge n$, $X^{\top}X$ is singular and OLS has no unique solution, while ridge always has one. Third, the shrinkage is smooth and differentiable, so it has a clean closed form and a clean Bayesian reading: the ridge estimate is the posterior mode under a Gaussian prior $\beta_j\sim N(0,\tau^2)$ with $\lambda=\sigma^2/\tau^2$.</p>
<p>The price is that the model no longer selects features: every coefficient stays non-zero, so interpretation is diluted. And because the penalty treats all coefficients alike, ridge is <em>not</em> scale invariant — a feature measured in millimetres gets a coefficient a thousand times smaller than the same feature measured in metres, and is therefore penalised a thousand times less. Standardise the features before using ridge, always.</p>

<h3>Lasso regression ($L_1$ penalty)</h3>
<p>Lasso adds $\lambda\sum_j\lvert\beta_j\rvert$. The $L_1$ penalty has a corner at zero, and that corner is the whole point: the solution lands exactly on zero for coefficients that do not earn their keep, so lasso performs <em>variable selection</em> as it shrinks. A model with 500 features may end with 12 non-zero coefficients, which is often the difference between a report a domain expert can read and a black box.</p>
<p>The geometric explanation is the one to remember. The constraint form of lasso is "minimise SSE subject to $\sum\lvert\beta_j\rvert\le t$". The constraint region is a diamond (a cross-polytope) with vertices on the axes; the elliptical contours of the SSE expand until they first touch it, and the first contact is generically at a vertex, where some coordinates are exactly zero. For ridge the constraint region is a circle, which has no vertices, so contact happens at a smooth point with all coordinates non-zero.</p>
<p>Lasso has no closed-form solution in general; it is solved by coordinate descent or by LARS. It is unstable when features are strongly correlated: it tends to pick one of a correlated group arbitrarily and zero the others.</p>

<h3>Elastic net</h3>
<p>Elastic net combines the two penalties: $\lambda\big(\alpha\lVert\beta\rVert_1+\frac{1-\alpha}{2}\lVert\beta\rVert_2^2\big)$. The $L_2$ part stabilises the solution when features are correlated (the "grouping effect": correlated features enter or leave together), and the $L_1$ part keeps the selection property. It also handles the $p\gg n$ case better than lasso, which saturates at $n$ non-zero coefficients. The mixing parameter $\alpha\in[0,1]$ interpolates: $\alpha=1$ is lasso, $\alpha\to0$ is ridge.</p>

<h3>Logistic regression: a classifier with a regression name</h3>
<p>Logistic regression predicts a probability, not a quantity:</p>
$$p(x)=P(Y=1\mid X=x)=\sigma\big(w_0+w_1x_1+\dots+w_dx_d\big),\qquad \sigma(z)=\frac{1}{1+e^{-z}}$$
<p>It is called regression because it regresses the <em>log-odds</em> on the features: $\log\frac{p}{1-p}=w_0+w^{\top}x$. A coefficient $w_j$ therefore means "a one-unit increase in $x_j$ multiplies the odds of the positive class by $e^{w_j}$". The output is converted to a class label by thresholding, usually at $0.5$ but tunable to reflect asymmetric costs. This is why logistic regression belongs in a list of regression methods while being used as a classifier: the fitted object is a real-valued score, and the classification step is a separate decision.</p>

<h3>Poisson and quantile regression, briefly</h3>
<p><strong>Poisson regression</strong> handles count targets — number of insurance claims, number of defects on a panel, number of dengue cases in a ward-week. It assumes $Y\mid X\sim\mathrm{Poisson}(\mu(x))$ with $\log\mu(x)=\beta_0+\beta^{\top}x$. The log link keeps $\mu>0$ automatically and makes coefficients multiplicative: $e^{\beta_j}$ is the factor by which the expected count changes per unit of $x_j$. Its variance assumption $\mathrm{Var}(Y)=\mathbb{E}[Y]$ is often violated in practice (overdispersion), in which case a quasi-Poisson or negative binomial model is used.</p>
<p><strong>Quantile regression</strong> estimates a conditional quantile rather than the mean, by minimising the asymmetric absolute loss $\rho_\tau(u)=u(\tau-\mathbb{1}[u<0])$. At $\tau=0.5$ it is median (least-absolute-deviations) regression, which is far more robust to outliers than least squares. At $\tau=0.9$ it gives the 90th percentile of the conditional distribution, which is what you want when the question is "how much capacity do I need so that demand is met nine days in ten?" rather than "what is average demand?".</p>


<p>A side-by-side table of all eight methods — objective, closed form, sparsity, behaviour when $p>n$, and typical use — appears in the Comparison section at the end of this topic.</p>

<h2>Mathematical Foundation</h2>

<h3>Ridge regression: objective and closed form</h3>
<p>Centre $y$ and the feature columns first, so that the intercept can be handled separately and left unpenalised. The ridge objective is</p>
$$J(\beta)=\lVert y-X\beta\rVert^2+\lambda\lVert\beta\rVert_2^2=(y-X\beta)^{\top}(y-X\beta)+\lambda\beta^{\top}\beta$$
<p><strong>Step 1 — expand.</strong> $J(\beta)=y^{\top}y-2\beta^{\top}X^{\top}y+\beta^{\top}X^{\top}X\beta+\lambda\beta^{\top}\beta$.</p>
<p><strong>Step 2 — differentiate.</strong> $\dfrac{\partial J}{\partial\beta}=-2X^{\top}y+2X^{\top}X\beta+2\lambda\beta$.</p>
<p><strong>Step 3 — set to zero and factor.</strong></p>
$$-2X^{\top}y+2(X^{\top}X+\lambda I)\beta=0\;\Longrightarrow\;(X^{\top}X+\lambda I)\hat\beta=X^{\top}y$$
<p><strong>Step 4 — solve.</strong> For $\lambda>0$, $X^{\top}X+\lambda I$ is positive definite even when $X^{\top}X$ is singular, because for any $v\neq0$, $v^{\top}(X^{\top}X+\lambda I)v=\lVert Xv\rVert^2+\lambda\lVert v\rVert^2>0$. Hence it is invertible and</p>
$$\hat\beta_{\text{ridge}}=(X^{\top}X+\lambda I)^{-1}X^{\top}y$$
<p>As $\lambda\to0$ this tends to OLS; as $\lambda\to\infty$ it tends to the zero vector. For one predictor with centred data, $X^{\top}X=S_{xx}$ is a scalar, so $\hat\beta_1=S_{xy}/(S_{xx}+\lambda)$ — shrinkage is a division of the OLS estimate by $(1+\lambda/S_{xx})$, stronger when the feature has little variation.</p>
<p>Two consequences worth remembering. The estimator is biased: $\mathbb{E}[\hat\beta_{\text{ridge}}]=(X^{\top}X+\lambda I)^{-1}X^{\top}X\beta\neq\beta$. And the total variance falls, since $\mathrm{Cov}(\hat\beta_{\text{ridge}})=\sigma^2(X^{\top}X+\lambda I)^{-1}X^{\top}X(X^{\top}X+\lambda I)^{-1}$. The <em>effective degrees of freedom</em> $\mathrm{tr}\big(X(X^{\top}X+\lambda I)^{-1}X^{\top}\big)$ fall from $d$ at $\lambda=0$ towards $0$, which is why ridge is described as a smoother rather than a selector.</p>

<h3>Lasso: subgradient, KKT conditions and soft-thresholding</h3>
<p>The lasso objective is $J(\beta)=\lVert y-X\beta\rVert^2+\lambda\lVert\beta\rVert_1$. Because $\lvert\beta_j\rvert$ is not differentiable at zero, the optimality condition is written with subgradients: $0\in-2X^{\top}(y-X\beta)+\lambda\,\partial\lVert\beta\rVert_1$, where the $j$-th component of $\partial\lVert\beta\rVert_1$ is $\operatorname{sign}(\beta_j)$ if $\beta_j\neq0$ and any value in $[-1,1]$ if $\beta_j=0$.</p>
<p>The cleanest derivation is for an <strong>orthonormal design</strong>, where $X^{\top}X=I$ (features standardised and mutually uncorrelated). Then the problem separates into one scalar problem per coefficient, because</p>
$$J(\beta)=\text{const}+\sum_{j=1}^{d}\Big[\big(\beta_j-z_j\big)^2+\lambda\lvert\beta_j\rvert\Big]$$
<p>with $z=X^{\top}y$ the OLS solution. Minimise each term separately. For $\beta_j>0$ the derivative is $2(\beta_j-z_j)+\lambda=0$, giving $\beta_j=z_j-\lambda/2$, which is only consistent with $\beta_j>0$ when $z_j>\lambda/2$. For $\beta_j<0$ the derivative is $2(\beta_j-z_j)-\lambda=0$, giving $\beta_j=z_j+\lambda/2$, valid when $z_j<-\lambda/2$. For $\beta_j=0$ the subgradient condition is $\lvert 2(0-z_j)\rvert\le\lambda$, i.e. $\lvert z_j\rvert\le\lambda/2$. Combining the three cases gives the <strong>soft-thresholding</strong> operator</p>
$$\hat\beta_j=S\big(z_j,\lambda/2\big),\qquad S(z,t)=\operatorname{sign}(z)\,\max\big(\lvert z\rvert-t,\,0\big)$$
<p>So each OLS coefficient is shifted towards zero by a fixed amount and set exactly to zero if it does not survive the shift. This is the arithmetic behind the diamond picture: lasso deletes, ridge only shrinks.</p>

<h3>Elastic net on the same design</h3>
<p>With the combined penalty, the scalar problem becomes $\min_\beta(\beta-z)^2+\lambda\alpha\lvert\beta\rvert+\frac{\lambda(1-\alpha)}{2}\beta^2$. Setting the derivative to zero for $\beta>0$ gives $2(\beta-z)+\lambda\alpha+\lambda(1-\alpha)\beta=0$, hence</p>
$$\hat\beta=\frac{S\big(z,\lambda\alpha/2\big)}{1+\lambda(1-\alpha)/2}$$
<p>a soft-threshold followed by a multiplicative shrinkage — the two penalties acting in sequence.</p>

<h3>Logistic regression: likelihood, log loss and gradient</h3>
<p>Model $P(Y=1\mid x)=p(x)=\sigma(w^{\top}x)$ with $x$ including a constant. For $n$ independent observations the likelihood is</p>
$$L(w)=\prod_{i=1}^{n}p(x_i)^{y_i}\big(1-p(x_i)\big)^{1-y_i}$$
<p>Taking logs and negating gives the <strong>log loss</strong> (binary cross-entropy), which is the empirical risk:</p>
$$J(w)=-\sum_{i=1}^{n}\Big[y_i\log p(x_i)+(1-y_i)\log\big(1-p(x_i)\big)\Big]$$
<p>To differentiate, use the two facts $\sigma'(z)=\sigma(z)(1-\sigma(z))$ and $1-\sigma(z)=\sigma(-z)$, so that $\log p=y$ term differentiates to $x$ and the other to $-x$:</p>
$$\frac{\partial J}{\partial w_j}=\sum_{i=1}^{n}\big(p(x_i)-y_i\big)x_{ij}$$
<p>a remarkably clean result: the gradient is the feature vector weighted by the prediction error. Setting it to zero gives $d+1$ non-linear equations in $w$ with no closed-form solution, so logistic regression is fitted by Newton-Raphson (which for this problem is called iteratively reweighted least squares, IRLS) or by gradient descent. The Hessian is $X^{\top}WX$ with $W=\operatorname{diag}\big(p_i(1-p_i)\big)$, which is positive definite, so the log loss is convex and any local minimum is global.</p>

<h3>Poisson and quantile objectives</h3>
<p>For Poisson regression with $\mu_i=\exp(\beta^{\top}x_i)$, the negative log-likelihood is</p>
$$J(\beta)=\sum_{i=1}^{n}\big[\mu_i-y_i\beta^{\top}x_i\big]=\sum_{i=1}^{n}\big[\exp(\beta^{\top}x_i)-y_i\beta^{\top}x_i\big]$$
<p>ignoring terms that do not involve $\beta$, and its gradient is $\sum_i(\mu_i-y_i)x_i$ — again the error weighted by the features.</p>
<p>For quantile regression at level $\tau\in(0,1)$ the loss is the pinball function</p>
$$\rho_\tau(u)=u\big(\tau-\mathbb{1}[u<0]\big)=\begin{cases}\tau u & u\ge0\\ (\tau-1)u & u<0\end{cases}$$
<p>Its derivative with respect to the prediction is $-\tau$ for under-prediction and $1-\tau$ for over-prediction, so the optimum is the point where a fraction $\tau$ of the residuals lie below zero — the definition of the $\tau$-quantile. Because $\rho_\tau$ is piecewise linear, the problem is a linear program, and because it grows linearly rather than quadratically, outliers have bounded influence.</p>

<h3>Assumptions and limitations</h3>
<ul>
<li><strong>Ridge:</strong> assumes the true coefficients are small and roughly exchangeable; does not select; requires standardised features; biased, so no valid $t$ tests without correction.</li>
<li><strong>Lasso:</strong> assumes sparsity; unstable with correlated features; selects at most $n$ features when $p>n$; biased even for large true coefficients.</li>
<li><strong>Elastic net:</strong> two hyperparameters instead of one, so tuning costs more; still biased.</li>
<li><strong>Logistic:</strong> assumes the log-odds are linear in the features; needs independent observations; separates completely when a feature perfectly predicts the label, sending coefficients to infinity unless penalised.</li>
<li><strong>Poisson:</strong> assumes mean equals variance; overdispersion inflates standard errors.</li>
<li><strong>Quantile:</strong> no closed form, and crossing quantiles can occur at different $\tau$ unless constrained.</li>
</ul>

<h2>Algorithm and Working</h2>
<p>Fitting any penalised linear model follows the same loop, with the penalty-specific solver in the middle.</p>
<div class="steps"><ol>
<li>Standardise the features to zero mean and unit variance; keep the scaler so predictions can be mapped back.</li>
<li>Centre the target so the intercept need not be penalised, or leave the intercept out of the penalty explicitly.</li>
<li>Choose $\lambda$ (and $\alpha$ for elastic net) by $k$-fold cross-validation over a logarithmic grid.</li>
<li>Solve for $\hat\beta$: closed form for ridge; coordinate descent for lasso and elastic net; IRLS or L-BFGS for logistic and Poisson.</li>
<li>Refit on all data at the chosen $\lambda$, or use the one-standard-error rule for a sparser model.</li>
<li>Report coefficients on the original scale by dividing by the feature standard deviations.</li>
</ol></div>

<pre><code class="lang-text">INPUT : X (n x d), y (n), penalty type, lambda, alpha
OUTPUT: beta_hat

1. standardise columns of X; centre y
2. if penalty is L2:
3.     beta <- solve(X^T X + lambda * I, X^T y)      # closed form
4. else:                                             # L1 or elastic net
5.     beta <- 0
6.     repeat until convergence:
7.         for j in 1..d:
8.             r <- y - X beta + X[:,j] * beta[j]    # partial residual
9.             z <- (X[:,j]^T r) / (X[:,j]^T X[:,j])
10.            beta[j] <- soft_threshold(z, lambda*alpha/2) / (1 + lambda*(1-alpha)/2)
11. return beta</code></pre>

<p><strong>Complexity.</strong> Ridge: $O(nd^2+d^3)$ once, the same as OLS. Lasso by coordinate descent: $O(nd)$ per full sweep, typically tens of sweeps, so $O(knd)$ overall — much cheaper than $d^3$ when $d$ is large. Logistic by IRLS: each iteration costs $O(nd^2)$ and a handful of iterations are usual. Prediction is $O(d)$ for all of them.</p>

<p><strong>Choosing $\lambda$.</strong> Cross-validate over a grid from $\lambda_{\max}$ (the smallest value that zeroes every coefficient, computable in closed form as $\max_j\lvert x_j^{\top}y\rvert$ for standardised features) down to about $\lambda_{\max}\times10^{-4}$ on a log scale. Plot the cross-validated error with error bars; choose the minimum, or the largest $\lambda$ within one standard error of the minimum if a sparser model is preferred.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>All of these models are convex, so the fitted solution is the global optimum and results are reproducible.</li>
<li>Fast: closed forms for ridge, coordinate descent for lasso, and prediction in $O(d)$.</li>
<li>Coefficients remain interpretable, unlike in tree ensembles or neural networks.</li>
<li>Regularised variants handle correlated features ($p$ near $n$) and wide data ($p>n$).</li>
<li>Logistic and Poisson extend the same machinery to probabilities and counts with the same interpretation discipline.</li>
</ul>
<h3>Disadvantages</h3>
<ul>
<li>All assume the linear score is adequate; they cannot represent interactions or thresholds unless these are engineered.</li>
<li>Ridge never simplifies the model; lasso is unstable under collinearity; elastic net needs two hyperparameters.</li>
<li>Shrinkage introduces bias, so naive confidence intervals are wrong.</li>
<li>Logistic regression is sensitive to complete separation and to class imbalance, and it can only produce linear decision boundaries (in the original feature space).</li>
<li>Poisson regression fails under overdispersion; quantile regression can produce crossing quantiles.</li>
</ul>
<p><strong>When another method is better.</strong> Use a gradient-boosted tree ensemble when interactions dominate and $n$ is large. Use a neural network when the input is unstructured (images, text, audio). Use a generalised additive model when you want smooth non-linearity with interpretability. Use ordinary least squares when $n\gg d$, features are uncorrelated and interpretable unbiased coefficients matter.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — the ridge shrinkage path for one predictor</p>
<p><strong>Given.</strong> The five observations $x=(1,2,3,4,5)$, $y=(2,4,5,4,5)$, so that $S_{xx}=10$, $S_{xy}=6$, $\bar{x}=3$, $\bar{y}=4$. Ridge with the intercept unpenalised, for $\lambda\in\{0,2,10,20\}$.</p>
<p><strong>Find.</strong> $\hat\beta_1$, $\hat\beta_0$ and the training SSE at each $\lambda$.</p>
<p><strong>Formula.</strong> $\hat\beta_1=\dfrac{S_{xy}}{S_{xx}+\lambda}$, $\hat\beta_0=\bar{y}-\hat\beta_1\bar{x}$.</p>
<p><strong>Step 1.</strong> $\lambda=0$ (OLS): $\hat\beta_1=6/10=0.6$, $\hat\beta_0=4-1.8=2.2$, SSE $=2.40$ (from the previous topic).</p>
<p><strong>Step 2.</strong> $\lambda=2$: $\hat\beta_1=6/(10+2)=6/12=0.5$, $\hat\beta_0=4-1.5=2.5$. Fitted values $3.0,3.5,4.0,4.5,5.0$; residuals $-1.0,0.5,1.0,-0.5,0$; SSE $=1.00+0.25+1.00+0.25+0=2.50$.</p>
<p><strong>Step 3.</strong> $\lambda=10$: $\hat\beta_1=6/20=0.3$, $\hat\beta_0=4-0.9=3.1$. Fitted $3.4,3.7,4.0,4.3,4.6$; residuals $-1.4,0.3,1.0,-0.3,0.4$; SSE $=1.96+0.09+1.00+0.09+0.16=3.30$.</p>
<p><strong>Step 4.</strong> $\lambda=20$: $\hat\beta_1=6/30=0.2$, $\hat\beta_0=4-0.6=3.4$. Fitted $3.6,3.8,4.0,4.2,4.4$; residuals $-1.6,0.2,1.0,-0.2,0.6$; SSE $=2.56+0.04+1.00+0.04+0.36=4.00$.</p>
<p><strong>Answer.</strong> The slope path is $0.6\to0.5\to0.3\to0.2$ while the SSE rises $2.40\to2.50\to3.30\to4.00$. Shrinkage always costs training fit; it is worth taking only if held-out error falls, which is what cross-validation decides.</p>
<p class="p-note"><strong>Common mistake.</strong> Penalising the intercept as well. Doing so here would bias the whole line towards zero and destroy the interpretation of $\beta_0$ as the mean of $y$ at $x=0$. Centre $y$ and the features, and leave the intercept alone.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — soft-thresholding for lasso, then elastic net</p>
<p><strong>Given.</strong> A standardised, orthogonal design in which the OLS solution is $\hat\beta^{\text{OLS}}=(1.8,\,-0.6,\,0.35,\,0.05)$. Penalty strength $\lambda=0.4$; for elastic net, $\alpha=0.5$.</p>
<p><strong>Find.</strong> The lasso and elastic-net coefficient vectors.</p>
<p><strong>Formula.</strong> Lasso: $\hat\beta_j=\operatorname{sign}(z_j)\max(\lvert z_j\rvert-\lambda/2,\,0)$. Elastic net: $\hat\beta_j=\dfrac{\operatorname{sign}(z_j)\max(\lvert z_j\rvert-\lambda\alpha/2,\,0)}{1+\lambda(1-\alpha)/2}$.</p>
<p><strong>Step 1.</strong> Lasso threshold $=\lambda/2=0.2$. Apply to each coefficient:</p>
<p>$\beta_1$: $\lvert1.8\rvert-0.2=1.6>0$, so $\hat\beta_1=+1.6$.<br/>
$\beta_2$: $\lvert-0.6\rvert-0.2=0.4>0$, sign negative, so $\hat\beta_2=-0.4$.<br/>
$\beta_3$: $\lvert0.35\rvert-0.2=0.15>0$, so $\hat\beta_3=+0.15$.<br/>
$\beta_4$: $\lvert0.05\rvert-0.2=-0.15<0$, so $\hat\beta_4=0$ exactly.</p>
<p><strong>Step 2.</strong> Lasso answer: $(1.6,\,-0.4,\,0.15,\,0)$ — one coefficient eliminated, three shrunk by the same absolute amount $0.2$.</p>
<p><strong>Step 3.</strong> Elastic net numerator threshold $=\lambda\alpha/2=0.4\times0.5/2=0.1$. Denominator $=1+\lambda(1-\alpha)/2=1+0.4\times0.5/2=1+0.1=1.1$.</p>
<p><strong>Step 4.</strong> Numerators: $1.8-0.1=1.7$; $-(0.6-0.1)=-0.5$; $0.35-0.1=0.25$; $0.05-0.1<0\Rightarrow0$.</p>
<p><strong>Step 5.</strong> Divide by $1.1$: $\hat\beta=(1.7/1.1,\,-0.5/1.1,\,0.25/1.1,\,0)=(1.5455,\,-0.4545,\,0.2273,\,0)$.</p>
<p><strong>Answer.</strong> Lasso $(1.6,\,-0.4,\,0.15,\,0)$; elastic net $(1.5455,\,-0.4545,\,0.2273,\,0)$. Both eliminate the fourth feature, but the elastic net shrinks less aggressively in absolute terms (threshold $0.1$ instead of $0.2$) while applying a further multiplicative squeeze of $1/1.1$.</p>
<p class="p-note"><strong>Common mistake.</strong> Using $\lambda$ rather than $\lambda/2$ as the threshold. The factor of two comes from differentiating the squared term, which produces a $2$: minimising $(\beta-z)^2+\lambda\lvert\beta\rvert$ gives $\beta=z-\lambda/2$. Library conventions differ on whether the penalty is written as $\lambda$ or $\lambda/2$, so always check the documentation of the specific implementation.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced / interview) — one logistic regression gradient step</p>
<p><strong>Given.</strong> A binary logistic model with bias $w_0=-1$, weights $w=(1.5,\,-0.5)$, one training example $x=(1,2)$ with label $y=1$, learning rate $\eta=0.5$, loss $J=-\log p$ for this example.</p>
<p><strong>Find.</strong> The probability, the log loss, the gradient, and the parameters after one step.</p>
<p><strong>Formula.</strong> $z=w_0+w^{\top}x$, $p=\sigma(z)=1/(1+e^{-z})$, $\partial J/\partial w_j=(p-y)x_j$, $\partial J/\partial w_0=p-y$.</p>
<p><strong>Step 1.</strong> Linear score: $z=-1+(1.5)(1)+(-0.5)(2)=-1+1.5-1.0=-0.5$.</p>
<p><strong>Step 2.</strong> Probability: $p=1/(1+e^{0.5})=1/(1+1.6487)=1/2.6487=0.3775$.</p>
<p><strong>Step 3.</strong> Log loss: $-\log(0.3775)=0.9741$. (A coin-flip guess would cost $0.6931$, so the model is currently worse than guessing.)</p>
<p><strong>Step 4.</strong> Error term: $p-y=0.3775-1=-0.6225$. Gradient: $\partial J/\partial w_1=-0.6225\times1=-0.6225$; $\partial J/\partial w_2=-0.6225\times2=-1.2450$; $\partial J/\partial w_0=-0.6225$.</p>
<p><strong>Step 5.</strong> Update with $\eta=0.5$: $w_1=1.5-0.5(-0.6225)=1.8113$; $w_2=-0.5-0.5(-1.2450)=0.1225$; $w_0=-1-0.5(-0.6225)=-0.6888$.</p>
<p><strong>Step 6.</strong> Re-evaluate: $z=-0.6888+1.8113+2(0.1225)=-0.6888+1.8113+0.2450=1.3675$. Then $p=1/(1+e^{-1.3675})=0.7969$ and $J=-\log(0.7969)=0.2270$.</p>
<p><strong>Answer.</strong> $p$ rises from $0.3775$ to $0.7969$ and the log loss falls from $0.9741$ to $0.2270$ in a single step. Note that the gradient is exactly zero when $p=y$: a correctly classified point with confident probability contributes nothing further.</p>
<p class="p-note"><strong>Common mistake.</strong> Applying the sigmoid twice, or updating with $+0.5\times$ the gradient instead of $-0.5\times$. The error term $(p-y)$ is negative when the prediction is too small, so subtracting the gradient increases the weights — the correct direction.</p>
</div>

<h2>Python Implementation</h2>
<p>Ridge in closed form, lasso by coordinate descent with soft-thresholding, and logistic regression by gradient descent — all from scratch with numpy.</p>
<pre><code class="lang-python">import numpy as np

rng = np.random.default_rng(0)
n, d = 200, 5
X = rng.normal(size=(n, d))
X[:, 1] = X[:, 0] * 0.95 + rng.normal(scale=0.1, size=n)   # correlated pair
beta_true = np.array([2.0, 0.0, -1.5, 0.0, 0.8])
y = X @ beta_true + rng.normal(scale=0.3, size=n)

def standardise(X):
    mu, sd = X.mean(0), X.std(0)
    return (X - mu) / sd, mu, sd

def soft(z, t):
    return np.sign(z) * np.maximum(np.abs(z) - t, 0.0)

def ridge(X, y, lam):
    Xs, mu, sd = standardise(X)
    yc = y - y.mean()
    A = Xs.T @ Xs + lam * np.eye(X.shape[1])
    b = np.linalg.solve(A, Xs.T @ yc)
    return b / sd, y.mean()          # back to the original scale

def lasso_cd(X, y, lam, alpha=1.0, iters=500):
    Xs, mu, sd = standardise(X)
    yc = y - y.mean()
    b = np.zeros(X.shape[1])
    col_sq = (Xs ** 2).sum(0)
    for _ in range(iters):
        for j in range(X.shape[1]):
            r = yc - Xs @ b + Xs[:, j] * b[j]        # partial residual
            z = (Xs[:, j] @ r) / col_sq[j]
            b[j] = soft(z, lam * alpha / 2) / (1 + lam * (1 - alpha) / 2)
    return b / sd, y.mean()

print("ridge  :", np.round(ridge(X, y, 1.0)[0], 3))
print("lasso  :", np.round(lasso_cd(X, y, 1.0, alpha=1.0)[0], 3))
print("enet   :", np.round(lasso_cd(X, y, 1.0, alpha=0.5)[0], 3))</code></pre>
<p>The <code>standardise</code> step is not optional: without it the penalty would be applied on the raw scale and the coefficients would not be comparable. In <code>lasso_cd</code>, the expression <code>yc - Xs @ b + Xs[:, j] * b[j]</code> is the partial residual — the target with every contribution except feature <code>j</code> removed — which is what makes coordinate descent converge in a few dozen sweeps. The printout is instructive. Ridge keeps all five coefficients non-zero. Lasso sets the fourth coefficient to exactly zero, but it cannot decide which member of the correlated pair carries the true weight of $2.0$: it splits that weight, giving roughly $0.45$ to the first feature and $0.95$ to the second instead of $2.0$ and $0$. Elastic net, with its $L_2$ component, spreads the group more evenly (about $0.73$ and $0.76$) — the grouping effect in action. So on this data lasso is the most interpretable in the sense of having fewest non-zeros, while ridge is the most accurate in prediction; elastic net is the compromise. Raise <code>lam</code> and watch the non-zeros disappear one at a time: that sequence is the shrinkage path.</p>

<p>The same models through scikit-learn, including the count and quantile variants:</p>
<pre><code class="lang-python">import numpy as np
from sklearn.linear_model import (RidgeCV, LassoCV, ElasticNetCV,
                                 LogisticRegression, PoissonRegressor,
                                 QuantileRegressor)
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(0)
n, d = 200, 5
X = rng.normal(size=(n, d))
y = X @ np.array([2.0, 0.0, -1.5, 0.0, 0.8]) + rng.normal(scale=0.3, size=n)
lams = np.logspace(-3, 2, 40)

for name, mdl in [("ridge", RidgeCV(alphas=lams)),
                  ("lasso", LassoCV(alphas=lams, max_iter=5000)),
                  ("enet ", ElasticNetCV(alphas=lams, l1_ratio=0.5))]:
    pipe = make_pipeline(StandardScaler(), mdl).fit(X, y)
    print(name, "alpha:", round(float(mdl.alpha_), 4),
          "coefs:", np.round(mdl.coef_, 3))

# logistic regression on a separable-ish binary target
yb = (X @ np.array([1.0, -2.0, 0.0, 0.5, 0.0]) + rng.normal(0, 0.5, n) > 0).astype(int)
Xtr, Xte, ytr, yte = train_test_split(X, yb, test_size=0.3, random_state=1)
clf = make_pipeline(StandardScaler(), LogisticRegression()).fit(Xtr, ytr)
print("logistic accuracy:", round(clf.score(Xte, yte), 3))

# Poisson regression on a count target, quantile regression at tau = 0.9
ycnt = rng.poisson(np.exp(0.5 + X[:, 0] * 0.3)).astype(float)
pois = make_pipeline(StandardScaler(with_mean=False),
                     PoissonRegressor(alpha=0.0, max_iter=500)).fit(X, ycnt)
print("poisson coefs:", np.round(pois[-1].coef_, 3))
q90 = make_pipeline(StandardScaler(),
                    QuantileRegressor(quantile=0.9, alpha=0.0,
                                      solver="highs")).fit(X, y)
print("quantile 0.9 coefs:", np.round(q90[-1].coef_, 3))</code></pre>
<p><code>RidgeCV</code>, <code>LassoCV</code> and <code>ElasticNetCV</code> tune the penalty by internal cross-validation, so <code>alpha_</code> after fitting is the chosen strength — this is the step that replaces hand-picking $\lambda$. Note that scikit-learn's <code>alpha</code> corresponds to $\lambda$ in this page's notation, and its lasso objective is $\frac{1}{2n}\lVert y-X\beta\rVert^2+\alpha\lVert\beta\rVert_1$, so the effective threshold is scaled by $n$; this is exactly the convention trap flagged in Problem 2. <code>PoissonRegressor</code> needs <code>with_mean=False</code> in the scaler because centring would produce negative features, which is harmless mathematically but inconsistent with the log link's domain. <code>QuantileRegressor</code> with <code>solver="highs"</code> solves the linear program; its coefficients estimate the 90th conditional percentile, so they are typically larger in magnitude than the least-squares fit on the same data.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Method</th><th>Objective</th><th>Closed form?</th><th>Selects features?</th><th>Handles $p>n$?</th><th>Typical use</th></tr></thead>
<tbody>
<tr><td>Simple / multiple linear</td><td>$\lVert y-X\beta\rVert^2$</td><td>Yes, normal equations</td><td>No</td><td>No</td><td>Baseline, interpretable effects</td></tr>
<tr><td>Polynomial</td><td>$\lVert y-\Phi\beta\rVert^2$ with $\Phi$ expanded</td><td>Yes</td><td>No</td><td>No</td><td>Smooth non-linear trends in low $d$</td></tr>
<tr><td>Ridge ($L_2$)</td><td>$\lVert y-X\beta\rVert^2+\lambda\lVert\beta\rVert_2^2$</td><td>Yes</td><td>No</td><td>Yes</td><td>Correlated features, $p$ close to $n$</td></tr>
<tr><td>Lasso ($L_1$)</td><td>$\lVert y-X\beta\rVert^2+\lambda\lVert\beta\rVert_1$</td><td>No (coordinate descent)</td><td>Yes</td><td>Partially (max $n$ non-zero)</td><td>Sparse models, high-dimensional screening</td></tr>
<tr><td>Elastic net</td><td>$\lVert y-X\beta\rVert^2+\lambda\big(\alpha\lVert\beta\rVert_1+\frac{1-\alpha}{2}\lVert\beta\rVert_2^2\big)$</td><td>No</td><td>Yes</td><td>Yes</td><td>Correlated groups, $p\gg n$</td></tr>
<tr><td>Logistic</td><td>$-\sum\big[y\log p+(1-y)\log(1-p)\big]$</td><td>No (IRLS / gradient)</td><td>No</td><td>No</td><td>Binary classification, calibrated probabilities</td></tr>
<tr><td>Poisson</td><td>Negative Poisson log-likelihood</td><td>No (IRLS)</td><td>No</td><td>No</td><td>Count targets, rates per exposure</td></tr>
<tr><td>Quantile</td><td>$\sum\rho_\tau\big(y_i-\hat{y}_i\big)$</td><td>No (linear programming)</td><td>No</td><td>No</td><td>Robust fits, prediction intervals, tails</td></tr>
</tbody>
</table>

<h3>Reading the table</h3>
<p>Three columns carry most of the decision. <em>Closed form</em> tells you whether the fit is a single matrix solve (ridge) or an iterative procedure whose convergence you must check (lasso, logistic, Poisson, quantile). <em>Selects features</em> tells you whether you will get a sparse model you can explain feature by feature, which is the only reason to prefer lasso over ridge when accuracy is equal. <em>Handles $p>n$</em> tells you whether the method survives the wide-data case at all: OLS does not, lasso only partially because it saturates at $n$ non-zeros, and ridge and elastic net do.</p>
<p>The two rows that are easy to misplace are the last two. Logistic regression is a classifier by output but a regression by construction — it regresses log-odds on the features and differs from linear regression only in the link and the loss. Quantile regression is a regression by output but not by loss — it estimates a conditional quantile rather than a conditional mean, which is why it is the only entry whose coefficients change when you change the target percentile.</p>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<ol>
<li><em>Why is ridge regression always solvable while OLS may not be?</em> $X^{\top}X+\lambda I$ is positive definite for $\lambda>0$ because $v^{\top}(X^{\top}X+\lambda I)v=\lVert Xv\rVert^2+\lambda\lVert v\rVert^2>0$ for $v\neq0$, even when $X^{\top}X$ is singular.</li>
<li><em>Why does lasso produce exact zeros but ridge does not?</em> The $L_1$ ball has vertices on the axes, so the SSE contours first touch the constraint region at a corner where some coefficients are zero; the $L_2$ ball is smooth and contact occurs at a generic point.</li>
<li><em>Why is logistic regression called regression?</em> It regresses the log-odds, a continuous quantity, on the features; the classification is a separate thresholding step.</li>
<li><em>When would you prefer Poisson to linear regression?</em> When the target is a count, its variance grows with its mean, and predictions must stay non-negative.</li>
</ol>
<h3>Long-answer questions (with outline)</h3>
<ol>
<li><em>Derive the ridge estimator and discuss its bias-variance behaviour.</em> Outline: objective; gradient; normal equations with $\lambda I$; positive-definiteness argument; bias expression; variance expression; effective degrees of freedom; limiting cases $\lambda\to0$ and $\lambda\to\infty$; need for standardisation.</li>
<li><em>Compare ridge, lasso and elastic net.</em> Outline: penalties; geometry; sparsity; behaviour under collinearity; the $p>n$ case and lasso's $n$-feature limit; the grouping effect; hyperparameter count; guidance on choosing.</li>
</ol>
<h3>Derivation-based questions</h3>
<ol>
<li>Derive $\hat\beta_{\text{ridge}}=(X^{\top}X+\lambda I)^{-1}X^{\top}y$ from the penalised objective, showing the expansion and the gradient.</li>
<li>Derive the soft-thresholding operator for the orthonormal lasso design by considering the three cases $\beta_j>0$, $\beta_j<0$ and $\beta_j=0$.</li>
<li>Show that the logistic log-likelihood differentiates to $\sum_i(p_i-y_i)x_i$, using $\sigma'(z)=\sigma(z)(1-\sigma(z))$.</li>
</ol>
<h3>Common misconceptions</h3>
<ul>
<li>"Ridge performs feature selection." It shrinks; only the $L_1$ penalty sets coefficients exactly to zero.</li>
<li>"A larger penalty always gives a better generalising model." Too large a $\lambda$ underfits; the right value comes from cross-validation.</li>
<li>"Regularisation is only for high-dimensional data." It helps whenever features are correlated or $n$ is small relative to $d$.</li>
<li>"Logistic regression is a classifier, so it is unrelated to linear regression." It shares the linear score and differs only in the link and the loss.</li>
<li>"Polynomial regression is a non-linear model." It is linear in the parameters; only the feature space is non-linear.</li>
</ul>
`,
  quiz: [
    {
      q: "The ridge estimator is",
      options: [
        "$(X^{\\top}X+\\lambda I)^{-1}X^{\\top}y$",
        "$(X^{\\top}X-\\lambda I)^{-1}X^{\\top}y$",
        "$(X^{\\top}X)^{-1}(X^{\\top}y+\\lambda I)$",
        "$(X^{\\top}X+\\lambda X^{\\top}X)^{-1}X^{\\top}y$"
      ],
      answer: 0,
      explain: "Adding $\\lambda I$ to the cross-product matrix comes from differentiating $\\lambda\\beta^{\\top}\\beta$. The minus sign would make the matrix indefinite, and the other two options do not follow from the objective.",
      level: "basic"
    },
    {
      q: "Lasso differs from ridge mainly because the $L_1$ penalty",
      options: [
        "always produces larger coefficients",
        "can set coefficients exactly to zero, performing feature selection",
        "cannot be used when $p>n$",
        "is differentiable everywhere"
      ],
      answer: 1,
      explain: "The corner of the $L_1$ ball at the origin produces exact zeros. Ridge only shrinks, $L_1$ is not differentiable at zero, and lasso can be used for $p>n$ although it then selects at most $n$ features.",
      level: "basic"
    },
    {
      q: "For an orthonormal design with OLS coefficient $z_j=0.35$ and penalty $\\lambda=0.4$, the lasso coefficient is",
      options: ["0.35", "0.15", "0.075", "0"],
      answer: 1,
      explain: "Soft-thresholding gives $0.35-\\lambda/2=0.35-0.2=0.15$. Using $\\lambda$ instead of $\\lambda/2$ gives the third option, which is the classic factor-of-two error.",
      level: "intermediate"
    },
    {
      q: "Logistic regression models",
      options: [
        "the conditional mean of $y$ directly as a linear function of $x$",
        "the log-odds of the positive class as a linear function of $x$",
        "the variance of $y$ as a linear function of $x$",
        "the count of events as a linear function of $x$"
      ],
      answer: 1,
      explain: "$\\log\\frac{p}{1-p}=w_0+w^{\\top}x$, so a unit increase in $x_j$ multiplies the odds by $e^{w_j}$. Modelling the mean linearly is ordinary linear regression, and modelling counts is Poisson regression.",
      level: "intermediate"
    },
    {
      q: "Why must features be standardised before applying ridge or lasso?",
      options: [
        "Otherwise the model cannot be fitted at all",
        "Because the penalty is applied to coefficients whose size depends on feature units",
        "Because standardisation removes outliers",
        "Because the intercept would be penalised"
      ],
      answer: 1,
      explain: "A feature in small units gets a small coefficient and is penalised less, which makes the penalty arbitrary. Standardising puts every coefficient on the same footing. The fit is still possible without scaling, and scaling does nothing about outliers.",
      level: "intermediate"
    },
    {
      q: "In a lasso problem with $p=500$ features and $n=80$ observations, at most how many features can have non-zero coefficients?",
      options: ["500", "80", "79", "Unlimited"],
      answer: 1,
      explain: "The lasso solution path has at most $n$ non-zero coefficients, so with $n=80$ at most 80 of the 500 features can be selected. This limitation is one reason elastic net is preferred for very wide data.",
      level: "advanced"
    },
    {
      q: "Poisson regression uses the log link mainly because",
      options: [
        "it makes the model linear in the parameters",
        "it guarantees a positive predicted mean and makes coefficients multiplicative",
        "it removes the need for maximum likelihood",
        "it assumes the variance is constant"
      ],
      answer: 1,
      explain: "$\\mu=\\exp(\\beta^{\\top}x)>0$ always, and $e^{\\beta_j}$ is the multiplicative factor per unit of $x_j$. The model is still fitted by maximum likelihood, and Poisson regression assumes variance equals the mean, not constant variance.",
      level: "advanced"
    },
    {
      q: "Quantile regression at $\\tau=0.9$ estimates",
      options: [
        "the conditional mean plus one standard deviation",
        "the conditional 90th percentile of the target",
        "the 90th percentile of the residuals",
        "a model with 90% training accuracy"
      ],
      answer: 1,
      explain: "Minimising the pinball loss at level $\\tau$ yields the conditional $\\tau$-quantile, so at $0.9$ the fit describes the 90th percentile of $y$ given $x$ — useful for capacity planning. It is not a mean-plus-spread construction and says nothing about accuracy.",
      level: "advanced"
    }
  ],
  formulas: [
    {
      name: "Ridge objective and solution",
      tex: "J(\\beta)=\\lVert y-X\\beta\\rVert^{2}+\\lambda\\lVert\\beta\\rVert_2^{2},\\qquad\\hat\\beta=(X^{\\top}X+\\lambda I)^{-1}X^{\\top}y",
      vars: "lambda = penalty strength, I = identity matrix; the intercept is normally left unpenalised",
      when: "Correlated features, or when the number of features approaches the number of samples.",
      topic: "m2-04"
    },
    {
      name: "Lasso objective and soft-threshold",
      tex: "J(\\beta)=\\lVert y-X\\beta\\rVert^{2}+\\lambda\\lVert\\beta\\rVert_1,\\qquad\\hat\\beta_j=\\operatorname{sign}(z_j)\\max\\big(\\lvert z_j\\rvert-\\lambda/2,\\,0\\big)",
      vars: "z_j = OLS coefficient in an orthonormal design, lambda/2 = threshold",
      when: "Sparse models and feature selection; the closed form holds only for orthonormal designs.",
      topic: "m2-04"
    },
    {
      name: "Elastic net objective",
      tex: "J(\\beta)=\\lVert y-X\\beta\\rVert^{2}+\\lambda\\Big(\\alpha\\lVert\\beta\\rVert_1+\\frac{1-\\alpha}{2}\\lVert\\beta\\rVert_2^{2}\\Big)",
      vars: "alpha in [0,1] mixes L1 and L2; alpha = 1 is lasso, alpha near 0 is ridge",
      when: "Correlated feature groups and very wide data where lasso saturates at n features.",
      topic: "m2-04"
    },
    {
      name: "Logistic regression model and log loss",
      tex: "p(x)=\\frac{1}{1+e^{-w^{\\top}x}},\\qquad J(w)=-\\sum_{i=1}^{n}\\big[y_i\\log p_i+(1-y_i)\\log(1-p_i)\\big]",
      vars: "w = weights including bias, p_i = predicted probability, y_i in {0,1}",
      when: "Binary classification with calibrated probabilities; convex, so a unique optimum exists.",
      topic: "m2-04"
    },
    {
      name: "Logistic gradient",
      tex: "\\frac{\\partial J}{\\partial w_j}=\\sum_{i=1}^{n}\\big(p(x_i)-y_i\\big)x_{ij}",
      vars: "p(x_i) = predicted probability, y_i = label, x_ij = j-th feature of example i",
      when: "Gradient descent, and the working residual inside IRLS.",
      topic: "m2-04"
    },
    {
      name: "Poisson regression mean and objective",
      tex: "\\mu(x)=\\exp(\\beta^{\\top}x),\\qquad J(\\beta)=\\sum_{i=1}^{n}\\big[\\mu_i-y_i\\beta^{\\top}x_i\\big]",
      vars: "mu = expected count, beta = coefficients on the log scale",
      when: "Count targets with variance proportional to the mean.",
      topic: "m2-04"
    }
  ]
},
{
  id: "m2-05",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Regression Evaluation Metrics",
  subtitle: "MSE, RMSE, MAE, MAPE, R-squared and explained variance — and when each one lies",
  order: 5,
  summary: "Each regression metric answers a different question about the errors: their average size, their typical size, their relative size, or the share of variance explained.",
  tags: ["MSE", "RMSE", "MAE", "MAPE", "R-squared", "adjusted R-squared"],
  viz: null,
  body: String.raw`
<p class="lead">A single number cannot describe a set of errors. The five standard regression metrics measure different things, and choosing the wrong one can make a bad model look good or a good model look bad. This topic defines each, shows the arithmetic, and identifies the case where it misleads.</p>

<h2>Conceptual Foundation</h2>

<h3>Loss versus metric</h3>
<p>A <strong>loss function</strong> is what the optimiser minimises during training. A <strong>metric</strong> is what a human uses to judge the fitted model. They are often the same (squared error for least squares) but need not be: you might train on squared error because it is differentiable and evaluate with MAE because the business cares about typical, not squared, error. Keeping the two roles separate is the first step towards sane model selection.</p>
<p>All the metrics below are computed from the residuals $e_i=y_i-\hat{y}_i$ on a held-out set. Computing them on the training set measures fit, not quality, and is the single most common evaluation error.</p>

<h3>Scale-dependent metrics: MSE, RMSE, MAE</h3>
<p><strong>Mean squared error (MSE)</strong> averages the squared residuals. It is the objective least squares minimises, so it is the natural training metric, and it is differentiable everywhere, which makes it convenient in optimisation. Its units are the square of the target's units — rupees squared, quintals squared — which makes it hard to interpret in isolation.</p>
<p><strong>Root mean squared error (RMSE)</strong> is the square root of MSE, which restores the original units. It is the standard reporting metric for regression because "the model is typically wrong by about 4 quintals" is a sentence a domain expert can act on. Because squaring gives large errors disproportionate weight, RMSE is dominated by the worst predictions.</p>
<p><strong>Mean absolute error (MAE)</strong> averages the absolute residuals. It is in the original units, it is the most directly interpretable of the three, and it weights every error linearly, so a single wild outlier cannot swamp it. Its downside is that it is not differentiable at zero, so it is less convenient as a training objective (though subgradient and linear-programming methods handle it).</p>
<p>The relationship between RMSE and MAE is diagnostic. RMSE is always at least MAE, with equality if and only if every residual has the same magnitude. The ratio $\mathrm{RMSE}/\mathrm{MAE}$ is therefore a crude measure of error dispersion: close to $1$ means uniform errors, much larger than $1$ means a few large errors dominate.</p>

<h3>Scale-free metrics: MAPE</h3>
<p><strong>Mean absolute percentage error (MAPE)</strong> averages $\lvert e_i\rvert/\lvert y_i\rvert$ and is usually reported as a percentage. Its appeal is comparability across series with different scales: an error of $8\%$ means the same thing for a shop selling ₹5,000 a day and one selling ₹5 lakh a day. Its defects are severe and often ignored:</p>
<ul>
<li>It is undefined when $y_i=0$ and explodes when $y_i$ is near zero, so a single small true value can dominate the whole metric.</li>
<li>It is asymmetric: predicting $150$ when the truth is $100$ gives $50\%$, but predicting $50$ when the truth is $100$ gives $50\%$ as well — the symmetry holds for the ratio, yet over-prediction is penalised less than under-prediction in absolute terms, which biases models towards under-forecasting.</li>
<li>It is minimised not by the conditional mean but by a weighted median of the target, so training to minimise MAPE and evaluating MSE are inconsistent objectives.</li>
</ul>
<p>The common repair is the symmetric MAPE, $\frac{2\lvert e_i\rvert}{\lvert y_i\rvert+\lvert\hat{y}_i\rvert}$, or the scaled error of the MASE family, which divides by the in-sample naive error.</p>

<h3>Goodness-of-fit metrics: $R^2$, adjusted $R^2$, explained variance</h3>
<p><strong>Coefficient of determination ($R^2$)</strong> is the fraction of the total variation of $y$ that the model accounts for: $R^2=1-\mathrm{SSE}/\mathrm{SST}$. It is dimensionless, so it compares across targets, and $R^2=0.85$ reads as "the model explains $85\%$ of the variance". Its traps are that it always rises when a feature is added (even a random one), it can be negative on test data when the model is worse than predicting the mean, and it says nothing about whether the functional form is right — a badly curved fit can still have a high $R^2$.</p>
<p><strong>Adjusted $R^2$</strong> divides SSE and SST by their degrees of freedom, so it charges a price for each additional feature. Adding a useless feature leaves SSE nearly unchanged but consumes a degree of freedom, so adjusted $R^2$ falls. It is the right metric when comparing models of different sizes on the same data.</p>
<p><strong>Explained variance score</strong> is $1-\mathrm{Var}(y-\hat{y})/\mathrm{Var}(y)$. It differs from $R^2$ in exactly one situation: when the residuals have a non-zero mean, i.e. when the model is systematically biased. $R^2$ uses the raw sum of squared residuals and therefore punishes bias; explained variance removes the residual mean first and therefore ignores a constant offset. When residuals are centred, the two are identical. This is why a model can have explained variance $0.97$ and $R^2$ slightly lower — the gap is the bias.</p>

<h3>Real-world reading of the numbers</h3>
<p>Suppose a demand-forecasting model has $\mathrm{MAE}=12$ units and $\mathrm{RMSE}=31$ units on daily data. The MAE says the typical day is off by 12; the RMSE says the average squared error corresponds to 31, more than twice as much. The gap is a message: a small number of days are being predicted very badly, probably festival or stock-out days. The metric pair has diagnosed the problem; neither alone would have. Always report RMSE together with MAE, and always plot the residuals.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation and definitions</h3>
<p>Let $y_1,\dots,y_n$ be the observed targets, $\hat{y}_1,\dots,\hat{y}_n$ the predictions, $e_i=y_i-\hat{y}_i$ the residuals, $\bar{y}$ their mean, and $p$ the number of estimated parameters (features plus intercept). Define</p>
$$\mathrm{SSE}=\sum_{i=1}^{n}e_i^2,\qquad \mathrm{SAE}=\sum_{i=1}^{n}\lvert e_i\rvert,\qquad \mathrm{SST}=\sum_{i=1}^{n}(y_i-\bar{y})^2$$
<p>Then</p>
$$\mathrm{MSE}=\frac{1}{n}\mathrm{SSE},\qquad \mathrm{RMSE}=\sqrt{\mathrm{MSE}},\qquad \mathrm{MAE}=\frac{1}{n}\mathrm{SAE}$$
$$\mathrm{MAPE}=\frac{100\%}{n}\sum_{i=1}^{n}\left\lvert\frac{e_i}{y_i}\right\rvert$$
$$R^2=1-\frac{\mathrm{SSE}}{\mathrm{SST}},\qquad R^2_{\text{adj}}=1-\frac{\mathrm{SSE}/(n-p)}{\mathrm{SST}/(n-1)},\qquad \mathrm{EV}=1-\frac{\mathrm{Var}(y-\hat{y})}{\mathrm{Var}(y)}$$
<p>with $\mathrm{Var}$ taken over the sample (population convention, dividing by $n$, is what scikit-learn uses; the choice cancels in the ratio).</p>

<h3>Why RMSE is never smaller than MAE</h3>
<p>Let $a_i=\lvert e_i\rvert\ge0$. By the Cauchy-Schwarz inequality applied to the vectors $(1,\dots,1)$ and $(a_1,\dots,a_n)$,</p>
$$\sum_{i=1}^{n}1\cdot a_i\le\sqrt{\sum_{i=1}^{n}1^2}\cdot\sqrt{\sum_{i=1}^{n}a_i^2}=\sqrt{n}\cdot\sqrt{\mathrm{SSE}}$$
<p>Divide both sides by $n$:</p>
$$\frac{1}{n}\sum_i a_i\le\frac{1}{n}\sqrt{n}\sqrt{\mathrm{SSE}}=\sqrt{\frac{\mathrm{SSE}}{n}}=\mathrm{RMSE}$$
<p>so $\mathrm{MAE}\le\mathrm{RMSE}$, with equality exactly when all $a_i$ are equal (the equality condition of Cauchy-Schwarz). This is the formal justification for using the ratio as a dispersion diagnostic.</p>

<h3>The decomposition behind $R^2$</h3>
<p>Write $y_i-\bar{y}=(\hat{y}_i-\bar{y})+(y_i-\hat{y}_i)$, that is, total deviation equals explained deviation plus residual. Squaring and summing,</p>
$$\sum_i(y_i-\bar{y})^2=\sum_i(\hat{y}_i-\bar{y})^2+\sum_i e_i^2+2\sum_i(\hat{y}_i-\bar{y})e_i$$
<p>For a model with an intercept, the cross term vanishes: $\sum_i(\hat{y}_i-\bar{y})e_i=\sum_i\hat{y}_ie_i-\bar{y}\sum_ie_i=0$, because $\sum_ie_i=0$ and $\sum_i\hat{y}_ie_i=\hat\beta^{\top}X^{\top}e=0$. Hence</p>
$$\mathrm{SST}=\mathrm{SSR}+\mathrm{SSE},\qquad R^2=\frac{\mathrm{SSR}}{\mathrm{SST}}$$
<p>Without an intercept this identity fails, which is why $R^2$ computed by a library on an intercept-free model can be negative or misleading.</p>

<h3>Adjusted $R^2$ as a degrees-of-freedom correction</h3>
<p>$\mathrm{SSE}/(n-p)$ is the unbiased estimate of the error variance and $\mathrm{SST}/(n-1)$ is the sample variance of $y$. Adjusted $R^2$ compares these two variances rather than the raw sums, so it is a comparison of typical squared error per degree of freedom. Adding a feature changes $p$ to $p+1$ and can only weakly reduce SSE; if the reduction is smaller than the factor $(n-p-1)/(n-p)$, adjusted $R^2$ falls. The two are related by</p>
$$R^2_{\text{adj}}=1-\big(1-R^2\big)\frac{n-1}{n-p}$$
<p>which makes the penalty explicit: the factor $(n-1)/(n-p)>1$ inflates the unexplained fraction.</p>

<h3>Explained variance versus $R^2$</h3>
<p>Let $\bar{e}=\frac{1}{n}\sum_ie_i$. Then $\mathrm{Var}(e)=\frac{1}{n}\sum_i(e_i-\bar{e})^2=\frac{1}{n}\mathrm{SSE}-\bar{e}^2$, while $\mathrm{Var}(y)=\frac{1}{n}\mathrm{SST}$ when $\bar{y}$ is the mean of $y$. So</p>
$$\mathrm{EV}=1-\frac{\frac{1}{n}\mathrm{SSE}-\bar{e}^2}{\frac{1}{n}\mathrm{SST}}=R^2+\frac{\bar{e}^2}{\mathrm{Var}(y)}$$
<p>Since $\bar{e}^2\ge0$, we always have $\mathrm{EV}\ge R^2$, with equality if and only if the residuals have zero mean. Explained variance therefore flatters a model that is systematically off by a constant; $R^2$ does not. For a model fitted by least squares with an intercept, $\bar{e}=0$ and the two coincide, so a gap between them on test data is itself a finding: the test residuals are biased.</p>

<h3>Assumptions and limitations of each metric</h3>
<table class="tbl">
<thead><tr><th>Metric</th><th>Units</th><th>Outlier sensitivity</th><th>Fails when</th></tr></thead>
<tbody>
<tr><td>MSE</td><td>target squared</td><td>Very high (quadratic)</td><td>You need to explain the error to a non-specialist</td></tr>
<tr><td>RMSE</td><td>target</td><td>High</td><td>Errors are extremely heavy-tailed</td></tr>
<tr><td>MAE</td><td>target</td><td>Low (linear)</td><td>Large errors are catastrophic and must dominate</td></tr>
<tr><td>MAPE</td><td>percent</td><td>Explodes near $y=0$</td><td>Any $y_i$ is zero or near zero</td></tr>
<tr><td>$R^2$</td><td>none</td><td>Moderate</td><td>Comparing models on different data, or models without an intercept</td></tr>
<tr><td>Adjusted $R^2$</td><td>none</td><td>Moderate</td><td>$n$ is close to $p$ (the correction becomes unstable)</td></tr>
<tr><td>Explained variance</td><td>none</td><td>Moderate</td><td>Residuals are biased, which it hides</td></tr>
</tbody>
</table>

<h2>Algorithm and Working</h2>
<p>Computing and choosing metrics is a short, disciplined procedure.</p>
<div class="steps"><ol>
<li>Split the data; compute all metrics on the held-out portion only.</li>
<li>Compute a baseline: predict $\bar{y}$ (training mean) everywhere, and record its MSE and MAE.</li>
<li>Report at least one scale-dependent metric in the target's units (RMSE and MAE together) and at least one scale-free metric ($R^2$).</li>
<li>Plot residuals against fitted values, and a histogram of residuals. A number without a picture hides structure.</li>
<li>Compare candidate models on the same held-out set with the same metric; never compare $R^2$ computed on different test sets.</li>
<li>State the metric used for model selection explicitly, and check that it matches the decision the model will support.</li>
</ol></div>

<pre><code class="lang-text">INPUT : y_true (n), y_pred (n), p (number of parameters)
OUTPUT: dict of metrics

1. e <- y_true - y_pred
2. SSE <- sum(e^2) ; SAE <- sum(|e|) ; SST <- sum((y_true - mean(y_true))^2)
3. MSE <- SSE/n ; RMSE <- sqrt(MSE) ; MAE <- SAE/n
4. MAPE <- mean(|e / y_true|) * 100     # guard against zeros
5. R2 <- 1 - SSE/SST
6. adj_R2 <- 1 - (SSE/(n-p)) / (SST/(n-1))
7. EV <- 1 - var(e)/var(y_true)         # population variance
8. return {MSE, RMSE, MAE, MAPE, R2, adj_R2, EV}</code></pre>

<p><strong>Complexity.</strong> Every metric is a single pass over $n$ predictions: $O(n)$ time and $O(1)$ extra memory beyond the arrays. Evaluation is never the bottleneck; the cost is in refitting models, which is why cross-validation repeats the metric computation $k$ times.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages of the standard set</h3>
<ul>
<li>All are cheap, deterministic and easy to explain to stakeholders.</li>
<li>RMSE and MAE are in the target's units, so they translate directly into operational impact.</li>
<li>$R^2$ and adjusted $R^2$ are dimensionless and comparable across targets and across models.</li>
<li>Comparing MSE and MAE diagnoses error dispersion; comparing $R^2$ and explained variance diagnoses bias.</li>
</ul>
<h3>Disadvantages</h3>
<ul>
<li>None of them is scale-free <em>and</em> outlier-robust <em>and</em> interpretable at once; you need more than one.</li>
<li>All are point-forecast metrics: they ignore uncertainty, so a model that is right on average but wildly uncertain scores well.</li>
<li>$R^2$ rewards adding any feature, so it cannot be used for model comparison across different feature counts.</li>
<li>MAPE is undefined at zero and biased towards under-forecasting.</li>
<li>None of them detects systematic structure in residuals — curvature, heteroscedasticity, autocorrelation — which is where real model defects live.</li>
</ul>
<p><strong>What to use instead, and when.</strong> Use quantile loss or pinball loss when you care about a percentile rather than the mean. Use MASE or a scaled error when comparing series of different scales with zeros. Use a directional or hit-rate metric when only the sign matters. Use prediction-interval coverage when uncertainty is the deliverable. And always supplement any scalar with a residual plot.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — all seven metrics for one model</p>
<p><strong>Given.</strong> True values $y=(3,5,7,9,11)$ and predictions $\hat{y}=(2.5,\,5.5,\,6.5,\,9.5,\,10.5)$. The model has one feature plus an intercept, so $p=2$.</p>
<p><strong>Find.</strong> MSE, RMSE, MAE, MAPE, $R^2$, adjusted $R^2$ and explained variance.</p>
<p><strong>Formula.</strong> As defined in the mathematical section above.</p>
<p><strong>Step 1.</strong> Residuals $e=y-\hat{y}$: $+0.5$, $-0.5$, $+0.5$, $-0.5$, $+0.5$. Note $\sum e=0.5$, so the residuals are <em>not</em> zero-mean — this model was not fitted by least squares on this set.</p>
<p><strong>Step 2.</strong> $\mathrm{SSE}=0.25\times5=1.25$, so $\mathrm{MSE}=1.25/5=0.25$ and $\mathrm{RMSE}=\sqrt{0.25}=0.5$.</p>
<p><strong>Step 3.</strong> $\mathrm{SAE}=0.5\times5=2.5$, so $\mathrm{MAE}=2.5/5=0.5$. Here RMSE equals MAE exactly, which the Cauchy-Schwarz condition predicts: every residual has the same magnitude.</p>
<p><strong>Step 4.</strong> Percentage errors: $0.5/3=0.16667$, $0.5/5=0.10000$, $0.5/7=0.07143$, $0.5/9=0.05556$, $0.5/11=0.04545$. Sum $=0.43911$, mean $=0.08782$, so $\mathrm{MAPE}=8.78\%$.</p>
<p><strong>Step 5.</strong> $\bar{y}=7$, so $\mathrm{SST}=(3-7)^2+(5-7)^2+(7-7)^2+(9-7)^2+(11-7)^2=16+4+0+4+16=40$. Then $R^2=1-1.25/40=1-0.03125=0.96875$.</p>
<p><strong>Step 6.</strong> Adjusted: $n-p=5-2=3$, $n-1=4$. $R^2_{\text{adj}}=1-\dfrac{1.25/3}{40/4}=1-\dfrac{0.41667}{10}=1-0.041667=0.95833$.</p>
<p><strong>Step 7.</strong> Explained variance: $\mathrm{Var}(e)$ with divisor $n$: mean of $e$ is $0.1$, deviations are $0.4,-0.6,0.4,-0.6,0.4$, squares sum to $1.20$, so $\mathrm{Var}(e)=0.24$. $\mathrm{Var}(y)=40/5=8$. $\mathrm{EV}=1-0.24/8=1-0.03=0.97$.</p>
<p><strong>Answer.</strong> MSE $0.25$, RMSE $0.5$, MAE $0.5$, MAPE $8.78\%$, $R^2=0.96875$, adjusted $R^2=0.95833$, EV $=0.97$. Explained variance exceeds $R^2$ by $0.00125$, which equals $\bar{e}^2/\mathrm{Var}(y)=0.01/8$ — the exact penalty for the non-zero mean residual.</p>
<p class="p-note"><strong>Common mistake.</strong> Assuming $R^2$ and explained variance are the same number. They agree only when the residuals have zero mean; here they differ, and the difference is the model's bias.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — two models that the metrics rank differently</p>
<p><strong>Given.</strong> True values $y=(10,20,30,40,50)$. Model A predicts $(14,24,34,44,54)$; model B predicts $(10,20,30,40,66)$.</p>
<p><strong>Find.</strong> MAE, MSE, RMSE, MAPE and $R^2$ for both, and which model each metric prefers.</p>
<p><strong>Formula.</strong> As above; $\bar{y}=30$, $\mathrm{SST}=400+100+0+100+400=1000$.</p>
<p><strong>Step 1 (Model A).</strong> Residuals: $-4,-4,-4,-4,-4$. $\mathrm{SAE}=20$, $\mathrm{MAE}=4$. $\mathrm{SSE}=5\times16=80$, $\mathrm{MSE}=16$, $\mathrm{RMSE}=4$.</p>
<p><strong>Step 2.</strong> Percentage errors: $4/10=0.4$, $4/20=0.2$, $4/30=0.13333$, $4/40=0.1$, $4/50=0.08$; sum $=0.91333$, mean $=0.18267$, so $\mathrm{MAPE}=18.27\%$.</p>
<p><strong>Step 3.</strong> $R^2=1-80/1000=0.92$. Adjusted $R^2=1-(1-0.92)\times4/3=1-0.10667=0.8933$.</p>
<p><strong>Step 4 (Model B).</strong> Residuals: $0,0,0,0,-16$. $\mathrm{SAE}=16$, $\mathrm{MAE}=3.2$. $\mathrm{SSE}=256$, $\mathrm{MSE}=51.2$, $\mathrm{RMSE}=\sqrt{51.2}=7.1554$.</p>
<p><strong>Step 5.</strong> Percentage errors: $0,0,0,0,16/50=0.32$; mean $=0.32/5=0.064$, so $\mathrm{MAPE}=6.4\%$.</p>
<p><strong>Step 6.</strong> $R^2=1-256/1000=0.744$; adjusted $=1-(1-0.744)\times4/3=1-0.34133=0.6587$.</p>
<p><strong>Step 7.</strong> Compare. Model B is better on MAE ($3.2<4$) and MAPE ($6.4\%<18.27\%$); model A is far better on MSE ($16<51.2$), RMSE ($4<7.1554$) and $R^2$ ($0.92>0.744$).</p>
<p><strong>Step 8 (explained variance, and a trap).</strong> Model A's residuals are all exactly $-4$, so $\mathrm{Var}(e)=0$ and $\mathrm{EV}=1-0/\mathrm{Var}(y)=1.00$. Model A is uniformly four units too low on every observation, yet explained variance awards it a perfect score. Check the identity: $\mathrm{Var}(y)=1000/5=200$ and $\bar{e}^2/\mathrm{Var}(y)=16/200=0.08$, so $\mathrm{EV}=0.92+0.08=1.00$ exactly. For B, $\bar{e}=-16/5=-3.2$, so $\mathrm{EV}=0.744+10.24/200=0.744+0.0512=0.7952$.</p>
<p><strong>Answer.</strong> A wins on squared-error metrics and on $R^2$; B wins on absolute and percentage metrics. The ratio $\mathrm{RMSE}/\mathrm{MAE}$ is $1.0$ for A and $7.1554/3.2=2.24$ for B, which is the diagnosis: B is right four days out of five and badly wrong on the fifth. If one large miss is expensive (a stock-out), prefer A; if typical-day accuracy is what matters and one bad day is tolerable, prefer B.</p>
<p class="p-note"><strong>Common mistake.</strong> Reporting only MAPE here and concluding that B is better. MAPE divides by $y$, so the largest target ($50$) carries the smallest weight: B's error of $16$ on the largest value costs only $32\%$ of one observation out of five. Try the same comparison with $y=(100,2,\dots)$ and MAPE can reverse again — a single small true value can dominate it entirely.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced / interview) — $R^2$ versus adjusted $R^2$ when a useless feature is added</p>
<p><strong>Given.</strong> A test set with $n=20$ and $\mathrm{SST}=500$. Model 1 uses two predictors and gives $\mathrm{SSE}=100$. Model 2 adds a third predictor and gives $\mathrm{SSE}=96$.</p>
<p><strong>Find.</strong> $R^2$ and adjusted $R^2$ for both, and whether the third predictor is justified by an $F$ test.</p>
<p><strong>Formula.</strong> $R^2=1-\mathrm{SSE}/\mathrm{SST}$; $R^2_{\text{adj}}=1-\dfrac{\mathrm{SSE}/(n-p)}{\mathrm{SST}/(n-1)}$; $F=\dfrac{(\mathrm{SSE}_1-\mathrm{SSE}_2)/(p_2-p_1)}{\mathrm{SSE}_2/(n-p_2)}$.</p>
<p><strong>Step 1.</strong> $\mathrm{SST}/(n-1)=500/19=26.3158$.</p>
<p><strong>Step 2 (Model 1).</strong> $R^2=1-100/500=0.80$. With $p=2$, $n-p=18$: $\mathrm{SSE}/(n-p)=100/18=5.5556$. $R^2_{\text{adj}}=1-5.5556/26.3158=1-0.21111=0.78889$.</p>
<p><strong>Step 3 (Model 2).</strong> $R^2=1-96/500=0.808$. With $p=3$, $n-p=17$: $\mathrm{SSE}/(n-p)=96/17=5.6471$. $R^2_{\text{adj}}=1-5.6471/26.3158=1-0.21459=0.78541$.</p>
<p><strong>Step 4.</strong> $R^2$ rose by $0.008$ while adjusted $R^2$ fell by $0.0035$. The extra parameter consumed a degree of freedom worth more than the $4$ units of SSE it saved.</p>
<p><strong>Step 5.</strong> $F=\dfrac{(100-96)/(3-2)}{96/(20-3)}=\dfrac{4}{96/17}=\dfrac{4}{5.6471}=0.7083$ on $(1,17)$ degrees of freedom. The $5\%$ critical value for $F(1,17)$ is about $4.45$, so the improvement is not significant.</p>
<p><strong>Answer.</strong> Model 1: $R^2=0.80$, adjusted $R^2=0.78889$. Model 2: $R^2=0.808$, adjusted $R^2=0.78541$. Both the adjusted $R^2$ and the $F$ test reject the third predictor; only the raw $R^2$ — which can never fall — endorses it.</p>
<p class="p-note"><strong>Common mistake.</strong> Choosing the model with the highest $R^2$. $R^2$ is monotone in the number of features, so that rule always selects the largest model. Use adjusted $R^2$, an information criterion, or cross-validated error.</p>
</div>

<h2>Python Implementation</h2>
<p>All seven metrics from scratch, with numpy only, computed for both models of Problem 2.</p>
<pre><code class="lang-python">import numpy as np

def metrics(y, yhat, p):
    y, yhat = np.asarray(y, float), np.asarray(yhat, float)
    e = y - yhat
    n = len(y)
    sse = float(e @ e)
    sae = float(np.abs(e).sum())
    sst = float(((y - y.mean()) ** 2).sum())
    mse = sse / n
    with np.errstate(divide="ignore", invalid="ignore"):
        mape = float(np.mean(np.abs(e / y)) * 100)
    return {
        "MSE": mse,
        "RMSE": np.sqrt(mse),
        "MAE": sae / n,
        "MAPE_%": mape,
        "R2": 1 - sse / sst,
        "adj_R2": 1 - (sse / (n - p)) / (sst / (n - 1)),
        "EV": 1 - np.var(e) / np.var(y),
    }

y = np.array([10., 20., 30., 40., 50.])
A = np.array([14., 24., 34., 44., 54.])
B = np.array([10., 20., 30., 40., 66.])

for name, pred in [("A", A), ("B", B)]:
    m = metrics(y, pred, p=2)
    print(name, {k: round(v, 4) for k, v in m.items()})

for name, pred in [("A", A), ("B", B)]:
    m = metrics(y, pred, p=2)
    print(name, "RMSE/MAE =", round(m["RMSE"] / m["MAE"], 4))</code></pre>
<p>The function returns everything in one pass, and <code>np.errstate</code> suppresses the divide-by-zero warning so that a zero in <code>y</code> produces <code>inf</code> in MAPE instead of crashing — which is itself a useful signal that MAPE is the wrong metric for that data. The output should read, for A, MSE $16.0$, RMSE $4.0$, MAE $4.0$, MAPE $18.2667$, $R^2$ $0.92$, adjusted $R^2$ $0.8933$, and EV $1.00$; for B, MSE $51.2$, RMSE $7.1554$, MAE $3.2$, MAPE $6.4$, $R^2$ $0.744$, adjusted $0.6587$, and EV $0.7952$. The EV of exactly $1.0$ for model A is the headline: a model that is uniformly four units wrong scores perfectly on explained variance, because that metric subtracts the mean residual first. This is precisely why the from-scratch function returns all seven numbers instead of one. The RMSE/MAE ratios printed at the end are $1.0$ for A and $2.2361$ for B, confirming that B's error is concentrated in one observation.</p>

<p>The same numbers through scikit-learn, which is what you would use in practice:</p>
<pre><code class="lang-python">import numpy as np
from sklearn.metrics import (mean_squared_error, mean_absolute_error,
                             mean_absolute_percentage_error, r2_score,
                             explained_variance_score)

y  = np.array([10., 20., 30., 40., 50.])
A  = np.array([14., 24., 34., 44., 54.])
B  = np.array([10., 20., 30., 40., 66.])
n, p = len(y), 2

for name, pred in [("A", A), ("B", B)]:
    sse = float(((y - pred) ** 2).sum())
    sst = float(((y - y.mean()) ** 2).sum())
    print(name,
          "MSE", round(mean_squared_error(y, pred), 4),
          "RMSE", round(float(np.sqrt(mean_squared_error(y, pred))), 4),
          "MAE", round(mean_absolute_error(y, pred), 4),
          "MAPE", round(mean_absolute_percentage_error(y, pred), 4),
          "R2", round(r2_score(y, pred), 4),
          "adjR2", round(1 - (1 - r2_score(y, pred)) * (n - 1) / (n - p), 4),
          "EV", round(explained_variance_score(y, pred), 4))

# cross-validated comparison, which is how models should actually be chosen
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.model_selection import cross_val_score
rng = np.random.default_rng(0)
X = rng.normal(size=(80, 6))
yt = X @ np.array([1.5, 0.0, -2.0, 0.0, 1.0, 0.0]) + rng.normal(0, 0.5, 80)
for name, mdl in [("OLS", LinearRegression()), ("ridge", Ridge(alpha=1.0))]:
    s = cross_val_score(mdl, X, yt, cv=5, scoring="neg_mean_squared_error")
    print(name, "CV RMSE:", round(float(np.sqrt(-s.mean())), 4),
          "+/-", round(float(np.sqrt(-s).std()), 4))</code></pre>
<p>Two library conventions to watch. First, <code>mean_absolute_percentage_error</code> returns a fraction, not a percentage — $0.1827$, not $18.27$ — so multiply by $100$ before reporting. Second, RMSE is obtained by taking the square root of <code>mean_squared_error</code>; the older <code>squared=False</code> keyword was removed in recent scikit-learn versions, so the explicit square root is the portable spelling. Note also that adjusted $R^2$ is not provided by the library and must be computed from <code>r2_score</code> with the formula shown, which is why it is worth keeping the from-scratch version around. The cross-validation block shows the correct comparison protocol: scores are negative MSE by convention, so negate before taking the square root, and report the spread across folds as well as the mean.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Question you are asking</th><th>Metric</th><th>Why it fits</th></tr></thead>
<tbody>
<tr><td>How large is a typical error, in real units?</td><td>MAE</td><td>Linear in the error, same units as the target</td></tr>
<tr><td>How bad is the worst case, in real units?</td><td>RMSE</td><td>Quadratic weighting emphasises large errors</td></tr>
<tr><td>What does the optimiser minimise?</td><td>MSE</td><td>Smooth and differentiable; the least-squares objective</td></tr>
<tr><td>How large is the error relative to the size of the target?</td><td>MAPE</td><td>Scale-free, but only valid when all targets are well away from zero</td></tr>
<tr><td>How much of the variation is explained?</td><td>$R^2$</td><td>Dimensionless share of total variation</td></tr>
<tr><td>Which of two models with different feature counts is better?</td><td>Adjusted $R^2$ or CV error</td><td>Charges a price per parameter</td></tr>
<tr><td>Is the model systematically biased?</td><td>$R^2$ versus EV</td><td>The gap between them equals $\bar{e}^2/\mathrm{Var}(y)$</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<ol>
<li><em>Why is RMSE never smaller than MAE?</em> By Cauchy-Schwarz, $\frac{1}{n}\sum\lvert e_i\rvert\le\sqrt{\frac{1}{n}\sum e_i^2}$, with equality only when all residuals have equal magnitude.</li>
<li><em>Give two failure modes of MAPE.</em> It is undefined or explosive when any $y_i$ is zero or near zero, and it is asymmetric, penalising over-forecasts and under-forecasts unequally in absolute terms.</li>
<li><em>Why can adjusted $R^2$ fall when $R^2$ rises?</em> Adjusted $R^2$ divides SSE by $n-p$; adding a parameter increases $p$ and reduces that divisor, which can outweigh a small fall in SSE.</li>
<li><em>When do $R^2$ and explained variance differ?</em> Only when the residuals have a non-zero mean; then $\mathrm{EV}=R^2+\bar{e}^2/\mathrm{Var}(y)$.</li>
</ol>
<h3>Long-answer questions (with outline)</h3>
<ol>
<li><em>Compare MSE, MAE and RMSE, and explain when each is appropriate.</em> Outline: definitions and units; the Cauchy-Schwarz inequality relating them; outlier behaviour; differentiability for optimisation; the RMSE/MAE ratio as a dispersion diagnostic; worked example of the two models in Problem 2.</li>
<li><em>Discuss $R^2$ and adjusted $R^2$ as model-selection criteria.</em> Outline: decomposition $\mathrm{SST}=\mathrm{SSR}+\mathrm{SSE}$ and the role of the intercept; monotonicity of $R^2$; degrees-of-freedom correction; the $F$ test; comparison with AIC and cross-validated error; the negative-$R^2$ case on test data.</li>
</ol>
<h3>Derivation-based questions</h3>
<ol>
<li>Derive $\mathrm{MAE}\le\mathrm{RMSE}$ using Cauchy-Schwarz, and state the equality condition.</li>
<li>Show that $\sum_i(\hat{y}_i-\bar{y})e_i=0$ for a least-squares fit with an intercept, and hence that $\mathrm{SST}=\mathrm{SSR}+\mathrm{SSE}$.</li>
<li>Show that $\mathrm{EV}=R^2+\bar{e}^2/\mathrm{Var}(y)$.</li>
</ol>
<h3>Common misconceptions</h3>
<ul>
<li>"Lower MSE always means a better model." Only on the same test set, with the same target definition, and only if squared error is the cost that matters.</li>
<li>"$R^2=0.9$ means the model is $90\%$ accurate." $R^2$ is a share of variance, not a share of correct predictions, and it can be high with large absolute errors.</li>
<li>"MAPE is safe because it is a percentage." It is the most fragile of the standard metrics whenever the target can approach zero.</li>
<li>"Training error is a lower bound on test error." It usually is, but not always; distribution shift can make test error smaller by accident, and leakage makes training error meaningless.</li>
<li>"One metric is enough." Different metrics rank models differently, as Problem 2 shows; report at least two plus a residual plot.</li>
</ul>
`,
  quiz: [
    {
      q: "Which metric is expressed in the same units as the target variable?",
      options: ["MSE and MAPE", "RMSE and MAE", "$R^2$ and adjusted $R^2$", "MAPE and $R^2$"],
      answer: 1,
      explain: "RMSE is the square root of MSE and MAE is an average of absolute errors, so both carry the target's units. MSE is in squared units, and MAPE and R-squared are dimensionless.",
      level: "basic"
    },
    {
      q: "For residuals $0.5,-0.5,0.5,-0.5,0.5$, the RMSE and MAE are",
      options: ["RMSE $0.5$, MAE $0.5$", "RMSE $0.25$, MAE $0.5$", "RMSE $0.5$, MAE $0.25$", "RMSE $1.0$, MAE $0.5$"],
      answer: 0,
      explain: "SSE $=5\\times0.25=1.25$, so MSE $=0.25$ and RMSE $=0.5$; SAE $=2.5$, so MAE $=0.5$. They coincide because every residual has the same magnitude, which is the equality condition in the Cauchy-Schwarz argument.",
      level: "basic"
    },
    {
      q: "Two models are compared. Model A: MAE $4$, RMSE $4$. Model B: MAE $3.2$, RMSE $7.16$. The most reasonable interpretation is",
      options: [
        "B is better on every metric",
        "A has uniform errors while B's error is concentrated in a few observations",
        "A must have the higher $R^2$ on any test set",
        "The RMSE values are incompatible"
      ],
      answer: 1,
      explain: "RMSE equals MAE only when all residuals are equal in magnitude, so A's errors are uniform. B's RMSE/MAE ratio of about $2.24$ shows a few large misses. Which model is preferable depends on the cost of a large miss, not on a universal ranking.",
      level: "intermediate"
    },
    {
      q: "A model gives $R^2=0.90$ on the test set. Which statement is correct?",
      options: [
        "It explains $90\\%$ of the variance of the target in that test set",
        "It predicts $90\\%$ of the test points exactly",
        "Its MAE is $10\\%$ of the mean target",
        "Its adjusted $R^2$ must also be $0.90$"
      ],
      answer: 0,
      explain: "$R^2$ is the share of total variance explained, not an accuracy rate and not a percentage of the mean. Adjusted $R^2$ is lower whenever $p>1$.",
      level: "basic"
    },
    {
      q: "MAPE is a poor choice when",
      options: [
        "all targets are large positive numbers",
        "some targets are zero or very close to zero",
        "the model is fitted by least squares",
        "the test set is small"
      ],
      answer: 1,
      explain: "MAPE divides by each target, so near-zero values make individual terms explode or become undefined. Large positive targets are the case where it behaves well.",
      level: "intermediate"
    },
    {
      q: "Adding a useless feature to a regression gives $R^2$ rising from $0.80$ to $0.808$ with $n=20$. Adjusted $R^2$",
      options: [
        "also rises, from $0.789$ to $0.796$",
        "falls, from $0.789$ to $0.785$",
        "stays exactly the same",
        "becomes undefined"
      ],
      answer: 1,
      explain: "Adjusted $R^2=1-\\frac{\\mathrm{SSE}/(n-p)}{\\mathrm{SST}/(n-1)}$. Going from $p=2$ to $p=3$ shrinks the divisor $n-p$ from $18$ to $17$, and the small SSE reduction does not compensate, so adjusted $R^2$ drops.",
      level: "advanced"
    },
    {
      q: "Explained variance score is larger than $R^2$ exactly when",
      options: [
        "the model has more than one feature",
        "the residuals have a non-zero mean",
        "the test set is larger than the training set",
        "the target is normally distributed"
      ],
      answer: 1,
      explain: "$\\mathrm{EV}=R^2+\\bar{e}^2/\\mathrm{Var}(y)$, so the gap is the squared mean residual. Explained variance removes the residual mean first and therefore ignores a constant bias that $R^2$ penalises.",
      level: "advanced"
    },
    {
      q: "Which pair of metrics, compared together, is most useful for detecting that a model's residuals are biased?",
      options: [
        "MSE and RMSE",
        "MAE and MAPE",
        "$R^2$ and explained variance",
        "MSE and SST"
      ],
      answer: 2,
      explain: "Their difference equals $\\bar{e}^2/\\mathrm{Var}(y)$, which is zero for unbiased residuals and positive otherwise. MSE and RMSE are deterministically related, and MAE with MAPE says nothing about the mean of the residuals.",
      level: "advanced"
    }
  ],
  formulas: [
    {
      name: "Mean squared error and RMSE",
      tex: "\\mathrm{MSE}=\\frac{1}{n}\\sum_{i=1}^{n}(y_i-\\hat{y}_i)^2,\\qquad\\mathrm{RMSE}=\\sqrt{\\mathrm{MSE}}",
      vars: "n = number of predictions, y_i = observed value, y-hat_i = predicted value",
      when: "Squared-error evaluation and the least-squares objective; RMSE restores the target's units.",
      topic: "m2-05"
    },
    {
      name: "Mean absolute error",
      tex: "\\mathrm{MAE}=\\frac{1}{n}\\sum_{i=1}^{n}\\lvert y_i-\\hat{y}_i\\rvert",
      vars: "Same symbols as above; linear rather than quadratic weighting",
      when: "Reporting a typical error size; robust to outliers but not differentiable at zero.",
      topic: "m2-05"
    },
    {
      name: "Mean absolute percentage error",
      tex: "\\mathrm{MAPE}=\\frac{100\\%}{n}\\sum_{i=1}^{n}\\left\\lvert\\frac{y_i-\\hat{y}_i}{y_i}\\right\\rvert",
      vars: "Requires y_i not equal to zero",
      when: "Comparing across series with different scales; unsafe when targets can approach zero.",
      topic: "m2-05"
    },
    {
      name: "Coefficient of determination",
      tex: "R^2=1-\\frac{\\mathrm{SSE}}{\\mathrm{SST}}=1-\\frac{\\sum_i(y_i-\\hat{y}_i)^2}{\\sum_i(y_i-\\bar{y})^2}",
      vars: "SSE = residual sum of squares, SST = total sum of squares, y-bar = mean of the target",
      when: "Comparing models on the same data with the same target; needs an intercept for the usual interpretation.",
      topic: "m2-05"
    },
    {
      name: "Adjusted R-squared",
      tex: "R^2_{\\text{adj}}=1-\\frac{\\mathrm{SSE}/(n-p)}{\\mathrm{SST}/(n-1)}=1-\\big(1-R^2\\big)\\frac{n-1}{n-p}",
      vars: "p = number of estimated parameters including the intercept, n = number of observations",
      when: "Comparing models with different numbers of features; penalises each extra parameter.",
      topic: "m2-05"
    },
    {
      name: "Explained variance score",
      tex: "\\mathrm{EV}=1-\\frac{\\mathrm{Var}(y-\\hat{y})}{\\mathrm{Var}(y)}=R^2+\\frac{\\bar{e}^2}{\\mathrm{Var}(y)}",
      vars: "e-bar = mean residual, Var = sample variance",
      when: "Variance-accounted-for evaluation; equals R-squared when residuals are zero-mean.",
      topic: "m2-05"
    }
  ]
}
);
