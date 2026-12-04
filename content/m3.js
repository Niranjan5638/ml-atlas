/* Module 3 — Unsupervised Learning / Clustering */
window.MPML_CONTENT = window.MPML_CONTENT || [];
window.MPML_CONTENT.push(
{
  id: "m3-01",
  module: 3,
  moduleTitle: "Unsupervised Learning",
  title: "Introduction to Unsupervised Learning",
  subtitle: "Finding structure in data that carries no labels",
  order: 1,
  summary: "Unsupervised learning discovers structure in unlabelled data through clustering, dimensionality reduction and density estimation, and is judged by internal validation rather than accuracy.",
  tags: ["unsupervised", "structure discovery", "density estimation", "labels"],
  viz: null,
  body: String.raw`
<p class="lead">In supervised learning somebody has already written the answer next to every row. In unsupervised
learning nobody has. The algorithm receives only the inputs and must report what it finds — groups, directions
of variation, a probability model, or the handful of rows that do not belong.</p>

<h2>Conceptual Foundation</h2>

<h3>Definition</h3>
<p>Unsupervised learning is the branch of machine learning that takes a sample of unlabelled observations
$D=\{x_1,x_2,\dots,x_n\}$ with $x_i \in \mathbb{R}^d$ and estimates some structure $S$ of the unknown
distribution $P(X)$ that generated them, without any target variable $y$. Formally, an unsupervised method
returns a mapping or a model, for example a partition $C:\{1,\dots,n\}\to\{1,\dots,k\}$, a projection
$f:\mathbb{R}^d\to\mathbb{R}^m$ with $m<d$, or a density estimate $\hat{p}(x)$.</p>
<p>The defining feature is not the algorithm but the information available: no $y_i$ is ever supplied, so
there is no loss function that compares a prediction with a correct answer. Everything the method learns
must come from the geometry of the inputs themselves — how close they are, how they co-vary, how densely
they sit in space.</p>

<h3>Why unlabelled data matters</h3>
<p>Three practical arguments make unsupervised learning central rather than optional.</p>
<ul>
<li><strong>Labels are expensive, data is cheap.</strong> A radiologist's time to label one scan, a
translator's time to align one sentence pair, or an analyst's time to tag one transaction is a real cost,
and it grows linearly with $n$. Raw measurements — clicks, sensor readings, UPI transaction logs, satellite
pixels — are produced continuously at almost no marginal cost. In most organisations the ratio of unlabelled
to labelled records is enormous, and unsupervised methods are the only ones that can use the larger part.</li>
<li><strong>Some structure has no label vocabulary yet.</strong> If a bank wants to know what kinds of
customers it actually has, there is no column in any table that says "segment 7". The taxonomy has to be
discovered before it can be named. Clustering produces the vocabulary; humans then attach meaning to it.</li>
<li><strong>Unsupervised structure improves supervised work.</strong> Standardising features, removing
near-duplicate columns with PCA, and stratifying a training set by cluster are routine preprocessing steps
that make a downstream classifier cheaper and more stable. Unsupervised learning also underpins the
self-supervised pretraining that modern language and vision models rely on.</li>
</ul>

<h3>Structure discovery: the four things one can look for</h3>
<p>Almost every unsupervised task reduces to one of a small number of structural questions.</p>
<ul>
<li><strong>Grouping.</strong> Are the points organised into subgroups that are internally similar and
externally distinct? This is clustering.</li>
<li><strong>Compression of the description.</strong> Do the $d$ measured features really vary along only a
few directions, so that most columns are nearly redundant? This is dimensionality reduction and latent
factor modelling.</li>
<li><strong>Co-occurrence.</strong> Which values appear together far more often than chance would explain?
This is association rule mining, the unsupervised counterpart of "if this, then that".</li>
<li><strong>Rarity.</strong> Which observations are so unlike the bulk that they are better explained as
errors, fraud, or genuinely new phenomena? This is anomaly and novelty detection.</li>
</ul>

<h3>Density estimation as the unifying view</h3>
<p>All four questions can be phrased as questions about the density $p(x)$. If you know $p(x)$, then a
cluster is a local maximum (a mode) of the density, an outlier is a point in a region of very low density, a
redundant feature is one that does not change the density much when removed, and a dimension that matters is
one along which the density varies sharply. This is why density estimation is treated as the theoretical
core of the field and why methods as different as k-means, Gaussian mixtures and DBSCAN can all be read as
crude or refined density models.</p>
<div class="callout tip"><p class="c-title">Intuition</p><p>A density model answers "how surprising is this
point?". Clustering answers "which neighbourhood does it live in?". Dimensionality reduction answers "which
directions do I need to describe the neighbourhood?". They are three views of the same landscape.</p></div>

<h3>The three main families</h3>
<p>Textbooks usually divide the field into three families, with the remaining tasks built on top of them.</p>
<ol>
<li><strong>Clustering</strong> — partition, hierarchy or density-connected groups. Methods: k-means,
k-medoids, hierarchical agglomerative clustering, DBSCAN, OPTICS, Gaussian mixture models, spectral
clustering, self-organising maps.</li>
<li><strong>Dimensionality reduction</strong> — a lower-dimensional representation that preserves what
matters. Methods: PCA, truncated SVD, factor analysis, classical multidimensional scaling, t-SNE, UMAP,
autoencoders, non-negative matrix factorisation.</li>
<li><strong>Density estimation</strong> — an explicit model of $p(x)$. Methods: histograms, kernel density
estimation, Gaussian mixture models fitted by EM, normalising flows.</li>
</ol>
<p>Association rule mining and anomaly detection are usually described as separate task families that reuse
the machinery above: a rule miner counts co-occurrences, and an anomaly detector estimates a density and
flags the low-probability tail.</p>

<h3>Why evaluation is genuinely difficult</h3>
<p>In supervised learning a held-out test set settles the argument: either the predictions match the labels
or they do not. Unsupervised learning has no such referee, and this is the single most under-appreciated
difficulty of the field.</p>
<ul>
<li><strong>There is no unique correct answer.</strong> The same dataset can be legitimately described by
two clusters, by five clusters, or by a continuous manifold. Which is "right" depends on the question being
asked, not on the data alone.</li>
<li><strong>Internal indices are proxies.</strong> A silhouette score or Davies–Bouldin index measures
compactness and separation under a particular distance. It will happily prefer a geometrically tidy
partition that is commercially useless.</li>
<li><strong>Objective functions can always be improved by cheating.</strong> Within-cluster sum of squares
decreases monotonically as $k$ grows and reaches zero when every point is its own cluster. The objective
alone cannot choose the number of groups.</li>
<li><strong>Stability is a practical substitute.</strong> If a clustering is reproduced on bootstrap
resamples and under small perturbations of the features, it is more likely to be real structure than an
artefact of one particular random seed.</li>
<li><strong>Human and domain validation remains necessary.</strong> In practice a clustering is accepted
when the groups correspond to something an expert can name and act on.</li>
</ul>

<h3>Applications</h3>
<ul>
<li><strong>Customer segmentation</strong> in retail and telecom: group users by usage and spend so that
marketing can target each group differently.</li>
<li><strong>Fraud and anomaly screening</strong>: flag UPI or card transactions whose density under a model
of normal behaviour is very low.</li>
<li><strong>Document and topic grouping</strong>: cluster news articles or support tickets by TF-IDF or
embedding similarity.</li>
<li><strong>Genomics</strong>: cluster genes with similar expression profiles across conditions.</li>
<li><strong>Image colour quantisation and compression</strong>: k-means on pixel colours to reduce an image
to $k$ colours.</li>
<li><strong>Recommendation</strong>: latent factor models of a user-item matrix, matrix factorisation, and
item co-occurrence rules.</li>
<li><strong>Preprocessing</strong>: PCA whitening, feature de-duplication and cluster-stratified sampling
before a supervised model is trained.</li>
</ul>

<h3>A concrete example</h3>
<p>An online store records, for each of five customers, two summary features: average monthly spend (in
hundreds of rupees) and number of orders per month. The rows are
$(2,3)$, $(3,3)$, $(8,7)$, $(9,7)$, $(2,4)$. Nothing is labelled. A proximity matrix shows that the first,
second and fifth customers are all within distance $\approx 1$ of one another while the third and fourth are
about $7.2$ away from them. A clustering method will therefore return two groups, and a human can then look
at the group means — roughly ₹250 with three orders a month, and roughly ₹850 with seven — and name them
"occasional buyers" and "frequent buyers". The algorithm found the split; the human supplied the meaning.
Notice that no step in that story required a target column.</p>

<h3>Connections to other parts of machine learning</h3>
<p>Unsupervised ideas are not a separate island. PCA is the eigen-decomposition of the covariance matrix and
therefore a linear-algebra result; k-means is the hard-assignment limit of a Gaussian mixture model with
equal spherical covariances, which is fitted by expectation–maximisation; the k-means objective is exactly
the within-cluster sum of squares that also appears inside many supervised objectives as a regulariser;
autoencoders are nonlinear PCA trained by backpropagation; and semi-supervised learning is the deliberate
mixture of a small labelled set with a large unlabelled one. Understanding one family therefore pays off
across the others.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$n$</td><td>number of observations (rows)</td></tr>
<tr><td>$d$</td><td>number of features (dimensions)</td></tr>
<tr><td>$x_i \in \mathbb{R}^d$</td><td>the $i$-th observation, a row vector</td></tr>
<tr><td>$X \in \mathbb{R}^{n\times d}$</td><td>the design matrix with rows $x_i$</td></tr>
<tr><td>$k$ or $m$</td><td>number of clusters, or reduced dimension</td></tr>
<tr><td>$C_j$</td><td>the set of indices belonging to cluster $j$</td></tr>
<tr><td>$\mu_j$</td><td>centre (centroid) of cluster $j$</td></tr>
<tr><td>$p(x)$</td><td>probability density of the data-generating process</td></tr>
<tr><td>$K(\cdot)$</td><td>kernel function, for density estimation</td></tr>
<tr><td>$h$</td><td>kernel bandwidth</td></tr>
</tbody>
</table>

<h3>The clustering objective</h3>
<p>The most common formal statement of clustering is the minimisation of the within-cluster sum of squares
over all partitions into $k$ non-empty groups:</p>
$$J(C)=\sum_{j=1}^{k}\sum_{i\in C_j}\lVert x_i-\mu_j\rVert^2,\qquad \mu_j=\frac{1}{|C_j|}\sum_{i\in C_j}x_i$$
<p>This is a combinatorial objective: the number of ways to split $n$ points into $k$ non-empty groups is the
Stirling number of the second kind, which for $n=20$ and $k=4$ already exceeds $4.5\times10^{10}$. Any
practical algorithm therefore settles for a local optimum reached by alternating optimisation.</p>

<h3>Dimensionality reduction objective</h3>
<p>Given an orthonormal projector built from $W\in\mathbb{R}^{d\times m}$ with $W^{\top}W=I_m$, the
reconstruction error of projecting and back-projecting is</p>
$$\min_{W}\ \sum_{i=1}^{n}\big\lVert x_i-WW^{\top}x_i\big\rVert^{2}\quad\text{subject to}\quad W^{\top}W=I_m$$
<p>By the Eckart–Young theorem the minimiser is the matrix whose columns are the $m$ leading eigenvectors of
the sample covariance, which is exactly what PCA computes. The fraction of variance retained is
$\sum_{l=1}^{m}\lambda_l \big/ \sum_{l=1}^{d}\lambda_l$.</p>

<h3>Density estimation</h3>
<p>The kernel density estimate places a small bump at every observation and averages them:</p>
$$\hat{p}_h(x)=\frac{1}{n h^{d}}\sum_{i=1}^{n}K\!\left(\frac{x-x_i}{h}\right)$$
<p>where $K$ integrates to one, is non-negative and is usually symmetric. The bandwidth $h$ controls the
bias–variance trade-off: small $h$ gives a spiky, high-variance estimate, large $h$ over-smooths and hides
real modes.</p>

<h3>Mixture models and the likelihood</h3>
<p>A mixture model writes the density as a convex combination of component densities,</p>
$$p(x)=\sum_{j=1}^{k}\pi_j\,p_j(x),\qquad \pi_j\ge 0,\quad \sum_{j=1}^{k}\pi_j=1$$
<p>and the model is fitted by maximising the log-likelihood of the observed data:</p>
$$\ell(\theta)=\sum_{i=1}^{n}\log\left(\sum_{j=1}^{k}\pi_j\,p_j(x_i\mid\theta_j)\right)$$
<p>Because the inner sum sits inside the logarithm, the derivative does not decompose and no closed form
exists. The standard fix is to introduce a latent assignment variable $z_i$ and iterate two steps
(expectation–maximisation), which is precisely the soft version of the alternating scheme used by k-means.</p>

<h3>Identifiability: what can and cannot be recovered</h3>
<p>Unsupervised models are typically not identifiable without extra conventions.</p>
<ul>
<li><strong>Label switching.</strong> A mixture with parameters $(\pi_1,\mu_1)$ and $(\pi_2,\mu_2)$ has
exactly the same likelihood as the version with the two components swapped. Cluster numbers are arbitrary
and must not be compared across runs.</li>
<li><strong>Rotation and sign.</strong> Principal components are defined only up to an orthogonal rotation
within the retained subspace and a sign flip per component. Two correct PCA implementations can return
$W$ and $-W$.</li>
<li><strong>Scale.</strong> Distances — and therefore clusters — depend on feature units. Standardising
features changes the answer, so scaling is part of the model specification, not cosmetic preprocessing.</li>
<li><strong>Number of groups.</strong> $k$ is a hyperparameter, not an output, unless a model-selection
criterion or a non-parametric method such as DBSCAN is used.</li>
</ul>

<h3>Assumptions and limitations of the formulation</h3>
<p>Every objective above encodes an assumption. The sum-of-squares objective assumes roughly spherical,
similar-sized groups and is dominated by large distances, so a single far-away point can pull a centroid.
Kernel density estimation assumes a smooth density and a single global bandwidth. The mixture likelihood
assumes the parametric family is correct. None of these assumptions can be tested against labels, so they
must be examined by residual diagnostics, plots, and stability checks.</p>

<h2>Algorithm and Working</h2>
<p>Although the algorithms differ, an unsupervised project follows a fairly stable pipeline.</p>
<div class="steps"><ol>
<li><strong>State the question.</strong> Decide whether the deliverable is a grouping, a compact
representation, a set of rules, or a ranked list of suspicious records. The choice fixes the family.</li>
<li><strong>Prepare features.</strong> Clean, impute, and — for any distance-based method — standardise or
otherwise scale. Decide how to encode categorical variables; one-hot encoding changes distances.</li>
<li><strong>Choose a representation and a distance.</strong> Euclidean distance on standardised numeric
features, cosine on text embeddings, Jaccard on binary baskets.</li>
<li><strong>Fit the model</strong> for a range of hyperparameters ($k$, $\varepsilon$, bandwidth,
dimensionality).</li>
<li><strong>Validate internally</strong> with a cohesion–separation index, and externally with stability
under resampling.</li>
<li><strong>Interpret and name</strong> the groups or components with domain experts, using per-cluster
feature profiles.</li>
<li><strong>Deploy and monitor</strong>: recompute the model periodically, because the structure of live data
drifts.</li>
</ol></div>

<pre><code class="lang-text">PROCEDURE unsupervised_pipeline(X, family, hyperparameters)
  1  Xs <- standardise(X)                       // zero mean, unit variance per column
  2  if family = clustering then
  3      for each candidate k in hyperparameters do
  4          model[k] <- fit_clustering(Xs, k)
  5          score[k] <- internal_index(Xs, model[k].labels)
  6      choose k by the index plus a stability check
  7  if family = dimensionality_reduction then
  8      W <- leading eigenvectors of covariance(Xs)
  9      Z <- Xs * W                             // the n by m representation
 10  if family = density then
 11      choose bandwidth h by cross-validated likelihood
 12      return the fitted density estimate
 13  return model, labels or Z, and diagnostics</code></pre>

<h3>Cost profile of the main methods</h3>
<table class="tbl">
<thead><tr><th>Method</th><th>Time</th><th>Space</th><th>Needs $k$?</th></tr></thead>
<tbody>
<tr><td>k-means (Lloyd)</td><td>$O(nkd)$ per iteration, $O(nkdT)$ total</td><td>$O(nd+nk)$</td><td>yes</td></tr>
<tr><td>Hierarchical (agglomerative, naive)</td><td>$O(n^{3})$</td><td>$O(n^{2})$</td><td>no, cut later</td></tr>
<tr><td>DBSCAN</td><td>$O(n\log n)$ with a spatial index, $O(n^{2})$ without</td><td>$O(n)$ to $O(n^{2})$</td><td>no</td></tr>
<tr><td>PCA (full SVD)</td><td>$O(nd\min(n,d))$</td><td>$O(nd)$</td><td>no</td></tr>
<tr><td>Kernel density estimate</td><td>$O(nd)$ per query point</td><td>$O(n)$</td><td>no</td></tr>
</tbody>
</table>

<h3>Hyperparameters and how to choose them</h3>
<ul>
<li><strong>Number of clusters $k$</strong>: elbow on the objective, silhouette or gap statistic, or a
domain-driven range. Never trust a single criterion.</li>
<li><strong>Density radius $\varepsilon$ and minimum points</strong>: read $\varepsilon$ off the knee of the
sorted $k$-distance plot and set the minimum count from the smallest group you would consider real.</li>
<li><strong>Reduced dimension $m$</strong>: cumulative explained variance of 90–95% for compression, or 2–3
for visualisation.</li>
<li><strong>Bandwidth $h$</strong>: Silverman's rule of thumb as a starting point, then cross-validated
log-likelihood.</li>
</ul>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Uses data that supervised methods must discard, at essentially zero labelling cost.</li>
<li>Can surface structure nobody thought to ask about — new segments, new failure modes, new topics.</li>
<li>Usually fast to train and easy to explain at the level of "these records resemble each other".</li>
<li>Excellent as preprocessing: denoising, compression, feature construction and stratification.</li>
<li>Provides a sanity check on the data itself — unexpected clusters often reveal a pipeline bug such as a
unit change or a duplicated feed.</li>
</ul>
<h3>Disadvantages</h3>
<ul>
<li>No ground truth, so quality is judged by proxies and by expert opinion; the evaluation is soft.</li>
<li>Results depend strongly on feature scaling, distance choice and hyperparameters, and small changes can
produce very different groupings.</li>
<li>Cluster labels are arbitrary and unstable across runs and seeds.</li>
<li>Many objectives are NP-hard in general and are solved by local search, so the answer is a local optimum.</li>
<li>Interpretation is manual work that cannot be automated away.</li>
</ul>
<h3>Assumptions and failure cases</h3>
<ul>
<li>That "similar" means something — that the chosen distance captures the domain notion of closeness. With
mixed types or correlated features it often does not.</li>
<li>That the structure is stable in the population, not an artefact of a small sample.</li>
<li>That the number of groups is small relative to $n$; with $n=40$ and $k=8$ the groups are noise.</li>
<li>That features are on comparable scales; otherwise one column dominates every distance.</li>
</ul>
<h3>When to use it, and when not to</h3>
<p>Use unsupervised learning when labels do not exist, are too expensive, or would bias the analysis towards
what you already expect. Use a supervised method instead when a target is available and the goal is
prediction: clustering is not a substitute for classification, and a cluster label is not a prediction.
For high-stakes decisions, an unsupervised flag should be treated as a candidate for review, not as a
verdict.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — proximity matrix of four unlabelled customers</p>
<p><strong>Given.</strong> Four customers described by (monthly spend in hundreds of rupees, orders per
month): $x_1=(2,3)$, $x_2=(3,3)$, $x_3=(8,7)$, $x_4=(9,7)$.</p>
<p><strong>Find.</strong> The full Euclidean distance matrix and the natural grouping it suggests.</p>
<p><strong>Formula.</strong> $d(a,b)=\sqrt{(a_1-b_1)^2+(a_2-b_2)^2}$.</p>
<p><strong>Step 1.</strong> Compute the six distinct pairs.
$d(1,2)=\sqrt{(2-3)^2+0^2}=\sqrt{1}=1.000$.
$d(1,3)=\sqrt{(-6)^2+(-4)^2}=\sqrt{36+16}=\sqrt{52}=7.211$.
$d(1,4)=\sqrt{(-7)^2+(-4)^2}=\sqrt{49+16}=\sqrt{65}=8.062$.</p>
<p><strong>Step 2.</strong> $d(2,3)=\sqrt{(-5)^2+(-4)^2}=\sqrt{25+16}=\sqrt{41}=6.403$.
$d(2,4)=\sqrt{(-6)^2+(-4)^2}=\sqrt{36+16}=7.211$.
$d(3,4)=\sqrt{(-1)^2+0^2}=1.000$.</p>
<p><strong>Step 3.</strong> Assemble the symmetric matrix (diagonal zero):
$\begin{pmatrix}0\&1.000\&7.211\&8.062\\1.000\&0\&6.403\&7.211\\7.211\&6.403\&0\&1.000\\8.062\&7.211\&1.000\&0\end{pmatrix}$.</p>
<p><strong>Answer.</strong> The two smallest off-diagonal entries are $d(1,2)=1.000$ and $d(3,4)=1.000$,
while every cross-pair distance is above $6.4$. The natural grouping is $\{x_1,x_2\}$ and $\{x_3,x_4\}$ —
a gap of more than six units separates the groups.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting that distances depend on units: measured in
rupees rather than hundreds of rupees, the spend coordinate would dominate and the groups would look far
more separated than they really are.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — kernel density estimate at a single point</p>
<p><strong>Given.</strong> Three observations $x=(1,2,4)$ in one dimension. Use a Gaussian kernel
$K(u)=\frac{1}{\sqrt{2\pi}}e^{-u^2/2}$ with bandwidth $h=1$. Evaluate $\hat{p}_h$ at $x_0=2$.</p>
<p><strong>Find.</strong> $\hat{p}_1(2)$.</p>
<p><strong>Formula.</strong> $\hat{p}_h(x_0)=\frac{1}{nh}\sum_{i=1}^{n}K\!\left(\frac{x_0-x_i}{h}\right)$.</p>
<p><strong>Step 1.</strong> Standardised offsets $u_i=(x_0-x_i)/h$: $u_1=(2-1)/1=1$, $u_2=0$,
$u_3=(2-4)/1=-2$.</p>
<p><strong>Step 2.</strong> Kernel values with $1/\sqrt{2\pi}=0.39894$:
$K(1)=0.39894\times e^{-0.5}=0.39894\times0.60653=0.24197$;
$K(0)=0.39894\times1=0.39894$;
$K(-2)=0.39894\times e^{-2}=0.39894\times0.13534=0.05399$.</p>
<p><strong>Step 3.</strong> Sum the contributions: $0.24197+0.39894+0.05399=0.69490$.</p>
<p><strong>Step 4.</strong> Divide by $nh=3\times1=3$: $\hat{p}_1(2)=0.69490/3=0.23163$.</p>
<p><strong>Answer.</strong> $\hat{p}_1(2)\approx0.232$ per unit. The same computation at $x_0=8$ gives
$K(7)\approx0$, $K(6)\approx0$, $K(4)=0.39894e^{-8}=1.34\times10^{-4}$, hence
$\hat{p}_1(8)\approx4.5\times10^{-5}$ — nearly two thousand times smaller. That ratio is exactly the kind of
quantity an anomaly detector thresholds.</p>
<p class="p-note"><strong>Common mistake.</strong> Dividing by $n$ only. The factor $1/h$ matters: a wider
kernel flattens the estimate, and omitting $1/h$ would break the requirement that the density integrates
to one.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — responsibilities of a two-component mixture</p>
<p><strong>Given.</strong> A one-dimensional two-component Gaussian mixture with $\pi_1=\pi_2=0.5$,
$\mu_1=1$, $\mu_2=4$, $\sigma_1=\sigma_2=1$. A new observation $x_0=3$.</p>
<p><strong>Find.</strong> The posterior responsibility of each component, that is the soft cluster
assignment.</p>
<p><strong>Formula.</strong> $r_j=\dfrac{\pi_j\,\mathcal{N}(x_0\mid\mu_j,\sigma_j^2)}{\sum_{l}\pi_l\,\mathcal{N}(x_0\mid\mu_l,\sigma_l^2)}$.</p>
<p><strong>Step 1.</strong> Component densities without the mixing weight:
$\mathcal{N}(3\mid1,1)=\frac{1}{\sqrt{2\pi}}e^{-(3-1)^2/2}=0.39894\times e^{-2}=0.39894\times0.13534=0.05399$.
$\mathcal{N}(3\mid4,1)=0.39894\times e^{-(3-4)^2/2}=0.39894\times0.60653=0.24197$.</p>
<p><strong>Step 2.</strong> Multiply by the mixing weights:
$\pi_1p_1=0.5\times0.05399=0.02700$ and $\pi_2p_2=0.5\times0.24197=0.12099$.</p>
<p><strong>Step 3.</strong> Normalise by the total $0.02700+0.12099=0.14799$:
$r_1=0.02700/0.14799=0.1824$ and $r_2=0.12099/0.14799=0.8176$.</p>
<p><strong>Answer.</strong> $r_1\approx0.18$, $r_2\approx0.82$. The point is assigned softly, mostly to
component 2. It lies at distance $2$ from $\mu_1$ and distance $1$ from $\mu_2$, and the ratio of the
densities is $e^{-2}/e^{-0.5}=e^{-1.5}\approx0.223$, which is exactly the odds $0.1824/0.8176=0.223$ — the
responsibility is the density ratio expressed as a probability. A hard method such as k-means would give the
same winner but with $r=(0,1)$, discarding the information that the point is genuinely ambiguous.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting the mixing weights $\pi_j$ before normalising,
or comparing raw densities across components with different $\sigma_j$ without the $1/\sigma$ factor.</p>
</div>

<h2>Python Implementation</h2>
<p>The classic unsupervised workhorse is PCA. The block below computes it from first principles — standardise,
form the covariance matrix, take its eigen-decomposition — which makes the connection between "explained
variance" and eigenvalues explicit.</p>

<pre><code class="lang-python">import numpy as np

# Rows: five customers, columns: (monthly spend in hundreds, orders per month, visits per month)
X = np.array([[2.0, 3.0, 9.0],
              [3.0, 3.0, 8.0],
              [8.0, 7.0, 4.0],
              [9.0, 7.0, 5.0],
              [2.0, 4.0, 10.0]])

# 1. Standardise: unsupervised distances are meaningless without comparable units.
mu = X.mean(axis=0)
sd = X.std(axis=0, ddof=0)
Z = (X - mu) / sd

# 2. Covariance matrix of the standardised data (ddof=0 so that the divisor is n).
C = (Z.T @ Z) / Z.shape[0]

# 3. Eigen-decomposition of a symmetric matrix.
eigvals, eigvecs = np.linalg.eigh(C)        # ascending order
order = np.argsort(eigvals)[::-1]           # descending
eigvals, eigvecs = eigvals[order], eigvecs[:, order]

print("eigenvalues        :", np.round(eigvals, 4))
print("explained variance :", np.round(eigvals / eigvals.sum(), 4))
print("cumulative         :", np.round(np.cumsum(eigvals) / eigvals.sum(), 4))

# 4. Project onto the first two components.
W = eigvecs[:, :2]
P = Z @ W
print("projected points   :")
print(np.round(P, 3))</code></pre>
<p>The important lines are steps 1 to 3. Standardising first is not optional: without it the column with the
largest variance owns the first component. <code>np.linalg.eigh</code> is used rather than <code>eig</code>
because a covariance matrix is symmetric, which guarantees real eigenvalues and orthogonal eigenvectors, and
because <code>eigh</code> is faster and numerically safer. The printed eigenvalues are the variances along
the principal axes in standardised units; for this data the first two components together retain the large
majority of the total variance, and the third is small, meaning the three original features are nearly
redundant. The projected matrix <code>P</code> has shape $5\times2$ and is the compressed representation you
would cluster or plot.</p>

<p>The scikit-learn version is a three-line call that performs the same computation via singular value
decomposition and additionally gives you the scores and the reconstruction.</p>

<pre><code class="lang-python">import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

X = np.array([[2.0, 3.0, 9.0],
              [3.0, 3.0, 8.0],
              [8.0, 7.0, 4.0],
              [9.0, 7.0, 5.0],
              [2.0, 4.0, 10.0]])

Z = StandardScaler().fit_transform(X)
pca = PCA(n_components=2, random_state=0).fit(Z)

print("explained variance ratio:", np.round(pca.explained_variance_ratio_, 4))
print("cumulative             :", np.round(np.cumsum(pca.explained_variance_ratio_), 4))
print("components (loadings)  :")
print(np.round(pca.components_, 3))
print("scores                 :")
print(np.round(pca.transform(Z), 3))
print("reconstruction error   :", round(pca.inverse_transform(pca.transform(Z)).__sub__(Z).var(), 6))</code></pre>
<p><code>explained_variance_ratio_</code> matches the eigenvalue fractions printed by the hand-written code,
up to sign conventions on the components — a sign flip on a whole component is not an error, because the
subspace is what is identified, not the direction. <code>components_</code> holds the loadings: each row
tells you how much of each original standardised feature goes into that principal axis, so a large positive
loading on both "spend" and "orders" indicates that this axis is essentially a "customer value" factor.
The scores matrix is what you feed to a clustering algorithm when you want to cluster in a denoised,
lower-dimensional space.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Aspect</th><th>Unsupervised</th><th>Supervised</th><th>Reinforcement</th></tr></thead>
<tbody>
<tr><td>Input</td><td>features only</td><td>features plus targets</td><td>states, actions, rewards</td></tr>
<tr><td>Signal used</td><td>geometry, co-variation, density</td><td>prediction error against $y$</td><td>delayed scalar reward</td></tr>
<tr><td>Typical output</td><td>groups, components, rules, densities</td><td>a prediction function</td><td>a policy</td></tr>
<tr><td>Evaluation</td><td>internal indices, stability, expert review</td><td>held-out accuracy, AUC, RMSE</td><td>cumulative return</td></tr>
<tr><td>Cost of data</td><td>low, unlabelled data is abundant</td><td>high, labelling dominates</td><td>high, needs interaction</td></tr>
<tr><td>Main risk</td><td>plausible but meaningless structure</td><td>overfitting to the labelled sample</td><td>unsafe exploration</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>1. Why can unsupervised learning not report an accuracy?</strong> Because there is no $y$ to
compare against. Quality is reported through internal indices (cohesion and separation), stability under
resampling, and domain validation.</p>
<p><strong>2. Name the three main families.</strong> Clustering, dimensionality reduction, and density
estimation; association rules and anomaly detection are task families built on them.</p>
<p><strong>3. What does a cluster mean geometrically?</strong> A region of relatively high density separated
from other such regions by regions of lower density — equivalently, a local mode of $p(x)$.</p>
<p><strong>4. Why must features be scaled?</strong> Every distance-based method mixes dimensions additively;
an unscaled column with a large range dominates the sum and therefore the result.</p>
<p><strong>5. Is the within-cluster sum of squares a good way to choose $k$?</strong> No. It decreases
monotonically in $k$ and reaches zero at $k=n$; only the shape of its curve (the elbow) or an external
criterion such as silhouette can suggest $k$.</p>

<h3>Long-answer questions (outline)</h3>
<p><strong>1. "Unsupervised learning is structure discovery, not prediction." Discuss.</strong> Define the
setting and the missing $y$; describe the four structural questions; explain density estimation as the
unifying object; show how the objectives differ from empirical risk minimisation; close with the evaluation
difficulty and the practical substitutes (stability, expert review).</p>
<p><strong>2. "Describe the full pipeline of an unsupervised project."</strong> Follow the seven steps:
question, features, distance, fit across hyperparameters, internal validation, interpretation, deployment and
monitoring. Give a concrete application and state the hyperparameters at each stage.</p>
<p><strong>3. "Explain why evaluation is the hardest part."</strong> Cover non-uniqueness, proxy indices,
degenerate optima of the objective, instability, and the need for domain validation.</p>

<h3>Derivation-based question</h3>
<p><strong>Show that the density estimate $\hat{p}_h$ integrates to one.</strong>
$\int \hat{p}_h(x)\,dx=\frac{1}{nh^d}\sum_i\int K\!\left(\frac{x-x_i}{h}\right)dx$. Substitute
$u=(x-x_i)/h$, so $dx=h^{d}du$, giving $\frac{1}{nh^{d}}\sum_i h^{d}\int K(u)\,du=\frac{1}{n}\sum_i 1=1$.
The same substitution explains the $1/h^{d}$ normaliser: it is exactly what keeps the total mass at one when
the kernel is stretched.</p>

<h3>Common misconceptions</h3>
<ul>
<li>"Unsupervised learning is just clustering." Clustering is one of three families; PCA and density
estimation are equally central.</li>
<li>"If the silhouette is high, the clustering is correct." It is high when the partition is geometrically
tidy under one distance — which may not be the structure that matters.</li>
<li>"More clusters means a better fit." More clusters always lowers the objective; that is a property of the
objective, not evidence of structure.</li>
<li>"Cluster numbers are meaningful." They are arbitrary labels and can permute between runs.</li>
<li>"Unsupervised results are objective because no human labelled anything." A human still chose the
features, the distance and the hyperparameters.</li>
</ul>
`,
  quiz: [
    {
      q: "Which of these is the defining property of unsupervised learning?",
      options: ["The dataset is small", "No target variable is supplied", "The model is always linear", "The data is always numeric"],
      answer: 1,
      explain: "The absence of a target (label) column is what makes learning unsupervised; size, linearity and data type are unrelated.",
      level: "basic"
    },
    {
      q: "Which trio is normally described as the three main families of unsupervised learning?",
      options: ["Clustering, dimensionality reduction, density estimation", "Classification, regression, ranking", "Bagging, boosting, stacking", "Value iteration, policy gradient, Q-learning"],
      answer: 0,
      explain: "The three families are clustering, dimensionality reduction and density estimation. The second option is supervised, the third is ensembling, the fourth is reinforcement learning.",
      level: "basic"
    },
    {
      q: "Why does the within-cluster sum of squares alone fail to choose the number of clusters?",
      options: ["It cannot be computed for $k>2$", "It decreases monotonically as $k$ grows and is zero at $k=n$", "It requires labels", "It is not invariant to rotation"],
      answer: 1,
      explain: "Adding centroids can only reduce the total squared distance, so the minimum is trivially at one point per cluster; only the shape of the curve is informative.",
      level: "intermediate"
    },
    {
      q: "A mixture model fitted twice with different seeds returns the same components with the group numbers swapped. This illustrates",
      options: ["Overfitting", "Label switching, a form of non-identifiability", "The curse of dimensionality", "A numerical bug"],
      answer: 1,
      explain: "The likelihood is invariant to permuting component labels, so cluster indices carry no meaning across runs.",
      level: "intermediate"
    },
    {
      q: "In kernel density estimation, increasing the bandwidth $h$ from $0.1$ to $5$ will",
      options: ["Produce a spikier estimate with more modes", "Over-smooth the estimate and hide real modes", "Have no effect if the kernel is Gaussian", "Guarantee a lower integrated squared error"],
      answer: 1,
      explain: "Large $h$ widens every kernel bump, lowering variance but raising bias, so genuine modes can merge. Small $h$ gives the spiky opposite failure.",
      level: "intermediate"
    },
    {
      q: "Which statement about the cost of unlabelled versus labelled data is correct?",
      options: ["Labelling cost grows with the number of records, while raw data collection has near-zero marginal cost", "Labelled data is cheaper because it is smaller", "Both cost the same per record", "Unlabelled data always needs more storage than labelled data"],
      answer: 0,
      explain: "Human labelling time scales linearly with $n$, whereas logs, sensors and clicks are produced continuously without manual effort — the practical reason unsupervised methods matter.",
      level: "basic"
    },
    {
      q: "Which is the best practical substitute for a test set when no labels exist?",
      options: ["Cross-validated accuracy", "Stability of the structure under resampling plus expert review", "Training loss", "The number of iterations until convergence"],
      answer: 1,
      explain: "Without labels there is no accuracy to cross-validate. Reproducibility of the structure across bootstrap samples, together with domain validation, is the standard substitute.",
      level: "advanced"
    }
  ],
  formulas: [
    {
      name: "Kernel density estimate",
      tex: "\\hat{p}_h(x)=\\frac{1}{n h^{d}}\\sum_{i=1}^{n}K\\!\\left(\\frac{x-x_i}{h}\\right)",
      vars: "n = observations, d = dimensions, h = bandwidth, K = kernel integrating to 1",
      when: "Non-parametric density estimation and anomaly scoring; h controls the bias-variance trade-off.",
      topic: "m3-01"
    },
    {
      name: "Mixture density",
      tex: "p(x)=\\sum_{j=1}^{k}\\pi_j\\,p_j(x),\\qquad \\sum_{j=1}^{k}\\pi_j=1",
      vars: "k = components, pi_j = mixing weight, p_j = component density",
      when: "Model-based clustering; k-means is the hard-assignment limit with equal spherical components.",
      topic: "m3-01"
    },
    {
      name: "Observed-data log-likelihood",
      tex: "\\ell(\\theta)=\\sum_{i=1}^{n}\\log\\left(\\sum_{j=1}^{k}\\pi_j\\,p_j(x_i\\mid\\theta_j)\\right)",
      vars: "theta = all component parameters, n = observations",
      when: "Fitting mixtures by EM; the inner sum inside the log is why no closed form exists.",
      topic: "m3-01"
    },
    {
      name: "PCA reconstruction objective",
      tex: "\\min_{W}\\sum_{i=1}^{n}\\lVert x_i-WW^{\\top}x_i\\rVert^{2}\\ \\ \\text{subject to}\\ W^{\\top}W=I_m",
      vars: "W = d-by-m orthonormal loading matrix, m = retained dimensions",
      when: "Linear dimensionality reduction; solved by the leading eigenvectors of the covariance matrix.",
      topic: "m3-01"
    },
    {
      name: "Variance retained by PCA",
      tex: "R(m)=\\frac{\\sum_{l=1}^{m}\\lambda_l}{\\sum_{l=1}^{d}\\lambda_l}",
      vars: "lambda_l = l-th eigenvalue of the covariance matrix in descending order",
      when: "Choosing the reduced dimension for a target of 90-95% retained variance.",
      topic: "m3-01"
    }
  ]
},

{
  id: "m3-02",
  module: 3,
  moduleTitle: "Unsupervised Learning",
  title: "Types of Unsupervised Learning",
  subtitle: "Clustering, dimensionality reduction, association rules, anomaly detection and density estimation",
  order: 2,
  summary: "A taxonomy of unsupervised tasks — clustering, dimensionality reduction, association rules, anomaly detection and density estimation — plus the four clustering families.",
  tags: ["taxonomy", "clustering families", "association rules", "anomaly detection", "dimensionality reduction"],
  viz: null,
  body: String.raw`
<p class="lead">"Unsupervised learning" is an umbrella, not a method. Five distinct tasks hide under it, and
choosing the wrong one is the most common way an unsupervised project fails before any code is written.</p>

<h2>Conceptual Foundation</h2>

<h3>The five task families</h3>
<p>Every unsupervised problem can be classified by the question it asks about the data. The questions are
different enough that the algorithms, the outputs and the evaluation criteria all change.</p>
<table class="tbl">
<thead><tr><th>Task</th><th>Question asked</th><th>Output</th><th>Representative methods</th></tr></thead>
<tbody>
<tr><td>Clustering</td><td>Which records belong together?</td><td>a partition or hierarchy of the rows</td><td>k-means, DBSCAN, OPTICS, agglomerative, GMM, spectral</td></tr>
<tr><td>Dimensionality reduction</td><td>Which few directions carry the variation?</td><td>a lower-dimensional representation of the rows</td><td>PCA, SVD, factor analysis, MDS, t-SNE, UMAP, autoencoders</td></tr>
<tr><td>Association rules</td><td>Which items co-occur more than chance?</td><td>rules with support, confidence and lift</td><td>Apriori, Eclat, FP-growth</td></tr>
<tr><td>Anomaly detection</td><td>Which records do not fit the pattern?</td><td>a score or a binary flag per record</td><td>z-score, Mahalanobis, LOF, Isolation Forest, one-class SVM</td></tr>
<tr><td>Density estimation</td><td>What is the probability of any given record?</td><td>a probability model $\hat{p}(x)$</td><td>histograms, kernel density estimation, Gaussian mixtures</td></tr>
</tbody>
</table>

<h3>Clustering</h3>
<p>Clustering groups rows so that members of a group are more similar to each other than to non-members. It
is the family this module spends most of its time on, and it has its own sub-taxonomy, described next.</p>

<h3>The four clustering sub-families</h3>
<p><strong>Partitional (flat) clustering</strong> cuts the data into $k$ non-overlapping groups in one shot.
Every point belongs to exactly one group, $k$ must be supplied or searched over, and the method optimises a
global criterion such as the within-cluster sum of squares. k-means and k-medoids are the standard examples.
Partitional methods are fast and scale well, but they assume the groups are roughly convex and comparable in
size, and they converge to a local optimum that depends on the initialisation.</p>
<p><strong>Hierarchical clustering</strong> builds a nested sequence of partitions — a tree — either bottom-up
(agglomerative: start with $n$ singleton clusters and merge the closest pair repeatedly) or top-down
(divisive: start with one cluster and split). The output is a dendrogram, and the number of groups is chosen
afterwards by cutting the tree at a height. No $k$ is needed up front, the result is deterministic given a
linkage rule, and any level of granularity can be inspected — but the cost is at least $O(n^{2})$ in memory
and typically $O(n^{3})$ in time, so it is limited to a few thousand rows.</p>
<p><strong>Density-based clustering</strong> defines a cluster as a connected region of high density separated
from other such regions by low-density space. It finds arbitrarily shaped groups, labels sparse points as
noise, and does not require $k$; DBSCAN and OPTICS are the canonical methods. The price is sensitivity to the
density parameters and difficulty when clusters of very different density coexist.</p>
<p><strong>Model-based clustering</strong> assumes the data were generated by a mixture of parametric
distributions and estimates the parameters by maximum likelihood, typically with expectation–maximisation.
A Gaussian mixture model with full covariance matrices can express ellipsoidal clusters of different sizes
and orientations, gives soft memberships (responsibilities) instead of hard labels, and provides a likelihood
that can be compared across models with BIC. The price is a stronger assumption and a slower fit.</p>
<div class="callout note"><p class="c-title">Note</p><p>Some texts add a fifth sub-family, grid-based
clustering (STING, CLIQUE), which partitions the feature space into cells rather than the rows. It is fast
because its cost depends on the number of cells, not on $n$, but it inherits the curse of dimensionality.</p></div>

<h3>Dimensionality reduction</h3>
<p>Dimensionality reduction replaces each row $x_i\in\mathbb{R}^{d}$ with a shorter vector
$z_i\in\mathbb{R}^{m}$, $m\ll d$, while keeping the information that matters. Two purposes dominate:
compression (denoising, faster downstream models, less storage) and visualisation ($m=2$ or $3$ so that a
human can look at the data).</p>
<ul>
<li><strong>Linear, variance-preserving</strong>: PCA and truncated SVD find orthogonal directions of maximum
variance; factor analysis adds an explicit noise model; non-negative matrix factorisation constrains both
factors to be non-negative, giving parts-based representations useful for text and spectra.</li>
<li><strong>Linear, distance-preserving</strong>: classical multidimensional scaling reproduces the pairwise
distances in the low-dimensional space.</li>
<li><strong>Nonlinear, neighbourhood-preserving</strong>: t-SNE and UMAP place neighbours close together in
two dimensions. They are excellent for exploratory plots and misleading if you read distances between distant
groups from them.</li>
<li><strong>Learned</strong>: autoencoders compress through a neural bottleneck trained to reconstruct the
input; the bottleneck activations are the representation.</li>
</ul>

<h3>Association rule mining</h3>
<p>Given a collection of transactions, each a set of items, an association rule is an implication
$A\Rightarrow B$ where $A$ and $B$ are disjoint item sets. Three numbers describe a rule: its
<em>support</em> (how often the antecedent and consequent appear together), its <em>confidence</em> (how
often the consequent follows the antecedent), and its <em>lift</em> (how much more often than independence
would predict). Apriori prunes the search using the fact that any superset of an infrequent itemset is also
infrequent; FP-growth avoids repeated database scans by building a compressed prefix tree. Typical uses are
market-basket analysis, cross-sell recommendation, web-page co-visitation and, in medicine, co-occurring
diagnosis codes.</p>

<h3>Anomaly detection</h3>
<p>Anomaly detection models "normal" and scores how far each record falls from it. Statistical approaches
assume a distribution and threshold a standardised deviation; distance-based approaches compare each point
with its $k$ nearest neighbours; density-based approaches such as LOF compare local density with the density
of the neighbourhood; isolation-based approaches (Isolation Forest) exploit the fact that anomalies are few
and different, so random splits isolate them in fewer steps; one-class SVM learns a boundary enclosing the
bulk of the data. All of these are unsupervised when only normal data — or a mixture with very few
anomalies — is available; when a reliable set of known anomalies exists, the problem becomes supervised and
should be treated as such.</p>

<h3>Density estimation</h3>
<p>Density estimation is the most general of the five because the other four can be derived from it. A
histogram bins the axis and counts; kernel density estimation smooths counts with a kernel; a Gaussian
mixture fits a small number of parametric bumps by maximum likelihood. Once $\hat{p}(x)$ exists, a cluster is
a mode, an anomaly is a low-density point, and a likelihood ratio between two fitted models tells you whether
a reduced representation lost information.</p>

<h3>How the families combine in practice</h3>
<p>Real pipelines chain them. A document corpus is vectorised with TF-IDF, reduced with truncated SVD to a
few hundred dimensions, clustered with k-means, and the clusters are summarised by their top terms; a
transaction log is mined for rules, and the rules with unusually high lift become features for a fraud
detector. Knowing which task you are performing at each stage is what keeps the evaluation honest.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$n,\ d$</td><td>number of rows, number of features</td></tr>
<tr><td>$k$</td><td>number of clusters (partitional, model-based)</td></tr>
<tr><td>$m$</td><td>target dimension (dimensionality reduction)</td></tr>
<tr><td>$\sigma(A)$</td><td>support of itemset $A$: fraction of transactions containing $A$</td></tr>
<tr><td>$\Sigma$</td><td>covariance matrix of the data, $d\times d$</td></tr>
<tr><td>$\varepsilon,\ \mathrm{MinPts}$</td><td>DBSCAN radius and minimum neighbourhood size</td></tr>
</tbody>
</table>

<h3>Association rule measures</h3>
<p>Let $N$ be the number of transactions and $N(A)$ the number containing itemset $A$. Then</p>
$$\sigma(A\Rightarrow B)=\frac{N(A\cup B)}{N},\qquad
\mathrm{conf}(A\Rightarrow B)=\frac{N(A\cup B)}{N(A)},\qquad
\mathrm{lift}(A\Rightarrow B)=\frac{\mathrm{conf}(A\Rightarrow B)}{\sigma(B)}$$
<p>Support is symmetric in $A$ and $B$, confidence is not. Lift equal to one means the two itemsets are
statistically independent; lift above one means the antecedent genuinely raises the probability of the
consequent. Because support is anti-monotone — $\sigma(A\cup B)\le \sigma(A)$ — a rule whose antecedent is
infrequent can be discarded with all its extensions, which is the entire basis of the Apriori pruning
strategy.</p>

<h3>Mahalanobis distance</h3>
<p>Euclidean distance treats every direction as equally important. Mahalanobis distance rescales by the
covariance of the data, so it measures how unusual a point is relative to the spread and correlation of the
sample:</p>
$$D_M(x)=\sqrt{(x-\bar{x})^{\top}\Sigma^{-1}(x-\bar{x})}$$
<p>If the data are multivariate normal, $D_M^{2}$ follows a chi-square distribution with $d$ degrees of
freedom, so a threshold such as the $0.975$ quantile of $\chi^{2}_{d}$ gives a calibrated cut-off. Because
$\Sigma^{-1}$ appears in the middle, directions in which the data vary little are heavily penalised — the
distance is large only if the point is unusual in a direction that is normally tightly constrained.</p>

<h3>Explained variance in a linear projection</h3>
<p>For a projection onto $m$ orthonormal directions, the retained variance is the sum of the corresponding
eigenvalues $\lambda_l$ of $\Sigma$, and the reconstruction error equals the discarded variance:</p>
$$\text{retained}(m)=\frac{\sum_{l=1}^{m}\lambda_l}{\sum_{l=1}^{d}\lambda_l},\qquad
\text{error}(m)=\sum_{l=m+1}^{d}\lambda_l$$
<p>This identity is what makes PCA a defensible compression step: the loss is exactly quantified in advance,
without any labels.</p>

<h3>Partitional objective versus mixture likelihood</h3>
<p>A partitional method solves the combinatorial problem</p>
$$\min_{C_1,\dots,C_k}\sum_{j=1}^{k}\sum_{i\in C_j}\lVert x_i-\mu_j\rVert^{2}$$
<p>while a model-based method maximises the mixture likelihood</p>
$$\max_{\pi,\mu,\Sigma}\sum_{i=1}^{n}\log\sum_{j=1}^{k}\pi_j\,\mathcal{N}(x_i\mid\mu_j,\Sigma_j)$$
<p>If every covariance matrix is set to $\sigma^{2}I$ with the same $\sigma$ and the responsibilities are
hardened to $0/1$, the second problem collapses into the first. That is why k-means is described as a
restricted Gaussian mixture, and why it fails on elongated clusters that a full-covariance mixture handles
easily.</p>

<h3>Assumptions and limits</h3>
<p>Partitional and model-based clustering assume convex, roughly comparable groups; density-based methods
assume a single global density threshold; PCA assumes linear structure and a meaningful variance criterion;
Apriori assumes items are binary and that interesting rules are frequent ones — an expensive item that
co-occurs rarely but perfectly will be pruned by the support threshold.</p>

<h2>Algorithm and Working</h2>
<p>The practical skill in this topic is choosing the family before writing code. The decision procedure below
takes the shape of the deliverable as its input.</p>
<pre><code class="lang-text">PROCEDURE choose_unsupervised_task(question, data)
  1  if the deliverable is "group similar records" then
  2      if groups may be arbitrary shapes and noise must be isolated -> density-based (DBSCAN, OPTICS)
  3      else if a hierarchy or several granularities are wanted  -> hierarchical
  4      else if soft membership or a likelihood is wanted        -> model-based (GMM)
  5      else                                                      -> partitional (k-means, k-medoids)
  6  if the deliverable is "fewer columns" or "a 2-D picture" then
  7      if linear and interpretable  -> PCA / SVD
  8      else if neighbourhoods matter for a plot -> t-SNE / UMAP
  9      else -> autoencoder
 10  if the deliverable is "if-then patterns" then association rules (Apriori, FP-growth)
 11  if the deliverable is "a ranked list of suspicious records" then
 12      anomaly detection; start with Mahalanobis or Isolation Forest
 13  if the deliverable is "a probability for any record" then density estimation
 14  always: scale features, validate internally, and report stability</code></pre>

<h3>Cost of each family</h3>
<table class="tbl">
<thead><tr><th>Family</th><th>Typical time</th><th>Typical space</th><th>Needs $k$ or a threshold?</th></tr></thead>
<tbody>
<tr><td>Partitional (k-means)</td><td>$O(nkd)$ per iteration</td><td>$O(nd)$</td><td>$k$</td></tr>
<tr><td>Hierarchical</td><td>$O(n^{3})$ naive, $O(n^{2}\log n)$ with a heap</td><td>$O(n^{2})$</td><td>no (cut later)</td></tr>
<tr><td>Density-based</td><td>$O(n\log n)$ with an index, $O(n^{2})$ without</td><td>$O(n)$ to $O(n^{2})$</td><td>$\varepsilon$, MinPts</td></tr>
<tr><td>Model-based (GMM)</td><td>$O(nkd^{2})$ per EM iteration</td><td>$O(nd+kd^{2})$</td><td>$k$</td></tr>
<tr><td>PCA (full)</td><td>$O(nd\min(n,d))$</td><td>$O(nd)$</td><td>$m$</td></tr>
<tr><td>Apriori</td><td>exponential in the longest itemset in the worst case</td><td>$O(2^{d})$ worst case</td><td>support threshold</td></tr>
<tr><td>Isolation Forest</td><td>$O(nt\psi)$ for $t$ trees of subsample size $\psi$</td><td>$O(t\psi)$</td><td>contamination rate</td></tr>
</tbody>
</table>

<h3>Hyperparameters that actually matter</h3>
<ul>
<li><strong>$k$</strong> for partitional and model-based methods: elbow, silhouette, BIC, or domain range.</li>
<li><strong>$\varepsilon$ and MinPts</strong> for density-based methods: $k$-distance plot and the smallest
group worth detecting.</li>
<li><strong>$m$</strong> for dimensionality reduction: cumulative explained variance for compression, exactly
$2$ or $3$ for plotting.</li>
<li><strong>Minimum support</strong> for rules: too high and nothing is found, too low and the output is
dominated by trivial rules involving popular items.</li>
<li><strong>Contamination rate</strong> for anomaly detection: the expected fraction of anomalies, which sets
the threshold quantile.</li>
</ul>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages of the family-based view</h3>
<ul>
<li>Each family comes with an output type and an evaluation criterion, so the choice of method is justified
rather than arbitrary.</li>
<li>Different families cross-check each other: a cluster that survives both k-means and DBSCAN is far more
convincing than one found by a single method.</li>
<li>Cheap, mature implementations exist for all five in scikit-learn.</li>
<li>Outputs are usually human-readable — groups, rules, components, ranked records — which suits exploratory
work and reporting.</li>
</ul>
<h3>Disadvantages</h3>
<ul>
<li>Each family encodes strong assumptions that are invisible to a user who only sees the output.</li>
<li>Hyperparameter sensitivity: support thresholds, $k$, $\varepsilon$ and bandwidth all change the answer
qualitatively.</li>
<li>Combinatorial costs: Apriori can explode, hierarchical clustering cannot handle millions of rows, and
full-covariance GMMs degrade in high dimensions.</li>
<li>Interpretation is manual, and a large output (thousands of rules, hundreds of clusters) is as useless as
no output.</li>
</ul>
<h3>Failure cases worth memorising</h3>
<ul>
<li>k-means on concentric rings: it splits the rings radially because its objective prefers compact blobs.</li>
<li>DBSCAN with one global $\varepsilon$ on data containing both a dense and a sparse cluster: either the
sparse cluster dissolves into noise or the two merge.</li>
<li>PCA on data lying on a curved manifold: the first component cuts across the curve rather than following
it.</li>
<li>Association rules with a low support threshold: the top rules by confidence are single-item trivialities.</li>
<li>Anomaly detection with a mean and standard deviation when several outliers are present: the outliers
inflate the standard deviation and mask each other.</li>
</ul>
<h3>When to use which</h3>
<p>Use partitional clustering for large, roughly convex data and a quick segmentation; hierarchical
clustering when $n$ is small and you want to choose the granularity afterwards; density-based clustering when
shapes are irregular and noise must be excluded; model-based clustering when you want probabilities and a
principled model comparison; PCA when features are correlated and you need compression; rules when the data
are transactions; anomaly detection when the interesting rows are the rare ones.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — support, confidence and lift on five transactions</p>
<p><strong>Given.</strong> Five transactions:
$T_1=\{\text{bread, milk}\}$, $T_2=\{\text{bread, diapers, beer, eggs}\}$,
$T_3=\{\text{milk, diapers, beer, cola}\}$, $T_4=\{\text{bread, milk, diapers, beer}\}$,
$T_5=\{\text{bread, milk, diapers, cola}\}$.</p>
<p><strong>Find.</strong> Support, confidence and lift for the rules bread$\Rightarrow$milk and
diapers$\Rightarrow$beer, and say which is the more useful rule.</p>
<p><strong>Formula.</strong> $\sigma(A\Rightarrow B)=N(A\cup B)/N$,
$\mathrm{conf}=N(A\cup B)/N(A)$, $\mathrm{lift}=\mathrm{conf}/\sigma(B)$.</p>
<p><strong>Step 1.</strong> Item counts. bread appears in $T_1,T_2,T_4,T_5$ so $N(\text{bread})=4$;
milk in $T_1,T_3,T_4,T_5$ so $N(\text{milk})=4$; diapers in $T_2,T_3,T_4,T_5$ so $N(\text{diapers})=4$;
beer in $T_2,T_3,T_4$ so $N(\text{beer})=3$. Hence $\sigma(\text{milk})=4/5=0.8$ and
$\sigma(\text{beer})=3/5=0.6$.</p>
<p><strong>Step 2.</strong> Joint counts. bread and milk together: $T_1,T_4,T_5$, so $N=3$ and
$\sigma=3/5=0.6$. diapers and beer together: $T_2,T_3,T_4$, so $N=3$ and $\sigma=3/5=0.6$.</p>
<p><strong>Step 3.</strong> Confidence. bread$\Rightarrow$milk: $0.6/0.8=0.75$. diapers$\Rightarrow$beer:
$0.6/0.8=0.75$. The two rules have identical support and confidence.</p>
<p><strong>Step 4.</strong> Lift. bread$\Rightarrow$milk: $0.75/0.8=0.9375$. diapers$\Rightarrow$beer:
$0.75/0.6=1.25$.</p>
<p><strong>Answer.</strong> Both rules hold at $60\%$ support and $75\%$ confidence, but only
diapers$\Rightarrow$beer has lift above one ($1.25$): buying diapers raises the chance of buying beer from
$0.60$ to $0.75$, a $25\%$ relative increase. The bread$\Rightarrow$milk rule has lift below one, so milk is
actually slightly <em>less</em> likely once bread is in the basket; the apparent association is an artefact of
both items being popular.</p>
<p class="p-note"><strong>Common mistake.</strong> Ranking rules by confidence alone. A rule
$X\Rightarrow\text{bread}$ can reach high confidence simply because bread is in $80\%$ of baskets; lift, not
confidence, corrects for the popularity of the consequent.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — Mahalanobis distance by hand</p>
<p><strong>Given.</strong> Five two-dimensional observations $(1,2),(2,1),(3,3),(4,3),(3,2)$ with sample
mean $\bar{x}=(2.6,\,2.2)$ and covariance
$\Sigma=\begin{pmatrix}1.04\&0.48\\0.48\&0.56\end{pmatrix}$. Two query points $q_1=(2,2)$ and $q_2=(8,8)$.</p>
<p><strong>Find.</strong> The Mahalanobis distance of each query point and an anomaly judgement.</p>
<p><strong>Formula.</strong> $D_M^{2}=(x-\bar{x})^{\top}\Sigma^{-1}(x-\bar{x})$.</p>
<p><strong>Step 1.</strong> Invert the $2\times2$ matrix. The determinant is
$\det\Sigma=1.04\times0.56-0.48^{2}=0.5824-0.2304=0.352$. Then
$\Sigma^{-1}=\frac{1}{0.352}\begin{pmatrix}0.56&amp;-0.48\\-0.48&amp;1.04\end{pmatrix}
=\begin{pmatrix}1.5909&amp;-1.3636\\-1.3636&amp;2.9545\end{pmatrix}$.</p>
<p><strong>Step 2.</strong> For $q_1$ the deviation is $d=(-0.6,\,-0.2)$. The three terms of
$d^{\top}\Sigma^{-1}d$ are: $(-0.6)^{2}\times1.5909=0.36\times1.5909=0.5727$;
$2\times(-0.6)\times(-0.2)\times(-1.3636)=2\times0.12\times(-1.3636)=-0.3273$;
$(-0.2)^{2}\times2.9545=0.04\times2.9545=0.1182$. Sum: $0.5727-0.3273+0.1182=0.3636$.</p>
<p><strong>Step 3.</strong> For $q_2$ the deviation is $d=(5.4,\,5.8)$. Terms:
$5.4^{2}\times1.5909=29.16\times1.5909=46.39$;
$2\times5.4\times5.8\times(-1.3636)=62.64\times(-1.3636)=-85.42$;
$5.8^{2}\times2.9545=33.64\times2.9545=99.39$. Sum: $46.39-85.42+99.39=60.36$.</p>
<p><strong>Step 4.</strong> Take square roots: $D_M(q_1)=\sqrt{0.3636}=0.603$ and
$D_M(q_2)=\sqrt{60.36}=7.769$.</p>
<p><strong>Answer.</strong> $q_1$ sits well inside the cloud ($0.60$ units), while $q_2$ is $7.77$ standardised
units away and would be flagged by a chi-square threshold with $d=2$ degrees of freedom (the $0.975$ quantile
is $3.794$ in squared distance). Notice that the plain Euclidean distances would be
$\sqrt{0.36+0.04}=0.632$ and $\sqrt{5.4^{2}+5.8^{2}}=7.92$ — similar here, but they diverge sharply when the
features are correlated, because the negative off-diagonal of $\Sigma^{-1}$ penalises deviations along the
correlation direction.</p>
<p class="p-note"><strong>Common mistake.</strong> Using the population covariance with the wrong divisor, or
forgetting that the threshold applies to $D_M^{2}$, not to $D_M$; comparing $7.769$ against $3.794$ would
wrongly clear the outlier.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — why the z-score masks outliers, and what to do instead</p>
<p><strong>Given.</strong> Ten measurements $10,11,12,12,13,13,14,15,16,90$.</p>
<p><strong>Find.</strong> The classical $z$-score of the value $90$, the robust $z$-score using the median
absolute deviation, and the conclusion for a threshold of $3$.</p>
<p><strong>Formula.</strong> $z=\dfrac{x-\bar{x}}{s}$ and $z_{\text{rob}}=0.6745\dfrac{x-\mathrm{median}(x)}{\mathrm{MAD}}$,
with $\mathrm{MAD}=\mathrm{median}(|x_i-\mathrm{median}(x)|)$.</p>
<p><strong>Step 1.</strong> Mean: $\bar{x}=206/10=20.6$. Deviations from the mean:
$-10.6,-9.6,-8.6,-8.6,-7.6,-7.6,-6.6,-5.6,-4.6,69.4$.</p>
<p><strong>Step 2.</strong> Squared deviations sum to
$112.36+92.16+73.96+73.96+57.76+57.76+43.56+31.36+21.16+4816.36=5380.40$. The population variance is
$538.04$, so $s=23.196$. Then $z=(90-20.6)/23.196=69.4/23.196=2.992$.</p>
<p><strong>Step 3.</strong> Median of the ten values: the fifth and sixth ordered values are $13$ and $13$, so
the median is $13$. Absolute deviations: $3,2,1,1,0,0,1,2,3,77$; ordered, the fifth and sixth are $1$ and $2$,
so $\mathrm{MAD}=1.5$.</p>
<p><strong>Step 4.</strong> Robust score: $0.6745\times(90-13)/1.5=0.6745\times77/1.5=0.6745\times51.333=34.62$.
For comparison, the largest normal value $16$ scores $0.6745\times3/1.5=1.349$.</p>
<p><strong>Answer.</strong> The classical $z$-score is $2.99$, just under a threshold of $3$: the outlier is
<em>not</em> flagged. The robust score is $34.6$, more than ten times the threshold, and the normal values stay
below $1.35$. The single extreme value inflated both the mean (from $13$ to $20.6$) and the standard deviation
(from about $1.9$ to $23.2$), which is the masking effect; a median and MAD are unaffected by up to half the
data being extreme.</p>
<p class="p-note"><strong>Common mistake.</strong> Reporting that the data "has no outliers" because no
$|z|>3$ was found. Outlier detection must use a robust centre and scale, or an explicitly robust model such as
Isolation Forest or LOF.</p>
</div>

<h2>Python Implementation</h2>
<p>The first block implements two of the five families from scratch: Mahalanobis scoring for anomaly
detection, and support/confidence/lift counting for association rules.</p>

<pre><code class="lang-python">import numpy as np
from itertools import combinations

# ---------- 1. Anomaly detection with the Mahalanobis distance ----------
X = np.array([[1.0, 2.0], [2.0, 1.0], [3.0, 3.0], [4.0, 3.0], [3.0, 2.0]])
mu = X.mean(axis=0)
S = np.cov(X.T, ddof=0)                 # population covariance, divisor n
S_inv = np.linalg.inv(S)

def mahalanobis(x):
    d = np.asarray(x, float) - mu
    return float(np.sqrt(d @ S_inv @ d))

for q in [(2.0, 2.0), (8.0, 8.0)]:
    print(q, round(mahalanobis(q), 4))
# Expected: (2,2) -> 0.603 and (8,8) -> 7.7694

# ---------- 2. Association rules from scratch ----------
T = [{"bread", "milk"},
     {"bread", "diapers", "beer", "eggs"},
     {"milk", "diapers", "beer", "cola"},
     {"bread", "milk", "diapers", "beer"},
     {"bread", "milk", "diapers", "cola"}]
N = len(T)

def support(itemset):
    itemset = set(itemset)
    return sum(1 for t in T if itemset <= t) / N

items = sorted({i for t in T for i in t})
for a, b in combinations(items, 2):
    s_ab = support({a, b})
    if s_ab == 0:
        continue
    conf = s_ab / support({a})
    lift = conf / support({b})
    if lift > 1.0:
        print(f"{a} -> {b}: support={s_ab:.2f} conf={conf:.2f} lift={lift:.2f}")</code></pre>
<p>In the anomaly block, <code>np.cov(X.T, ddof=0)</code> divides by $n$ so that it matches the hand
computation; the default <code>ddof=1</code> would divide by $n-1$ and change the numbers slightly. The
sandwich <code>d @ S_inv @ d</code> is the quadratic form, and its square root is the distance. In the rules
block, <code>itemset &lt;= t</code> is the subset test that replaces the explicit transaction scans, and the
<code>lift &gt; 1.0</code> filter keeps only rules whose items are positively associated. Because
<code>combinations</code> yields each unordered pair once in alphabetical order, only one direction of each
pair is printed: the output includes <code>beer -&gt; diapers</code> with support $0.60$, confidence $1.00$ and
lift $1.25$, but not <code>diapers -&gt; beer</code>, whose confidence is $0.75$ and whose lift is also $1.25$.
Six of the fifteen pairs pass the filter, the strongest by lift being <code>beer -&gt; eggs</code> at $1.67$ —
a reminder that confidence is asymmetric while support and lift are not.</p>

<p>The scikit-learn version shows the two standard anomaly detectors and a PCA scree check, which is how these
families are used in practice.</p>

<pre><code class="lang-python">import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.covariance import EllipticEnvelope
from sklearn.decomposition import PCA

rng = np.random.default_rng(0)
normal = rng.normal(loc=0.0, scale=1.0, size=(200, 2))
outliers = np.array([[6.0, 6.0], [-7.0, 5.0], [5.0, -6.5]])
X = np.vstack([normal, outliers])

# Contamination is the expected fraction of anomalies: 3 of 203 is about 0.015.
iso = IsolationForest(contamination=0.015, random_state=0).fit(X)
print("isolation flags :", iso.predict(X)[-3:])        # -1 means anomaly
print("isolation scores:", np.round(iso.score_samples(X)[-3:], 3))

env = EllipticEnvelope(contamination=0.015, random_state=0).fit(X)
print("elliptic flags  :", env.predict(X)[-3:])

pca = PCA().fit(X)
print("cumulative variance:", np.round(np.cumsum(pca.explained_variance_ratio_), 4))</code></pre>
<p><code>IsolationForest</code> averages the depth at which random splits isolate a point; anomalies are
isolated in fewer splits, so <code>score_samples</code> is lower for them and <code>predict</code> returns
$-1$. <code>EllipticEnvelope</code> fits a robust Gaussian and thresholds the Mahalanobis distance, so it is
the library version of the hand computation above. Expect all three planted outliers to receive $-1$ from both
methods, and the cumulative variance of a two-feature Gaussian sample to reach essentially $1.0$ after two
components — the useful reading is that PCA cannot compress isotropic Gaussian noise, which is exactly why
variance-based dimensionality reduction needs correlated features to work.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Family</th><th>Assumption</th><th>Output</th><th>Key hyperparameter</th><th>Typical use</th></tr></thead>
<tbody>
<tr><td>Partitional clustering</td><td>convex, comparable groups; $k$ known</td><td>hard labels</td><td>$k$</td><td>customer segmentation, vector quantisation</td></tr>
<tr><td>Hierarchical clustering</td><td>a meaningful nested similarity</td><td>dendrogram</td><td>linkage rule, cut height</td><td>taxonomies, small biological datasets</td></tr>
<tr><td>Density-based clustering</td><td>clusters are dense connected regions</td><td>labels plus noise</td><td>$\varepsilon$, MinPts</td><td>spatial data, arbitrary shapes</td></tr>
<tr><td>Model-based clustering</td><td>data from a mixture of parametric densities</td><td>soft responsibilities</td><td>number of components, covariance type</td><td>probabilistic segmentation, BIC model choice</td></tr>
<tr><td>Dimensionality reduction</td><td>variation concentrates in few directions</td><td>coordinates in $\mathbb{R}^{m}$</td><td>$m$</td><td>compression, denoising, 2-D plots</td></tr>
<tr><td>Association rules</td><td>binary baskets; frequent implies interesting</td><td>rules with support, confidence, lift</td><td>minimum support</td><td>market basket, cross-sell, co-diagnosis</td></tr>
<tr><td>Anomaly detection</td><td>anomalies are rare and different</td><td>scores and flags</td><td>contamination rate</td><td>fraud, fault detection, data quality</td></tr>
<tr><td>Density estimation</td><td>a smooth underlying density exists</td><td>$\hat{p}(x)$</td><td>bandwidth or number of components</td><td>likelihood scoring, generative modelling</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>1. Distinguish partitional from hierarchical clustering.</strong> Partitional methods produce a
single flat partition of $k$ groups and require $k$ in advance; hierarchical methods produce a nested tree
that can be cut at any height, at a cost of $O(n^{2})$ memory and typically $O(n^{3})$ time.</p>
<p><strong>2. Why is lift more informative than confidence?</strong> Confidence is inflated by a popular
consequent; lift divides by the consequent's support and is $1$ exactly when the two itemsets are
independent.</p>
<p><strong>3. What does a density-based method do that k-means cannot?</strong> It finds clusters of arbitrary
shape and explicitly labels sparse points as noise, because a cluster is defined by density connectivity rather
than by proximity to a centroid.</p>
<p><strong>4. When does Mahalanobis distance reduce to Euclidean distance?</strong> When the covariance matrix
is the identity, i.e. the features are uncorrelated and have unit variance.</p>
<p><strong>5. What is the practical difference between anomaly detection and novelty detection?</strong> Anomaly
detection fits on data that already contains outliers and must be robust to them; novelty detection fits on
clean data only and then asks whether a new point lies outside the learned region.</p>

<h3>Long-answer questions (outline)</h3>
<p><strong>1. "Compare the four clustering sub-families."</strong> For each: the definition of a cluster, the
objective, whether $k$ is needed, the shape of cluster handled, sensitivity to noise, complexity, and one
application. Conclude with the selection rule: shape, noise, $k$ availability, and $n$.</p>
<p><strong>2. "A retailer wants cross-sell recommendations from 2 million baskets. Design the pipeline."</strong>
Binary encoding, minimum support from the smallest actionable segment, Apriori or FP-growth, filtering by lift
and by a business rule on margin, validation on a holdout period, and monitoring for rule decay.</p>
<p><strong>3. "Explain anomaly detection as density estimation."</strong> Start from $\hat{p}(x)$, define the
flag as $\hat{p}(x)\lt \tau$, show that Mahalanobis is the Gaussian special case, and discuss the
contamination parameter as the choice of $\tau$.</p>

<h3>Derivation-based question</h3>
<p><strong>Show that lift $=1$ implies independence.</strong>
$\mathrm{lift}=\mathrm{conf}(A\Rightarrow B)/\sigma(B)=\dfrac{N(A\cup B)/N(A)}{N(B)/N}$. If
$\mathrm{lift}=1$ then $N(A\cup B)/N(A)=N(B)/N$, that is
$P(A\cap B)=P(A)P(B)$, which is the definition of independence. The converse follows by reversing the
steps.</p>

<h3>Common misconceptions</h3>
<ul>
<li>"Clustering and classification are the same task with different names." Classification predicts a known
label; clustering invents groups with no ground truth.</li>
<li>"DBSCAN needs $k$." It does not — but it needs $\varepsilon$ and MinPts, which are just as consequential.</li>
<li>"PCA selects the most useful features." It creates new ones; the original columns are not retained and the
components are linear combinations.</li>
<li>"Anomaly detection finds fraud." It finds records unlike the training data, which includes data-entry
errors, new products and seasonal effects.</li>
<li>"High-confidence rules are the valuable ones." High confidence with lift near or below one is a
popularity artefact.</li>
</ul>
`,
  quiz: [
    {
      q: "Which clustering sub-family does not require the number of clusters in advance and produces a tree?",
      options: ["Partitional", "Hierarchical", "k-means", "Model-based with fixed components"],
      answer: 1,
      explain: "Hierarchical clustering builds a nested dendrogram that is cut afterwards, so the granularity is chosen post hoc; partitional and mixture methods need k up front.",
      level: "basic"
    },
    {
      q: "A rule has support 0.30, confidence 0.60, and the consequent has support 0.60. The lift is",
      options: ["0.50", "1.00", "1.67", "0.36"],
      answer: 1,
      explain: "lift = confidence / support(consequent) = 0.60 / 0.60 = 1.00, meaning antecedent and consequent are independent.",
      level: "intermediate"
    },
    {
      q: "Which method is best suited to finding crescent-shaped clusters with a few scattered noise points?",
      options: ["k-means", "PCA followed by k-means", "DBSCAN", "Apriori"],
      answer: 2,
      explain: "DBSCAN defines clusters by density connectivity, so non-convex shapes are handled and sparse points become noise. k-means would cut crescents with straight centroid boundaries.",
      level: "intermediate"
    },
    {
      q: "In a Gaussian mixture model, the main advantage over k-means is",
      options: ["It is always faster", "Soft responsibilities and covariance-aware, ellipsoidal clusters", "It needs no hyperparameters", "It never converges to a local optimum"],
      answer: 1,
      explain: "A GMM returns posterior responsibilities and models each cluster with its own covariance matrix, so elongated and differently sized clusters are representable; it is slower, not faster, and EM is still local.",
      level: "intermediate"
    },
    {
      q: "Mahalanobis distance differs from Euclidean distance because it",
      options: ["Uses the Manhattan metric", "Rescales by the inverse covariance matrix", "Is always smaller", "Requires labelled data"],
      answer: 1,
      explain: "The inverse covariance whitens the space, penalising deviations in directions where the data normally vary little; it reduces to Euclidean when the covariance is the identity.",
      level: "basic"
    },
    {
      q: "Why does the classical z-score sometimes fail to flag an obvious outlier?",
      options: ["It is not defined for negative values", "The outlier inflates the mean and standard deviation, masking itself", "It requires at least 1000 samples", "It only works for categorical data"],
      answer: 1,
      explain: "A single extreme value shifts the mean and inflates the standard deviation, so its own z-score stays modest; a robust centre and scale (median and MAD) is unaffected.",
      level: "advanced"
    },
    {
      q: "Grid-based clustering such as STING is characterised by",
      options: ["Cost depending on the number of grid cells rather than the number of rows", "Producing a dendrogram", "Requiring a full covariance matrix", "Working only on binary transactions"],
      answer: 0,
      explain: "Grid-based methods summarise the space into cells and cluster the cells, so their cost tracks the grid resolution; they suffer in high dimensions where cells become sparse.",
      level: "advanced"
    }
  ],
  formulas: [
    {
      name: "Rule support",
      tex: "\\sigma(A\\Rightarrow B)=\\frac{N(A\\cup B)}{N}",
      vars: "N = number of transactions, N(A cup B) = transactions containing both itemsets",
      when: "Association rule mining; support is symmetric and anti-monotone, which drives Apriori pruning.",
      topic: "m3-02"
    },
    {
      name: "Rule confidence and lift",
      tex: "\\mathrm{conf}(A\\Rightarrow B)=\\frac{N(A\\cup B)}{N(A)},\\qquad \\mathrm{lift}=\\frac{\\mathrm{conf}(A\\Rightarrow B)}{\\sigma(B)}",
      vars: "N(A) = transactions containing the antecedent, sigma(B) = support of the consequent",
      when: "Ranking rules; lift of 1 means independence, above 1 means positive association.",
      topic: "m3-02"
    },
    {
      name: "Mahalanobis distance",
      tex: "D_M(x)=\\sqrt{(x-\\bar{x})^{\\top}\\Sigma^{-1}(x-\\bar{x})}",
      vars: "x-bar = sample mean, Sigma = covariance matrix, d = number of features",
      when: "Anomaly scoring with correlated features; D_M squared is chi-square with d degrees of freedom under normality.",
      topic: "m3-02"
    },
    {
      name: "Variance retained by a linear projection",
      tex: "\\text{retained}(m)=\\frac{\\sum_{l=1}^{m}\\lambda_l}{\\sum_{l=1}^{d}\\lambda_l}",
      vars: "lambda_l = eigenvalues of the covariance matrix in descending order, m = retained dimensions",
      when: "Choosing m for PCA-based compression or visualisation.",
      topic: "m3-02"
    },
    {
      name: "Robust z-score",
      tex: "z_{\\text{rob}}=0.6745\\,\\frac{x-\\mathrm{median}(x)}{\\mathrm{MAD}},\\qquad \\mathrm{MAD}=\\mathrm{median}(|x_i-\\mathrm{median}(x)|)",
      vars: "MAD = median absolute deviation; the constant 0.6745 makes the scale comparable to a standard deviation under normality",
      when: "Outlier screening when the data may contain several extreme values.",
      topic: "m3-02"
    }
  ]
},

{
  id: "m3-03",
  module: 3,
  moduleTitle: "Unsupervised Learning",
  title: "Clustering",
  subtitle: "What a cluster is, how similarity is measured, and what makes a clustering good",
  order: 3,
  summary: "Clusters have no single definition; the choice of similarity measure and the desiderata of a good clustering determine which algorithm is appropriate and how the result should be judged.",
  tags: ["clustering", "distance measures", "proximity matrix", "similarity", "scalability"],
  viz: null,
  body: String.raw`
<p class="lead">Clustering is the task of grouping a set of objects so that objects in the same group are more
similar to each other than to objects in other groups. Everything difficult about clustering is hidden in the
words "more similar" and "group".</p>

<h2>Conceptual Foundation</h2>

<h3>What is a cluster?</h3>
<p>There is no single mathematical definition of a cluster, and that is not a defect of the literature but a
property of the problem. Four definitions are in common use, and each one corresponds to a family of
algorithms.</p>
<ul>
<li><strong>Centroid-based.</strong> A cluster is a set of points whose distance to a common representative
(centroid or medoid) is smaller than to any other representative. This is the k-means and k-medoids view; it
implies convex, roughly isotropic groups.</li>
<li><strong>Graph-based.</strong> Build a graph whose vertices are points and whose edges join points closer
than some threshold; a cluster is a connected component, or a set of vertices with more internal than external
edges. This is the single-linkage and spectral view; it allows elongated, chain-like groups.</li>
<li><strong>Density-based.</strong> A cluster is a maximal connected region in which the local density exceeds
a threshold; it is separated from other clusters by low-density space. This is the DBSCAN and OPTICS view; it
allows arbitrary shapes and an explicit noise category.</li>
<li><strong>Probabilistic.</strong> A cluster is one component of a mixture distribution; a point belongs to
the component that most probably generated it. This is the Gaussian mixture view; it gives soft memberships
and a likelihood.</li>
</ul>
<div class="callout tip"><p class="c-title">Intuition</p><p>Ask "what would make two points the same?" If the
answer is "they are near the same centre", use a centroid method. If it is "you can walk from one to the other
through similar points", use a graph or density method. If it is "they were produced by the same process", use
a mixture model.</p></div>

<h3>Similarity, dissimilarity and distance</h3>
<p>An algorithm cannot cluster without a numerical notion of closeness. A <em>dissimilarity</em> $d(x,y)$ is a
non-negative number that grows as objects become less alike; a <em>similarity</em> $s(x,y)$ grows as they
become more alike. A dissimilarity is a <em>metric</em> if it satisfies four properties:</p>
$$d(x,y)\ge 0,\qquad d(x,y)=0\iff x=y,\qquad d(x,y)=d(y,x),\qquad d(x,z)\le d(x,y)+d(y,z)$$
<p>The last is the triangle inequality. Many popular dissimilarities — cosine distance, correlation distance —
satisfy the first three but not the fourth, and algorithms that assume a metric (metric trees, some
accelerated nearest-neighbour searches, triangle-inequality pruning) can then return wrong answers rather than
merely slow ones.</p>

<h3>The measures you will actually use</h3>
<table class="tbl">
<thead><tr><th>Measure</th><th>Formula</th><th>Appropriate for</th></tr></thead>
<tbody>
<tr><td>Euclidean</td><td>$\sqrt{\sum_l (x_l-y_l)^2}$</td><td>continuous, standardised features; isotropic clusters</td></tr>
<tr><td>Manhattan</td><td>$\sum_l |x_l-y_l|$</td><td>continuous features with outliers; grid-like movement</td></tr>
<tr><td>Chebyshev</td><td>$\max_l |x_l-y_l|$</td><td>when the worst single coordinate difference matters</td></tr>
<tr><td>Minkowski</td><td>$(\sum_l |x_l-y_l|^{p})^{1/p}$</td><td>a family containing the three above as $p=2,1,\infty$</td></tr>
<tr><td>Cosine</td><td>$1-\frac{x^{\top}y}{\lVert x\rVert\,\lVert y\rVert}$</td><td>text and embeddings; direction matters, magnitude does not</td></tr>
<tr><td>Jaccard</td><td>$1-\frac{|A\cap B|}{|A\cup B|}$</td><td>binary baskets and sets; presence matters, absence does not</td></tr>
<tr><td>Mahalanobis</td><td>$\sqrt{(x-y)^{\top}\Sigma^{-1}(x-y)}$</td><td>correlated features on different scales</td></tr>
<tr><td>Correlation</td><td>$1-r_{xy}$</td><td>shape of a profile rather than its level, e.g. gene expression</td></tr>
</tbody>
</table>

<h3>The proximity matrix</h3>
<p>For $n$ objects, all pairwise dissimilarities can be collected into an $n\times n$ <em>proximity matrix</em>
$D$ with $D_{ij}=d(x_i,x_j)$. For a metric, $D$ is symmetric with a zero diagonal, so only
$n(n-1)/2$ entries are distinct — for $n=10{,}000$ that is nearly fifty million numbers, which is why
memory, not time, is often the binding constraint for hierarchical methods. The proximity matrix is the true
input to every distance-based clustering algorithm: k-means implicitly compares each point with each centroid,
single linkage reads only the smallest entry of a sub-block, and spectral clustering uses the whole matrix as
the adjacency of a graph.</p>

<h3>The five algorithm families</h3>
<p><strong>Partitional.</strong> Choose $k$, assign every point to one of $k$ groups, optimise a criterion
such as the within-cluster sum of squares. Fast, simple, needs $k$, assumes convex groups, and is sensitive to
initialisation. Examples: k-means, k-medoids/PAM, CLARA, CLARANS.</p>
<p><strong>Hierarchical.</strong> Produce a nested sequence of partitions. Agglomerative methods merge, divisive
methods split. Deterministic given a linkage rule, no $k$ needed up front, but $O(n^{2})$ memory and at least
$O(n^{2}\log n)$ time. Examples: single, complete, average and Ward linkage, BIRCH, CURE, ROCK.</p>
<p><strong>Density-based.</strong> Grow clusters from dense seeds. Arbitrary shapes, explicit noise, no $k$, but
sensitive to the density parameters. Examples: DBSCAN, OPTICS, HDBSCAN, DENCLUE.</p>
<p><strong>Grid-based.</strong> Quantise the feature space into cells, then cluster the cells. Cost depends on
the grid resolution rather than on $n$. Examples: STING, CLIQUE, WaveCluster.</p>
<p><strong>Model-based.</strong> Fit a generative model and read clusters off the posterior. Soft assignments,
model selection by BIC, but a strong parametric assumption. Examples: Gaussian mixtures via EM, latent
Dirichlet allocation, mixture of Bernoullis for binary data.</p>

<h3>Desiderata of a good clustering</h3>
<p>The classical requirements list, adapted from data-mining practice, is a useful checklist when comparing
methods.</p>
<ol>
<li><strong>Scalability.</strong> The method should remain usable as $n$ and $d$ grow; $O(n^{2})$ memory caps
hierarchical methods at a few tens of thousands of rows.</li>
<li><strong>Handling of mixed attribute types.</strong> Real tables mix numeric, categorical and binary
columns; Euclidean distance is undefined on a nominal column, so a Gower-type combined dissimilarity is
needed.</li>
<li><strong>Discovery of arbitrary shapes.</strong> Not every cluster is a ball; rings, crescents and chains
defeat centroid methods.</li>
<li><strong>Minimal domain knowledge for input parameters.</strong> A method that needs only a density
threshold is easier to defend than one that needs $k$ plus an initialisation plus a stopping rule.</li>
<li><strong>Robustness to noise and outliers.</strong> A single far point should not move a centroid across the
data; medoids, density methods and trimming are the usual remedies.</li>
<li><strong>Insensitivity to the order of input records.</strong> Feeding the same rows in a different order
must not change the result; k-means is order-sensitive through its initialisation, single linkage is not.</li>
<li><strong>Ability to handle high dimensionality.</strong> In high dimensions distances concentrate — the
ratio of the nearest to the farthest neighbour tends to one — so the very notion of proximity degrades.</li>
<li><strong>Interpretability.</strong> The output must be describable to a domain expert: "cluster 3 is
high-spend, low-frequency" is usable; "cluster 3 is the third eigenvector direction" is not.</li>
<li><strong>Usability with constraints.</strong> Sometimes pairs must or must not be grouped (must-link and
cannot-link constraints); only some methods accept them.</li>
</ol>

<h3>Scalability: where the cost actually goes</h3>
<p>Two quantities dominate. First, the number of distance computations: k-means needs $nkd$ per iteration and
typically tens of iterations; hierarchical clustering needs $n^{2}/2$ distances just to start. Second, the
memory for the proximity matrix, which grows as $n^{2}$. Practical remedies are mini-batch sampling (k-means on
bootstrap batches), approximate nearest-neighbour indexes (k-d trees, ball trees, HNSW graphs) to avoid the
full matrix, and two-stage schemes such as BIRCH or CLARA that summarise the data first and cluster the summary.
A useful rule of thumb: exact hierarchical clustering is comfortable up to about $10^{4}$ rows, exact k-means
up to $10^{7}$ rows with a good implementation, and density methods in between, depending entirely on whether a
spatial index is available.</p>

<h3>A concrete example</h3>
<p>Twelve grocery baskets are encoded as binary vectors over six items. Two baskets that share bread and milk
have Jaccard distance $1-2/3=0.333$; two baskets that share nothing have distance $1$. The proximity matrix
therefore contains values in $\{0,0.333,0.5,0.667,1\}$ — a small discrete set. Single linkage will chain any
two baskets that share one item into the same cluster, while complete linkage will keep the groups tight. The
same data, two defensible answers. Which one is "correct" depends on whether the business question is "what
goes with what" (chaining is fine) or "which baskets are interchangeable" (tight groups are needed).</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$x,y\in\mathbb{R}^{d}$</td><td>two feature vectors</td></tr>
<tr><td>$D\in\mathbb{R}^{n\times n}$</td><td>proximity matrix, $D_{ij}=d(x_i,x_j)$</td></tr>
<tr><td>$C_1,\dots,C_k$</td><td>the clusters, a partition of $\{1,\dots,n\}$</td></tr>
<tr><td>$\mu_j$</td><td>centroid of $C_j$</td></tr>
<tr><td>$|C_j|$</td><td>number of points in $C_j$</td></tr>
<tr><td>$S(n,k)$</td><td>Stirling number of the second kind</td></tr>
</tbody>
</table>

<h3>The Minkowski family</h3>
$$d_p(x,y)=\left(\sum_{l=1}^{d}|x_l-y_l|^{p}\right)^{1/p},\qquad p\ge 1$$
<p>Three special cases carry names: $p=1$ is Manhattan, $p=2$ is Euclidean, and the limit $p\to\infty$ is
Chebyshev, $\max_l|x_l-y_l|$. The family is monotone in $p$ — for fixed $x,y$ the value $d_p$ decreases as $p$
grows — which is why changing $p$ changes which points look like outliers: Manhattan is robust, Chebyshev
reacts to a single bad coordinate. For $0\lt p\lt 1$ the triangle inequality fails and the result is not a
metric.</p>

<h3>Cosine and Jaccard</h3>
$$\cos(x,y)=\frac{x^{\top}y}{\lVert x\rVert\,\lVert y\rVert},\qquad d_{\cos}(x,y)=1-\cos(x,y)$$
$$J(A,B)=\frac{|A\cap B|}{|A\cup B|},\qquad d_J(A,B)=1-J(A,B)=\frac{|A\triangle B|}{|A\cup B|}$$
<p>Cosine ignores magnitude, so a document and its two-fold repetition are identical; this is exactly what is
wanted for term-frequency vectors of different lengths. Jaccard ignores joint absence: two baskets that share
neither item are not made "similar" by both lacking the other four, which is why Jaccard and not the simple
matching coefficient is the default for sparse binary data.</p>

<h3>Standardisation and its consequences</h3>
<p>For z-score standardisation each column is replaced by $z_{il}=(x_{il}-\bar{x}_l)/s_l$, after which every
column has zero mean and unit variance and Euclidean distance becomes</p>
$$d^{2}(z_i,z_j)=\sum_{l=1}^{d}\frac{(x_{il}-x_{jl})^{2}}{s_l^{2}}$$
<p>Each feature now contributes in units of its own standard deviation. This is a modelling decision, not
housekeeping: standardising gives an equal voice to a feature measured in paise and one measured in lakhs, and
it can equally destroy a genuine scale effect (body weight and height are not independent measurements in the
same sense).</p>

<h3>Counting partitions</h3>
<p>The number of ways to split $n$ distinct objects into exactly $k$ non-empty unlabelled groups is the
Stirling number of the second kind,</p>
$$S(n,k)=\frac{1}{k!}\sum_{j=0}^{k}(-1)^{j}\binom{k}{j}(k-j)^{n}$$
<p>with $S(n,2)=2^{n-1}-1$, $S(10,3)=9330$, and $S(20,4)=45{,}232{,}115{,}901$. The count explodes far faster
than any polynomial in $n$, which is the formal reason exact clustering is intractable and every practical
algorithm is a heuristic.</p>

<h3>Two canonical objectives</h3>
$$J_{\text{SSE}}=\sum_{j=1}^{k}\sum_{i\in C_j}\lVert x_i-\mu_j\rVert^{2}
\qquad\text{versus}\qquad
J_{\text{cut}}=\sum_{j=1}^{k}\frac{\sum_{i\in C_j}\sum_{l\notin C_j}D_{il}}{|C_j|}$$
<p>The first is k-means' objective: it rewards compactness. The second is a graph-cut objective: it rewards
separation relative to size and is the basis of spectral clustering and of the silhouette. They disagree —
SSE prefers equal-sized balls, the normalised cut happily returns a small, tight, well-separated group — and
that disagreement is the mathematical reason two methods can both be "right".</p>

<h3>Assumptions and limits</h3>
<p>All distance-based clustering assumes that the chosen dissimilarity encodes the domain notion of sameness,
that features are commensurable after the chosen transformation, and that the number of groups is small
relative to $n$. None of these can be checked against labels; they must be argued from the application.</p>

<h2>Algorithm and Working</h2>
<p>Any clustering procedure, whatever the family, performs the same five steps.</p>
<div class="steps"><ol>
<li>Represent each object as a feature vector or as a set, and record the type of every column.</li>
<li>Choose a dissimilarity consistent with those types: Euclidean or Mahalanobis for continuous, Jaccard for
binary, Gower for mixed, cosine for text.</li>
<li>Optionally transform: standardise, log-transform skewed counts, or reduce dimension with PCA.</li>
<li>Run the algorithm across a range of hyperparameters and record the labels and the criterion value.</li>
<li>Evaluate internally and by stability, then interpret the groups.</li>
</ol></div>

<pre><code class="lang-text">PROCEDURE generic_clustering(X, distance, family, hyper)
  1  validate column types and handle missing values
  2  transform X (standardise, log, or project) according to the chosen distance
  3  D <- pairwise dissimilarities, or leave implicit for centroid methods
  4  for each candidate setting in hyper do
  5      labels <- run family on (X or D, setting)
  6      record criterion(labels, D) and a stability estimate
  7  select the setting, describe each cluster by its feature profile
  8  return labels, profiles, and the diagnostics</code></pre>

<h3>Complexity of the families</h3>
<table class="tbl">
<thead><tr><th>Family</th><th>Time</th><th>Memory</th><th>Bottleneck</th></tr></thead>
<tbody>
<tr><td>k-means</td><td>$O(nkdT)$</td><td>$O(nd)$</td><td>number of iterations $T$ and choice of $k$</td></tr>
<tr><td>k-medoids (PAM)</td><td>$O(k(n-k)^{2})$ per swap phase</td><td>$O(n^{2})$ if the matrix is stored</td><td>medoid swaps</td></tr>
<tr><td>Agglomerative</td><td>$O(n^{3})$ naive, $O(n^{2}\log n)$ with a heap</td><td>$O(n^{2})$</td><td>the proximity matrix</td></tr>
<tr><td>DBSCAN</td><td>$O(n\log n)$ with an index, $O(n^{2})$ without</td><td>$O(n)$ plus the index</td><td>neighbour queries</td></tr>
<tr><td>Spectral</td><td>$O(n^{3})$ for the eigen-decomposition</td><td>$O(n^{2})$</td><td>the graph Laplacian</td></tr>
</tbody>
</table>

<h3>Hyperparameters</h3>
<ul>
<li>$k$: elbow, silhouette, gap statistic, or the number of groups the business can act on.</li>
<li>Linkage rule: single for chains, complete for tight balls, average for a compromise, Ward for minimum
variance.</li>
<li>$\varepsilon$ and MinPts for density methods: the $k$-distance knee and the smallest credible group.</li>
<li>Distance choice: this is a hyperparameter too, and it is usually the most consequential one.</li>
</ul>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Requires no labels, so it applies to any dataset that can be described by features.</li>
<li>Produces human-scale summaries: a handful of groups instead of millions of rows.</li>
<li>The output is directly actionable — segments, cohorts, neighbourhoods of similar records.</li>
<li>Cheap first-pass diagnostics: unexpected clusters often expose data problems such as unit changes or
duplicated feeds.</li>
<li>Family choice gives real flexibility over shape, noise handling and the need for $k$.</li>
</ul>
<h3>Disadvantages</h3>
<ul>
<li>No unique answer; "correct" depends on the distance, the algorithm and the hyperparameters.</li>
<li>Every method is a heuristic on an NP-hard problem, so results are local optima.</li>
<li>High sensitivity to scaling, distance choice and initialisation.</li>
<li>Validation is indirect: internal indices measure geometry, not usefulness.</li>
<li>Poor behaviour in high dimensions, where distances concentrate and every point looks equidistant.</li>
<li>Interpretation is manual and does not scale to hundreds of clusters.</li>
</ul>
<h3>Assumptions and failure cases</h3>
<ul>
<li>Mixed-type data clustered with Euclidean distance on one-hot columns silently weights the many-valued
categorical column more heavily.</li>
<li>Unstandardised data lets one column own the distance.</li>
<li>Duplicate rows inflate a cluster and pull a centroid.</li>
<li>Clusters of very different density defeat any single global threshold.</li>
<li>With $d$ in the thousands and $n$ in the hundreds, essentially every method returns noise.</li>
</ul>
<h3>When clustering is the wrong tool</h3>
<p>If a target exists and prediction is the goal, use a supervised model — clustering then becomes a feature
engineering step at best. If the data are a time series, cluster the series by shape (correlation or DTW
distance), not the individual timestamps. If the goal is to rank records by unusualness, use anomaly detection
directly rather than clustering and looking for the smallest group.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — four distance measures between two points</p>
<p><strong>Given.</strong> $x=(1,2)$ and $y=(4,6)$.</p>
<p><strong>Find.</strong> Euclidean, Manhattan, Chebyshev and cosine distance, and the effect of z-score
standardisation when the two columns have standard deviations $s_1=2$ and $s_2=0.5$.</p>
<p><strong>Formula.</strong> $d_p=(\sum_l|x_l-y_l|^{p})^{1/p}$; $d_{\cos}=1-\frac{x^{\top}y}{\lVert x\rVert\lVert y\rVert}$.</p>
<p><strong>Step 1.</strong> Coordinate differences: $\Delta_1=1-4=-3$, $\Delta_2=2-6=-4$, so
$|\Delta|=(3,4)$.</p>
<p><strong>Step 2.</strong> Euclidean: $\sqrt{3^{2}+4^{2}}=\sqrt{9+16}=\sqrt{25}=5.000$. Manhattan:
$3+4=7.000$. Chebyshev: $\max(3,4)=4.000$.</p>
<p><strong>Step 3.</strong> Cosine: $x^{\top}y=1\times4+2\times6=16$; $\lVert x\rVert=\sqrt{1+4}=\sqrt5=2.236$;
$\lVert y\rVert=\sqrt{16+36}=\sqrt{52}=7.211$. So $\cos=16/(2.236\times7.211)=16/16.125=0.9923$ and
$d_{\cos}=1-0.9923=0.0077$.</p>
<p><strong>Step 4.</strong> Standardise: $\Delta_1/s_1=3/2=1.5$ and $\Delta_2/s_2=4/0.5=8$. The standardised
Euclidean distance is $\sqrt{1.5^{2}+8^{2}}=\sqrt{2.25+64}=\sqrt{66.25}=8.140$.</p>
<p><strong>Answer.</strong> $d_2=5.000$, $d_1=7.000$, $d_\infty=4.000$, $d_{\cos}=0.0077$. After
standardisation the distance rises from $5.000$ to $8.140$ and the second coordinate contributes
$8^{2}/66.25=96.6\%$ of the squared distance instead of $16/25=64\%$: the low-variance feature now dominates,
which is precisely the intended effect of scaling but also a warning about how much the answer depends on it.</p>
<p class="p-note"><strong>Common mistake.</strong> Reporting cosine similarity ($0.9923$) where a distance is
required. Similarity and distance move in opposite directions; mixing them up reverses every ranking.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — Jaccard proximity matrix and a manual partition</p>
<p><strong>Given.</strong> Four baskets over the items {bread, milk, butter, beer, diapers, cola}:
$A=\{\text{bread, milk, butter}\}$, $B=\{\text{bread, milk}\}$, $C=\{\text{beer, diapers}\}$,
$D=\{\text{beer, diapers, cola}\}$.</p>
<p><strong>Find.</strong> The Jaccard distance matrix, the simple matching coefficient for $A$ versus $B$, and
the partition obtained by cutting at distance $0.5$.</p>
<p><strong>Formula.</strong> $d_J(A,B)=1-|A\cap B|/|A\cup B|$; SMC $=$ (number of matching coordinates)$/d$.</p>
<p><strong>Step 1.</strong> $A$ vs $B$: $|A\cap B|=2$ (bread, milk), $|A\cup B|=3$ (adds butter), so
$d_J=1-2/3=0.333$.</p>
<p><strong>Step 2.</strong> $C$ vs $D$: $|C\cap D|=2$, $|C\cup D|=3$ (adds cola), so $d_J=0.333$.
Every cross pair ($A$ or $B$ with $C$ or $D$) has an empty intersection, so $d_J=1-0/5=1.000$.</p>
<p><strong>Step 3.</strong> The proximity matrix is
$\begin{pmatrix}0\&0.333\&1\&1\\0.333\&0\&1\&1\\1\&1\&0\&0.333\\1\&1\&0.333\&0\end{pmatrix}$.</p>
<p><strong>Step 4.</strong> SMC for $A$ vs $B$: the binary vectors over six items are
$A=(1,1,1,0,0,0)$ and $B=(1,1,0,0,0,0)$. Matches: two $1$s and three $0$s, five of six, so
$\text{SMC}=5/6=0.833$ and the SMC distance is $0.167$ — half the Jaccard distance, because the three joint
absences were counted as evidence of similarity.</p>
<p><strong>Answer.</strong> $d_J(A,B)=d_J(C,D)=0.333$ and all cross distances are $1.000$. Cutting at
$0.5$ gives $\{A,B\}$ and $\{C,D\}$ — a clean two-cluster solution that any of the families would reproduce on
this matrix. Note that $A$ and $B$ are not identical (one extra item), so the clusters are not trivial.</p>
<p class="p-note"><strong>Common mistake.</strong> Using SMC on sparse binary data. When most entries are zero,
joint absence dominates and every pair looks similar; Jaccard deliberately ignores it.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — is cosine distance a metric, and how many partitions exist?</p>
<p><strong>Given.</strong> $a=(1,0)$, $b=(1,1)$, $c=(0,1)$; and a dataset with $n=10$ points to be split into
$k=3$ groups.</p>
<p><strong>Find.</strong> Whether cosine distance satisfies the triangle inequality, and the number of possible
partitions.</p>
<p><strong>Formula.</strong> $d_{\cos}(x,y)=1-\frac{x^{\top}y}{\lVert x\rVert\lVert y\rVert}$;
$S(n,k)=\frac{1}{k!}\sum_{j=0}^{k}(-1)^{j}\binom{k}{j}(k-j)^{n}$.</p>
<p><strong>Step 1.</strong> $d_{\cos}(a,b)$: $a^{\top}b=1$, $\lVert a\rVert=1$, $\lVert b\rVert=\sqrt2$, so
$\cos=1/\sqrt2=0.7071$ and $d=0.2929$. By symmetry $d_{\cos}(b,c)=0.2929$.</p>
<p><strong>Step 2.</strong> $d_{\cos}(a,c)$: $a^{\top}c=0$, so $\cos=0$ and $d=1.000$.</p>
<p><strong>Step 3.</strong> Check the inequality: $d(a,b)+d(b,c)=0.2929+0.2929=0.5858$, which is strictly less
than $d(a,c)=1.000$. The triangle inequality fails, so cosine distance is not a metric — it is a
semi-metric.</p>
<p><strong>Step 4.</strong> Partitions for $n=10$, $k=3$:
$S(10,3)=\frac{1}{6}\left[3^{10}-3\cdot2^{10}+3\cdot1^{10}\right]
=\frac{1}{6}\left[59049-3072+3\right]=\frac{1}{6}\times55980=9330$.</p>
<p><strong>Answer.</strong> Cosine distance violates the triangle inequality (a concrete counterexample, not a
rare edge case — any two points straddling an orthogonal pair do it), and there are $9330$ distinct ways to
split ten points into three groups. Exhaustive search over $9330$ partitions is still feasible by brute force,
but at $n=20$, $k=4$ the count is $45{,}232{,}115{,}901$, which is why every practical algorithm is a
heuristic.</p>
<p class="p-note"><strong>Common mistake.</strong> Assuming any reasonable dissimilarity can be fed to a
metric-tree index. A tree built on a non-metric silently prunes branches that should have been searched and
returns wrong nearest neighbours.</p>
</div>

<h2>Python Implementation</h2>
<p>The from-scratch block builds the proximity matrices for three measures and checks the metric axioms
directly, which is the fastest way to build intuition about what each measure does.</p>

<pre><code class="lang-python">import numpy as np

def euclidean(X):
    diff = X[:, None, :] - X[None, :, :]
    return np.sqrt((diff ** 2).sum(axis=2))

def manhattan(X):
    diff = X[:, None, :] - X[None, :, :]
    return np.abs(diff).sum(axis=2)

def cosine_distance(X):
    norms = np.linalg.norm(X, axis=1, keepdims=True)
    U = X / np.maximum(norms, 1e-12)          # guard against a zero vector
    return 1.0 - U @ U.T

def jaccard_matrix(sets):
    n = len(sets)
    D = np.zeros((n, n))
    for i in range(n):
        for j in range(n):
            inter = len(sets[i] & sets[j])
            union = len(sets[i] | sets[j])
            D[i, j] = 1.0 - inter / union if union else 0.0
    return D

X = np.array([[1.0, 2.0], [4.0, 6.0], [5.0, 6.0]])
print("euclidean\n", np.round(euclidean(X), 4))
print("manhattan\n", np.round(manhattan(X), 4))
print("cosine\n", np.round(cosine_distance(X), 4))

A = {"bread", "milk", "butter"}
B = {"bread", "milk"}
C = {"beer", "diapers"}
D = {"beer", "diapers", "cola"}
print("jaccard\n", np.round(jaccard_matrix([A, B, C, D]), 4))

# metric checks on the cosine matrix
a, b, c = np.array([1.0, 0.0]), np.array([1.0, 1.0]), np.array([0.0, 1.0])
M = cosine_distance(np.vstack([a, b, c]))
print("triangle holds?", M[0, 2] <= M[0, 1] + M[1, 2])   # False: cosine is not a metric</code></pre>
<p>Each function returns a full symmetric matrix; the three-index trick
<code>X[:, None, :] - X[None, :, :]</code> builds every pairwise difference in one array of shape
$n\times n\times d$, which is fast but costs $O(n^{2}d)$ memory — fine for a thousand rows, not for a million.
The guard <code>np.maximum(norms, 1e-12)</code> prevents division by zero for an all-zero vector, a real case
for empty documents. Expect the Euclidean block to print $5.0$ at position $(0,1)$ and the Jaccard block to
print $0.3333$ at $(0,1)$ and $1.0$ everywhere in the cross-block, matching the hand computation. The final
line prints <code>False</code>, confirming the counterexample from Problem 3.</p>

<p>The scikit-learn version computes the same matrices with compiled code and adds the measures that are
tedious to write by hand.</p>

<pre><code class="lang-python">import numpy as np
from sklearn.metrics import pairwise_distances
from sklearn.preprocessing import StandardScaler

X = np.array([[1.0, 2.0], [4.0, 6.0], [5.0, 6.0]])

for metric in ["euclidean", "manhattan", "chebyshev", "cosine"]:
    D = pairwise_distances(X, metric=metric)
    print(metric, np.round(D[0], 4))

# binary data: jaccard works on 0/1 rows
T = np.array([[1, 1, 1, 0, 0, 0],     # basket A
              [1, 1, 0, 0, 0, 0],     # basket B
              [0, 0, 0, 1, 1, 0],     # basket C
              [0, 0, 0, 1, 1, 1]])    # basket D
print("jaccard\n", np.round(pairwise_distances(T, metric="jaccard"), 4))

# scaling changes the geometry, so it is part of the model
Xs = StandardScaler().fit_transform(X)
print("euclidean after scaling\n", np.round(pairwise_distances(Xs), 4))</code></pre>
<p><code>pairwise_distances</code> handles the $n\times n$ construction, the metric dispatch and the numerical
guards. The printed first row of each matrix reproduces the values from Problem 1: $5.0000$ for Euclidean,
$7.0000$ for Manhattan, $4.0000$ for Chebyshev and $0.0077$ for cosine. The Jaccard matrix on the four baskets
matches Problem 2 exactly. The final block is the practical lesson: after <code>StandardScaler</code> the
distances change, so any claim about "the clusters" must specify the scaling as part of the method.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Aspect</th><th>Centroid view</th><th>Graph / density view</th><th>Probabilistic view</th></tr></thead>
<tbody>
<tr><td>Cluster shape</td><td>convex, isotropic</td><td>arbitrary</td><td>ellipsoidal</td></tr>
<tr><td>Noise handling</td><td>none (every point is assigned)</td><td>explicit noise label</td><td>low likelihood, still assigned</td></tr>
<tr><td>Needs $k$</td><td>yes</td><td>no, needs $\varepsilon$</td><td>yes</td></tr>
<tr><td>Output</td><td>hard labels</td><td>hard labels plus noise</td><td>responsibilities</td></tr>
<tr><td>Typical cost</td><td>$O(nkd)$ per iteration</td><td>$O(n\log n)$ with an index</td><td>$O(nkd^{2})$ per iteration</td></tr>
<tr><td>Representative</td><td>k-means, k-medoids</td><td>DBSCAN, OPTICS, single linkage</td><td>Gaussian mixture, EM</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>1. Give two different definitions of a cluster.</strong> Centroid-based (points nearer one
representative than any other) and density-based (a maximal connected high-density region); they yield
different answers on the same data, e.g. concentric rings.</p>
<p><strong>2. What are the four axioms of a metric?</strong> Non-negativity, identity of indiscernibles,
symmetry, and the triangle inequality. Cosine and correlation distance fail the last.</p>
<p><strong>3. Why is the proximity matrix symmetric with a zero diagonal?</strong> Because the dissimilarity is
symmetric, $d(x_i,x_j)=d(x_j,x_i)$, and $d(x,x)=0$; only $n(n-1)/2$ values are distinct.</p>
<p><strong>4. Why does Jaccard beat the simple matching coefficient on market baskets?</strong> Joint absence
carries no information in sparse data; Jaccard ignores it and normalises by the union instead of by $d$.</p>
<p><strong>5. What limits hierarchical clustering on large data?</strong> The $O(n^{2})$ proximity matrix and
$O(n^{3})$ naive time; the matrix alone is 400 MB at $n=10^{4}$ in float64 and 40 GB at $n=10^{5}$.</p>
<p><strong>6. State two desiderata that conflict.</strong> Discovering arbitrary shapes and being robust to
noise: density methods satisfy the first but need a density threshold, and a single threshold cannot serve
clusters of very different density.</p>

<h3>Long-answer questions (outline)</h3>
<p><strong>1. "Compare the five clustering families on shape, $k$, noise and cost."</strong> Use the comparison
table as the skeleton, then give one dataset on which each family fails.</p>
<p><strong>2. "Discuss the desiderata of a good clustering algorithm."</strong> Take the nine desiderata in
order, state why each matters, name a method that satisfies it and one that does not, and finish with the
trade-off: no method satisfies all nine.</p>
<p><strong>3. "Explain how the choice of distance changes the result."</strong> Work through Problem 1 and
Problem 2 as evidence: the same four points give different neighbours under Euclidean and cosine, and the same
four baskets give distance $0.167$ under SMC but $0.333$ under Jaccard.</p>

<h3>Derivation-based questions</h3>
<p><strong>1. Show that the Minkowski distance is monotone decreasing in $p$ for $p\ge1$.</strong> Write
$u_l=|x_l-y_l|\ge0$ and $d_p=\lVert u\rVert_p$. For $1\le p\le q$, bound the larger power by the smaller one:
$\lVert u\rVert_q^{q}=\sum_l u_l^{q}=\sum_l u_l^{p}\,u_l^{q-p}\le\left(\max_l u_l\right)^{q-p}\sum_l u_l^{p}
=\lVert u\rVert_\infty^{q-p}\,\lVert u\rVert_p^{p}$. Since $\lVert u\rVert_\infty\le\lVert u\rVert_p$, this is
at most $\lVert u\rVert_p^{q-p}\cdot\lVert u\rVert_p^{p}=\lVert u\rVert_p^{q}$, so
$\lVert u\rVert_q\le\lVert u\rVert_p$. Hence $d_p\ge d_q$ and Chebyshev is the smallest of the three named
cases, exactly as Problem 1 shows ($4\lt 5\lt 7$).</p>
<p><strong>2. Derive the Euclidean distance after z-score standardisation.</strong> Substitute
$z_{il}=(x_{il}-\bar{x}_l)/s_l$ into $\sum_l(z_{il}-z_{jl})^{2}$; the means cancel in the difference, leaving
$\sum_l (x_{il}-x_{jl})^{2}/s_l^{2}$, a weighted Euclidean distance with weights $1/s_l^{2}$.</p>

<h3>Common misconceptions</h3>
<ul>
<li>"A cluster is a group of nearby points." Only under the centroid view; density and graph views define
clusters that are not convex.</li>
<li>"More clusters always reveal more structure." They always reduce the objective and always fragment the
groups.</li>
<li>"Standardisation is preprocessing, not modelling." It changes the geometry and therefore the answer.</li>
<li>"Any dissimilarity can be used with any algorithm." Metric-dependent indexes and pruning break on
non-metric dissimilarities.</li>
<li>"Clustering scales because k-means scales." k-means does; hierarchical and spectral do not.</li>
</ul>
`,
  quiz: [
    {
      q: "Which property distinguishes a metric from a general dissimilarity?",
      options: ["Non-negativity", "The triangle inequality", "Symmetry", "A zero diagonal"],
      answer: 1,
      explain: "Cosine and correlation distances are non-negative, symmetric and zero on the diagonal, but they violate the triangle inequality, so they are semi-metrics.",
      level: "intermediate"
    },
    {
      q: "Two baskets share 2 items and have 3 distinct items in total between them. The Jaccard distance is",
      options: ["0.333", "0.667", "1.500", "0.500"],
      answer: 0,
      explain: "J = 2/3 = 0.667 similarity, so distance = 1 - 0.667 = 0.333.",
      level: "basic"
    },
    {
      q: "For $n=10$ points and $k=3$ groups, the number of distinct partitions is",
      options: ["120", "1024", "9330", "59049"],
      answer: 2,
      explain: "The Stirling number of the second kind S(10,3) = (3^10 - 3*2^10 + 3)/6 = 55980/6 = 9330. 1024 is 2^10 and 59049 is 3^10.",
      level: "advanced"
    },
    {
      q: "Which statement about the proximity matrix is true?",
      options: ["It stores n^2 independent values", "It stores n(n-1)/2 independent values for a symmetric dissimilarity", "It must be positive definite", "It is only defined for Euclidean distance"],
      answer: 1,
      explain: "Symmetry and a zero diagonal leave n(n-1)/2 distinct entries; positive definiteness is a property of kernels, not of dissimilarity matrices.",
      level: "basic"
    },
    {
      q: "Increasing $p$ in the Minkowski distance from 1 to 2 to infinity makes the distance",
      options: ["Increase", "Decrease", "Stay the same", "Become undefined"],
      answer: 1,
      explain: "d_p is monotone decreasing in p for p >= 1, so Manhattan (7) exceeds Euclidean (5) exceeds Chebyshev (4) on the same pair.",
      level: "intermediate"
    },
    {
      q: "Which desideratum is most directly violated by k-means on concentric rings?",
      options: ["Scalability", "Discovery of clusters of arbitrary shape", "Insensitivity to input order", "Interpretability"],
      answer: 1,
      explain: "k-means partitions by distance to centroids, producing convex cells, so a ring is cut radially. Density or graph methods recover the rings.",
      level: "intermediate"
    },
    {
      q: "The practical reason hierarchical clustering is limited to a few tens of thousands of rows is",
      options: ["Its time complexity is exponential", "The O(n^2) proximity matrix and O(n^3) naive merge search", "It requires labels", "It cannot use Euclidean distance"],
      answer: 1,
      explain: "The memory for the matrix grows quadratically and the naive closest-pair search is cubic; neither is exponential, and no labels are involved.",
      level: "advanced"
    }
  ],
  formulas: [
    {
      name: "Minkowski distance",
      tex: "d_p(x,y)=\\left(\\sum_{l=1}^{d}|x_l-y_l|^{p}\\right)^{1/p}",
      vars: "d = dimensions, p = order; p=1 Manhattan, p=2 Euclidean, p to infinity Chebyshev",
      when: "Continuous features; p trades robustness (small p) against sensitivity to one coordinate (large p).",
      topic: "m3-03"
    },
    {
      name: "Cosine distance",
      tex: "d_{\\cos}(x,y)=1-\\frac{x^{\\top}y}{\\lVert x\\rVert\\,\\lVert y\\rVert}",
      vars: "x, y = feature vectors; the denominator is the product of their lengths",
      when: "Text and embedding vectors where direction matters and magnitude does not; not a metric.",
      topic: "m3-03"
    },
    {
      name: "Jaccard distance",
      tex: "d_J(A,B)=1-\\frac{|A\\cap B|}{|A\\cup B|}",
      vars: "A, B = sets or binary baskets; the intersection is the shared items",
      when: "Sparse binary data such as market baskets, where joint absence carries no information.",
      topic: "m3-03"
    },
    {
      name: "Stirling number of the second kind",
      tex: "S(n,k)=\\frac{1}{k!}\\sum_{j=0}^{k}(-1)^{j}\\binom{k}{j}(k-j)^{n}",
      vars: "n = objects, k = non-empty groups",
      when: "Counting the search space of partitional clustering; S(10,3)=9330, S(20,4) is about 4.5e10.",
      topic: "m3-03"
    },
    {
      name: "Within-cluster sum of squares",
      tex: "J_{\\text{SSE}}=\\sum_{j=1}^{k}\\sum_{i\\in C_j}\\lVert x_i-\\mu_j\\rVert^{2}",
      vars: "C_j = cluster j, mu_j = its centroid, k = number of clusters",
      when: "The objective of k-means and the basis of the elbow plot and the silhouette.",
      topic: "m3-03"
    }
  ]
},

{
  id: "m3-04",
  module: 3,
  moduleTitle: "Unsupervised Learning",
  title: "K-Means Clustering",
  subtitle: "Minimising the within-cluster sum of squares by alternating assignment and update",
  order: 4,
  summary: "k-means alternates nearest-centroid assignment with centroid recomputation to minimise the within-cluster sum of squares, converging to a local optimum that depends on initialisation.",
  tags: ["k-means", "Lloyd", "WCSS", "elbow", "silhouette", "k-means++"],
  viz: "kmeans",
  body: String.raw`
<p class="lead">k-means is the most widely used clustering algorithm in the world, and the reason is that its
objective is simple enough to differentiate and its iterations are cheap enough to run on millions of rows.
Everything else about it — the local optima, the sensitivity to initialisation, the need for $k$ — follows
from that objective.</p>

<h2>Conceptual Foundation</h2>

<h3>The problem it solves</h3>
<p>Given $n$ points $x_1,\dots,x_n\in\mathbb{R}^{d}$ and an integer $k$, partition the points into $k$
non-empty groups so that the total squared distance from each point to the centre of its own group is as small
as possible. The centre of a group is its mean, and the quantity being minimised is the
<em>within-cluster sum of squares</em> (WCSS), also called inertia or the distortion.</p>
<p>The minimisation is over all partitions, and there are $S(n,k)$ of them — $9330$ for $n=10,k=3$ and about
$4.5\times10^{10}$ for $n=20,k=4$. The exact problem is NP-hard even in the plane for general $k$. Lloyd's
algorithm, published in 1957 for pulse-code modulation and independently rediscovered many times in
clustering, does not solve it. It finds a <em>local</em> optimum by alternating two exact sub-solutions, and
it is fast, which is why it is used everywhere.</p>

<h3>The two steps, intuitively</h3>
<p>The objective has two sets of unknowns: the assignment of points to clusters, and the positions of the
centres. Each is easy if the other is fixed.</p>
<ul>
<li><strong>If the centres are known</strong>, the best assignment for a point is simply the nearest centre —
no other choice can lower that point's contribution to the sum.</li>
<li><strong>If the assignments are known</strong>, the best position for a centre is the mean of the points
assigned to it — the mean is the unique minimiser of the sum of squared deviations.</li>
</ul>
<p>So k-means alternates: assign, update, assign, update, until nothing changes. This is the same pattern as
coordinate descent, and it is the hard-assignment limit of the expectation–maximisation algorithm for a
Gaussian mixture with equal spherical covariances.</p>
<div class="callout tip"><p class="c-title">Intuition</p><p>Imagine $k$ magnets on a table and iron filings that
snap to the nearest magnet. Then move each magnet to the average position of the filings attached to it. The
filings re-snap, the magnets move again. The total squared stretch of the elastic bands eventually stops
shrinking — but which arrangement you end in depends on where you first dropped the magnets.</p></div>

<h3>Key terminology</h3>
<ul>
<li><strong>Centroid</strong>: the arithmetic mean of a cluster, $\mu_j$; not necessarily one of the data
points. k-medoids instead uses an actual member, which allows arbitrary distances.</li>
<li><strong>Inertia / WCSS / distortion</strong>: the objective value; the sum of squared distances from points
to their own centroid.</li>
<li><strong>Hard assignment</strong>: each point belongs to exactly one cluster, as opposed to the soft
responsibilities of a mixture model.</li>
<li><strong>Empty cluster</strong>: a centroid that receives no points; the mean is undefined and must be
handled explicitly.</li>
<li><strong>Voronoi cell</strong>: the region of space closer to a given centroid than to any other; the final
partition is exactly the Voronoi tessellation of the final centroids.</li>
</ul>

<h3>Why initialisation matters so much</h3>
<p>Lloyd's algorithm is a descent method on a non-convex surface. With a poor start it can converge to a
solution that is clearly worse than another available one — two natural groups split across the middle, or
three groups merged into two. The standard remedies are multiple restarts with the best inertia kept,
k-means++ seeding, and, in the extreme, an exhaustive search over a sample of starting configurations. In
practice k-means++ with ten restarts removes almost all of the variability on well-separated data.</p>

<h3>Choosing $k$</h3>
<p>$k$ is not learned; it is chosen. Three tools are standard. The <strong>elbow method</strong> plots inertia
against $k$ and looks for the point where the curve stops falling steeply; the inertia always decreases, so
only a change in slope is informative. The <strong>silhouette</strong> compares each point's average distance
to its own cluster with its average distance to the nearest other cluster, and averages over points; it peaks
at a defensible $k$ and does not require the clusters to be convex. The <strong>gap statistic</strong>
compares the observed inertia with the inertia expected on data with no cluster structure at all. All three
are heuristics; the honest procedure is to combine them with domain judgement about how many groups the
application can act on.</p>

<h3>Where k-means is used</h3>
<ul>
<li>Customer segmentation on standardised behavioural features.</li>
<li>Vector quantisation and image colour reduction: each pixel colour is replaced by its centroid colour, so
$k=16$ gives a 16-colour palette.</li>
<li>Compression of embeddings: cluster a large corpus and keep only the centroids for fast approximate search
(the coarse quantiser of an inverted-file index).</li>
<li>Preprocessing for supervised models: cluster-stratified sampling, and cluster membership as a categorical
feature.</li>
<li>Document grouping on TF-IDF or embedding vectors, usually after reducing dimension.</li>
</ul>

<h3>A concrete example</h3>
<p>Six points in the plane, $k=2$: $P_1=(1,1)$, $P_2=(2,1)$, $P_3=(4,3)$, $P_4=(5,4)$, $P_5=(1,2)$,
$P_6=(4,5)$. Starting from $P_1$ and $P_4$ as initial centroids, one assignment step puts
$\{P_1,P_2,P_5\}$ with the first centre and $\{P_3,P_4,P_6\}$ with the second; the update step moves the
centres to $(1.333,1.333)$ and $(4.333,4.000)$, and the inertia falls from $6.000$ to $4.000$. The next
assignment step reproduces exactly the same partition, so the algorithm stops. The full arithmetic is worked
out in Problem 1 and Problem 2 below.</p>

<h3>Connections</h3>
<p>k-means is a special case of Gaussian mixture modelling (hard assignment, shared spherical covariance); its
objective is the same within-cluster sum of squares that appears in linear discriminant analysis, in
vector-quantisation distortion measures, and in the k-nearest-neighbour error bound; its assignment step is a
nearest-neighbour query, so it can be accelerated with k-d trees; and spectral clustering can be viewed as
k-means applied in the eigenvector space of a graph Laplacian, which is why spectral methods handle
non-convex shapes that k-means cannot.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$n,d$</td><td>number of points, number of features</td></tr>
<tr><td>$k$</td><td>number of clusters (fixed, chosen by the user)</td></tr>
<tr><td>$C_j$</td><td>set of indices of points assigned to cluster $j$</td></tr>
<tr><td>$\mu_j\in\mathbb{R}^{d}$</td><td>centroid of cluster $j$</td></tr>
<tr><td>$r_{ij}\in\{0,1\}$</td><td>indicator that point $i$ is assigned to cluster $j$</td></tr>
<tr><td>$J$</td><td>the WCSS objective</td></tr>
<tr><td>$T$</td><td>number of iterations executed</td></tr>
</tbody>
</table>

<h3>The objective</h3>
$$J(C_1,\dots,C_k)=\sum_{j=1}^{k}\sum_{i\in C_j}\lVert x_i-\mu_j\rVert^{2},
\qquad \mu_j=\frac{1}{|C_j|}\sum_{i\in C_j}x_i$$
<p>Equivalently, using the assignment indicators, $J=\sum_{i=1}^{n}\sum_{j=1}^{k}r_{ij}\lVert x_i-\mu_j\rVert^{2}$
subject to $\sum_j r_{ij}=1$ for every $i$ and $r_{ij}\in\{0,1\}$. The constraint is what makes the problem
combinatorial: without it, each point would send all its mass to its nearest centre and the remaining problem
would still be non-convex in the centres jointly.</p>

<h3>Derivation of the assignment step</h3>
<p>Fix the centroids $\mu_1,\dots,\mu_k$. The objective separates over points, because the constraint couples
the $r_{ij}$ only within a single $i$:</p>
$$J=\sum_{i=1}^{n}\left(\sum_{j=1}^{k}r_{ij}\lVert x_i-\mu_j\rVert^{2}\right)$$
<p>For a single point $i$, exactly one $r_{ij}$ equals one, so the inner sum equals
$\lVert x_i-\mu_{j(i)}\rVert^{2}$ where $j(i)$ is the chosen cluster. This is minimised by choosing the
cluster with the smallest squared distance:</p>
$$j(i)=\arg\min_{j\in\{1,\dots,k\}}\lVert x_i-\mu_j\rVert^{2}$$
<p>No approximation is involved: given the centroids, this assignment is globally optimal.</p>

<h3>Derivation of the update step</h3>
<p>Fix the assignment, so that $C_j=\{i:r_{ij}=1\}$ is known. The objective becomes a sum of independent
quadratic functions, one per cluster:</p>
$$J(\mu_1,\dots,\mu_k)=\sum_{j=1}^{k}\left[\sum_{i\in C_j}(x_i-\mu_j)^{\top}(x_i-\mu_j)\right]$$
<p>Differentiate the $j$-th bracket with respect to the vector $\mu_j$. Using
$\frac{\partial}{\partial\mu}(x-\mu)^{\top}(x-\mu)=-2(x-\mu)$,</p>
$$\frac{\partial}{\partial\mu_j}\sum_{i\in C_j}(x_i-\mu_j)^{\top}(x_i-\mu_j)
=-2\sum_{i\in C_j}(x_i-\mu_j)$$
<p>Setting the gradient to zero:</p>
$$-2\sum_{i\in C_j}x_i+2|C_j|\mu_j=0
\ \Longrightarrow\
\mu_j=\frac{1}{|C_j|}\sum_{i\in C_j}x_i$$
<p>The Hessian of the bracket is $2|C_j|I$, which is positive definite whenever $C_j$ is non-empty, so this
stationary point is the unique minimum. That is the whole derivation: the update step is not a heuristic, it is
the exact minimiser given the assignments.</p>

<h3>Monotone descent and termination</h3>
<p>Let $J^{(t)}$ be the objective after the $t$-th update. Two facts give monotonicity.</p>
<ol>
<li>The assignment step cannot increase $J$: each point moves to a centre at least as close as its previous
one, and every other point's contribution is unchanged.</li>
<li>The update step cannot increase $J$: the mean minimises the sum of squared deviations within the cluster,
so replacing the old centre by the new one can only lower that cluster's term.</li>
</ol>
<p>Hence $J^{(0)}\ge J^{(1)}\ge J^{(2)}\ge\cdots\ge0$. There are only finitely many partitions, $S(n,k)$, so
the sequence cannot strictly decrease forever: it reaches a value that repeats, and because the algorithm is
deterministic given the current state, it must then cycle with period one — that is, it has converged. In
practice convergence takes tens of iterations; the worst case is exponential in $n$ but is never observed.</p>

<h3>Why the limit is only a local optimum</h3>
<p>The proof above shows that the final state is a partition in which every point is closer to its own centre
than to any other, and every centre is the mean of its cluster. Such a state is a fixed point of the
alternation and is called <em>locally optimal</em>. The objective is not convex in the joint variables, so
different starting points lead to different fixed points with different values of $J$; nothing in the
algorithm can tell whether a better fixed point exists. Adding more restarts reduces, but does not eliminate,
the risk.</p>

<h3>k-means++ seeding</h3>
<p>Instead of picking $k$ points uniformly, choose the first uniformly and each subsequent centre with
probability proportional to the squared distance to the nearest already-chosen centre:</p>
$$P(x)=\frac{D(x)^{2}}{\sum_{x'\in X}D(x')^{2}},\qquad D(x)=\min_{c\in\mathcal{C}}\lVert x-c\rVert$$
<p>where $\mathcal{C}$ is the set of centres chosen so far. Points already well represented get almost no
chance of being chosen again, so the seeds spread out. The theoretical guarantee is that the expected inertia
of the resulting solution is within $O(\log k)$ of the optimum, and empirically it makes multiple restarts
unnecessary.</p>

<h3>The silhouette</h3>
<p>For point $i$ in cluster $C$, let $a(i)$ be its mean distance to the other members of $C$ and $b(i)$ its
mean distance to the members of the nearest other cluster. Then</p>
$$s(i)=\frac{b(i)-a(i)}{\max\{a(i),b(i)\}}\in[-1,1],\qquad S=\frac{1}{n}\sum_{i=1}^{n}s(i)$$
<p>A value near $1$ means the point is much closer to its own cluster; near $0$ it sits on a boundary; below
$0$ it is probably in the wrong cluster. The mean $S$ can be compared across $k$, and the per-cluster means
identify which clusters are weak. The cost is the full $n\times n$ distance matrix unless the distances are
computed on the fly, which is why it is usually evaluated on a sample for large $n$.</p>

<h3>Complexity</h3>
<p>One iteration costs $O(nkd)$ for the assignment (each of $n$ points compared with $k$ centres in $d$
dimensions) and $O(nd)$ for the update. With $T$ iterations the total is $O(nkdT)$, and $T$ is typically
between ten and a few hundred. Space is $O(nd)$ for the data plus $O(nk)$ or $O(n)$ for the assignments and
$O(kd)$ for the centres — notably, k-means never forms the $n\times n$ proximity matrix. Mini-batch k-means
replaces the full pass with a sample of size $b$, giving $O(bkdT)$ per step and making the method viable for
streaming data.</p>

<h3>Assumptions and limitations</h3>
<ul>
<li>Clusters are assumed convex and roughly isotropic in the chosen metric; elongated or nested clusters are
mis-split.</li>
<li>All clusters are implicitly weighted equally, so a large cluster can be split to accommodate a small one.</li>
<li>Every point must be assigned, so outliers drag centroids; k-medoids or trimming is the remedy.</li>
<li>The objective is dominated by large distances because of the square, so a single far point can outweigh
many close ones.</li>
<li>The result depends on scaling; features must be standardised unless their units are genuinely comparable.</li>
</ul>

<h2>Algorithm and Working</h2>

<h3>Lloyd's algorithm</h3>
<pre><code class="lang-text">ALGORITHM Lloyd_kmeans(X, k, max_iter, tol)
  input : X = {x_1,...,x_n} in R^d, number of clusters k
  output: labels r and centroids mu

  1  initialise mu_1,...,mu_k               // k-means++ or random distinct points
  2  J_prev <- +infinity
  3  for t = 1 to max_iter do
  4      // assignment step
  5      for i = 1 to n do
  6          j(i) <- argmin_j || x_i - mu_j ||^2
  7      // update step
  8      for j = 1 to k do
  9          C_j <- { i : j(i) = j }
 10          if C_j is empty then
 11              mu_j <- re-seed (farthest point from its centre, or a random point)
 12          else
 13              mu_j <- (1/|C_j|) * sum_{i in C_j} x_i
 14      J <- sum_j sum_{i in C_j} || x_i - mu_j ||^2
 15      if |J_prev - J| <= tol * J_prev then break     // converged
 16      J_prev <- J
 17  return j(.), mu</code></pre>

<h3>Training versus prediction</h3>
<p>Fitting produces the $k$ centroids. Assigning a new point requires only $k$ distance computations —
$O(kd)$ — and returns the nearest centroid's index. This is why k-means is often described as a
<em>prototype</em> method: the model is the small set of centroids, not the training data. Note that the
cluster numbering is arbitrary and can permute between runs, so a mapping between runs is needed before labels
are compared.</p>

<h3>Mini-batch k-means</h3>
<p>Instead of assigning all $n$ points each iteration, draw a mini-batch of size $b$ (typically
$b\in[100,1000]$), assign only those points, and update each touched centroid by a running average:</p>
$$\mu_j \leftarrow (1-\eta)\,\mu_j + \eta\,\bar{x}_{C_j\cap B},\qquad \eta=\frac{|C_j\cap B|}{|C_j|}$$
<p>where $|C_j|$ is the running count of points ever assigned to cluster $j$. The cost per iteration drops to
$O(bkd)$ and the result is a slightly worse local optimum of the same objective, usually by a few percent in
inertia. For datasets that do not fit in memory, mini-batch is the standard choice.</p>

<h3>Hyperparameters and how to choose them</h3>
<table class="tbl">
<thead><tr><th>Hyperparameter</th><th>Typical choice</th><th>Effect</th></tr></thead>
<tbody>
<tr><td>$k$</td><td>elbow, silhouette, gap statistic, domain range</td><td>the entire granularity of the answer</td></tr>
<tr><td>initialisation</td><td>k-means++, <code>n_init=10</code> restarts</td><td>quality of the local optimum found</td></tr>
<tr><td><code>max_iter</code></td><td>300</td><td>rarely binding; most runs stop in tens of iterations</td></tr>
<tr><td><code>tol</code></td><td>$10^{-4}$ relative change in inertia</td><td>a looser tolerance stops earlier with a slightly worse objective</td></tr>
<tr><td>batch size (mini-batch)</td><td>100 to 1000</td><td>speed against objective quality</td></tr>
<tr><td>scaling</td><td>z-score standardisation</td><td>which features dominate the distance</td></tr>
</tbody>
</table>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Very fast: $O(nkd)$ per iteration, with a small constant and excellent cache behaviour.</li>
<li>Simple to implement, explain and debug; the centroids are directly interpretable as prototypes.</li>
<li>Memory-efficient: never materialises the proximity matrix.</li>
<li>Scales to millions of rows and to streaming data with the mini-batch variant.</li>
<li>Assignment of new points is $O(kd)$, so the fitted model is cheap to serve.</li>
<li>Warm-starts well, which makes it a natural subroutine inside spectral clustering, bag-of-words
quantisation and product quantisation.</li>
</ul>
<h3>Disadvantages</h3>
<ul>
<li>$k$ must be supplied, and the correct $k$ is rarely obvious.</li>
<li>Only convex, roughly isotropic, similarly sized clusters are recovered.</li>
<li>Local optima: different seeds can give different answers and different inertia.</li>
<li>Sensitive to outliers because of the squared distance, and to feature scaling because of the additive
metric.</li>
<li>Every point must be assigned, so noise and anomalies corrupt the centroids.</li>
<li>Hard assignments discard the information that a point is ambiguous between two clusters.</li>
</ul>
<h3>Assumptions and failure cases</h3>
<ul>
<li>Concentric rings or crescent moons: k-means splits them by straight Voronoi boundaries. Use DBSCAN or
spectral clustering.</li>
<li>Clusters of very different size or density: the objective prefers equal-sized compact groups and will
carve a big cluster in two to reduce the sum.</li>
<li>A duplicated set of identical rows: they pull one centroid and can leave another empty.</li>
<li>Unstandardised features: one column owns the distance and the clustering is effectively one-dimensional.</li>
<li>High dimension with sparse data: distances concentrate and the assignment step becomes almost arbitrary;
reduce with PCA first.</li>
</ul>
<h3>When to use it, and when another method is better</h3>
<p>Use k-means when $n$ is large, the features are numeric and standardisable, the expected clusters are
roughly blobs of comparable size, and speed matters. Prefer k-medoids when the distance is not Euclidean or
when centroids must be actual data points; DBSCAN or OPTICS when shapes are irregular and noise must be
isolated; a Gaussian mixture when soft memberships or unequal covariances are needed; hierarchical clustering
when $n$ is small and several granularities must be inspected.</p>

<h2>Worked Numerical Problems</h2>
<p>All four problems use the same six points, $k=2$:
$P_1=(1,1)$, $P_2=(2,1)$, $P_3=(4,3)$, $P_4=(5,4)$, $P_5=(1,2)$, $P_6=(4,5)$, with initial centroids
$c_1=P_1=(1,1)$ and $c_2=P_4=(5,4)$.</p>

<div class="problem">
<p class="p-title">Problem 1 (basic) — the first assignment and update step, by hand</p>
<p><strong>Given.</strong> The six points above and $c_1=(1,1)$, $c_2=(5,4)$.</p>
<p><strong>Find.</strong> The assignment of every point and the two new centroids.</p>
<p><strong>Formula.</strong> $j(i)=\arg\min_j\lVert x_i-c_j\rVert^{2}$;
$\mu_j=\frac{1}{|C_j|}\sum_{i\in C_j}x_i$.</p>
<p><strong>Step 1.</strong> Squared distances to $c_1=(1,1)$ and $c_2=(5,4)$.
$P_1$: $0$ and $(1-5)^{2}+(1-4)^{2}=16+9=25$ → cluster 1.
$P_2(2,1)$: $(1)^{2}+0=1$ and $9+9=18$ → cluster 1.
$P_3(4,3)$: $9+4=13$ and $1+1=2$ → cluster 2.
$P_4(5,4)$: $16+9=25$ and $0$ → cluster 2.
$P_5(1,2)$: $0+1=1$ and $16+4=20$ → cluster 1.
$P_6(4,5)$: $9+16=25$ and $1+1=2$ → cluster 2.</p>
<p><strong>Step 2.</strong> The partition is $C_1=\{P_1,P_2,P_5\}$ and $C_2=\{P_3,P_4,P_6\}$.</p>
<p><strong>Step 3.</strong> Update the centroids.
$\mu_1=\left(\frac{1+2+1}{3},\frac{1+1+2}{3}\right)=\left(\frac{4}{3},\frac{4}{3}\right)=(1.333,1.333)$.
$\mu_2=\left(\frac{4+5+4}{3},\frac{3+4+5}{3}\right)=\left(\frac{13}{3},\frac{12}{3}\right)=(4.333,4.000)$.</p>
<p><strong>Step 4.</strong> Objective before and after. With the initial centroids the WCSS is
$(0+1+1)+(2+0+2)=2+4=6.000$. With the new centroids it is
$\left[(1.333-1)^{2}+(1.333-1)^{2}\right]+\left[(2-1.333)^{2}+(1-1.333)^{2}\right]+\left[(1-1.333)^{2}+(2-1.333)^{2}\right]
+\left[(4-4.333)^{2}+(3-4)^{2}\right]+\left[(5-4.333)^{2}+0\right]+\left[(4-4.333)^{2}+(5-4)^{2}\right]$
$=0.222+0.556+0.556+1.111+0.444+1.111=4.000$.</p>
<p><strong>Answer.</strong> $C_1=\{P_1,P_2,P_5\}$ with $\mu_1=(1.333,1.333)$ and $C_2=\{P_3,P_4,P_6\}$ with
$\mu_2=(4.333,4.000)$; the inertia falls from $6.000$ to $4.000$, a decrease of $33\%$.</p>
<p class="p-note"><strong>Common mistake.</strong> Comparing squared distances with unsquared ones, or forgetting
that the initial centroids $c_1$ and $c_2$ are themselves data points and must therefore appear in their own
clusters with zero contribution.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — the second iteration and the convergence check</p>
<p><strong>Given.</strong> The centroids after Problem 1, $c_1=(1.333,1.333)$ and $c_2=(4.333,4.000)$.</p>
<p><strong>Find.</strong> Whether the assignment changes, and the final inertia.</p>
<p><strong>Formula.</strong> As in Problem 1, with $\frac{4}{3}=1.3333$ and $\frac{13}{3}=4.3333$.</p>
<p><strong>Step 1.</strong> Squared distances to $c_1$ and $c_2$, using exact fractions
$c_1=(4/3,4/3)$ and $c_2=(13/3,4)$.
$P_1(1,1)$: $(1/3)^{2}+(1/3)^{2}=0.111+0.111=0.222$ against $(8/3)^{2}+3^{2}=7.111+9=16.111$ → cluster 1.
$P_2(2,1)$: $(2/3)^{2}+(1/3)^{2}=0.444+0.111=0.556$ against $(7/3)^{2}+9=5.444+9=14.444$ → cluster 1.
$P_3(4,3)$: $(8/3)^{2}+(5/3)^{2}=7.111+2.778=9.889$ against $(1/3)^{2}+1=0.111+1=1.111$ → cluster 2.
$P_4(5,4)$: $(11/3)^{2}+(8/3)^{2}=13.444+7.111=20.556$ against $(2/3)^{2}+0=0.444$ → cluster 2.
$P_5(1,2)$: $0.222$ against $7.111+4=11.111$ → cluster 1.
$P_6(4,5)$: $9.889$ against $1.111$ → cluster 2.</p>
<p><strong>Step 2.</strong> The partition is unchanged: $C_1=\{P_1,P_2,P_5\}$, $C_2=\{P_3,P_4,P_6\}$. The update
step therefore recomputes exactly the same means, and the algorithm terminates.</p>
<p><strong>Step 3.</strong> Final inertia: $0.222+0.556+0.556=1.333$ for $C_1$ and $1.111+0.444+1.111=2.667$
for $C_2$, giving $J=4.000$.</p>
<p><strong>Answer.</strong> The algorithm converges after two iterations with
$C_1=\{P_1,P_2,P_5\}$, $C_2=\{P_3,P_4,P_6\}$ and $J=4.000$. Every point is closer to its own centroid than to
the other, and each centroid is the mean of its members, so this is a fixed point — the two conditions that
define a local optimum of the k-means objective.</p>
<p class="p-note"><strong>Common mistake.</strong> Running a fixed number of iterations and reporting the last
partition without checking convergence. If the assignment has not stabilised, the reported centroids are not
means of their clusters and the objective can still fall further.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — k-means++ seeding probabilities</p>
<p><strong>Given.</strong> The six points, with the first seed chosen uniformly as $c_1=P_1=(1,1)$.</p>
<p><strong>Find.</strong> The probability that each remaining point is chosen as $c_2$, and the probability that
the second seed lands in the "wrong" half of the data.</p>
<p><strong>Formula.</strong> $P(x)=D(x)^{2}\big/\sum_{x'}D(x')^{2}$ with $D(x)=\min_{c\in\mathcal{C}}\lVert x-c\rVert$.</p>
<p><strong>Step 1.</strong> Squared distances to $c_1=(1,1)$:
$P_1$: $0$. $P_2(2,1)$: $1$. $P_3(4,3)$: $9+4=13$. $P_4(5,4)$: $16+9=25$. $P_5(1,2)$: $0+1=1$.
$P_6(4,5)$: $9+16=25$.</p>
<p><strong>Step 2.</strong> Total: $0+1+13+25+1+25=65$.</p>
<p><strong>Step 3.</strong> Normalise. $P_1=0/65=0$; $P_2=1/65=0.0154$; $P_3=13/65=0.2000$;
$P_4=25/65=0.3846$; $P_5=1/65=0.0154$; $P_6=25/65=0.3846$. The probabilities sum to $65/65=1$.</p>
<p><strong>Step 4.</strong> The far group $\{P_3,P_4,P_6\}$ receives
$13/65+25/65+25/65=63/65=0.969$, and the two near duplicates of $P_1$, namely $P_2$ and $P_5$, receive
$1/65+1/65=0.031$.</p>
<p><strong>Answer.</strong> $c_2$ is drawn from $\{P_3,P_4,P_6\}$ with probability $0.969$, so a good seeding is
almost guaranteed. Under uniform random seeding the same event would have probability $3/5=0.600$, and the
probability of picking both seeds from $\{P_1,P_2,P_5\}$ — which would make the run unrecoverable — is
$\frac{3}{5}\cdot\frac{2}{4}=0.300$ uniformly, but only $\frac{3}{5}\cdot\frac{2}{65}=0.0185$ under k-means++.
That reduction is the whole point of the D² rule.</p>
<p class="p-note"><strong>Common mistake.</strong> Using distances rather than squared distances in the sampling
weights. The squared weight is what gives the $O(\log k)$ guarantee; using $D(x)$ directly is a different and
unproven heuristic.</p>
</div>

<div class="problem">
<p class="p-title">Problem 4 (advanced) — choosing $k$ with the elbow and the silhouette</p>
<p><strong>Given.</strong> The optimal inertia for the six points at $k=1,\dots,5$: $28.167$, $4.000$,
$2.333$, $1.333$, $0.500$. And, for the $k=2$ solution, the per-point silhouette values
$0.7795$, $0.6863$, $0.4663$, $0.6907$, $0.6951$, $0.6266$.</p>
<p><strong>Find.</strong> The elbow, the mean silhouette at $k=2$, and a recommendation.</p>
<p><strong>Formula.</strong> $\Delta J(k)=J(k-1)-J(k)$; $S=\frac{1}{n}\sum_i s(i)$.</p>
<p><strong>Step 1.</strong> Successive drops: $\Delta J(2)=28.167-4.000=24.167$;
$\Delta J(3)=4.000-2.333=1.667$; $\Delta J(4)=2.333-1.333=1.000$; $\Delta J(5)=1.333-0.500=0.833$.</p>
<p><strong>Step 2.</strong> Express each drop as a fraction of the first: $100\%$, $6.9\%$, $4.1\%$, $3.4\%$.
The curve falls off a cliff between $k=1$ and $k=2$ and is nearly flat afterwards — the elbow is at $k=2$.</p>
<p><strong>Step 3.</strong> Mean silhouette at $k=2$:
$(0.7795+0.6863+0.4663+0.6907+0.6951+0.6266)/6=3.9445/6=0.6574$.</p>
<p><strong>Step 4.</strong> Interpret. $0.657$ is a strong average, but the weakest point is $P_3$ at $0.466$,
which is the point of the second cluster nearest the first; that is expected for a genuinely two-group dataset
and is not evidence of a third group.</p>
<p><strong>Answer.</strong> Both criteria point to $k=2$: the elbow is unmistakable ($24.167$ against $1.667$
for the next step) and the mean silhouette is $0.657$. Note that $J$ keeps falling to $0.500$ at $k=5$; taken
alone that would suggest $k=5$ or $k=6$, which is exactly why the raw objective cannot choose $k$.</p>
<p class="p-note"><strong>Common mistake.</strong> Picking the $k$ with the smallest inertia. It is always the
largest $k$ tested. The elbow uses the <em>change</em> in inertia, and the silhouette uses geometry, not the
objective.</p>
</div>

<h2>Python Implementation</h2>
<p>The from-scratch version is deliberately explicit: it keeps the two steps separate so that the alternation
is visible, and it reports the inertia after every iteration so the monotone decrease can be checked.</p>

<pre><code class="lang-python">import numpy as np

def kmeans(X, k, init_idx=None, max_iter=100, tol=1e-10, seed=0):
    rng = np.random.default_rng(seed)
    n, d = X.shape
    if init_idx is None:
        init_idx = rng.choice(n, size=k, replace=False)   # simple random seeding
    C = X[init_idx].astype(float).copy()                  # k x d centroids

    history = []
    for it in range(max_iter):
        # ---- assignment step: nearest centroid for every point ----
        d2 = ((X[:, None, :] - C[None, :, :]) ** 2).sum(axis=2)   # n x k
        labels = d2.argmin(axis=1)

        # ---- update step: mean of each cluster ----
        newC = C.copy()
        for j in range(k):
            members = X[labels == j]
            if len(members) > 0:                 # guard against an empty cluster
                newC[j] = members.mean(axis=0)

        inertia = float(((X - newC[labels]) ** 2).sum())
        history.append(inertia)
        if np.allclose(newC, C, atol=tol):
            C = newC
            break
        C = newC

    return labels, C, history

X = np.array([[1.0, 1.0], [2.0, 1.0], [4.0, 3.0],
              [5.0, 4.0], [1.0, 2.0], [4.0, 5.0]])

# Reproduce the hand computation: seeds P1 (index 0) and P4 (index 3)
labels, C, hist = kmeans(X, k=2, init_idx=[0, 3])
print("labels :", labels)              # [0 0 1 1 0 1]
print("centroids:\n", np.round(C, 3))  # [[1.333 1.333] [4.333 4.   ]]
print("inertia per iteration:", np.round(hist, 4))   # [4.0, 4.0]

# With random seeding and restarts, keep the best inertia
best = min((kmeans(X, 2, seed=s) for s in range(10)), key=lambda r: r[2][-1])
print("best inertia over 10 seeds:", round(best[2][-1], 4))</code></pre>
<p>The broadcast <code>X[:, None, :] - C[None, :, :]</code> forms the $n\times k\times d$ array of differences
and <code>.sum(axis=2)</code> reduces it to the $n\times k$ matrix of squared distances; that matrix is the
entire assignment step. The empty-cluster guard matters in practice — without it a duplicate-heavy dataset can
produce a <code>NaN</code> centroid that then swallows every point. Expect the printed labels
<code>[0 0 1 1 0 1]</code> and centroids <code>[[1.333 1.333] [4.333 4.000]]</code>, exactly as in Problems 1
and 2, and a history of two identical entries: the first update already reaches the fixed point, and the
second pass only confirms that the assignment does not change, which is what the convergence test detects. The
last line shows why restarts are standard: the best of ten random seeds is reported instead of trusting a
single run.</p>

<p>The scikit-learn version adds k-means++ initialisation, restarts, the elbow and the silhouette in a few
lines.</p>

<pre><code class="lang-python">import numpy as np
from sklearn.cluster import KMeans, MiniBatchKMeans
from sklearn.metrics import silhouette_score, silhouette_samples

X = np.array([[1.0, 1.0], [2.0, 1.0], [4.0, 3.0],
              [5.0, 4.0], [1.0, 2.0], [4.0, 5.0]])

km = KMeans(n_clusters=2, init="k-means++", n_init=10, random_state=0).fit(X)
print("labels     :", km.labels_)
print("centroids  :\n", np.round(km.cluster_centers_, 3))
print("inertia    :", round(km.inertia_, 4))
print("iterations :", km.n_iter_)

# elbow: inertia for a range of k
for k in range(1, 6):
    m = KMeans(n_clusters=k, n_init=10, random_state=0).fit(X)
    print("k =", k, "inertia =", round(m.inertia_, 4))

# silhouette for k = 2 and k = 3
for k in [2, 3]:
    m = KMeans(n_clusters=k, n_init=10, random_state=0).fit(X)
    print("k =", k, "mean silhouette =", round(silhouette_score(X, m.labels_), 4))
    print("   per point:", np.round(silhouette_samples(X, m.labels_), 4))

# mini-batch for large data
mb = MiniBatchKMeans(n_clusters=2, batch_size=100, n_init=3, random_state=0).fit(X)
print("mini-batch inertia:", round(mb.inertia_, 4))</code></pre>
<p><code>inertia_</code> is the WCSS of the final partition and prints $4.0$ — the same value obtained by hand.
<code>n_iter_</code> reports two iterations. The label vector here may be permuted relative to the hand
computation, for example <code>[1 1 0 0 1 0]</code> instead of <code>[0 0 1 1 0 1]</code>, because cluster
indices are arbitrary; only the partition, not the numbering, is meaningful. The mini-batch variant prints a
slightly larger inertia, about $4.18$, which is the expected quality cost of seeing only a batch per step.
<code>init="k-means++"</code> with <code>n_init=10</code> runs ten seeded restarts and keeps the best, which is
the default and the reason the labels are stable here. The elbow loop prints the sequence
$28.1667, 4.0, 2.3333, 1.3333, 0.5$, matching Problem 4, and <code>silhouette_score</code> prints $0.6574$ at
$k=2$. On a real dataset, replace the six points with a standardised matrix of thousands of rows; the API does
not change.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Aspect</th><th>k-means</th><th>k-medoids</th><th>Gaussian mixture</th><th>DBSCAN</th></tr></thead>
<tbody>
<tr><td>Cluster shape</td><td>spherical, equal weight</td><td>spherical in any metric</td><td>ellipsoidal, unequal sizes</td><td>arbitrary</td></tr>
<tr><td>Assignment</td><td>hard</td><td>hard</td><td>soft responsibilities</td><td>hard plus noise</td></tr>
<tr><td>Needs $k$</td><td>yes</td><td>yes</td><td>yes</td><td>no</td></tr>
<tr><td>Outlier handling</td><td>poor</td><td>good (medoids are real points)</td><td>moderate (low likelihood)</td><td>explicit noise label</td></tr>
<tr><td>Cost per iteration</td><td>$O(nkd)$</td><td>$O(k(n-k)^{2})$ per swap</td><td>$O(nkd^{2})$</td><td>$O(n\log n)$ with an index</td></tr>
<tr><td>Interpretable prototype</td><td>centroid (may not be a real point)</td><td>a real data point</td><td>mean and covariance</td><td>none</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>1. State the k-means objective.</strong> $J=\sum_{j=1}^{k}\sum_{i\in C_j}\lVert x_i-\mu_j\rVert^{2}$
with $\mu_j$ the mean of $C_j$; it is the within-cluster sum of squares.</p>
<p><strong>2. Why is the update step exactly optimal?</strong> Given the assignments, $J$ separates into $k$
independent quadratic forms, and the mean is the unique minimiser of a sum of squared deviations, as the
vanishing gradient shows.</p>
<p><strong>3. Does k-means converge to the global optimum?</strong> No. It converges in finitely many steps to a
fixed point that is locally optimal; the objective is non-convex and different seeds reach different fixed
points.</p>
<p><strong>4. What is the time complexity?</strong> $O(nkd)$ per iteration and $O(nkdT)$ overall; space
$O(nd)$.</p>
<p><strong>5. Why does k-means fail on concentric circles?</strong> Its decision boundaries are hyperplanes
bisecting pairs of centroids, so a ring is always cut; no assignment of two centroids can place both rings in
separate clusters.</p>
<p><strong>6. What does k-means++ change?</strong> Only the seeding: subsequent centres are drawn with
probability proportional to $D^{2}$, the squared distance to the nearest chosen centre, which spreads the seeds
and gives an $O(\log k)$ expected approximation guarantee.</p>
<p><strong>7. How does mini-batch k-means save time?</strong> It updates centroids from a batch of size $b\ll n$
using a running average, so the per-iteration cost is $O(bkd)$ at the price of a slightly worse local optimum.</p>

<h3>Long-answer questions (outline)</h3>
<p><strong>1. "Derive Lloyd's algorithm from the k-means objective and prove monotone convergence."</strong>
Write $J$; derive the assignment step by separating over points; derive the update step by differentiating the
quadratic; argue both steps are non-increasing; conclude with the finite-partition argument and the local-optimum
statement.</p>
<p><strong>2. "Discuss the choice of $k$."</strong> Elbow (with the drop table from Problem 4), silhouette
(definition, range, per-cluster diagnosis), gap statistic, and BIC for a mixture; then the caveat that all are
heuristics and the final choice is a business decision.</p>
<p><strong>3. "Compare k-means with a Gaussian mixture model."</strong> Hard versus soft assignment, shared
spherical versus full covariance, WCSS versus likelihood, Lloyd versus EM, and the fact that k-means is the
$\sigma\to0$ limit of a shared-covariance mixture.</p>

<h3>Derivation-based questions</h3>
<p><strong>1. Show that the mean minimises the sum of squared deviations.</strong> Let
$f(\mu)=\sum_{i\in C}(x_i-\mu)^{2}$. Then $f'(\mu)=-2\sum_i(x_i-\mu)=-2\sum_i x_i+2|C|\mu$, so $f'=0$ gives
$\mu=\frac{1}{|C|}\sum_i x_i$, and $f''(\mu)=2|C|\gt 0$, so it is a minimum. The same argument with
$(x_i-\mu)^{\top}(x_i-\mu)$ in $d$ dimensions gives the vector case used in the update step.</p>
<p><strong>2. Show that the assignment step cannot increase $J$.</strong> Suppose point $i$ was in cluster $a$
and is reassigned to cluster $b$ because $\lVert x_i-\mu_b\rVert^{2}\le\lVert x_i-\mu_a\rVert^{2}$. Its
contribution changes from $\lVert x_i-\mu_a\rVert^{2}$ to the smaller value, and every other point's
contribution is untouched because the centroids have not moved. Summing over points gives
$J_{\text{new}}\le J_{\text{old}}$.</p>

<h3>Common misconceptions</h3>
<ul>
<li>"k-means finds the best clustering." It finds a local optimum of one particular objective, from one
particular seeding.</li>
<li>"The elbow always gives a clear answer." On smooth or hierarchical data the curve is often almost straight
and the elbow is an artefact of the eye.</li>
<li>"k-means handles categorical data if you label-encode it." Label encoding imposes an arbitrary order and
distance; use k-modes or one-hot with an appropriate measure.</li>
<li>"More restarts guarantee the global optimum." They reduce the risk; they cannot certify optimality.</li>
<li>"Silhouette above 0.5 means the clusters are real." It means they are geometrically separated under the
chosen distance, which is necessary but not sufficient for usefulness.</li>
</ul>
`,
  quiz: [
    {
      q: "The k-means objective is minimised over",
      options: ["All possible partitions into k non-empty groups", "Only partitions produced by the algorithm", "The centroids only", "The feature weights only"],
      answer: 0,
      explain: "The objective is defined over all partitions; Lloyd's algorithm only searches a subset of them by alternating optimisation, which is why it is a heuristic.",
      level: "basic"
    },
    {
      q: "Given fixed assignments, the optimal centroid of a cluster is",
      options: ["The medoid", "The arithmetic mean of its members", "The point closest to the origin", "The median of each coordinate"],
      answer: 1,
      explain: "Setting the gradient of the sum of squared deviations to zero gives the mean; the Hessian 2|C|I is positive definite, so it is the unique minimum.",
      level: "basic"
    },
    {
      q: "Six points are assigned to clusters {P1,P2,P5} = (1,1),(2,1),(1,2) and {P3,P4,P6} = (4,3),(5,4),(4,5). The new centroids are",
      options: ["(1.5,1.5) and (4.5,4.0)", "(1.333,1.333) and (4.333,4.0)", "(1,1) and (5,4)", "(1.667,1.333) and (4.333,4.0)"],
      answer: 1,
      explain: "Cluster 1: (1+2+1)/3 = 1.333 for both coordinates. Cluster 2: (4+5+4)/3 = 4.333 and (3+4+5)/3 = 4.0.",
      level: "intermediate"
    },
    {
      q: "In k-means++ the second seed is chosen with probability proportional to",
      options: ["The distance to the first seed", "The squared distance to the nearest chosen seed", "The density of the data", "A uniform distribution"],
      answer: 1,
      explain: "The D^2 weighting pushes seeds apart and gives the O(log k) expected approximation guarantee; using unsquared distances has no such guarantee.",
      level: "intermediate"
    },
    {
      q: "Why can the inertia never be used on its own to select k?",
      options: ["It is not defined for k > 2", "It decreases monotonically and reaches 0 at k = n", "It requires labels", "It is always negative"],
      answer: 1,
      explain: "Every added centroid can only reduce the total squared distance, so the minimum over k is trivially at one point per cluster; only the shape of the curve is informative.",
      level: "basic"
    },
    {
      q: "Mini-batch k-means reduces the per-iteration cost from O(nkd) to roughly",
      options: ["O(kd)", "O(bkd) for batch size b", "O(n log n)", "O(nd)"],
      answer: 1,
      explain: "Only the b points in the mini-batch are assigned and only their clusters are updated, at the cost of a slightly worse local optimum.",
      level: "advanced"
    },
    {
      q: "A point has a(i) = 4 and b(i) = 2. Its silhouette value is",
      options: ["0.5", "-0.5", "2.0", "0.333"],
      answer: 1,
      explain: "s = (b - a)/max(a,b) = (2 - 4)/4 = -0.5, indicating the point is closer on average to another cluster than to its own.",
      level: "intermediate"
    }
  ],
  formulas: [
    {
      name: "k-means objective (WCSS)",
      tex: "J=\\sum_{j=1}^{k}\\sum_{i\\in C_j}\\lVert x_i-\\mu_j\\rVert^{2}",
      vars: "C_j = cluster j, mu_j = its centroid, k = number of clusters",
      when: "The quantity Lloyd's algorithm minimises; also called inertia or distortion.",
      topic: "m3-04"
    },
    {
      name: "Assignment step",
      tex: "j(i)=\\arg\\min_{j}\\lVert x_i-\\mu_j\\rVert^{2}",
      vars: "x_i = point i, mu_j = current centroid j",
      when: "Exact minimisation of J with the centroids held fixed.",
      topic: "m3-04"
    },
    {
      name: "Update step",
      tex: "\\mu_j=\\frac{1}{|C_j|}\\sum_{i\\in C_j}x_i",
      vars: "|C_j| = size of cluster j",
      when: "Exact minimisation of J with the assignments held fixed; the mean is the unique minimiser.",
      topic: "m3-04"
    },
    {
      name: "k-means++ seeding probability",
      tex: "P(x)=\\frac{D(x)^{2}}{\\sum_{x'\\in X}D(x')^{2}},\\qquad D(x)=\\min_{c\\in\\mathcal{C}}\\lVert x-c\\rVert",
      vars: "C = set of centres chosen so far, D(x) = distance to the nearest chosen centre",
      when: "Choosing the initial centroids; gives an expected O(log k) approximation guarantee.",
      topic: "m3-04"
    },
    {
      name: "Silhouette coefficient",
      tex: "s(i)=\\frac{b(i)-a(i)}{\\max\\{a(i),b(i)\\}},\\qquad S=\\frac{1}{n}\\sum_{i=1}^{n}s(i)",
      vars: "a(i) = mean distance to own cluster, b(i) = mean distance to the nearest other cluster",
      when: "Choosing k and diagnosing weak clusters; range -1 to 1, higher is better.",
      topic: "m3-04"
    },
    {
      name: "Mini-batch centroid update",
      tex: "\\mu_j\\leftarrow(1-\\eta)\\,\\mu_j+\\eta\\,\\bar{x}_{C_j\\cap B},\\qquad \\eta=\\frac{|C_j\\cap B|}{|C_j|}",
      vars: "B = mini-batch, C_j = all points ever assigned to j, eta = running learning rate",
      when: "Streaming or very large datasets; cost per step is O(bkd).",
      topic: "m3-04"
    }
  ]
},

{
  id: "m3-05",
  module: 3,
  moduleTitle: "Unsupervised Learning",
  title: "DBSCAN",
  subtitle: "Density-based clustering with core, border and noise points",
  order: 5,
  summary: "DBSCAN grows clusters from dense core points using a radius epsilon and a minimum neighbour count, finding arbitrarily shaped groups and labelling sparse points as noise.",
  tags: ["DBSCAN", "density-based", "core points", "noise", "epsilon", "k-distance plot"],
  viz: "dbscan",
  body: String.raw`
<p class="lead">DBSCAN answers a different question from k-means. Instead of asking "which centre is this point
nearest?", it asks "is this point in a dense region, and can I walk from it to other points without ever
leaving dense territory?". The consequence is that clusters may have any shape, that no $k$ is needed, and
that some points are declared noise rather than forced into a group.</p>

<h2>Conceptual Foundation</h2>

<h3>The idea</h3>
<p>Density-Based Spatial Clustering of Applications with Noise (DBSCAN) was introduced by Ester, Kriegel,
Sander and Xu in 1996. Its premise is that a cluster is a maximal set of points connected through regions of
sufficient density. Two parameters define "sufficient": a radius $\varepsilon$ and a minimum number of points
$\mathrm{MinPts}$.</p>
<p>A point is a <strong>core point</strong> if at least $\mathrm{MinPts}$ points lie within distance
$\varepsilon$ of it, counting the point itself. A <strong>border point</strong> is not a core point but lies
within $\varepsilon$ of some core point. A <strong>noise point</strong> is neither. Clusters are then built by
taking each unvisited core point, creating a new cluster, and repeatedly absorbing every point density-reachable
from it.</p>
<div class="callout tip"><p class="c-title">Intuition</p><p>Imagine people standing in a field and a rule: if
you can see at least three people within ten metres, you are part of a crowd. Start from anyone who passes the
rule, then walk to everyone they can see; anyone they can see who also passes the rule extends the crowd
further. People who can only see one crowd member join it as hangers-on; people who see nobody stay outside.
A long thin queue counts as one crowd because the visibility rule chains along it — which is exactly why
DBSCAN finds elongated clusters that k-means cannot.</p></div>

<h3>Why it exists</h3>
<p>Before DBSCAN, clustering meant either supplying $k$ and accepting convex groups (k-means, k-medoids) or
paying $O(n^{2})$ memory for a hierarchy. Neither handled the two features that matter in spatial data:
irregular shape and the presence of genuine noise. A GPS trace of a delivery route is a long thin cluster; a
sensor network has isolated faulty readings that belong to no group; a map of earthquake epicentres has
fault-line shapes. DBSCAN handles all three without $k$ and without forcing every point into a cluster.</p>

<h3>Key terminology</h3>
<ul>
<li><strong>$\varepsilon$-neighbourhood</strong> $N_\varepsilon(p)$: every point within distance
$\varepsilon$ of $p$, including $p$ itself.</li>
<li><strong>Core point</strong>: $|N_\varepsilon(p)|\ge\mathrm{MinPts}$.</li>
<li><strong>Border point</strong>: not core, but in the $\varepsilon$-neighbourhood of a core point.</li>
<li><strong>Noise point</strong>: neither core nor border. Sometimes called an outlier.</li>
<li><strong>Directly density-reachable</strong>: $q$ is directly density-reachable from $p$ if $q\in
N_\varepsilon(p)$ and $p$ is a core point. Note the asymmetry — a core point can reach a border point that
cannot reach it back.</li>
<li><strong>Density-reachable</strong>: the transitive closure of the relation above, through a chain of core
points.</li>
<li><strong>Density-connected</strong>: $p$ and $q$ are density-connected if some point $o$ exists from which
both are density-reachable. This relation <em>is</em> symmetric, which is what makes a cluster well
defined.</li>
</ul>

<h3>Applications</h3>
<ul>
<li>Hotspot detection in crime, disease or accident data, where clusters follow roads and coastlines rather
than circles.</li>
<li>GPS trajectory segmentation: stops are dense blobs, movement is sparse, and noise is measurement error.</li>
<li>Anomaly screening in sensor and telemetry data, where the noise label is the deliverable.</li>
<li>Customer location clustering for store-site selection, where a shopping district is a chain along a high
street.</li>
<li>Pre-clustering for supervised models: DBSCAN's noise label is a useful "do not train on this" flag.</li>
</ul>

<h3>A concrete example</h3>
<p>Nine points in the plane: $P_1=(0,0)$, $P_2=(1,0)$, $P_3=(2,0)$, $P_4=(0,1)$, $P_5=(5,0)$, $P_6=(6,0)$,
$P_7=(5,1)$, $P_8=(3,4)$, $P_9=(2.5,0.5)$, with $\varepsilon=1.5$ and $\mathrm{MinPts}=3$. The first four
points and $P_9$ form a dense group around the origin, the next three form a dense group near $(5,0)$, $P_8$ is
far from everything and becomes noise, and $P_9$ is a border point because it has only one neighbour within
$\varepsilon$. The full labelling is worked out in Problem 1 and Problem 2. Note that k-means with $k=2$ would
have produced two clusters as well, but it would have placed $P_8$ in one of them — DBSCAN is the only one of
the two that can say "this point belongs nowhere".</p>

<h3>How DBSCAN relates to the rest of machine learning</h3>
<p>DBSCAN is the discrete analogue of level-set density estimation: clusters are the connected components of
the superlevel set $\{x:\hat{p}(x)\ge\tau\}$. Its single-linkage ancestor is hierarchical clustering with a
distance cut at $\varepsilon$ plus a minimum-size rule; OPTICS removes the need for a single $\varepsilon$ by
recording reachability distances; HDBSCAN removes it completely by building a hierarchy over all density
levels and extracting the most persistent clusters.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$D$</td><td>the dataset, $n$ points in $\mathbb{R}^{d}$</td></tr>
<tr><td>$\varepsilon$</td><td>radius of the neighbourhood (eps)</td></tr>
<tr><td>$\mathrm{MinPts}$</td><td>minimum neighbourhood size for a core point</td></tr>
<tr><td>$N_\varepsilon(p)$</td><td>the $\varepsilon$-neighbourhood of $p$, including $p$</td></tr>
<tr><td>$d(p,q)$</td><td>the chosen distance, usually Euclidean</td></tr>
<tr><td>$C$</td><td>a cluster, a non-empty subset of $D$</td></tr>
</tbody>
</table>

<h3>The neighbourhood and the core condition</h3>
$$N_\varepsilon(p)=\{\,q\in D : d(p,q)\le\varepsilon\,\},\qquad
p\text{ is core}\iff |N_\varepsilon(p)|\ge\mathrm{MinPts}$$
<p>Counting $p$ itself in $N_\varepsilon(p)$ is a convention, but an important one: with
$\mathrm{MinPts}=1$ every point is a core point and every connected component becomes a cluster, which is
exactly single linkage at a distance cut of $\varepsilon$. With $\mathrm{MinPts}=2$ the algorithm merges points
into clusters of size at least two. The usual advice is to set $\mathrm{MinPts}=2d$ or to use the number of
features plus one as a floor, and to raise it for noisy data.</p>

<h3>Reachability, in three definitions</h3>
<p><strong>Definition 1 (directly density-reachable).</strong> $q$ is directly density-reachable from $p$ if
$p$ is a core point and $q\in N_\varepsilon(p)$.</p>
$$p\text{ core}\ \wedge\ q\in N_\varepsilon(p)\ \Longrightarrow\ q\ \text{is directly density-reachable from}\ p$$
<p>This relation is not symmetric: if $q$ is a border point, $p$ is in $N_\varepsilon(q)$ but $q$ is not core,
so $p$ is not directly density-reachable from $q$.</p>
<p><strong>Definition 2 (density-reachable).</strong> $q$ is density-reachable from $p$ if there is a chain
$p=p_1,p_2,\dots,p_m=q$ such that each $p_{i+1}$ is directly density-reachable from $p_i$. Every $p_i$ except
possibly the last must be a core point. This relation is transitive but still not symmetric — the asymmetry
lives only at the two ends of a chain.</p>
<p><strong>Definition 3 (density-connected).</strong> $p$ and $q$ are density-connected if there exists a point
$o\in D$ such that both $p$ and $q$ are density-reachable from $o$. This relation is symmetric and transitive
on the set of points reachable from a common core point, and it is what the algorithm actually computes.</p>

<h3>The formal cluster definition</h3>
<p>A non-empty subset $C\subseteq D$ is a cluster if</p>
$$\text{(maximality)}\quad \forall p,q:\ p\in C\ \wedge\ q\ \text{density-reachable from}\ p
\ \Longrightarrow\ q\in C$$
$$\text{(connectivity)}\quad \forall p,q\in C:\ p\ \text{and}\ q\ \text{are density-connected}$$
<p>The first condition says a cluster contains everything reachable from its members; the second says a cluster
cannot be split into two parts that are not connected. Together they imply that clusters are uniquely
determined by the core points and the two parameters — there is no local optimum and no randomness, which is a
real advantage over k-means.</p>

<h3>Why the algorithm terminates and is deterministic</h3>
<p>Each point is visited at most once as a cluster seed and at most once added to the expansion list, so the
total work is bounded by the number of points times the cost of a neighbourhood query. Because the labels
depend only on the geometry and not on the order in which seeds are taken — except for one edge case discussed
below — the output is deterministic given $\varepsilon$ and $\mathrm{MinPts}$.</p>

<h3>The edge case that is genuinely order-dependent</h3>
<p>A border point lying within $\varepsilon$ of core points from two different clusters can be claimed by
whichever cluster reaches it first. Both answers satisfy the definition (a border point is density-reachable
from both), so the algorithm's output can vary in this rare configuration. Practitioners should be aware of it
because it makes exact reproducibility across library versions non-trivial.</p>

<h3>Choosing $\varepsilon$ with the $k$-distance plot</h3>
<p>For each point compute the distance to its $k$-th nearest neighbour, with $k=\mathrm{MinPts}$, sort these
distances in increasing order and plot them. Points inside clusters have small $k$-distances; noise points have
large ones. The curve is flat and low, then rises sharply — the knee is the natural $\varepsilon$, because it
is the smallest radius at which most points have enough neighbours. Formally, choose</p>
$$\varepsilon^{*}=\text{the value of } k\text{-dist at the point of maximum curvature of the sorted curve}$$
<p>and set $\mathrm{MinPts}=k$. A practical variant is to plot the sorted $k$-distances and pick the ordinate of
the first large jump; another is to try a small grid of $\varepsilon$ values and choose the one that gives the
most stable clustering.</p>

<h3>Complexity</h3>
<p>The algorithm performs one neighbourhood query per point, plus one per expansion. With a spatial index — a
k-d tree, a ball tree, or a grid of cell size $\varepsilon$ — a radius query costs $O(\log n)$ on average, so
the total is $O(n\log n)$. Without an index every query scans all $n$ points, giving $O(n^{2})$. In $d$
dimensions, index performance degrades roughly as $O(n^{1-1/d})$, and above about ten dimensions the index is
useless and the effective cost is quadratic. Space is $O(n)$ for the labels plus whatever the index requires.</p>

<h3>Assumptions and limitations</h3>
<ul>
<li>A single global $(\varepsilon,\mathrm{MinPts})$ pair implicitly assumes all clusters have similar density.</li>
<li>The result is sensitive to $\varepsilon$: a small change near the knee can merge or dissolve clusters.</li>
<li>Distances must be meaningful; in high dimensions they concentrate and the method fails.</li>
<li>With varying density, no single $\varepsilon$ works — this is the fundamental limitation, addressed by
OPTICS and HDBSCAN.</li>
<li>$\mathrm{MinPts}$ controls robustness: larger values make the method more tolerant of noise but may
dissolve small clusters.</li>
</ul>

<h2>Algorithm and Working</h2>

<h3>Pseudocode</h3>
<pre><code class="lang-text">ALGORITHM DBSCAN(D, eps, MinPts)
  input : dataset D of n points, radius eps, minimum neighbourhood size MinPts
  output: cluster labels, with -1 denoting noise

  1  for each point p in D do
  2      label[p] <- UNVISITED
  3  C <- 0                                    // cluster counter
  4  for each point p in D do
  5      if label[p] != UNVISITED then continue
  6      N <- rangeQuery(D, p, eps)             // includes p itself
  7      if |N| < MinPts then
  8          label[p] <- NOISE                  // may be upgraded to a border point later
  9          continue
 10      C <- C + 1
 11      label[p] <- C
 12      S <- N \ {p}                           // seed set: the expansion frontier
 13      i <- 0
 14      while i < |S| do
 15          q <- S[i]; i <- i + 1
 16          if label[q] = NOISE then
 17              label[q] <- C                  // border point of this cluster
 18          if label[q] != UNVISITED then continue
 19          label[q] <- C
 20          Nq <- rangeQuery(D, q, eps)
 21          if |Nq| >= MinPts then
 22              S <- S union Nq                // q is core: extend the frontier
 23  return label</code></pre>
<p>Two lines carry all the logic. Line 17 upgrades a point that was provisionally noise into a border point —
this is why a point must not be finalised as noise until every cluster has been grown. Lines 20 to 22 are the
density test: only core points extend the frontier, so a chain of points each within $\varepsilon$ of the next
propagates the cluster, while a single border point stops it.</p>

<h3>Worked trace of the control flow</h3>
<p>On the nine-point example with $\varepsilon=1.5$, $\mathrm{MinPts}=3$: $P_1$ is visited first, has three
points in its neighbourhood and becomes cluster 1; its neighbours $P_2$ and $P_4$ enter the frontier. $P_2$ is
core, so its neighbours $P_1,P_3,P_4$ are added, of which $P_3$ is new. $P_4$ is core and adds nothing new.
$P_3$ is core and adds $P_9$, which has only two points in its neighbourhood and therefore does not extend the
frontier further. The frontier empties with $C_1=\{P_1,P_2,P_3,P_4,P_9\}$. $P_5$ then starts cluster 2 and
absorbs $P_6$ and $P_7$. $P_8$ has one point in its neighbourhood and is labelled noise.</p>

<h3>Training versus prediction</h3>
<p>DBSCAN has no separate prediction step. A new point can be assigned post hoc — to the cluster of any core
point within $\varepsilon$, otherwise noise — but this is not a faithful extension of the model, because the
new point may itself be a core point that would have changed the cluster structure. For streaming or
production use, either refit periodically or use a method with an explicit predictive interface, such as a
mixture model.</p>

<h3>Hyperparameters</h3>
<table class="tbl">
<thead><tr><th>Hyperparameter</th><th>How to choose</th><th>Effect of increasing it</th></tr></thead>
<tbody>
<tr><td>$\varepsilon$</td><td>knee of the sorted $k$-distance plot, or a stability sweep</td><td>larger clusters, fewer noise points, risk of merging distinct clusters</td></tr>
<tr><td>$\mathrm{MinPts}$</td><td>at least $d+1$, commonly $2d$; larger for noisy data</td><td>more points become noise, small clusters dissolve, clusters become more robust</td></tr>
<tr><td>distance</td><td>Euclidean on standardised features; Haversine for latitude/longitude</td><td>changes what "near" means entirely</td></tr>
</tbody>
</table>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Finds clusters of arbitrary shape — chains, rings, crescents — because connectivity, not distance to a
centre, defines membership.</li>
<li>Does not require $k$; the number of clusters is an output.</li>
<li>Explicitly identifies noise, which is often the point of the analysis.</li>
<li>Deterministic given the parameters: no random seeds, no restarts, no local optima.</li>
<li>Needs only two interpretable parameters, both of which have a geometric meaning.</li>
<li>With a spatial index it is close to $O(n\log n)$, so it handles hundreds of thousands of points.</li>
</ul>
<h3>Disadvantages</h3>
<ul>
<li>A single global density threshold: clusters of different density cannot both be captured well.</li>
<li>Sensitive to $\varepsilon$; results can change qualitatively for small changes near the knee.</li>
<li>Struggles in high dimensions, where distance concentration destroys the notion of density.</li>
<li>$\mathrm{MinPts}$ implicitly sets a minimum cluster size, which can erase small but real groups.</li>
<li>No predictive interface and no soft membership; border points are assigned somewhat arbitrarily when two
clusters compete for them.</li>
<li>Choosing the parameters requires a plot and judgement, not a formula.</li>
</ul>
<h3>Failure modes</h3>
<ul>
<li><strong>Varying density.</strong> One dense cluster and one sparse cluster: a small $\varepsilon$ makes the
sparse cluster noise, a large one merges them. Demonstrated numerically in Problem 3.</li>
<li><strong>Chaining through a bridge.</strong> Two genuine clusters joined by a thin line of points become one
cluster, because density-reachability chains along the bridge.</li>
<li><strong>High dimension.</strong> Above roughly ten to twenty features the $k$-distance plot is flat and
there is no knee to find.</li>
<li><strong>Unstandardised features.</strong> A single large-range column makes $\varepsilon$ effectively a
threshold on that column alone.</li>
</ul>
<h3>When to use it, and when another method is better</h3>
<p>Use DBSCAN when the data are low-dimensional, the clusters are of comparable density, and noise is expected.
Use OPTICS or HDBSCAN when densities vary; k-means or a Gaussian mixture when clusters are blobs and the data
are high-dimensional; hierarchical clustering when you want a full hierarchy rather than one cut.</p>

<h2>Worked Numerical Problems</h2>
<p>All three problems use Euclidean distance.</p>

<div class="problem">
<p class="p-title">Problem 1 (basic) — neighbourhoods and point types on a nine-point grid</p>
<p><strong>Given.</strong> $P_1=(0,0)$, $P_2=(1,0)$, $P_3=(2,0)$, $P_4=(0,1)$, $P_5=(5,0)$, $P_6=(6,0)$,
$P_7=(5,1)$, $P_8=(3,4)$, $P_9=(2.5,0.5)$; $\varepsilon=1.5$, $\mathrm{MinPts}=3$.</p>
<p><strong>Find.</strong> $N_\varepsilon$ for every point and its type.</p>
<p><strong>Formula.</strong> $N_\varepsilon(p)=\{q:d(p,q)\le1.5\}$; core iff $|N_\varepsilon(p)|\ge3$.</p>
<p><strong>Step 1.</strong> Distances among the dense group. $d(P_1,P_2)=1$; $d(P_1,P_4)=1$;
$d(P_2,P_3)=1$; $d(P_2,P_4)=\sqrt{1^{2}+1^{2}}=1.414$; $d(P_3,P_9)=\sqrt{0.5^{2}+0.5^{2}}=0.707$;
$d(P_2,P_9)=\sqrt{1.5^{2}+0.5^{2}}=\sqrt{2.5}=1.581$ (excluded, exceeds $1.5$).</p>
<p><strong>Step 2.</strong> Neighbourhoods. $P_1:\{P_1,P_2,P_4\}$, size $3$, core.
$P_2:\{P_2,P_1,P_3,P_4\}$, size $4$, core. $P_3:\{P_3,P_2,P_9\}$, size $3$, core.
$P_4:\{P_4,P_1,P_2\}$, size $3$, core. $P_9:\{P_9,P_3\}$, size $2$, not core — and $P_3$ is core, so $P_9$
is a border point.</p>
<p><strong>Step 3.</strong> The second group. $d(P_5,P_6)=1$, $d(P_5,P_7)=1$,
$d(P_6,P_7)=\sqrt{1+1}=1.414$. So $P_5:\{P_5,P_6,P_7\}$, size $3$, core; $P_6:\{P_6,P_5,P_7\}$, size $3$,
core; $P_7:\{P_7,P_5,P_6\}$, size $3$, core.</p>
<p><strong>Step 4.</strong> The isolated point. The nearest point to $P_8=(3,4)$ is $P_3=(2,0)$ at
$\sqrt{1^{2}+4^{2}}=\sqrt{17}=4.123$, which exceeds $1.5$. So $N_\varepsilon(P_8)=\{P_8\}$, size $1$:
not core, and not within $\varepsilon$ of any core point, so $P_8$ is noise.</p>
<p><strong>Answer.</strong> Core points: $P_1,P_2,P_3,P_4,P_5,P_6,P_7$. Border points: $P_9$. Noise: $P_8$.
Seven of nine points are core, which is why the two groups are stable for this choice of $\varepsilon$.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting to count the point itself, which shifts every
count down by one and turns every core point into a border point. With the wrong convention, $P_3$ would have
size $2$ and the whole dense group would collapse into noise.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — running the algorithm to get the clusters</p>
<p><strong>Given.</strong> The neighbourhoods from Problem 1.</p>
<p><strong>Find.</strong> The final clusters, following the expansion order of the pseudocode.</p>
<p><strong>Formula.</strong> Expand from every unvisited core point; a point in the frontier joins the cluster;
only core points extend the frontier.</p>
<p><strong>Step 1.</strong> $P_1$ is unvisited and core, so start cluster 1: label $P_1=1$, frontier
$S=\{P_2,P_4\}$.</p>
<p><strong>Step 2.</strong> Pop $P_2$: unvisited, so label $P_2=1$; it is core, so add
$N_\varepsilon(P_2)\setminus\{P_2\}=\{P_1,P_3,P_4\}$, of which $P_3$ is new. Frontier
$S=\{P_4,P_3\}$.</p>
<p><strong>Step 3.</strong> Pop $P_4$: unvisited, label $P_4=1$; it is core, but its neighbours $P_1,P_2$ are
already labelled, so the frontier is unchanged.</p>
<p><strong>Step 4.</strong> Pop $P_3$: unvisited, label $P_3=1$; it is core, so add
$\{P_2,P_9\}$, of which $P_9$ is new. Frontier $S=\{P_9\}$.</p>
<p><strong>Step 5.</strong> Pop $P_9$: unvisited, label $P_9=1$. It is not core (size $2$), so the frontier is
not extended. Frontier empty — cluster 1 is $\{P_1,P_2,P_3,P_4,P_9\}$.</p>
<p><strong>Step 6.</strong> $P_5$ is unvisited and core: cluster 2. Frontier $\{P_6,P_7\}$; both are core and
both are new, so they are labelled $2$ and their neighbours add nothing further. Cluster 2 is
$\{P_5,P_6,P_7\}$.</p>
<p><strong>Step 7.</strong> $P_8$ is unvisited and not core, so it is labelled noise.</p>
<p><strong>Answer.</strong> Two clusters and one noise point:
$C_1=\{P_1,P_2,P_3,P_4,P_9\}$, $C_2=\{P_5,P_6,P_7\}$, noise $=\{P_8\}$. Note that $P_9$, the border point,
belongs to $C_1$ even though it is not core — border points are part of a cluster but cannot extend it. Note
also that $P_4$ at $(0,1)$ is core only because $P_2$ is within $1.414$; a slightly smaller $\varepsilon$
would demote it to a border point and change the point types without changing the clusters.</p>
<p class="p-note"><strong>Common mistake.</strong> Labelling a point as final noise the first time it is seen.
A point that looks isolated when visited may later fall within $\varepsilon$ of a core point discovered by a
different seed; the pseudocode deliberately allows the upgrade at line 17.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — the $k$-distance plot and the varying-density failure</p>
<p><strong>Given.</strong> Nine one-dimensional points: $0,\,0.5,\,1,\,1.5,\,2,\,4,\,6,\,8,\,10$, with
$\mathrm{MinPts}=3$.</p>
<p><strong>Find.</strong> The $k$-distance plot with $k=3$, the $\varepsilon$ it suggests, and what happens at
two candidate values.</p>
<p><strong>Formula.</strong> $k$-dist$(p)$ is the distance from $p$ to its $\mathrm{MinPts}$-th nearest
neighbour, counting $p$ itself.</p>
<p><strong>Step 1.</strong> For the five points $0,0.5,1,1.5,2$ the third nearest neighbour is two steps away
at spacing $0.5$, so $k$-dist $=1.0$ each.</p>
<p><strong>Step 2.</strong> For $4,6,8,10$ the spacing is $2.0$, so the third nearest neighbour is two steps
away, giving $k$-dist $=2.0$ each — including the end point $10$, whose two neighbours are $8$ and $6$.</p>
<p><strong>Step 3.</strong> Sorted $k$-distances: $1.0,1.0,1.0,1.0,1.0,2.0,2.0,2.0,2.0$. The curve is flat at
$1.0$ for five points, then flat at $2.0$; the knee is at $2.0$.</p>
<p><strong>Step 4.</strong> Run with $\varepsilon=0.6$, $\mathrm{MinPts}=3$: the three interior points
$0.5,1,1.5$ each have three points within $0.6$ (themselves and one on each side), so they are core; the end
points $0$ and $2$ have only two points within $0.6$ and are therefore border points. The dense group is one
cluster $\{0,0.5,1,1.5,2\}$. Each of $4,6,8,10$ has only itself and one neighbour within $0.6$, so all four
are noise. Result: one cluster plus four noise points — the sparse group is lost.</p>
<p><strong>Step 5.</strong> Run with $\varepsilon=2.1$, $\mathrm{MinPts}=3$: now
$N_\varepsilon(2)=\{1.5,2,4\}$ has size $3$, so $2$ becomes core and reaches $4$; $N_\varepsilon(4)=\{2,4,6\}$
has size $3$, so $4$ is core and reaches $6$, and so on. The chain runs all the way to $10$ (which is itself
only a border point, with $N_\varepsilon(10)=\{8,10\}$) and the result is a single cluster containing all nine
points — the two groups are merged.</p>
<p><strong>Answer.</strong> The $k$-distance knee sits at $\varepsilon=2.0$, and using it merges the dense and
sparse groups into one cluster; using a value below $1.0$ keeps the dense group but turns the sparse group
into noise. There is no single $\varepsilon$ that recovers both groups, which is the fundamental limitation of
a global density threshold. The remedy is OPTICS or HDBSCAN, or a per-region rescaling of the distance.</p>
<p class="p-note"><strong>Common mistake.</strong> Reading the knee as "the correct $\varepsilon$" without
checking what the clustering looks like at that value. The plot identifies where the density changes; only the
resulting labelling tells you whether the change is a boundary between clusters or a boundary between
densities.</p>
</div>

<h2>Python Implementation</h2>
<p>The from-scratch implementation below is deliberately close to the pseudocode: a neighbourhood query, a
noise-to-border upgrade, and a frontier that only core points extend.</p>

<pre><code class="lang-python">import numpy as np

def region_query(X, p, eps):
    d = np.linalg.norm(X - X[p], axis=1)
    return np.flatnonzero(d <= eps).tolist()

def dbscan(X, eps, min_pts):
    n = len(X)
    labels = np.full(n, -2)          # -2 = unvisited, -1 = noise, >=0 = cluster id
    cluster = 0

    for p in range(n):
        if labels[p] != -2:
            continue
        N = region_query(X, p, eps)
        if len(N) < min_pts:
            labels[p] = -1           # provisional noise
            continue
        labels[p] = cluster
        S = [q for q in N if q != p]
        i = 0
        while i < len(S):
            q = S[i]
            i += 1
            if labels[q] == -1:      # was provisional noise: becomes a border point
                labels[q] = cluster
            if labels[q] != -2:
                continue
            labels[q] = cluster
            Nq = region_query(X, q, eps)
            if len(Nq) >= min_pts:   # only core points extend the frontier
                S.extend(r for r in Nq if r not in S)
        cluster += 1

    return labels

X = np.array([[0.0, 0.0], [1.0, 0.0], [2.0, 0.0], [0.0, 1.0], [5.0, 0.0],
              [6.0, 0.0], [5.0, 1.0], [3.0, 4.0], [2.5, 0.5]])

labels = dbscan(X, eps=1.5, min_pts=3)
print(labels)     # [0 0 0 0 1 1 1 -1 0]

# point types, computed separately for interpretation
for p in range(len(X)):
    size = len(region_query(X, p, 1.5))
    kind = "core" if size >= 3 else ("border" if labels[p] >= 0 else "noise")
    print(p + 1, "neighbourhood size", size, "->", kind)

# k-distance plot
k = 3
D = np.linalg.norm(X[:, None, :] - X[None, :, :], axis=2)
kdist = np.sort(D, axis=1)[:, k - 1]     # k-th smallest, counting self
print("sorted k-distances:", np.round(np.sort(kdist), 4))</code></pre>
<p>The <code>labels</code> array uses three sentinel values, which is the whole trick: <code>-2</code> means
"not yet seen", so the outer loop can skip points cheaply; <code>-1</code> means "provisional noise", so the
upgrade on line 17 of the pseudocode is a single comparison. Expect the printed label vector
<code>[0 0 0 0 1 1 1 -1 0]</code>, exactly the answer to Problem 2, and the type report to identify $P_9$ as a
border point (neighbourhood size $2$) and $P_8$ as noise (size $1$). The final print gives the sorted
3-nearest-neighbour distances of the grid dataset — $1.0$ four times, $1.414$ three times, $1.581$ and
$3.606$ — whose knee lies between $1.581$ and $3.606$, consistent with the $\varepsilon=1.5$ used here.</p>

<p>The scikit-learn version adds the index-based acceleration and the parameters needed in practice.</p>

<pre><code class="lang-python">import numpy as np
from sklearn.cluster import DBSCAN
from sklearn.neighbors import NearestNeighbors

X = np.array([[0.0, 0.0], [1.0, 0.0], [2.0, 0.0], [0.0, 1.0], [5.0, 0.0],
              [6.0, 0.0], [5.0, 1.0], [3.0, 4.0], [2.5, 0.5]])

db = DBSCAN(eps=1.5, min_samples=3, metric="euclidean").fit(X)
print("labels:", db.labels_)                 # -1 marks noise
print("clusters found:", len(set(db.labels_)) - (1 if -1 in db.labels_ else 0))
print("core sample indices:", db.core_sample_indices_)

# k-distance plot for choosing eps
nn = NearestNeighbors(n_neighbors=3).fit(X)
dist, _ = nn.kneighbors(X)
print("sorted 3-NN distance:", np.round(np.sort(dist[:, -1]), 4))

# sweep eps and watch the number of clusters and the noise fraction
for eps in [0.5, 1.0, 1.5, 2.0, 3.0]:
    lab = DBSCAN(eps=eps, min_samples=3).fit(X).labels_
    noise = (lab == -1).mean()
    print("eps =", eps, "clusters =", len(set(lab)) - (1 if -1 in lab else 0),
          "noise fraction =", round(float(noise), 3))</code></pre>
<p><code>db.core_sample_indices_</code> gives the indices of the core points, so the border points are exactly
the labelled points that are not in that list — a convenient way to reproduce Problem 1's classification.
<code>min_samples</code> is scikit-learn's name for $\mathrm{MinPts}$, and it counts the point's
<em>neighbours</em> including the point itself in the standard implementation, so <code>min_samples=3</code>
here matches $\mathrm{MinPts}=3$ as used above. The <code>kneighbors</code> call reproduces the $k$-distance
plot: sorting the last column gives $1.0$ four times, $1.414$ three times, $1.581$ and $3.606$, the same
sequence the hand-written code printed. The sweep is the most useful habit of all: at $\varepsilon=0.5$ every
point is noise, from $1.0$ to $2.0$ the answer is stable at two clusters with one noise point, and at
$\varepsilon=3.0$ the two groups merge into one — a single threshold does work here, and the sweep shows
exactly how wide the safe range is.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Aspect</th><th>DBSCAN</th><th>OPTICS</th><th>k-means</th><th>Single linkage</th></tr></thead>
<tbody>
<tr><td>Cluster shape</td><td>arbitrary</td><td>arbitrary, across densities</td><td>convex</td><td>arbitrary, chains badly</td></tr>
<tr><td>Parameters</td><td>$\varepsilon$, MinPts</td><td>MinPts, and $\varepsilon$ only as a maximum</td><td>$k$</td><td>a cut height</td></tr>
<tr><td>Noise handling</td><td>explicit label</td><td>explicit label</td><td>none</td><td>none</td></tr>
<tr><td>Deterministic</td><td>yes</td><td>yes</td><td>no (initialisation)</td><td>yes</td></tr>
<tr><td>Time</td><td>$O(n\log n)$ with an index</td><td>$O(n\log n)$ with an index</td><td>$O(nkdT)$</td><td>$O(n^{2}\log n)$</td></tr>
<tr><td>Varying density</td><td>fails</td><td>handles</td><td>partly</td><td>fails by chaining</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>1. Define a core point.</strong> $p$ is core if $|N_\varepsilon(p)|\ge\mathrm{MinPts}$, with $p$
counted in its own neighbourhood.</p>
<p><strong>2. Why is directly density-reachable not symmetric?</strong> Because the definition requires the
source to be core. A core point reaches its border neighbours, but a border point is not core and so reaches
nothing.</p>
<p><strong>3. What makes a cluster well defined despite that asymmetry?</strong> The cluster definition uses
density-connectivity, which is symmetric: two points are connected if some third point reaches both.</p>
<p><strong>4. How do you choose $\varepsilon$?</strong> Sort the $\mathrm{MinPts}$-th nearest neighbour
distances and take the knee of the curve, then check that the resulting clustering is stable for small changes
in $\varepsilon$.</p>
<p><strong>5. State the complexity.</strong> $O(n\log n)$ with a spatial index and $O(n^{2})$ without; index
performance degrades in high dimensions, where the method effectively becomes quadratic and unreliable.</p>
<p><strong>6. What happens as $\mathrm{MinPts}\to1$?</strong> Every point becomes core and DBSCAN reduces to
single linkage at a cut of $\varepsilon$: one cluster per connected component, and no noise.</p>
<p><strong>7. Why does DBSCAN not need $k$?</strong> Clusters are grown from core points until the density
frontier is exhausted; the count emerges from the geometry.</p>

<h3>Long-answer questions (outline)</h3>
<p><strong>1. "State and explain the DBSCAN definitions, then give the algorithm."</strong> Neighbourhood, core,
border, noise; the three reachability definitions with a diagram in words; the cluster definition as
maximality plus connectivity; then the pseudocode with the two critical lines highlighted.</p>
<p><strong>2. "Compare DBSCAN and k-means and say when each is appropriate."</strong> Shape, $k$, noise, cost,
determinism, high dimensions, and the varying-density failure of DBSCAN.</p>
<p><strong>3. "Why does DBSCAN fail when clusters have very different densities?"</strong> Use Problem 3 as
the worked counterexample: at small $\varepsilon$ the sparse cluster is noise, at large $\varepsilon$ the two
merge, and no intermediate value exists because the $k$-distance curve has a single knee at the sparse
density.</p>

<h3>Derivation-based questions</h3>
<p><strong>1. Show that density-connectivity is an equivalence relation on the points reachable from a common
core point.</strong> Reflexivity: take $o=p$, which is reachable from itself by the empty chain. Symmetry is
immediate from the definition. Transitivity: if $p$ and $q$ are connected through $o_1$ and $q$ and $r$
through $o_2$, then both $o_1$ and $o_2$ reach $q$; since reachability chains through core points, the
concatenation of the chain $o_1\to q$ and the reverse of $o_2\to q$ gives a point reaching both $p$ and $r$.
Hence clusters are the equivalence classes, which is why they do not overlap.</p>
<p><strong>2. Show that DBSCAN with $\mathrm{MinPts}=1$ equals single linkage at height $\varepsilon$.</strong>
With $\mathrm{MinPts}=1$ every point is core, so every point within $\varepsilon$ of another is directly
density-reachable and clusters are exactly the connected components of the $\varepsilon$-graph — which is the
definition of single linkage with the dendrogram cut at $\varepsilon$.</p>

<h3>Common misconceptions</h3>
<ul>
<li>"DBSCAN is parameter-free." It needs $\varepsilon$ and $\mathrm{MinPts}$, and the result depends on them
as strongly as k-means depends on $k$.</li>
<li>"Noise points are errors." They are points whose local density is too low; they may be the most
interesting records in the dataset.</li>
<li>"DBSCAN scales to any data." Its advantage disappears above roughly ten dimensions.</li>
<li>"More clusters means a smaller $\varepsilon$ is better." A very small $\varepsilon$ produces one cluster
per dense clump plus a large noise fraction, which is usually useless.</li>
<li>"Border points can extend a cluster." Only core points extend the frontier; a border point is absorbed but
terminal.</li>
</ul>
`,
  quiz: [
    {
      q: "With MinPts = 3, how many points must lie within eps of p (including p) for p to be a core point?",
      options: ["2", "3", "4", "It depends on the dimension"],
      answer: 1,
      explain: "The standard convention counts p itself, so |N_eps(p)| >= 3 including p; scikit-learn's min_samples counts neighbours, so its equivalent value is 3 as well but the arithmetic differs by one.",
      level: "basic"
    },
    {
      q: "Which relation is symmetric?",
      options: ["Directly density-reachable", "Density-reachable", "Density-connected", "None of them"],
      answer: 2,
      explain: "Density-connectivity requires a common point that reaches both, which makes it symmetric. The other two require the source to be a core point and are therefore asymmetric at the chain ends.",
      level: "intermediate"
    },
    {
      q: "Nine points with eps = 1.5 and MinPts = 3 give P9 a neighbourhood of size 2, where P3 (a core point) is within 1.5 of P9. P9 is",
      options: ["Noise", "A core point", "A border point", "Undefined"],
      answer: 2,
      explain: "P9 fails the core test (size 2 < 3) but lies within eps of the core point P3, so it is a border point and joins P3's cluster without extending it.",
      level: "intermediate"
    },
    {
      q: "DBSCAN with MinPts = 1 is equivalent to",
      options: ["k-means with k = 1", "Single linkage cut at eps", "Complete linkage cut at eps", "A Gaussian mixture"],
      answer: 1,
      explain: "Every point is then core, so clusters are exactly the connected components of the eps-graph, which is single linkage at that height.",
      level: "advanced"
    },
    {
      q: "In the k-distance plot used to choose eps, the recommended value is",
      options: ["The maximum k-distance", "The knee or point of maximum curvature of the sorted k-distances", "The mean k-distance", "Always 1.0"],
      answer: 1,
      explain: "The knee is where dense points give way to sparse ones; it is the smallest radius at which most points have MinPts neighbours.",
      level: "intermediate"
    },
    {
      q: "The fundamental limitation of DBSCAN on data with clusters of very different density is",
      options: ["It requires k", "A single global eps cannot serve both densities", "It cannot use Euclidean distance", "It always produces exactly two clusters"],
      answer: 1,
      explain: "Small eps makes the sparse cluster noise; large eps merges the two clusters through the density bridge. OPTICS and HDBSCAN were designed to address exactly this.",
      level: "advanced"
    },
    {
      q: "Why does DBSCAN label a point as provisional noise before finalising it?",
      options: ["To save memory", "Because a later cluster may reach it and upgrade it to a border point", "Because noise points are deleted", "To break ties between clusters"],
      answer: 1,
      explain: "A point that looks isolated when first visited can fall within eps of a core point discovered from another seed, so the label must remain upgradable.",
      level: "advanced"
    }
  ],
  formulas: [
    {
      name: "Epsilon-neighbourhood",
      tex: "N_{\\varepsilon}(p)=\\{\\,q\\in D : d(p,q)\\le\\varepsilon\\,\\}",
      vars: "D = dataset, eps = radius, d = distance function; p is included in its own neighbourhood",
      when: "The basic query of DBSCAN and OPTICS; cost dominates the running time.",
      topic: "m3-05"
    },
    {
      name: "Core point condition",
      tex: "p\\ \\text{is core}\\iff |N_{\\varepsilon}(p)|\\ge\\mathrm{MinPts}",
      vars: "MinPts = minimum neighbourhood size, counting p itself",
      when: "Decides which points can extend a cluster; MinPts = 1 reduces DBSCAN to single linkage.",
      topic: "m3-05"
    },
    {
      name: "Directly density-reachable",
      tex: "p\\ \\text{core}\\ \\wedge\\ q\\in N_{\\varepsilon}(p)\\ \\Longrightarrow\\ q\\ \\text{directly density-reachable from}\\ p",
      vars: "p = source point, q = target point",
      when: "Asymmetric relation; its transitive closure defines density-reachability.",
      topic: "m3-05"
    },
    {
      name: "Density-connected",
      tex: "\\exists\\,o:\\ p\\ \\text{and}\\ q\\ \\text{are both density-reachable from}\\ o",
      vars: "o = a common core point",
      when: "The symmetric relation that makes clusters well defined and non-overlapping.",
      topic: "m3-05"
    },
    {
      name: "DBSCAN cluster definition",
      tex: "C\\ \\text{is a cluster}\\iff \\forall p\\in C:\\ \\text{every point reachable from}\\ p\\ \\text{is in}\\ C\\ \\wedge\\ \\forall p,q\\in C:\\ p,q\\ \\text{density-connected}",
      vars: "C = non-empty subset of the data",
      when: "Maximality plus connectivity; together they make the output unique given eps and MinPts.",
      topic: "m3-05"
    }
  ]
},

{
  id: "m3-06",
  module: 3,
  moduleTitle: "Unsupervised Learning",
  title: "OPTICS",
  subtitle: "Ordering points to identify clustering structure across densities",
  order: 6,
  summary: "OPTICS removes DBSCAN's single global epsilon by ordering points by density-reachability, producing a reachability plot whose valleys reveal clusters at every density level at once.",
  tags: ["OPTICS", "reachability plot", "core distance", "density-based", "ordering"],
  viz: "hierarchical",
  body: String.raw`
<p class="lead">DBSCAN asks the analyst to commit to one radius $\varepsilon$ before seeing the answer. OPTICS
refuses to make that commitment: it computes, for every point, how far you had to travel to reach it from a
denser region, and then orders the points so that this quantity can be read as a picture. Clusters become
valleys in that picture, and the density threshold becomes something you choose afterwards — or several times,
on the same run.</p>

<h2>Conceptual Foundation</h2>

<h3>The problem OPTICS was designed to solve</h3>
<p>DBSCAN's two parameters are global. If the data contain one dense cluster and one sparse cluster, there is no
single $\varepsilon$ that captures both: small enough to keep the dense cluster tight, it turns the sparse
cluster into noise; large enough to reach the sparse cluster, it merges the two through the density bridge
between them. This is not a tuning problem — it is a structural limitation of a global threshold, and it is
demonstrated numerically in the DBSCAN topic.</p>
<p>OPTICS (Ordering Points To Identify the Clustering Structure), introduced by Ankerst, Breunig, Kriegel and
Sander in 1999, takes a different route. It fixes $\varepsilon$ only as an <em>upper bound</em> on the
neighbourhood it will examine — a value that may be as large as the data diameter — and then computes a
<em>reachability distance</em> for each point, which measures the density at which that point becomes reachable
from an already-processed denser region. The output is an ordering of the points together with these
distances. From that one run, a whole family of DBSCAN clusterings — one for every $\varepsilon' \le
\varepsilon$ — can be extracted.</p>
<div class="callout tip"><p class="c-title">Intuition</p><p>Walk through the data always stepping to the nearest
point you have not yet visited, and record how far each step was. Inside a dense cluster the steps are tiny, so
the recorded values are small; crossing the empty space between two clusters forces one huge step, which shows
up as a spike. The plot of step lengths against visiting order is therefore a profile of the density
landscape: valleys are clusters, spikes are separations.</p></div>

<h3>Core distance</h3>
<p>For a point $p$, let $d_1\le d_2\le\cdots$ be the distances from $p$ to the other points, in increasing
order. The <strong>core distance</strong> at $\mathrm{MinPts}$ is the distance at which $p$ has accumulated
$\mathrm{MinPts}$ points counting itself, that is the $(\mathrm{MinPts}-1)$-th smallest distance to another
point:</p>
$$\mathrm{core\text{-}dist}(p)=\begin{cases} d_{\mathrm{MinPts}-1}(p) \& \text{if } |N_\varepsilon(p)|\ge\mathrm{MinPts}\\ \text{undefined} \& \text{otherwise}\end{cases}$$
<p>The core distance is the radius that would be needed to make $p$ a DBSCAN core point. It is a per-point
quantity, which is exactly the difference from DBSCAN's single global $\varepsilon$. A point in a dense
region has a small core distance; a point in a sparse region has a large one; a point whose core distance
exceeds $\varepsilon$ has none at all and can never be a core point for any DBSCAN run bounded by
$\varepsilon$.</p>

<h3>Reachability distance</h3>
<p>The reachability distance from $p$ to $q$ is the smallest radius $r$ such that $q$ would be directly
density-reachable from $p$ if the radius were $r$:</p>
$$\mathrm{reach\text{-}dist}(p,q)=\max\big(\mathrm{core\text{-}dist}(p),\,d(p,q)\big)$$
<p>Two consequences follow immediately. First, the reachability distance is never smaller than the core
distance of the source, so a dense point can never be reached "cheaply" — the value reflects the density
around $p$, not only the gap to $q$. Second, the relation is asymmetric: $\mathrm{reach\text{-}dist}(p,q)$ and
$\mathrm{reach\text{-}dist}(q,p)$ differ whenever the two core distances differ, which is why the ordering
process has to be directional.</p>

<h3>The ordered point list</h3>
<p>OPTICS visits the points one at a time. It starts from an arbitrary unprocessed point (its reachability is
undefined and conventionally set to infinity, marking the start of a new region), then repeatedly takes the
point with the smallest current reachability among those in the seed set, visits it, and updates the
reachability of its neighbours as
$\min\big(\text{old value},\ \mathrm{reach\text{-}dist}(\text{current}, \text{neighbour})\big)$.
The result is a permutation of the data, the <strong>cluster ordering</strong>, together with a reachability
value per position.</p>

<h3>The reachability plot</h3>
<p>Plot the reachability values in visiting order as a bar chart. Dense clusters appear as deep valleys — a run
of small values — and the boundaries between clusters appear as spikes where the value jumps. Because the
values are produced by the ordering and not by a fixed threshold, the same plot contains the answers for every
density level: a horizontal line drawn at height $\tau$ cuts out exactly the clusters that a DBSCAN run with
$\varepsilon=\tau$ would find.</p>

<h3>Extracting clusters from the valleys</h3>
<p>A cluster in the plot is a <strong>valley</strong>: an interval of consecutive positions whose reachability
values are all below some level $\tau$, entered by a steep fall and left by a steep rise. "Steep" is made
precise with a parameter $\xi\in(0,1)$: a step from $r_i$ to $r_{i+1}$ is $\xi$-steep upward when
$r_{i+1}\ge r_i/(1-\xi)$, and $\xi$-steep downward when $r_{i+1}\le r_i(1-\xi)$. The extraction rule is then:
follow the plot, and whenever a steep fall is followed later by a steep rise, with no steep point in between,
the points between them form a cluster; the point that opens a valley is attached to the cluster that follows
it, which is why it behaves exactly like a DBSCAN border point.</p>

<h3>Applications</h3>
<ul>
<li>Exploratory spatial analysis where the density varies — city centres versus suburbs, hotspots versus
background.</li>
<li>Choosing $\varepsilon$ for DBSCAN: run OPTICS once, look at the plot, and read off the level that
separates the structure you care about.</li>
<li>Detecting hierarchical density structure, such as nested clusters inside a metropolitan area.</li>
<li>Astronomy and remote sensing, where objects of interest appear at several scales.</li>
</ul>

<h3>A concrete example</h3>
<p>Seven points on a line: $0,1,2,3,8,9,10$, with $\mathrm{MinPts}=3$ and $\varepsilon=4$ used only as an upper
bound. The core distances are $2,1,1,2,2,1,2$: the points at the ends of each little group need a radius of
$2$ to accumulate three points, while the middle ones need only $1$. Starting from $0$, the ordering comes out
as $0,1,2,3$ then $8,9,10$, with reachability values $\infty,2,1,1,\infty,2,1$. The plot therefore has two
valleys of depth $1$–$2$ separated by a spike to infinity, and both clusters are visible in a single run —
even though no single $\varepsilon$ below $5$ would have been needed to find them. The arithmetic is worked out
in Problems 1 and 2.</p>

<h3>How OPTICS relates to its neighbours</h3>
<p>DBSCAN is the special case "fix $\tau$ and read one horizontal slice"; single linkage is the special case
"the reachability plot with $\mathrm{MinPts}=2$", where the reachability distance reduces to the plain distance
to the previous point in the ordering and the plot becomes the dendrogram heights in a different arrangement;
HDBSCAN builds a full hierarchy over all density levels and extracts the most stable clusters by persistence,
which removes the need for $\xi$ as well.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$D$, $n$, $d$</td><td>dataset, number of points, number of features</td></tr>
<tr><td>$\varepsilon$</td><td>upper bound on the neighbourhood radius (not a cluster threshold)</td></tr>
<tr><td>$\mathrm{MinPts}$</td><td>minimum number of points for a core distance to exist</td></tr>
<tr><td>$N_\varepsilon(p)$</td><td>the $\varepsilon$-neighbourhood of $p$, including $p$</td></tr>
<tr><td>$r(p)$</td><td>the reachability value recorded for $p$ in the ordering</td></tr>
<tr><td>$\tau$</td><td>a density level at which the plot is cut</td></tr>
<tr><td>$\xi$</td><td>steepness parameter in $(0,1)$ for automatic extraction</td></tr>
</tbody>
</table>

<h3>Core distance, formally</h3>
$$\mathrm{core\text{-}dist}_{\varepsilon,\mathrm{MinPts}}(p)=
\begin{cases}
d_{(k)}(p), \& k=\mathrm{MinPts},\ |N_\varepsilon(p)|\ge\mathrm{MinPts}\\[4pt]
\text{undefined}, \& \text{otherwise}
\end{cases}$$
<p>where $d_{(k)}(p)$ is the distance from $p$ to its $k$-th nearest neighbour counting $p$ itself, that is
$d_{(1)}=0$ and $d_{(2)}$ is the distance to the nearest other point. The core distance is a local density
estimate expressed in units of distance: small means dense.</p>

<h3>Reachability distance and its properties</h3>
$$\mathrm{reach\text{-}dist}(p,q)=\max\big(\mathrm{core\text{-}dist}(p),\,d(p,q)\big)$$
<ul>
<li><strong>Lower bound.</strong> $\mathrm{reach\text{-}dist}(p,q)\ge\mathrm{core\text{-}dist}(p)$ for every
$q$.</li>
<li><strong>Agreement in dense regions.</strong> If $d(p,q)\le\mathrm{core\text{-}dist}(p)$ then the
reachability distance equals the core distance and carries no information about $q$ — this is why the plot is
flat at the core-distance level inside a cluster.</li>
<li><strong>Asymmetry.</strong> $\mathrm{reach\text{-}dist}(p,q)\ne\mathrm{reach\text{-}dist}(q,p)$ in general,
so the value depends on which point is the source.</li>
<li><strong>Relation to DBSCAN.</strong> If $\mathrm{reach\text{-}dist}(p,q)\le\tau$ then $p$ and $q$ are
directly density-reachable at radius $\tau$, provided $p$ is a core point at that radius. Cutting the plot at
$\tau$ therefore reproduces DBSCAN with $\varepsilon=\tau$.</li>
</ul>

<h3>The ordering procedure as an invariant</h3>
<p>At every step, the algorithm holds a seed set $S$ of unvisited points with tentative reachability values.
The invariant is that the stored value for $q\in S$ equals</p>
$$r(q)=\min_{p\ \text{visited and core}}\ \mathrm{reach\text{-}dist}(p,q)$$
<p>and the next point visited is $\arg\min_{q\in S} r(q)$. Because each update is a minimum, values only ever
decrease, so no update can be lost; and because the minimum is always taken over core points only, the
ordering follows the density gradient rather than the raw distance. This is the precise sense in which the
ordering "walks from dense regions outward".</p>

<h3>Why the plot is a density profile</h3>
<p>Suppose the data are drawn from a density that is high inside an interval and low outside. Inside, the
$\mathrm{MinPts}$-th neighbour is close, so core distances are small and reachability values are small. The
plot is therefore low where the density is high, and high where the density is low — the reachability value is
a monotone transform of $1/\hat{p}(x)$, not of $\hat{p}(x)$. That inversion is worth remembering: a deep
valley means a dense cluster, and a spike means an empty region.</p>

<h3>Extraction with $\xi$-steepness</h3>
<p>With $\xi\in(0,1)$, position $i$ is <strong>$\xi$-steep upward</strong> when
$r_{i+1}\ge r_i/(1-\xi)$ and <strong>$\xi$-steep downward</strong> when $r_{i+1}\le r_i(1-\xi)$. A cluster is
a maximal interval $[\,i,j\,]$ such that</p>
$$r_{i}\ \text{is}\ \xi\text{-steep down},\qquad r_{j}\ \text{is}\ \xi\text{-steep up},\qquad
r_{i+1},\dots,r_{j-1}<\min(r_i,r_j)$$
<p>Small $\xi$ detects small density changes and therefore produces many clusters; large $\xi$ demands a
dramatic change and produces few. Typical values are $0.01$ to $0.05$.</p>

<h3>Complexity</h3>
<p>Each point is inserted into the seed set once and its neighbourhood queried once. With a spatial index, the
queries cost $O(n\log n)$ and the seed set is maintained with a priority queue in $O(n\log n)$, giving
$O(n\log n)$ overall; without an index the queries cost $O(n)$ each and the total is $O(n^{2})$. Space is
$O(n)$ for the ordering and the values, plus the index. This matches DBSCAN, with a modestly larger constant.</p>

<h3>Assumptions and limitations</h3>
<ul>
<li>The plot must be read, either by eye or with $\xi$; the output is not a label vector by itself.</li>
<li>$\mathrm{MinPts}$ still sets a global scale below which nothing is a cluster.</li>
<li>High-dimensional data defeats it for the same reason as DBSCAN: neighbourhood queries and density both
degrade.</li>
<li>Very large datasets produce a plot with millions of bars, which must be summarised before it can be
read.</li>
<li>Chaining through a thin bridge still joins two clusters, because the ordering walks through the bridge.</li>
</ul>

<h2>Algorithm and Working</h2>

<h3>Pseudocode</h3>
<pre><code class="lang-text">ALGORITHM OPTICS(D, eps, MinPts)
  input : dataset D, upper-bound radius eps, minimum points MinPts
  output: ordered list of points, reachability values r, core distances

  1  for each p in D do
  2      processed[p] <- false
  3      reach[p]    <- INFINITY
  4      coredist[p] <- UNDEFINED
  5  order <- empty list
  6  for each p in D do
  7      if processed[p] then continue
  8      // p starts a new region: its reachability stays INFINITY
  9      N <- rangeQuery(D, p, eps)
 10      processed[p] <- true
 11      order.append(p)
 12      if |N| >= MinPts then
 13          coredist[p] <- distanceToKthNeighbour(p, MinPts)
 14          Seeds <- empty priority queue keyed by reachability
 15          update(p, N, Seeds)
 16          while Seeds is not empty do
 17              q <- Seeds.extractMin()
 18              if processed[q] then continue
 19              Nq <- rangeQuery(D, q, eps)
 20              processed[q] <- true
 21              order.append(q)
 22              if |Nq| >= MinPts then
 23                  coredist[q] <- distanceToKthNeighbour(q, MinPts)
 24                  update(q, Nq, Seeds)
 25  return order, reach, coredist

PROCEDURE update(p, N, Seeds)
 26  cd <- coredist[p]
 27  for each q in N with not processed[q] do
 28      newReach <- max(cd, distance(p, q))
 29      if newReach < reach[q] then
 30          reach[q] <- newReach
 31          Seeds.insertOrDecrease(q, newReach)</code></pre>
<p>Lines 27 to 31 are the whole idea: the tentative value for a neighbour is the larger of the current point's
core distance and the plain distance, and it replaces the stored value only if it is smaller. Because the
priority queue always yields the smallest value, the walk moves to the nearest point in the
density-reachability sense, which is why clusters appear as contiguous runs.</p>

<h3>Worked trace</h3>
<p>On the seven points $0,1,2,3,8,9,10$ with $\mathrm{MinPts}=3$ and $\varepsilon=4$: the first point $0$ has
core distance $2$ and neighbours $1,2,3$ at distances $1,2,3$; the tentative values are
$\max(2,1)=2$ for $1$, $\max(2,2)=2$ for $2$ and $\max(2,3)=3$ for $3$. The smallest is $2$, so $1$ is visited
next; its core distance is $1$, and its neighbours $2,3$ are updated to $\max(1,1)=1$ and $\max(1,2)=2$. Then
$2$ is visited with value $1$, its core distance is $1$, and $3$ drops to $\max(1,1)=1$. Then $3$ is visited
with value $1$, and nothing further changes. The frontier is empty, so $8$ starts a new region with value
infinity, and the same pattern repeats for $9$ and $10$.</p>

<h3>Reading the output</h3>
<p>Two artefacts come out of one run: the ordered list with its reachability values, and the core distances.
The ordered list can be stored as a column in the database, so that any later query "show me the clusters at
density level $\tau$" is a scan over that column rather than a re-clustering. scikit-learn exposes this through
<code>ordering_</code>, <code>reachability_</code> and <code>core_distances_</code>.</p>

<h3>Hyperparameters</h3>
<table class="tbl">
<thead><tr><th>Hyperparameter</th><th>How to choose</th><th>Effect</th></tr></thead>
<tbody>
<tr><td>$\mathrm{MinPts}$</td><td>$2d$, or $d+1$ as a floor</td><td>sets the smallest density that can be called a cluster; larger values smooth the plot</td></tr>
<tr><td>$\varepsilon$</td><td>large — the data diameter, or the largest gap you are willing to bridge</td><td>an upper bound only; smaller values cut the tails of the plot</td></tr>
<tr><td>$\xi$</td><td>$0.01$ to $0.05$</td><td>small values yield many clusters, large values few</td></tr>
<tr><td>extraction method</td><td><code>xi</code> or a manual DBSCAN cut</td><td>automatic versus analyst-chosen density level</td></tr>
</tbody>
</table>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>One run yields clusterings at every density level, so varying density is no longer fatal.</li>
<li>No commitment to a single $\varepsilon$; the radius is only an upper bound.</li>
<li>The reachability plot is a diagnostic in its own right — it shows the density structure even when you do
not extract clusters from it.</li>
<li>Deterministic given the parameters, apart from the choice of starting point for each region.</li>
<li>Same asymptotic cost as DBSCAN, and it can be reused to pick a good $\varepsilon$ for DBSCAN.</li>
<li>Handles arbitrary shapes and noise, like DBSCAN.</li>
</ul>
<h3>Disadvantages</h3>
<ul>
<li>The primary output is a plot, not labels; extraction adds a parameter ($\xi$ or a manual $\tau$) and
therefore some subjectivity back.</li>
<li>$\mathrm{MinPts}$ is still a global scale parameter.</li>
<li>More complex to implement and to explain than DBSCAN, with a larger constant factor.</li>
<li>No predictive interface and no soft memberships.</li>
<li>High-dimensional data and chaining bridges defeat it exactly as they defeat DBSCAN.</li>
<li>On very large data the plot needs summarising, and the ordering itself may be all you can use.</li>
</ul>
<h3>Failure modes</h3>
<ul>
<li>Two clusters joined by a thin chain of points: the ordering walks the chain and the plot shows one wide
valley instead of two.</li>
<li>$\mathrm{MinPts}$ too large: genuine small clusters never produce a core distance and vanish from the
plot.</li>
<li>$\mathrm{MinPts}=1$ or $2$: the plot degenerates towards single linkage and every noise point produces its
own spike.</li>
<li>Reading the plot without checking the ordering: a valley in position does not always mean a cluster in
space if the data were entered in an unlucky order — always confirm with a scatter plot.</li>
</ul>
<h3>When to use it, and when another method is better</h3>
<p>Use OPTICS when you suspect clusters of different densities, when you want a diagnostic of the density
structure, or when you need to choose $\varepsilon$ for DBSCAN defensibly. Use DBSCAN when you already know a
good $\varepsilon$ and want labels quickly; HDBSCAN when you want an automatic, parameter-light answer;
k-means or a mixture when the data are high-dimensional and the clusters are blobs.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — core distances for seven points</p>
<p><strong>Given.</strong> Points $A=0$, $B=1$, $C=2$, $D=3$, $E=8$, $F=9$, $G=10$ on a line, with
$\mathrm{MinPts}=3$.</p>
<p><strong>Find.</strong> The core distance of each point.</p>
<p><strong>Formula.</strong> $\mathrm{core\text{-}dist}(p)$ is the distance from $p$ to its
$\mathrm{MinPts}$-th nearest neighbour, counting $p$ itself.</p>
<p><strong>Step 1.</strong> Distances from $A=0$: to $B$ $1$, to $C$ $2$, to $D$ $3$, to $E$ $8$. Counting $A$
itself as the first, the third nearest is $C$ at distance $2$, so $\mathrm{core\text{-}dist}(A)=2$.</p>
<p><strong>Step 2.</strong> From $B=1$: to $A$ $1$, to $C$ $1$. The third nearest is at distance $1$, so
$\mathrm{core\text{-}dist}(B)=1$. By symmetry of the middle points, $\mathrm{core\text{-}dist}(C)=1$.</p>
<p><strong>Step 3.</strong> From $D=3$: to $C$ $1$, to $B$ $2$, to $A$ $3$. The third nearest is at distance
$2$, so $\mathrm{core\text{-}dist}(D)=2$.</p>
<p><strong>Step 4.</strong> By symmetry of the second group: $\mathrm{core\text{-}dist}(E)=2$ (nearest
neighbours $F$ at $1$ and $G$ at $2$), $\mathrm{core\text{-}dist}(F)=1$, $\mathrm{core\text{-}dist}(G)=2$.</p>
<p><strong>Answer.</strong> $(2,\,1,\,1,\,2,\,2,\,1,\,2)$ for $A$ through $G$. The interior points of each
group are denser (core distance $1$) than the end points (core distance $2$), which is the per-point density
information that DBSCAN's single $\varepsilon$ throws away.</p>
<p class="p-note"><strong>Common mistake.</strong> Counting only other points, which shifts every value by one
position and makes the interior core distance $2$ instead of $1$. With $\mathrm{MinPts}=3$ the convention must
match DBSCAN's, or the two methods will disagree on the same data.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — building the ordered list and the reachability values</p>
<p><strong>Given.</strong> The core distances from Problem 1, with $\varepsilon=4$ as an upper bound, starting
from $A$.</p>
<p><strong>Find.</strong> The cluster ordering and the reachability value of each point.</p>
<p><strong>Formula.</strong> $\mathrm{reach\text{-}dist}(p,q)=\max(\mathrm{core\text{-}dist}(p),\,d(p,q))$;
the next point visited is the one with the smallest tentative value.</p>
<p><strong>Step 1.</strong> Visit $A$: its reachability is $\infty$ because it starts a region.
$N_\varepsilon(A)=\{A,B,C,D\}$ since $d(A,E)=8\gt 4$. Tentative values:
$B:\max(2,1)=2$; $C:\max(2,2)=2$; $D:\max(2,3)=3$.</p>
<p><strong>Step 2.</strong> Smallest is $2$, attained by $B$; visit $B$ with $r(B)=2$. Core distance of $B$ is
$1$ and $N_\varepsilon(B)=\{A,B,C,D\}$, so update $C$: $\max(1,1)=1$, which beats the stored $2$, and $D$:
$\max(1,2)=2$, which beats $3$.</p>
<p><strong>Step 3.</strong> Smallest is $1$, attained by $C$; visit $C$ with $r(C)=1$. Core distance $1$;
neighbours $B,A,D$ at distances $1,2,1$, so $D$ becomes $\min(2,\max(1,1))=1$.</p>
<p><strong>Step 4.</strong> Visit $D$ with $r(D)=1$. Core distance $2$; its neighbours $C,B,A$ are all
visited, so nothing changes and the frontier is empty.</p>
<p><strong>Step 5.</strong> $E$ is unvisited, so it starts a new region with $r(E)=\infty$.
$N_\varepsilon(E)=\{E,F,G\}$ because $d(E,D)=5\gt 4$. Tentative:
$F:\max(2,1)=2$; $G:\max(2,2)=2$. Visit $F$ with $r(F)=2$; its core distance is $1$ and its neighbours are
$E,G$ at $1,1$, so $G$ becomes $\min(2,\max(1,1))=1$. Visit $G$ with $r(G)=1$; its core distance is $2$ and
nothing new is added.</p>
<p><strong>Answer.</strong> Ordering $A,B,C,D,E,F,G$ with reachability
$(\infty,\,2,\,1,\,1,\,\infty,\,2,\,1)$ and core distances $(2,1,1,2,2,1,2)$. The two valleys — positions
$2$–$4$ at level $1$–$2$ and positions $6$–$7$ at level $1$–$2$ — are the two clusters, separated by the spike
to $\infty$ at $E$. Some implementations record, instead of $\infty$, the plain distance to the previous point
in the ordering for the first point of a region — scikit-learn records $5.0$ here, which is $d(D,E)$ — and the
interpretation is unchanged: a spike marks the separation between two regions.</p>
<p class="p-note"><strong>Common mistake.</strong> Using $d(p,q)$ instead of $\max(\mathrm{core\text{-}dist}(p),d(p,q))$.
The valley would then be flat at the pairwise spacing and would hide the density information that makes the
plot interpretable.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — extracting clusters and comparing with DBSCAN</p>
<p><strong>Given.</strong> The reachability profile $(\infty,2,1,1,\infty,2,1)$ for $A,\dots,G$, and
$\mathrm{MinPts}=3$.</p>
<p><strong>Find.</strong> The clusters extracted at $\tau=2.5$ and at $\tau=1.5$, and whether they agree with
DBSCAN at the same radii.</p>
<p><strong>Formula.</strong> A valley is an interval of positions entered by a steep fall and left by a steep
rise; its points form a cluster when all interior values are below the chosen level.</p>
<p><strong>Step 1.</strong> Identify the falls and rises. Fall: $A\to B$ ($\infty\to2$). Rise: $D\to E$
($1\to\infty$). Fall: $E\to F$ ($\infty\to2$). End of the order after $G$.</p>
<p><strong>Step 2.</strong> The valley between the first fall and the first rise covers positions $B,C,D$ with
values $2,1,1$; the point that opens the valley, $A$, is attached to it as a border point, giving
$\{A,B,C,D\}$. The second valley covers $F,G$ with values $2,1$, with $E$ attached, giving $\{E,F,G\}$.</p>
<p><strong>Step 3.</strong> Both clusters have interior values at most $2$, so any cut $\tau$ in the open
interval $(2,\,5)$ yields the same two clusters. At $\tau=2.5$ and at $\tau=1.5$ the answer is therefore
identical: $\{A,B,C,D\}$ and $\{E,F,G\}$.</p>
<p><strong>Step 4.</strong> Check against DBSCAN. With $\varepsilon=1.5$, $\mathrm{MinPts}=3$: $A$ has
$\{A,B\}$ (size $2$, so not core), $B$ has $\{A,B,C\}$ (core), $C$ has $\{B,C,D\}$ (core), $D$ has $\{C,D\}$
(not core); $A$ and $D$ are within $\varepsilon$ of core points and are therefore border points. Symmetrically
$F$ is core while $E$ and $G$ are border points. The clusters are $\{A,B,C,D\}$ and $\{E,F,G\}$ — the same as
the plot, with the region-opening points attached as border points. With $\varepsilon=4$ the answer is again the
same, because the gap of $5$ between $D$ and $E$ is never bridged.</p>
<p><strong>Answer.</strong> Both cuts give $\{A,B,C,D\}$ and $\{E,F,G\}$, matching DBSCAN at $\varepsilon=1.5$
and at $\varepsilon=4$. The practical value of OPTICS is that the two clusters were found in one run and were
stable across a range of $\tau$ from just above $2$ to just below $5$ — a factor of two in the density
threshold — whereas a DBSCAN user must guess that radius before seeing any result. On data where the dense and
sparse groups differ in spacing, that range would be the only place where both clusters survive, and it is
exactly what the plot displays.</p>
<p class="p-note"><strong>Common mistake.</strong> Treating the reachability value of the first point of a
region ($\infty$) as evidence of a one-point cluster. It marks a fresh start, not a separation; the point
belongs to the cluster that follows it.</p>
</div>

<h2>Python Implementation</h2>
<p>The from-scratch version below implements the ordering and the reachability values directly from the
pseudocode, using a simple list as the seed set so that the mechanism stays visible.</p>

<pre><code class="lang-python">import numpy as np

def core_distance(D, p, min_pts):
    d = np.sort(D[p])                  # includes 0 for the point itself
    return d[min_pts - 1] if len(d) >= min_pts else np.inf

def optics(X, eps, min_pts):
    D = np.linalg.norm(X[:, None, :] - X[None, :, :], axis=2)
    n = len(X)
    processed = np.zeros(n, dtype=bool)
    reach = np.full(n, np.inf)
    coredist = np.full(n, np.inf)
    order = []

    for start in range(n):
        if processed[start]:
            continue
        # start a new region: reach[start] stays infinity
        processed[start] = True
        order.append(start)
        cd = core_distance(D, start, min_pts)
        if np.isfinite(cd) and (D[start] <= eps).sum() >= min_pts:
            coredist[start] = cd
            seeds = [(max(cd, D[start, q]), q) for q in range(n)
                     if not processed[q] and D[start, q] <= eps]
            while seeds:
                seeds.sort()
                r, q = seeds.pop(0)
                if processed[q]:
                    continue
                processed[q] = True
                order.append(q)
                reach[q] = r
                cdq = core_distance(D, q, min_pts)
                if np.isfinite(cdq) and (D[q] <= eps).sum() >= min_pts:
                    coredist[q] = cdq
                    for z in range(n):
                        if processed[z] or D[q, z] > eps:
                            continue
                        nr = max(cdq, D[q, z])
                        for i, (old, zz) in enumerate(seeds):
                            if zz == z and nr < old:
                                seeds[i] = (nr, z)
                                break
                        else:
                            if all(zz != z for _, zz in seeds):
                                seeds.append((nr, z))

    return order, reach, coredist

X = np.array([[0.0], [1.0], [2.0], [3.0], [8.0], [9.0], [10.0]])
order, reach, cd = optics(X, eps=4.0, min_pts=3)
print("order      :", order)                       # [0 1 2 3 4 5 6]
print("reachability:", np.round(reach, 3))         # [inf 2. 1. 1. inf 2. 1.]
print("core dist  :", np.round(cd, 3))             # [2. 1. 1. 2. 2. 1. 2.]</code></pre>
<p>The <code>seeds</code> list holds <code>(reachability, index)</code> pairs and is sorted at every step, which
is the $O(n\log n)$ priority queue in a form you can read; a production version would use
<code>heapq</code>. The inner <code>for ... else</code> block is the "insert or decrease key" operation — the
value is replaced only when the new candidate is smaller, which is what keeps the invariant
$r(q)=\min_{p}\mathrm{reach\text{-}dist}(p,q)$ true. Expect the printed ordering
<code>[0 1 2 3 4 5 6]</code>, the reachability vector <code>[inf 2. 1. 1. inf 2. 1.]</code> and the core
distances <code>[2. 1. 1. 2. 2. 1. 2.]</code>, exactly the answers to Problems 1 and 2.</p>

<p>scikit-learn implements OPTICS with an index and offers both automatic ($\xi$) and manual (DBSCAN-cut)
extraction.</p>

<pre><code class="lang-python">import numpy as np
from sklearn.cluster import OPTICS, cluster_optics_dbscan

X = np.array([[0.0], [1.0], [2.0], [3.0], [8.0], [9.0], [10.0]])

opt = OPTICS(min_samples=3, max_eps=np.inf, xi=0.05).fit(X)
print("ordering      :", opt.ordering_)
print("reachability  :", np.round(opt.reachability_[opt.ordering_], 3))
print("core distances:", np.round(opt.core_distances_[opt.ordering_], 3))
print("labels (xi)   :", opt.labels_)

# manual cut: reproduce DBSCAN at a chosen eps from the same OPTICS run
for eps in [1.5, 2.5]:
    lab = cluster_optics_dbscan(reachability=opt.reachability_,
                               core_distances=opt.core_distances_,
                               ordering=opt.ordering_, eps=eps)
    print("eps =", eps, "-> labels:", lab)</code></pre>
<p><code>ordering_</code> is the permutation, so <code>reachability_[ordering_]</code> is the sequence to plot;
here it prints <code>[inf 2. 1. 1. 5. 2. 1.]</code>, with $5.0$ rather than infinity at the start of the second
region. <code>labels_</code> holds the automatic $\xi$-extraction, which finds the two clusters. Note the subtle
difference in the manual cuts: at <code>eps=2.5</code> the labels are <code>[0 0 0 0 1 1 1]</code>, but at
<code>eps=1.5</code> they are <code>[-1 0 0 0 -1 1 1]</code>, because the two region-opening points have
reachability above $1.5$ and are marked as noise. A textbook DBSCAN run at $\varepsilon=1.5$ would instead
attach them as border points, as in Problem 3 — so the plot cut is a faithful but slightly more conservative
reading of the same structure.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Aspect</th><th>DBSCAN</th><th>OPTICS</th><th>HDBSCAN</th></tr></thead>
<tbody>
<tr><td>Density threshold</td><td>one global $\varepsilon$, chosen in advance</td><td>$\varepsilon$ is only an upper bound; the level is chosen from the plot</td><td>no threshold; clusters are chosen by persistence</td></tr>
<tr><td>Output</td><td>labels plus noise</td><td>ordering, reachability values, optional labels</td><td>labels plus membership probabilities</td></tr>
<tr><td>Varying density</td><td>fails</td><td>handled by reading the plot at several levels</td><td>handled automatically</td></tr>
<tr><td>Extra parameters</td><td>none</td><td>$\xi$ or a manual cut</td><td>minimum cluster size</td></tr>
<tr><td>Time</td><td>$O(n\log n)$ with an index</td><td>$O(n\log n)$ with an index</td><td>$O(n\log n)$ typical</td></tr>
<tr><td>Diagnostic value</td><td>none beyond the labels</td><td>high: the plot is the deliverable</td><td>moderate: condensed tree</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>1. What problem does OPTICS solve that DBSCAN does not?</strong> DBSCAN's single global
$\varepsilon$ cannot capture clusters of different densities; OPTICS records per-point core distances and a
reachability ordering, from which clusterings at every density level can be extracted.</p>
<p><strong>2. Define the core distance.</strong> The distance from $p$ to its $\mathrm{MinPts}$-th nearest
neighbour counting itself — the radius that would make $p$ a DBSCAN core point.</p>
<p><strong>3. Define the reachability distance.</strong>
$\mathrm{reach\text{-}dist}(p,q)=\max(\mathrm{core\text{-}dist}(p),d(p,q))$; it is asymmetric.</p>
<p><strong>4. What does a valley in the reachability plot mean?</strong> A dense region, therefore a cluster; a
spike means an empty region separating clusters.</p>
<p><strong>5. Why is the reachability plot not a plot of density?</strong> It is monotonically related to
$1/\hat{p}$, so high values mean low density — the plot is inverted relative to a density curve.</p>
<p><strong>6. What does $\xi$ control?</strong> How steep a change in reachability must be before it counts as a
cluster boundary; small $\xi$ produces many clusters, large $\xi$ few.</p>
<p><strong>7. State the complexity.</strong> $O(n\log n)$ with a spatial index and $O(n^{2})$ without, the
same as DBSCAN with a larger constant.</p>

<h3>Long-answer questions (outline)</h3>
<p><strong>1. "Explain OPTICS from first principles and contrast it with DBSCAN."</strong> Start from the
varying-density failure of DBSCAN, define core and reachability distances, describe the ordering procedure with
its invariant, explain the plot, then show that cutting at $\tau$ reproduces DBSCAN at $\varepsilon=\tau$.</p>
<p><strong>2. "How would you use OPTICS in a real analysis?"</strong> Fit once with a generous $\varepsilon$,
plot the reachability values, identify the valleys, choose $\tau$ or $\xi$, extract labels, and validate
against a scatter plot and domain knowledge.</p>
<p><strong>3. "What is the relationship between OPTICS and single linkage?"</strong> With $\mathrm{MinPts}=2$
the reachability distance reduces to the plain distance to the previous point in the ordering, so the plot
encodes the single-linkage merge heights in ordering form.</p>

<h3>Derivation-based questions</h3>
<p><strong>1. Show that cutting the reachability plot at $\tau$ yields the DBSCAN clusters at
$\varepsilon=\tau$.</strong> If $\mathrm{reach\text{-}dist}(p,q)\le\tau$ then both
$\mathrm{core\text{-}dist}(p)\le\tau$ and $d(p,q)\le\tau$; the first makes $p$ a core point at radius $\tau$ and
the second makes $q$ directly density-reachable from it. Runs of consecutive positions with values below $\tau$
are therefore exactly the density-connected sets at radius $\tau$, which is the DBSCAN cluster definition.</p>
<p><strong>2. Show that the reachability distance is never below the core distance of its source.</strong> It is
a maximum of the core distance and a non-negative distance, so it is at least the core distance; equality holds
exactly when $d(p,q)\le\mathrm{core\text{-}dist}(p)$.</p>

<h3>Common misconceptions</h3>
<ul>
<li>"OPTICS has no parameters." It has $\mathrm{MinPts}$, an upper-bound $\varepsilon$ and, for extraction,
$\xi$ or a manual cut.</li>
<li>"The reachability plot is a density curve." It is inversely related to density.</li>
<li>"OPTICS replaces DBSCAN." It generalises it; DBSCAN remains simpler and faster when a good $\varepsilon$
is known.</li>
<li>"Every spike is a cluster boundary." A spike at the start of a region marks a fresh start, not a
separation.</li>
<li>"The ordering is arbitrary." It is the density-driven order that makes the plot readable; a random order
would destroy the valleys.</li>
</ul>
`,
  quiz: [
    {
      q: "The core distance of a point p with MinPts = 3 is",
      options: ["The distance to its nearest neighbour", "The distance to its third nearest neighbour counting itself", "Always equal to eps", "The mean distance to its three nearest neighbours"],
      answer: 1,
      explain: "Counting p itself as the first of the MinPts, the core distance is the distance to the third nearest point in total, i.e. the second nearest other point.",
      level: "basic"
    },
    {
      q: "The reachability distance from p to q is",
      options: ["d(p,q)", "max(core-dist(p), d(p,q))", "min(core-dist(p), d(p,q))", "core-dist(p) + d(p,q)"],
      answer: 1,
      explain: "It is the maximum of the source's core distance and the plain distance, so a dense source can never be reached cheaply; it is asymmetric.",
      level: "basic"
    },
    {
      q: "In a reachability plot, a deep valley corresponds to",
      options: ["An empty region between clusters", "A dense region, i.e. a cluster", "A single noise point", "The value of MinPts"],
      answer: 1,
      explain: "Low reachability values occur where points are close in the density sense, so valleys are clusters and spikes are separations.",
      level: "intermediate"
    },
    {
      q: "Cutting the reachability plot at level tau is equivalent to running DBSCAN with",
      options: ["eps = tau and the same MinPts", "eps = 2*tau", "MinPts = tau", "eps = infinity"],
      answer: 0,
      explain: "Reachability at most tau implies the source is core at radius tau and the target is within tau, which is exactly direct density-reachability at that radius.",
      level: "intermediate"
    },
    {
      q: "With the seven points 0,1,2,3,8,9,10 and MinPts = 3, the reachability value recorded for the point 1 is",
      options: ["1", "2", "3", "infinity"],
      answer: 1,
      explain: "Point 0 has core distance 2, so reach-dist(0,1) = max(2,1) = 2; the value is later compared with alternatives and 2 is the minimum.",
      level: "intermediate"
    },
    {
      q: "The parameter xi in OPTICS controls",
      options: ["The neighbourhood radius", "How steep a reachability change must be to count as a cluster boundary", "The number of clusters", "The distance metric"],
      answer: 1,
      explain: "xi defines steepness: small values detect small density changes and produce many clusters, large values produce few.",
      level: "advanced"
    },
    {
      q: "Which statement about OPTICS's eps parameter is correct?",
      options: ["It is the cluster threshold, exactly as in DBSCAN", "It is only an upper bound on the neighbourhood examined", "It must equal the smallest inter-cluster distance", "It does not exist in OPTICS"],
      answer: 1,
      explain: "OPTICS uses eps to limit how far a neighbourhood query looks; the density level at which clusters are read is chosen afterwards, from the plot.",
      level: "advanced"
    }
  ],
  formulas: [
    {
      name: "Core distance",
      tex: "\\mathrm{core\\text{-}dist}(p)=d_{(\\mathrm{MinPts})}(p)\\ \\text{provided}\\ |N_{\\varepsilon}(p)|\\ge\\mathrm{MinPts}",
      vars: "d_(k)(p) = distance to the k-th nearest neighbour counting p itself; undefined if the neighbourhood is too small",
      when: "The per-point density measure that replaces DBSCAN's global epsilon.",
      topic: "m3-06"
    },
    {
      name: "Reachability distance",
      tex: "\\mathrm{reach\\text{-}dist}(p,q)=\\max\\big(\\mathrm{core\\text{-}dist}(p),\\,d(p,q)\\big)",
      vars: "p = source point (must be core), q = target point",
      when: "The value recorded in the cluster ordering; asymmetric and never below the source's core distance.",
      topic: "m3-06"
    },
    {
      name: "Ordering invariant",
      tex: "r(q)=\\min_{p\\ \\text{visited, core}}\\mathrm{reach\\text{-}dist}(p,q)",
      vars: "r(q) = stored reachability of q, minimised over already visited core points",
      when: "Maintained by the seed set; the next point visited is the one with the smallest r.",
      topic: "m3-06"
    },
    {
      name: "Xi-steepness",
      tex: "\\xi\\text{-steep up: } r_{i+1}\\ge\\frac{r_i}{1-\\xi},\\qquad \\xi\\text{-steep down: } r_{i+1}\\le r_i(1-\\xi)",
      vars: "xi in (0,1); typical values 0.01 to 0.05",
      when: "Automatic cluster extraction from the reachability plot; small xi gives many clusters.",
      topic: "m3-06"
    }
  ]
},

{
  id: "m3-07",
  module: 3,
  moduleTitle: "Unsupervised Learning",
  title: "Hierarchical Clustering",
  subtitle: "Agglomerative and divisive methods, linkage criteria and the dendrogram",
  order: 7,
  summary: "Hierarchical clustering builds a nested tree of clusters by repeatedly merging the closest pair, with the linkage criterion and the dendrogram cut determining the final groups.",
  tags: ["hierarchical", "dendrogram", "linkage", "Ward", "cophenetic correlation"],
  viz: "hierarchical",
  body: String.raw`
<p class="lead">Instead of committing to a single number of clusters, hierarchical clustering produces a whole
nested family of clusterings — a tree. You look at the tree, choose a height, and cut. The price is that the
tree costs $O(n^{2})$ memory to build and can never be revised once a merge has been made.</p>

<h2>Conceptual Foundation</h2>

<h3>The two directions</h3>
<p><strong>Agglomerative</strong> (bottom-up) clustering starts with $n$ clusters, one per point, and repeatedly
merges the two closest clusters until a single cluster remains. Every merge is recorded with the height at
which it happened, and the record is the tree. This is by far the more common approach, because the merge step
is easy to define and there are only $n-1$ of them.</p>
<p><strong>Divisive</strong> (top-down) clustering starts with one cluster containing everything and repeatedly
splits the cluster that is worst by some criterion, until every point is alone. It is attractive because it
looks at the global structure first — the important splits happen early — but choosing which cluster to split
and how to split it is combinatorially expensive: splitting a cluster of $m$ points into two non-empty parts has
$2^{m-1}-1$ options. Practical divisive methods therefore use heuristics such as principal-direction splits or
the DIANA algorithm, which splits by the point of maximum average dissimilarity.</p>
<p>The two directions do not produce the same tree. A merge that looks natural bottom-up may never appear
top-down, because a bad early merge in the agglomerative direction is irreversible.</p>

<h3>What "closest" means: linkage</h3>
<p>Between two clusters $A$ and $B$ there are many ways to define a distance, and each choice produces a
different tree. These are the <em>linkage criteria</em>.</p>
<ul>
<li><strong>Single linkage</strong> (nearest neighbour): the distance between clusters is the distance between
their closest pair. It can follow chains, so it recovers elongated shapes but suffers badly from the
<em>chaining effect</em> — a thin bridge of points joins two distant groups.</li>
<li><strong>Complete linkage</strong> (farthest neighbour): the distance between clusters is the distance
between their farthest pair. It produces compact, roughly equal-diameter clusters and resists chaining, but it
is sensitive to outliers, which inflate every diameter.</li>
<li><strong>Average linkage</strong> (UPGMA): the mean distance over all cross pairs. A compromise that is
robust to both chaining and outliers, and the default in many biological applications.</li>
<li><strong>Centroid linkage</strong> (UPGMC): the distance between the two cluster centroids. Intuitive, but it
can produce <em>inversions</em>, where a merge happens at a lower height than an earlier one, which makes the
dendrogram unreadable.</li>
<li><strong>Ward linkage</strong>: the increase in the total within-cluster sum of squares that the merge would
cause. It produces compact, equal-variance clusters and is the usual default for continuous data.</li>
</ul>

<h3>The dendrogram</h3>
<p>The tree is drawn as a dendrogram: points on one axis, merge height on the other, and each merge shown as a
horizontal bar joining two subtrees. The height of a bar is the distance at which the two subtrees were joined,
so similar points join low and dissimilar groups join high. Cutting the dendrogram with a horizontal line at
height $h$ gives the clustering that exists at that dissimilarity — which is exactly the same as running single
linkage with $\varepsilon=h$ if single linkage was used.</p>
<div class="callout tip"><p class="c-title">Intuition</p><p>A dendrogram is a compressed history of the merges.
Long vertical bars mean the two groups below them stayed separate for a long time, which is evidence that they
are genuinely distinct. Short bars mean the split is arbitrary and the number of clusters is over-specified.</p></div>

<h3>Cutting the tree</h3>
<p>Three strategies are common. Cut at a fixed height chosen from the application ("differences below 5 units
are noise"). Cut at the largest gap in the sorted merge heights, which is the height analogue of the elbow.
Or choose the cut that maximises an internal index such as the silhouette or the Calinski–Harabasz score. In all
three, the tree itself is unchanged; only the read-off differs, which is the practical advantage of
hierarchical clustering.</p>

<h3>Cophenetic distance and correlation</h3>
<p>The <strong>cophenetic distance</strong> between two points is the height at which they first end up in the
same cluster, that is the height of their lowest common ancestor in the dendrogram. The cophenetic matrix
therefore summarises the tree as a dissimilarity matrix, and the <strong>cophenetic correlation
coefficient</strong> is the Pearson correlation between the original distances and the cophenetic distances.
A value close to one means the tree faithfully represents the original geometry; a low value means the linkage
criterion has distorted it. This is one of the few objective tools available for choosing a linkage rule.</p>

<h3>Complexity and the chaining problem</h3>
<p>The naive agglomerative algorithm scans all pairs to find the minimum at every step, which is
$O(n^{3})$. Maintaining a priority queue of pair distances with the Lance–Williams update reduces this to
$O(n^{2}\log n)$, and the proximity matrix itself needs $O(n^{2})$ memory — at $n=10^{4}$ that is 800 MB in
double precision. This is the hard limit on hierarchical clustering: it is a method for thousands of points,
not millions.</p>
<p>Chaining is the characteristic failure of single linkage: a sequence of points each slightly closer to the
next than to anything else will merge into one long cluster that spans two genuine groups. Complete and average
linkage suppress it; Ward suppresses it most strongly but assumes roughly spherical, equal-sized groups.</p>

<h3>Applications</h3>
<ul>
<li>Biological taxonomy and phylogenetics, where a hierarchy is the object of interest, not a means to an end.</li>
<li>Gene expression analysis, where the heat-map plus dendrogram is the standard visualisation.</li>
<li>Document clustering at a scale small enough for $O(n^{2})$ memory, using cosine distance and average
linkage.</li>
<li>Choosing $k$ for a faster method: run hierarchical clustering on a sample, read off a sensible number of
groups, then fit k-means to the full data with that $k$.</li>
</ul>

<h3>A concrete example</h3>
<p>Five points on a line: $A=0$, $B=2$, $C=6$, $D=14$, $E=15$. The closest pair is $D,E$ at distance $1$; they
merge first. Next $A,B$ at $2$. Then $C$ joins $\{A,B\}$, and finally $\{A,B,C\}$ joins $\{D,E\}$. The merge
heights depend on the linkage: $1,2,4,8$ for single, $1,2,6,15$ for complete, $1,2,5,11.833$ for average. The
single-linkage tree suggests two groups at height $8$; the complete-linkage tree suggests the same two groups
but with a far larger final jump from $6$ to $15$, which is stronger evidence. All three are computed in
Problems 1 and 2.</p>

<h3>How it relates to other methods</h3>
<p>Single linkage at a cut height $h$ is exactly DBSCAN with $\varepsilon=h$ and $\mathrm{MinPts}=1$, and
OPTICS's reachability plot with $\mathrm{MinPts}=2$ is a re-ordering of the single-linkage dendrogram. Ward
linkage optimises the same within-cluster sum of squares as k-means, but greedily and with a different search,
so the two often agree on well-separated data. Cutting a dendrogram and taking the group means is a natural way
to initialise k-means.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$n$</td><td>number of points</td></tr>
<tr><td>$d(i,j)$</td><td>the original distance between points $i$ and $j$</td></tr>
<tr><td>$D(A,B)$</td><td>the linkage distance between clusters $A$ and $B$</td></tr>
<tr><td>$n_A$</td><td>the number of points in cluster $A$</td></tr>
<tr><td>$m_A$</td><td>the centroid of cluster $A$</td></tr>
<tr><td>$h$</td><td>a cut height in the dendrogram</td></tr>
<tr><td>$c(i,j)$</td><td>the cophenetic distance between $i$ and $j$</td></tr>
</tbody>
</table>

<h3>The linkage definitions</h3>
$$D_{\text{single}}(A,B)=\min_{a\in A,\,b\in B}d(a,b)$$
$$D_{\text{complete}}(A,B)=\max_{a\in A,\,b\in B}d(a,b)$$
$$D_{\text{average}}(A,B)=\frac{1}{n_A n_B}\sum_{a\in A}\sum_{b\in B}d(a,b)$$
$$D_{\text{centroid}}(A,B)=\lVert m_A-m_B\rVert^{2},\qquad D_{\text{Ward}}(A,B)=\frac{n_A n_B}{n_A+n_B}\lVert m_A-m_B\rVert^{2}$$
<p>For Ward the quantity is the increase in total within-cluster sum of squares that the merge would cause. To
see this, write the within-cluster sum of squares of a cluster as $W(A)=\sum_{a\in A}\lVert a-m_A\rVert^{2}$.
Then</p>
$$W(A\cup B)=W(A)+W(B)+\frac{n_A n_B}{n_A+n_B}\lVert m_A-m_B\rVert^{2}$$
<p>so the increase is exactly the Ward distance. A proof sketch: expanding
$\sum_{a\in A\cup B}\lVert a-m\rVert^{2}$ with $m$ the pooled mean and using
$\sum_{a\in A}(a-m_A)=0$ leaves the between-group term
$\frac{n_A n_B}{n_A+n_B}\lVert m_A-m_B\rVert^{2}$, which is the standard decomposition of variance into
within-group and between-group parts.</p>

<h3>The Lance–Williams update</h3>
<p>After merging $A$ and $B$ into $A\cup B$, every other cluster $K$ needs a new distance. Recomputing it from
the definitions costs $O(n_A n_B)$ per cluster; the Lance–Williams formula updates it in $O(1)$ from the
previously stored values:</p>
$$D(A\cup B,K)=\alpha_A D(A,K)+\alpha_B D(B,K)+\beta\,D(A,B)+\gamma\,\big|D(A,K)-D(B,K)\big|$$
<p>The coefficients identify the linkage:</p>
<table class="tbl">
<thead><tr><th>Linkage</th><th>$\alpha_A$</th><th>$\alpha_B$</th><th>$\beta$</th><th>$\gamma$</th></tr></thead>
<tbody>
<tr><td>Single</td><td>$1/2$</td><td>$1/2$</td><td>$0$</td><td>$-1/2$</td></tr>
<tr><td>Complete</td><td>$1/2$</td><td>$1/2$</td><td>$0$</td><td>$+1/2$</td></tr>
<tr><td>Average</td><td>$\frac{n_A}{n_A+n_B}$</td><td>$\frac{n_B}{n_A+n_B}$</td><td>$0$</td><td>$0$</td></tr>
<tr><td>Centroid</td><td>$\frac{n_A}{n_A+n_B}$</td><td>$\frac{n_B}{n_A+n_B}$</td><td>$-\frac{n_A n_B}{(n_A+n_B)^{2}}$</td><td>$0$</td></tr>
<tr><td>Ward</td><td>$\frac{n_A+n_K}{n_A+n_B+n_K}$</td><td>$\frac{n_B+n_K}{n_A+n_B+n_K}$</td><td>$-\frac{n_K}{n_A+n_B+n_K}$</td><td>$0$</td></tr>
</tbody>
</table>
<p>Two conventions matter. Single and complete linkage use the same coefficients with opposite signs of
$\gamma$: $\min$ and $\max$ differ only in whether the smaller or larger of the two values is taken, and
$\frac{1}{2}(u+v)\mp\frac{1}{2}|u-v|$ is exactly $\min$ and $\max$. For centroid linkage the formula is applied
to <em>squared</em> Euclidean distances, because the $\beta$ correction is a variance term; the resulting value
must be square-rooted to obtain a distance. For Ward the formula is applied to the Ward dissimilarity itself
(the increase in within-cluster sum of squares), not to a plain distance.</p>

<h3>Deriving the average-linkage coefficient</h3>
<p>By definition
$D_{\text{avg}}(A\cup B,K)=\frac{1}{(n_A+n_B)n_K}\sum_{a\in A\cup B}\sum_{k\in K}d(a,k)$, and the double sum
splits into the two sums over $A$ and over $B$. Hence</p>
$$D_{\text{avg}}(A\cup B,K)=\frac{n_A n_K}{(n_A+n_B)n_K}D_{\text{avg}}(A,K)+\frac{n_B n_K}{(n_A+n_B)n_K}D_{\text{avg}}(B,K)
=\frac{n_A}{n_A+n_B}D(A,K)+\frac{n_B}{n_A+n_B}D(B,K)$$
<p>which is the row of the table with $\beta=\gamma=0$.</p>

<h3>Deriving the single-linkage coefficient</h3>
<p>$\min_{a\in A\cup B}d(a,k)=\min\big(\min_{a\in A}d(a,k),\min_{b\in B}d(b,k)\big)$. Writing
$u=D(A,K)$ and $v=D(B,K)$, this is $\min(u,v)=\frac{u+v}{2}-\frac{|u-v|}{2}$, giving $\alpha_A=\alpha_B=1/2$
and $\gamma=-1/2$; replacing $\min$ by $\max$ gives $\frac{u+v}{2}+\frac{|u-v|}{2}$ and $\gamma=+1/2$.</p>

<h3>Cophenetic correlation</h3>
$$r_{\text{coph}}=\frac{\sum_{i<j}\big(d(i,j)-\bar{d}\big)\big(c(i,j)-\bar{c}\big)}
{\sqrt{\sum_{i<j}\big(d(i,j)-\bar{d}\big)^{2}}\ \sqrt{\sum_{i<j}\big(c(i,j)-\bar{c}\big)^{2}}}$$
<p>where $\bar{d}$ and $\bar{c}$ are the means over all $n(n-1)/2$ pairs. The value lies in $[-1,1]$; above
$0.8$ is generally taken as a good fit of the tree to the data, and comparing $r_{\text{coph}}$ across linkage
rules is a principled way to choose one.</p>

<h3>Assumptions and limitations</h3>
<ul>
<li>Greedy and irreversible: an early merge can never be undone, so a single bad decision propagates.</li>
<li>No objective is optimised globally, so the tree is not the best hierarchy by any criterion.</li>
<li>Memory is $O(n^{2})$, which caps the method at a few tens of thousands of points.</li>
<li>Different linkages give different trees on the same data, and none is "correct" without a criterion.</li>
<li>Centroid and median linkage can produce inversions, so the plotted heights may not be monotone.</li>
</ul>

<h2>Algorithm and Working</h2>

<h3>Agglomerative pseudocode</h3>
<pre><code class="lang-text">ALGORITHM Agglomerative(X, linkage)
  input : n points, a linkage rule
  output: a dendrogram as n-1 merge records (left, right, height, size)

  1  D[i][j] <- d(x_i, x_j) for all i < j          // O(n^2) memory
  2  clusters <- { {1}, {2}, ..., {n} }
  3  heights  <- empty list
  4  for step = 1 to n-1 do
  5      (A, B) <- argmin over distinct clusters of D(A, B)
  6      h <- D(A, B)
  7      record the merge (A, B, h)
  8      heights.append(h)
  9      create cluster U <- A union B
 10      for each remaining cluster K do
 11          D(U, K) <- LanceWilliams(D(A,K), D(B,K), D(A,B), n_A, n_B, n_K, linkage)
 12      remove A and B from D, insert U
 13  return heights, merge records</code></pre>
<p>Line 5 is where the cost lives. A naive scan over all pairs at every step is $O(n^{2})$ per step and
$O(n^{3})$ overall; keeping the pair distances in a heap makes the whole run $O(n^{2}\log n)$ while the
$O(n^{2})$ matrix is still required.</p>

<h3>Reading and cutting the dendrogram</h3>
<div class="steps"><ol>
<li>Draw the tree with merge heights on the vertical axis.</li>
<li>Inspect the largest jumps between consecutive heights; a large jump means a natural number of clusters.</li>
<li>Cut at the chosen height and read off the connected subtrees below the cut.</li>
<li>Check the cut with an internal index (silhouette, Calinski–Harabasz) and with the cophenetic correlation of
the linkage you used.</li>
<li>Describe each resulting cluster by its feature profile.</li>
</ol></div>

<h3>Complexity</h3>
<table class="tbl">
<thead><tr><th>Variant</th><th>Time</th><th>Memory</th></tr></thead>
<tbody>
<tr><td>Naive agglomerative</td><td>$O(n^{3})$</td><td>$O(n^{2})$</td></tr>
<tr><td>Heap / nearest-neighbour chain</td><td>$O(n^{2}\log n)$</td><td>$O(n^{2})$</td></tr>
<tr><td>Single linkage, specialised</td><td>$O(n^{2})$ with the SLINK algorithm</td><td>$O(n)$ for SLINK</td></tr>
<tr><td>Divisive (exhaustive)</td><td>$O(2^{n})$</td><td>$O(n)$</td></tr>
<tr><td>Divisive (DIANA heuristic)</td><td>$O(n^{2})$ per split</td><td>$O(n^{2})$</td></tr>
</tbody>
</table>

<h3>Hyperparameters</h3>
<ul>
<li><strong>Linkage rule</strong>: single for chains, complete for compact groups, average as a default, Ward for
continuous data with equal-variance groups.</li>
<li><strong>Distance</strong>: the same considerations as in any distance-based method; average linkage is
usually paired with correlation or cosine distance in genomics and text.</li>
<li><strong>Cut height or number of clusters</strong>: chosen after the tree is built, from the height gaps, an
internal index, or domain knowledge.</li>
</ul>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>No need to choose the number of clusters in advance; the whole family of solutions is available.</li>
<li>The dendrogram is a rich, human-readable summary that shows the similarity structure at every level.</li>
<li>Deterministic: no random seeds and no local optima from initialisation.</li>
<li>Any dissimilarity can be used, including non-Euclidean and precomputed ones.</li>
<li>The cophenetic correlation gives an objective way to compare linkage rules.</li>
<li>Useful for choosing $k$ for a faster method on a sample.</li>
</ul>
<h3>Disadvantages</h3>
<ul>
<li>$O(n^{2})$ memory and at least $O(n^{2}\log n)$ time, so it does not scale to large data.</li>
<li>Greedy and irreversible; a wrong early merge is permanent.</li>
<li>Sensitive to the linkage choice, which is not always obvious.</li>
<li>Single linkage chains; complete linkage is outlier-sensitive; centroid linkage can invert.</li>
<li>No objective function is optimised globally, so no optimality claim can be made.</li>
<li>Reading a large dendrogram is hard, and the cut height is a judgement call.</li>
</ul>
<h3>Failure cases</h3>
<ul>
<li>Two dense groups joined by a thin bridge: single linkage produces one cluster.</li>
<li>One far outlier: complete linkage stretches every distance involving its cluster and the tree becomes
unbalanced.</li>
<li>Duplicate rows: they merge at height zero, which is harmless but hides the true structure in the plot.</li>
<li>Centroid linkage on elongated data: inversions make the dendrogram cross itself.</li>
</ul>
<h3>When to use it, and when another method is better</h3>
<p>Use hierarchical clustering when $n$ is at most a few thousand, when the hierarchy itself is the deliverable,
or when you want to choose the granularity after seeing the structure. Use k-means or a mixture when $n$ is
large; DBSCAN when shapes are irregular and noise must be isolated; and single-linkage hierarchical clustering
only when you know the data have no chaining bridges.</p>

<h2>Worked Numerical Problems</h2>
<p>All problems use five points on a line: $A=0$, $B=2$, $C=6$, $D=14$, $E=15$.</p>

<div class="problem">
<p class="p-title">Problem 1 (basic) — the distance matrix and single linkage</p>
<p><strong>Given.</strong> The five points above.</p>
<p><strong>Find.</strong> The distance matrix, the single-linkage merge sequence and the dendrogram heights.</p>
<p><strong>Formula.</strong> $D_{\text{single}}(A,B)=\min_{a\in A,b\in B}d(a,b)$.</p>
<p><strong>Step 1.</strong> Distances (absolute differences):
$d(A,B)=2$, $d(A,C)=6$, $d(A,D)=14$, $d(A,E)=15$; $d(B,C)=4$, $d(B,D)=12$, $d(B,E)=13$; $d(C,D)=8$,
$d(C,E)=9$; $d(D,E)=1$. As a matrix:
$\begin{pmatrix}0\&2\&6\&14\&15\\2\&0\&4\&12\&13\\6\&4\&0\&8\&9\\14\&12\&8\&0\&1\\15\&13\&9\&1\&0\end{pmatrix}$.</p>
<p><strong>Step 2.</strong> Smallest entry is $d(D,E)=1$, so merge $D,E$ at height $1$. Update the distances to
the new cluster $\{D,E\}$: to $A$, $\min(14,15)=14$; to $B$, $\min(12,13)=12$; to $C$, $\min(8,9)=8$.</p>
<p><strong>Step 3.</strong> Next smallest is $d(A,B)=2$, so merge $A,B$ at height $2$. Distances to $\{A,B\}$:
to $C$, $\min(6,4)=4$; to $\{D,E\}$, $\min(14,12)=12$.</p>
<p><strong>Step 4.</strong> Next smallest is $D(\{A,B\},C)=4$, so merge $C$ into $\{A,B\}$ at height $4$,
forming $\{A,B,C\}$. Distance to $\{D,E\}$: $\min(14,12,8)=8$.</p>
<p><strong>Step 5.</strong> The last merge joins $\{A,B,C\}$ with $\{D,E\}$ at height $\min(14,12,8)=8$.</p>
<p><strong>Answer.</strong> Merge heights $1,2,4,8$. The dendrogram has three low merges and one large jump from
$4$ to $8$, so cutting anywhere in $(4,8)$ gives two clusters, $\{A,B,C\}$ and $\{D,E\}$, while cutting in
$(2,4)$ gives three, $\{A,B\}$, $\{C\}$, $\{D,E\}$.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting to update the distances after a merge, so that
$C$ is still compared with $D$ and $E$ separately. The Lance–Williams update, or an explicit recomputation over
all cross pairs, must be done before the next minimum is taken.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — complete and average linkage on the same data</p>
<p><strong>Given.</strong> The distance matrix from Problem 1.</p>
<p><strong>Find.</strong> The merge heights for complete and average linkage, verified with Lance–Williams.</p>
<p><strong>Formula.</strong> $D_{\text{complete}}=\max$; $D_{\text{avg}}=\frac{n_A D(A,K)+n_B D(B,K)}{n_A+n_B}$.</p>
<p><strong>Step 1 (complete).</strong> Merge $D,E$ at $1$. Distances from the new cluster: to $A$,
$\max(14,15)=15$; to $B$, $\max(12,13)=13$; to $C$, $\max(8,9)=9$.</p>
<p><strong>Step 2 (complete).</strong> Merge $A,B$ at $2$. Distances: to $C$, $\max(6,4)=6$; to $\{D,E\}$,
$\max(15,13)=15$.</p>
<p><strong>Step 3 (complete).</strong> The candidates are $6$, $15$ and $9$, so the minimum is
$D(\{A,B\},C)=6$ and $C$ joins $\{A,B\}$ at height $6$. The distance to $\{D,E\}$ is the maximum over all six
cross pairs, $\max(14,15,12,13,8,9)=15$. Lance–Williams check with $\alpha=1/2$, $\gamma=+1/2$:
$\frac{1}{2}(15)+\frac{1}{2}(9)+\frac{1}{2}|15-9|=7.5+4.5+3=15$ ✓.</p>
<p><strong>Step 4 (complete).</strong> Final merge at $15$. Heights: $1,2,6,15$.</p>
<p><strong>Step 5 (average).</strong> Merge $D,E$ at $1$. To $A$: $(14+15)/2=14.5$; to $B$:
$(12+13)/2=12.5$; to $C$: $(8+9)/2=8.5$.</p>
<p><strong>Step 6 (average).</strong> Merge $A,B$ at $2$. To $C$: $(6+4)/2=5$; to $\{D,E\}$:
$(14.5+12.5)/2=13.5$. The minimum is $5$, so $C$ joins $\{A,B\}$ at height $5$.</p>
<p><strong>Step 7 (average).</strong> Distance from $\{A,B,C\}$ to $\{D,E\}$ is the mean over all six cross
pairs, $(14+15+12+13+8+9)/6=71/6=11.833$. Lance–Williams check with $\alpha_{AB}=\frac{2}{3}$,
$\alpha_{C}=\frac{1}{3}$: $\frac{2}{3}(13.5)+\frac{1}{3}(8.5)=9+2.833=11.833$ ✓.</p>
<p><strong>Answer.</strong> Complete: $1,2,6,15$. Average: $1,2,5,11.833$. Both agree with single linkage on
the identity of the merges and therefore on the two-cluster solution at the top, but the heights differ
substantially: complete linkage reports a final jump from $6$ to $15$ (a factor of $2.5$), average reports
$5$ to $11.833$ (a factor of $2.4$), and single reports only $4$ to $8$ (a factor of $2$). A larger jump means
the two-cluster solution is more clearly separated under that linkage, which is why complete and average
linkage are preferred when the goal is to defend a specific number of groups.</p>
<p class="p-note"><strong>Common mistake.</strong> Mixing the linkage for the merge decision with the linkage
for the height. Once you choose complete linkage, every distance in the matrix must be a max, including the ones
used to pick the next merge.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — cophenetic distances and the cophenetic correlation</p>
<p><strong>Given.</strong> The single-linkage dendrogram with merge heights $D,E$ at $1$, $A,B$ at $2$, $C$
joining at $4$, and the final merge at $8$.</p>
<p><strong>Find.</strong> The cophenetic matrix and the cophenetic correlation with the original distances.</p>
<p><strong>Formula.</strong> $c(i,j)$ is the height at which $i$ and $j$ first share a cluster;
$r_{\text{coph}}$ is the Pearson correlation of $d(i,j)$ with $c(i,j)$ over the ten pairs.</p>
<p><strong>Step 1.</strong> Read the heights off the tree. $D$ and $E$ first share a cluster at $1$, so
$c(D,E)=1$. $A$ and $B$ at $2$. $C$ joins $\{A,B\}$ at $4$, so $c(A,C)=c(B,C)=4$. Everything else first meets at
the root, height $8$: $c(A,D)=c(A,E)=c(B,D)=c(B,E)=c(C,D)=c(C,E)=8$.</p>
<p><strong>Step 2.</strong> Compare with the original distances, pair by pair:
$(A,B):2$ vs $2$; $(A,C):6$ vs $4$; $(A,D):14$ vs $8$; $(A,E):15$ vs $8$; $(B,C):4$ vs $4$;
$(B,D):12$ vs $8$; $(B,E):13$ vs $8$; $(C,D):8$ vs $8$; $(C,E):9$ vs $8$; $(D,E):1$ vs $1$.</p>
<p><strong>Step 3.</strong> Means: $\bar{d}=(2+6+14+15+4+12+13+8+9+1)/10=84/10=8.4$ and
$\bar{c}=(2+4+8+8+4+8+8+8+8+1)/10=59/10=5.9$.</p>
<p><strong>Step 4.</strong> Centred products
$(d-\bar{d})(c-\bar{c})$: $(-6.4)(-3.9)=24.96$; $(-2.4)(-1.9)=4.56$; $(5.6)(2.1)=11.76$; $(6.6)(2.1)=13.86$;
$(-4.4)(-1.9)=8.36$; $(3.6)(2.1)=7.56$; $(4.6)(2.1)=9.66$; $(-0.4)(2.1)=-0.84$; $(0.6)(2.1)=1.26$;
$(-7.4)(-4.9)=36.26$. Sum $=117.40$.</p>
<p><strong>Step 5.</strong> Sums of squares: $\sum(d-\bar{d})^{2}=230.40$ and
$\sum(c-\bar{c})^{2}=72.90$. Then
$r=117.40/\sqrt{230.40\times72.90}=117.40/\sqrt{16796.16}=117.40/129.60=0.9059$.</p>
<p><strong>Answer.</strong> $r_{\text{coph}}=0.906$, a good fit: the single-linkage tree preserves the ordering
of the original distances well. The tree does, however, systematically compress the large distances — $14$ and
$15$ both become $8$ — which is exactly the distortion single linkage is known for, and it is why the
correlation is below $1$ even though the cluster memberships are correct.</p>
<p class="p-note"><strong>Common mistake.</strong> Computing the correlation over the upper triangle including
the zero diagonal. The diagonal pairs are trivially perfectly correlated and inflate the result; only the
$n(n-1)/2$ distinct pairs belong in the correlation.</p>
</div>

<h2>Python Implementation</h2>
<p>The from-scratch version below implements the full agglomerative procedure with the Lance–Williams update, so
the coefficients from the table can be verified directly.</p>

<pre><code class="lang-python">import numpy as np

def lance_williams(linkage, da, db, dab, na, nb, nk):
    if linkage == "single":
        return 0.5 * da + 0.5 * db - 0.5 * abs(da - db)
    if linkage == "complete":
        return 0.5 * da + 0.5 * db + 0.5 * abs(da - db)
    if linkage == "average":
        return (na * da + nb * db) / (na + nb)
    if linkage == "ward":
        return ((na + nk) * da + (nb + nk) * db - nk * dab) / (na + nb + nk)
    raise ValueError(linkage)

def agglomerative(X, linkage="average"):
    n = len(X)
    D = np.zeros((2 * n - 1, 2 * n - 1))      # room for the n-1 merged clusters
    d = np.linalg.norm(X[:, None, :] - X[None, :, :], axis=2)
    # Ward works on the increase in WCSS, which for two singletons is d^2 / 2
    D[:n, :n] = 0.5 * d ** 2 if linkage == "ward" else d
    active = {i: [i] for i in range(n)}       # cluster id -> member indices
    heights, merges = [], []
    nxt = n

    for _ in range(n - 1):
        ids = list(active)
        best = None
        for i in range(len(ids)):
            for j in range(i + 1, len(ids)):
                a, b = ids[i], ids[j]
                if best is None or D[a, b] < best[0]:
                    best = (D[a, b], a, b)
        dab, a, b = best
        heights.append(dab)                  # for Ward this is the increase in WCSS
        merges.append((a, b))

        na, nb = len(active[a]), len(active[b])
        for k in list(active):
            if k in (a, b):
                continue
            nk = len(active[k])
            val = lance_williams(linkage, D[a, k], D[b, k], dab, na, nb, nk)
            D[nxt, k] = D[k, nxt] = val
        active[nxt] = active[a] + active[b]
        del active[a], active[b]
        nxt += 1

    return heights, merges

X = np.array([[0.0], [2.0], [6.0], [14.0], [15.0]])
for rule in ["single", "complete", "average"]:
    h, m = agglomerative(X, rule)
    print(rule, [round(v, 4) for v in h])

# Ward reports the increase in the within-cluster sum of squares
h, m = agglomerative(X, "ward")
print("ward heights:", [round(v, 4) for v in h])</code></pre>
<p><code>D</code> is the working proximity matrix and the trick is that a merged cluster gets a new row and
column under the id <code>nxt</code>, while the old rows are simply abandoned — no shrinking of the array is
needed, so the code stays close to the mathematics. The <code>lance_williams</code> function is the coefficient
table in code: note that single and complete differ only in the sign of the <code>abs</code> term, which is the
$\min$/$\max$ identity from the derivation. Expect <code>single</code> to print
<code>[1.0, 2.0, 4.0, 8.0]</code>, <code>complete</code> to print <code>[1.0, 2.0, 6.0, 15.0]</code> and
<code>average</code> to print <code>[1.0, 2.0, 5.0, 11.8333]</code>, exactly the answers to Problems 1 and 2.
The Ward call prints <code>[0.5, 2.0, 16.6667, 168.0333]</code> — increases in the within-cluster sum of
squares, not distances, so they should not be compared directly with the other three. Note that the Ward branch
seeds the matrix with $d^{2}/2$ rather than $d$: that is the two-singleton case of the Ward definition, and it
is what makes the recursion valid at every later step.</p>

<p>The scikit-learn version builds the same trees and adds the dendrogram, the cut and the cophenetic
correlation.</p>

<pre><code class="lang-python">import numpy as np
from scipy.cluster.hierarchy import linkage, dendrogram, fcluster, cophenet
from scipy.spatial.distance import pdist

X = np.array([[0.0], [2.0], [6.0], [14.0], [15.0]])
D = pdist(X)                       # condensed distance vector, 10 values

for method in ["single", "complete", "average", "ward"]:
    Z = linkage(D, method=method)
    print(method, np.round(Z[:, 2], 4))
    c, coph_dists = cophenet(Z, D)
    print("   cophenetic correlation:", round(c, 4))

Z = linkage(D, method="single")
print("cut at height 5 ->", fcluster(Z, t=5, criterion="distance"))
print("3 clusters      ->", fcluster(Z, t=3, criterion="maxclust"))

# dendrogram(Z) draws the tree; the merge heights are in column 2 of Z</code></pre>
<p><code>pdist</code> returns the condensed upper triangle, which is what <code>linkage</code> expects;
<code>Z</code> has $n-1$ rows of <code>[cluster_a, cluster_b, height, size]</code>, and column 2 is the height
used in the plot. <code>cophenet</code> returns both the correlation and the full cophenetic matrix, so the
single-linkage value should be $0.9059$ as computed in Problem 3. <code>fcluster</code> with
<code>criterion="distance"</code> cuts at a fixed height and with <code>criterion="maxclust"</code> cuts to a
requested number of clusters. Expect the height print for single linkage to be <code>[1. 2. 4. 8.]</code> and
for complete linkage <code>[1. 2. 6. 15.]</code>, and expect the height-5 cut to return
<code>[2 2 2 1 1]</code> — the two-cluster solution from Problem 1, with the cluster numbers assigned in the
opposite order. Two conventions are worth knowing: scipy reports Ward heights as $\sqrt{2\Delta}$, so its Ward
row prints <code>[1. 2. 5.7735 18.3321]</code> where the hand definition gives $\Delta=0.5,2,16.667,168.033$;
and on five points the cophenetic correlation is about $0.90$ for every linkage, which shows that the
statistic needs a few dozen points before it can discriminate.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Linkage</th><th>Cluster shape</th><th>Chaining</th><th>Outlier sensitivity</th><th>Typical use</th></tr></thead>
<tbody>
<tr><td>Single</td><td>arbitrary, elongated</td><td>severe</td><td>low</td><td>connected groups, DBSCAN-like exploration</td></tr>
<tr><td>Complete</td><td>compact, equal diameter</td><td>none</td><td>high</td><td>tight, well-separated groups</td></tr>
<tr><td>Average</td><td>compact, moderate</td><td>low</td><td>moderate</td><td>genomics, text; a good general default</td></tr>
<tr><td>Centroid</td><td>spherical</td><td>low</td><td>moderate</td><td>when centroids are interpretable; watch for inversions</td></tr>
<tr><td>Ward</td><td>spherical, equal variance</td><td>none</td><td>moderate</td><td>continuous data; default in many packages</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>1. Distinguish agglomerative from divisive clustering.</strong> Agglomerative merges bottom-up with
$n-1$ merges; divisive splits top-down, which is more global but combinatorially harder — $2^{m-1}-1$ ways to
split a cluster of $m$ points.</p>
<p><strong>2. Define single and complete linkage.</strong> Single: the minimum cross-pair distance; complete:
the maximum cross-pair distance.</p>
<p><strong>3. What is an inversion and which linkage causes it?</strong> A merge at a lower height than an
earlier one, which makes the dendrogram non-monotone; centroid and median linkage can produce it.</p>
<p><strong>4. What does the cophenetic correlation measure?</strong> How faithfully the tree reproduces the
original pairwise distances; it is the Pearson correlation between $d(i,j)$ and the merge height $c(i,j)$.</p>
<p><strong>5. State the complexity.</strong> $O(n^{2})$ memory always; $O(n^{3})$ naive time, $O(n^{2}\log n)$
with a heap, $O(n^{2})$ for the specialised SLINK single-linkage algorithm.</p>
<p><strong>6. Why is the chaining effect a problem?</strong> A thin bridge of intermediate points merges two
genuine groups into one, so the cluster count and the memberships are both wrong.</p>
<p><strong>7. How do you choose the number of clusters from a dendrogram?</strong> Cut at the largest gap in the
sorted merge heights, or at a height where an internal index is optimal; report the chosen cut and the
alternative.</p>

<h3>Long-answer questions (outline)</h3>
<p><strong>1. "Explain the agglomerative algorithm, the linkage criteria and the Lance–Williams update."</strong>
Give the pseudocode, the five linkage definitions, the coefficient table, and the two derivations (average and
single) that show where the coefficients come from.</p>
<p><strong>2. "Compare hierarchical and partitional clustering."</strong> Nested versus flat output, $k$
required or not, $O(n^{2})$ versus $O(nkd)$ cost, determinism, reversibility of decisions, and typical
applications.</p>
<p><strong>3. "A dendrogram shows a large jump between heights 4 and 8. What does this mean and what would you
report?"</strong> Two well-separated groups, with the internal structure below height 4 being weak; report the
two-cluster solution and mention the three-cluster alternative.</p>

<h3>Derivation-based questions</h3>
<p><strong>1. Derive the Ward distance as an increase in within-cluster sum of squares.</strong> Let
$W(A)=\sum_{a\in A}\lVert a-m_A\rVert^{2}$. The pooled mean of $A\cup B$ is
$m=(n_A m_A+n_B m_B)/(n_A+n_B)$. Expanding $W(A\cup B)$ around the group means and using
$\sum_{a\in A}(a-m_A)=0$ leaves exactly $\frac{n_A n_B}{n_A+n_B}\lVert m_A-m_B\rVert^{2}$ as the extra term, so
merging costs that much extra within-cluster variance.</p>
<p><strong>2. Show that single linkage is a special case of the Lance–Williams formula.</strong> With
$u=D(A,K)$ and $v=D(B,K)$, the identity $\min(u,v)=\frac{1}{2}(u+v)-\frac{1}{2}|u-v|$ gives
$\alpha=1/2,\beta=0,\gamma=-1/2$; $\max$ gives $\gamma=+1/2$.</p>

<h3>Common misconceptions</h3>
<ul>
<li>"Hierarchical clustering finds the best hierarchy." It is greedy; the tree is one of many possible and is
not optimal by any global criterion.</li>
<li>"The dendrogram heights are distances between the clusters shown." They are the linkage distance at merge
time, which for Ward is a variance increase, not a distance.</li>
<li>"All linkages give the same tree." They can give different memberships and very different heights, as
Problems 1 and 2 show.</li>
<li>"Cutting the tree is objective." The height is a judgement; only the height-gap heuristic is
semi-automatic.</li>
<li>"Hierarchical clustering scales like k-means." It cannot: the proximity matrix is quadratic in $n$.</li>
</ul>
`,
  quiz: [
    {
      q: "Agglomerative clustering with n points performs how many merges?",
      options: ["n", "n - 1", "n log n", "n(n-1)/2"],
      answer: 1,
      explain: "Each merge reduces the cluster count by one, from n singletons to a single cluster, so there are exactly n - 1 merges.",
      level: "basic"
    },
    {
      q: "Which linkage defines the distance between clusters as the maximum over cross pairs?",
      options: ["Single", "Complete", "Average", "Ward"],
      answer: 1,
      explain: "Complete (farthest-neighbour) linkage takes the maximum; single takes the minimum and average the mean.",
      level: "basic"
    },
    {
      q: "For five points at 0, 2, 6, 14, 15 the single-linkage merge heights are",
      options: ["1, 2, 4, 8", "1, 2, 6, 15", "1, 2, 5, 11.833", "0.5, 2, 16.667, 168.033"],
      answer: 0,
      explain: "Merges are D-E at 1, A-B at 2, C into {A,B} at min(6,4)=4, and {A,B,C} with {D,E} at min(14,12,8)=8.",
      level: "intermediate"
    },
    {
      q: "The cophenetic distance between two points is",
      options: ["Their original distance", "The height at which they first share a cluster", "The number of merges between them", "The distance between cluster centroids"],
      answer: 1,
      explain: "It is the merge height of their lowest common ancestor in the dendrogram, which is what the cophenetic correlation compares with the original distances.",
      level: "intermediate"
    },
    {
      q: "Which linkage can produce an inversion in the dendrogram?",
      options: ["Single", "Complete", "Average", "Centroid"],
      answer: 3,
      explain: "Centroid and median linkage can place a merge at a lower height than an earlier merge, because merging changes the centroid and can bring it closer to a third cluster.",
      level: "advanced"
    },
    {
      q: "The main reason hierarchical clustering does not scale to millions of rows is",
      options: ["It requires labels", "The O(n^2) proximity matrix and at least O(n^2 log n) time", "It cannot use Euclidean distance", "It needs k in advance"],
      answer: 1,
      explain: "Memory grows quadratically with n, so at 10^4 points the matrix already needs hundreds of megabytes.",
      level: "intermediate"
    },
    {
      q: "Ward linkage merges the pair of clusters that",
      options: ["Are closest by their centroids", "Minimise the increase in the within-cluster sum of squares", "Have the largest single-linkage distance", "Contain the fewest points"],
      answer: 1,
      explain: "The Ward distance is (n_A n_B / (n_A + n_B)) * ||m_A - m_B||^2, exactly the increase in total WCSS caused by the merge.",
      level: "advanced"
    }
  ],
  formulas: [
    {
      name: "Lance-Williams update",
      tex: "D(A\\cup B,K)=\\alpha_A D(A,K)+\\alpha_B D(B,K)+\\beta D(A,B)+\\gamma\\big|D(A,K)-D(B,K)\\big|",
      vars: "A, B = clusters being merged, K = any other cluster; the coefficients identify the linkage",
      when: "O(1) update of the proximity matrix after a merge; makes the run O(n^2 log n) instead of O(n^3).",
      topic: "m3-07"
    },
    {
      name: "Average linkage",
      tex: "D_{\\text{avg}}(A,B)=\\frac{1}{n_A n_B}\\sum_{a\\in A}\\sum_{b\\in B}d(a,b)",
      vars: "n_A, n_B = cluster sizes, d = the base distance",
      when: "Robust compromise between chaining and outlier sensitivity; common default in genomics.",
      topic: "m3-07"
    },
    {
      name: "Ward distance",
      tex: "D_{\\text{Ward}}(A,B)=\\frac{n_A n_B}{n_A+n_B}\\lVert m_A-m_B\\rVert^{2}",
      vars: "m_A, m_B = cluster centroids, n_A, n_B = cluster sizes",
      when: "The increase in within-cluster sum of squares caused by merging; produces compact, equal-variance clusters.",
      topic: "m3-07"
    },
    {
      name: "Cophenetic correlation",
      tex: "r_{\\text{coph}}=\\frac{\\sum_{i<j}(d(i,j)-\\bar{d})(c(i,j)-\\bar{c})}{\\sqrt{\\sum_{i<j}(d(i,j)-\\bar{d})^{2}}\\sqrt{\\sum_{i<j}(c(i,j)-\\bar{c})^{2}}}",
      vars: "d = original distance, c = cophenetic (merge) height, means taken over the n(n-1)/2 pairs",
      when: "Judging how faithfully a dendrogram represents the data; used to compare linkage rules.",
      topic: "m3-07"
    }
  ]
},

{
  id: "m3-08",
  module: 3,
  moduleTitle: "Unsupervised Learning",
  title: "Clustering Evaluation Metrics: Dunn Index, Silhouette Score and Davies-Bouldin Index",
  subtitle: "Judging a clustering without labels using cohesion, separation and consensus",
  order: 8,
  summary: "Internal indices score a clustering by compactness and separation; the Dunn, silhouette and Davies-Bouldin indices differ in what they reward and in how they behave as k grows.",
  tags: ["evaluation", "Dunn index", "silhouette", "Davies-Bouldin", "internal validation"],
  viz: null,
  body: String.raw`
<p class="lead">A clustering algorithm always returns an answer. The hard question is whether the answer is
worth anything, and without labels the only evidence available is the geometry of the partition itself. That is
what internal indices measure — and each of them measures something slightly different.</p>

<h2>Conceptual Foundation</h2>

<h3>Two kinds of validation</h3>
<p><strong>External validation</strong> compares the produced partition with a known ground truth: a set of
labels that was not used by the algorithm. It answers "how well did we recover the truth?" Typical measures are
the adjusted Rand index, normalised mutual information, purity and the F-measure. External validation is
available only when labels exist — for benchmarking, for a labelled subset, or when the clustering is being
used as a preprocessing step inside a supervised pipeline.</p>
<p><strong>Internal validation</strong> uses only the data and the partition. It answers "how geometrically
coherent is this partition?" — are the clusters tight, and are they far apart? Typical measures are the Dunn
index, the silhouette, the Davies-Bouldin index, the Calinski-Harabasz index and the gap statistic. Internal
indices are what you use when no labels exist, which is the normal case in unsupervised learning.</p>
<p>A third family, <strong>relative validation</strong>, uses an internal index to compare several candidate
clusterings — different $k$, different algorithms, different distances — and picks the best. Almost every
practical use of an internal index is relative: the absolute value means little, the ranking means a lot.</p>

<h3>The two ingredients: cohesion and separation</h3>
<p>Every internal index is a combination of two quantities.</p>
<ul>
<li><strong>Cohesion</strong> (compactness): how close the members of a cluster are to each other or to their
centre. Common forms are the within-cluster sum of squares, the maximum intra-cluster distance, and the mean
intra-cluster distance.</li>
<li><strong>Separation</strong> (isolation): how far apart different clusters are. Common forms are the
distance between centroids, the minimum inter-cluster distance, and the mean inter-cluster distance.</li>
</ul>
<p>Indices differ in which forms they use, and therefore in what they reward. The Dunn index uses the worst
case — the largest diameter against the smallest gap — and is consequently brittle. The silhouette uses means
and per-point comparisons, and is consequently smooth and informative. Davies-Bouldin uses mean scatter against
centroid separation, and is consequently cheap and biased towards spherical clusters.</p>

<h3>The Dunn index</h3>
<p>The Dunn index is the ratio of the smallest inter-cluster distance to the largest intra-cluster
diameter:</p>
$$\mathrm{DI}=\frac{\min_{1\le p<q\le k}\ \delta(C_p,C_q)}{\max_{1\le r\le k}\ \Delta(C_r)}$$
<p>It is a worst-case measure: one pair of clusters that nearly touch, or one cluster that is long and thin,
destroys the score. Higher is better, the value is unbounded above, and there is no natural threshold — a Dunn
index of $3.5$ means only that the closest two clusters are $3.5$ times further apart than the widest cluster is
wide. Because it uses minima and maxima rather than averages, it is very sensitive to a single outlier and it
tends to favour compact, well-separated, roughly spherical clusters.</p>

<h3>The silhouette</h3>
<p>For each point $i$, let $a(i)$ be its mean distance to the other members of its own cluster, and $b(i)$ its
mean distance to the members of the nearest other cluster. Then</p>
$$s(i)=\frac{b(i)-a(i)}{\max\{a(i),b(i)\}}\in[-1,1]$$
<p>and the silhouette of the partition is the mean of $s(i)$ over all points. The interpretation is direct:
$s(i)\approx1$ means the point is much closer to its own cluster than to any other; $s(i)\approx0$ means it sits
on the boundary; $s(i)\lt 0$ means it is probably in the wrong cluster. Because the score is per point, the
silhouette does two jobs at once — it compares candidate values of $k$, and it diagnoses which individual points
or clusters are badly placed. It is the most widely used internal index for exactly this reason.</p>

<h3>The Davies-Bouldin index</h3>
<p>For each cluster $j$ define its scatter as the mean distance from its members to its centroid,
$S_j=\frac{1}{n_j}\sum_{x\in C_j}\lVert x-m_j\rVert$, and let $M_{ij}=\lVert m_i-m_j\rVert$ be the distance
between centroids. Then</p>
$$R_{ij}=\frac{S_i+S_j}{M_{ij}},\qquad \mathrm{DB}=\frac{1}{k}\sum_{i=1}^{k}\max_{j\ne i}R_{ij}$$
<p>$R_{ij}$ is the worst-case similarity between cluster $i$ and any other cluster: large scatter and a small
centroid gap give a large value. The index averages the worst case over the clusters. Lower is better, the
value is bounded below by zero, and there is no upper bound — but values above about $1$ indicate that the
scatter is comparable to the separation, which is usually a sign of a bad partition. Davies-Bouldin is
attractive because it is cheap ($O(nk+k^{2})$ after the centroids are computed) and because its per-cluster
terms identify which cluster is problematic.</p>

<h3>Ranges and interpretation at a glance</h3>
<table class="tbl">
<thead><tr><th>Index</th><th>Range</th><th>Better when</th><th>Typical reading</th></tr></thead>
<tbody>
<tr><td>Dunn</td><td>$[0,\infty)$</td><td>higher</td><td>below $1$ means the widest cluster is wider than the closest gap</td></tr>
<tr><td>Silhouette</td><td>$[-1,1]$</td><td>higher</td><td>above $0.5$ is strong, near $0$ is boundary, negative is misassigned</td></tr>
<tr><td>Davies-Bouldin</td><td>$[0,\infty)$</td><td>lower</td><td>below $1$ is good, above $2$ is usually poor</td></tr>
</tbody>
</table>

<h3>Why no index can settle the question</h3>
<p>Every internal index is a proxy for a geometric property, not for usefulness. Three consequences follow.
First, an index can prefer a partition that is tidy but commercially meaningless. Second, indices disagree, and
the disagreement is informative rather than embarrassing — Dunn rewards the worst case, the silhouette the
average, Davies-Bouldin the centroid geometry. Third, none of them can be used to choose $k$ on its own with
confidence: the silhouette tends to peak at a defensible $k$, but Dunn is noisy and Davies-Bouldin is
monotone-ish in $k$ for many datasets. The honest procedure is to compute several, check stability under
resampling, and confirm with a domain expert.</p>

<h3>External indices, briefly</h3>
<p>When labels do exist, the adjusted Rand index is the standard choice because it corrects for chance:</p>
$$\mathrm{ARI}=\frac{\sum_{ij}\binom{n_{ij}}{2}-\Big[\sum_i\binom{a_i}{2}\sum_j\binom{b_j}{2}\Big]/\binom{n}{2}}
{\frac{1}{2}\Big[\sum_i\binom{a_i}{2}+\sum_j\binom{b_j}{2}\Big]-\Big[\sum_i\binom{a_i}{2}\sum_j\binom{b_j}{2}\Big]/\binom{n}{2}}$$
<p>where $n_{ij}$ is the size of the intersection of cluster $i$ with class $j$, and $a_i$, $b_j$ are the
marginal sizes. It equals $1$ for identical partitions, $0$ for a partition no better than random, and can be
negative. Normalised mutual information is a popular alternative, and purity is simpler but increases
monotonically with $k$, so it must not be used to choose $k$.</p>

<h3>A concrete example used throughout this page</h3>
<p>Six points in the plane: $A=(1,1)$, $B=(2,1)$, $C=(1,2)$ forming cluster 1, and $D=(5,5)$, $E=(6,5)$,
$F=(5,6)$ forming cluster 2. The partition is the obvious one. The distance matrix, the Dunn index, all six
silhouette values and the Davies-Bouldin index are computed by hand in the three problems below; the answers
are $\mathrm{DI}=3.536$, $S=0.800$ and $\mathrm{DB}=0.231$. A deliberately scrambled partition of the same
points gives $\mathrm{DI}=0.156$, $S=-0.049$ and $\mathrm{DB}=2.736$, so all three indices agree strongly about
which partition is better — which is the reassuring case, and not the one that always happens.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$n$, $k$</td><td>number of points, number of clusters</td></tr>
<tr><td>$C_r$, $n_r$</td><td>cluster $r$ and its size</td></tr>
<tr><td>$m_r$</td><td>centroid of cluster $r$</td></tr>
<tr><td>$d(x,y)$</td><td>the chosen distance, usually Euclidean</td></tr>
<tr><td>$\delta(C_p,C_q)$</td><td>inter-cluster distance between clusters $p$ and $q$</td></tr>
<tr><td>$\Delta(C_r)$</td><td>intra-cluster diameter of cluster $r$</td></tr>
<tr><td>$a(i)$, $b(i)$</td><td>mean intra-cluster and nearest-other-cluster distance of point $i$</td></tr>
<tr><td>$S_j$</td><td>scatter of cluster $j$ about its centroid</td></tr>
</tbody>
</table>

<h3>Dunn index, in full</h3>
$$\mathrm{DI}=\frac{\min_{p\ne q}\delta(C_p,C_q)}{\max_{r}\Delta(C_r)},\qquad
\Delta(C_r)=\max_{x,y\in C_r}d(x,y),\qquad \delta(C_p,C_q)=\min_{x\in C_p,\,y\in C_q}d(x,y)$$
<p>Both the numerator and the denominator are extreme values over $O(n^{2})$ pairs, so a single misplaced point
can change either. The index is invariant to a uniform rescaling of all distances, because both terms scale
identically — a useful property, since it means the value does not depend on the units. It is not bounded above:
as clusters separate, the numerator grows without limit.</p>
<p>An alternative form uses the mean distance to the centroid as the diameter and the centroid distance as the
separation; the version above is the original definition of Dunn (1974) and is the one usually examined.</p>

<h3>Silhouette, in full</h3>
$$a(i)=\frac{1}{n_{r}-1}\sum_{j\in C_{r},\,j\ne i}d(i,j),\qquad
b(i)=\min_{q\ne r}\frac{1}{n_q}\sum_{j\in C_q}d(i,j)$$
$$s(i)=\frac{b(i)-a(i)}{\max\{a(i),b(i)\}},\qquad S=\frac{1}{n}\sum_{i=1}^{n}s(i)$$
<p>Properties worth remembering. The denominator is a maximum, not a sum, which is what keeps the value in
$[-1,1]$: if $a(i)\lt b(i)$ then $s(i)=1-a(i)/b(i)\in[0,1)$, and if $a(i)\gt b(i)$ then
$s(i)=b(i)/a(i)-1\in[-1,0)$. A singleton cluster has $a(i)$ undefined and is conventionally given $s(i)=0$,
which is a compromise — the point is neither well placed nor demonstrably misplaced. Because $a(i)$ and $b(i)$
are means over all members, the silhouette is robust to a single far point inside a cluster, unlike the Dunn
index.</p>

<h3>Derivation of the silhouette's range</h3>
<p>Write $u=a(i)$ and $v=b(i)$, both non-negative. If $u\lt v$ then $\max\{u,v\}=v$ and
$s=(v-u)/v=1-u/v$, and since $0\le u/v\lt 1$ we get $0\lt s\le1$. If $u\gt v$ then $\max=u$ and
$s=(v-u)/u=v/u-1$, and since $0\le v/u\lt 1$ we get $-1\lt s\lt 0$. If $u=v$ then $s=0$. Hence
$s\in(-1,1]$, and $s=1$ is attained only in the limit $u\to0$, that is when the point coincides with every
other member of its cluster.</p>

<h3>Davies-Bouldin, in full</h3>
$$S_j=\frac{1}{n_j}\sum_{x\in C_j}\lVert x-m_j\rVert,\qquad M_{ij}=\lVert m_i-m_j\rVert,\qquad
R_{ij}=\frac{S_i+S_j}{M_{ij}}$$
$$\mathrm{DB}=\frac{1}{k}\sum_{i=1}^{k}\max_{j\ne i}R_{ij}$$
<p>The inner maximum is what makes the index pessimistic: each cluster is compared only with its most similar
neighbour, so a partition with one badly overlapping pair is penalised even if all the other pairs are excellent.
A denominator of zero (two identical centroids) must be handled as an infinite ratio, which correctly reports a
degenerate partition. The index is not invariant to rescaling in the same clean way as Dunn — it is, in fact,
scale-invariant too, because both $S_j$ and $M_{ij}$ are lengths — but it is not translation- or
rotation-sensitive at all, since it uses only centroid distances.</p>

<h3>Computational cost</h3>
<table class="tbl">
<thead><tr><th>Index</th><th>Time</th><th>Memory</th><th>Bottleneck</th></tr></thead>
<tbody>
<tr><td>Dunn</td><td>$O(n^{2})$</td><td>$O(n^{2})$ if the matrix is stored, $O(n)$ if streamed</td><td>all pairwise distances</td></tr>
<tr><td>Silhouette</td><td>$O(n^{2})$ exact</td><td>$O(n^{2})$ or $O(n)$ streamed</td><td>all pairwise distances</td></tr>
<tr><td>Davies-Bouldin</td><td>$O(nk+k^{2})$</td><td>$O(n+k)$</td><td>only centroid distances</td></tr>
<tr><td>Calinski-Harabasz</td><td>$O(nk)$</td><td>$O(n+k)$</td><td>sums of squares</td></tr>
<tr><td>Adjusted Rand (external)</td><td>$O(n+k+k')$</td><td>$O(kk')$</td><td>the contingency table</td></tr>
</tbody>
</table>
<p>This table explains why Davies-Bouldin is popular on large data: it never forms the proximity matrix. For the
silhouette on large data the standard trick is to evaluate it on a random sample of a few thousand points.</p>

<h3>Assumptions and limitations</h3>
<ul>
<li>All three assume the chosen distance captures what "similar" means; on a bad distance they measure nothing
useful.</li>
<li>All three reward convex, roughly spherical clusters, because they are built from centroid geometry or from
extremes of distance.</li>
<li>None of them accounts for noise: a DBSCAN noise label must be excluded or treated as a singleton cluster,
and the choice changes the score.</li>
<li>Dunn is extremely sensitive to outliers and to a single thin cluster.</li>
<li>Davies-Bouldin and Dunn both tend to improve as $k$ grows on some datasets, so neither is a reliable
automatic choice of $k$ without a penalty term.</li>
</ul>

<h2>Algorithm and Working</h2>

<h3>Computing all three indices</h3>
<pre><code class="lang-text">ALGORITHM internal_indices(X, labels, k)
  input : n points, a label per point, number of clusters k
  output: Dunn, mean silhouette, Davies-Bouldin

  1  // pass 1: cluster sizes, centroids, pairwise distances
  2  for r = 1 to k do
  3      n_r <- count(labels = r);  m_r <- mean of members
  4  D <- matrix of pairwise distances                    // O(n^2)
  5
  6  // Dunn
  7  maxdiam <- 0 ;  mindelta <- +infinity
  8  for r = 1 to k do
  9      maxdiam <- max(maxdiam, max over pairs inside C_r of D)
 10  for p < q do
 11      mindelta <- min(mindelta, min over cross pairs of D)
 12  DI <- mindelta / maxdiam
 13
 14  // Silhouette
 15  for each point i do
 16      a <- mean of D[i, j] for j in own cluster, j != i
 17      b <- min over other clusters q of mean of D[i, j] for j in C_q
 18      s[i] <- (b - a) / max(a, b)                      // 0 if own cluster is a singleton
 19  S <- mean(s)
 20
 21  // Davies-Bouldin
 22  for r = 1 to k do
 23      S_r <- mean over x in C_r of || x - m_r ||
 24  for each i do
 25      R_i <- max over j != i of (S_i + S_j) / || m_i - m_j ||
 26  DB <- mean(R_i)
 27  return DI, S, DB</code></pre>
<p>Note the structural difference: lines 14 to 19 need every pairwise distance, while lines 22 to 26 need only
the centroids and the scatter, which is why the cost column in the table above differs so much.</p>

<h3>Using the indices to compare clusterings</h3>
<div class="steps"><ol>
<li>Fix the distance and the scaling, then compute all three indices for each candidate clustering.</li>
<li>Rank the candidates by each index separately; look for a candidate that is good on all three.</li>
<li>Where the indices disagree, inspect the per-cluster silhouette and the per-cluster $R_i$ to see which
cluster causes the disagreement.</li>
<li>Check stability: recompute on bootstrap samples and measure how often the same partition is recovered
(for example with the adjusted Rand index between runs).</li>
<li>Confirm with a domain expert before acting on the groups.</li>
</ol></div>

<h3>Choosing $k$ with an index</h3>
<p>Compute the index for $k=2,\dots,K_{\max}$ and plot it. The silhouette usually has a clear maximum. Dunn is
spiky and should be read together with the silhouette. Davies-Bouldin usually has a minimum but is not
guaranteed to. Never compare index values across different distances or scalings — the numbers are only
comparable within one experimental setup.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages of internal indices</h3>
<ul>
<li>They need no labels, so they apply to every unsupervised problem.</li>
<li>They are cheap enough to compute for many candidate clusterings and therefore support model selection.</li>
<li>The per-point and per-cluster versions (silhouette, $R_i$) diagnose which part of the partition is weak.</li>
<li>They give a defensible, quantitative statement in a report: "the silhouette is $0.80$, and it drops to
$0.66$ at $k=3$".</li>
<li>Davies-Bouldin and Calinski-Harabasz scale to large data.</li>
</ul>
<h3>Disadvantages</h3>
<ul>
<li>They measure geometry, not usefulness; a high score does not mean the clusters matter.</li>
<li>They are biased towards convex, equally sized clusters, so they systematically underrate density-based
clusterings of irregular shape.</li>
<li>Dunn is dominated by extremes and is unstable under small perturbations.</li>
<li>Values are not comparable across distances, scalings or datasets.</li>
<li>Handling noise is ambiguous, and the choice changes the score materially.</li>
<li>None of them detects a meaningless partition of data that has no cluster structure at all — the index simply
reports the best of a bad set.</li>
</ul>
<h3>Failure cases</h3>
<ul>
<li>Concentric rings: the correct partition scores poorly on all three because the clusters are not convex.</li>
<li>One very elongated cluster: its diameter is large, so Dunn collapses even though the partition is
correct.</li>
<li>Two clusters of very different density: the sparse cluster has a large scatter, so Davies-Bouldin penalises
a correct answer.</li>
<li>Large $k$: both Dunn and Davies-Bouldin can improve spuriously, because small clusters have small
diameters.</li>
</ul>
<h3>When to use which</h3>
<p>Use the silhouette as the default: it is bounded, interpretable, and diagnostic. Use Davies-Bouldin when
$n$ is large or when centroid geometry is the right model. Use Dunn when the worst case is what matters — for
example when a single overlapping pair of clusters would be a safety problem. Use the adjusted Rand index
whenever labels exist, because no internal index substitutes for ground truth.</p>

<h2>Worked Numerical Problems</h2>
<p>All three problems use the same six points: $A=(1,1)$, $B=(2,1)$, $C=(1,2)$ in cluster 1, and $D=(5,5)$,
$E=(6,5)$, $F=(5,6)$ in cluster 2. The distance matrix is</p>
$$\begin{pmatrix}
0\&1\&1\&5.657\&6.403\&6.403\\
1\&0\&1.414\&5\&5.657\&5.831\\
1\&1.414\&0\&5\&5.831\&5.657\\
5.657\&5\&5\&0\&1\&1\\
6.403\&5.657\&5.831\&1\&0\&1.414\\
6.403\&5.831\&5.657\&1\&1.414\&0
\end{pmatrix}$$
<p>with rows and columns in the order $A,B,C,D,E,F$. The entries come from
$\sqrt{4^{2}+4^{2}}=\sqrt{32}=5.657$ for $A$–$D$, $\sqrt{4^{2}+5^{2}}=\sqrt{41}=6.403$ for $A$–$E$,
$\sqrt{5^{2}+4^{2}}=\sqrt{41}=6.403$ for $A$–$F$, $\sqrt{3^{2}+4^{2}}=5$ for $B$–$D$,
$\sqrt{4^{2}+4^{2}}=5.657$ for $B$–$E$, $\sqrt{3^{2}+5^{2}}=\sqrt{34}=5.831$ for $B$–$F$, and
$\sqrt{4^{2}+3^{2}}=5$ for $C$–$D$, $\sqrt{5^{2}+3^{2}}=\sqrt{34}=5.831$ for $C$–$E$,
$\sqrt{4^{2}+4^{2}}=5.657$ for $C$–$F$.</p>

<div class="problem">
<p class="p-title">Problem 1 (basic) — the Dunn index</p>
<p><strong>Given.</strong> The six points and the partition $\{A,B,C\}$, $\{D,E,F\}$.</p>
<p><strong>Find.</strong> $\mathrm{DI}$.</p>
<p><strong>Formula.</strong> $\mathrm{DI}=\min_{p\ne q}\delta(C_p,C_q)\big/\max_r\Delta(C_r)$.</p>
<p><strong>Step 1.</strong> Cluster 1 intra-distances: $d(A,B)=1$, $d(A,C)=1$, $d(B,C)=1.414$. The diameter is
$\Delta(C_1)=1.414$.</p>
<p><strong>Step 2.</strong> Cluster 2 intra-distances: $d(D,E)=1$, $d(D,F)=1$, $d(E,F)=1.414$. The diameter is
$\Delta(C_2)=1.414$.</p>
<p><strong>Step 3.</strong> $\max_r\Delta(C_r)=\max(1.414,1.414)=1.414$.</p>
<p><strong>Step 4.</strong> Cross distances: $A$–$D$ $5.657$, $A$–$E$ $6.403$, $A$–$F$ $6.403$, $B$–$D$ $5$,
$B$–$E$ $5.657$, $B$–$F$ $5.831$, $C$–$D$ $5$, $C$–$E$ $5.831$, $C$–$F$ $5.657$. The minimum is $5.000$,
attained twice ($B$–$D$ and $C$–$D$).</p>
<p><strong>Step 5.</strong> $\mathrm{DI}=5.000/1.414=3.5355$.</p>
<p><strong>Answer.</strong> $\mathrm{DI}=3.536$. The closest pair of points from different clusters is $3.5$
times further apart than the widest cluster is wide, which is a strongly separated partition. Note that the value
is dominated by exactly two numbers: one cross pair and one diameter. If a single point were moved slightly
closer to the other cluster, the index would change abruptly — that brittleness is the index's defining
weakness.</p>
<p class="p-note"><strong>Common mistake.</strong> Using the centroid distance as the inter-cluster distance. The
Dunn index uses the minimum over point pairs, not the distance between centres; for this data the centroid
distance is $5.657$, which would give $5.657/1.414=4.000$ — a different and wrong answer.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — the silhouette, point by point</p>
<p><strong>Given.</strong> The same six points and partition.</p>
<p><strong>Find.</strong> $s(i)$ for each point and the mean silhouette $S$.</p>
<p><strong>Formula.</strong> $s(i)=\big(b(i)-a(i)\big)/\max\{a(i),b(i)\}$, where $a$ is the mean distance to
the own cluster and $b$ the mean distance to the nearest other cluster.</p>
<p><strong>Step 1 (point $A$).</strong> $a=(1+1)/2=1.000$.
$b=(5.657+6.403+6.403)/3=18.463/3=6.154$. $s=(6.154-1.000)/6.154=5.154/6.154=0.8375$.</p>
<p><strong>Step 2 (point $B$).</strong> $a=(1+1.414)/2=1.207$.
$b=(5+5.657+5.831)/3=16.488/3=5.496$. $s=(5.496-1.207)/5.496=4.289/5.496=0.7804$.</p>
<p><strong>Step 3 (point $C$).</strong> $a=(1+1.414)/2=1.207$.
$b=(5+5.831+5.657)/3=16.488/3=5.496$. $s=0.7804$ by the same arithmetic.</p>
<p><strong>Step 4 (point $D$).</strong> $a=(1+1)/2=1.000$.
$b=(5.657+5+5)/3=15.657/3=5.219$. $s=(5.219-1.000)/5.219=4.219/5.219=0.8084$.</p>
<p><strong>Step 5 (points $E$ and $F$).</strong> For $E$: $a=(1+1.414)/2=1.207$,
$b=(6.403+5.657+5.831)/3=17.891/3=5.964$, $s=(5.964-1.207)/5.964=4.757/5.964=0.7976$. For $F$:
$a=1.207$, $b=(6.403+5.831+5.657)/3=5.964$, $s=0.7976$.</p>
<p><strong>Step 6.</strong> $S=(0.8375+0.7804+0.7804+0.8084+0.7976+0.7976)/6=4.8019/6=0.8003$.</p>
<p><strong>Answer.</strong> $S=0.800$. Every point is well inside its cluster (all values above $0.78$), and the
best-placed point is $A$ at $0.8375$, because it is the corner furthest from the other cluster. Note how close
together the six values are — that uniformity is itself the evidence that the partition is clean; a silhouette
plot with a few points near $0$ would indicate boundary points that might belong elsewhere.</p>
<p class="p-note"><strong>Common mistake.</strong> Including the point itself in $a(i)$, which divides by
$n_r$ instead of $n_r-1$ and pulls the mean down. For $A$ the wrong version gives $a=(0+1+1)/3=0.667$ and
$s=0.8917$ — a flattering error that is larger for small clusters.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — the Davies-Bouldin index and a comparison of partitions</p>
<p><strong>Given.</strong> The same six points. Partition $P_1=\{A,B,C\},\{D,E,F\}$ and the scrambled partition
$P_2=\{A,B,F\},\{C,D,E\}$.</p>
<p><strong>Find.</strong> $\mathrm{DB}$ for $P_1$, and the ranking of the two partitions by all three
indices.</p>
<p><strong>Formula.</strong> $R_{ij}=(S_i+S_j)/M_{ij}$; $\mathrm{DB}=\frac{1}{k}\sum_i\max_{j\ne i}R_{ij}$.</p>
<p><strong>Step 1 (centroids of $P_1$).</strong> $m_1=((1+2+1)/3,(1+1+2)/3)=(1.333,1.333)$ and
$m_2=((5+6+5)/3,(5+5+6)/3)=(5.333,5.333)$.</p>
<p><strong>Step 2 (scatter).</strong> For cluster 1: $d(A,m_1)=\sqrt{0.111+0.111}=0.471$,
$d(B,m_1)=\sqrt{0.444+0.111}=0.745$, $d(C,m_1)=0.745$. So $S_1=(0.471+0.745+0.745)/3=1.962/3=0.654$. By
symmetry $S_2=0.654$.</p>
<p><strong>Step 3 (centroid gap).</strong> $M_{12}=\sqrt{(5.333-1.333)^{2}+(5.333-1.333)^{2}}=\sqrt{16+16}=\sqrt{32}=5.657$.</p>
<p><strong>Step 4 (ratio).</strong> $R_{12}=(0.654+0.654)/5.657=1.308/5.657=0.2312$. There is only one pair, so
$\mathrm{DB}=0.2312$.</p>
<p><strong>Step 5 (the scrambled partition).</strong> For $P_2=\{A,B,F\}$ and $\{C,D,E\}$: the centroids are
$(2.667,2.667)$ and $(4.000,4.000)$, the scatters are $2.740$ and $2.419$, and the centroid gap is
$\sqrt{1.333^{2}+1.333^{2}}=1.886$. Then $R=(2.740+2.419)/1.886=5.159/1.886=2.736$, so $\mathrm{DB}=2.736$.</p>
<p><strong>Step 6 (all three indices).</strong> $P_1$: $\mathrm{DI}=3.536$, $S=0.800$, $\mathrm{DB}=0.231$.
$P_2$: the minimum cross distance is $d(A,C)=1$ and the maximum diameter is
$d(A,F)=6.403$, so $\mathrm{DI}=1/6.403=0.156$; the mean silhouette is $-0.049$; $\mathrm{DB}=2.736$.</p>
<p><strong>Answer.</strong> All three indices prefer $P_1$, and by large margins: Dunn by a factor of $23$,
silhouette by $0.85$ on a $2$-point scale, Davies-Bouldin by a factor of $12$. The agreement is meaningful —
it tells you the partition is geometrically unambiguous under Euclidean distance — but it is not guaranteed.
On ring-shaped data the three indices would disagree, because all of them are built from centroid geometry or
from extremes of pairwise distance, and neither notion fits a ring.</p>
<p class="p-note"><strong>Common mistake.</strong> Comparing index values across different distances or
scalings. Recomputing $P_1$ with Manhattan distance changes all three numbers; the ranking is the only portable
information.</p>
</div>

<h2>Python Implementation</h2>
<p>The from-scratch block computes all three indices from the definitions, which is the fastest way to see that
each one is a different arrangement of the same pairwise distances.</p>

<pre><code class="lang-python">import numpy as np

def internal_indices(X, labels):
    X = np.asarray(X, float)
    labels = np.asarray(labels)
    ks = np.unique(labels)
    k = len(ks)

    D = np.linalg.norm(X[:, None, :] - X[None, :, :], axis=2)

    # ---------- Dunn ----------
    max_diam = 0.0
    min_delta = np.inf
    for a in range(k):
        idx = np.flatnonzero(labels == ks[a])
        if len(idx) > 1:
            max_diam = max(max_diam, D[np.ix_(idx, idx)].max())
    for a in range(k):
        for b in range(a + 1, k):
            ia = np.flatnonzero(labels == ks[a])
            ib = np.flatnonzero(labels == ks[b])
            min_delta = min(min_delta, D[np.ix_(ia, ib)].min())
    dunn = min_delta / max_diam

    # ---------- silhouette ----------
    s = np.zeros(len(X))
    for i in range(len(X)):
        own = np.flatnonzero(labels == labels[i])
        own = own[own != i]
        if len(own) == 0:
            s[i] = 0.0                     # singleton cluster
            continue
        a_i = D[i, own].mean()
        b_i = min(D[i, np.flatnonzero(labels == ks[b])].mean()
                  for b in range(k) if ks[b] != labels[i])
        s[i] = (b_i - a_i) / max(a_i, b_i)
    sil = s.mean()

    # ---------- Davies-Bouldin ----------
    cent = np.array([X[labels == c].mean(axis=0) for c in ks])
    scat = np.array([np.linalg.norm(X[labels == c] - cent[j], axis=1).mean()
                     for j, c in enumerate(ks)])
    M = np.linalg.norm(cent[:, None, :] - cent[None, :, :], axis=2)
    R = np.zeros((k, k))
    for i in range(k):
        for j in range(k):
            if i != j:
                R[i, j] = (scat[i] + scat[j]) / M[i, j] if M[i, j] > 0 else np.inf
    db = np.mean([R[i].max() for i in range(k)])

    return dunn, sil, db, s

X = np.array([[1, 1], [2, 1], [1, 2], [5, 5], [6, 5], [5, 6]], float)
good = np.array([0, 0, 0, 1, 1, 1])
bad = np.array([0, 0, 1, 1, 1, 0])

for name, lab in [("P1", good), ("P2", bad)]:
    d, s_mean, b, per_point = internal_indices(X, lab)
    print(name, "Dunn", round(d, 4), "Silhouette", round(s_mean, 4),
          "DB", round(b, 4))
    print("   per-point silhouette:", np.round(per_point, 4))</code></pre>
<p>Each section uses exactly one derived object: the Dunn block reads the maximum inside each cluster and the
minimum across clusters, the silhouette block builds the two means per point, and the Davies-Bouldin block needs
only the centroids and the scatters. Expect <code>P1 Dunn 3.5355 Silhouette 0.8003 DB 0.2312</code> and
<code>P2 Dunn 0.1562 Silhouette -0.0492 DB 2.7359</code>, matching all three problems above. The
<code>per_point</code> array is the silhouette plot you would draw in a report; points below zero are the ones
worth inspecting individually.</p>

<p>scikit-learn provides all three (plus Calinski-Harabasz) as one-line functions with compiled inner loops.</p>

<pre><code class="lang-python">import numpy as np
from sklearn.metrics import (silhouette_score, silhouette_samples,
                             davies_bouldin_score, calinski_harabasz_score)

X = np.array([[1, 1], [2, 1], [1, 2], [5, 5], [6, 5], [5, 6]], float)
good = np.array([0, 0, 0, 1, 1, 1])
bad = np.array([0, 0, 1, 1, 1, 0])

for name, lab in [("P1", good), ("P2", bad)]:
    print(name,
          "silhouette =", round(silhouette_score(X, lab), 4),
          "| DB =", round(davies_bouldin_score(X, lab), 4),
          "| CH =", round(calinski_harabasz_score(X, lab), 4))

print("per point:", np.round(silhouette_samples(X, good), 4))

# how the indices behave as k grows on a genuinely clustered dataset
rng = np.random.default_rng(0)
blobs = np.vstack([rng.normal(loc=c, scale=0.5, size=(40, 2))
                   for c in [(0, 0), (6, 0), (0, 6)]])
from sklearn.cluster import KMeans
for k in range(2, 7):
    lab = KMeans(n_clusters=k, n_init=10, random_state=0).fit_predict(blobs)
    print("k =", k,
          "silhouette =", round(silhouette_score(blobs, lab), 4),
          "DB =", round(davies_bouldin_score(blobs, lab), 4),
          "CH =", round(calinski_harabasz_score(blobs, lab), 4))</code></pre>
<p><code>silhouette_score</code> and <code>davies_bouldin_score</code> reproduce the hand values exactly;
<code>calinski_harabasz_score</code> is the ratio of between-cluster to within-cluster dispersion, adjusted for
degrees of freedom, and is higher when clusters are dense and well separated. The final loop is the practical
lesson: on the synthetic three-blob data the silhouette peaks at $k=3$ and Davies-Bouldin bottoms out there,
which is the behaviour you hope for. Note that <code>davies_bouldin_score</code> is much faster than
<code>silhouette_score</code> on large data, because it never forms the distance matrix.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Aspect</th><th>Dunn</th><th>Silhouette</th><th>Davies-Bouldin</th><th>Adjusted Rand (external)</th></tr></thead>
<tbody>
<tr><td>Uses labels?</td><td>no</td><td>no</td><td>no</td><td>yes</td></tr>
<tr><td>Range</td><td>$[0,\infty)$</td><td>$[-1,1]$</td><td>$[0,\infty)$</td><td>roughly $[-0.5,1]$</td></tr>
<tr><td>Direction</td><td>higher is better</td><td>higher is better</td><td>lower is better</td><td>higher is better</td></tr>
<tr><td>Aggregation</td><td>worst case over pairs</td><td>mean over points</td><td>mean of worst case per cluster</td><td>pair-counting with chance correction</td></tr>
<tr><td>Cost</td><td>$O(n^{2})$</td><td>$O(n^{2})$</td><td>$O(nk+k^{2})$</td><td>$O(n+kk')$</td></tr>
<tr><td>Outlier sensitivity</td><td>high</td><td>low</td><td>moderate</td><td>n/a</td></tr>
<tr><td>Diagnostic detail</td><td>none</td><td>per point</td><td>per cluster</td><td>none</td></tr>
<tr><td>Typical use</td><td>worst-case safety check</td><td>default choice, choosing $k$</td><td>large data, centroid models</td><td>benchmarking against known labels</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>1. Distinguish internal from external validation.</strong> Internal indices use only the data and the
partition (Dunn, silhouette, Davies-Bouldin); external indices compare with known labels (adjusted Rand, NMI,
purity).</p>
<p><strong>2. State the Dunn index and its range.</strong>
$\mathrm{DI}=\min\delta/\max\Delta$, in $[0,\infty)$, higher is better, unbounded above.</p>
<p><strong>3. Why is the silhouette bounded?</strong> Because the denominator is $\max\{a,b\}$, so the value is
$1-a/b$ when $a\lt b$ and $b/a-1$ when $a\gt b$, both of which lie in $(-1,1]$.</p>
<p><strong>4. What does a negative silhouette mean?</strong> The point is on average closer to another cluster
than to its own, so it is probably misassigned.</p>
<p><strong>5. Why is Davies-Bouldin cheap?</strong> It needs only centroid distances and per-cluster scatter,
never the $n\times n$ distance matrix, so its cost is $O(nk+k^{2})$.</p>
<p><strong>6. Which index would you trust for a DBSCAN result on crescent-shaped clusters?</strong> None of the
three is reliable, because all are built on centroid geometry or extremes of distance; use stability analysis
and domain validation instead.</p>
<p><strong>7. Why can an internal index not be compared across datasets?</strong> The values depend on the
distance, the scaling and the density of the data, so only rankings within one fixed setup are meaningful.</p>

<h3>Long-answer questions (outline)</h3>
<p><strong>1. "Define the three indices, derive their ranges and compare their costs."</strong> Give each
definition, the derivation of the silhouette's range, the cost table, and one dataset on which each index
misleads.</p>
<p><strong>2. "How would you choose the number of clusters in practice?"</strong> Compute several indices over a
range of $k$, plot them, check stability under resampling, and confirm with domain knowledge; note that no
single index is reliable alone.</p>
<p><strong>3. "Why is evaluating clustering hard?"</strong> No ground truth, non-unique answers, indices that
measure geometry rather than usefulness, bias towards convex clusters, and sensitivity to distance and
scaling.</p>

<h3>Derivation-based questions</h3>
<p><strong>1. Show that the silhouette lies in $(-1,1]$.</strong> With $u=a(i)\ge0$ and $v=b(i)\gt 0$: if
$u\lt v$ then $s=1-u/v\in(0,1]$; if $u\gt v$ then $s=v/u-1\in(-1,0)$; if $u=v$ then $s=0$. Hence
$s\in(-1,1]$.</p>
<p><strong>2. Show that the Dunn index is invariant to a uniform rescaling of distances.</strong> If every
distance is multiplied by $\lambda\gt 0$, then both $\min\delta$ and $\max\Delta$ are multiplied by $\lambda$,
so the ratio is unchanged. The same argument applies to Davies-Bouldin, since $S_j$ and $M_{ij}$ are both
lengths.</p>

<h3>Common misconceptions</h3>
<ul>
<li>"A silhouette of 0.9 proves the clusters are real." It proves they are geometrically separated under one
distance; the clusters may still be useless.</li>
<li>"Higher Dunn always means better." Dunn is dominated by one pair of clusters and one diameter, so it is
unstable.</li>
<li>"The three indices should agree." They reward different properties; disagreement is diagnostic.</li>
<li>"Internal indices work for any algorithm." They systematically penalise non-convex clusterings such as
those produced by DBSCAN.</li>
<li>"Purity can be used to choose k." Purity increases with $k$ and reaches $1$ when every point is its own
cluster.</li>
</ul>
`,
  quiz: [
    {
      q: "Which of these is an internal validation measure?",
      options: ["Adjusted Rand index", "Normalised mutual information", "Davies-Bouldin index", "Purity"],
      answer: 2,
      explain: "Davies-Bouldin uses only the data and the partition. The other three compare the partition with known labels and are therefore external measures.",
      level: "basic"
    },
    {
      q: "The Dunn index is defined as",
      options: ["Maximum intra-cluster diameter divided by minimum inter-cluster distance", "Minimum inter-cluster distance divided by maximum intra-cluster diameter", "Mean inter-cluster distance divided by mean scatter", "Mean silhouette over all points"],
      answer: 1,
      explain: "Separation over compactness, both in worst-case form; higher values mean the closest clusters are far apart relative to the widest cluster.",
      level: "basic"
    },
    {
      q: "For six points forming clusters {A,B,C} and {D,E,F}, the Dunn index is 5.000 / 1.414. The value is",
      options: ["0.283", "3.536", "6.414", "4.000"],
      answer: 1,
      explain: "5.000 / 1.4142 = 3.5355. 4.000 would result from wrongly using the centroid distance 5.657 instead of the minimum point-pair distance.",
      level: "intermediate"
    },
    {
      q: "A point has a(i) = 1.207 and b(i) = 5.496. Its silhouette value is approximately",
      options: ["0.780", "0.220", "4.289", "-0.780"],
      answer: 0,
      explain: "s = (5.496 - 1.207)/5.496 = 4.289/5.496 = 0.780. The value is positive because the point is closer to its own cluster.",
      level: "intermediate"
    },
    {
      q: "The Davies-Bouldin index is minimised by a partition in which",
      options: ["Clusters have large scatter and small centroid gaps", "Clusters have small scatter and large centroid gaps", "There are as many clusters as points", "The silhouette is negative"],
      answer: 1,
      explain: "R_ij = (S_i + S_j)/M_ij, so low scatter and a large centroid gap give small ratios; DB is the average of the worst ratio per cluster, and lower is better.",
      level: "intermediate"
    },
    {
      q: "Which index costs O(nk + k^2) rather than O(n^2)?",
      options: ["Dunn", "Silhouette", "Davies-Bouldin", "Cophenetic correlation"],
      answer: 2,
      explain: "Davies-Bouldin needs only per-cluster scatter and centroid distances, so it never forms the pairwise distance matrix.",
      level: "advanced"
    },
    {
      q: "All three internal indices are least trustworthy when the clusters are",
      options: ["Spherical and equal-sized", "Well separated", "Non-convex, such as concentric rings", "Numerous and small"],
      answer: 2,
      explain: "They are built from centroid geometry or extremes of pairwise distance, both of which misfit ring-shaped clusters; a correct ring partition can score worse than a wrong convex one.",
      level: "advanced"
    }
  ],
  formulas: [
    {
      name: "Dunn index",
      tex: "\\mathrm{DI}=\\frac{\\min_{p\\ne q}\\delta(C_p,C_q)}{\\max_{r}\\Delta(C_r)}",
      vars: "delta = minimum distance between two clusters, Delta = maximum intra-cluster distance (diameter)",
      when: "Worst-case internal validation; unbounded above, higher is better, sensitive to outliers.",
      topic: "m3-08"
    },
    {
      name: "Silhouette of a point",
      tex: "s(i)=\\frac{b(i)-a(i)}{\\max\\{a(i),b(i)\\}}",
      vars: "a(i) = mean distance to own cluster, b(i) = mean distance to the nearest other cluster",
      when: "Per-point diagnostic in [-1,1]; near 1 means well placed, negative means probably misassigned.",
      topic: "m3-08"
    },
    {
      name: "Mean silhouette",
      tex: "S=\\frac{1}{n}\\sum_{i=1}^{n}s(i)",
      vars: "n = number of points, s(i) = per-point silhouette",
      when: "Comparing candidate values of k; the most widely used internal index.",
      topic: "m3-08"
    },
    {
      name: "Davies-Bouldin index",
      tex: "\\mathrm{DB}=\\frac{1}{k}\\sum_{i=1}^{k}\\max_{j\\ne i}\\frac{S_i+S_j}{M_{ij}}",
      vars: "S_j = mean scatter about the centroid, M_ij = centroid distance, k = number of clusters",
      when: "Cheap internal validation, O(nk+k^2); lower is better, values near or below 1 are good.",
      topic: "m3-08"
    },
    {
      name: "Adjusted Rand index",
      tex: "\\mathrm{ARI}=\\frac{\\sum_{ij}\\binom{n_{ij}}{2}-\\big[\\sum_i\\binom{a_i}{2}\\sum_j\\binom{b_j}{2}\\big]/\\binom{n}{2}}{\\frac{1}{2}\\big[\\sum_i\\binom{a_i}{2}+\\sum_j\\binom{b_j}{2}\\big]-\\big[\\sum_i\\binom{a_i}{2}\\sum_j\\binom{b_j}{2}\\big]/\\binom{n}{2}}",
      vars: "n_ij = overlap of cluster i with class j, a_i and b_j = marginal sizes, n = number of points",
      when: "External validation when labels exist; 1 for identical partitions, 0 for chance level.",
      topic: "m3-08"
    }
  ]
}

);
