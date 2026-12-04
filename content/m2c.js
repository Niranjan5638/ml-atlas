/* Module 2 - part C: support vector machines (m2-12, m2-13, m2-14) */
window.MPML_CONTENT = window.MPML_CONTENT || [];
window.MPML_CONTENT.push(
{
  id: "m2-12",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Support Vector Machines (SVM)",
  subtitle: "Maximum-margin hyperplanes, the margin geometry, and why the widest corridor generalises",
  order: 12,
  summary: "Geometric intuition for the maximum-margin hyperplane: signed distance, functional versus geometric margin, support vectors, and why the margin controls generalisation.",
  tags: ["svm", "margin", "hyperplane", "support vectors", "generalisation"],
  viz: "svm-margin",
  body: String.raw`<p class="lead">A support vector machine is what you get when you refuse to accept just any separating hyperplane and instead demand the one with the widest possible empty strip around it. That single change — maximising the margin instead of merely achieving zero training error — is what turns a brittle linear classifier into a method with a real generalisation guarantee, and it is the idea from which the entire SVM family grows.</p>

<h2>Conceptual Foundation</h2>

<h3>Definition</h3>
<p>A support vector machine is a binary classifier. Given a training set</p>
$$D=\{(x_1,y_1),\dots,(x_n,y_n)\},\qquad x_i\in\mathbb{R}^{d},\quad y_i\in\{-1,+1\},$$
<p>a linear SVM predicts with the decision rule $f(x)=\mathrm{sign}(w^{T}x+b)$, where the pair $(w,b)$ is not arbitrary but is the unique solution of a maximum-margin optimisation problem. The vector $w$ is the normal to the separating hyperplane and $b$ is its offset from the origin. Everything else in the SVM story — the margin, the support vectors, the dual, slack variables, kernels — is machinery built to compute that particular $(w,b)$ and to extend the idea to data that no straight hyperplane can separate.</p>

<h3>The problem the SVM solves</h3>
<p>Suppose the two classes are linearly separable. Then there is not one separating hyperplane but infinitely many: rotate and translate the plane slightly and it still separates. The perceptron algorithm returns whichever one it happens to reach first, which depends on the initialisation and the order in which the examples are visited. That is unsatisfying for two reasons.</p>
<p>First, the answers are not equally good. A hyperplane that grazes a training point leaves almost no room for error: a new point drawn from the same distribution, shifted by a small amount of measurement noise, lands on the wrong side. A hyperplane that sits in the middle of the widest empty corridor between the classes tolerates far more perturbation of the inputs before a label flips. Second, an arbitrary separating hyperplane carries no guarantee about test error, whereas a large-margin one does — the margin enters the generalisation bound explicitly, and the bound does not even depend on the dimension $d$.</p>
<p>So the SVM replaces "find a separating hyperplane" with "find the separating hyperplane whose distance to the nearest training point of either class is as large as possible". The distance from the hyperplane to the nearest point is called the margin, and the two (or more) points that sit exactly at that distance are the support vectors.</p>

<div class="callout tip"><p class="c-title">Intuition</p><p>Picture two islands of points on a map, separated by a strait. You must draw a straight shipping lane between them, and you want the lane as wide as possible so that no ship drifts into either island. The widest lane is the maximum-margin hyperplane. The two islands' coastlines that touch the lane are the support vectors: the entire width of the lane is fixed by them alone, and every other point could be deleted without changing the lane at all.</p></div>

<h3>Linear separability</h3>
<p>The training set is <em>linearly separable</em> if there exists a pair $(w,b)$ such that</p>
$$y_i\,(w^{T}x_i+b)\gt 0 \quad\text{for all } i=1,\dots,n.$$
<p>The strict inequality matters: every point must lie strictly on its correct side, not on the boundary. Equivalently, the convex hulls of the two classes are disjoint — a fact known as the separating hyperplane theorem, and the reason a strictly separating plane exists exactly when the hulls do not intersect. Data such as XOR, or two concentric rings, is not linearly separable in its input space; the standard remedies are slack variables (soft margin, the next page) or a kernel that maps the inputs into a higher-dimensional space where the images become separable.</p>

<h3>The hyperplane equation and the signed distance</h3>
<p>The set $\{x : w^{T}x+b=0\}$ is a hyperplane of dimension $d-1$; $w$ is perpendicular to it. The sign of $w^{T}x+b$ tells you which side of the plane $x$ lies on, and the magnitude, once divided by $\lVert w\rVert$, tells you how far away it is. To see the distance formula, let $x_0$ be any point and let $x_p$ be its orthogonal projection onto the plane. The displacement $x_0-x_p$ is parallel to $w$, so $x_0-x_p = t\,w/\lVert w\rVert$ for some scalar $t$, which is precisely the signed distance. Then</p>
$$\begin{aligned}
w^{T}x_0+b &= w^{T}\Big(x_p+t\frac{w}{\lVert w\rVert}\Big)+b \\[2pt]
&= \big(w^{T}x_p+b\big)+t\,\frac{w^{T}w}{\lVert w\rVert} \\[2pt]
&= 0+t\,\lVert w\rVert .
\end{aligned}$$
<p>Therefore $t=(w^{T}x_0+b)/\lVert w\rVert$: the signed distance from $x_0$ to the hyperplane is $(w^{T}x_0+b)/\lVert w\rVert$, positive on the side $w$ points to. The full projection derivation is carried out again, with a numerical check, on the hard-margin page.</p>

<h3>Functional versus geometric margin</h3>
<p>For a single labelled point the <em>functional margin</em> is</p>
$$\hat{\gamma}_i=y_i\,(w^{T}x_i+b),$$
<p>a positive number when the point is correctly classified and larger the further it is from the boundary. For the whole training set the functional margin is $\hat{\gamma}=\min_i \hat{\gamma}_i$. The <em>geometric margin</em> divides by the norm of the normal, converting the number into an actual distance:</p>
$$\gamma_i=\frac{y_i\,(w^{T}x_i+b)}{\lVert w\rVert},\qquad \gamma=\min_i \gamma_i=\frac{\hat{\gamma}}{\lVert w\rVert}.$$
<p>The distinction is not pedantry. The functional margin is not scale invariant: replacing $(w,b)$ by $(2w,2b)$ describes the same hyperplane but doubles every $\hat{\gamma}_i$. So a large functional margin means nothing on its own — it can be inflated for free. The geometric margin is invariant to that rescaling, and it is the quantity with geometric meaning. This is why the derivation is done in two steps: first fix a scale so that the functional margin equals one, then maximise the geometric margin, which now depends only on $\lVert w\rVert$.</p>

<h3>Support vectors</h3>
<p>At the optimum of the maximum-margin problem, at least one point of each class lies exactly on the margin boundary, that is, satisfies $y_i(w^{T}x_i+b)=1$ in the canonical scaling. Those points are the <em>support vectors</em>. They have three properties worth memorising. The solution satisfies $w=\sum_i \alpha_i y_i x_i$ with $\alpha_i\ge 0$, and $\alpha_i=0$ for every point that is not a support vector, so the weight vector is a non-negative combination of the support vectors alone. Deleting any non-support-vector from the training set leaves the solution unchanged. And the margin is $\gamma = 1/\lVert w\rVert$, so half the margin width is $\gamma$, the full width of the corridor is $2\gamma = 2/\lVert w\rVert$.</p>

<h3>Why the maximum margin helps generalisation</h3>
<p>There are two levels of argument. The intuitive one: the decision boundary is as far as possible from the data, so the classifier is robust to perturbations of the inputs and to the sampling noise that produced this particular training set. The formal one: consider the class of decision functions $\mathrm{sign}(w^{T}x+b)$ with $\lVert w\rVert=1$, restricted to inputs inside a ball of radius $R$, and suppose the classifier achieves geometric margin $\gamma$ on the training data. Then the VC dimension of that class is bounded by</p>
$$\mathrm{VCdim}\le \frac{R^{2}}{\gamma^{2}}+1 .$$
<p>The bound does not contain $d$. A large margin buys a small capacity even in a very high-dimensional space, and since the gap between training error and test error is controlled by capacity, a large margin is a promise about test error that does not need $d$ to be small. This is the theoretical justification for SVMs, and it is also the reason kernels work: mapping to a huge, even infinite-dimensional feature space is not automatically overfitting, provided the resulting margin stays large. It is a bound, not a guarantee — it is loose, it assumes the data really is separated by that margin, and it says nothing about how to find the best kernel. Do not over-claim it.</p>

<h3>The decision rule</h3>
<p>Training produces $w$ and $b$. Prediction for a new point $x$ is</p>
$$f(x)=\mathrm{sign}\Big(\sum_{i\in SV}\alpha_i y_i\,x_i^{T}x+b\Big),$$
<p>where the sum runs only over support vectors. Reading the rule: the classifier compares $x$ with each support vector, weights the comparison by $\alpha_i y_i$ (how much that support vector matters and in which direction), adds the offset, and takes the sign. The inner product $x_i^{T}x$ is the only place the inputs appear, and it can be replaced by a kernel $K(x_i,x)$ — that single substitution is the kernel trick, and it is why the dual form matters so much.</p>

<h3>Hard margin, soft margin, kernels — the map of this chapter</h3>
<p>Three variants exist and they are distinguished by what they assume.</p>
<p><strong>Hard margin.</strong> Assumes the data is linearly separable and forbids any training error. The primal problem is $\min \tfrac12\lVert w\rVert^{2}$ subject to $y_i(w^{T}x_i+b)\ge 1$. This is the cleanest case, fully derived on the page that follows the soft-margin one.</p>
<p><strong>Soft margin.</strong> Drops the separability assumption. Each point receives a slack variable $\xi_i\ge 0$ measuring how far it intrudes into the margin or onto the wrong side, and the objective becomes $\tfrac12\lVert w\rVert^{2}+C\sum_i \xi_i$. The constant $C$ trades margin width against tolerance of violations. The next page derives this case in full, including the KKT conditions and the box constraint $0\le\alpha_i\le C$.</p>
<p><strong>Kernels.</strong> Replace $x_i^{T}x$ by $K(x_i,x)$. The optimisation problem is unchanged in form; only the similarity function changes. Kernels are what make SVMs nonlinear without leaving the convex optimisation framework.</p>

<h3>Where SVMs are used</h3>
<p>SVMs are the default choice for small and medium-sized problems with many features and few samples: text and document categorisation with a linear kernel (where $d$ can be in the tens of thousands and $n$ in the thousands), spam and phishing detection, gene-expression classification in bioinformatics, protein remote-homology detection, image classification with a pre-computed feature vector, handwritten digit recognition, face detection with a polynomial kernel, and fault detection in manufacturing sensor data. They are also used as a strong baseline in anomaly detection (one-class SVM) and regression (support vector regression). They are less suitable when $n$ is very large, when you need calibrated probabilities directly, or when the features are naturally handled by a tree ensemble.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$n$</td><td>number of training examples</td></tr>
<tr><td>$d$</td><td>number of input features (dimension of $x_i$)</td></tr>
<tr><td>$x_i\in\mathbb{R}^{d}$</td><td>the $i$-th input vector</td></tr>
<tr><td>$y_i\in\{-1,+1\}$</td><td>the $i$-th class label</td></tr>
<tr><td>$w\in\mathbb{R}^{d}$</td><td>weight vector, normal to the separating hyperplane</td></tr>
<tr><td>$b\in\mathbb{R}$</td><td>bias, the offset of the hyperplane from the origin</td></tr>
<tr><td>$\hat{\gamma}_i$</td><td>functional margin of example $i$</td></tr>
<tr><td>$\gamma_i$</td><td>geometric margin of example $i$</td></tr>
<tr><td>$\gamma$</td><td>margin of the classifier, $\min_i \gamma_i$</td></tr>
<tr><td>$\alpha_i$</td><td>Lagrange multiplier of constraint $i$ in the dual</td></tr>
<tr><td>$\xi_i$</td><td>slack variable of example $i$ (soft margin only)</td></tr>
<tr><td>$C$</td><td>penalty on slack, the regularisation hyperparameter</td></tr>
</tbody>
</table>

<h3>The separating hyperplane and the two margins</h3>
<p>The classifier is the sign of the affine function $g(x)=w^{T}x+b$. Its zero set is the decision boundary. Substituting the projection result derived above,</p>
$$\text{signed distance}(x_0)=\frac{g(x_0)}{\lVert w\rVert}=\frac{w^{T}x_0+b}{\sqrt{w^{T}w}} .$$
<p>Because $y_i=\pm1$, multiplying by $y_i$ converts a signed distance into a non-negative distance-from-the-boundary-on-the-correct-side:</p>
$$\gamma_i=\frac{y_i\,(w^{T}x_i+b)}{\lVert w\rVert}\ \ge 0 \iff \text{example } i \text{ correctly classified}.$$
<p>The margin of the classifier is the smallest of these, $\gamma=\min_i\gamma_i$, and the corridor of width $2\gamma$ around the boundary is empty of training points.</p>

<h3>Scale invariance and the canonical form</h3>
<p>For any $k\gt 0$, the pairs $(w,b)$ and $(kw,kb)$ define the same hyperplane, because $kw^{T}x+kb=0$ has the same solution set. Functional margins scale: $\hat{\gamma}_i(kw,kb)=k\hat{\gamma}_i(w,b)$. Geometric margins do not: $\gamma_i(kw,kb)=k\hat{\gamma}_i(w,b)/(k\lVert w\rVert)=\gamma_i(w,b)$. Since only the geometric margin is meaningful, we are free to fix the scale of $(w,b)$ however we like, and the convenient choice is to make the smallest functional margin equal to one:</p>
$$\min_i y_i\,(w^{T}x_i+b)=1 .$$
<p>This is the <em>canonical form</em> of the hyperplane. With it, the geometric margin of the classifier is exactly $\gamma=1/\lVert w\rVert$, and the condition "every point is correctly classified and outside the margin" becomes the linear constraint $y_i(w^{T}x_i+b)\ge 1$ for all $i$.</p>

<h3>The maximum-margin primal problem</h3>
<p>Maximising $\gamma=1/\lVert w\rVert$ is the same as minimising $\lVert w\rVert$, which is the same as minimising $\lVert w\rVert^{2}$, which is the same as minimising $\tfrac12\lVert w\rVert^{2}$ — the factor $\tfrac12$ and the square exist purely to make the derivative clean, and neither changes the argmin because both are strictly increasing on $\lVert w\rVert\ge 0$. Hence</p>
$$\begin{aligned}
\min_{w,\,b}\quad & \tfrac12\,w^{T}w \\
\text{subject to}\quad & y_i\,(w^{T}x_i+b)\ \ge\ 1,\qquad i=1,\dots,n .
\end{aligned}$$
<p>This is a convex quadratic program: a convex quadratic objective over $n$ linear constraints. Its feasible set is a polyhedron, so the optimum is attained at a vertex (or on a face) and is globally optimal — there is no local-minimum problem. The number of variables is $d+1$ and the number of constraints is $n$.</p>

<h3>The Lagrangian and the dual, stated</h3>
<p>Attaching a multiplier $\alpha_i\ge0$ to each constraint gives the Lagrangian</p>
$$\mathcal{L}(w,b,\alpha)=\tfrac12 w^{T}w-\sum_{i=1}^{n}\alpha_i\big[y_i(w^{T}x_i+b)-1\big].$$
<p>Setting the derivatives with respect to $w$ and $b$ to zero produces the two stationarity conditions</p>
$$w=\sum_{i=1}^{n}\alpha_i y_i x_i,\qquad \sum_{i=1}^{n}\alpha_i y_i=0 .$$
<p>Substituting them back eliminates $w$ and $b$ and leaves the dual, which involves the data only through the inner products $x_i^{T}x_j$:</p>
$$\begin{aligned}
\max_{\alpha}\quad & \sum_{i=1}^{n}\alpha_i-\tfrac12\sum_{i=1}^{n}\sum_{j=1}^{n}\alpha_i\alpha_j y_i y_j\,x_i^{T}x_j \\
\text{subject to}\quad & \sum_{i=1}^{n}\alpha_i y_i=0,\qquad \alpha_i\ge 0 .
\end{aligned}$$
<p>Each step of this elimination, the complementary slackness condition $\alpha_i\big[y_i(w^{T}x_i+b)-1\big]=0$ that identifies support vectors, and the recovery of $b$ are derived line by line on the hard-margin page. The soft-margin page repeats the exercise with slack variables and shows where the extra constraint $\alpha_i\le C$ comes from.</p>

<h3>Prediction from the dual</h3>
<p>Because $w=\sum_i\alpha_i y_i x_i$, the decision function can be written entirely in terms of inner products:</p>
$$f(x)=\mathrm{sign}\Big(w^{T}x+b\Big)=\mathrm{sign}\Big(\sum_{i=1}^{n}\alpha_i y_i\,x_i^{T}x+b\Big).$$
<p>Only the $\alpha_i\gt 0$ contribute; those indices are the support vectors. Since typically a small fraction of the training points are support vectors, prediction costs $O(n_{SV}\,d)$ rather than $O(nd)$. Replacing $x_i^{T}x$ by $K(x_i,x)$ gives the kernel SVM with no change to the algorithm.</p>

<h3>Assumptions and limitations of the formulation</h3>
<p>The hard-margin formulation assumes strict linear separability; if the data overlaps, the feasible set is empty and no solution exists. It is sensitive to a single mislabelled point, which can force an arbitrarily small margin. It produces a classifier, not a probability. The dual has $n$ variables and an $n\times n$ matrix of inner products, so memory grows quadratically in the sample count. And the plain linear version cannot represent any non-linear boundary without a kernel, whose choice and parameters must be selected by cross-validation.</p>

<h2>Algorithm and Working</h2>
<h3>Overview</h3>
<p>In practice the SVM is never trained by solving the primal quadratic program directly in $d+1$ variables. It is trained by solving the dual in $n$ variables, usually with a decomposition method such as SMO (sequential minimal optimisation), which optimises two multipliers at a time and keeps the equality constraint $\sum_i\alpha_iy_i=0$ satisfied analytically at every step.</p>

<h3>Training steps</h3>
<div class="steps"><ol>
<li>Standardise the features (zero mean, unit variance). SVMs are not scale invariant, and an unscaled feature with a large range dominates the inner products and the kernel.</li>
<li>Choose the kernel and its parameters, and the penalty $C$ (or the hard-margin variant if the data is known to be separable).</li>
<li>Form the $n\times n$ matrix $K_{ij}=y_iy_jK(x_i,x_j)$. For a linear kernel $K_{ij}=y_iy_j x_i^{T}x_j$.</li>
<li>Solve the dual quadratic program for $\alpha$, subject to $\sum_i\alpha_iy_i=0$ and $0\le\alpha_i\le C$ (with $C=\infty$, that is no upper bound, in the hard-margin case).</li>
<li>Recover $w=\sum_i\alpha_iy_ix_i$ if a linear kernel is used; this is not needed for a nonlinear kernel.</li>
<li>Recover $b$ from any support vector with $0\lt \alpha_i\lt C$ using $b=y_i-w^{T}x_i$, or average over all such vectors for numerical stability.</li>
<li>Keep only the support vectors ($\alpha_i\gt 0$) for prediction.</li>
</ol></div>

<h3>Pseudocode</h3>
<pre><code class="lang-text">INPUT : X (n x d), y in {-1,+1}^n, penalty C, kernel K
OUTPUT: support vectors, their multipliers alpha, bias b

1  Kmat[i][j] = y[i]*y[j]*K(X[i], X[j])        # n x n
2  initialise alpha = 0, b = 0
3  repeat until the KKT conditions hold within tolerance:
4      pick a pair (i, j) violating the KKT conditions
5      solve the two-variable sub-problem in closed form,
         clipping alpha[i], alpha[j] into [0, C]
6      update b from the KKT conditions of the pair
7  w = sum over i of alpha[i]*y[i]*X[i]         # linear kernel only
8  SV = { i : alpha[i] > 0 }
9  predict(x) = sign( sum over i in SV of alpha[i]*y[i]*K(X[i], x) + b )</code></pre>

<h3>Time and space complexity</h3>
<table class="tbl">
<thead><tr><th>Operation</th><th>Cost</th><th>Notes</th></tr></thead>
<tbody>
<tr><td>Building the kernel matrix</td><td>$O(n^{2}d)$</td><td>$n^{2}$ inner products of length $d$</td></tr>
<tr><td>Storing the kernel matrix</td><td>$O(n^{2})$</td><td>the main memory bottleneck; kernel caching reduces it</td></tr>
<tr><td>Generic QP solver on the dual</td><td>$O(n^{3})$ worst case</td><td>interior-point or active-set on $n$ variables</td></tr>
<tr><td>SMO / LIBSVM style training</td><td>between $O(n^{2})$ and $O(n^{3})$ in practice</td><td>depends on the number of support vectors and the cache</td></tr>
<tr><td>Prediction, one query</td><td>$O(n_{SV}\,d)$</td><td>only support vectors are touched</td></tr>
<tr><td>Space for the model</td><td>$O(n_{SV}\,d)$</td><td>the support vectors must be stored</td></tr>
</tbody>
</table>

<h3>Hyperparameters</h3>
<p><strong>Kernel.</strong> Linear for high-dimensional sparse data such as text; RBF for smooth non-linear boundaries; polynomial occasionally. The RBF kernel has a bandwidth $\sigma$ (or $\gamma=1/(2\sigma^{2})$ in library notation) that sets the reach of each support vector.</p>
<p><strong>Penalty $C$.</strong> Larger $C$ means less tolerance of margin violations, a narrower margin and a more complex boundary; smaller $C$ means a wider margin and more violations. Select it on a logarithmic grid by cross-validation.</p>
<p><strong>Class weights.</strong> With imbalanced classes, weighting the minority class's slack more heavily is equivalent to raising its $C$.</p>
<p><strong>Kernel parameters and $C$ must be tuned together</strong> — a large $\sigma$ with a small $C$ underfits, a small $\sigma$ with a large $C$ overfits.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Convex objective: the solution is unique and globally optimal, with no dependence on initialisation or on the order of the data.</li>
<li>Strong generalisation behaviour in high dimensions, backed by the margin bound, which does not depend on $d$.</li>
<li>Sparse solution: the classifier is determined by a small subset of the training points, so the model is compact and prediction is cheap.</li>
<li>Kernels give access to very rich hypothesis classes while keeping the optimisation convex.</li>
<li>Effective when $d$ is large relative to $n$ — the regime where many other classifiers overfit.</li>
<li>Only the inner products are needed, so non-vector objects (strings with a string kernel, graphs with a graph kernel) can be classified.</li>
</ul>

<h3>Disadvantages and limitations</h3>
<ul>
<li>Training scales poorly: $O(n^{2})$ memory and roughly $O(n^{2})$ to $O(n^{3})$ time, so $n$ in the hundreds of thousands is painful without a linear-kernel solver.</li>
<li>No native probability output; Platt scaling is a post-hoc calibration and is not the same as a likelihood.</li>
<li>Sensitive to feature scaling, and the choice of kernel plus its parameters matters more than for many other methods.</li>
<li>Multiclass requires one-vs-rest or one-vs-one decomposition.</li>
<li>Interpretability is limited: the weight vector is readable only for a linear kernel.</li>
<li>Hard margin is unusable with noisy or overlapping classes; a single outlier can destroy the solution.</li>
<li>No free handling of missing values, and no natural way to do feature selection.</li>
</ul>

<h3>When to use it, and when not to</h3>
<p>Use an SVM when $n$ is in the thousands to low tens of thousands, $d$ is large, the classes are roughly balanced, and a strong accurate baseline is needed quickly. Prefer gradient-boosted trees for large tabular data with mixed feature types, logistic regression when calibrated probabilities or interpretable coefficients are required, k-nearest neighbours for tiny datasets with a clear local structure, and neural networks for very large $n$ with unstructured inputs such as images or audio.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — margins and distances for a given hyperplane</p>
<p><strong>Given.</strong> The hyperplane $w=(3,4)^{T}$, $b=-6$, and two training points $x_1=(2,2)^{T}$ with $y_1=+1$, and $x_2=(-1,-1)^{T}$ with $y_2=-1$.</p>
<p><strong>Find.</strong> The decision value, functional margin and geometric margin of each point, the margin of the classifier, and whether the classifier is correct on both points.</p>
<p><strong>Formula.</strong> $\hat{\gamma}_i=y_i(w^{T}x_i+b)$ and $\gamma_i=\hat{\gamma}_i/\lVert w\rVert$ with $\lVert w\rVert=\sqrt{w_1^{2}+w_2^{2}}$.</p>
<p><strong>Step 1.</strong> $\lVert w\rVert=\sqrt{3^{2}+4^{2}}=\sqrt{9+16}=\sqrt{25}=5$.</p>
<p><strong>Step 2.</strong> For $x_1$: $w^{T}x_1=3(2)+4(2)=6+8=14$, so $w^{T}x_1+b=14-6=8$. Functional margin $\hat{\gamma}_1=(+1)(8)=8$; geometric margin $\gamma_1=8/5=1.6$.</p>
<p><strong>Step 3.</strong> For $x_2$: $w^{T}x_2=3(-1)+4(-1)=-3-4=-7$, so $w^{T}x_2+b=-7-6=-13$. Functional margin $\hat{\gamma}_2=(-1)(-13)=13$; geometric margin $\gamma_2=13/5=2.6$.</p>
<p><strong>Step 4.</strong> Margin of the classifier: $\gamma=\min(1.6,\,2.6)=1.6$, so the empty corridor has width $2\gamma=3.2$.</p>
<p><strong>Answer.</strong> Both points are correctly classified (both decision values have the sign of their label). The margin is $\gamma=1.6$, the corridor width is $3.2$, and the binding point — the support vector in this configuration — is $x_1$. Note that the hyperplane is not in canonical form, since $\hat{\gamma}=8\ne 1$; rescaling to $w=(3/8,4/8)$, $b=-6/8$ would put it in canonical form and leave $\gamma$ unchanged at $1.6$.</p>
<p class="p-note"><strong>Common mistake.</strong> Reporting $8$ as "the margin". The functional margin is scale-dependent: multiply $(w,b)$ by $10$ and it becomes $80$ while the hyperplane, and the true margin, are untouched.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — which of four candidate hyperplanes has the largest margin?</p>
<p><strong>Given.</strong> Four points: $P_1=(2,0)$, $P_2=(2,1)$ with $y=+1$; $P_3=(0,0)$, $P_4=(0,1)$ with $y=-1$. Four candidate hyperplanes, all of which separate the data: $H_1: w=(1,0)$, $b=-1$; $H_2: w=(1,0)$, $b=-1.5$; $H_3: w=(2,0)$, $b=-2$; $H_4: w=(1,1)$, $b=-1.5$.</p>
<p><strong>Find.</strong> The geometric margin of each, and the maximum-margin choice.</p>
<p><strong>Formula.</strong> $\gamma=\dfrac{\min_i\, y_i(w^{T}x_i+b)}{\lVert w\rVert}$.</p>
<p><strong>Step 1.</strong> $H_1$: values $w^{T}x+b$ are $2-1=1$, $2-1=1$, $0-1=-1$, $0-1=-1$. So $y_i(w^{T}x_i+b)=1,1,1,1$, minimum $1$, and $\lVert w\rVert=1$. Margin $=1/1=1$.</p>
<p><strong>Step 2.</strong> $H_2$: values $2-1.5=0.5$, $0.5$, $-1.5$, $-1.5$. Functional margins $0.5,0.5,1.5,1.5$, minimum $0.5$, $\lVert w\rVert=1$. Margin $=0.5/1=0.5$.</p>
<p><strong>Step 3.</strong> $H_3$: values $4-2=2$, $2$, $-2$, $-2$. Functional margins $2,2,2,2$, minimum $2$, $\lVert w\rVert=\sqrt{4+0}=2$. Margin $=2/2=1$. This is the same hyperplane as $H_1$ (it is $H_1$ multiplied by $2$), so of course the geometric margin is identical — a good check.</p>
<p><strong>Step 4.</strong> $H_4$: values $2+0-1.5=0.5$; $2+1-1.5=1.5$; $0-1.5=-1.5$; $0+1-1.5=-0.5$. Functional margins $0.5,1.5,1.5,0.5$, minimum $0.5$, $\lVert w\rVert=\sqrt{1+1}=\sqrt2\approx1.4142$. Margin $=0.5/1.4142\approx0.3536$.</p>
<p><strong>Answer.</strong> Margins: $H_1=1$, $H_2=0.5$, $H_3=1$, $H_4\approx0.354$. $H_1$ (equivalently $H_3$) is the maximum-margin hyperplane among the candidates, with margin $1$ and corridor width $2$. The active points are all four, since every one sits exactly at distance $1$ from $H_1$: $P_1,P_2$ at $+1$ and $P_3,P_4$ at $-1$.</p>
<p class="p-note"><strong>Common mistake.</strong> Choosing $H_3$ because its functional margin is largest ($2$). $H_3$ is $H_1$ with every coefficient doubled; it is the same boundary with the same margin, and the apparent improvement is an artefact of scale.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — the distance formula verified by explicit projection</p>
<p><strong>Given.</strong> $w=(1,2)^{T}$, $b=-5$, and the point $x_0=(4,3)^{T}$.</p>
<p><strong>Find.</strong> The signed distance from $x_0$ to the hyperplane, verified by computing the projection $x_p$ of $x_0$ onto it.</p>
<p><strong>Formula.</strong> $t=\dfrac{w^{T}x_0+b}{\lVert w\rVert}$, and $x_p=x_0-t\dfrac{w}{\lVert w\rVert}$.</p>
<p><strong>Step 1.</strong> $w^{T}x_0=1(4)+2(3)=4+6=10$, so $w^{T}x_0+b=10-5=5$. $\lVert w\rVert=\sqrt{1+4}=\sqrt5\approx2.2361$.</p>
<p><strong>Step 2.</strong> Signed distance $t=5/\sqrt5=\sqrt5\approx2.2361$, positive, so $x_0$ lies on the side that $w$ points to.</p>
<p><strong>Step 3.</strong> Projection: $t\,w/\lVert w\rVert=\sqrt5\,(1,2)/\sqrt5=(1,2)$, hence $x_p=(4,3)-(1,2)=(3,1)$.</p>
<p><strong>Step 4.</strong> Check that $x_p$ is on the hyperplane: $w^{T}x_p+b=1(3)+2(1)-5=3+2-5=0$. Correct. Check the distance: $\lVert x_0-x_p\rVert=\lVert(1,2)\rVert=\sqrt5\approx2.2361$, matching $t$.</p>
<p><strong>Answer.</strong> The signed distance is $\sqrt5\approx2.236$ and the projection is $(3,1)$. The two computations agree, which is the numerical confirmation of the identity $\text{distance}=\lvert w^{T}x_0+b\rvert/\lVert w\rVert$.</p>
<p class="p-note"><strong>Common mistake.</strong> Dividing by $\lVert w\rVert^{2}$ instead of $\lVert w\rVert$, which happens if you confuse the projection step (which does divide by $\lVert w\rVert^{2}$ inside $x_p=x_0-\frac{w^{T}x_0+b}{w^{T}w}w$) with the distance itself.</p>
</div>

<div class="problem">
<p class="p-title">Problem 4 (advanced) — maximum-margin hyperplane for one-dimensional data, by hand</p>
<p><strong>Given.</strong> Four one-dimensional points: $x=2$ and $x=4$ with $y=+1$; $x=8$ and $x=10$ with $y=-1$.</p>
<p><strong>Find.</strong> The maximum-margin hyperplane $(w,b)$, the margin, and the support vectors.</p>
<p><strong>Formula.</strong> The widest corridor is bounded by the closest pair of oppositely labelled points; its centre is their midpoint.</p>
<p><strong>Step 1.</strong> The two classes are ordered as $2,4\mid 8,10$, so they are separable and the boundary must lie between $4$ and $8$. The corridor is squeezed by the closest pair, $x=4$ (label $+1$) and $x=8$ (label $-1$); those two are the support vectors.</p>
<p><strong>Step 2.</strong> The boundary sits at the midpoint $x=\frac{4+8}{2}=6$, so the equation is $x-6=0$, i.e. $w=1$, $b=-6$ up to scale. Because larger $x$ belongs to the negative class, the decision value must decrease in $x$, so take $w\lt 0$: with $w=-1$, $b=6$ we get $-x+6$, which is positive for $x=2,4$ and negative for $x=8,10$.</p>
<p><strong>Step 3.</strong> Canonical form requires $\min_i y_i(wx_i+b)=1$. Compute $y_i(wx_i+b)$: for $x=2$, $+1\cdot(-2+6)=4$; for $x=4$, $+1\cdot(-4+6)=2$; for $x=8$, $-1\cdot(-8+6)=2$; for $x=10$, $-1\cdot(-10+6)=4$. The minimum is $2$, so divide $(w,b)$ by $2$: $w=-\tfrac12$, $b=3$.</p>
<p><strong>Step 4.</strong> Recheck: $y_i(wx_i+b)$ becomes $2,1,1,2$. The minimum is $1$ as required. $\lVert w\rVert=\tfrac12$, so the margin is $\gamma=1/\lVert w\rVert=2$ and the corridor width is $2\gamma=4$, which is exactly the gap $8-4=4$. Consistent.</p>
<p><strong>Answer.</strong> $w=-\tfrac12$, $b=3$, margin $\gamma=2$, corridor width $4$, support vectors $x=4$ and $x=8$. The dual multipliers follow from $w=\sum_i\alpha_iy_ix_i$: with $\alpha_1=\alpha_4=0$ and $\alpha_2=\alpha_3=\alpha$, $\alpha(4)-\alpha(8)=-4\alpha=-\tfrac12$, so $\alpha=\tfrac18$.</p>
<p class="p-note"><strong>Common mistake.</strong> Getting the sign of $w$ wrong. The decision value must be positive where $y=+1$; since the positive class has the smaller $x$, $w$ must be negative. Always substitute one training point back into $w^{T}x+b$ and check the sign before finishing.</p>
</div>

<h2>Python Implementation</h2>
<h3>From scratch: subgradient descent on the hinge-loss objective</h3>
<p>The soft-margin SVM objective $\tfrac12\lambda\lVert w\rVert^{2}+\sum_i\max(0,1-y_i(w^{T}x_i+b))$ is convex but not differentiable wherever a margin equals one. A subgradient step is still guaranteed to make progress, and it is the shortest possible from-scratch implementation. Requires only numpy and scikit-learn.</p>
<pre><code class="lang-python">import numpy as np
from sklearn.svm import SVC

X = np.array([[1.0, 2.0], [2.0, 1.5], [2.5, 3.0], [3.0, 2.0],
              [5.0, 5.0], [6.0, 4.5], [5.5, 6.0], [6.5, 5.5]])
y = np.array([-1, -1, -1, -1, 1, 1, 1, 1])

def hinge_svm_gd(X, y, lam=1.0, lr=0.02, epochs=20000):
    n, d = X.shape
    w = np.zeros(d)
    b = 0.0
    for t in range(1, epochs + 1):
        eta = lr / (1.0 + 0.001 * t)      # slowly decaying step size
        margin = y * (X @ w + b)
        active = margin &lt; 1.0             # points that contribute a hinge term
        grad_w = lam * w - X[active].T @ y[active]
        grad_b = -y[active].sum()
        w = w - eta * grad_w
        b = b - eta * grad_b
    return w, b

w, b = hinge_svm_gd(X, y)
print("w =", np.round(w, 4), " b =", round(b, 4))
print("||w|| =", round(np.linalg.norm(w), 4),
      " margin = 2/||w|| =", round(2 / np.linalg.norm(w), 4))
f = X @ w + b
print("y*f =", np.round(y * f, 4))

clf = SVC(kernel="linear", C=100.0).fit(X, y)
print("sklearn w =", np.round(clf.coef_[0], 4), " b =", round(clf.intercept_[0], 4))
print("sklearn margin =", round(2 / np.linalg.norm(clf.coef_[0]), 4),
      " n_SV =", len(clf.support_))</code></pre>
<p>The variable <code>active</code> holds the indices where $y_i(w^{T}x_i+b)\lt 1$; only those examples contribute to the hinge gradient, and the term <code>lam * w</code> is the gradient of $\tfrac12\lambda\lVert w\rVert^{2}$. The decaying step size <code>eta</code> is what makes plain subgradient descent converge on a non-smooth objective. On this synthetic two-cluster dataset the run prints approximately</p>
<pre><code class="lang-text">w = [0.493  0.3967]  b = -3.4409
||w|| = 0.6328  margin = 2/||w|| = 3.1607
y*f = [2.1545 1.8599 1.0184 1.1686 1.0075 1.3021 1.6507 1.9453]
sklearn w = [0.4878 0.3902]  b = -3.3902
sklearn margin = 3.2016  n_SV = 2</code></pre>
<p>Read it as follows: every $y_i f_i$ is positive, so there is no training error, and the smallest values ($\approx1.02$ and $\approx1.01$) belong to the two points that are nearest the boundary — the support vectors. The scikit-learn solution, which solves the dual exactly rather than approximately, gives essentially the same direction and a slightly larger margin ($3.20$ versus $3.16$); the small gap is the unconverged subgradient descent, not a modelling difference. Increasing <code>epochs</code> or <code>lam</code> closes it.</p>

<h3>With scikit-learn</h3>
<pre><code class="lang-python">import numpy as np
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

X = np.array([[1.0, 2.0], [2.0, 1.5], [2.5, 3.0], [3.0, 2.0],
              [5.0, 5.0], [6.0, 4.5], [5.5, 6.0], [6.5, 5.5]])
y = np.array([-1, -1, -1, -1, 1, 1, 1, 1])

clf = make_pipeline(StandardScaler(),
                    SVC(kernel="linear", C=1.0))
clf.fit(X, y)
svm = clf[-1]

print("support vector indices:", svm.support_)
print("support vectors:\n", X[svm.support_])
print("dual coefficients (alpha*y):", np.round(svm.dual_coef_[0], 4))
print("w =", np.round(svm.coef_[0], 4), " b =", round(svm.intercept_[0], 4))
print("predictions:", clf.predict(X))
print("decision values:", np.round(clf.decision_function(X), 4))</code></pre>
<p>Because the pipeline standardises the inputs, the printed <code>w</code> lives in standardised coordinates and will not equal the raw-space weight vector; use the pipeline's <code>predict</code> rather than the coefficients if you only need predictions. <code>svm.support_</code> lists the indices of the support vectors, and <code>dual_coef_</code> holds $\alpha_iy_i$, so its sign tells you which class each support vector belongs to. Expect every prediction to equal the training label on this separable data, and decision values whose smallest magnitudes correspond to the support vectors.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Aspect</th><th>Linear SVM</th><th>Logistic regression</th><th>k-nearest neighbours</th><th>Decision tree / forest</th></tr></thead>
<tbody>
<tr><td>Objective</td><td>maximise margin, hinge loss + L2</td><td>maximise likelihood, log loss + L2</td><td>none; local voting</td><td>minimise impurity greedily</td></tr>
<tr><td>Output</td><td>decision value, no probability</td><td>calibrated probability</td><td>vote fraction</td><td>leaf frequencies</td></tr>
<tr><td>Boundary</td><td>linear, set by few support vectors</td><td>linear, set by all points</td><td>highly non-linear</td><td>axis-aligned, non-linear</td></tr>
<tr><td>Cost</td><td>$O(n^{2})$ to $O(n^{3})$</td><td>$O(n d)$ per iteration</td><td>$O(n d)$ per query</td><td>$O(n d\log n)$</td></tr>
<tr><td>Scaling of features</td><td>required</td><td>required for regularised fits</td><td>required</td><td>not required</td></tr>
<tr><td>High $d$, small $n$</td><td>strong</td><td>strong with regularisation</td><td>weak (distance concentration)</td><td>moderate</td></tr>
<tr><td>Large $n$</td><td>expensive</td><td>cheap</td><td>cheap to fit, slow to query</td><td>cheap</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q: Why maximise the margin rather than just separate the data?</strong> Because many hyperplanes separate a separable set and they do not generalise equally. The maximum-margin choice is unique, robust to input perturbation, and its capacity is bounded by $R^{2}/\gamma^{2}+1$, independent of the dimension.</p>
<p><strong>Q: What is a support vector?</strong> A training point with $\alpha_i\gt 0$, lying on or inside the margin. Removing a non-support vector leaves the solution unchanged; removing a support vector changes it.</p>
<p><strong>Q: Give the difference between functional and geometric margin.</strong> $\hat{\gamma}_i=y_i(w^{T}x_i+b)$ is scale-dependent; $\gamma_i=\hat{\gamma}_i/\lVert w\rVert$ is a true distance and is invariant to rescaling $(w,b)$.</p>
<p><strong>Q: Why is the factor $\tfrac12$ present in $\tfrac12\lVert w\rVert^{2}$?</strong> Only for convenience: the gradient becomes $w$ instead of $2w$. It does not change the minimiser.</p>
<p><strong>Q: State the decision rule in dual form.</strong> $f(x)=\mathrm{sign}\big(\sum_i\alpha_iy_i x_i^{T}x+b\big)$, a sum over support vectors only.</p>
<p><strong>Q: What is the training complexity?</strong> $O(n^{2}d)$ to build the kernel matrix, $O(n^{2})$ memory, and $O(n^{2})$ to $O(n^{3})$ time for the optimisation; prediction is $O(n_{SV}d)$.</p>

<h3>Long-answer questions (outline)</h3>
<p><strong>1. Derive the maximum-margin primal from the geometric margin.</strong> Define the signed distance, define $\gamma$, argue scale invariance, impose the canonical form $\min_i y_i(w^{T}x_i+b)=1$, write $\max 1/\lVert w\rVert$ subject to the constraints, convert to $\min\tfrac12\lVert w\rVert^{2}$, and state that the problem is a convex QP with $d+1$ variables and $n$ constraints.</p>
<p><strong>2. Explain why the margin controls generalisation.</strong> Start from the intuition about perturbation, then state the VC bound $R^{2}/\gamma^{2}+1$, emphasise the absence of $d$, note that this is what legitimises kernel methods, and finish with the caveats: the bound is loose, assumes separability at margin $\gamma$, and does not choose the kernel for you.</p>
<p><strong>3. Compare the primal and the dual formulations.</strong> Primal: $d+1$ variables, $n$ constraints, needs $w$ explicitly. Dual: $n$ variables, one equality plus box constraints, depends on the data only through inner products, produces the sparse expansion $w=\sum\alpha_iy_ix_i$, and admits kernels. Mention that the dual is what is actually solved.</p>

<h3>Derivation-based question</h3>
<p><strong>Show that $\gamma=1/\lVert w\rVert$ in canonical form.</strong> By definition $\gamma=\min_i y_i(w^{T}x_i+b)/\lVert w\rVert$. The canonical form sets the numerator's minimum to $1$, so $\gamma=1/\lVert w\rVert$. Then the corridor width is $2/\lVert w\rVert$, and minimising $\lVert w\rVert$ maximises it.</p>

<h3>Common misconceptions</h3>
<ul>
<li>"The SVM finds the hyperplane with zero training error." It finds the maximum-margin one; with overlapping classes it deliberately accepts some training error.</li>
<li>"More support vectors means a better model." It usually means a smaller margin or a larger $C$, hence a more complex boundary; a large support-vector fraction often signals overfitting or a badly scaled kernel.</li>
<li>"The margin can be increased by scaling $w$." The functional margin can; the geometric margin cannot.</li>
<li>"SVMs cannot be used in high dimensions because of the curse of dimensionality." The margin bound does not involve $d$ at all — this is exactly the regime where they shine.</li>
<li>"The SVM outputs probabilities." It outputs a decision value; probabilities require a separate calibration step.</li>
</ul>
`,
  quiz: [
    {
      q: "Which of these is invariant when $(w,b)$ is replaced by $(kw,kb)$ for $k>0$?",
      options: ["The functional margin $\\hat{\\gamma}_i$", "The geometric margin $\\gamma_i$", "The value of $\\lVert w\\rVert$", "The bias $b$"],
      answer: 1,
      explain: "The functional margin is multiplied by $k$ and $\\lVert w\\rVert$ and $b$ both change, but the ratio $\\gamma_i=\\hat{\\gamma}_i/\\lVert w\\rVert$ is unchanged, because the hyperplane itself is unchanged.",
      level: "intermediate"
    },
    {
      q: "In canonical form, $\\min_i y_i(w^{T}x_i+b)=1$. What is the margin of the classifier?",
      options: ["$1/\\lVert w\\rVert$", "$2/\\lVert w\\rVert$", "$\\lVert w\\rVert$", "$\\lVert w\\rVert^{2}$"],
      answer: 0,
      explain: "The margin is the geometric distance from the boundary to the nearest point, $\\gamma=\\hat{\\gamma}/\\lVert w\\rVert=1/\\lVert w\\rVert$. The full width of the empty corridor is $2\\gamma=2/\\lVert w\\rVert$, which is the other common answer, but that is the width, not the margin.",
      level: "basic"
    },
    {
      q: "Which training points are support vectors of a hard-margin SVM?",
      options: ["Every point that is correctly classified", "The points with $\\alpha_i>0$, which satisfy $y_i(w^{T}x_i+b)=1$", "The points with the largest norm", "One point per class, chosen at random"],
      answer: 1,
      explain: "Complementary slackness forces $y_i(w^{T}x_i+b)=1$ whenever $\\alpha_i>0$, so support vectors lie exactly on the margin. Correctly classified points outside the margin have $\\alpha_i=0$ and no influence.",
      level: "basic"
    },
    {
      q: "The capacity bound for a hard-margin classifier with margin $\\gamma$ on data in a ball of radius $R$ is of order $R^{2}/\\gamma^{2}$. Why is this surprising and useful?",
      options: ["Because it grows with the number of features", "Because it does not involve the dimension $d$ at all", "Because it depends on the number of support vectors", "Because it requires the data to be normalised"],
      answer: 1,
      explain: "The bound contains no $d$, so a large margin controls capacity even in a very high-dimensional feature space. That is what legitimises kernel methods; the bound does not grow with the dimension.",
      level: "advanced"
    },
    {
      q: "A point has decision value $w^{T}x+b=8$ and label $y=+1$, with $\\lVert w\\rVert=5$. Its geometric margin is:",
      options: ["$8$", "$1.6$", "$5$", "$40$"],
      answer: 1,
      explain: "$\\gamma_i=y_i(w^{T}x_i+b)/\\lVert w\\rVert=1\\cdot8/5=1.6$. The value $8$ is the functional margin, which is scale-dependent.",
      level: "basic"
    },
    {
      q: "Which statement about the linear SVM is FALSE?",
      options: ["The optimisation problem is convex", "The solution is unique in $w$", "Training cost is linear in the number of samples $n$", "Prediction cost is proportional to the number of support vectors"],
      answer: 2,
      explain: "Training requires an $n\\times n$ kernel matrix and a quadratic program, so the cost is $O(n^{2})$ to $O(n^{3})$, not linear. Convexity, uniqueness of $w$ and prediction cost $O(n_{SV}d)$ are all true.",
      level: "intermediate"
    },
    {
      q: "For the hyperplane $w=(3,4)$, $b=-6$ and the point $x=(2,2)$, the signed distance to the hyperplane is:",
      options: ["$8$", "$1.6$", "$-1.6$", "$2$"],
      answer: 1,
      explain: "$w^{T}x+b=3(2)+4(2)-6=8$ and $\\lVert w\\rVert=\\sqrt{9+16}=5$, so the signed distance is $8/5=1.6$. The value $8$ is the unscaled decision value.",
      level: "intermediate"
    },
    {
      q: "What does the dual form of the SVM make possible that the primal form does not?",
      options: ["Faster matrix multiplication", "Replacing the inner product by a kernel $K(x_i,x_j)$", "Removing the need for a bias term", "Guaranteeing zero training error"],
      answer: 1,
      explain: "The dual depends on the data only through inner products $x_i^{T}x_j$, so those can be replaced by any valid kernel, giving a non-linear classifier while the optimisation stays convex. The bias term remains necessary.",
      level: "intermediate"
    }
  ],
  formulas: [
    { name: "Hyperplane decision rule", tex: "f(x)=\\mathrm{sign}(w^{T}x+b)", vars: "w = normal vector, b = offset, x = input vector", when: "Any linear binary classifier; the sign of the affine function gives the label.", topic: "m2-12" },
    { name: "Signed distance to a hyperplane", tex: "r=\\frac{w^{T}x_0+b}{\\lVert w\\rVert}", vars: "x_0 = query point, w = normal, b = offset", when: "Computing the margin of a point, or the geometric margin of a classifier.", topic: "m2-12" },
    { name: "Functional and geometric margin", tex: "\\hat{\\gamma}_i=y_i(w^{T}x_i+b),\\qquad \\gamma_i=\\frac{\\hat{\\gamma}_i}{\\lVert w\\rVert}", vars: "y_i = label in {-1,+1}, x_i = input, w, b = hyperplane parameters", when: "Functional margin is scale-dependent; geometric margin is the true distance and the quantity to maximise.", topic: "m2-12" },
    { name: "Maximum-margin primal problem", tex: "\\min_{w,b}\\ \\tfrac12\\lVert w\\rVert^{2}\\quad\\text{subject to}\\quad y_i(w^{T}x_i+b)\\ge1", vars: "n = number of examples, y_i = label, x_i = input", when: "Hard-margin case: strictly separable data. Convex QP with a unique optimal w.", topic: "m2-12" },
    { name: "Margin capacity bound", tex: "\\mathrm{VCdim}\\le\\frac{R^{2}}{\\gamma^{2}}+1", vars: "R = radius of the ball containing the data, gamma = geometric margin", when: "Justifying why a large margin generalises; the bound does not involve the dimension d.", topic: "m2-12" },
    { name: "Dual-form decision rule", tex: "f(x)=\\mathrm{sign}\\Big(\\sum_{i\\in\\mathcal{S}}\\alpha_iy_i\\,x_i^{T}x+b\\Big)", vars: "alpha_i = dual multipliers, S = set of support vectors, b = offset", when: "Prediction from a trained SVM; replacing the inner product by K(x_i,x) gives a kernel SVM.", topic: "m2-12" }
  ]
},
{
  id: "m2-13",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Soft-Margin SVM — Complete Mathematical Derivation",
  subtitle: "Slack variables, the C-weighted primal, every KKT condition, and the box-constrained dual",
  order: 13,
  summary: "Full derivation of the soft-margin SVM: slack variables, the C-weighted primal, the Lagrangian with both multiplier sets, all four KKT groups, and the dual with 0 <= alpha <= C.",
  tags: ["svm", "soft margin", "slack variables", "kkt", "duality", "regularisation"],
  viz: "svm-margin",
  body: String.raw`<p class="lead">The hard-margin SVM is a beautiful idea with a fatal practical flaw: it assumes the two classes can be separated perfectly, and real data almost never obliges. The soft margin repairs this by letting individual points break the rule at a price, controlled by a single constant $C$. This page derives that model from the primal problem to the dual, writes out every KKT condition, and shows exactly what $C$ does to the solution.</p>

<h2>Conceptual Foundation</h2>

<h3>Why the hard margin fails</h3>
<p>Recall the hard-margin primal: minimise $\tfrac12\lVert w\rVert^{2}$ subject to $y_i(w^{T}x_i+b)\ge1$ for every $i$. It has three distinct failure modes, and they are worth separating because they have different remedies.</p>
<p><strong>Overlapping classes.</strong> If a point of class $+1$ sits inside the region occupied by class $-1$, no hyperplane can put it on the correct side, so the constraint set is empty and the quadratic program is <em>infeasible</em>. There is no solution at all, not merely a bad one. Overlap of this kind is the norm whenever the features do not contain enough information to determine the label, which is almost always.</p>
<p><strong>Label noise.</strong> A single mislabelled example is enough. The constraint attached to that one point is unsatisfiable, and the program dies — the entire training run produces nothing, even though the other $n-1$ points may be beautifully separable.</p>
<p><strong>Outliers and margin collapse.</strong> Even when the data <em>is</em> separable, one point placed just inside the boundary of the other class can force the corridor to collapse. Suppose the classes are otherwise far apart, but a single $+1$ point lies very close to the $-1$ cluster. To satisfy $y_i(w^{T}x_i+b)\ge1$ for that point, the hyperplane must move until it is nearly touching it, and $\lVert w\rVert$ becomes enormous, so the margin $2/\lVert w\rVert$ becomes tiny. The classifier then fits the training data perfectly and generalises terribly — the classic signature of overfitting to a single observation.</p>
<p>The common structure of all three failures is that the hard margin treats every training point as inviolable, including the ones that are wrong. The soft margin replaces the inviolable constraint with a penalised one.</p>

<h3>The slack variable</h3>
<p>For each example introduce a non-negative <em>slack variable</em> $\xi_i\ge0$ and relax the margin constraint to</p>
$$y_i\,(w^{T}x_i+b)\ \ge\ 1-\xi_i .$$
<p>The slack measures by how much the margin requirement is missed. At the optimum the slack always takes the smallest value that satisfies the constraint, that is</p>
$$\xi_i=\max\big(0,\ 1-y_i(w^{T}x_i+b)\big),$$
<p>which gives three regimes that you should be able to draw from memory:</p>
<ul>
<li>$\xi_i=0$: the point is on the margin or beyond it, on the correct side. No violation.</li>
<li>$0\lt \xi_i\lt 1$: the point is inside the margin but still on the correct side of the boundary. Its decision value satisfies $0\lt y_if(x_i)\lt 1$.</li>
<li>$\xi_i\ge1$: the point is on the boundary ($\xi_i=1$) or on the wrong side ($\xi_i\gt 1$). It is a training error.</li>
</ul>
<p>The quantity $\sum_i\xi_i$ is therefore an upper bound on the number of training errors — every misclassified point contributes at least $1$ — and a measure of how deeply the margin is invaded.</p>

<h3>The soft-margin primal problem</h3>
<p>We want the margin as wide as possible (small $\lVert w\rVert$) and the total violation as small as possible (small $\sum_i\xi_i$). These pull in opposite directions, so we combine them with a weight:</p>
$$\begin{aligned}
\min_{w,\,b,\,\xi}\quad & \tfrac12\,w^{T}w+C\sum_{i=1}^{n}\xi_i \\
\text{subject to}\quad & y_i\,(w^{T}x_i+b)\ \ge\ 1-\xi_i, & i=1,\dots,n,\\
& \xi_i\ \ge\ 0, & i=1,\dots,n .
\end{aligned}$$
<p>The constant $C\gt 0$ is the exchange rate between the two goals: one unit of total slack is worth $C$ units of $\tfrac12\lVert w\rVert^{2}$. Equivalently, and this is the form most implementations optimise, substitute $\xi_i=\max(0,1-y_if(x_i))$ to obtain the unconstrained problem</p>
$$\min_{w,\,b}\ \ \tfrac12\,w^{T}w+C\sum_{i=1}^{n}\max\big(0,\,1-y_i(w^{T}x_i+b)\big),$$
<p>which is L2-regularised minimisation of the <em>hinge loss</em>. The hinge loss is zero once a point is correctly classified and beyond the margin, and grows linearly for points inside it — it does not keep growing for very wrong points the way squared error does, which is precisely why outliers cannot dominate the fit.</p>

<h3>What $C$ means</h3>
<p>Three equivalent readings, all worth knowing.</p>
<p><strong>As a price.</strong> $C$ is the price in objective units of allowing one unit of total margin violation. Large $C$ means violations are expensive, so the model accepts a narrow margin to avoid them; small $C$ means violations are cheap, so the model buys a wide margin by tolerating many.</p>
<p><strong>As a bound on the multipliers.</strong> In the dual, $C$ becomes a hard upper bound, $0\le\alpha_i\le C$. No single training point can carry a multiplier larger than $C$, so no single point can dominate $w=\sum_i\alpha_iy_ix_i$. Large $C$ allows one point to exert unlimited influence; small $C$ caps every point's influence.</p>
<p><strong>As an inverse regularisation strength.</strong> The objective $\tfrac12\lVert w\rVert^{2}+C\sum\xi_i$ is the same as $\tfrac{1}{2C}\lVert w\rVert^{2}+\sum\xi_i$, so $C$ plays the role of $1/\lambda$ where $\lambda$ is a ridge-type penalty. Small $C$ is strong regularisation, large $C$ is weak regularisation.</p>

<h3>Support vectors in the soft-margin case</h3>
<p>Three categories of point appear, and the multiplier tells you which you are looking at. Points with $\alpha_i=0$ are correctly classified, outside the margin, and irrelevant to the solution. Points with $0\lt \alpha_i\lt C$ lie exactly on the margin, $y_if(x_i)=1$; these are the <em>free support vectors</em>, and they are the ones that pin the hyperplane down. Points with $\alpha_i=C$ are the <em>bounded support vectors</em>: they are on the margin or inside it, possibly misclassified, and their multipliers have been clipped by the box constraint. The full justification of this taxonomy is the complementary slackness analysis below.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$n$, $d$</td><td>number of examples, number of features</td></tr>
<tr><td>$x_i$, $y_i\in\{-1,+1\}$</td><td>inputs and labels</td></tr>
<tr><td>$w$, $b$</td><td>normal and offset of the hyperplane</td></tr>
<tr><td>$\xi_i\ge0$</td><td>slack of example $i$</td></tr>
<tr><td>$C\gt 0$</td><td>penalty on slack, the box bound on $\alpha_i$</td></tr>
<tr><td>$\alpha_i\ge0$</td><td>Lagrange multiplier of the margin constraint</td></tr>
<tr><td>$\mu_i\ge0$</td><td>Lagrange multiplier of the non-negativity constraint $\xi_i\ge0$</td></tr>
<tr><td>$f(x)=w^{T}x+b$</td><td>decision value (not yet signed)</td></tr>
</tbody>
</table>

<h3>Step 1 — the Lagrangian</h3>
<p>Attach a multiplier $\alpha_i\ge0$ to each margin constraint and $\mu_i\ge0$ to each slack non-negativity constraint:</p>
$$\begin{aligned}
\mathcal{L}(w,b,\xi,\alpha,\mu)
={}&\tfrac12 w^{T}w+C\sum_{i=1}^{n}\xi_i
-\sum_{i=1}^{n}\alpha_i\Big[y_i(w^{T}x_i+b)-1+\xi_i\Big]
-\sum_{i=1}^{n}\mu_i\,\xi_i .
\end{aligned}$$
<p>Note the sign convention: constraints written as $g_i\le0$ enter with a minus sign, so we moved everything to the left, $1-y_i(w^{T}x_i+b)-\xi_i\le0$, and the multiplier is subtracted. The Lagrange dual function is $g(\alpha,\mu)=\inf_{w,b,\xi}\mathcal{L}$, and the dual problem maximises it.</p>

<h3>Step 2 — the KKT conditions, in full</h3>
<p>Because the primal is convex, the constraints are affine, and a strictly feasible point exists, the KKT conditions are necessary and sufficient for optimality. There are four groups.</p>

<h3>KKT group 1 — primal feasibility</h3>
$$y_i\,(w^{T}x_i+b)-1+\xi_i\ \ge\ 0,\qquad \xi_i\ \ge\ 0,\qquad i=1,\dots,n .$$
<p>These just say the solution must obey the original constraints. The first is the relaxed margin requirement; the second forbids negative slack, which would let a point "earn" a reward for violating the margin.</p>

<h3>KKT group 2 — dual feasibility</h3>
$$\alpha_i\ \ge\ 0,\qquad \mu_i\ \ge\ 0,\qquad i=1,\dots,n .$$
<p>Multipliers of inequality constraints must be non-negative. This is where the sign convention pays off: had we written the constraints the other way round, this group would read $\alpha_i\le0$, and every later statement about the box constraint would flip.</p>

<h3>KKT group 3 — stationarity</h3>
<p>The gradient of $\mathcal{L}$ must vanish with respect to every primal variable. Differentiate term by term.</p>
<p>With respect to $w$: the term $\tfrac12w^{T}w$ gives $w$, the term $-\sum_i\alpha_i y_i w^{T}x_i$ gives $-\sum_i\alpha_i y_i x_i$, and nothing else depends on $w$. Hence</p>
$$\frac{\partial\mathcal{L}}{\partial w}=w-\sum_{i=1}^{n}\alpha_i y_i x_i=0
\quad\Longrightarrow\quad
\boxed{\,w=\sum_{i=1}^{n}\alpha_i y_i x_i\,}$$
<p>With respect to $b$: only $-\sum_i\alpha_i y_i b$ depends on $b$, so</p>
$$\frac{\partial\mathcal{L}}{\partial b}=-\sum_{i=1}^{n}\alpha_i y_i=0
\quad\Longrightarrow\quad
\sum_{i=1}^{n}\alpha_i y_i=0 .$$
<p>With respect to each $\xi_i$: the terms are $+C\xi_i$, $-\alpha_i\xi_i$ and $-\mu_i\xi_i$, so</p>
$$\frac{\partial\mathcal{L}}{\partial\xi_i}=C-\alpha_i-\mu_i=0
\quad\Longrightarrow\quad
\alpha_i+\mu_i=C .$$
<p>Since $\mu_i\ge0$, the last equation immediately gives $\alpha_i\le C$. Together with $\alpha_i\ge0$ this is the <em>box constraint</em> $0\le\alpha_i\le C$: the soft-margin dual is the hard-margin dual with a ceiling on the multipliers.</p>

<h3>KKT group 4 — complementary slackness</h3>
$$\alpha_i\Big[y_i(w^{T}x_i+b)-1+\xi_i\Big]=0,\qquad \mu_i\,\xi_i=0,\qquad i=1,\dots,n .$$
<p>Each multiplier may be non-zero only if its constraint is tight. These two equations carry all the interpretative content of the model, and we read them out below.</p>

<h3>Strong duality and Slater's condition</h3>
<p>Strong duality says the optimal primal value equals the optimal dual value, so no duality gap exists. Slater's condition is a sufficient criterion: for a convex problem, if there is a point that satisfies all <em>inequality</em> constraints strictly (strictly feasible), then strong duality holds and the KKT conditions are both necessary and sufficient. Here every constraint is affine, and the point $w=0$, $b=0$, $\xi_i=2$ for all $i$ satisfies $y_i(0)-1+2=1\gt 0$ and $\xi_i=2\gt 0$ strictly. So Slater holds for every $C\gt 0$: no duality gap, and any $(\alpha,\mu)$ satisfying the KKT conditions together with the corresponding $(w,b,\xi)$ is a global optimum. The objective is also strictly convex in $w$ alone, so the optimal $w$ is unique even though $b$ may not be.</p>

<h3>Step 3 — deriving the dual by substitution</h3>
<p>Now eliminate the primal variables from $\mathcal{L}$ using stationarity. Start from $\mathcal{L}$ and use $C=\alpha_i+\mu_i$ in the slack terms:</p>
$$\begin{aligned}
\mathcal{L}
={}&\tfrac12 w^{T}w+\sum_{i=1}^{n}C\xi_i
-\sum_{i=1}^{n}\alpha_i y_i w^{T}x_i-\sum_{i=1}^{n}\alpha_i y_i b
+\sum_{i=1}^{n}\alpha_i-\sum_{i=1}^{n}\alpha_i\xi_i-\sum_{i=1}^{n}\mu_i\xi_i .
\end{aligned}$$
<p>Group the $\xi$ terms: $\sum_i\big(C-\alpha_i-\mu_i\big)\xi_i=\sum_i 0\cdot\xi_i=0$, which vanishes by stationarity. Group the $b$ terms: $-b\sum_i\alpha_iy_i=0$ because $\sum_i\alpha_iy_i=0$. Group the $w$ terms:</p>
$$\tfrac12w^{T}w-\sum_{i=1}^{n}\alpha_i y_i\,w^{T}x_i
=\tfrac12w^{T}w-w^{T}\Big(\sum_{i=1}^{n}\alpha_i y_i x_i\Big)
=\tfrac12w^{T}w-w^{T}w
=-\tfrac12w^{T}w ,$$
<p>where the middle step uses $w=\sum_i\alpha_iy_ix_i$ to replace the sum inside the bracket, and the last step collects $\tfrac12-1=-\tfrac12$. What remains is</p>
$$\mathcal{L}=\sum_{i=1}^{n}\alpha_i-\tfrac12 w^{T}w
=\sum_{i=1}^{n}\alpha_i-\tfrac12\sum_{i=1}^{n}\sum_{j=1}^{n}\alpha_i\alpha_j y_i y_j\,x_i^{T}x_j ,$$
<p>because $w^{T}w=\big(\sum_i\alpha_iy_ix_i\big)^{T}\big(\sum_j\alpha_jy_jx_j\big)=\sum_i\sum_j\alpha_i\alpha_jy_iy_jx_i^{T}x_j$. This expression no longer contains $w$, $b$ or $\xi$; it is a function of $\alpha$ alone, so the dual is</p>
$$\begin{aligned}
\max_{\alpha}\quad & \sum_{i=1}^{n}\alpha_i-\tfrac12\sum_{i=1}^{n}\sum_{j=1}^{n}\alpha_i\alpha_j y_i y_j\,x_i^{T}x_j \\
\text{subject to}\quad & \sum_{i=1}^{n}\alpha_i y_i=0,\\
& 0\le\alpha_i\le C,\qquad i=1,\dots,n .
\end{aligned}$$
<p>Compare with the hard-margin dual: the objective is identical and the equality constraint is identical; the only change is the upper bound $\alpha_i\le C$. As $C\to\infty$ the soft margin becomes the hard margin, provided the data is separable. This is a concave maximisation over a convex polytope, so it is a well-posed quadratic program, and solving it in $n$ variables is far preferable to solving the primal in $d+1$ variables when $d$ is large.</p>

<h3>Reading the complementary slackness conditions</h3>
<p><strong>$\alpha_i=0$.</strong> Then $y_i(w^{T}x_i+b)-1+\xi_i\ge0$ need not be tight, and since the model pays $C\xi_i$ for slack it will set $\xi_i=0$, giving $y_if(x_i)\ge1$. The point is correctly classified, outside the margin, and does not appear in $w=\sum_i\alpha_iy_ix_i$. Delete it and nothing changes.</p>
<p><strong>$0\lt \alpha_i\lt C$.</strong> Since $\alpha_i\gt 0$, the margin constraint is tight: $y_i(w^{T}x_i+b)-1+\xi_i=0$. Since $\alpha_i\lt C$, stationarity gives $\mu_i=C-\alpha_i\gt 0$, so $\mu_i\xi_i=0$ forces $\xi_i=0$. Therefore $y_if(x_i)=1$ exactly: the point sits precisely on the margin. These are the free support vectors, and they are the ones from which $b$ is read off.</p>
<p><strong>$\alpha_i=C$.</strong> Now $\mu_i=0$, so $\mu_i\xi_i=0$ imposes no restriction and $\xi_i$ may be positive. From the tight constraint, $y_if(x_i)=1-\xi_i\le1$. The point is on the margin ($\xi_i=0$), inside it ($0\lt \xi_i\lt 1$), on the boundary ($\xi_i=1$) or misclassified ($\xi_i\gt 1$). It is a bounded support vector: it contributes to $w$, but its influence has been capped by $C$, which is exactly the mechanism that stops a single outlier from dragging the hyperplane.</p>
<div class="callout warn"><p class="c-title">Pitfall</p><p>$\alpha_i=C$ does <em>not</em> by itself mean the point is misclassified. It means the point is not strictly outside the margin. A point exactly on the margin with $\alpha_i=C$ has $\xi_i=0$ and is classified correctly; only $\xi_i\gt 1$ is an actual training error. Check $\xi_i$, not $\alpha_i$, before claiming an error.</p></div>

<h3>Recovering the offset $b$</h3>
<p>Take any free support vector, one with $0\lt \alpha_i\lt C$. For it $\xi_i=0$ and $y_i(w^{T}x_i+b)=1$, so multiplying by $y_i$ (recall $y_i^{2}=1$) gives $w^{T}x_i+b=y_i$, hence</p>
$$b=y_i-w^{T}x_i .$$
<p>In floating-point practice, average this over all free support vectors for stability. If no free support vector exists — which happens when $C$ is small enough that every support vector is at the bound — then $b$ is only determined up to an interval: every $\alpha_i=0$ point requires $y_if(x_i)\ge1$ and every $\alpha_i=C$ point requires $y_if(x_i)\le1$, and any $b$ in the resulting range gives the same optimal objective. Solvers return the midpoint of that interval.</p>

<h3>The classifier</h3>
$$f(x)=\mathrm{sign}\Big(\sum_{i:\,\alpha_i\gt 0}\alpha_i y_i\,x_i^{T}x+b\Big),$$
<p>the same functional form as the hard-margin case, but now the sum can include points inside the margin and on the wrong side, with their influence capped at $C$.</p>

<h3>How $C$ changes the solution</h3>
<table class="tbl">
<thead><tr><th>$C$</th><th>$\sum_i\alpha_i$ and margin</th><th>Support vectors</th><th>Behaviour</th></tr></thead>
<tbody>
<tr><td>$\to\infty$</td><td>unbounded multipliers, hard margin</td><td>few, all free if separable</td><td>equivalent to the hard margin when the data separates</td></tr>
<tr><td>large</td><td>narrow margin, small total slack</td><td>few, mostly free</td><td>low bias, high variance; follows outliers</td></tr>
<tr><td>moderate</td><td>balance</td><td>mix of free and bounded</td><td>usually the cross-validated choice</td></tr>
<tr><td>small</td><td>wide margin, large total slack</td><td>many, mostly at the bound</td><td>high bias, low variance; smooth, conservative boundary</td></tr>
<tr><td>$\to0$</td><td>$w\to0$, all $\alpha_i$ at the bound</td><td>all points</td><td>degenerates to predicting the majority class</td></tr>
</tbody>
</table>
<p>The bias-variance reading: $C$ is the inverse of a regularisation strength. Large $C$ means little regularisation, so the model has high variance and low bias and will chase individual points, including noise. Small $C$ means strong regularisation, so the model has high bias and low variance and produces a smoother, wider-margin boundary that may underfit. The number of support vectors is a useful diagnostic: as $C$ decreases, the fraction of points that are support vectors rises, and a model in which nearly every point is a support vector is heavily regularised.</p>

<h3>Limitations of the formulation</h3>
<p>The penalty is linear in the slack, so a handful of gross outliers still contribute linearly to the objective; the squared-hinge variant penalises them quadratically instead. A single $C$ for both classes assumes the classes deserve equal treatment, which fails under imbalance; separate $C_+$ and $C_-$ are the standard fix. And the dual requires an $n\times n$ kernel matrix, so memory remains the binding constraint for large $n$.</p>

<h2>Algorithm and Working</h2>
<h3>Overview</h3>
<p>The dual is a box-constrained quadratic program with one linear equality constraint. General-purpose QP solvers work but are wasteful; the standard approach is SMO, which holds all multipliers fixed except two, solves the resulting one-dimensional problem in closed form, and clips the result into the box. Choosing the pair so that $\alpha_iy_i$ move in opposite directions keeps $\sum_i\alpha_iy_i=0$ exactly satisfied after every update, so the equality constraint never has to be enforced numerically.</p>

<h3>Steps</h3>
<div class="steps"><ol>
<li>Standardise the features and form $K_{ij}=y_iy_jx_i^{T}x_j$ (or $y_iy_jK(x_i,x_j)$).</li>
<li>Initialise $\alpha=0$, $b=0$.</li>
<li>Compute the error $E_i=\sum_j\alpha_jy_jK_{ij}+b-y_i$ for the pair you intend to update.</li>
<li>Select two multipliers that violate the KKT conditions; the maximal-violating-pair heuristic converges fastest.</li>
<li>Compute the box limits $L$ and $H$ for the pair from the equality constraint, then update the second multiplier by $\alpha_j\leftarrow\alpha_j-y_j(E_i-E_j)/\eta$ with $\eta=2K_{ij}-K_{ii}-K_{jj}$, and clip into $[L,H]$.</li>
<li>Update the first multiplier from the equality constraint, then update $b$ from whichever multiplier is free, or from the midpoint of both estimates.</li>
<li>Repeat until every multiplier satisfies the KKT conditions within tolerance.</li>
</ol></div>

<h3>Pseudocode</h3>
<pre><code class="lang-text">INPUT : X, y in {-1,+1}, C, kernel, tol
OUTPUT: alpha in [0,C]^n, b

1  K[i][j] = y[i]*y[j]*kernel(X[i], X[j])
2  alpha = 0 ; b = 0
3  repeat
4      for each i that violates the KKT conditions by more than tol:
5          pick j != i  (maximal violation of |E_i - E_j| preferred)
6          L, H = box limits implied by  alpha[i]*y[i] + alpha[j]*y[j] = const
7          if L == H: continue
8          eta = 2*K[i][j] - K[i][i] - K[j][j]
9          alpha[j] = clip( alpha[j] - y[j]*(E_i - E_j)/eta, L, H )
10         alpha[i] = alpha[i] + y[i]*y[j]*(alpha_old[j] - alpha[j])
11         update b using any multiplier strictly inside (0, C)
12 until no multiplier violates the KKT conditions by more than tol
13 w = sum_i alpha[i]*y[i]*X[i]          # linear kernel only</code></pre>

<h3>Complexity</h3>
<p>Forming the kernel matrix costs $O(n^{2}d)$ and storing it $O(n^{2})$. Each SMO step costs $O(n)$ to update the error cache, and the number of steps grows empirically faster than $n$ but slower than $n^{2}$; the worst case is $O(n^{3})$. Prediction costs $O(n_{SV}d)$ per query, and the model stores the support vectors, so its size is $O(n_{SV}d)$.</p>

<h3>Hyperparameters</h3>
<p>$C$ on a logarithmic grid (typically from $10^{-3}$ to $10^{3}$ relative to the scale of the kernel), the kernel and its bandwidth, and per-class weights when the classes are imbalanced. Tune $C$ jointly with the kernel parameters by cross-validation; a coarse grid search on the log scale followed by a refinement is standard.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Handles non-separable data, label noise and outliers, which the hard margin cannot.</li>
<li>Still a convex quadratic program: unique optimal $w$, no local minima, deterministic output.</li>
<li>One interpretable regularisation knob whose effect on margin width and support-vector count is easy to reason about.</li>
<li>The box constraint bounds each point's influence, giving robustness that the hard margin lacks.</li>
<li>Kernels apply unchanged; only the kernel matrix changes.</li>
</ul>
<h3>Disadvantages and limitations</h3>
<ul>
<li>Two hyperparameters to tune when a kernel is used, and the result is sensitive to both.</li>
<li>Linear penalty on slack means extreme outliers still contribute; squared hinge or a trimmed loss may be preferable.</li>
<li>$O(n^{2})$ memory limits it to moderate sample sizes.</li>
<li>No probability output, and no principled way to handle missing values.</li>
<li>Class imbalance requires explicit weights, otherwise the majority class dominates the slack budget.</li>
</ul>
<h3>When to use it</h3>
<p>Use the soft margin whenever the data is real, which is always. Use a large $C$ when you believe the labels are clean and the overlap is small, and a small $C$ when the data is noisy or the classes overlap heavily. If the data is genuinely separable and noise-free — rare outside textbooks — the soft margin with a large $C$ reproduces the hard-margin answer, so there is no reason to prefer the hard-margin solver in practice.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — slacks and objective value for a given $(w,b)$</p>
<p><strong>Given.</strong> Five one-dimensional points with labels: $x_1=1$, $x_2=2$, $x_3=3.5$ (all $y=+1$) and $x_4=3$, $x_5=4$ (both $y=-1$). The candidate solution $w=-1$, $b=3$, and the penalty $C=1$.</p>
<p><strong>Find.</strong> The slack of each point, the total slack, the value of the soft-margin objective, and which points are margin violators.</p>
<p><strong>Formula.</strong> $\xi_i=\max\big(0,\,1-y_i(wx_i+b)\big)$ and $J=\tfrac12w^{2}+C\sum_i\xi_i$.</p>
<p><strong>Step 1.</strong> Decision values $f_i=wx_i+b=-x_i+3$: $f_1=-1+3=2$; $f_2=-2+3=1$; $f_3=-3.5+3=-0.5$; $f_4=-3+3=0$; $f_5=-4+3=-1$.</p>
<p><strong>Step 2.</strong> Signed margins $y_if_i$: $+1(2)=2$; $+1(1)=1$; $+1(-0.5)=-0.5$; $-1(0)=0$; $-1(-1)=1$.</p>
<p><strong>Step 3.</strong> Slacks $\xi_i=\max(0,1-y_if_i)$: $1-2=-1\to0$; $1-1=0\to0$; $1-(-0.5)=1.5$; $1-0=1$; $1-1=0\to0$. So $\xi=(0,\,0,\,1.5,\,1,\,0)$ and $\sum_i\xi_i=2.5$.</p>
<p><strong>Step 4.</strong> Objective: $\tfrac12(-1)^{2}+1\cdot 2.5=0.5+2.5=3.0$.</p>
<p><strong>Answer.</strong> $\sum_i\xi_i=2.5$ and $J=3.0$. The two violators are $x_3=3.5$, which has $y_if=-0.5\lt 0$ and is therefore misclassified with $\xi_3=1.5\gt 1$, and $x_4=3$, which sits exactly on the boundary with $y_if=0$ and $\xi_4=1$. The other three satisfy the margin: $x_1$ comfortably ($y_if=2$), and $x_2$ and $x_5$ exactly ($y_if=1$, so $\xi=0$). The margin of this hyperplane is $2/\lvert w\rvert=2/1=2$, and the corridor of width $2$ around the boundary contains $x_3$ and $x_4$, which is why their slacks are positive.</p>
<p class="p-note"><strong>Common mistake.</strong> Using $\xi_i=\max(0,1-y_if_i)$ but forgetting that a point with $y_if_i\lt 0$ (misclassified) has $\xi_i\gt 1$, not $\xi_i=1$. The slack counts the distance <em>past</em> the boundary, not merely the fact of being wrong.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — the full soft-margin solution at $C=1$, verified by KKT</p>
<p><strong>Given.</strong> The same five points: $x=(1,\,2,\,3.5,\,3,\,4)$ with $y=(+1,\,+1,\,+1,\,-1,\,-1)$, and $C=1$.</p>
<p><strong>Find.</strong> The optimal $\alpha$, $w$, $b$, the slacks, and verify strong duality.</p>
<p><strong>Formula.</strong> $w=\sum_i\alpha_iy_ix_i$, $\sum_i\alpha_iy_i=0$, $0\le\alpha_i\le1$, $b=y_i-w^{T}x_i$ for a free support vector.</p>
<p><strong>Step 1 — identify the active set.</strong> The classes interleave ($+1$ at $3.5$ but $-1$ at $3$), so no hyperplane separates them and at least two slacks must be positive. The two points that must be violated are $x_3=3.5$ and $x_4=3$; both therefore have $\alpha_i=C=1$. The point $x_1=1$ lies deep inside the $+$ region and is comfortably outside the margin, so $\alpha_1=0$. That leaves the two points at the edge of their clusters, $x_2=2$ (label $+1$) and $x_5=4$ (label $-1$), which are expected to lie exactly on the margin and so to have multipliers strictly inside the box: $0\lt \alpha_2\lt 1$ and $0\lt \alpha_5\lt 1$. Write $\alpha_2=a$ and $\alpha_5=c$.</p>
<p><strong>Step 2 — solve the equality constraint.</strong> $\sum_i\alpha_iy_i=a(+1)+1(+1)+1(-1)+c(-1)=a+1-1-c=a-c=0$, so $a=c$.</p>
<p><strong>Step 3 — solve for $w$.</strong> $w=\sum_i\alpha_iy_ix_i=a(2)+1(3.5)+1(-1)(3)+a(-1)(4)=2a+3.5-3-4a=0.5-2a$.</p>
<p><strong>Step 4 — impose the margin condition on the free support vectors.</strong> For $x_2=2$ with $y=+1$ and $\xi=0$: $w(2)+b=1$. For $x_5=4$ with $y=-1$ and $\xi=0$: $-(4w+b)=1$, i.e. $4w+b=-1$. Subtracting the two equations: $(2w+b)-(4w+b)=1-(-1)$, so $-2w=2$ and $w=-1$. Then from $2(-1)+b=1$ we get $b=3$.</p>
<p><strong>Step 5 — back out $a$.</strong> From $0.5-2a=w=-1$: $-2a=-1.5$, so $a=0.75$. Hence $\alpha=(0,\ 0.75,\ 1,\ 1,\ 0.75)$, and indeed $0\lt 0.75\lt 1$, consistent with the free-support-vector assumption.</p>
<p><strong>Step 6 — slacks and objective.</strong> From Problem 1, $\xi=(0,0,1.5,1,0)$ and $\sum\xi=2.5$. Primal value: $\tfrac12(1)+1(2.5)=3.0$.</p>
<p><strong>Step 7 — dual value.</strong> $\sum_i\alpha_i=0+0.75+1+1+0.75=3.5$. Next compute $\sum_i\sum_j\alpha_i\alpha_jy_iy_jx_ix_j$ over the four non-zero multipliers. The squares contribute $0.75^{2}(2^{2})+1^{2}(3.5^{2})+1^{2}(3^{2})+0.75^{2}(4^{2})=0.5625(4)+12.25+9+0.5625(16)=2.25+12.25+9+9=32.5$. The cross terms, using $\alpha_i\alpha_jy_iy_jx_ix_j$ for each unordered pair, doubled: pairs $(2,3)$: $0.75\cdot1\cdot(+1)(+1)(2)(3.5)=5.25$; $(2,4)$: $0.75\cdot1\cdot(+1)(-1)(2)(3)=-4.5$; $(2,5)$: $0.75\cdot0.75\cdot(+1)(-1)(2)(4)=-4.5$; $(3,4)$: $1\cdot1\cdot(+1)(-1)(3.5)(3)=-10.5$; $(3,5)$: $1\cdot0.75\cdot(+1)(-1)(3.5)(4)=-10.5$; $(4,5)$: $1\cdot0.75\cdot(-1)(-1)(3)(4)=9$. Sum of cross terms $=-15.75$, doubled $=-31.5$. Total $\sum\sum=32.5-31.5=1.0$. Dual value: $3.5-\tfrac12(1.0)=3.0$.</p>
<p><strong>Answer.</strong> $\alpha=(0,\,0.75,\,1,\,1,\,0.75)$, $w=-1$, $b=3$, $\xi=(0,0,1.5,1,0)$, primal $=3.0$, dual $=3.0$. Primal equals dual, confirming strong duality, and the multipliers respect the box $[0,1]$. The support vectors are $x=2,\,3.5,\,3,\,4$ (four of the five points); two of them, $x=3.5$ and $x=3$, are bounded at $\alpha_i=C=1$ and both are margin violators.</p>
<p class="p-note"><strong>Common mistake.</strong> Assuming every support vector lies on the margin and then solving for $b$ from a point with $\alpha_i=C$. That point generally has $\xi_i\gt 0$, so $y_if(x_i)=1-\xi_i\ne1$ and the recovered $b$ is wrong. Always use a <em>free</em> support vector, $0\lt \alpha_i\lt C$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — the same data at two values of $C$, and what changes</p>
<p><strong>Given.</strong> A separable set: $x=(1,\,2,\,3.5,\,5,\,6)$ with $y=(-1,\,-1,\,+1,\,+1,\,+1)$.</p>
<p><strong>Find.</strong> The optimal solution at $C=1$ and at $C=0.3$, and the resulting margins.</p>
<p><strong>Formula.</strong> The dual objective $\sum_i\alpha_i-\tfrac12\sum_i\sum_j\alpha_i\alpha_jy_iy_jx_ix_j$, with $0\le\alpha_i\le C$ and $\sum_i\alpha_iy_i=0$.</p>
<p><strong>Step 1 — case $C=1$.</strong> The data is separable, so for large enough $C$ the soft margin reproduces the hard margin: only the two points adjacent to the gap, $x=2$ ($y=-1$) and $x=3.5$ ($y=+1$), carry multipliers. Let them both be $a$. Then $\sum_i\alpha_iy_i=-a+a=0$ is automatic, and $w=\sum_i\alpha_iy_ix_i=a(-1)(2)+a(+1)(3.5)=-2a+3.5a=1.5a$.</p>
<p><strong>Step 2 — margin conditions at $C=1$.</strong> Both points lie on the margin with $\xi=0$: $w(2)+b=-1$ and $w(3.5)+b=1$. Subtracting: $1.5w=2$, so $w=4/3$. Then $b=-1-2(4/3)=-1-8/3=-11/3$. From $1.5a=4/3$ we get $a=8/9\approx0.889$, which is inside the box $(0,1)$ — consistent.</p>
<p><strong>Step 3 — check the other points at $C=1$.</strong> $f(x)=-x\cdot$... with $w=4/3$, $b=-11/3$: $f(1)=4/3-11/3=-7/3$, so $y_1f=(-1)(-7/3)=7/3\ge1$; $f(5)=20/3-11/3=3$, so $y_4f=3\ge1$; $f(6)=24/3-11/3=13/3$, so $y_5f=13/3\ge1$. All satisfy the margin, so their multipliers are zero. Objective: $\tfrac12(16/9)=8/9\approx0.889$ with no slack. Margin $=2/(4/3)=1.5$.</p>
<p><strong>Step 4 — case $C=0.3$.</strong> Now the two multipliers above cannot exceed $0.3$, so the solution must find other ways to satisfy the margin conditions: more points become support vectors and some slack is accepted. Claim: $\alpha=(1/80,\ 0.3,\ 0.3,\ 1/80,\ 0)$, i.e. $(0.0125,\,0.3,\,0.3,\,0.0125,\,0)$.</p>
<p><strong>Step 5 — verify the constraint and $w$.</strong> $\sum_i\alpha_iy_i=0.0125(-1)+0.3(-1)+0.3(+1)+0.0125(+1)=-0.0125-0.3+0.3+0.0125=0$. And $w=\sum_i\alpha_iy_ix_i=0.0125(-1)(1)+0.3(-1)(2)+0.3(+1)(3.5)+0.0125(+1)(5)=-0.0125-0.6+1.05+0.0625=0.5$.</p>
<p><strong>Step 6 — offset from the free support vector.</strong> $x_1=1$ has $\alpha=0.0125$, strictly inside $(0,\,0.3)$, so it is free and lies on the margin with $y=-1$: $w(1)+b=-1$, hence $b=-1-0.5=-1.5$.</p>
<p><strong>Step 7 — slacks at $C=0.3$.</strong> $f(1)=0.5-1.5=-1$, $y_1f=1$, $\xi_1=0$. $f(2)=1-1.5=-0.5$, $y_2f=0.5$, $\xi_2=0.5$. $f(3.5)=1.75-1.5=0.25$, $y_3f=0.25$, $\xi_3=0.75$. $f(5)=2.5-1.5=1$, $y_4f=1$, $\xi_4=0$. $f(6)=3-1.5=1.5$, $y_5f=1.5$, $\xi_5=0$. So $\sum\xi=1.25$.</p>
<p><strong>Step 8 — objective at $C=0.3$.</strong> $\tfrac12(0.5)^{2}+0.3(1.25)=0.125+0.375=0.5$. Margin $=2/0.5=4$.</p>
<p><strong>Answer.</strong> At $C=1$: $w=4/3$, $b=-11/3$, margin $1.5$, two support vectors, zero slack, objective $8/9\approx0.889$. At $C=0.3$: $w=0.5$, $b=-1.5$, margin $4$, four support vectors (two of them bounded at $C$), total slack $1.25$, objective $0.5$. Lowering $C$ widened the margin from $1.5$ to $4$ and bought that width by accepting two margin violations — the model became more conservative and more heavily regularised.</p>
<p class="p-note"><strong>Common mistake.</strong> Expecting the objective value to decrease when $C$ decreases and concluding that the smaller-$C$ model is "better". The two objective values are not comparable: $C$ changes the objective function itself, not just the point at which it is optimised. Only $C$ fixed and cross-validated error compared across $C$ mean anything.</p>
</div>

<div class="problem">
<p class="p-title">Problem 4 (advanced) — complete KKT audit of the $C=1$ solution</p>
<p><strong>Given.</strong> The solution of Problem 2: $\alpha=(0,\,0.75,\,1,\,1,\,0.75)$, $w=-1$, $b=3$, $\xi=(0,0,1.5,1,0)$, $C=1$, on $x=(1,2,3.5,3,4)$, $y=(+1,+1,+1,-1,-1)$.</p>
<p><strong>Find.</strong> Verify all four KKT groups and compute $\mu_i$.</p>
<p><strong>Formula.</strong> $\mu_i=C-\alpha_i$; complementary slackness $\alpha_i[y_if(x_i)-1+\xi_i]=0$ and $\mu_i\xi_i=0$.</p>
<p><strong>Step 1 — primal feasibility.</strong> $y_if(x_i)-1+\xi_i$ must be $\ge0$: for $i=1$, $2-1+0=1\ge0$; $i=2$, $1-1+0=0\ge0$; $i=3$, $-0.5-1+1.5=0\ge0$; $i=4$, $0-1+1=0\ge0$; $i=5$, $1-1+0=0\ge0$. All slacks are $\ge0$. Satisfied.</p>
<p><strong>Step 2 — dual feasibility.</strong> $\alpha=(0,0.75,1,1,0.75)$, all in $[0,1]$. $\mu_i=C-\alpha_i=(1,\,0.25,\,0,\,0,\,0.25)$, all $\ge0$. Satisfied.</p>
<p><strong>Step 3 — stationarity.</strong> $w$: $\sum_i\alpha_iy_ix_i=0(1)+0.75(2)+1(3.5)+1(-3)+0.75(-4)=0+1.5+3.5-3-3=-1=w$. Correct. Sum: $0+0.75+1-1-0.75=0$. Correct. And $C-\alpha_i-\mu_i=0$ for each $i$ by construction.</p>
<p><strong>Step 4 — complementary slackness, first family.</strong> $\alpha_i[y_if-1+\xi_i]$: $i=1$: $0\cdot1=0$; $i=2$: $0.75\cdot0=0$; $i=3$: $1\cdot0=0$; $i=4$: $1\cdot0=0$; $i=5$: $0.75\cdot0=0$. All zero. Satisfied.</p>
<p><strong>Step 5 — complementary slackness, second family.</strong> $\mu_i\xi_i$: $1\cdot0=0$; $0.25\cdot0=0$; $0\cdot1.5=0$; $0\cdot1=0$; $0.25\cdot0=0$. All zero. Satisfied.</p>
<p><strong>Answer.</strong> Every one of the four KKT groups holds, with $\mu=(1,\,0.25,\,0,\,0,\,0.25)$. The pattern also illustrates the taxonomy: $i=1$ has $\alpha=0$, $\mu\gt 0$, $\xi=0$, $yf=2\gt 1$ (irrelevant point); $i=2,5$ have $0\lt \alpha\lt C$, $\mu\gt 0$, $\xi=0$, $yf=1$ (free support vectors, on the margin); $i=3,4$ have $\alpha=C$, $\mu=0$, $\xi\gt 0$ (bounded support vectors, violating the margin).</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting that $\mu_i$ exists at all and treating $C$ as a bare upper bound. The bound comes from $\mu_i\ge0$ via $\alpha_i+\mu_i=C$; without $\mu_i$ the dual would have no box and the soft margin would collapse back to the hard margin, which is infeasible on this data.</p>
</div>

<h2>Python Implementation</h2>
<h3>From scratch: the dual solved by sequential minimal optimisation</h3>
<p>The code below solves the dual directly, enforcing the box $[0,C]$ and the equality constraint by construction. Requires only numpy and scikit-learn.</p>
<pre><code class="lang-python">import numpy as np
from sklearn.svm import SVC

def smo(X, y, C, tol=1e-7, max_passes=30, seed=0):
    n = X.shape[0]
    K = X @ X.T                       # linear kernel matrix
    alpha = np.zeros(n)
    b = 0.0
    rng = np.random.default_rng(seed)
    passes = 0
    while passes &lt; max_passes:
        changed = 0
        for i in range(n):
            Ei = (alpha * y) @ K[:, i] + b - y[i]
            if not ((y[i]*Ei &lt; -tol and alpha[i] &lt; C) or
                    (y[i]*Ei &gt; tol and alpha[i] &gt; 0)):
                continue
            j = rng.choice([k for k in range(n) if k != i])
            Ej = (alpha * y) @ K[:, j] + b - y[j]
            ai, aj = alpha[i], alpha[j]
            if y[i] != y[j]:
                L, H = max(0.0, aj - ai), min(C, C + aj - ai)
            else:
                L, H = max(0.0, ai + aj - C), min(C, ai + aj)
            if L &gt;= H:
                continue
            eta = 2.0*K[i, j] - K[i, i] - K[j, j]
            if eta &gt;= 0:
                continue
            alpha[j] = min(H, max(L, aj - y[j]*(Ei - Ej)/eta))
            if abs(alpha[j] - aj) &lt; 1e-8:
                continue
            alpha[i] = ai + y[i]*y[j]*(aj - alpha[j])
            b1 = b - Ei - y[i]*(alpha[i]-ai)*K[i, i] - y[j]*(alpha[j]-aj)*K[i, j]
            b2 = b - Ej - y[i]*(alpha[i]-ai)*K[i, j] - y[j]*(alpha[j]-aj)*K[j, j]
            if 0 &lt; alpha[i] &lt; C:
                b = b1
            elif 0 &lt; alpha[j] &lt; C:
                b = b2
            else:
                b = 0.5*(b1 + b2)
            changed += 1
        passes = passes + 1 if changed == 0 else 0
    return alpha, (alpha*y) @ X, b

def report(X, y, C):
    X = np.asarray(X, float); y = np.asarray(y, float)
    a, w, b = smo(X, y, C)
    f = X @ w + b
    xi = np.maximum(0.0, 1.0 - y*f)
    print("C =", C)
    print("  alpha =", np.round(a, 6))
    print("  w =", np.round(w, 6), " b =", round(b, 6))
    print("  y*f =", np.round(y*f, 6), " xi =", np.round(xi, 6))
    print("  primal =", round(0.5*w@w + C*xi.sum(), 6),
          " dual =", round(a.sum() - 0.5*((a*y)@X)@((a*y)@X), 6))
    print("  n_SV =", int((a &gt; 1e-8).sum()), " n_at_C =", int((a &gt;= C - 1e-8).sum()))

X = np.array([[1.0], [2.0], [3.5], [3.0], [4.0]])
y = np.array([1.0, 1.0, 1.0, -1.0, -1.0])
report(X, y, 1.0)

X2 = np.array([[1.0], [2.0], [3.5], [5.0], [6.0]])
y2 = np.array([-1.0, -1.0, 1.0, 1.0, 1.0])
for C in (1.0, 0.3):
    report(X2, y2, C)

clf = SVC(kernel="linear", C=1.0).fit(X, y)
print("sklearn: w =", np.round(clf.coef_[0], 6), " b =", round(clf.intercept_[0], 6),
      " dual_coef =", np.round(clf.dual_coef_[0], 6), " SV idx =", clf.support_)</code></pre>
<p>The KKT test in the inner loop is the practical form of groups 3 and 4: a multiplier is eligible for an update when the point is on the wrong side of the margin while still below the box ceiling ($y_iE_i\lt -tol$ and $\alpha_i\lt C$), or inside the margin while above zero. The pair limits $L,H$ encode the equality constraint for the two-variable sub-problem, and the <code>eta</code> term is the curvature of the dual along that direction. Running it prints</p>
<pre><code class="lang-text">C = 1.0
  alpha = [0.   0.75 1.   1.   0.75]
  w = [-1.]  b = 3.0
  y*f = [ 2.   1.  -0.5  0.   1. ]  xi = [0.  0.  1.5 1.  0. ]
  primal = 3.0  dual = 3.0
  n_SV = 4  n_at_C = 2
C = 1.0
  alpha = [0.       0.888889 0.888889 0.       0.      ]
  w = [1.333333]  b = -3.666667
  y*f = [2.333333 1.       1.       3.       4.333333]  xi = [0. 0. 0. 0. 0.]
  primal = 0.888889  dual = 0.888889
  n_SV = 2  n_at_C = 0
C = 0.3
  alpha = [0.0125 0.3    0.3    0.0125 0.    ]
  w = [0.5]  b = -1.5
  y*f = [1.   0.5  0.25 1.   1.5 ]  xi = [0.   0.5  0.75 0.   0.  ]
  primal = 0.5  dual = 0.5
  n_SV = 4  n_at_C = 2
sklearn: w = [-1.]  b = 3.0  dual_coef = [-1.   -0.75  0.75  1.  ]  SV idx = [3 4 1 2]</code></pre>
<p>Every number matches the hand computations of Problems 2 and 3: $\alpha=(0,0.75,1,1,0.75)$ with $w=-1$, $b=3$ and primal equal to dual at $3.0$; $8/9\approx0.889$ at $C=1$ on the separable set; and $0.5$ with $\xi=(0,0.5,0.75,0,0)$ at $C=0.3$. <code>primal == dual</code> is the numerical signature of strong duality and a converged solve — if the two differ, the solver has not converged. <code>n_at_C</code> counts the bounded support vectors. The scikit-learn <code>dual_coef_</code> prints $\alpha_iy_i$, which is why the signs alternate; its magnitudes agree with our $\alpha$.</p>

<h3>With scikit-learn</h3>
<pre><code class="lang-python">import numpy as np
from sklearn.svm import SVC
from sklearn.model_selection import GridSearchCV, StratifiedKFold
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

X = np.array([[1.0], [2.0], [3.5], [3.0], [4.0]])
y = np.array([1, 1, 1, -1, -1])

for C in (0.1, 1.0, 100.0):
    clf = SVC(kernel="linear", C=C).fit(X, y)
    w = clf.coef_[0]
    print(f"C={C:6.1f}  w={np.round(w,4)}  b={clf.intercept_[0]:.4f} "
          f"margin={2/np.linalg.norm(w):.4f}  n_SV={len(clf.support_)} "
          f"alpha*y={np.round(clf.dual_coef_[0],4)}")

pipe = make_pipeline(StandardScaler(), SVC(kernel="rbf"))
grid = GridSearchCV(pipe, {"svc__C": [0.01, 0.1, 1, 10, 100],
                           "svc__gamma": [0.01, 0.1, 1, 10]},
                    cv=StratifiedKFold(2), scoring="accuracy")
grid.fit(X, y)
print("best params:", grid.best_params_)</code></pre>
<p>The loop shows the $C$ effect directly: at $C=0.1$ the margin is very wide ($13.33$) and all four support vectors sit at the box ceiling; at $C=1$ the margin has narrowed to $2$ and two of the four multipliers are interior; at $C=100$ the boundary is unchanged but two multipliers are pinned at $100$, the new ceiling. <code>dual_coef_</code> holds $\alpha_iy_i$, so a magnitude equal to $C$ identifies a bounded support vector, which is exactly what the $C=100$ line shows. The grid search block is the standard recipe: scale, then search $C$ and the RBF bandwidth jointly on a log grid. With only five points the cross-validated choice is not meaningful — use it on real data, not on this toy set.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Aspect</th><th>Hard-margin SVM</th><th>Soft-margin SVM</th><th>Logistic regression</th></tr></thead>
<tbody>
<tr><td>Feasibility</td><td>requires strict separability</td><td>always feasible</td><td>always feasible</td></tr>
<tr><td>Constraints</td><td>$y_if(x_i)\ge1$</td><td>$y_if(x_i)\ge1-\xi_i$, $\xi_i\ge0$</td><td>none</td></tr>
<tr><td>Dual box</td><td>$\alpha_i\ge0$ only</td><td>$0\le\alpha_i\le C$</td><td>no dual in the usual form</td></tr>
<tr><td>Loss</td><td>0-1 on the margin (hard)</td><td>hinge</td><td>log loss</td></tr>
<tr><td>Outlier sensitivity</td><td>very high</td><td>controlled by $C$</td><td>moderate, unbounded influence</td></tr>
<tr><td>Support vectors</td><td>all on the margin</td><td>on or inside the margin</td><td>every point contributes</td></tr>
<tr><td>Output</td><td>decision value</td><td>decision value</td><td>probability</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q: Why is the hard margin infeasible for overlapping classes?</strong> Because the constraints $y_i(w^{T}x_i+b)\ge1$ cannot all hold simultaneously; the feasible set is empty, so the program has no solution.</p>
<p><strong>Q: What is $\xi_i$ and what does $\xi_i\gt 1$ mean?</strong> The amount by which example $i$ misses the margin, $\xi_i=\max(0,1-y_if(x_i))$. $\xi_i\gt 1$ means $y_if(x_i)\lt 0$, that is, the point is misclassified.</p>
<p><strong>Q: Where does the box constraint come from?</strong> From stationarity with respect to $\xi_i$: $C-\alpha_i-\mu_i=0$ with $\mu_i\ge0$ gives $\alpha_i\le C$.</p>
<p><strong>Q: Which points are support vectors?</strong> Those with $\alpha_i\gt 0$: free ones ($0\lt \alpha_i\lt C$, on the margin, $\xi_i=0$) and bounded ones ($\alpha_i=C$, on or inside the margin, $\xi_i\ge0$).</p>
<p><strong>Q: How is $b$ recovered?</strong> From a free support vector: $b=y_i-w^{T}x_i$, averaged over all free support vectors.</p>
<p><strong>Q: What happens as $C\to\infty$ and as $C\to0$?</strong> $C\to\infty$ recovers the hard margin when the data separates; $C\to0$ drives $w\to0$ and the model degenerates to predicting the majority class.</p>

<h3>Long-answer questions (outline)</h3>
<p><strong>1. Derive the soft-margin dual from the primal.</strong> Write the Lagrangian with $\alpha_i$ and $\mu_i$, list the four KKT groups, take the three stationarity derivatives, substitute to kill $\xi$, $b$ and $w$, and arrive at the box-constrained dual. Mention Slater's condition for strong duality.</p>
<p><strong>2. Interpret every KKT condition.</strong> Primal feasibility is the model; dual feasibility is the sign convention; stationarity gives the expansion of $w$, the balance of labels and the box; complementary slackness classifies points into non-support, free and bounded. Finish with the three-regime table.</p>
<p><strong>3. Discuss $C$ as a bias-variance control.</strong> Present the three readings (price, box bound, inverse regularisation), the observed effects on margin width and support-vector count, and the underfitting/overfitting failure modes at the extremes.</p>

<h3>Derivation-based question</h3>
<p><strong>Show that substituting stationarity into $\mathcal{L}$ leaves only $\alpha$.</strong> Use $C-\alpha_i-\mu_i=0$ to kill the $\xi$ terms, $\sum_i\alpha_iy_i=0$ to kill the $b$ term, and $w=\sum_i\alpha_iy_ix_i$ to turn $-\sum_i\alpha_iy_iw^{T}x_i$ into $-w^{T}w$, giving $\mathcal{L}=\sum_i\alpha_i-\tfrac12w^{T}w$.</p>

<h3>Common misconceptions</h3>
<ul>
<li>"$\alpha_i=C$ means the point is misclassified." It means the point is not strictly outside the margin; misclassification requires $\xi_i\gt 1$.</li>
<li>"A larger $C$ is always better because it fits the training data better." Larger $C$ means less regularisation and more variance.</li>
<li>"The soft margin has no unique solution." $w$ is unique because the objective is strictly convex in $w$; only $b$ can be non-unique, and only when no free support vector exists.</li>
<li>"The soft margin violates the margin constraint deliberately." It does not violate anything: the constraint is relaxed by $\xi_i$, and the slack is paid for in the objective.</li>
<li>"$C$ and the kernel bandwidth are independent." They interact strongly; tuning one at a time gives a worse model than a joint grid search.</li>
</ul>
`,
  quiz: [
    {
      q: "What is the slack variable $\\xi_i$ of a soft-margin SVM?",
      options: ["The distance of point $i$ from the decision boundary", "The amount by which point $i$ misses the margin, $\\max(0,1-y_if(x_i))$", "The Lagrange multiplier of constraint $i$", "The upper bound on $\\alpha_i$"],
      answer: 1,
      explain: "$\\xi_i=\\max(0,1-y_i(w^{T}x_i+b))$ measures the shortfall in the margin requirement. It is zero for points on or beyond the margin and grows as points intrude.",
      level: "basic"
    },
    {
      q: "Where does the constraint $\\alpha_i\\le C$ in the soft-margin dual come from?",
      options: ["From primal feasibility", "From complementary slackness", "From stationarity in $\\xi_i$: $C-\\alpha_i-\\mu_i=0$ with $\\mu_i\\ge0$", "It is assumed, not derived"],
      answer: 2,
      explain: "Differentiating the Lagrangian with respect to $\\xi_i$ gives $C-\\alpha_i-\\mu_i=0$. Since $\\mu_i\\ge0$ is required by dual feasibility, $\\alpha_i\\le C$. The box therefore follows from the multiplier attached to $\\xi_i\\ge0$.",
      level: "advanced"
    },
    {
      q: "A training point has $\\alpha_i=C$ at the optimum. What can you conclude?",
      options: ["It is definitely misclassified", "It lies on or inside the margin, so $y_if(x_i)=1-\\xi_i\\le1$", "It is irrelevant to the solution", "It is definitely correctly classified and outside the margin"],
      answer: 1,
      explain: "$\\alpha_i=C$ forces $\\mu_i=0$, so complementary slackness $\\mu_i\\xi_i=0$ places no restriction on $\\xi_i$; the margin constraint is tight, giving $y_if=1-\\xi_i\\le1$. Misclassification needs $\\xi_i>1$, which is not implied.",
      level: "advanced"
    },
    {
      q: "As $C$ is decreased, what typically happens?",
      options: ["The margin narrows and fewer points become support vectors", "The margin widens and more points become support vectors", "Nothing changes; $C$ only affects the solver", "Training error always decreases"],
      answer: 1,
      explain: "Small $C$ makes slack cheap, so the model buys a wider margin by tolerating more violations. That is stronger regularisation: higher bias, lower variance, and more points at the box ceiling.",
      level: "intermediate"
    },
    {
      q: "Which KKT condition identifies the support vectors?",
      options: ["Primal feasibility", "Dual feasibility $\\alpha_i\\ge0$", "Complementary slackness $\\alpha_i[y_if(x_i)-1+\\xi_i]=0$", "Stationarity $\\sum_i\\alpha_iy_i=0$"],
      answer: 2,
      explain: "If $\\alpha_i>0$ the bracket must vanish, which ties the point to the margin; if $\\alpha_i=0$ the point is free to sit outside it. That is exactly the support-vector criterion.",
      level: "intermediate"
    },
    {
      q: "To recover $b$ from a soft-margin solution, which point should you use?",
      options: ["Any point with $\\alpha_i=0$", "Any support vector, including those with $\\alpha_i=C$", "A free support vector with $0<\\alpha_i<C$", "The point with the largest slack"],
      answer: 2,
      explain: "A free support vector has $\\xi_i=0$ and $y_if(x_i)=1$, so $b=y_i-w^{T}x_i$ exactly. A bounded support vector generally has $\\xi_i>0$ and $y_if=1-\\xi_i\\ne1$, so it gives the wrong $b$.",
      level: "intermediate"
    },
    {
      q: "A point has $y_if(x_i)=-0.5$. Its slack is:",
      options: ["$0$", "$0.5$", "$1$", "$1.5$"],
      answer: 3,
      explain: "$\\xi_i=\\max(0,1-(-0.5))=1.5$. Because the point is on the wrong side of the boundary, its slack exceeds one; slack equal to one would mean it sits exactly on the boundary.",
      level: "basic"
    },
    {
      q: "Which statement guarantees strong duality for the soft-margin SVM?",
      options: ["Slater's condition, satisfied because a strictly feasible point exists", "The data being linearly separable", "The kernel being positive semi-definite", "The value of $C$ being large"],
      answer: 0,
      explain: "The problem is convex with affine constraints and a strictly feasible point (for example $w=0$, $b=0$, $\\xi_i=2$), so Slater's condition holds and there is no duality gap for any $C>0$. Separability is irrelevant to the soft margin.",
      level: "advanced"
    }
  ],
  formulas: [
    { name: "Soft-margin primal problem", tex: "\\min_{w,b,\\xi}\\ \\tfrac12\\lVert w\\rVert^{2}+C\\sum_{i=1}^{n}\\xi_i\\quad\\text{s.t.}\\ y_i(w^{T}x_i+b)\\ge1-\\xi_i,\\ \\xi_i\\ge0", vars: "C = slack penalty, xi_i = slack of example i, n = number of examples", when: "Any non-separable or noisy binary problem; the standard SVM formulation.", topic: "m2-13" },
    { name: "Slack variable", tex: "\\xi_i=\\max\\big(0,\\ 1-y_i(w^{T}x_i+b)\\big)", vars: "y_i = label, w, b = hyperplane, xi_i = margin shortfall", when: "Quantifying margin violations; xi_i > 1 means the point is misclassified.", topic: "m2-13" },
    { name: "Soft-margin Lagrangian", tex: "\\mathcal{L}=\\tfrac12\\lVert w\\rVert^{2}+C\\sum_i\\xi_i-\\sum_i\\alpha_i[y_i(w^{T}x_i+b)-1+\\xi_i]-\\sum_i\\mu_i\\xi_i", vars: "alpha_i >= 0 and mu_i >= 0 are Lagrange multipliers", when: "The starting point of the KKT analysis and of the dual derivation.", topic: "m2-13" },
    { name: "Stationarity conditions", tex: "w=\\sum_{i=1}^{n}\\alpha_iy_ix_i,\\qquad \\sum_{i=1}^{n}\\alpha_iy_i=0,\\qquad \\alpha_i+\\mu_i=C", vars: "alpha_i, mu_i = multipliers; the third equation gives the box constraint", when: "Eliminating the primal variables; the last one yields 0 <= alpha_i <= C.", topic: "m2-13" },
    { name: "Soft-margin dual", tex: "\\max_{\\alpha}\\ \\sum_{i=1}^{n}\\alpha_i-\\tfrac12\\sum_{i,j}\\alpha_i\\alpha_jy_iy_jx_i^{T}x_j\\quad\\text{s.t.}\\ \\sum_i\\alpha_iy_i=0,\\ 0\\le\\alpha_i\\le C", vars: "alpha = dual variables, C = box ceiling, n = number of examples", when: "The problem actually solved in practice, by SMO or another decomposition method.", topic: "m2-13" },
    { name: "Offset from a free support vector", tex: "b=y_i-w^{T}x_i,\\qquad 0<\\alpha_i<C", vars: "i = index of a free support vector", when: "Recovering b after solving the dual; average over all free support vectors for stability.", topic: "m2-13" }
  ]
},
{
  id: "m2-14",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Hard-Margin SVM — Complete Mathematical Derivation",
  subtitle: "From the projection formula to the dual, complementary slackness and the support-vector expansion",
  order: 14,
  summary: "Full derivation of the hard-margin SVM: canonical form, the distance to a hyperplane, the maximum-margin primal, stationarity, the dual by substitution, and recovery of b.",
  tags: ["svm", "hard margin", "dual", "lagrangian", "kkt", "canonical form"],
  viz: "svm-margin",
  body: String.raw`<p class="lead">This page derives the hard-margin support vector machine from nothing: from the geometry of a hyperplane, through the scale-fixing argument that turns a ratio into a quadratic program, through the Lagrangian, to the dual whose solution is the sparse expansion $f(x)=\sum_i\alpha_iy_ix_i^{T}x+b$. Every algebraic step is written out, and every step is checked against a numerical example.</p>

<h2>Conceptual Foundation</h2>

<h3>Separating hyperplanes</h3>
<p>A binary classifier that is linear in the inputs has the form</p>
$$f(x)=\mathrm{sign}\big(w^{T}x+b\big),\qquad w\in\mathbb{R}^{d},\ b\in\mathbb{R}.$$
<p>The set $\{x:w^{T}x+b=0\}$ is the decision boundary. It is a hyperplane: an affine subspace of dimension $d-1$, with $w$ as its normal vector. The training data $\{(x_i,y_i)\}_{i=1}^{n}$ with $y_i\in\{-1,+1\}$ is <em>linearly separable</em> if there is some $(w,b)$ for which $y_i(w^{T}x_i+b)\gt 0$ for every $i$ — every point strictly on its correct side.</p>
<p>When the data is separable there are infinitely many such hyperplanes: perturb $(w,b)$ slightly and separation survives, because every $y_i(w^{T}x_i+b)$ is strictly positive and there is room to move. The set of all separating hyperplanes is an open region in parameter space. So the question is not "can we separate?" but "which of the infinitely many separating hyperplanes should we pick?".</p>

<h3>Why the choice matters</h3>
<p>Two hyperplanes can both separate the training data perfectly and behave completely differently on new data. A hyperplane that passes very close to a training point of one class will flip the label of any test point that happens to land in that narrow gap; a hyperplane that runs down the middle of the widest empty band between the classes will not. The distance from the boundary to the nearest training point is the <em>margin</em>, and the maximum-margin hyperplane is the one that maximises it. This is not a heuristic: the margin appears explicitly in the capacity bound $\mathrm{VCdim}\le R^{2}/\gamma^{2}+1$, so a larger margin means a smaller hypothesis class and a tighter guarantee on test error, independently of the dimension.</p>

<h3>Canonical form: why we may fix the scale</h3>
<p>The pair $(w,b)$ and the pair $(kw,kb)$ with $k\gt 0$ define the same hyperplane, because the equations $w^{T}x+b=0$ and $kw^{T}x+kb=0$ have the same solution set. This is a one-parameter family of descriptions of a single geometric object, and it must be quotiented out before the problem can have a unique answer.</p>
<p>Define the functional margin of example $i$ as $\hat{\gamma}_i=y_i(w^{T}x_i+b)$ and the margin of the classifier as $\hat{\gamma}=\min_i\hat{\gamma}_i$. Under $(w,b)\mapsto(kw,kb)$ with $k\gt 0$, every $\hat{\gamma}_i$ is multiplied by $k$, so $\hat{\gamma}$ is not a property of the hyperplane at all. The geometric margin</p>
$$\gamma_i=\frac{\hat{\gamma}_i}{\lVert w\rVert}=\frac{y_i(w^{T}x_i+b)}{\lVert w\rVert},\qquad \gamma=\min_i\gamma_i,$$
<p>is invariant: $\hat{\gamma}_i(kw,kb)/\lVert kw\rVert=k\hat{\gamma}_i/(k\lVert w\rVert)=\gamma_i$. Only $\gamma$ has geometric meaning.</p>
<p>Now fix the scale by demanding $\hat{\gamma}=1$, that is, $\min_i y_i(w^{T}x_i+b)=1$. This is always achievable for a separable set: take any separating $(w,b)$ with $\hat{\gamma}\gt 0$ and divide by $\hat{\gamma}$. In this <em>canonical form</em> the margin is $\gamma=1/\lVert w\rVert$, and the requirement "correctly classified with margin at least $\gamma$" becomes the linear inequality $y_i(w^{T}x_i+b)\ge1$. Fixing the scale has converted a scale-free ratio into a clean constraint set.</p>

<h3>Margin geometry from the projection</h3>
<p>The geometric margin of a point is its perpendicular distance to the hyperplane, so the whole problem rests on the distance formula. Let $x_0$ be any point and $x_p$ its orthogonal projection onto $\{x:w^{T}x+b=0\}$. The displacement $x_0-x_p$ must be orthogonal to the hyperplane, hence parallel to $w$, so $x_0-x_p=t\,w/\lVert w\rVert$ for a scalar $t$ — which is the signed distance, positive on the side $w$ points to. Substituting $x_0=x_p+t\,w/\lVert w\rVert$ into the plane equation gives $w^{T}x_0+b=t\lVert w\rVert$, so $t=(w^{T}x_0+b)/\lVert w\rVert$. The full derivation, done twice — once geometrically and once by constrained minimisation with a Lagrange multiplier — is in the Mathematical Foundation section below.</p>

<h3>The maximum-margin problem</h3>
<p>Maximising the geometric margin means maximising $1/\lVert w\rVert$, subject to every point being correctly classified with margin at least that much:</p>
$$\begin{aligned}
\max_{w,\,b}\quad & \frac{1}{\lVert w\rVert}\\
\text{subject to}\quad & y_i\,(w^{T}x_i+b)\ \ge\ 1,\qquad i=1,\dots,n .
\end{aligned}$$
<p>Because $1/\lVert w\rVert$ decreases as $\lVert w\rVert$ grows, this is equivalent to minimising $\lVert w\rVert$, which is equivalent to minimising $\tfrac12\lVert w\rVert^{2}$ — the square and the $\tfrac12$ are both strictly increasing transformations of $\lVert w\rVert\ge0$ and do not move the argmin, while the $\tfrac12$ makes the derivative equal to $w$ rather than $2w$. The result is</p>
$$\min_{w,b}\ \tfrac12 w^{T}w\quad\text{subject to}\quad y_i(w^{T}x_i+b)\ge1,\ i=1,\dots,n,$$
<p>a convex quadratic objective over a polyhedron. Its optimum is global and, because the objective is strictly convex, $w$ is unique.</p>

<h3>Support vectors</h3>
<p>The constraints that hold with equality at the optimum — $y_i(w^{T}x_i+b)=1$ — are the active ones, and their points are the support vectors. Everything about the SVM follows from the fact that, in the canonical form, the solution is determined by these few points and no others: the optimal $w$ is a non-negative combination of the support vectors, all other multipliers vanish, and the margin is pinned by the support vectors on both sides.</p>

<h3>Why the dual</h3>
<p>Three reasons. The dual has $n$ variables instead of $d+1$, which is preferable when $d$ is large. The data enter the dual only through the inner products $x_i^{T}x_j$, which is the door to kernels. And the dual exposes the multipliers $\alpha_i$, which are exactly the quantities that identify support vectors and quantify each point's influence. The rest of this page is that derivation.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$n$, $d$</td><td>number of examples, number of features</td></tr>
<tr><td>$x_i\in\mathbb{R}^{d}$</td><td>input vector of example $i$</td></tr>
<tr><td>$y_i\in\{-1,+1\}$</td><td>label of example $i$</td></tr>
<tr><td>$w$, $b$</td><td>normal and offset of the hyperplane</td></tr>
<tr><td>$\hat{\gamma}_i$, $\gamma_i$</td><td>functional and geometric margin of example $i$</td></tr>
<tr><td>$\alpha_i\ge0$</td><td>Lagrange multiplier of constraint $i$</td></tr>
<tr><td>$\mathcal{S}$</td><td>the set of support vectors, $\{i:\alpha_i\gt 0\}$</td></tr>
</tbody>
</table>

<h3>Step 1 — the distance from a point to a hyperplane</h3>
<p><strong>Derivation A, geometric.</strong> Let $x_p$ be the orthogonal projection of $x_0$ onto $H=\{x:w^{T}x+b=0\}$, and let $r$ be the signed distance, so that $x_0=x_p+r\,\dfrac{w}{\lVert w\rVert}$. Apply the plane equation to $x_0$:</p>
$$\begin{aligned}
w^{T}x_0+b
&=w^{T}\Big(x_p+r\frac{w}{\lVert w\rVert}\Big)+b\\
&=\big(w^{T}x_p+b\big)+r\,\frac{w^{T}w}{\lVert w\rVert}\\
&=0+r\,\frac{\lVert w\rVert^{2}}{\lVert w\rVert}\\
&=r\,\lVert w\rVert .
\end{aligned}$$
<p>Hence $r=\dfrac{w^{T}x_0+b}{\lVert w\rVert}$ and the (unsigned) distance is $\dfrac{\lvert w^{T}x_0+b\rvert}{\lVert w\rVert}$.</p>
<p><strong>Derivation B, by constrained minimisation.</strong> The distance is the solution of</p>
$$\min_{x_p}\ \tfrac12\lVert x_0-x_p\rVert^{2}\quad\text{subject to}\quad w^{T}x_p+b=0 .$$
<p>Form $\mathcal{L}(x_p,\lambda)=\tfrac12(x_0-x_p)^{T}(x_0-x_p)+\lambda(w^{T}x_p+b)$. Stationarity in $x_p$: $-(x_0-x_p)+\lambda w=0$, so $x_p=x_0-\lambda w$. Substitute into the constraint: $w^{T}(x_0-\lambda w)+b=0$, i.e. $w^{T}x_0+b=\lambda\lVert w\rVert^{2}$, so $\lambda=\dfrac{w^{T}x_0+b}{\lVert w\rVert^{2}}$. Then the distance is</p>
$$\lVert x_0-x_p\rVert=\lVert\lambda w\rVert=\lvert\lambda\rvert\,\lVert w\rVert=\frac{\lvert w^{T}x_0+b\rvert}{\lVert w\rVert^{2}}\cdot\lVert w\rVert=\frac{\lvert w^{T}x_0+b\rvert}{\lVert w\rVert}.$$
<p>Both routes agree. Multiplying by $y_i$ removes the absolute value when the point is correctly classified:</p>
$$\gamma_i=y_i\,\frac{w^{T}x_i+b}{\lVert w\rVert}=\frac{\hat{\gamma}_i}{\lVert w\rVert}\ \ge\ 0 .$$

<h3>Step 2 — the primal problem</h3>
<p>Maximising $\gamma=\min_i\gamma_i$ is, after fixing the canonical scale $\hat{\gamma}=1$, the problem</p>
$$\begin{aligned}
\max_{w,\,b}\quad & \frac{1}{\lVert w\rVert}\\
\text{subject to}\quad & y_i\,(w^{T}x_i+b)\ \ge\ 1,\qquad i=1,\dots,n .
\end{aligned}$$
<p>Since $\lVert w\rVert\gt 0$ and $z\mapsto1/z$ is strictly decreasing on $(0,\infty)$, this has the same optimal $(w,b)$ as</p>
$$\begin{aligned}
\min_{w,\,b}\quad & \lVert w\rVert\\
\text{subject to}\quad & y_i\,(w^{T}x_i+b)\ \ge\ 1,\qquad i=1,\dots,n,
\end{aligned}$$
<p>and since $z\mapsto z^{2}$ and $z\mapsto\tfrac12 z$ are both strictly increasing on $[0,\infty)$, the same optimal point again solves the quadratic program</p>
$$\begin{aligned}
\min_{w,\,b}\quad & \tfrac12\,w^{T}w\\
\text{subject to}\quad & y_i\,(w^{T}x_i+b)-1\ \ge\ 0,\qquad i=1,\dots,n .
\end{aligned}$$
<p>This is the hard-margin primal. The objective is strictly convex, the constraints are affine, and the feasible set is non-empty exactly when the data is strictly separable.</p>

<h3>Step 3 — the Lagrangian</h3>
<p>Attach a multiplier $\alpha_i\ge0$ to each of the $n$ constraints, written in the form $1-y_i(w^{T}x_i+b)\le0$ so that the multiplier is subtracted:</p>
$$\mathcal{L}(w,b,\alpha)=\tfrac12 w^{T}w-\sum_{i=1}^{n}\alpha_i\Big[y_i(w^{T}x_i+b)-1\Big].$$
<p>The dual function is $g(\alpha)=\inf_{w,b}\mathcal{L}(w,b,\alpha)$, and the dual problem is $\max_{\alpha\ge0}g(\alpha)$.</p>

<h3>Step 4 — stationarity</h3>
<p>Differentiate with respect to $w$. The first term gives $w$; the second gives $-\sum_i\alpha_iy_ix_i$ because $\partial(w^{T}x_i)/\partial w=x_i$. Setting the gradient to zero:</p>
$$\frac{\partial\mathcal{L}}{\partial w}=w-\sum_{i=1}^{n}\alpha_i y_i x_i=0\quad\Longrightarrow\quad w=\sum_{i=1}^{n}\alpha_i y_i x_i .$$
<p>This single equation is the most important line on the page: it says the optimal weight vector is a linear combination of the training inputs, with coefficients $\alpha_iy_i$, so any point with $\alpha_i=0$ has no influence whatsoever.</p>
<p>Differentiate with respect to the scalar $b$. Only $-\sum_i\alpha_iy_ib$ depends on $b$, so</p>
$$\frac{\partial\mathcal{L}}{\partial b}=-\sum_{i=1}^{n}\alpha_i y_i=0\quad\Longrightarrow\quad\sum_{i=1}^{n}\alpha_i y_i=0 .$$
<p>This says the multipliers of the two classes must balance: the total weight given to class $+1$ equals the total weight given to class $-1$.</p>

<h3>Step 5 — the dual, by substitution</h3>
<p>Now eliminate $w$ and $b$ from $\mathcal{L}$. Expand first:</p>
$$\mathcal{L}=\tfrac12 w^{T}w-\sum_{i=1}^{n}\alpha_i y_i\,w^{T}x_i-\sum_{i=1}^{n}\alpha_i y_i\,b+\sum_{i=1}^{n}\alpha_i .$$
<p><em>The $b$ term.</em> Factor out $b$: $-\sum_i\alpha_iy_ib=-b\sum_i\alpha_iy_i=-b\cdot0=0$.</p>
<p><em>The $w$ terms.</em> Recognise the sum as an inner product with $w$:</p>
$$\sum_{i=1}^{n}\alpha_i y_i\,w^{T}x_i=w^{T}\Big(\sum_{i=1}^{n}\alpha_i y_i x_i\Big)=w^{T}w=\lVert w\rVert^{2},$$
<p>where the middle equality substitutes $w=\sum_i\alpha_iy_ix_i$ for the bracketed factor. So</p>
$$\tfrac12 w^{T}w-\sum_{i=1}^{n}\alpha_i y_i\,w^{T}x_i=\tfrac12\lVert w\rVert^{2}-\lVert w\rVert^{2}=-\tfrac12\lVert w\rVert^{2}.$$
<p>Putting the pieces together,</p>
$$\mathcal{L}=\sum_{i=1}^{n}\alpha_i-\tfrac12\lVert w\rVert^{2}=\sum_{i=1}^{n}\alpha_i-\tfrac12\sum_{i=1}^{n}\sum_{j=1}^{n}\alpha_i\alpha_j y_i y_j\,x_i^{T}x_j ,$$
<p>because</p>
$$\lVert w\rVert^{2}=w^{T}w=\Big(\sum_{i=1}^{n}\alpha_i y_i x_i\Big)^{T}\Big(\sum_{j=1}^{n}\alpha_j y_j x_j\Big)=\sum_{i=1}^{n}\sum_{j=1}^{n}\alpha_i\alpha_j y_i y_j\,x_i^{T}x_j .$$
<p>No $w$ or $b$ remains, so $g(\alpha)$ equals this expression wherever the stationarity conditions hold (and $-\infty$ otherwise). The dual problem is therefore</p>
$$\begin{aligned}
\max_{\alpha}\quad & \sum_{i=1}^{n}\alpha_i-\tfrac12\sum_{i=1}^{n}\sum_{j=1}^{n}\alpha_i\alpha_j y_i y_j\,x_i^{T}x_j\\
\text{subject to}\quad & \sum_{i=1}^{n}\alpha_i y_i=0,\\
& \alpha_i\ \ge\ 0,\qquad i=1,\dots,n .
\end{aligned}$$
<p>In matrix form, with $Q_{ij}=y_iy_jx_i^{T}x_j$ and $\mathbf{1}$ the all-ones vector, it is $\max_\alpha \mathbf{1}^{T}\alpha-\tfrac12\alpha^{T}Q\alpha$ subject to $y^{T}\alpha=0$ and $\alpha\ge0$: a concave quadratic maximisation over a polyhedron.</p>

<h3>Step 6 — KKT conditions and strong duality</h3>
<p>The primal is convex with affine constraints. By Slater's condition — which here amounts to the existence of a point satisfying $y_i(w^{T}x_i+b)\gt 1$ for all $i$, guaranteed whenever the data is separable with a strict margin — strong duality holds and the KKT conditions are necessary and sufficient. They are:</p>
<h3>Primal feasibility</h3>
$$y_i\,(w^{T}x_i+b)-1\ \ge\ 0,\qquad i=1,\dots,n .$$
<h3>Dual feasibility</h3>
$$\alpha_i\ \ge\ 0,\qquad i=1,\dots,n .$$
<h3>Stationarity</h3>
$$w-\sum_{i=1}^{n}\alpha_i y_i x_i=0,\qquad \sum_{i=1}^{n}\alpha_i y_i=0 .$$
<h3>Complementary slackness</h3>
$$\alpha_i\Big[y_i\,(w^{T}x_i+b)-1\Big]=0,\qquad i=1,\dots,n .$$
<p>The last condition is the one that identifies support vectors. If $\alpha_i\gt 0$ then the bracket must vanish, so $y_i(w^{T}x_i+b)=1$: the point lies exactly on the margin. If $\alpha_i=0$ then $y_i(w^{T}x_i+b)\ge1$ with no requirement of equality: the point is outside the margin and contributes nothing. Note also the identity that follows from strong duality: at the optimum the dual value $\sum_i\alpha_i-\tfrac12\lVert w\rVert^{2}$ equals the primal value $\tfrac12\lVert w\rVert^{2}$, hence</p>
$$\sum_{i=1}^{n}\alpha_i=\lVert w\rVert^{2}.$$
<p>This is a useful numerical check on any solver output.</p>

<h3>Step 7 — the classifier in dual form</h3>
<p>Substituting $w=\sum_i\alpha_iy_ix_i$ into the decision function,</p>
$$f(x)=w^{T}x+b=\Big(\sum_{i=1}^{n}\alpha_i y_i x_i\Big)^{T}x+b=\sum_{i=1}^{n}\alpha_i y_i\,x_i^{T}x+b .$$
<p>By complementary slackness only the support vectors have $\alpha_i\gt 0$, so</p>
$$f(x)=\sum_{i\in\mathcal{S}}\alpha_i y_i\,x_i^{T}x+b,\qquad \mathcal{S}=\{i:\alpha_i\gt 0\}.$$
<p>The data appear only as inner products $x_i^{T}x$, and each support vector contributes a weighted similarity. Replacing $x_i^{T}x$ by a kernel $K(x_i,x)$ gives the kernel SVM with the identical optimisation problem.</p>

<h3>Step 8 — recovering $b$</h3>
<p>Take any support vector $s\in\mathcal{S}$. For it $y_s(w^{T}x_s+b)=1$; multiply by $y_s$ and use $y_s^{2}=1$ to get $w^{T}x_s+b=y_s$, hence</p>
$$b=y_s-w^{T}x_s=y_s-\sum_{i\in\mathcal{S}}\alpha_i y_i\,x_i^{T}x_s .$$
<p>Averaging over all support vectors reduces round-off error:</p>
$$b=\frac{1}{\lvert\mathcal{S}\rvert}\sum_{s\in\mathcal{S}}\Big(y_s-\sum_{i\in\mathcal{S}}\alpha_i y_i\,x_i^{T}x_s\Big).$$
<p>Equivalently, without the multipliers: $b=-\tfrac12\big(\max_{i:y_i=-1}w^{T}x_i+\min_{i:y_i=+1}w^{T}x_i\big)$, because the closest point of each class lies on its side of the margin.</p>

<h3>Properties and limitations</h3>
<p>The solution is unique in $w$ (strict convexity) and global (convexity). It is sparse: typically a small fraction of points are support vectors. It is scale-dependent in the inputs, so features must be standardised. It requires strict separability; on overlapping data the feasible set is empty. And it is fragile: moving a single point of one class into the territory of the other can shrink the margin arbitrarily, which is exactly the pathology the soft margin fixes.</p>

<h2>Algorithm and Working</h2>
<h3>Overview</h3>
<p>In practice the dual is solved, not the primal. Because the dual has a single equality constraint, decomposition methods such as SMO optimise two multipliers at a time and solve each two-variable sub-problem in closed form.</p>
<h3>Steps</h3>
<div class="steps"><ol>
<li>Standardise the features.</li>
<li>Verify separability (for example by checking that a hard-margin solver converges); otherwise use the soft margin.</li>
<li>Build the Gram matrix $G_{ij}=x_i^{T}x_j$ and set $Q_{ij}=y_iy_jG_{ij}$.</li>
<li>Solve $\max_\alpha \mathbf{1}^{T}\alpha-\tfrac12\alpha^{T}Q\alpha$ subject to $y^{T}\alpha=0$, $\alpha\ge0$.</li>
<li>Compute $w=\sum_i\alpha_iy_ix_i$, or keep only the support vectors if a kernel is used.</li>
<li>Compute $b$ from any support vector, $b=y_s-w^{T}x_s$, averaged over all of them.</li>
<li>Predict with $f(x)=\mathrm{sign}\big(\sum_{s\in\mathcal{S}}\alpha_sy_sx_s^{T}x+b\big)$.</li>
</ol></div>
<h3>Pseudocode</h3>
<pre><code class="lang-text">INPUT : X (n x d), y in {-1,+1}^n
OUTPUT: alpha, b, support set S

1  G[i][j] = X[i] . X[j]                 # Gram matrix
2  Q[i][j] = y[i]*y[j]*G[i][j]
3  solve  max_a  sum(a) - 0.5 * a'Qa
          s.t.   y'a = 0,  a >= 0
4  S = { i : alpha[i] > eps }
5  w = sum over i in S of alpha[i]*y[i]*X[i]
6  b = average over s in S of ( y[s] - w . X[s] )
7  predict(x) = sign( sum over s in S of alpha[s]*y[s]*(X[s] . x) + b )</code></pre>
<h3>Complexity</h3>
<p>Gram matrix: $O(n^{2}d)$ time and $O(n^{2})$ memory. Optimisation: $O(n^{3})$ worst case for a dense QP; SMO is faster in practice but still superlinear in $n$. Prediction: $O(n_{SV}d)$ per query. Model size: $O(n_{SV}d)$.</p>
<h3>Hyperparameters</h3>
<p>The hard-margin model has none — there is nothing to tune once the kernel is fixed. That is a virtue for clarity and a liability in practice, where a $C$ is almost always needed.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Unique, global optimum, obtained by solving a convex quadratic program.</li>
<li>Sparse solution: the classifier depends only on the support vectors.</li>
<li>Clean capacity control through the margin, with a dimension-free bound.</li>
<li>The dual form exposes the inner-product structure that makes kernels possible.</li>
<li>Analytically tractable: every quantity has a closed-form interpretation.</li>
</ul>
<h3>Disadvantages and limitations</h3>
<ul>
<li>Requires strict linear separability; otherwise infeasible.</li>
<li>Extremely sensitive to a single outlier or mislabelled point.</li>
<li>$O(n^{2})$ memory for the Gram matrix.</li>
<li>No probabilities, no interpretable per-feature importance beyond the raw $w$.</li>
<li>Numerically delicate when the margin is very small: the QP becomes ill-conditioned and support vectors become nearly dependent.</li>
</ul>
<h3>When to use it</h3>
<p>In practice, never as the final model — always as the conceptual foundation and as the $C\to\infty$ limit of the soft margin. Study it because the soft-margin derivation is the same derivation plus one multiplier, and because examiners use it to test whether you understand constrained optimisation.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — canonical form, margins and support vectors for a given hyperplane</p>
<p><strong>Given.</strong> Three 2-D points: $x_1=(3,3)$ with $y_1=+1$, $x_2=(4,3)$ with $y_2=+1$, $x_3=(1,1)$ with $y_3=-1$. The candidate hyperplane $w=(1,1)^{T}$, $b=-4$.</p>
<p><strong>Find.</strong> The decision values, the functional margins, the geometric margin, whether the hyperplane is in canonical form, and which points are support vectors.</p>
<p><strong>Formula.</strong> $\hat{\gamma}_i=y_i(w^{T}x_i+b)$, $\gamma_i=\hat{\gamma}_i/\lVert w\rVert$.</p>
<p><strong>Step 1.</strong> $\lVert w\rVert=\sqrt{1^{2}+1^{2}}=\sqrt2\approx1.4142$.</p>
<p><strong>Step 2.</strong> Decision values $w^{T}x_i+b$: $x_1$: $3+3-4=2$; $x_2$: $4+3-4=3$; $x_3$: $1+1-4=-2$.</p>
<p><strong>Step 3.</strong> Functional margins: $\hat{\gamma}_1=+1\cdot2=2$; $\hat{\gamma}_2=+1\cdot3=3$; $\hat{\gamma}_3=-1\cdot(-2)=2$. So $\hat{\gamma}=\min(2,3,2)=2$.</p>
<p><strong>Step 4.</strong> Geometric margins: $\gamma_1=2/\sqrt2=\sqrt2\approx1.414$; $\gamma_2=3/\sqrt2\approx2.121$; $\gamma_3=\sqrt2\approx1.414$. Margin $\gamma=\sqrt2\approx1.414$, corridor width $2\gamma\approx2.828$.</p>
<p><strong>Step 5.</strong> The hyperplane is not canonical because $\hat{\gamma}=2\ne1$. Divide by $2$: $w=(\tfrac12,\tfrac12)$, $b=-2$. Recheck: $x_1$: $1.5+1.5-2=1$; $x_2$: $2+1.5-2=1.5$; $x_3$: $0.5+0.5-2=-1$. Functional margins $1,1.5,1$ — minimum $1$, canonical. The geometric margin is unchanged: $2/\lVert w\rVert=2/\sqrt{0.5}=2\sqrt2\approx2.828$.</p>
<p><strong>Answer.</strong> In canonical form $w=(\tfrac12,\tfrac12)$, $b=-2$, margin $\gamma=\sqrt2\approx1.414$, corridor width $2\sqrt2\approx2.828$. The support vectors are $x_1=(3,3)$ and $x_3=(1,1)$, both with $y_i(w^{T}x_i+b)=1$; the point $x_2=(4,3)$ has $y_2(w^{T}x_2+b)=1.5\gt 1$ and is not a support vector.</p>
<p class="p-note"><strong>Common mistake.</strong> Reporting $\sqrt2$ as the margin when using the unscaled $w=(1,1)$ and then also reporting the canonical $w$. Both give the same $\gamma$ here only because the arithmetic is done consistently; mixing the two scalings gives nonsense such as a margin of $2/\sqrt2$ with $w=(\tfrac12,\tfrac12)$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — the complete hard-margin solution by hand</p>
<p><strong>Given.</strong> The same three points: $x_1=(3,3)$, $y_1=+1$; $x_2=(4,3)$, $y_2=+1$; $x_3=(1,1)$, $y_3=-1$.</p>
<p><strong>Find.</strong> The optimal $\alpha$, $w$, $b$, the margin, and a verification that the dual value equals the primal value.</p>
<p><strong>Formula.</strong> $w=\sum_i\alpha_iy_ix_i$, $\sum_i\alpha_iy_i=0$, $\alpha_i\ge0$, and $y_i(w^{T}x_i+b)=1$ for every $\alpha_i\gt 0$.</p>
<p><strong>Step 1 — which points can be support vectors.</strong> The boundary must lie between $x_3$ and the pair $x_1,x_2$, so $x_3$ is a support vector. Of $x_1$ and $x_2$, the one nearer the boundary in the direction of $w$ must also be one; we will find that it is $x_1$, and confirm that $\alpha_2=0$ is consistent.</p>
<p><strong>Step 2 — solve the two support-vector equations.</strong> Set $\alpha_1=a\gt 0$, $\alpha_3=c\gt 0$, $\alpha_2=0$. The equality constraint gives $\sum_i\alpha_iy_i=a-c=0$, so $c=a$. Then</p>
$$w=a(3,3)+a(-1)(1,1)=a(3,3)-a(1,1)=a(2,2).$$
<p><strong>Step 3 — impose the margin equations.</strong> For $x_1$: $w^{T}x_1+b=(2a)(3)+(2a)(3)+b=12a+b=1$. For $x_3$: $w^{T}x_3+b=(2a)(1)+(2a)(1)+b=4a+b=-1$. Subtracting the second from the first: $8a=2$, so $a=\tfrac14$ and $c=\tfrac14$.</p>
<p><strong>Step 4 — recover $w$ and $b$.</strong> $w=\tfrac14(2,2)=(\tfrac12,\tfrac12)$. From $12a+b=1$: $12\cdot\tfrac14+b=1$, so $3+b=1$ and $b=-2$. Check with the other support vector: $4\cdot\tfrac14+(-2)=1-2=-1$. Consistent.</p>
<p><strong>Step 5 — check the non-support vector.</strong> $x_2=(4,3)$: $w^{T}x_2+b=\tfrac12(4)+\tfrac12(3)-2=2+1.5-2=1.5\ge1$. Satisfied, so $\alpha_2=0$ is consistent, and complementary slackness is respected.</p>
<p><strong>Step 6 — margin and primal value.</strong> $\lVert w\rVert=\sqrt{\tfrac14+\tfrac14}=\sqrt{0.5}=\tfrac{1}{\sqrt2}$. Margin $\gamma=1/\lVert w\rVert=\sqrt2\approx1.4142$. Primal value: $\tfrac12\lVert w\rVert^{2}=\tfrac12\cdot\tfrac12=\tfrac14$.</p>
<p><strong>Step 7 — dual value.</strong> $\sum_i\alpha_i=\tfrac14+\tfrac14=\tfrac12$. The double sum uses $\lVert x_1\rVert^{2}=18$, $\lVert x_3\rVert^{2}=2$, $x_1^{T}x_3=3+3=6$, $y_1y_3=-1$:</p>
$$\sum_i\sum_j\alpha_i\alpha_jy_iy_jx_i^{T}x_j=a^{2}(18)+a^{2}(2)+2a^{2}(-1)(6)=\tfrac{1}{16}(18+2-12)=\tfrac{8}{16}=\tfrac12 .$$
<p>Dual value: $\sum_i\alpha_i-\tfrac12\cdot\tfrac12=\tfrac12-\tfrac14=\tfrac14$. Primal $=\tfrac14$. They agree.</p>
<p><strong>Answer.</strong> $\alpha=(\tfrac14,0,\tfrac14)$, $w=(\tfrac12,\tfrac12)$, $b=-2$, margin $\sqrt2\approx1.4142$, support vectors $x_1=(3,3)$ and $x_3=(1,1)$. Primal and dual both equal $\tfrac14$, and $\sum_i\alpha_i=\tfrac12=\lVert w\rVert^{2}$, matching the identity derived above.</p>
<p class="p-note"><strong>Common mistake.</strong> Setting $\alpha_2\gt 0$ "because $x_2$ is also a positive point". A multiplier is positive only for points that sit exactly on the margin; $x_2$ is strictly outside it, and giving it a multiplier violates complementary slackness.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — a one-dimensional case with four points, solved through the dual</p>
<p><strong>Given.</strong> One-dimensional points $x_1=2$, $x_2=4$ with $y=+1$ and $x_3=8$, $x_4=10$ with $y=-1$.</p>
<p><strong>Find.</strong> $\alpha$, $w$, $b$, the margin, and verification of strong duality.</p>
<p><strong>Formula.</strong> $w=\sum_i\alpha_iy_ix_i$, $\sum_i\alpha_iy_i=0$, $y_i(wx_i+b)=1$ for support vectors.</p>
<p><strong>Step 1 — identify the support vectors.</strong> The closest pair of oppositely labelled points is $x_2=4$ and $x_3=8$; those two bound the corridor, so $\alpha_1=\alpha_4=0$ and $\alpha_2,\alpha_3\gt 0$.</p>
<p><strong>Step 2 — equality constraint.</strong> $\alpha_2(+1)+\alpha_3(-1)=0$ gives $\alpha_2=\alpha_3=a$.</p>
<p><strong>Step 3 — the weight.</strong> $w=a(+1)(4)+a(-1)(8)=4a-8a=-4a$.</p>
<p><strong>Step 4 — the margin equations.</strong> For $x_2=4$: $w\cdot4+b=-16a+b=1$. For $x_3=8$: $w\cdot8+b=-32a+b=-1$. Subtract: $(-16a+b)-(-32a+b)=1-(-1)$, so $16a=2$ and $a=\tfrac18$.</p>
<p><strong>Step 5 — recover $w$ and $b$.</strong> $w=-4\cdot\tfrac18=-\tfrac12$. From $-16a+b=1$: $-2+b=1$, so $b=3$.</p>
<p><strong>Step 6 — check the non-support vectors.</strong> $x_1=2$: $w\cdot2+b=-1+3=2\ge1$. $x_4=10$: $w\cdot10+b=-5+3=-2$, and $y_4(-2)=(-1)(-2)=2\ge1$. Both satisfied.</p>
<p><strong>Step 7 — margin and objective.</strong> $\lVert w\rVert=\tfrac12$, so $\gamma=1/\lVert w\rVert=2$ and the corridor width is $4$, equal to the geometric gap $8-4=4$. Primal value $\tfrac12\cdot\tfrac14=\tfrac18$. Dual: $\sum_i\alpha_i=\tfrac14$; the double sum is $a^{2}(4^{2})+a^{2}(8^{2})+2a^{2}(-1)(32)=\tfrac{1}{64}(16+64-64)=\tfrac{16}{64}=\tfrac14$. Dual value $\tfrac14-\tfrac18=\tfrac18$. Agreement confirms optimality.</p>
<p><strong>Answer.</strong> $\alpha=(0,\tfrac18,\tfrac18,0)$, $w=-\tfrac12$, $b=3$, margin $2$, corridor width $4$, support vectors $x=4$ and $x=8$. Note $\sum_i\alpha_i=\tfrac14=\lVert w\rVert^{2}$.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting that $w$ must be negative here. With $w\gt 0$ the decision value increases in $x$, which would label the large-$x$ class as positive — the opposite of the data.</p>
</div>

<div class="problem">
<p class="p-title">Problem 4 (advanced) — a symmetric two-dimensional case where all four points are support vectors</p>
<p><strong>Given.</strong> $x_1=(2,0)$, $x_2=(0,2)$ with $y=+1$; $x_3=(-1,0)$, $x_4=(0,-1)$ with $y=-1$.</p>
<p><strong>Find.</strong> The maximum-margin hyperplane, all four multipliers, the margin, and a check of strong duality.</p>
<p><strong>Formula.</strong> By symmetry of the data set under $(x_1,x_2)\mapsto(x_2,x_1)$, the solution satisfies $w=(a,a)$ and the multipliers are equal within each class.</p>
<p><strong>Step 1 — write the margin equations.</strong> For $x_1=(2,0)$: $2a+b=1$. For $x_3=(-1,0)$: $-a+b=-1$, i.e. $a-b=1$.</p>
<p><strong>Step 2 — solve.</strong> From $a-b=1$ we get $b=a-1$. Substituting into $2a+b=1$: $2a+a-1=1$, so $3a=2$ and $a=\tfrac23$, giving $b=\tfrac23-1=-\tfrac13$.</p>
<p><strong>Step 3 — check the other two points.</strong> $x_2=(0,2)$: $w^{T}x_2+b=\tfrac23(2)-\tfrac13=\tfrac43-\tfrac13=1$, and $y_2\cdot1=1$. $x_4=(0,-1)$: $w^{T}x_4+b=-\tfrac23-\tfrac13=-1$, and $y_4(-1)=1$. Both lie exactly on the margin, so all four points are support vectors.</p>
<p><strong>Step 4 — recover the multipliers.</strong> Write $\alpha_1=\alpha_2=\alpha$ (class $+1$) and $\alpha_3=\alpha_4=\alpha'$ (class $-1$). The equality constraint gives $2\alpha-2\alpha'=0$, so $\alpha=\alpha'$. The weight equation gives</p>
$$w=\sum_i\alpha_iy_ix_i=\alpha(2,0)+\alpha(0,2)+\alpha'(-1)(-1,0)+\alpha'(0,-1)(-1)=(2\alpha+\alpha',\ 2\alpha+\alpha').$$
<p>With $\alpha=\alpha'$ the first component is $3\alpha$, and it must equal $\tfrac23$, so $\alpha=\tfrac29$ and all four multipliers equal $\tfrac29$.</p>
<p><strong>Step 5 — margin.</strong> $\lVert w\rVert=\sqrt{\tfrac49+\tfrac49}=\tfrac{2\sqrt2}{3}$, so $\gamma=1/\lVert w\rVert=\dfrac{3}{2\sqrt2}=\dfrac{3\sqrt2}{4}\approx1.0607$ and the corridor width is $2\gamma\approx2.1213$, which equals $3/\sqrt2$. Check against the distance formula for $x_1$: $\lvert w^{T}x_1+b\rvert/\lVert w\rVert=1/(2\sqrt2/3)=3/(2\sqrt2)$. Consistent.</p>
<p><strong>Step 6 — verify strong duality.</strong> First $\sum_i\alpha_i=4\cdot\tfrac29=\tfrac89$. For the double sum, the four self-terms contribute $\alpha^{2}\lVert x_i\rVert^{2}=\tfrac{4}{81}(4+4+1+1)=\tfrac{40}{81}$. Of the six unordered pairs, only two have a non-zero inner product with an opposite-label sign: the pair $(1,3)$ gives $\alpha_1\alpha_3y_1y_3\,x_1^{T}x_3=\tfrac29\cdot\tfrac29\cdot(+1)(-1)\cdot\big((2,0)\cdot(-1,0)\big)=\tfrac{4}{81}\cdot(-1)\cdot(-2)=\tfrac{8}{81}$, and the pair $(2,4)$ gives $\tfrac29\cdot\tfrac29\cdot(+1)(-1)\cdot\big((0,2)\cdot(0,-1)\big)=\tfrac{4}{81}\cdot(-1)\cdot(-2)=\tfrac{8}{81}$. The remaining pairs vanish: $x_1^{T}x_2=(2,0)\cdot(0,2)=0$, $x_1^{T}x_4=(2,0)\cdot(0,-1)=0$, $x_2^{T}x_3=(0,2)\cdot(-1,0)=0$, $x_3^{T}x_4=(-1,0)\cdot(0,-1)=0$. The double sum runs over ordered pairs, so each of these two contributions is counted twice: cross contribution $=2\big(\tfrac{8}{81}+\tfrac{8}{81}\big)=\tfrac{32}{81}$. Hence $\sum_i\sum_j\alpha_i\alpha_jy_iy_jx_i^{T}x_j=\tfrac{40}{81}+\tfrac{32}{81}=\tfrac{72}{81}=\tfrac89$. Dual value: $\tfrac89-\tfrac12\cdot\tfrac89=\tfrac89-\tfrac49=\tfrac49$. Primal value: $\tfrac12\lVert w\rVert^{2}=\tfrac12\cdot\tfrac89=\tfrac49$. They agree, and $\sum_i\alpha_i=\tfrac89=\lVert w\rVert^{2}$ as the identity requires.</p>
<p><strong>Answer.</strong> $w=(\tfrac23,\tfrac23)$, $b=-\tfrac13$, $\alpha_i=\tfrac29$ for all four points, margin $\gamma=3/(2\sqrt2)=\tfrac{3\sqrt2}{4}\approx1.0607$, corridor width $3/\sqrt2\approx2.1213$. Primal and dual both equal $\tfrac49$, and $\sum_i\alpha_i=\tfrac89=\lVert w\rVert^{2}$ as required. All four points are support vectors because the data is arranged so that each class has exactly two extreme points and the symmetry forces both onto the margin.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting the factor of two on the cross terms of $\sum_i\sum_j$. The double sum runs over ordered pairs, so every off-diagonal term appears twice; dropping that factor halves the cross contribution and breaks the primal-dual equality — which is exactly how the slip in Step 6 was caught.</p>
</div>

<h2>Python Implementation</h2>
<h3>From scratch: solving the dual by enumerating candidate active sets</h3>
<p>For the three-point example on this page the optimal $w$ is spanned by exactly two support vectors of opposite label, so the dual can be solved by enumeration: try every opposite-label pair, solve the three equations that say "both points sit on the margin and the labels balance", discard the pairs that give a negative multiplier or fail to separate the data, and keep the survivor with the smallest $\lVert w\rVert$. This shows the structure of the solution more clearly than a black-box QP. On larger data the active set can contain more support vectors, and a proper QP solver or SMO is required. Requires numpy and scikit-learn.</p>
<pre><code class="lang-python">import itertools
import numpy as np
from sklearn.svm import SVC

def hard_margin_svm(X, y):
    n = X.shape[0]
    best = None
    for i, j in itertools.combinations(range(n), 2):
        if y[i] == y[j]:
            continue
        # unknowns: alpha_i, alpha_j, b
        # (1) alpha_i*y_i + alpha_j*y_j = 0
        # (2) y_i*(w.x_i + b) = 1   with w = alpha_i*y_i*x_i + alpha_j*y_j*x_j
        # (3) y_j*(w.x_j + b) = 1
        A = np.array([
            [y[i], y[j], 0.0],
            [X[i] @ X[i], y[i]*y[j]*(X[j] @ X[i]), y[i]],
            [y[i]*y[j]*(X[i] @ X[j]), X[j] @ X[j], y[j]],
        ])
        rhs = np.array([0.0, 1.0, 1.0])
        if abs(np.linalg.det(A)) &lt; 1e-12:
            continue
        ai, aj, b = np.linalg.solve(A, rhs)
        if ai &lt; -1e-12 or aj &lt; -1e-12:        # multipliers must be >= 0
            continue
        w = ai*y[i]*X[i] + aj*y[j]*X[j]
        if np.any(y * (X @ w + b) &lt; 1 - 1e-9):   # must separate the data
            continue
        if best is None or np.linalg.norm(w) &lt; np.linalg.norm(best[0]):
            best = (w, b, ai, aj)
    return best

X = np.array([[3.0, 3.0], [4.0, 3.0], [1.0, 1.0]])
y = np.array([1.0, 1.0, -1.0])
w, b, ai, aj = hard_margin_svm(X, y)
print("w =", np.round(w, 6), " b =", round(b, 6))
print("alpha =", round(ai, 6), round(aj, 6))
print("||w|| =", round(np.linalg.norm(w), 6),
      " margin = 2/||w|| =", round(2/np.linalg.norm(w), 6))
f = X @ w + b
print("f(x) =", np.round(f, 6), " y*f =", np.round(y*f, 6))
print("support vectors:", X[np.isclose(y*f, 1.0, atol=1e-8)])

clf = SVC(kernel="linear", C=1e6).fit(X, y)
print("sklearn w =", np.round(clf.coef_[0], 6), " b =", round(clf.intercept_[0], 6))
print("sklearn support_ =", clf.support_,
      " margin =", round(2/np.linalg.norm(clf.coef_[0]), 6))</code></pre>
<p>Each candidate pair yields a $3\times3$ linear system: one row for the label-balance constraint, and one row per point for "on the margin". A pair is rejected if either multiplier is negative (dual infeasibility) or if any point ends up inside the margin (primal infeasibility). Among the survivors the smallest $\lVert w\rVert$ wins, since that is the largest margin. The output is</p>
<pre><code class="lang-text">w = [0.5 0.5]  b = -2.0
alpha = 0.25 0.25
||w|| = 0.707107  margin = 2/||w|| = 2.828427
f(x) = [ 1.   1.5 -1. ]  y*f = [1.  1.5 1. ]
support vectors: [[3. 3.]
 [1. 1.]]
sklearn w = [0.5 0.5]  b = -2.0
sklearn support_ = [2 0]  margin = 2.828427</code></pre>
<p>These are exactly the numbers of Problem 2: $\alpha=\tfrac14$ for the two support vectors, $w=(\tfrac12,\tfrac12)$, $b=-2$, margin $2\sqrt2\approx2.8284$. The <code>y*f</code> line shows the support vectors at exactly $1$ and the interior point at $1.5$. Scikit-learn with a very large $C$ (standing in for the hard margin) reproduces the same $w$, $b$ and margin, and its <code>support_</code> indices point at the same two rows.</p>

<h3>With scikit-learn</h3>
<pre><code class="lang-python">import numpy as np
from sklearn.svm import SVC

X = np.array([[3.0, 3.0], [4.0, 3.0], [1.0, 1.0]])
y = np.array([1, 1, -1])

# large C emulates the hard margin: slack is prohibitively expensive
for C in (1.0, 100.0, 1e6):
    clf = SVC(kernel="linear", C=C).fit(X, y)
    w = clf.coef_[0]
    print(f"C={C:9.0f} w={np.round(w,4)} b={clf.intercept_[0]:.4f} "
          f"margin={2/np.linalg.norm(w):.4f} n_SV={len(clf.support_)}")

clf = SVC(kernel="linear", C=1e6).fit(X, y)
print("dual_coef_ (alpha*y):", np.round(clf.dual_coef_[0], 4))
print("support vectors:", clf.support_)
print("decision values:", np.round(clf.decision_function(X), 4))</code></pre>
<p>All three values of $C$ give exactly the same answer — $w=(0.5,0.5)$, $b=-2$, margin $2\sqrt2\approx2.8284$, two support vectors — and that is the point worth noticing. This dataset has no margin violators at the optimum, so the slack terms are all zero and the soft margin collapses to the hard margin for every $C$; $C$ only changes the answer once some point actually violates the margin. On such data a hard-margin solver and an $SVC$ with any reasonable $C$ agree exactly. <code>dual_coef_</code> prints $\alpha_iy_i$, so the magnitudes are the $\alpha$ values of the derivation ($0.25$ here) and the signs alternate between the classes. <code>decision_function</code> returns $w^{T}x+b$ before the sign, so a value of exactly $1$ identifies a support vector.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Aspect</th><th>Hard-margin SVM</th><th>Soft-margin SVM</th><th>Perceptron</th></tr></thead>
<tbody>
<tr><td>Objective</td><td>$\min\tfrac12\lVert w\rVert^{2}$</td><td>$\min\tfrac12\lVert w\rVert^{2}+C\sum\xi_i$</td><td>none; any separating $w$</td></tr>
<tr><td>Requires separability</td><td>yes, strictly</td><td>no</td><td>yes for termination</td></tr>
<tr><td>Solution</td><td>unique</td><td>unique in $w$</td><td>depends on initialisation and order</td></tr>
<tr><td>Dual constraints</td><td>$\alpha\ge0$, $y^{T}\alpha=0$</td><td>plus $\alpha\le C$</td><td>none</td></tr>
<tr><td>Support vectors</td><td>on the margin only</td><td>on or inside the margin</td><td>not defined</td></tr>
<tr><td>Outlier effect</td><td>can be catastrophic</td><td>bounded by $C$</td><td>arbitrary</td></tr>
<tr><td>Generalisation guarantee</td><td>margin bound</td><td>margin bound with slack</td><td>none</td></tr>
</tbody>
</table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q: Why can we set $\min_i y_i(w^{T}x_i+b)=1$?</strong> Because $(w,b)$ and $(kw,kb)$ define the same hyperplane for any $k\gt 0$, so the functional margin is a free scale; dividing by the current minimum fixes it to one without changing the geometry.</p>
<p><strong>Q: Derive the distance from a point to a hyperplane.</strong> Decompose $x_0=x_p+r\,w/\lVert w\rVert$ with $x_p$ on the plane; applying $w^{T}\cdot+b$ gives $r\lVert w\rVert=w^{T}x_0+b$, so $r=(w^{T}x_0+b)/\lVert w\rVert$.</p>
<p><strong>Q: What are the stationarity conditions?</strong> $w=\sum_i\alpha_iy_ix_i$ and $\sum_i\alpha_iy_i=0$.</p>
<p><strong>Q: State the complementary slackness condition.</strong> $\alpha_i[y_i(w^{T}x_i+b)-1]=0$: a positive multiplier forces the point onto the margin.</p>
<p><strong>Q: How is $b$ recovered?</strong> From a support vector, $b=y_s-w^{T}x_s$, averaged over all support vectors.</p>
<p><strong>Q: Why is the dual preferred?</strong> It has $n$ variables rather than $d+1$, it depends on the data only through inner products so kernels apply, and its multipliers identify the support vectors.</p>

<h3>Long-answer questions (outline)</h3>
<p><strong>1. Derive the hard-margin SVM from the geometry.</strong> Hyperplane equation, distance formula by projection, functional versus geometric margin, scale invariance, canonical form, $\max1/\lVert w\rVert\to\min\tfrac12\lVert w\rVert^{2}$, and the statement of the QP.</p>
<p><strong>2. Derive the dual in full.</strong> Lagrangian, the two stationarity equations, the elimination of $b$ and $w$, the identity $\sum_i\alpha_iy_iw^{T}x_i=\lVert w\rVert^{2}$, and the final dual. Finish with KKT and Slater for strong duality.</p>
<p><strong>3. Show that the solution is sparse and interpret the multipliers.</strong> Complementary slackness gives $\alpha_i\gt 0\Rightarrow y_if(x_i)=1$, so only margin points carry weight; $w=\sum_i\alpha_iy_ix_i$ then says the boundary is determined by those points alone.</p>

<h3>Derivation-based question</h3>
<p><strong>Prove $\sum_i\alpha_i=\lVert w\rVert^{2}$ at the optimum.</strong> At the optimum the Lagrangian equals the primal objective: $\tfrac12\lVert w\rVert^{2}=\sum_i\alpha_i-\tfrac12\lVert w\rVert^{2}$ after substitution, hence $\sum_i\alpha_i=\lVert w\rVert^{2}$. Check it on Problem 3: $\sum_i\alpha_i=\tfrac14$ and $\lVert w\rVert^{2}=\tfrac14$.</p>

<h3>Common misconceptions</h3>
<ul>
<li>"The hard-margin SVM maximises the functional margin." It maximises the geometric margin; the functional margin is fixed to one by the canonical form.</li>
<li>"All training points influence the boundary." Only support vectors do; the rest can be deleted without effect.</li>
<li>"$w$ is the margin." $w$ is the normal; the margin is $1/\lVert w\rVert$ in canonical form.</li>
<li>"The dual is an approximation of the primal." It is an exact reformulation; strong duality makes the optimal values equal.</li>
<li>"A support vector must be an extreme point of its class." It must lie on the margin, which is a stronger and more specific condition.</li>
</ul>
`,
  quiz: [
    {
      q: "Why may we impose the canonical form $\\min_i y_i(w^{T}x_i+b)=1$?",
      options: ["Because the data is separable", "Because $(w,b)$ and $(kw,kb)$ define the same hyperplane, so the functional margin is a free scale", "Because $b$ can always be set to zero", "Because the margin is independent of $w$"],
      answer: 1,
      explain: "Scaling $(w,b)$ by $k>0$ leaves the hyperplane unchanged while multiplying every functional margin by $k$. Dividing by the current minimum therefore fixes the scale without changing the geometry.",
      level: "basic"
    },
    {
      q: "Which pair of equations are the stationarity conditions of the hard-margin dual?",
      options: ["$w=\\sum_i\\alpha_iy_ix_i$ and $\\sum_i\\alpha_iy_i=0$", "$\\sum_i\\alpha_i=\\lVert w\\rVert$ and $\\alpha_i\\ge0$", "$y_i(w^{T}x_i+b)=1$ and $\\alpha_i\\ge0$", "$w=\\sum_i\\alpha_ix_i$ and $b=0$"],
      answer: 0,
      explain: "Differentiating the Lagrangian with respect to $w$ gives $w=\\sum_i\\alpha_iy_ix_i$; differentiating with respect to $b$ gives $\\sum_i\\alpha_iy_i=0$. Both are needed to eliminate the primal variables.",
      level: "intermediate"
    },
    {
      q: "The distance from a point $x_0$ to the hyperplane $w^{T}x+b=0$ is:",
      options: ["$\\lvert w^{T}x_0+b\\rvert$", "$\\lvert w^{T}x_0+b\\rvert/\\lVert w\\rVert$", "$\\lvert w^{T}x_0+b\\rvert/\\lVert w\\rVert^{2}$", "$\\lVert w\\rVert/\\lvert w^{T}x_0+b\\rvert$"],
      answer: 1,
      explain: "Writing $x_0=x_p+r\\,w/\\lVert w\\rVert$ with $x_p$ on the plane gives $r\\lVert w\\rVert=w^{T}x_0+b$, so the distance is $\\lvert w^{T}x_0+b\\rvert/\\lVert w\\rVert$. The form with $\\lVert w\\rVert^{2}$ is the multiplier $\\lambda$ in the constrained-minimisation derivation, not the distance.",
      level: "intermediate"
    },
    {
      q: "What does complementary slackness $\\alpha_i[y_i(w^{T}x_i+b)-1]=0$ imply?",
      options: ["Every point lies on the margin", "A positive multiplier forces the point onto the margin; a zero multiplier leaves it free to lie outside", "All multipliers are equal", "The bias must be zero"],
      answer: 1,
      explain: "If $\\alpha_i>0$ the bracket vanishes, so $y_i(w^{T}x_i+b)=1$ and the point is a support vector. If $\\alpha_i=0$ the constraint may be slack, so the point can lie strictly outside the margin.",
      level: "basic"
    },
    {
      q: "At the optimum of the hard-margin problem, which identity holds?",
      options: ["$\\sum_i\\alpha_i=\\lVert w\\rVert$", "$\\sum_i\\alpha_i=\\lVert w\\rVert^{2}$", "$\\sum_i\\alpha_i=1$", "$\\sum_i\\alpha_i=n$"],
      answer: 1,
      explain: "Substituting stationarity into the Lagrangian gives $\\mathcal{L}=\\sum_i\\alpha_i-\\tfrac12\\lVert w\\rVert^{2}$, which equals the primal optimum $\\tfrac12\\lVert w\\rVert^{2}$, so $\\sum_i\\alpha_i=\\lVert w\\rVert^{2}$. It is a useful numerical check.",
      level: "advanced"
    },
    {
      q: "For the points $(3,3),(4,3)$ with $y=+1$ and $(1,1)$ with $y=-1$, the optimal $w$ and $b$ are:",
      options: ["$w=(1,1)$, $b=-4$", "$w=(\\tfrac12,\\tfrac12)$, $b=-2$", "$w=(2,2)$, $b=-4$", "$w=(\\tfrac12,\\tfrac12)$, $b=2$"],
      answer: 1,
      explain: "Solving the dual gives $\\alpha_1=\\alpha_3=\\tfrac14$, hence $w=(\\tfrac12,\\tfrac12)$; the margin condition on $(3,3)$ gives $12\\cdot\\tfrac14+b=1$, so $b=-2$. The pair $w=(1,1)$, $b=-4$ is the same hyperplane unscaled, not in canonical form.",
      level: "intermediate"
    },
    {
      q: "The hard-margin primal is infeasible when:",
      options: ["$n>d$", "the classes overlap so no hyperplane separates them strictly", "$C$ is too small", "the kernel is non-linear"],
      answer: 1,
      explain: "The feasible set is empty unless every constraint $y_i(w^{T}x_i+b)\\ge1$ can hold at once, which requires strict linear separability. $C$ and kernels belong to the soft-margin and kernel formulations.",
      level: "basic"
    },
    {
      q: "Which statement about the hard-margin solution is FALSE?",
      options: ["It is the unique global optimum of a convex program", "It depends only on the support vectors", "It is robust to a single mislabelled outlier", "It can be written as $f(x)=\\sum_i\\alpha_iy_ix_i^{T}x+b$"],
      answer: 2,
      explain: "A single outlier inside the other class can force an arbitrarily small margin, so the hard margin is extremely sensitive to label noise. The other three statements are correct.",
      level: "intermediate"
    }
  ],
  formulas: [
    { name: "Distance from a point to a hyperplane", tex: "\\text{dist}=\\frac{\\lvert w^{T}x_0+b\\rvert}{\\lVert w\\rVert}", vars: "x_0 = point, w = normal, b = offset", when: "Derived from the orthogonal projection; the basis of the margin definition.", topic: "m2-14" },
    { name: "Hard-margin primal problem", tex: "\\min_{w,b}\\ \\tfrac12\\lVert w\\rVert^{2}\\quad\\text{s.t.}\\ y_i(w^{T}x_i+b)\\ge1,\\ i=1,\\dots,n", vars: "n = number of examples, y_i = label in {-1,+1}", when: "Strictly separable data only; the canonical form of the maximum-margin problem.", topic: "m2-14" },
    { name: "Hard-margin Lagrangian", tex: "\\mathcal{L}(w,b,\\alpha)=\\tfrac12\\lVert w\\rVert^{2}-\\sum_{i=1}^{n}\\alpha_i[y_i(w^{T}x_i+b)-1]", vars: "alpha_i >= 0 = multiplier of constraint i", when: "Deriving the dual; stationarity with respect to w and b eliminates both.", topic: "m2-14" },
    { name: "Hard-margin dual problem", tex: "\\max_{\\alpha}\\ \\sum_{i=1}^{n}\\alpha_i-\\tfrac12\\sum_{i,j}\\alpha_i\\alpha_jy_iy_jx_i^{T}x_j\\quad\\text{s.t.}\\ \\sum_i\\alpha_iy_i=0,\\ \\alpha_i\\ge0", vars: "alpha = dual variables, Q_ij = y_i y_j x_i^T x_j", when: "The form that admits kernels and identifies support vectors.", topic: "m2-14" },
    { name: "Complementary slackness", tex: "\\alpha_i\\big[y_i(w^{T}x_i+b)-1\\big]=0", vars: "alpha_i = multiplier, y_i = label, w, b = hyperplane", when: "Characterising support vectors: alpha_i > 0 exactly when the point lies on the margin.", topic: "m2-14" },
    { name: "Dual identity for the optimum", tex: "\\sum_{i=1}^{n}\\alpha_i=\\lVert w\\rVert^{2}", vars: "alpha_i = optimal multipliers, w = optimal weight vector", when: "Numerical check on a solver: both sides must agree at the optimum.", topic: "m2-14" }
  ]
}
);
