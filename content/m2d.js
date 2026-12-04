/* Module 2 — part D: SVM dual formulation and kernel methods */
window.MPML_CONTENT = window.MPML_CONTENT || [];
window.MPML_CONTENT.push(
{
  id: "m2-15",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Dual Formulation of SVM Optimisation — Complete Mathematical Derivation",
  subtitle: "From the soft-margin Lagrangian to the box-constrained dual, KKT conditions and support vectors",
  order: 15,
  summary: "A full derivation of the SVM dual: Lagrangian, stationarity, every cancellation, the box-constrained QP, duality, KKT, recovery of w and b, sparsity, and a hand-solved 2-D example.",
  tags: ["svm", "duality", "lagrange", "kkt", "support vectors", "optimisation"],
  viz: "svm-margin",
  body: String.raw`
<p class="lead">The primal SVM problem asks for a weight vector in feature space. The dual problem asks
for one number per training point. That change of variable is what makes kernels possible, what makes
the solution sparse, and what turns a constrained geometric problem into a box-constrained quadratic
program that a simple coordinate-descent loop can solve. This page derives the dual from the primal
line by line, with no step skipped, and then reads the answer back out as a classifier.</p>

<h2>Conceptual Foundation</h2>

<h3>Definition</h3>
<p>Every convex optimisation problem with inequality constraints has an associated <em>Lagrange dual</em>
problem. For the soft-margin support vector machine the primal problem is a convex quadratic program
in the variables $(w,b,\xi)$; its dual is another convex quadratic program, this time in one variable
$\alpha_i$ per training example. The two problems have the same optimal value, and the optimal primal
variables can be reconstructed from the optimal dual variables by closed-form formulas. The dual
formulation of the SVM is the statement of that dual program together with those reconstruction
formulas and the conditions (the KKT conditions) under which they hold.</p>

<h3>Why a dual exists at all</h3>
<p>Constrained minimisation is awkward: you cannot simply set a gradient to zero, because the optimum
may sit on the boundary of the feasible region. Lagrange multipliers convert a constrained problem
into an unconstrained one by charging a price $\alpha_i \ge 0$ for each constraint violation. The
minimiser of the resulting Lagrangian, viewed as a function of those prices, is a lower bound on the
true optimum; maximising the bound over the prices gives the best such lower bound, and for convex
problems with well-behaved constraints that bound is exact. This is the whole content of duality
theory, and the SVM is one of its cleanest illustrations.</p>

<h3>Four reasons the SVM dual matters</h3>
<div class="steps"><ol>
<li><strong>The constraints become simple.</strong> The primal carries $n$ margin constraints
$y_i(w^\top x_i+b) \ge 1-\xi_i$ plus $n$ non-negativity constraints $\xi_i \ge 0$. The dual carries a
box $0 \le \alpha_i \le C$ and a single linear equality $\sum_i \alpha_i y_i = 0$. A box is trivial to
enforce (clip), and one equality couples only two variables at a time, so an algorithm can update two
multipliers per step and leave every other constraint satisfied automatically. This is exactly what
sequential minimal optimisation does.</li>
<li><strong>Only inner products survive.</strong> The training vectors appear in the dual objective
solely through the scalar products $x_i^\top x_j$. Nothing else about the data is used. Once a
quantity depends on the data only through inner products, it can be computed in a different feature
space without ever visiting that space — the kernel trick, developed on the next page.</li>
<li><strong>The solution is sparse.</strong> The KKT conditions force $\alpha_i = 0$ for every training
point that lies strictly outside the margin and is correctly classified. The classifier therefore
depends on a small subset of the data, the support vectors, which is what makes prediction cheap and
gives the method its robustness to moving the remaining points around.</li>
<li><strong>The problem size does not grow with the dimension.</strong> The dual has $n$ unknowns
whatever the dimension $d$ of the feature space. For text or genomic data with $d \gg n$ the dual is
the smaller of the two problems.</li>
</ol></div>

<h3>Key terminology</h3>
<p><em>Primal variables</em> $(w,b,\xi)$ are the quantities the original problem optimises.
<em>Dual variables</em> or <em>Lagrange multipliers</em> $\alpha_i$ price the margin constraints;
$\mu_i$ price the slack non-negativity constraints. A point is <em>primal feasible</em> if it satisfies
all primal constraints, and <em>dual feasible</em> if it satisfies all dual constraints. <em>Weak
duality</em> says the dual value never exceeds the primal value; <em>strong duality</em> says they are
equal. The <em>duality gap</em> is the difference. A <em>support vector</em> is a training point with
$\alpha_i \gt  0$. A <em>free</em> or <em>margin</em> support vector has $0 \lt  \alpha_i \lt  C$ and lies
exactly on the margin.</p>

<h3>A concrete picture</h3>
<p>Take eight points in the plane, four of each class, with two points almost touching across the
boundary. Solving the primal means searching over $w \in \mathbb{R}^2$, $b$ and eight slacks. Solving
the dual means searching over eight numbers in $[0,C]$ whose signed sum is zero. The optimum turns out
to have five of those eight numbers equal to zero, two of them equal to $C$, and one strictly between:
eight numbers collapse to three, and those three points are the ones that determine the boundary. The
primal never tells you which points matter; the dual does, because it hands you the numbers
directly.</p>

<h3>Connections to other ideas</h3>
<p>Duality underlies the representer theorem (the solution of any regularised risk minimisation in a
reproducing kernel Hilbert space is a finite expansion in the training points), kernel ridge regression,
Gaussian process prediction, and the linear-programming duality used in maximum-entropy models. The
KKT conditions you meet here are the same conditions that appear in constrained optimisation,
economics (shadow prices) and optimal control. The complementary slackness idea — a constraint's price
is positive only if the constraint is active — recurs everywhere multipliers appear.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$n$</td><td>number of training examples</td></tr>
<tr><td>$d$</td><td>dimension of the input (feature) space</td></tr>
<tr><td>$x_i \in \mathbb{R}^d$</td><td>the $i$-th input vector</td></tr>
<tr><td>$y_i \in \{-1,+1\}$</td><td>the $i$-th label</td></tr>
<tr><td>$w \in \mathbb{R}^d$</td><td>weight vector, normal to the separating hyperplane</td></tr>
<tr><td>$b \in \mathbb{R}$</td><td>bias (offset) of the hyperplane</td></tr>
<tr><td>$\xi_i \ge 0$</td><td>slack of example $i$: how far inside the margin it is allowed to sit</td></tr>
<tr><td>$C \gt  0$</td><td>regularisation constant: price of one unit of total slack</td></tr>
<tr><td>$\alpha_i \ge 0$</td><td>Lagrange multiplier of the margin constraint of example $i$</td></tr>
<tr><td>$\mu_i \ge 0$</td><td>Lagrange multiplier of the constraint $\xi_i \ge 0$</td></tr>
<tr><td>$K_{ij} = x_i^\top x_j$</td><td>Gram entry, the inner product of two training points</td></tr>
</tbody></table>

<h3>The primal problem</h3>
<p>We assume the reader has met the soft-margin primal already. It is</p>
$$\begin{aligned}
\min_{w,\,b,\,\xi}\quad & \tfrac{1}{2}\lVert w\rVert^2 + C\sum_{i=1}^{n}\xi_i \\
\text{s.t.}\quad & y_i\big(w^\top x_i + b\big) \ge 1 - \xi_i, \qquad i=1,\dots,n \\
& \xi_i \ge 0, \qquad i=1,\dots,n .
\end{aligned}$$
<p>The first term shrinks the weight vector and therefore widens the margin $2/\lVert w\rVert$; the
second charges $C$ per unit of margin violation. The two terms pull in opposite directions and $C$
decides the balance. The objective is convex (a positive semidefinite quadratic plus a linear term),
the feasible set is the intersection of half-spaces, so the problem is a convex quadratic program and
its minimum is attained.</p>

<h3>The Lagrangian</h3>
<p>Introduce one multiplier per inequality constraint: $\alpha_i \ge 0$ for the margin constraint of
example $i$, and $\mu_i \ge 0$ for the slack constraint $\xi_i \ge 0$. Writing all constraints on one
side, $g_i(w,b,\xi) = 1 - \xi_i - y_i(w^\top x_i+b) \le 0$ and $h_i(\xi) = -\xi_i \le 0$, the
Lagrangian is</p>
$$\begin{aligned}
\mathcal{L}(w,b,\xi,\alpha,\mu)
&= \tfrac{1}{2}\lVert w\rVert^{2} + C\sum_{i=1}^{n}\xi_i
 - \sum_{i=1}^{n}\alpha_i\Big[y_i\big(w^\top x_i+b\big) - 1 + \xi_i\Big]
 - \sum_{i=1}^{n}\mu_i\,\xi_i \\[2pt]
&= \tfrac{1}{2}w^\top w + C\sum_{i=1}^{n}\xi_i
 - \sum_{i=1}^{n}\alpha_i y_i w^\top x_i - b\sum_{i=1}^{n}\alpha_i y_i
 + \sum_{i=1}^{n}\alpha_i - \sum_{i=1}^{n}\alpha_i\xi_i - \sum_{i=1}^{n}\mu_i\xi_i .
\end{aligned}$$
<p>For fixed multipliers, $\mathcal{L}$ is a convex quadratic function of $(w,b,\xi)$; its unconstrained
minimum over those variables is a lower bound on the primal optimum, for every choice of
$\alpha \ge 0$, $\mu \ge 0$. The dual is the best such bound. Because the function is smooth and the
constraints are affine, the minimum is found by setting partial derivatives to zero.</p>

<h3>Stationarity: differentiating the Lagrangian</h3>
<p><strong>With respect to $w$.</strong> The only terms containing $w$ are $\tfrac12 w^\top w$ and
$-\sum_i \alpha_i y_i w^\top x_i$. Differentiating,</p>
$$\frac{\partial \mathcal{L}}{\partial w} = w - \sum_{i=1}^{n}\alpha_i y_i x_i = 0
\quad\Longrightarrow\quad \boxed{\,w^{*} = \sum_{i=1}^{n}\alpha_i y_i x_i\,}$$
<p>This is the single most important line in the derivation. It says the optimal weight vector is a
linear combination of the training inputs, with coefficients $\alpha_i y_i$. The coefficients are the
dual variables, so the primal solution is <em>represented</em> by the dual solution. The formula also
explains sparsity before we even reach KKT: any point with $\alpha_i = 0$ contributes nothing to $w$.
Note that the sign of $y_i$ is folded into the coefficient, so points of opposite classes push the
hyperplane in opposite directions.</p>
<p><strong>With respect to $b$.</strong> The only term containing $b$ is $-b\sum_i \alpha_i y_i$, so</p>
$$\frac{\partial \mathcal{L}}{\partial b} = -\sum_{i=1}^{n}\alpha_i y_i = 0
\quad\Longrightarrow\quad \boxed{\,\sum_{i=1}^{n}\alpha_i y_i = 0\,}$$
<p>This becomes a <em>constraint of the dual problem</em>, not a formula for $b$. It says the total
signed weight of the positive class must equal that of the negative class: the two classes pull on the
hyperplane with exactly balanced force. This is the one equality constraint of the dual, and it is why
the dual cannot be solved one coordinate at a time — two coordinates must move together.</p>
<p><strong>With respect to each $\xi_i$.</strong> The terms containing $\xi_i$ are
$C\xi_i - \alpha_i\xi_i - \mu_i\xi_i$, so</p>
$$\frac{\partial \mathcal{L}}{\partial \xi_i} = C - \alpha_i - \mu_i = 0
\quad\Longrightarrow\quad \boxed{\,\alpha_i + \mu_i = C\,}$$
<p>Since $\mu_i \ge 0$ this immediately gives $\alpha_i \le C$. Together with $\alpha_i \ge 0$ we obtain
the box $0 \le \alpha_i \le C$. The constant $C$ is therefore not an extra assumption bolted onto the
dual — it appears automatically as the upper end of the box, forced by the slack penalty.</p>

<h3>Substituting back: every cancellation</h3>
<p>We now eliminate $w$, $b$ and $\xi$ from $\mathcal{L}$ using the three stationarity relations, so
that what remains depends on $\alpha$ alone. Take the four groups of terms one at a time.</p>
<p><strong>(a) The quadratic term and the $w$ term.</strong> Substituting
$w = \sum_j \alpha_j y_j x_j$ into $\tfrac12 w^\top w$ gives</p>
$$\tfrac{1}{2}w^\top w = \tfrac{1}{2}\Big(\sum_{i}\alpha_i y_i x_i\Big)^\top
\Big(\sum_{j}\alpha_j y_j x_j\Big) = \tfrac{1}{2}\sum_{i}\sum_{j}\alpha_i\alpha_j y_i y_j\, x_i^\top x_j .$$
<p>The term $-\sum_i \alpha_i y_i w^\top x_i$ becomes</p>
$$-\sum_{i}\alpha_i y_i w^\top x_i
= -\sum_{i}\alpha_i y_i \Big(\sum_{j}\alpha_j y_j x_j\Big)^\top x_i
= -\sum_{i}\sum_{j}\alpha_i\alpha_j y_i y_j\, x_i^\top x_j .$$
<p>The two expressions are identical up to the factor $\tfrac12$, so adding them leaves</p>
$$\tfrac{1}{2}w^\top w - \sum_{i}\alpha_i y_i w^\top x_i
= \tfrac{1}{2}\sum_{i,j}\alpha_i\alpha_j y_i y_j x_i^\top x_j
 - \sum_{i,j}\alpha_i\alpha_j y_i y_j x_i^\top x_j
= -\tfrac{1}{2}\sum_{i,j}\alpha_i\alpha_j y_i y_j x_i^\top x_j .$$
<p>This is where the familiar $-\tfrac12 \alpha^\top Q\alpha$ comes from: half of the quadratic form is
cancelled by the linear-in-$w$ term. It is the reason the dual is a <em>concave</em> quadratic to be
maximised rather than a convex one to be minimised.</p>
<p><strong>(b) The $b$ term.</strong> That term is $-b\sum_i \alpha_i y_i$. By the stationarity
condition on $b$ the sum is zero, so the whole term vanishes for any $b$:</p>
$$-b\sum_{i=1}^{n}\alpha_i y_i = -b\cdot 0 = 0 .$$
<p><strong>(c) The slack terms.</strong> Collect $\xi_i$: the Lagrangian contains
$C\xi_i - \alpha_i\xi_i - \mu_i\xi_i = (C - \alpha_i - \mu_i)\xi_i$, and by the stationarity condition
on $\xi_i$ the bracket is zero. Hence</p>
$$\sum_{i=1}^{n}\big(C - \alpha_i - \mu_i\big)\xi_i = \sum_{i=1}^{n} 0\cdot \xi_i = 0 .$$
<p>This is the mechanism that removes the slacks: their price $C$ is exactly consumed by the two
multipliers, so any feasible slack is free at the optimum.</p>
<p><strong>(d) The constant.</strong> The only surviving term is $+\sum_i \alpha_i$, which came from
expanding $-\alpha_i[\dots - 1 + \xi_i]$.</p>
<p>Putting (a)–(d) together, the Lagrangian at the stationary point is a function of $\alpha$ only:</p>
$$\mathcal{L}(w,b,\xi,\alpha,\mu)\Big|_{\text{stationary}}
= \sum_{i=1}^{n}\alpha_i - \frac{1}{2}\sum_{i=1}^{n}\sum_{j=1}^{n}
\alpha_i\alpha_j y_i y_j\, x_i^\top x_j .$$
<p>Call this $D(\alpha)$. It is the value the Lagrangian takes for the best possible $(w,b,\xi)$ given
$\alpha$; the dual problem maximises it over the multipliers.</p>

<h3>The dual problem</h3>
<p>The dual is obtained by maximising $D(\alpha)$ subject to the constraints that came out of
stationarity ($\sum_i\alpha_i y_i=0$) and the sign conditions on the multipliers
($\alpha_i \ge 0$, $\mu_i = C-\alpha_i \ge 0$):</p>
$$\begin{aligned}
\max_{\alpha}\quad & \sum_{i=1}^{n}\alpha_i
 - \frac{1}{2}\sum_{i=1}^{n}\sum_{j=1}^{n}\alpha_i\alpha_j y_i y_j\, x_i^\top x_j \\
\text{s.t.}\quad & \sum_{i=1}^{n}\alpha_i y_i = 0, \\
& 0 \le \alpha_i \le C, \qquad i=1,\dots,n .
\end{aligned}$$
<p>Writing $Q_{ij} = y_i y_j x_i^\top x_j$ and $Q = \operatorname{diag}(y)\,K\,\operatorname{diag}(y)$
with $K_{ij} = x_i^\top x_j$, the same problem reads</p>
$$\max_{\alpha}\;\; \mathbf{1}^\top\alpha - \tfrac{1}{2}\alpha^\top Q\alpha
\quad\text{s.t.}\quad y^\top\alpha = 0,\;\; 0 \le \alpha \le C\mathbf{1}.$$
<p>Two properties matter. First, $Q$ is positive semidefinite (it is a Gram matrix with rows and
columns sign-flipped), so $-\tfrac12\alpha^\top Q\alpha$ is concave and the problem is a concave
maximisation over a convex set — a well-posed convex program with a unique optimal <em>value</em>
(though the optimal $\alpha$ need not be unique when $Q$ is singular). Second, the only place the data
appears is inside $x_i^\top x_j$: $n(n+1)/2$ numbers, not $nd$ numbers.</p>

<h3>Weak duality, strong duality, Slater's condition, duality gap</h3>
<p>For any primal-feasible $(w,b,\xi)$ and any dual-feasible $\alpha$, the Lagrangian satisfies
$\mathcal{L}(w,b,\xi,\alpha) \le \tfrac12\lVert w\rVert^2 + C\sum_i\xi_i$, because each term
$-\alpha_i g_i$ is non-positive when $g_i \le 0$ and $\alpha_i \ge 0$. Minimising the left over
$(w,b,\xi)$ and maximising over $\alpha$ gives</p>
$$d^{*} = \max_{\alpha \text{ feasible}} \min_{w,b,\xi}\mathcal{L}
\;\;\le\;\; \min_{w,b,\xi \text{ feasible}} \max_{\alpha}\mathcal{L} = p^{*},$$
<p>which is <strong>weak duality</strong>: the dual optimum never exceeds the primal optimum. The
difference $p^* - d^* \ge 0$ is the <strong>duality gap</strong>.</p>
<p><strong>Strong duality</strong> is the statement $p^* = d^*$, that is, zero gap. A sufficient
condition is <strong>Slater's condition</strong>: there exists a point that is strictly feasible for
all inequality constraints. For the soft-margin SVM, take any $w$ and $b$; then choose
$\xi_i = \max\{0,\,1-y_i(w^\top x_i+b)\} + 1$, which is strictly positive for every $i$ and makes
$y_i(w^\top x_i+b) \ge 1-\xi_i$ hold strictly. Since $\xi_i \gt  0$ strictly and the objective is finite
for every $C\gt 0$, Slater holds, the problem is strongly dual, and the gap is exactly zero. (For the hard
margin, $\xi$ is absent and Slater demands strict separability — which is precisely the condition under
which the hard-margin problem is solvable at all.) In practice, whenever the primal is feasible, the
dual optimum equals the primal optimum, so solving the dual is not an approximation.</p>
<div class="callout tip"><p class="c-title">Intuition</p><p>Weak duality gives you a certificate: any
dual-feasible $\alpha$ yields a number $D(\alpha)$ that no primal solution can beat, so $D(\alpha)$ is
a lower bound you can compute without solving anything. If you also produce a primal-feasible point
whose objective equals $D(\alpha)$, you have proved optimality of both, with no search left to do.
That is exactly how a solver's stopping rule works.</p></div>

<h3>The KKT conditions</h3>
<p>Because the problem is convex, the constraints are affine and Slater holds, the KKT conditions are
necessary <em>and</em> sufficient for optimality. A triple $(w^*,b^*,\xi^*,\alpha^*,\mu^*)$ is optimal
if and only if all six groups hold:</p>
$$\begin{aligned}
&\text{(1) stationarity:}\quad && w^* - \sum_i \alpha_i^* y_i x_i = 0,\qquad
 \sum_i \alpha_i^* y_i = 0,\qquad \alpha_i^* + \mu_i^* = C;\\
&\text{(2) primal feasibility:}\quad && y_i\big(w^{*\top}x_i + b^*\big) \ge 1-\xi_i^*,\qquad \xi_i^* \ge 0;\\
&\text{(3) dual feasibility:}\quad && \alpha_i^* \ge 0,\qquad \mu_i^* \ge 0;\\
&\text{(4) complementary slackness:}\quad && \alpha_i^*\Big[y_i\big(w^{*\top}x_i+b^*\big)-1+\xi_i^*\Big] = 0;\\
&\text{(5) complementary slackness:}\quad && \mu_i^*\,\xi_i^* = 0.
\end{aligned}$$
<p><strong>Complementary slackness</strong> is the workhorse. It says a multiplier can be positive only
if its constraint is active. Reading (4) with (3): if $\alpha_i^* \gt  0$ then
$y_i(w^{*\top}x_i+b^*) = 1-\xi_i^*$, so the point sits exactly on the margin (if $\xi_i^*=0$) or
inside it (if $\xi_i^*\gt 0$). Reading (5) with $\mu_i = C-\alpha_i$: if $\alpha_i^* \lt  C$ then
$\mu_i^* \gt  0$ and therefore $\xi_i^* = 0$; the point has no slack. Combining both: for a free support
vector with $0\lt \alpha_i^*\lt C$ we get $\xi_i^*=0$ and $y_i(w^{*\top}x_i+b^*)=1$ exactly.</p>

<h3>Recovering $w^*$ and $b^*$</h3>
<p>The weight vector is immediate from stationarity:</p>
$$w^{*} = \sum_{i=1}^{n}\alpha_i^{*} y_i x_i .$$
<p>The bias is not determined by the dual objective — any $b$ gives the same dual value, because the
dual constraint $\sum_i\alpha_i y_i=0$ has already annihilated it. It is pinned down by the margin
equations instead. For any free support vector $i$ with $0\lt \alpha_i^*\lt C$, KKT gives
$y_i(w^{*\top}x_i+b^*)=1$; multiply by $y_i$ (which is $\pm1$ and equals its own inverse) to get</p>
$$b^{*} = y_i - w^{*\top}x_i = y_i - \sum_{j=1}^{n}\alpha_j^{*} y_j\, x_j^\top x_i .$$
<p>Any single free support vector suffices. In floating-point arithmetic it is far better to average
over all of them, since each one carries a small numerical error:</p>
$$b^{*} = \frac{1}{|F|}\sum_{i\in F}\Big(y_i - \sum_{j}\alpha_j^{*}y_j\,x_j^\top x_i\Big),
\qquad F = \{\,i : 0\lt \alpha_i^*\lt C\,\}.$$
<p>If $F$ is empty — every multiplier is at $0$ or $C$ — no equation pins $b$ down, but KKT still
confines it to an interval. From $\alpha_i=C$ we know $y_i(w^{*\top}x_i+b^*)\le 1$, so</p>
$$-1 - w^{*\top}x_i \;\le\; b^* \;\le\; 1 - w^{*\top}x_i$$
<p>for every $i$ with $\alpha_i^*=C$, and any value in the intersection of these intervals is optimal.
Taking the midpoint is the standard choice.</p>

<h3>Why most $\alpha_i$ are zero: sparsity and support vectors</h3>
<p>Take a point that is correctly classified and comfortably outside the margin, so
$y_i(w^{*\top}x_i+b^*) \gt  1$. Then the bracket in complementary slackness (4) is strictly positive, so
$\alpha_i^*$ must be zero. Such a point contributes nothing to $w^*$ and nothing to the decision
function. Conversely a point with $\alpha_i^*\gt 0$ must sit on or inside the margin. Hence the classifier
is built only from points the margin actually touches:</p>
<div class="steps"><ol>
<li>$\alpha_i^*=0$: correctly classified, outside the margin ($y_if(x_i)\ge 1$). Not used.</li>
<li>$0\lt \alpha_i^*\lt C$: free support vector, exactly on the margin ($y_if(x_i)=1$, $\xi_i=0$). Used, and it determines $b$.</li>
<li>$\alpha_i^*=C$: bounded support vector, on or inside the margin, possibly misclassified ($y_if(x_i)\le 1$, $\xi_i\ge 0$). Used, but it does not determine $b$.</li>
</ol></div>
<p>The number of nonzero $\alpha_i$ is typically a small fraction of $n$ and, importantly, it is
governed by the geometry rather than by $n$: adding training points that are already well classified
leaves the solution unchanged. That is why the SVM's effective capacity is measured by its number of
support vectors, and why the leave-one-out error is bounded by (number of support vectors)/$n$.</p>

<h3>The primal-dual relationship</h3>
<table class="tbl"><thead><tr><th>Primal object</th><th>Dual counterpart</th><th>Meaning of the pairing</th></tr></thead><tbody>
<tr><td>$w \in \mathbb{R}^d$</td><td>$\alpha \in \mathbb{R}^n$</td><td>$w^*=\sum_i\alpha_i^*y_ix_i$; the primal variable is rebuilt from the multipliers</td></tr>
<tr><td>$b \in \mathbb{R}$</td><td>$\sum_i\alpha_i y_i = 0$</td><td>the bias becomes an equality constraint because $\partial\mathcal{L}/\partial b=0$</td></tr>
<tr><td>$\xi_i \ge 0$</td><td>$0 \le \alpha_i \le C$</td><td>$\mu_i = C-\alpha_i \ge 0$ turns the slack price into a box</td></tr>
<tr><td>$n$ margin constraints</td><td>$\alpha_i \ge 0$</td><td>one multiplier per constraint</td></tr>
<tr><td>$\tfrac12\lVert w\rVert^2 + C\sum_i\xi_i$</td><td>$\sum_i\alpha_i - \tfrac12\alpha^\top Q\alpha$</td><td>same optimal value by strong duality</td></tr>
<tr><td>$y_i(w^\top x_i+b)\ge 1-\xi_i$ active</td><td>$\alpha_i\gt 0$</td><td>complementary slackness</td></tr>
<tr><td>$\xi_i\gt 0$</td><td>$\alpha_i = C$</td><td>$\mu_i\xi_i=0$ with $\mu_i=C-\alpha_i$</td></tr>
<tr><td>dimension $d$ enters</td><td>only $x_i^\top x_j$ enters</td><td>the door to kernels</td></tr>
</tbody></table>

<h3>Complexity</h3>
<p>The dual has $n$ unknowns, $2n$ box bounds and one equality, and its data is the $n\times n$ matrix
$Q$. Forming $Q$ costs $O(n^2 d)$ time and $O(n^2)$ memory, or $O(n^2)$ memory-free if entries are
computed on demand. A generic interior-point quadratic-programming solver needs $O(n^3)$ time and
$O(n^2)$ memory per iteration-independent solve. Sequential minimal optimisation, which updates two
multipliers at a time, costs $O(n)$ per pair update and $O(n^2)$ for a full sweep over the data set;
the number of sweeps depends on $C$ and on the conditioning of $Q$ but is typically modest in
practice. Note the asymmetry with the primal: the primal's cost grows with $d$, the dual's with $n$.
For $n$ in the thousands the dual is comfortable; for $n$ in the millions neither is, and one switches
to linear-time approximations such as linear SVM solvers or kernel approximations.</p>

<h2>Algorithm and Working</h2>
<p>Because of the single equality constraint, the dual is solved by <em>decomposition</em>: hold $n-2$
multipliers fixed and optimise the remaining two in closed form. Choosing the pair to be the one that
most violates KKT gives sequential minimal optimisation (SMO).</p>
<div class="steps"><ol>
<li>Compute the Gram matrix $K_{ij}=x_i^\top x_j$ and $Q_{ij}=y_iy_jK_{ij}$.</li>
<li>Initialise $\alpha = 0$ and $b = 0$. Then $f(x_i)=0$ for all $i$, so every positive point violates the margin constraint and the first updates will pick them.</li>
<li>Find a multiplier $\alpha_i$ that violates KKT (margin constraint violated while $\alpha_i\lt C$, or $\alpha_i\gt 0$ while the point is outside the margin). If none, stop: the solution is optimal.</li>
<li>Choose a second multiplier $\alpha_j$ (for instance the one with the largest prediction error difference $|E_i-E_j|$).</li>
<li>Compute the feasible interval $[L,H]$ for $\alpha_j$ from the equality constraint and the box, then the unconstrained maximiser along that direction, and clip it into $[L,H]$.</li>
<li>Set $\alpha_i$ so that $\sum_k\alpha_ky_k=0$ still holds, and update $b$ from the KKT equation of whichever multiplier ended up free.</li>
<li>Repeat until every multiplier satisfies KKT within tolerance; then compute $w^*$ and the support set.</li>
</ol></div>
<pre><code class="lang-text">INPUT : Gram matrix K (n x n), labels y (n), box bound C, tolerance tol
OUTPUT: alpha, b

alpha &lt;- 0 ; b &lt;- 0
repeat
    changed &lt;- false
    for i = 1 .. n:
        E_i &lt;- sum_k alpha_k y_k K[k][i] + b - y_i
        if KKT violated at i:
            pick j != i                       # e.g. largest |E_i - E_j|
            E_j &lt;- sum_k alpha_k y_k K[k][j] + b - y_j
            derive [L, H] from y_i, y_j, alpha_i, alpha_j, C
            if L &gt;= H: continue
            eta &lt;- 2 Q[i][j] - Q[i][i] - Q[j][j]
            if eta &gt;= 0: continue
            alpha_j &lt;- clip( alpha_j - y_j (E_i - E_j)/eta , L, H )
            alpha_i &lt;- alpha_i + y_i y_j (alpha_j_old - alpha_j)
            update b from the KKT equation of the free multiplier
            changed &lt;- true
until not changed
return alpha, b</code></pre>
<p><strong>Training versus prediction.</strong> Training outputs the support vectors (those with
$\alpha_i\gt 0$), their coefficients $\alpha_iy_i$, and $b$. Prediction evaluates
$f(x)=\sum_i\alpha_iy_i\,x_i^\top x+b$ over support vectors only, so the cost is
$O(n_{\text{SV}}\cdot d)$ per test point rather than $O(nd)$.</p>
<p><strong>Hyperparameters.</strong> Only $C$ (plus the kernel parameters on the next page). Small $C$
means cheap slack, a wider margin and more bounded support vectors; large $C$ means expensive slack and
a solution closer to the hard-margin one, with fewer but more influential support vectors. $C$ is
selected by cross-validation, usually on a logarithmic grid such as $2^{-5},\dots,2^{5}$ together with
the kernel parameters. Input features should be standardised first, since the kernel and therefore the
margin scale depend on the units of $x$.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>The dual constraints are a box plus one equality — trivial to project onto, and the basis of every practical SVM solver.</li>
<li>The data enters only as inner products, which makes the kernel extension a one-line substitution.</li>
<li>The solution is sparse; only support vectors are stored and evaluated.</li>
<li>Problem size depends on $n$, not on the feature dimension, which suits very wide data.</li>
<li>Strong duality holds, so the dual optimum is the primal optimum and the dual value certifies optimality.</li>
<li>Complementary slackness gives a free diagnostic: it tells you which points are on the margin, which are bounded, and which are irrelevant.</li>
</ul>
<h3>Disadvantages and limitations</h3>
<ul>
<li>The Gram matrix is $n\times n$; memory grows quadratically and becomes the binding constraint for large data sets.</li>
<li>Solving the dual is iterative and its speed depends on $C$ and on the conditioning of $Q$; badly scaled features slow it down considerably.</li>
<li>The optimal $\alpha$ is not unique when $Q$ is singular (duplicate points, collinear features), though $w^*$ and the decision function are.</li>
<li>$b^*$ must be recovered separately and is numerically delicate when no free support vector exists.</li>
<li>The dual does not give the primal slacks $\xi_i$ directly; they are recomputed from
$\xi_i=\max\{0,1-y_if(x_i)\}$.</li>
<li>Duality is a property of convex problems. Replace the hinge loss by a non-convex loss and the dual is no longer exact.</li>
</ul>
<h3>When to use it</h3>
<p>Use the dual formulation whenever $d \ge n$, whenever a kernel will be used, and whenever the
support-vector structure is itself informative (outlier detection, active learning, model inspection).
Prefer a primal solver when $n$ is large and $d$ small, or when a linear kernel is enough, because
primal methods such as stochastic subgradient descent or coordinate descent on $w$ touch only $O(nd)$
numbers.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — the dual on two symmetric points</p>
<p><strong>Given.</strong> Two training points $x_1=(1,1)$ with $y_1=+1$ and $x_2=(-1,-1)$ with
$y_2=-1$. Use the hard-margin dual (equivalently $C=\infty$).</p>
<p><strong>Find.</strong> The optimal $\alpha$, then $w^*$, $b^*$, the margin, and the dual and primal
objective values.</p>
<p><strong>Formula.</strong> $\max_\alpha \sum_i\alpha_i-\tfrac12\sum_{i,j}\alpha_i\alpha_jy_iy_jx_i^\top x_j$
subject to $\alpha_i\ge0$ and $\sum_i\alpha_iy_i=0$.</p>
<p><strong>Step 1 — Gram entries.</strong> $x_1^\top x_1 = 1+1 = 2$; $x_2^\top x_2 = 1+1 = 2$;
$x_1^\top x_2 = 1\cdot(-1)+1\cdot(-1) = -2$.</p>
<p><strong>Step 2 — build $Q$.</strong> $Q_{ij}=y_iy_jx_i^\top x_j$, with $y_1y_2=-1$:
$Q_{11}=2$, $Q_{22}=2$, $Q_{12}=Q_{21}=(-1)(-2)=2$. So $Q$ is the all-ones matrix times $2$.</p>
<p><strong>Step 3 — use the equality constraint.</strong> $\alpha_1(+1)+\alpha_2(-1)=0$ gives
$\alpha_1=\alpha_2=a$.</p>
<p><strong>Step 4 — write the objective in $a$.</strong>
$\sum_i\alpha_i = 2a$. The quadratic part is
$\tfrac12\big(Q_{11}a^2+2Q_{12}a^2+Q_{22}a^2\big)
=\tfrac12\big(2a^2+4a^2+2a^2\big)=\tfrac12(8a^2)=4a^2$.
So $D(a)=2a-4a^2$.</p>
<p><strong>Step 5 — maximise.</strong> $D'(a)=2-8a=0$ gives $a=\tfrac14$; $D''=-8&lt;0$ so it is a
maximum. $D(\tfrac14)=2\cdot\tfrac14-4\cdot\tfrac1{16}=\tfrac12-\tfrac14=\tfrac14$.</p>
<p><strong>Step 6 — recover $w^*$.</strong>
$w^*=\alpha_1y_1x_1+\alpha_2y_2x_2=\tfrac14(1,1)-\tfrac14(-1,-1)
=(\tfrac14+\tfrac14,\ \tfrac14+\tfrac14)=(\tfrac12,\tfrac12)$.</p>
<p><strong>Step 7 — recover $b^*$.</strong> $\alpha_1=\tfrac14$ is free, so
$y_1(w^{*\top}x_1+b^*)=1$:
$w^{*\top}x_1 = \tfrac12+\tfrac12 = 1$, hence $1+b^*=1$ and $b^*=0$.</p>
<p><strong>Step 8 — margin and objective.</strong>
$\lVert w^*\rVert=\sqrt{0.25+0.25}=\sqrt{0.5}=0.7071$, so the margin is
$2/0.7071=2.8284=2\sqrt2$. Primal value $\tfrac12\lVert w^*\rVert^2=0.25$, equal to the dual value:
gap zero.</p>
<p><strong>Answer.</strong> $\alpha^*=(\tfrac14,\tfrac14)$, $w^*=(0.5,0.5)$, $b^*=0$, margin
$2\sqrt2\approx2.828$, decision boundary $x_1+x_2=0$, dual $=$ primal $=0.25$.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting the $y_iy_j$ factor and using
$Q_{12}=-2$ instead of $+2$. That would give $D(a)=2a-0$ and an unbounded objective — a clear signal
that the sign was dropped.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — three points, one zero multiplier, KKT verification</p>
<p><strong>Given.</strong> $x_1=(3,3)$, $y_1=+1$; $x_2=(4,3)$, $y_2=+1$; $x_3=(1,1)$, $y_3=-1$.
Hard margin.</p>
<p><strong>Find.</strong> The dual solution, $w^*$, $b^*$, the margin, and a verification that the
multiplier that came out zero is genuinely optimal.</p>
<p><strong>Formula.</strong> Same dual as Problem 1.</p>
<p><strong>Step 1 — Gram matrix.</strong> $x_1^\top x_1=18$, $x_2^\top x_2=25$, $x_3^\top x_3=2$,
$x_1^\top x_2=21$, $x_1^\top x_3=6$, $x_2^\top x_3=7$.</p>
<p><strong>Step 2 — $Q$ with signs.</strong> $y_1y_2=+1$, $y_1y_3=-1$, $y_2y_3=-1$, so
$Q_{11}=18$, $Q_{22}=25$, $Q_{33}=2$, $Q_{12}=21$, $Q_{13}=-6$, $Q_{23}=-7$.</p>
<p><strong>Step 3 — guess the support set.</strong> The points $x_1$ and $x_3$ are the two that come
closest to each other across the boundary, so try $\alpha_2=0$ and $\alpha_1=\alpha_3=a$ (the equality
$\alpha_1+\alpha_2-\alpha_3=0$ then holds).</p>
<p><strong>Step 4 — objective in $a$.</strong> $\sum_i\alpha_i=2a$. Quadratic part:
$\tfrac12\big(Q_{11}a^2+2Q_{13}a^2+Q_{33}a^2\big)
=\tfrac12\big(18a^2+2(-6)a^2+2a^2\big)=\tfrac12(8a^2)=4a^2$.
So $D(a)=2a-4a^2$, maximised at $a=\tfrac14$ with value $0.25$.</p>
<p><strong>Step 5 — recover the primal.</strong>
$w^*=\tfrac14(3,3)-\tfrac14(1,1)=(\tfrac34-\tfrac14,\ \tfrac34-\tfrac14)=(0.5,0.5)$.
For $x_1$: $w^{*\top}x_1=1.5+1.5=3$, so $3+b^*=1$ and $b^*=-2$.</p>
<p><strong>Step 6 — margin.</strong> $\lVert w^*\rVert=\sqrt{0.5}=0.7071$, margin
$=2.8284=2\sqrt2$. Primal value $\tfrac12\lVert w^*\rVert^2=0.25$ equals the dual value.</p>
<p><strong>Step 7 — verify $\alpha_2=0$.</strong> Complementary slackness requires
$y_2f(x_2)\ge1$: $f(x_2)=0.5\cdot4+0.5\cdot3-2=2+1.5-2=1.5$, and $y_2f(x_2)=1.5&gt;1$, so
$\alpha_2=0$ is consistent. Optimality also requires the derivative in the $\alpha_2$ direction to be
non-positive there:
$\partial D/\partial\alpha_2 = 1-(Q\alpha)_2 = 1-\big(21\cdot0.25+25\cdot0-7\cdot0.25\big)
=1-(5.25-1.75)=1-3.5=-2.5&lt;0$. Increasing $\alpha_2$ would lower the objective, so it stays at zero.</p>
<p><strong>Answer.</strong> $\alpha^*=(0.25,\,0,\,0.25)$, $w^*=(0.5,0.5)$, $b^*=-2$, margin
$2\sqrt2$, dual $=$ primal $=0.25$, and $x_2$ is not a support vector even though it is on the same
side as $x_1$.</p>
<p class="p-note"><strong>Common mistake.</strong> Concluding that a point is a support vector because
it is close to the boundary. Support-hood is a property of the multiplier, not of the distance; $x_2$
is farther out than $x_1$ and gets $\alpha_2=0$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — soft margin where the box binds</p>
<p><strong>Given.</strong> $x_1=(0,0)$, $y_1=+1$; $x_2=(1,0)$, $y_2=-1$; $x_3=(1,1)$, $y_3=+1$; and
$C=1$. The classes interleave, so no hyperplane separates them.</p>
<p><strong>Find.</strong> The dual solution, $w^*$, $b^*$, the slacks, and both objective values.</p>
<p><strong>Formula.</strong> $\max_\alpha \sum_i\alpha_i-\tfrac12\alpha^\top Q\alpha$ with
$\sum_i\alpha_iy_i=0$ and $0\le\alpha_i\le C$.</p>
<p><strong>Step 1 — Gram matrix.</strong> $x_1^\top x_1=0$, $x_1^\top x_2=0$, $x_1^\top x_3=0$,
$x_2^\top x_2=1$, $x_2^\top x_3=1$, $x_3^\top x_3=2$.</p>
<p><strong>Step 2 — $Q$ with signs.</strong> $y_1y_2=-1$, $y_1y_3=+1$, $y_2y_3=-1$:
$Q_{11}=0$, $Q_{22}=1$, $Q_{33}=2$, $Q_{12}=0$, $Q_{13}=0$, $Q_{23}=-1$.</p>
<p><strong>Step 3 — eliminate $\alpha_2$.</strong> The equality is $\alpha_1-\alpha_2+\alpha_3=0$, so
$\alpha_2=\alpha_1+\alpha_3$. Write $s=\alpha_1+\alpha_3$; then $\sum_i\alpha_i=2s$.</p>
<p><strong>Step 4 — expand the quadratic form.</strong></p>
$$\begin{aligned}
\tfrac12\alpha^\top Q\alpha
&=\tfrac12\big(Q_{22}\alpha_2^2+2Q_{23}\alpha_2\alpha_3+Q_{33}\alpha_3^2\big)
=\tfrac12\big(s^2-2s\alpha_3+2\alpha_3^2\big)\\
&=\tfrac12\big(\alpha_1^2+2\alpha_1\alpha_3+\alpha_3^2-2\alpha_1\alpha_3-2\alpha_3^2+2\alpha_3^2\big)
=\tfrac12\big(\alpha_1^2+\alpha_3^2\big),
\end{aligned}$$
<p>so $D=2s-\tfrac12(\alpha_1^2+\alpha_3^2)$. Every mixed term has cancelled.</p>
<p><strong>Step 5 — use the box.</strong> The constraint $\alpha_2\le C=1$ reads $s\le1$. For a fixed
$s$ the penalty $\tfrac12(\alpha_1^2+\alpha_3^2)$ is smallest when $\alpha_1=\alpha_3=s/2$, giving
$D(s)=2s-\tfrac12\cdot2\cdot(s/2)^2=2s-\tfrac{s^2}{4}$. Since $D'(s)=2-s/2&gt;0$ on $[0,1]$, the
maximum is at $s=1$: $\alpha^*=(0.5,\,1,\,0.5)$.</p>
<p><strong>Step 6 — value.</strong> $D=2-\tfrac14=1.75$.</p>
<p><strong>Step 7 — recover the primal.</strong>
$w^*=0.5(0,0)-1(1,0)+0.5(1,1)=(-0.5,\,0.5)$.
$\alpha_1=0.5$ is free, so $w^{*\top}x_1+b^*=0+b^*=1$ gives $b^*=1$. Check on $x_3$:
$w^{*\top}x_3=-0.5+0.5=0$, and $0+1=1=y_3$, consistent.</p>
<p><strong>Step 8 — slacks and primal value.</strong>
$f(x_1)=1$, $f(x_2)=-0.5+1=0.5$, $f(x_3)=1$. Then
$\xi_1=\max(0,1-1)=0$, $\xi_2=\max(0,1-(-1)(0.5))=1.5$, $\xi_3=0$. Primal
$=\tfrac12(0.25+0.25)+1\cdot(0+1.5+0)=0.25+1.5=1.75$.</p>
<p><strong>Answer.</strong> $\alpha^*=(0.5,1,0.5)$, $w^*=(-0.5,0.5)$, $b^*=1$, slacks $(0,1.5,0)$,
dual $=$ primal $=1.75$, gap zero. The middle point sits at the top of the box, $\alpha_2=C$, exactly
as KKT requires for a point deep inside the margin.</p>
<p class="p-note"><strong>Common mistake.</strong> Maximising $2s-\tfrac12(\alpha_1^2+\alpha_3^2)$
without imposing $s\le C$. Ignoring $\alpha_2\le1$ lets $s$ grow to $4$ and produces a solution that
violates the box.</p>
</div>

<div class="problem">
<p class="p-title">Problem 4 (interview) — what changing $C$ does to the multipliers</p>
<p><strong>Given.</strong> The same three points as Problem 3, now with $C=0.25$.</p>
<p><strong>Find.</strong> $\alpha^*$, $w^*$, $b^*$, the slacks, and the two objective values; comment
on the trend.</p>
<p><strong>Formula.</strong> As in Problem 3, $D(s)=2s-s^2/4$ with $s=\alpha_1+\alpha_3=\alpha_2\le C$.</p>
<p><strong>Step 1 — locate the optimum.</strong> $D$ is increasing in $s$, so $s=C=0.25$. With
$\alpha_1=\alpha_3=s/2$: $\alpha^*=(0.125,\,0.25,\,0.125)$.</p>
<p><strong>Step 2 — value.</strong>
$D=2(0.25)-\tfrac12(0.125^2+0.125^2)=0.5-\tfrac12(0.015625+0.015625)=0.5-0.015625=0.484375$.</p>
<p><strong>Step 3 — primal variables.</strong>
$w^*=0.125(0,0)-0.25(1,0)+0.125(1,1)=(-0.125,\,0.125)$.
$\alpha_1=0.125\in(0,0.25)$ is free, so $b^*=1$ again.</p>
<p><strong>Step 4 — slacks.</strong> $f(x_1)=1$, $f(x_2)=-0.125+1=0.875$,
$f(x_3)=0+1=1$. So $\xi_2=\max(0,1+0.875)=1.875$ and $\xi_1=\xi_3=0$.</p>
<p><strong>Step 5 — check duality.</strong>
Primal $=\tfrac12(0.015625+0.015625)+0.25(1.875)=0.015625+0.46875=0.484375$, equal to $D$.</p>
<p><strong>Step 6 — interpret.</strong> $\lVert w^*\rVert=\sqrt{0.125^2+0.125^2}=\sqrt{0.03125}=0.17678$,
so the margin has grown from $2/0.7071=2.828$ at $C=1$ to $2/0.17678=11.314$ here — a factor of
four, exactly the factor by which $w^*$ shrank. Every multiplier also shrank by the same factor
$0.25$: while the box is the binding constraint the whole solution scales with $C$, which is why small
$C$ gives a wide, heavily regularised margin.</p>
<p><strong>Answer.</strong> $\alpha^*=(0.125,0.25,0.125)$, $w^*=(-0.125,0.125)$, $b^*=1$, slacks
$(0,1.875,0)$, dual $=$ primal $=0.484375$.</p>
<p class="p-note"><strong>Common mistake.</strong> Assuming $b^*$ changes with $C$. Here it does not,
because the free support vector $x_1$ sits at the origin and the margin equation there is independent
of $w^*$.</p>
</div>

<h2>Python Implementation</h2>
<p>The script below solves the dual from scratch with SMO and then checks the result against
scikit-learn. It needs only <code>numpy</code> and <code>scikit-learn</code>.</p>
<pre><code class="lang-python">import numpy as np
from sklearn.svm import SVC

def smo(K, y, C, tol=1e-6, max_passes=60, seed=0):
    """Dual SMO (Platt): returns alpha and b for
       max_a sum a - 0.5 a'Qa  s.t.  0 &lt;= a &lt;= C,  y'a = 0."""
    rng = np.random.default_rng(seed)
    n = len(y); Q = np.outer(y, y) * K
    a = np.zeros(n); b = 0.0; passes = 0
    while passes &lt; max_passes:
        changed = 0
        for i in range(n):
            Ei = (a * y) @ K[:, i] + b - y[i]
            if not ((y[i]*Ei &lt; -tol and a[i] &lt; C) or (y[i]*Ei &gt; tol and a[i] &gt; 0)):
                continue
            j = (i + rng.integers(1, n)) % n
            Ej = (a * y) @ K[:, j] + b - y[j]
            ai0, aj0 = a[i], a[j]
            if y[i] != y[j]:
                L, H = max(0.0, aj0 - ai0), min(C, C + aj0 - ai0)
            else:
                L, H = max(0.0, ai0 + aj0 - C), min(C, ai0 + aj0)
            if L &gt;= H:
                continue
            eta = 2*Q[i, j] - Q[i, i] - Q[j, j]
            if eta &gt;= 0:
                continue
            aj = min(H, max(L, aj0 - y[j]*(Ei - Ej)/eta))
            if abs(aj - aj0) &lt; 1e-12:
                continue
            ai = ai0 + y[i]*y[j]*(aj0 - aj)
            a[i], a[j] = ai, aj
            b1 = b - Ei - y[i]*(ai-ai0)*K[i, i] - y[j]*(aj-aj0)*K[i, j]
            b2 = b - Ej - y[i]*(ai-ai0)*K[i, j] - y[j]*(aj-aj0)*K[j, j]
            b = b1 if 0 &lt; ai &lt; C else (b2 if 0 &lt; aj &lt; C else 0.5*(b1 + b2))
            changed += 1
        passes = passes + 1 if changed == 0 else 0
    return a, b

def show(v, d=4):
    v = np.round(v, d)
    return np.where(np.abs(v) &lt; 10**-d, 0.0, v)

X = np.array([[2., 2.], [2., 3.], [3., 2.], [0., 0.], [0.5, 0.], [-0.2, 0.4]])
y = np.array([1., 1., 1., -1., -1., -1.])
K = X @ X.T; Q = np.outer(y, y) * K

for C in (1.0, 0.2):
    a, b = smo(K, y, C)
    w = (a * y) @ X
    dual = a.sum() - 0.5 * a @ Q @ a
    primal = 0.5 * w @ w + C * np.maximum(0, 1 - y*(X @ w + b)).sum()
    print("C =", C, " alpha =", show(a), " b =", round(b, 4))
    print("   w =", show(w), " |w| =", round(np.linalg.norm(w), 4),
          " margin =", round(2/np.linalg.norm(w), 4))
    print("   dual =", round(dual, 6), " primal =", round(primal, 6),
          " gap =", round(primal - dual, 6))
    print("   y*f(x) =", show(y*(X @ w + b)))

clf = SVC(kernel="linear", C=1.0).fit(X, y)
print("sklearn w =", show(clf.coef_[0]), " b =", round(clf.intercept_[0], 4),
      " alpha =", show(np.abs(clf.dual_coef_[0])), " SV =", clf.support_)</code></pre>
<p><strong>What the important lines do.</strong> <code>Q = np.outer(y, y) * K</code> builds the signed
Gram matrix once; every later expression uses it. Inside the loop, <code>Ei</code> is the current
prediction error $f(x_i)-y_i$ and the <code>if</code> test is exactly the KKT violation test: the margin
constraint is violated while $\alpha_i&lt;C$, or the point is outside the margin while $\alpha_i&gt;0$.
The pair <code>(L, H)</code> is the feasible interval for $\alpha_j$ implied by the equality constraint
and the box; the case <code>y[i] != y[j]</code> moves the two multipliers in opposite directions.
<code>eta</code> is the second derivative of the dual objective along the update direction (its
negation, to be precise); when it is non-positive the update is skipped. The three-way assignment to
<code>b</code> uses whichever multiplier ended up strictly inside the box, which is precisely the KKT
equation of a free support vector, and averages the two candidates when both are free.
<code>show()</code> merely suppresses values like <code>-0.</code> in the printout.</p>
<p><strong>Output and how to read it.</strong></p>
<pre><code class="lang-text">C = 1.0  alpha = [0.32 0.   0.   0.   0.32 0.  ]  b = -1.24
   w = [0.48 0.64]  |w| = 0.8  margin = 2.5
   dual = 0.32  primal = 0.32  gap = 0.0
   y*f(x) = [1.   1.64 1.48 1.24 1.   1.08]
C = 0.2  alpha = [0.2    0.     0.0312 0.     0.2    0.0312]  b = -1.1
   w = [0.4  0.45]  |w| = 0.6021  margin = 3.3218
   dual = 0.28125  primal = 0.28125  gap = 0.0
   y*f(x) = [0.6  1.05 1.   1.1  0.9  1.  ]
sklearn w = [0.48 0.64]  b = -1.24  alpha = [0.32 0.32]  SV = [4 0]</code></pre>
<p>At $C=1$ only points $1$ and $5$ carry weight, each with $\alpha=0.32$; both have
$y_if(x_i)=1$, so both lie exactly on the margin and both are free support vectors — hence $b$ can be
read off either of them. Points $2,3,4,6$ have $\alpha=0$ and $y_if(x_i)&gt;1$, the KKT signature of
irrelevant points. <code>dual</code> and <code>primal</code> agree to six decimals, and <code>gap</code>
is $0.0$: strong duality, measured rather than assumed. Dropping $C$ to $0.2$ caps both multipliers at
the box: $\alpha_1=\alpha_5=0.2$ now sit <em>at</em> the bound with $y_if(x)&lt;1$ (margin violations),
two new points $3$ and $6$ become free support vectors at $\alpha=0.0312$, $\lVert w\rVert$ shrinks
from $0.8$ to $0.6021$ and the margin widens from $2.5$ to $3.3218$. The scikit-learn block reproduces
$w$, $b$ and the nonzero multipliers exactly, which is the check that the from-scratch loop converged
to the true optimum rather than to something merely feasible.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Aspect</th><th>Primal formulation</th><th>Dual formulation</th></tr></thead><tbody>
<tr><td>Unknowns</td><td>$d+1+n$: $w$, $b$, $\xi$</td><td>$n$: $\alpha$</td></tr>
<tr><td>Constraints</td><td>$2n$ inequalities</td><td>one equality plus a box</td></tr>
<tr><td>Data usage</td><td>full vectors $x_i$</td><td>only inner products $x_i^\top x_j$</td></tr>
<tr><td>Kernels</td><td>possible only via explicit $\phi(x)$</td><td>immediate substitution $x_i^\top x_j\to K(x_i,x_j)$</td></tr>
<tr><td>Solution structure</td><td>dense $w$</td><td>sparse $\alpha$, support vectors explicit</td></tr>
<tr><td>Memory</td><td>$O(nd)$</td><td>$O(n^2)$ for the Gram matrix</td></tr>
<tr><td>Best when</td><td>$n$ large, $d$ small, linear kernel</td><td>$d\ge n$, or a nonlinear kernel is needed</td></tr>
<tr><td>Typical solver</td><td>subgradient / coordinate descent on $w$</td><td>SMO / decomposition on $\alpha$</td></tr>
</tbody></table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q1. Why does $\sum_i\alpha_iy_i=0$ appear as a dual constraint rather than as a formula for
$b$?</strong> Because $\mathcal{L}$ is linear in $b$: $\partial\mathcal{L}/\partial b=-\sum_i\alpha_iy_i$
does not contain $b$, so stationarity either forces the sum to zero (and leaves $b$ free) or makes the
Lagrangian unbounded below. Hence $b$ is recovered later from the margin equations of the free support
vectors.</p>
<p><strong>Q2. Where does the upper bound $C$ on $\alpha_i$ come from?</strong> From stationarity in
$\xi_i$: $C-\alpha_i-\mu_i=0$ with $\mu_i\ge0$ gives $\alpha_i\le C$. It is not an extra assumption.</p>
<p><strong>Q3. Why is the dual a maximisation of a concave function?</strong> Because the quadratic
term enters with a minus sign after the substitution, and $Q$ is positive semidefinite, so
$-\tfrac12\alpha^\top Q\alpha$ is concave; a concave function plus a linear one is concave.</p>
<p><strong>Q4. State complementary slackness for the SVM and give its two consequences.</strong>
$\alpha_i[y_i(w^\top x_i+b)-1+\xi_i]=0$ and $(C-\alpha_i)\xi_i=0$. Consequences: $\alpha_i&gt;0$
implies the point is on or inside the margin; $\alpha_i&lt;C$ implies zero slack, so a free support
vector sits exactly on the margin.</p>
<p><strong>Q5. What is the duality gap, and what is it for a feasible SVM?</strong> $p^*-d^*$. It is
zero, by strong duality under Slater's condition.</p>
<h3>Long-answer questions (outline)</h3>
<p><strong>L1. Derive the SVM dual from the soft-margin primal.</strong> Write the primal; form the
Lagrangian with $\alpha_i\ge0$ and $\mu_i\ge0$; differentiate with respect to $w$, $b$, $\xi_i$; state
the three conditions and their meaning; substitute back term by term, showing the cancellation of the
quadratic form, the vanishing $b$ term and the vanishing slack terms; collect the dual objective and
its constraints; then show how $w^*$ and $b^*$ are recovered and why the solution is sparse.</p>
<p><strong>L2. Discuss weak and strong duality and the role of Slater's condition.</strong> Prove weak
duality from the Lagrangian inequality; define the gap; state Slater's condition; exhibit a strictly
feasible point for the soft-margin SVM; conclude zero gap and hence the sufficiency of KKT.</p>
<p><strong>L3. Explain why the dual makes kernels possible.</strong> Point out that the objective and
the decision function use the data only through $x_i^\top x_j$; the weight vector is never needed at
prediction time; therefore replacing the inner product by a kernel function is a valid substitution
that corresponds to a different feature space.</p>
<h3>Derivation-based questions</h3>
<ul>
<li>Show that $\tfrac12\lVert w\rVert^2-\sum_i\alpha_iy_iw^\top x_i=-\tfrac12\alpha^\top Q\alpha$ at the stationary point.</li>
<li>Show that the dual of the hard-margin problem is the soft-margin dual with $C=\infty$.</li>
<li>Starting from the KKT conditions, prove that a point with $y_if(x_i)&gt;1$ must have $\alpha_i=0$.</li>
<li>Derive the interval that contains $b^*$ when every multiplier is at $0$ or $C$.</li>
</ul>
<h3>Common misconceptions</h3>
<ul>
<li>"The dual is an approximation of the primal." It is exact: strong duality gives the same optimal value.</li>
<li>"$\alpha_i$ measures how close point $i$ is to the boundary." It measures how strongly the point constrains the solution; a point exactly on the margin can have $\alpha_i=0$ if other points already pin the boundary.</li>
<li>"All support vectors lie on the margin." Only the free ones do; bounded ones ($\alpha_i=C$) may lie inside the margin or be misclassified.</li>
<li>"$C$ is a dual variable." $C$ is a fixed hyperparameter; it becomes the upper end of the box.</li>
<li>"The dual is always cheaper." It costs $O(n^2)$ memory and becomes prohibitive for very large $n$.</li>
</ul>
`,
  quiz: [
    {
      q: "In the soft-margin SVM dual, where does the upper bound $\\alpha_i \\le C$ come from?",
      options: [
        "It is assumed so that the dual stays bounded",
        "From stationarity in $\\xi_i$: $C-\\alpha_i-\\mu_i=0$ with $\\mu_i\\ge0$",
        "From the equality constraint $\\sum_i\\alpha_iy_i=0$",
        "From the definition of the kernel matrix"
      ],
      answer: 1,
      explain: "Differentiating the Lagrangian with respect to $\\xi_i$ gives $C-\\alpha_i-\\mu_i=0$; with $\\mu_i\\ge0$ this forces $\\alpha_i\\le C$. It is a consequence of the derivation, not an added assumption.",
      level: "basic"
    },
    {
      q: "Which quantity does the dual objective depend on directly?",
      options: [
        "The individual vectors $x_i$",
        "Only the inner products $x_i^\\top x_j$ and the labels",
        "The slacks $\\xi_i$",
        "The bias $b$"
      ],
      answer: 1,
      explain: "After substitution only $\\sum_{i,j}\\alpha_i\\alpha_jy_iy_jx_i^\\top x_j$ survives; $b$ and $\\xi$ have been eliminated, and the vectors appear only through their inner products. This is what makes kernels possible.",
      level: "basic"
    },
    {
      q: "A training point has $y_if(x_i) = 2.1$ at the optimum. What can you say about its multiplier?",
      options: [
        "$\\alpha_i = C$",
        "$0 \lt  \\alpha_i \lt  C$",
        "$\\alpha_i = 0$",
        "It cannot be determined without knowing $C$"
      ],
      answer: 2,
      explain: "Complementary slackness $\\alpha_i[y_if(x_i)-1+\\xi_i]=0$ with $y_if(x_i)-1\gt 0$ forces $\\alpha_i=0$. The point is correctly classified outside the margin and does not affect the solution.",
      level: "intermediate"
    },
    {
      q: "The duality gap $p^*-d^*$ for a feasible soft-margin SVM with $C\gt 0$ is",
      options: [
        "always positive",
        "exactly zero, by strong duality under Slater's condition",
        "positive but bounded by $C$",
        "zero only when the data are linearly separable"
      ],
      answer: 1,
      explain: "The problem is convex with affine constraints and a strictly feasible point exists (choose all $\\xi_i$ large), so Slater's condition holds and the gap is zero regardless of separability.",
      level: "intermediate"
    },
    {
      q: "Why is the optimal $b^*$ not determined by the dual objective?",
      options: [
        "Because $b$ is not part of the SVM",
        "Because the dual constraint $\\sum_i\\alpha_iy_i=0$ has eliminated $b$ from the Lagrangian",
        "Because $b$ is always zero",
        "Because $b$ is set by cross-validation"
      ],
      answer: 1,
      explain: "$\\mathcal{L}$ is linear in $b$; stationarity forces $\\sum_i\\alpha_iy_i=0$, which removes $b$ entirely. It is recovered afterwards from $y_i(w^{\\top}x_i+b)=1$ at a free support vector.",
      level: "intermediate"
    },
    {
      q: "For the two-point problem $x_1=(1,1),y_1=+1$ and $x_2=(-1,-1),y_2=-1$, the optimal dual value is",
      options: ["$0.25$", "$0.5$", "$1.0$", "$2.0$"],
      answer: 0,
      explain: "With $\\alpha_1=\\alpha_2=a$ the objective is $2a-4a^2$, maximised at $a=1/4$ with value $2(1/4)-4(1/16)=0.25$, equal to $\\tfrac12\\lVert w\\rVert^2=\\tfrac12(0.5)$.",
      level: "advanced"
    },
    {
      q: "In SMO, why are two multipliers updated at once rather than one?",
      options: [
        "To halve the number of iterations",
        "Because the equality constraint $\\sum_i\\alpha_iy_i=0$ must be preserved, and moving two together can preserve it",
        "Because the box constraint forbids single updates",
        "Because $Q$ is not symmetric"
      ],
      answer: 1,
      explain: "A single coordinate change would break the equality constraint. Changing $\\alpha_i$ and $\\alpha_j$ in proportion to their labels keeps $\\sum_i\\alpha_iy_i=0$ intact while every other coordinate stays fixed.",
      level: "advanced"
    },
    {
      q: "The dual problem's size grows with",
      options: [
        "the feature dimension $d$",
        "the number of training examples $n$",
        "the number of classes",
        "the margin width"
      ],
      answer: 1,
      explain: "The dual has one variable per training example and an $n\\times n$ Gram matrix; $d$ does not appear at all. This is why the dual is preferred when $d\\ge n$.",
      level: "basic"
    }
  ],
  formulas: [
    {
      name: "Soft-margin SVM primal",
      tex: "\\min_{w,b,\\xi}\\;\\tfrac{1}{2}\\lVert w\\rVert^{2}+C\\sum_{i=1}^{n}\\xi_i\\quad\\text{s.t.}\\; y_i(w^{\\top}x_i+b)\\ge 1-\\xi_i,\\;\\xi_i\\ge 0",
      vars: "w = weight vector, b = bias, \\xi_i = slack of example i, C = slack price, n = examples",
      when: "The starting point of every SVM derivation; convex QP in d+1+n variables.",
      topic: "m2-15"
    },
    {
      name: "SVM Lagrangian",
      tex: "\\mathcal{L}=\\tfrac{1}{2}\\lVert w\\rVert^{2}+C\\sum_i\\xi_i-\\sum_i\\alpha_i\\big[y_i(w^{\\top}x_i+b)-1+\\xi_i\\big]-\\sum_i\\mu_i\\xi_i",
      vars: "\\alpha_i\\ge 0 = multiplier of the margin constraint, \\mu_i\\ge 0 = multiplier of \\xi_i\\ge 0",
      when: "Converts the constrained primal into an unconstrained function; differentiating it yields all dual constraints.",
      topic: "m2-15"
    },
    {
      name: "SVM dual problem",
      tex: "\\max_{\\alpha}\\;\\sum_{i=1}^{n}\\alpha_i-\\tfrac{1}{2}\\sum_{i,j}\\alpha_i\\alpha_jy_iy_jx_i^{\\top}x_j\\;\\text{s.t.}\\;\\sum_i\\alpha_iy_i=0,\\;0\\le\\alpha_i\\le C",
      vars: "\\alpha_i = dual variable per example, x_i^{\\top}x_j = Gram entry, C = box upper bound",
      when: "The problem actually solved by SVM software; its objective depends on the data only through inner products.",
      topic: "m2-15"
    },
    {
      name: "Recovering the weight vector",
      tex: "w^{*}=\\sum_{i=1}^{n}\\alpha_i^{*}y_ix_i",
      vars: "\\alpha_i^{*} = optimal dual variables, y_i = label, x_i = input vector",
      when: "Stationarity condition of the dual; shows the solution is a sparse combination of support vectors.",
      topic: "m2-15"
    },
    {
      name: "Recovering the bias",
      tex: "b^{*}=\\frac{1}{|F|}\\sum_{i\\in F}\\Big(y_i-\\sum_{j}\\alpha_j^{*}y_j\\,x_j^{\\top}x_i\\Big),\\quad F=\\{i:0\\lt\\alpha_i^{*}\\lt C\\}",
      vars: "F = set of free support vectors (on the margin), |F| = their count",
      when: "After solving the dual; averaging over free support vectors reduces numerical error.",
      topic: "m2-15"
    }
  ]
},
{
  id: "m2-16",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Kernel-Based SVM — Complete Mathematical Derivation",
  subtitle: "Feature maps, the kernel trick, Mercer's theorem and the kernelised dual",
  order: 16,
  summary: "Derives the kernelised SVM in full: feature maps, why the inner product is all that matters, Mercer's condition, the kernel dual and decision function, kernel families, and PSD checks.",
  tags: ["svm", "kernels", "mercer", "rbf", "feature map", "gram matrix"],
  viz: "svm-margin",
  body: String.raw`
<p class="lead">A linear SVM draws a hyperplane. Most interesting data cannot be separated by a
hyperplane in the space it arrives in. The kernel trick is the escape: keep the linear algorithm exactly
as it is, but replace every inner product by a function of two points, and the algorithm silently
operates in a much richer space that is never built. This page derives that substitution, states the
condition under which it is legitimate, and works through the arithmetic.</p>

<h2>Conceptual Foundation</h2>

<h3>The problem: linear machines and non-separable geometry</h3>
<p>A linear SVM computes $f(x)=w^\top x+b$ and predicts $\operatorname{sgn} f(x)$. The set
$\{x: f(x)=0\}$ is a hyperplane, so the decision regions are two half-spaces. Consider four points
$(0,0)$ and $(1,1)$ in class $+1$ and $(0,1)$ and $(1,0)$ in class $-1$ — the XOR pattern. The two
positive points have $x_1=x_2$ and the two negative points have $x_1\ne x_2$; no single line separates
them, because the convex hulls of the two classes intersect. The same happens for two concentric
circles: the inner disc and the outer ring cannot be split by any line, however the line is placed.
Since the primal optimum of a hard-margin SVM requires strict separability, on such data the primal is
infeasible; with slacks the SVM still fits, but the best linear boundary is essentially useless.</p>
<p>There are exactly two ways out. The first is to hand-engineer extra features: for the XOR pattern,
adding the product $x_1x_2$ makes the data linearly separable, because the product is $0$ for the
negatives and $1$ for the positives. The second is to let the algorithm work in a rich feature space
implicitly. The kernel trick is the machinery for the second, and it turns out to contain the first as
a special case.</p>

<h3>The feature-space view</h3>
<p>Let $\phi:\mathbb{R}^d\to\mathcal{H}$ map each input into a (possibly much higher-dimensional, even
infinite-dimensional) feature space, and replace the model by $f(x)=w^\top\phi(x)+b$ with
$w\in\mathcal{H}$. Everything derived for the linear SVM now applies verbatim in $\mathcal{H}$: the
primal is $\min\tfrac12\lVert w\rVert^2+C\sum_i\xi_i$ subject to
$y_i(w^\top\phi(x_i)+b)\ge1-\xi_i$, and its dual is the same box-constrained program with
$\phi(x_i)^\top\phi(x_j)$ in place of $x_i^\top x_j$.</p>
<p>That last observation is the whole trick. Look back at the dual derived on the previous page: the
training vectors appear only through the scalar products $x_i^\top x_j$, and the decision function
depends on a test point only through $x_i^\top x$. The weight vector $w$ is never needed at prediction
time, because it has been eliminated. So if a function $K$ can supply $\phi(x_i)^\top\phi(x_j)$ without
$\phi$ ever being computed, the algorithm runs unchanged in the feature space — at the cost of
evaluating $K$, not of evaluating $\phi$.</p>

<h3>The kernel and the kernel trick</h3>
<p>A <strong>kernel</strong> is a symmetric function $K:\mathbb{R}^d\times\mathbb{R}^d\to\mathbb{R}$
that behaves like an inner product: $K(x,z)=\phi(x)^\top\phi(z)$ for some feature map $\phi$. The
<strong>kernel trick</strong> is the substitution</p>
$$x_i^\top x_j \;\longrightarrow\; K(x_i,x_j)=\phi(x_i)^\top\phi(x_j)$$
<p>carried out in the dual objective, in the dual constraint structure, and in the decision function —
and nowhere else. No new derivation is required; the algebra of the previous page is reused line for
line. What is required is a guarantee that such a $\phi$ exists, which is what Mercer's theorem
supplies, and an efficient way to evaluate $K$, which each kernel family supplies.</p>
<div class="callout tip"><p class="c-title">Intuition</p><p>A kernel is a similarity score with a
special algebraic property: the similarity matrix it produces on any finite set of points must be
positive semidefinite. That single requirement is enough to guarantee that the scores really are inner
products in <em>some</em> space, even when nobody can write that space down. The polynomial kernel of
degree $d$ corresponds to all monomials of degree up to $d$; the Gaussian kernel corresponds to a space
with infinitely many dimensions.</p></div>

<h3>Key terminology</h3>
<p>The <strong>feature map</strong> $\phi$ sends inputs to the feature space $\mathcal{H}$. The
<strong>Gram matrix</strong> (or kernel matrix) $K\in\mathbb{R}^{n\times n}$ collects
$K_{ij}=K(x_i,x_j)$ over the training set. A kernel is <strong>positive semidefinite</strong> (PSD) if
$c^\top Kc\ge0$ for every coefficient vector $c$ and every finite set of points — equivalently every
Gram matrix it generates is PSD. <strong>Mercer's theorem</strong> is the converse statement: a
symmetric PSD kernel has an eigenfunction expansion and therefore a genuine feature map. The
<strong>reproducing kernel Hilbert space</strong> is the space in which that expansion lives.
<strong>Bandwidth</strong> $\gamma$ (or $\sigma$) is the RBF length scale; <strong>degree</strong> $d$
and <strong>offset</strong> $c$ parameterise the polynomial kernel.</p>

<h3>Where kernels are used</h3>
<p>Kernels let a linear algorithm consume structured objects through a similarity function: the spectrum
kernel compares two DNA sequences by shared $k$-mers; the string kernel compares documents by shared
subsequences; graph kernels compare molecules; the $\chi^2$ kernel compares histograms; the Laplacian
kernel compares images with a heavier tail than the Gaussian. In statistics the same object appears as
the covariance function of a Gaussian process, and in two-sample testing as the maximum mean
discrepancy. Kernel ridge regression, kernel PCA and kernel $k$-means are all the same substitution
applied to a different linear method.</p>

<h3>A concrete picture</h3>
<p>Take 100 points in the plane arranged as two concentric circles, $75$ for training and $25$ for
testing, and fit three SVMs with $C=1$. The linear kernel reaches $0.52$ training and $0.44$ test
accuracy — barely better than guessing, because every point becomes a support vector and the boundary
is a line through the middle of both rings. The degree-2 polynomial kernel reaches $1.00$ and $1.00$
with $18$ support vectors; the Gaussian kernel with $\gamma=0.5$ reaches $1.00$ and $1.00$ with $32$.
Nothing about the optimisation changed: the same dual, the same box, the same SMO loop. Only the
matrix $K$ changed.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$d$</td><td>dimension of the input space</td></tr>
<tr><td>$\phi:\mathbb{R}^d\to\mathcal{H}$</td><td>feature map into the feature space $\mathcal{H}$</td></tr>
<tr><td>$D=\dim\mathcal{H}$</td><td>feature-space dimension, possibly infinite</td></tr>
<tr><td>$K(x,z)$</td><td>kernel: a symmetric positive semidefinite similarity function</td></tr>
<tr><td>$K_{ij}=K(x_i,x_j)$</td><td>entry of the $n\times n$ Gram (kernel) matrix</td></tr>
<tr><td>$\alpha_i$, $C$</td><td>dual variables and box bound, exactly as in the linear case</td></tr>
<tr><td>$\gamma$</td><td>RBF bandwidth; $\gamma = 1/(2\sigma^2)$</td></tr>
<tr><td>$d_p$, $c$</td><td>polynomial degree and offset ($c\ge0$)</td></tr>
</tbody></table>

<h3>The primal in feature space</h3>
<p>Replacing $x$ by $\phi(x)$ in the soft-margin primal gives</p>
$$\begin{aligned}
\min_{w,\,b,\,\xi}\quad & \tfrac{1}{2}\lVert w\rVert_{\mathcal{H}}^2 + C\sum_{i=1}^{n}\xi_i \\
\text{s.t.}\quad & y_i\big(w^\top\phi(x_i)+b\big)\ge 1-\xi_i,\qquad \xi_i\ge0 .
\end{aligned}$$
<p>If $D=\dim\mathcal{H}$ is large or infinite, this problem is not solvable as written: $w$ has $D$
components. The dual, by contrast, has $n$ unknowns and never mentions $w$.</p>

<h3>The kernel trick, step by step</h3>
<p><strong>Step 1 — the dual in feature space.</strong> Copy the dual derived for the linear case and
replace each inner product:</p>
$$\begin{aligned}
\max_{\alpha}\quad & \sum_{i=1}^{n}\alpha_i
 - \frac{1}{2}\sum_{i=1}^{n}\sum_{j=1}^{n}\alpha_i\alpha_j y_i y_j\,\phi(x_i)^\top\phi(x_j)\\
\text{s.t.}\quad & \sum_{i=1}^{n}\alpha_i y_i = 0,\qquad 0\le\alpha_i\le C .
\end{aligned}$$
<p><strong>Step 2 — substitute the kernel.</strong> Since
$\phi(x_i)^\top\phi(x_j)=K(x_i,x_j)$, define $Q_{ij}=y_iy_jK(x_i,x_j)$ and the problem becomes</p>
$$\max_{\alpha}\;\; \mathbf{1}^\top\alpha-\tfrac12\alpha^\top Q\alpha
\quad\text{s.t.}\quad y^\top\alpha=0,\;\;0\le\alpha\le C,$$
<p>which is <em>identical in form</em> to the linear dual. Only the numbers in $Q$ differ. The
constraints, the box, the equality and the whole optimality theory are untouched — which is why an
existing solver needs no modification at all.</p>
<p><strong>Step 3 — the decision function.</strong> In feature space the weight vector is
$w^*=\sum_i\alpha_i^*y_i\phi(x_i)$, so for a new input $x$,</p>
$$f(x)=w^{*\top}\phi(x)+b^*=\sum_{i=1}^{n}\alpha_i^*y_i\,\phi(x_i)^\top\phi(x)+b^*
=\boxed{\;\sum_{i=1}^{n}\alpha_i^*y_i\,K(x_i,x)+b^*\;}$$
<p>and the prediction is $\operatorname{sgn} f(x)$. Again only kernel evaluations appear.</p>
<p><strong>Step 4 — the bias.</strong> The same KKT argument as before applies, with the inner product
replaced:</p>
$$b^{*}=y_i-\sum_{j=1}^{n}\alpha_j^{*}y_jK(x_j,x_i)
\qquad\text{for any } i \text{ with } 0\lt \alpha_i^{*}\lt C,$$
<p>averaged over all such $i$ in practice.</p>
<p><strong>Why we never compute $\phi$.</strong> Compare costs for the degree-2 polynomial kernel on
$d=10$ inputs. The explicit map $\phi(x)$ contains all monomials of degree at most two:
$1$ constant, $10$ linear and $10\cdot11/2=55$ quadratic terms, so $D=66$ features. Forming two of
those vectors costs $2\times66$ multiplications, and their inner product another $66$; the kernel value
costs $d=10$ multiplications for $x^\top z$, one addition and one squaring. For the Gaussian kernel the
comparison is not a constant factor at all: the feature space is infinite-dimensional, so the explicit
map does not exist as a finite object, yet $K(x,z)$ costs $O(d)$. The kernel is not an approximation of
the feature-space inner product; it is that inner product, computed by a different route.</p>

<h3>Mercer's theorem and the conditions a valid kernel must satisfy</h3>
<p>A function that returns plausible-looking similarities is not automatically a kernel. The guarantee
comes from Mercer's theorem. Let $\mathcal{X}$ be a compact subset of $\mathbb{R}^d$ and let $K$ be
continuous and symmetric. If $K$ is positive semidefinite in the integral sense,</p>
$$\int_{\mathcal{X}}\int_{\mathcal{X}} K(x,z)\,g(x)\,g(z)\,dx\,dz \;\ge\; 0
\qquad\text{for every square-integrable } g,$$
<p>then $K$ admits the uniformly convergent expansion</p>
$$K(x,z)=\sum_{k=1}^{\infty}\lambda_k\,\psi_k(x)\,\psi_k(z),
\qquad \lambda_k\ge0,$$
<p>where $\psi_k$ are the eigenfunctions of the integral operator with kernel $K$ and $\lambda_k$ the
corresponding non-negative eigenvalues. Reading the expansion as a dot product gives the feature map
explicitly:</p>
$$\phi(x)=\big(\sqrt{\lambda_1}\,\psi_1(x),\ \sqrt{\lambda_2}\,\psi_2(x),\ \dots\big),
\qquad K(x,z)=\phi(x)^\top\phi(z).$$
<p>So a valid kernel is exactly a dot product in disguise, and the rank of the expansion is the
dimension of the feature space. For finite data the integral condition collapses to a matrix condition.
The three conditions a candidate kernel must satisfy are:</p>
<div class="steps"><ol>
<li><strong>Symmetry:</strong> $K(x,z)=K(z,x)$ for all $x,z$, because an inner product is symmetric and the Gram matrix must be symmetric.</li>
<li><strong>Positive semidefiniteness:</strong> for every finite set $\{x_1,\dots,x_m\}$ and every $c\in\mathbb{R}^m$, $\sum_{i,j}c_ic_jK(x_i,x_j)\ge0$, i.e. the Gram matrix is PSD, i.e. all its eigenvalues are $\ge0$ and all principal minors are $\ge0$.</li>
<li><strong>Continuity (or at least measurability)</strong> on the domain, so the eigenfunction expansion exists. In practice kernels are smooth functions and this is automatic.</li>
</ol></div>
<p>If the Gram matrix has a negative eigenvalue, no feature map exists, the dual objective is no longer
concave, and the "kernel" SVM may fail to converge or may return a solution that is not a maximum.
Section 5 contains a worked counter-example.</p>

<h3>The kernelised dual and decision function, collected</h3>
$$\begin{aligned}
\max_{\alpha}\quad & \sum_{i=1}^{n}\alpha_i-\frac{1}{2}\sum_{i=1}^{n}\sum_{j=1}^{n}
\alpha_i\alpha_jy_iy_jK(x_i,x_j)\\
\text{s.t.}\quad & \sum_{i=1}^{n}\alpha_iy_i=0,\qquad 0\le\alpha_i\le C,\\
f(x)= & \sum_{i=1}^{n}\alpha_i^{*}y_iK(x_i,x)+b^{*}.
\end{aligned}$$
<p>Everything said about sparsity carries over unchanged: only points with $\alpha_i^*\gt 0$ appear in the
sum, and by complementary slackness those are the points on or inside the margin <em>in feature
space</em>. A kernel SVM is therefore a linear SVM in $\mathcal{H}$ that is nonlinear in the input
space, with the same dual, the same KKT conditions and the same support-vector structure.</p>

<h3>The standard kernel families</h3>
<table class="tbl"><thead><tr><th>Kernel</th><th>Formula</th><th>Parameters and meaning</th></tr></thead><tbody>
<tr><td>Linear</td><td>$K(x,z)=x^\top z$</td><td>No parameters; feature space is the input space. Use when $d$ is large and sparse.</td></tr>
<tr><td>Polynomial</td><td>$K(x,z)=\big(\gamma\,x^\top z+c\big)^{d_p}$</td><td>$d_p$ = degree (interaction order), $c\ge0$ = offset (weight of lower-order terms), $\gamma\gt 0$ = scale. Feature space holds all monomials up to degree $d_p$.</td></tr>
<tr><td>Gaussian / RBF</td><td>$K(x,z)=\exp\!\big(-\gamma\lVert x-z\rVert^2\big)=\exp\!\big(-\lVert x-z\rVert^2/(2\sigma^2)\big)$</td><td>$\gamma\gt 0$ = inverse bandwidth, $\sigma$ = length scale. Infinite-dimensional feature space; local similarity.</td></tr>
<tr><td>Sigmoid</td><td>$K(x,z)=\tanh\!\big(\kappa\,x^\top z+\theta\big)$</td><td>$\kappa\gt 0$ scale, $\theta$ offset. Not PSD for all $(\kappa,\theta)$; valid only on part of the parameter range.</td></tr>
<tr><td>Laplacian</td><td>$K(x,z)=\exp\!\big(-\gamma\lVert x-z\rVert_1\big)$</td><td>Same as RBF with an $L_1$ distance; heavier tails, less smooth boundaries.</td></tr>
</tbody></table>
<p>The polynomial kernel with $c=0$ is <em>homogeneous</em>: only monomials of exactly degree $d_p$.
With $c\gt 0$ it mixes all degrees up to $d_p$. The Gaussian kernel is the limit of the polynomial family
in a precise sense developed below. The sigmoid kernel deserves a warning: it is the classic
"multilayer perceptron" kernel, but it is not positive semidefinite for every choice of
$\kappa$ and $\theta$, so it can produce a non-concave dual. scikit-learn permits it, but the resulting
model no longer inherits the convexity guarantees of the derivation.</p>

<h3>What $\gamma$ and $C$ do to the boundary</h3>
<p>The two hyperparameters control two different things and are best read through the bias-variance
lens.</p>
<p><strong>$\gamma$ (or $\sigma$) sets the reach of a training point.</strong> In
$K(x_i,x)=\exp(-\gamma\lVert x_i-x\rVert^2)$, a point $x_i$ has influence only within a radius of
order $1/\sqrt{\gamma}$. Large $\gamma$ means a narrow reach: each support vector carves out a small
island, the boundary becomes wiggly, training error falls and variance rises. Small $\gamma$ means a
broad reach: the kernel is nearly constant, the boundary approaches a smooth low-order surface, bias
rises. As $\gamma\to0$ the Gaussian kernel tends to a constant and the model degenerates to predicting
the majority class; as $\gamma\to\infty$ it tends to the identity matrix, every training point becomes
its own island and the model memorises.</p>
<p><strong>$C$ sets the price of slack.</strong> Large $C$ tolerates almost no margin violation: the
margin narrows, more points become bounded support vectors, and variance rises. Small $C$ buys a wide
margin at the cost of many violations: bias rises, and the solution becomes smoother because few points
can carry large multipliers.</p>
<p>The two interact, and the interaction is not monotone in accuracy. On the concentric-circles data of
the Python section with $C=1$: $\gamma=0.1$ gives $0.52$ training and $0.44$ test accuracy with $74$
support vectors — the kernel is too broad, the model is essentially linear and underfits;
$\gamma=1$ gives $1.00$ and $1.00$ with $20$ support vectors; $\gamma=10$ also gives $1.00$ and $1.00$
but with $44$ support vectors, a much more contoured boundary that happens not to hurt on this easy
data set. The number of support vectors is a useful proxy for how complex the fitted boundary is, and
it is bounded above by $n$.</p>

<h3>The Gaussian kernel as an infinite-dimensional feature map</h3>
<p>Write the squared distance out and factor the exponential:</p>
$$\begin{aligned}
K(x,z)=\exp\!\big(-\gamma\lVert x-z\rVert^2\big)
&=\exp\!\big(-\gamma(\lVert x\rVert^2-2x^\top z+\lVert z\rVert^2)\big)\\
&=\exp\!\big(-\gamma\lVert x\rVert^2\big)\exp\!\big(-\gamma\lVert z\rVert^2\big)
\exp\!\big(2\gamma\,x^\top z\big).
\end{aligned}$$
<p>The first two factors depend on one argument each; the third is the only one that couples $x$ and
$z$. Expand it with the Taylor series of the exponential:</p>
$$\exp\!\big(2\gamma\,x^\top z\big)=\sum_{k=0}^{\infty}\frac{(2\gamma)^k}{k!}\,(x^\top z)^k .$$
<p>Each power $(x^\top z)^k$ is a homogeneous polynomial of degree $k$ in the entries of $x$ and $z$,
and can be written as a finite sum over multi-indices $\mathbf{m}=(m_1,\dots,m_d)$ with
$|\mathbf{m}|=\sum_j m_j=k$:</p>
$$(x^\top z)^k=\sum_{|\mathbf{m}|=k}\frac{k!}{\mathbf{m}!}\,x^{\mathbf{m}}z^{\mathbf{m}},
\qquad x^{\mathbf{m}}=x_1^{m_1}\cdots x_d^{m_d},\quad \mathbf{m}!=m_1!\cdots m_d!.$$
<p>Combining the three pieces, the $(2\gamma)^k/k!$ from the Taylor series and the $k!/\mathbf{m}!$ from the
multinomial combine into $(2\gamma)^k/\mathbf{m}!$, which splits into two equal square roots — one per
argument — and the two single-argument exponentials ride along with them:</p>
$$K(x,z)=\sum_{k=0}^{\infty}\ \sum_{|\mathbf{m}|=k}
\underbrace{\sqrt{\frac{(2\gamma)^{k}}{\mathbf{m}!}}\;e^{-\gamma\lVert x\rVert^{2}}x^{\mathbf{m}}}_{\phi_{\mathbf{m}}(x)}
\;\cdot\;
\underbrace{\sqrt{\frac{(2\gamma)^{k}}{\mathbf{m}!}}\;e^{-\gamma\lVert z\rVert^{2}}z^{\mathbf{m}}}_{\phi_{\mathbf{m}}(z)} .$$
<p>The feature map is therefore</p>
$$\phi(x)=\Big(\sqrt{\tfrac{(2\gamma)^{k}}{\mathbf{m}!}}\;e^{-\gamma\lVert x\rVert^2}\,x^{\mathbf{m}}\Big)_{k\ge0,\,|\mathbf{m}|=k}.$$
<p>There is one coordinate per multi-index $\mathbf{m}$, and the number of multi-indices of any fixed
degree $k$ in $d$ variables is $\binom{d+k-1}{k}$, which is positive for every $k$ and grows without
bound as $k$ grows. The index set is therefore infinite even when $d$ is finite, so $D=\infty$. Two
remarks make this usable rather than alarming. First, the weights
$\sqrt{(2\gamma)^k/\mathbf{m}!}$ decay factorially, so high-order monomials contribute negligibly —
the series is well behaved. Second, and decisively, none of this needs to be built: the kernel value
is still one exponential of one squared distance, $O(d)$ arithmetic. The infinite feature space is a
proof of existence, not a data structure.</p>

<h3>Kernel matrix size and cost</h3>
<p>Training requires $K_{ij}$ for all $n^2$ ordered pairs. Building it costs $O(n^2d)$ time and
$O(n^2)$ memory. For $n=10{,}000$ that is $10^8$ entries — about $800$ MB in double precision —
which is where kernel SVMs run out of room; for $n=100{,}000$ it is impossible without approximation.
The standard escapes are to compute kernel rows on the fly (trading time for memory), to use a
low-rank approximation such as the Nyström method, to use random Fourier features that approximate the
Gaussian kernel by an explicit finite map, or to solve in the primal with a linear kernel. Prediction
costs $O(n_{\text{SV}}\cdot d)$ per test point, where $n_{\text{SV}}$ is the number of support vectors.</p>

<h3>Building a custom kernel</h3>
<p>A custom kernel is a function of two rows of data returning one number, and it is admissible exactly
when it is symmetric and PSD. Three practical routes exist. (i) Derive it from a feature map you can
write down: $K(x,z)=\phi(x)^\top\phi(z)$ is automatically valid. (ii) Compose valid kernels: if $K_1$
and $K_2$ are valid, then so are $K_1+K_2$, $K_1K_2$, $aK_1$ for $a\gt 0$, and $p(K_1)$ for any polynomial
$p$ with non-negative coefficients — so kernels can be added per data source and multiplied to model
interactions. (iii) Test a candidate numerically: build the Gram matrix on a sample and check that its
smallest eigenvalue is $\ge0$ (up to numerical tolerance). In code, pass the kernel as a callable
returning the Gram matrix, or as a precomputed matrix with <code>kernel="precomputed"</code>.</p>

<h2>Algorithm and Working</h2>
<div class="steps"><ol>
<li>Standardise the features. Kernel values depend on distances and inner products, so units matter.</li>
<li>Choose a kernel family and initial hyperparameters: $\gamma$ and $C$ for the Gaussian kernel, $d_p$, $c$, $\gamma$ and $C$ for the polynomial kernel.</li>
<li>Build the Gram matrix $K_{ij}=K(x_i,x_j)$ on the training set; form $Q_{ij}=y_iy_jK_{ij}$.</li>
<li>Solve the box-constrained dual with any SVM solver — SMO, decomposition, or an interior-point QP method. The solver never sees $x_i$; it sees only $Q$.</li>
<li>Recover $b^*$ from the free support vectors, averaging to reduce error.</li>
<li>Select hyperparameters by cross-validation over a grid; retrain on the full training set with the chosen values.</li>
<li>Predict with $f(x)=\sum_{i\in\text{SV}}\alpha_i^*y_iK(x_i,x)+b^*$; store only the support vectors, their coefficients and $b^*$.</li>
</ol></div>
<pre><code class="lang-text">TRAIN(K, y, C, tol)
    Q &lt;- diag(y) K diag(y)
    alpha &lt;- 0 ; b &lt;- 0
    repeat
        for each i with a KKT violation:
            pick j ; clip-update (alpha_i, alpha_j) inside the box
            update b from the KKT equation of the free multiplier
    until no violation
    SV &lt;- { i : alpha_i &gt; 0 }
    return SV, alpha, b

PREDICT(x, SV, alpha, b, kernel)
    s &lt;- 0
    for i in SV:
        s &lt;- s + alpha_i * y_i * kernel(X[i], x)
    return s + b          # class is sign(s + b)</code></pre>
<p><strong>Complexity.</strong> Building $K$: $O(n^2d)$ time, $O(n^2)$ memory. Solving the dual: $O(n)$
per SMO pair update, $O(n^2)$ per full sweep, with the number of sweeps depending on $C$ and the
conditioning of $K$. Prediction: $O(n_{\text{SV}}d)$ per point. Memory is dominated by $K$ and is the
usual bottleneck.</p>
<p><strong>Choosing hyperparameters.</strong> Use a logarithmic grid: $C\in\{2^{-5},\dots,2^{5}\}$ and
$\gamma\in\{2^{-7},\dots,2^{3}\}$ for the Gaussian kernel, or $d_p\in\{1,2,3,4\}$ for the polynomial
kernel, with 5- or 10-fold cross-validation. Because accuracy is often flat over a wide band of
$(C,\gamma)$ pairs, prefer the pair near the middle of the flat region: it is less sensitive to the
particular training sample. Always refit on the full data after selection.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Nonlinear boundaries with a convex optimisation problem: no local minima, unlike a neural network.</li>
<li>The feature space can be enormous or infinite at no extra cost, because only $K$ is evaluated.</li>
<li>Works on structured objects — strings, graphs, sequences, histograms — provided a PSD similarity exists.</li>
<li>The same solver handles every kernel; switching kernels changes only the matrix $Q$.</li>
<li>Sparsity survives: prediction touches only the support vectors.</li>
<li>Few hyperparameters, and their effect is interpretable (length scale and slack price).</li>
</ul>
<h3>Disadvantages and limitations</h3>
<ul>
<li>$O(n^2)$ memory and roughly $O(n^2)$–$O(n^3)$ time: impractical beyond tens of thousands of points without approximation.</li>
<li>Kernel choice is a modelling decision with no universal default; the wrong kernel silently produces a poor model.</li>
<li>Requires feature scaling; distances are not scale-invariant.</li>
<li>Predictions are not interpretable in terms of input features, since the boundary lives in $\mathcal{H}$.</li>
<li>The Gaussian kernel's infinite-dimensional space means the model can always fit the training data, so overfitting is controlled only by $C$ and $\gamma$.</li>
<li>Not every similarity function is a kernel; a non-PSD choice breaks the convexity the derivation relies on.</li>
</ul>
<h3>When to use it</h3>
<p>Use a kernel SVM when $n$ is moderate (up to a few tens of thousands), $d$ is small or moderate, the
decision boundary is genuinely nonlinear, and a well-understood convex method with few hyperparameters
is wanted. Prefer a linear SVM or a tree ensemble when $n$ is very large, prefer gradient boosting when
interpretability and tabular accuracy dominate, and prefer a neural network when the data are raw
signals, images or text with very large $n$.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — a polynomial kernel value and its explicit feature map</p>
<p><strong>Given.</strong> $x=(1,2)$, $z=(3,4)$, polynomial kernel with degree $d_p=2$, offset $c=1$
and scale $\gamma=1$: $K(x,z)=(x^\top z+1)^2$.</p>
<p><strong>Find.</strong> $K(x,z)$, then verify it by constructing the feature map explicitly. Also
evaluate the degree-3 kernel at the same points.</p>
<p><strong>Formula.</strong> $K(x,z)=(\gamma\,x^\top z+c)^{d_p}$.</p>
<p><strong>Step 1 — inner product.</strong> $x^\top z=1\cdot3+2\cdot4=3+8=11$.</p>
<p><strong>Step 2 — add the offset and square.</strong> $11+1=12$, and $12^2=144$. So
$K(x,z)=144$.</p>
<p><strong>Step 3 — write the explicit map.</strong> All monomials of degree $\le2$ in two variables,
with the standard normalisation that makes the dot product reproduce the kernel:</p>
$$\phi(v)=\big(v_1^2,\ \sqrt{2}\,v_1v_2,\ v_2^2,\ \sqrt{2}\,v_1,\ \sqrt{2}\,v_2,\ 1\big).$$
<p><strong>Step 4 — evaluate both maps.</strong>
$\phi(x)=(1,\ 2\sqrt2,\ 4,\ \sqrt2,\ 2\sqrt2,\ 1)$ and
$\phi(z)=(9,\ 12\sqrt2,\ 16,\ 3\sqrt2,\ 4\sqrt2,\ 1)$.</p>
<p><strong>Step 5 — dot the two six-vectors.</strong>
$1\cdot9=9$; $2\sqrt2\cdot12\sqrt2=2\cdot12\cdot2=48$; $4\cdot16=64$;
$\sqrt2\cdot3\sqrt2=6$; $2\sqrt2\cdot4\sqrt2=16$; $1\cdot1=1$. Sum:
$9+48+64+6+16+1=144$.</p>
<p><strong>Step 6 — degree 3.</strong> $(11+1)^3=12^3=1728$.</p>
<p><strong>Answer.</strong> $K(x,z)=144$, confirmed exactly by the explicit six-dimensional map; the
degree-3 kernel gives $1728$. Note the growth: the kernel value is $(x^\top z+c)^{d_p}$, so for larger
inputs or a larger degree it explodes — $12^3=1728$ already, and $12^{5}\approx 2.5\times10^{5}$. That
is why polynomial kernels are usually written with a scale $\gamma \lt 1$ and why standardising the
inputs matters.</p>
<p class="p-note"><strong>Common mistake.</strong> Squaring $x^\top z$ before adding the offset, i.e.
computing $11^2+1=122$. The offset is added <em>inside</em> the power, and that is exactly what puts the
lower-order monomials into the feature space.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (basic) — Gaussian kernel values and the meaning of $\gamma$</p>
<p><strong>Given.</strong> $x=(1,2)$, $z=(3,4)$. Consider $\gamma=0.5$, $\gamma=0.1$ and
$\gamma=0.05$, and the equivalent $\sigma$ parameterisation $\gamma=1/(2\sigma^2)$.</p>
<p><strong>Find.</strong> $K(x,z)$ in each case, and the $\sigma$ that corresponds to $\gamma=0.5$.</p>
<p><strong>Formula.</strong> $K(x,z)=\exp(-\gamma\lVert x-z\rVert^2)$.</p>
<p><strong>Step 1 — squared distance.</strong>
$x-z=(-2,-2)$, so $\lVert x-z\rVert^2=(-2)^2+(-2)^2=4+4=8$.</p>
<p><strong>Step 2 — $\gamma=0.5$.</strong> $-\gamma\lVert x-z\rVert^2=-0.5\cdot8=-4$, so
$K=e^{-4}=0.018316$.</p>
<p><strong>Step 3 — $\gamma=0.1$.</strong> $-0.1\cdot8=-0.8$, so $K=e^{-0.8}=0.449329$.</p>
<p><strong>Step 4 — $\gamma=0.05$.</strong> $-0.05\cdot8=-0.4$, so $K=e^{-0.4}=0.670320$.</p>
<p><strong>Step 5 — the $\sigma$ correspondence.</strong> $\gamma=1/(2\sigma^2)$ with $\gamma=0.5$
gives $\sigma^2=1$, so $\sigma=1$; then $\lVert x-z\rVert^2/(2\sigma^2)=8/2=4$ and
$K=e^{-4}$, matching step 2.</p>
<p><strong>Answer.</strong> $K=0.018316$ at $\gamma=0.5$ (i.e. $\sigma=1$), $0.449329$ at
$\gamma=0.1$, $0.670320$ at $\gamma=0.05$. The two points are eight units apart; shrinking $\gamma$ by a
factor of ten raises the similarity from $1.8\%$ to $45\%$, which is the quantitative meaning of
"bandwidth": $\gamma$ is the reciprocal of the squared radius over which points still see each other.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting that $\gamma=1/(2\sigma^2)$ rather than
$1/\sigma^2$, and thereby off by a factor of two in the exponent. Both conventions circulate; always
check which one a library uses.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (intermediate) — a Gram matrix and a positive-semidefiniteness check</p>
<p><strong>Given.</strong> Three points $x_1=(1,0)$, $x_2=(0,1)$, $x_3=(1,1)$ and the polynomial kernel
$K(x,z)=(x^\top z+1)^2$.</p>
<p><strong>Find.</strong> The $3\times3$ Gram matrix, its eigenvalues, and whether the kernel is valid
on this set. Then repeat for the candidate $K'(x,z)=x^\top z-1$.</p>
<p><strong>Formula.</strong> $K_{ij}=K(x_i,x_j)$; validity requires all eigenvalues $\ge0$.</p>
<p><strong>Step 1 — pairwise inner products.</strong>
$x_1^\top x_1=1$, $x_2^\top x_2=1$, $x_3^\top x_3=2$;
$x_1^\top x_2=0$, $x_1^\top x_3=1$, $x_2^\top x_3=1$.</p>
<p><strong>Step 2 — add one and square.</strong>
$K_{11}=2^2=4$, $K_{22}=2^2=4$, $K_{33}=3^2=9$;
$K_{12}=1^2=1$, $K_{13}=2^2=4$, $K_{23}=2^2=4$. So</p>
$$K=\begin{pmatrix}4&1&4\\1&4&4\\4&4&9\end{pmatrix}.$$
<p><strong>Step 3 — trace and determinant.</strong> $\operatorname{tr}K=4+4+9=17$. Expand the
determinant along the first row:</p>
$$\begin{aligned}
\det K &= 4\,(4\cdot9-4\cdot4)-1\,(1\cdot9-4\cdot4)+4\,(1\cdot4-4\cdot4)\\
&= 4\,(36-16)-1\,(9-16)+4\,(4-16)=80+7-48=39 .
\end{aligned}$$
<p><strong>Step 4 — eigenvalues, found by exhibiting eigenvectors.</strong> Multiply by three
candidate vectors:</p>
$$K\begin{pmatrix}1\\-1\\0\end{pmatrix}=\begin{pmatrix}3\\-3\\0\end{pmatrix}=3\begin{pmatrix}1\\-1\\0\end{pmatrix},\qquad
K\begin{pmatrix}1\\1\\-1\end{pmatrix}=\begin{pmatrix}1\\1\\-1\end{pmatrix},\qquad
K\begin{pmatrix}1\\1\\2\end{pmatrix}=\begin{pmatrix}13\\13\\26\end{pmatrix}=13\begin{pmatrix}1\\1\\2\end{pmatrix}.$$
<p>So $1$, $3$ and $13$ are eigenvalues. They account for all three: the sum is
$1+3+13=17=\operatorname{tr}K$ and the product is $1\cdot3\cdot13=39=\det K$, both matching
steps 3. The three eigenvectors are linearly independent, so nothing is missing.</p>
<p><strong>Step 5 — conclusion for $K$.</strong> Eigenvalues $1,3,13$, all strictly positive, so $K$
is positive definite on this set (hence PSD). That is what Mercer's theorem predicts for a polynomial
kernel with $c\ge0$: the Gram matrix is a sum of rank-one outer products of monomial features, and
such a sum can never have a negative eigenvalue.</p>
<p><strong>Step 6 — the invalid candidate.</strong> For $K'(x,z)=x^\top z-1$:
$K'_{11}=0$, $K'_{22}=0$, $K'_{33}=1$, $K'_{12}=-1$, $K'_{13}=0$, $K'_{23}=0$, so</p>
$$K'=\begin{pmatrix}0&-1&0\\-1&0&0\\0&0&1\end{pmatrix},$$
<p>whose eigenvalues are $-1$, $1$, $1$. A negative eigenvalue means no feature map exists.</p>
<p><strong>Answer.</strong> $K$ is a valid kernel here (eigenvalues $1,3,13$); $K'$ is not
(eigenvalues $-1,1,1$). On $K'$ the dual objective would be non-concave and the SVM would not be
guaranteed to find a global maximum.</p>
<p class="p-note"><strong>Common mistake.</strong> Checking only the diagonal, or only the determinant.
A symmetric matrix with positive diagonal and positive determinant can still be indefinite; every
eigenvalue, or equivalently every principal minor, must be non-negative.</p>
</div>

<div class="problem">
<p class="p-title">Problem 4 (advanced) — solving a kernelised dual and evaluating the decision function</p>
<p><strong>Given.</strong> Two points $x_1=(1,1)$ with $y_1=+1$ and $x_2=(-1,-1)$ with $y_2=-1$,
the polynomial kernel $K(x,z)=(x^\top z+1)^2$, and $C$ large enough that the box does not bind.</p>
<p><strong>Find.</strong> $\alpha^*$, $b^*$, $\lVert w\rVert$ in feature space, the margin, and
$f$ at four test points.</p>
<p><strong>Formula.</strong> $\max_\alpha\sum_i\alpha_i-\tfrac12\sum_{i,j}\alpha_i\alpha_jy_iy_jK(x_i,x_j)$
with $\sum_i\alpha_iy_i=0$.</p>
<p><strong>Step 1 — kernel entries.</strong>
$K_{11}=(1\cdot1+1\cdot1+1)^2=(2+1)^2=9$; $K_{22}=((-1)(-1)+(-1)(-1)+1)^2=9$;
$K_{12}=(1\cdot(-1)+1\cdot(-1)+1)^2=(-1)^2=1$.</p>
<p><strong>Step 2 — signed matrix.</strong> $y_1y_2=-1$, so $Q_{11}=9$, $Q_{22}=9$, $Q_{12}=-1$.</p>
<p><strong>Step 3 — use the constraint.</strong> $\alpha_1-\alpha_2=0$, so $\alpha_1=\alpha_2=a$.</p>
<p><strong>Step 4 — objective in $a$.</strong> $\sum_i\alpha_i=2a$ and
$\tfrac12\alpha^\top Q\alpha=\tfrac12\big(9a^2+2(-1)a^2+9a^2\big)=\tfrac12(16a^2)=8a^2$, so
$D(a)=2a-8a^2$, maximised at $a=\tfrac{2}{16}=\tfrac18$ with value
$2\cdot\tfrac18-8\cdot\tfrac1{64}=0.25-0.125=0.125$.</p>
<p><strong>Step 5 — norm in feature space.</strong>
$\lVert w^*\rVert^2=\sum_{i,j}\alpha_i\alpha_jy_iy_jK_{ij}=16a^2=16/64=0.25$, so
$\lVert w^*\rVert=0.5$ and the margin is $2/0.5=4$. This equals the primal value
$\tfrac12\lVert w^*\rVert^2=0.125$, confirming strong duality.</p>
<p><strong>Step 6 — bias.</strong> $\alpha_1=\tfrac18$ is free, so
$y_1\big(\sum_j\alpha_jy_jK(x_j,x_1)+b^*\big)=1$. The sum is
$\tfrac18(9)+\tfrac18(-1)(1)=1.125-0.125=1$, hence $1+b^*=1$ and $b^*=0$.</p>
<p><strong>Step 7 — evaluate $f$.</strong> With $b^*=0$,
$f(x)=\tfrac18\big[K(x_1,x)-K(x_2,x)\big]$. At $x=(0,0)$: $K(x_1,x)=4$, $K(x_2,x)=4$, so
$f=0$ — on the boundary. At $x=(2,0)$: $K(x_1,x)=(2+1)^2=9$, $K(x_2,x)=(-2+1)^2=1$, so
$f=\tfrac18(9-1)=1$. At $x=(-2,0)$: $K(x_1,x)=1$, $K(x_2,x)=9$, so $f=-1$. At $x=(1,0)$:
$K(x_1,x)=(1+1)^2=4$, $K(x_2,x)=(-1+1)^2=0$, so $f=0.5$.</p>
<p><strong>Answer.</strong> $\alpha^*=(\tfrac18,\tfrac18)$, $b^*=0$, $\lVert w^*\rVert=0.5$, margin
$4$ in feature space, dual $=$ primal $=0.125$, and $f(0,0)=0$, $f(2,0)=1$, $f(-2,0)=-1$,
$f(1,0)=0.5$. The boundary $\{x:K(x_1,x)=K(x_2,x)\}$ is <em>not</em> a line in the input plane: with
$K(x_1,x)=K(x_2,x)$ written out, the two quadratics have equal $x_1^2$ and $x_2^2$ coefficients and
differ only in their linear and constant terms, giving $4x_1+4x_2=0$ — a line here, but for
asymmetric data the same construction yields a curve.</p>
<p class="p-note"><strong>Common mistake.</strong> Computing $\lVert w\rVert$ from the input vectors as
$\lVert\sum_i\alpha_iy_ix_i\rVert$. The weight vector lives in feature space, so its norm must be
computed through the kernel: $\lVert w\rVert^2=\alpha^\top Q\alpha$, which here gives $0.25$, not the
input-space value.</p>
</div>

<h2>Python Implementation</h2>
<p>The script below implements the kernelised dual from scratch and compares three kernels on a
non-linearly-separable data set, then verifies that an explicit feature map reproduces the polynomial
kernel exactly. It needs <code>numpy</code> and <code>scikit-learn</code>.</p>
<pre><code class="lang-python">import numpy as np
from sklearn.datasets import make_circles
from sklearn.svm import SVC

def smo(K, y, C, tol=1e-6, max_passes=60, seed=0):
    """Kernelised dual SMO. K is the precomputed Gram matrix."""
    rng = np.random.default_rng(seed)
    n = len(y); Q = np.outer(y, y) * K
    a = np.zeros(n); b = 0.0; passes = 0
    while passes &lt; max_passes:
        changed = 0
        for i in range(n):
            Ei = (a * y) @ K[:, i] + b - y[i]
            if not ((y[i]*Ei &lt; -tol and a[i] &lt; C) or (y[i]*Ei &gt; tol and a[i] &gt; 0)):
                continue
            j = (i + rng.integers(1, n)) % n
            Ej = (a * y) @ K[:, j] + b - y[j]
            ai0, aj0 = a[i], a[j]
            if y[i] != y[j]:
                L, H = max(0.0, aj0 - ai0), min(C, C + aj0 - ai0)
            else:
                L, H = max(0.0, ai0 + aj0 - C), min(C, ai0 + aj0)
            if L &gt;= H:
                continue
            eta = 2*Q[i, j] - Q[i, i] - Q[j, j]
            if eta &gt;= 0:
                continue
            aj = min(H, max(L, aj0 - y[j]*(Ei - Ej)/eta))
            if abs(aj - aj0) &lt; 1e-12:
                continue
            ai = ai0 + y[i]*y[j]*(aj0 - aj)
            a[i], a[j] = ai, aj
            b1 = b - Ei - y[i]*(ai-ai0)*K[i, i] - y[j]*(aj-aj0)*K[i, j]
            b2 = b - Ej - y[i]*(ai-ai0)*K[i, j] - y[j]*(aj-aj0)*K[j, j]
            b = b1 if 0 &lt; ai &lt; C else (b2 if 0 &lt; aj &lt; C else 0.5*(b1 + b2))
            changed += 1
        passes = passes + 1 if changed == 0 else 0
    return a, b

def linear(A, B):           return A @ B.T
def poly(A, B, d=2, c=1.0): return (A @ B.T + c) ** d
def rbf(A, B, g=0.5):
    d2 = ((A[:, None, :] - B[None, :, :]) ** 2).sum(-1)
    return np.exp(-g * d2)

X, y = make_circles(n_samples=100, factor=0.4, noise=0.05, random_state=0)
y = np.where(y == 0, -1.0, 1.0)
Xtr, ytr, Xte, yte = X[:75], y[:75], X[75:], y[75:]

for name, kf in [("linear", linear), ("poly d=2", poly), ("rbf g=0.5", rbf)]:
    Ktr, Kte = kf(Xtr, Xtr), kf(Xte, Xtr)
    a, b = smo(Ktr, ytr, 1.0)
    ftr = Ktr @ (a*ytr) + b
    fte = Kte @ (a*ytr) + b
    print(name.ljust(10), "train %.4f" % (np.sign(ftr) == ytr).mean(),
          "test %.4f" % (np.sign(fte) == yte).mean(),
          "nSV %2d" % (a &gt; 1e-6).sum(), "b %7.4f" % b)

# explicit feature map for the degree-2 polynomial kernel, offset 1
def phi(A):
    x1, x2 = A[:, 0], A[:, 1]
    return np.column_stack([x1**2, np.sqrt(2)*x1*x2, x2**2,
                            np.sqrt(2)*x1, np.sqrt(2)*x2, np.ones(len(A))])
P = phi(Xtr)
a1, b1 = smo(P @ P.T, ytr, 1.0)
a2, b2 = smo(poly(Xtr, Xtr), ytr, 1.0)
print("max |alpha difference| =", "%.2e" % np.abs(a1 - a2).max())
print("max |decision difference| =",
      "%.2e" % np.abs((P @ P.T @ (a1*ytr) + b1) - (poly(Xtr, Xtr) @ (a2*ytr) + b2)).max())

clf = SVC(kernel="rbf", C=1.0, gamma=0.5).fit(Xtr, ytr)
print("sklearn rbf: train %.4f" % clf.score(Xtr, ytr), "test %.4f" % clf.score(Xte, yte),
      "nSV", clf.support_.size)
for g in (0.1, 1.0, 10.0):
    m = SVC(kernel="rbf", C=1.0, gamma=g).fit(Xtr, ytr)
    print("gamma %5.1f  train %.4f  test %.4f  nSV %2d" %
          (g, m.score(Xtr, ytr), m.score(Xte, yte), m.support_.size))</code></pre>
<p><strong>What the important lines do.</strong> The solver is the linear one with a different first
argument: <code>K</code> is now a kernel matrix rather than <code>X @ X.T</code>, and every place that
used to read a coordinate now reads a kernel entry. <code>Kte = kf(Xte, Xtr)</code> builds the
rectangular $25\times75$ cross-kernel matrix, so the test predictions are one matrix-vector product,
<code>Kte @ (a*ytr) + b</code>, which is the decision function
$f(x)=\sum_i\alpha_iy_iK(x_i,x)+b$ in vector form. <code>phi</code> constructs the six-dimensional
explicit map of Problem 1; solving the dual on <code>P @ P.T</code> must reproduce the kernel solution,
and the two printed differences measure exactly that. The final loop sweeps $\gamma$ at fixed $C$ to
show the bandwidth effect.</p>
<p><strong>Output and how to read it.</strong></p>
<pre><code class="lang-text">linear     train 0.5200 test 0.4400 nSV 74 b -1.0000
poly d=2   train 1.0000 test 1.0000 nSV 18 b  1.5105
rbf g=0.5  train 1.0000 test 1.0000 nSV 32 b -2.5227
max |alpha difference| = 1.40e-05
max |decision difference| = 3.14e-06
sklearn rbf: train 1.0000 test 1.0000 nSV 32
gamma   0.1  train 0.5200  test 0.4400  nSV 74
gamma   1.0  train 1.0000  test 1.0000  nSV 20
gamma  10.0  train 1.0000  test 1.0000  nSV 44</code></pre>
<p>The linear kernel fails exactly as the geometry predicts: $74$ of $75$ training points become support
vectors — the signature of a boundary that cannot separate the classes — and test accuracy is $0.44$,
below the $0.52$ obtained by guessing the majority class. Both nonlinear kernels reach $1.00$ on train
and test, with $18$ and $32$ support vectors respectively, so the fitted boundary is genuinely sparse
even though the feature space is high- or infinite-dimensional. The two difference lines are the
verification that matters: $1.4\times10^{-5}$ in the multipliers and $3.1\times10^{-6}$ in the decision
values, i.e. numerical noise. The explicit six-feature map and the polynomial kernel are therefore
solving the same problem, which is precisely the claim of the kernel trick. The scikit-learn RBF result
matches the from-scratch one to four decimals and also reports $32$ support vectors, an independent
confirmation that the loop converged. The $\gamma$ sweep shows underfitting at $\gamma=0.1$ (identical
to the linear result, because the kernel is too broad to see the rings) and a more contoured boundary at
$\gamma=10$, visible in the support-vector count rising from $20$ to $44$.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Kernel</th><th>Boundary shape</th><th>Parameters</th><th>Cost per pair</th><th>Typical use</th></tr></thead><tbody>
<tr><td>Linear</td><td>hyperplane</td><td>none</td><td>$O(d)$</td><td>text, sparse high-$d$, very large $n$</td></tr>
<tr><td>Polynomial, $d_p=2$</td><td>quadric (ellipse, hyperbola, parabola)</td><td>$d_p$, $c$, $\gamma$</td><td>$O(d)$</td><td>feature interactions, moderate $d$</td></tr>
<tr><td>Polynomial, $d_p=3$+</td><td>higher-order algebraic surfaces</td><td>$d_p$, $c$, $\gamma$</td><td>$O(d)$</td><td>image and pixel data; risk of extreme values</td></tr>
<tr><td>Gaussian / RBF</td><td>arbitrarily curved, local</td><td>$\gamma$ (or $\sigma$)</td><td>$O(d)$</td><td>default choice for moderate $n$, $d$</td></tr>
<tr><td>Laplacian</td><td>piecewise, sharper</td><td>$\gamma$</td><td>$O(d)$</td><td>histograms, non-smooth targets</td></tr>
<tr><td>Sigmoid</td><td>perceptron-like</td><td>$\kappa$, $\theta$</td><td>$O(d)$</td><td>rarely; not PSD for all parameters</td></tr>
</tbody></table>
<p>Two further comparisons matter in practice. Against a <em>linear</em> SVM, a kernel SVM trades
$O(nd)$ memory for $O(n^2)$ and buys nonlinearity with a convex problem. Against a <em>neural
network</em>, a kernel SVM trades flexibility (no learned representation, no weight sharing) for a
guaranteed global optimum and two interpretable hyperparameters.</p>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q1. State the kernel trick in one sentence.</strong> Every place the SVM dual and decision
function use an inner product $x_i^\top x_j$, replace it by a kernel $K(x_i,x_j)=\phi(x_i)^\top\phi(x_j)$;
the algorithm then operates in the feature space without ever computing $\phi$.</p>
<p><strong>Q2. Why is $w$ never needed at prediction time?</strong> Because stationarity gives
$w=\sum_i\alpha_iy_i\phi(x_i)$, so $w^\top\phi(x)=\sum_i\alpha_iy_iK(x_i,x)$: the weight vector is
implicit in the support vectors and their coefficients.</p>
<p><strong>Q3. What are the conditions for $K$ to be a valid kernel?</strong> Symmetry, positive
semidefiniteness of every Gram matrix it generates, and continuity on the domain; then Mercer's theorem
guarantees a feature map exists.</p>
<p><strong>Q4. What happens if the Gram matrix has a negative eigenvalue?</strong> No feature map
exists, the dual is no longer concave, and the solver may converge to a non-optimal point or fail
outright.</p>
<p><strong>Q5. Give the RBF kernel and its feature-space dimension.</strong>
$K(x,z)=\exp(-\gamma\lVert x-z\rVert^2)$ with $\gamma\gt 0$; its feature space is
infinite-dimensional, as the Taylor expansion of $e^{2\gamma x^\top z}$ shows.</p>
<p><strong>Q6. What does $\gamma\to0$ do?</strong> The kernel tends to a constant, all points look
equally similar, and the model degenerates towards predicting one class — maximal bias.</p>
<h3>Long-answer questions (outline)</h3>
<p><strong>L1. Derive the kernelised SVM.</strong> Start from the soft-margin primal; write the
feature-space primal; derive the dual exactly as in the linear case; identify the inner products;
substitute $K$; state the kernelised dual and the decision function; recover $b$ from a free support
vector; note that sparsity and KKT are unchanged.</p>
<p><strong>L2. State and explain Mercer's theorem.</strong> Define the integral operator with kernel
$K$; state the PSD integral condition; give the eigenfunction expansion with non-negative eigenvalues;
read off $\phi(x)=(\sqrt{\lambda_k}\psi_k(x))_k$; explain that the dimension of the feature space equals
the number of nonzero eigenvalues, and connect to the finite-data matrix condition.</p>
<p><strong>L3. Compare polynomial and Gaussian kernels.</strong> Feature spaces (finite vs infinite),
locality (global vs local), parameter count, numerical behaviour (polynomial values can explode),
typical accuracy and typical use cases.</p>
<p><strong>L4. Discuss the cost of kernel methods and how to reduce it.</strong> $O(n^2)$ memory,
$O(n^2d)$ to build $K$, SMO complexity; then random Fourier features, Nyström approximation, linear
kernel or primal solvers, and batching over kernel rows.</p>
<h3>Derivation-based questions</h3>
<ul>
<li>Show that $f(x)=\sum_i\alpha_i^*y_iK(x_i,x)+b^*$ follows from $w^*=\sum_i\alpha_i^*y_i\phi(x_i)$.</li>
<li>Show that the degree-2 polynomial kernel with $c=1$ in two dimensions corresponds to the six features of Problem 1.</li>
<li>Prove that if $K_1$ and $K_2$ are valid kernels then $K_1+K_2$ and $K_1K_2$ are valid (the second needs the Schur product theorem).</li>
<li>Using the Taylor series of $e^{2\gamma x^\top z}$, argue that the Gaussian kernel's feature space is infinite-dimensional.</li>
</ul>
<h3>Common misconceptions</h3>
<ul>
<li>"The kernel computes an approximation to the feature-space inner product." It computes it exactly; only the representation is implicit.</li>
<li>"A kernel SVM is a different algorithm from a linear SVM." It is the same algorithm on a different Gram matrix.</li>
<li>"Any similarity function can be used as a kernel." Only symmetric PSD functions; the sigmoid kernel is the standard cautionary example.</li>
<li>"Large $\gamma$ always improves accuracy." It reduces bias and raises variance; on the circles data $\gamma=0.1$ fails and $\gamma=10$ succeeds, but on noisy data the ordering reverses.</li>
<li>"The support vectors are the points closest to the boundary in input space." They are the points on or inside the margin in feature space, which need not correspond to input-space proximity.</li>
<li>"Kernels only work for SVMs." The same substitution underlies kernel ridge regression, kernel PCA, Gaussian processes and kernel $k$-means.</li>
</ul>
`,
  quiz: [
    {
      q: "What exactly does the kernel trick replace in the SVM dual?",
      options: [
        "The labels $y_i$",
        "The inner products $x_i^\\top x_j$ by $K(x_i,x_j)=\\phi(x_i)^\\top\\phi(x_j)$",
        "The box constraint $0\\le\\alpha_i\\le C$",
        "The bias term $b$"
      ],
      answer: 1,
      explain: "Only the inner products are replaced. The objective's form, the equality constraint, the box and the KKT conditions are untouched, which is why the same solver works for every kernel.",
      level: "basic"
    },
    {
      q: "Which condition must a function $K$ satisfy to be a valid kernel?",
      options: [
        "It must be non-negative for all pairs of points",
        "It must be symmetric and its Gram matrix must be positive semidefinite on every finite set of points",
        "It must be differentiable",
        "It must be bounded by 1"
      ],
      answer: 1,
      explain: "Symmetry plus positive semidefiniteness (and continuity) is exactly what Mercer's theorem needs to guarantee a feature map exists. Non-negativity alone is not enough, and boundedness is not required (the polynomial kernel is unbounded).",
      level: "basic"
    },
    {
      q: "For $x=(1,2)$, $z=(3,4)$ and $K(x,z)=(x^\\top z+1)^2$, the kernel value is",
      options: ["121", "144", "122", "132"],
      answer: 1,
      explain: "$x^\\top z=3+8=11$; adding the offset gives $12$; squaring gives $144$. Option 121 comes from squaring $11$ and forgetting the offset, and 122 from adding $1$ after squaring.",
      level: "basic"
    },
    {
      q: "The Gaussian kernel $\\exp(-\\gamma\\lVert x-z\\rVert^2)$ corresponds to a feature space that is",
      options: [
        "the same dimension as the input space",
        "finite but very large",
        "infinite-dimensional",
        "zero-dimensional"
      ],
      answer: 2,
      explain: "Expanding $e^{2\\gamma x^\\top z}$ in a Taylor series produces one feature per multi-index of every degree, and there are infinitely many such indices, so the feature space is infinite-dimensional.",
      level: "intermediate"
    },
    {
      q: "Increasing $\\gamma$ in an RBF kernel, with $C$ fixed, generally",
      options: [
        "widens each point's region of influence and smooths the boundary",
        "narrows each point's region of influence, making the boundary more complex",
        "has no effect on the boundary, only on the support-vector count",
        "forces every $\\alpha_i$ to $C$"
      ],
      answer: 1,
      explain: "A point's influence extends over a radius of order $1/\\sqrt{\\gamma}$, so larger $\\gamma$ means a narrower, more local kernel, a wigglier boundary and higher variance.",
      level: "intermediate"
    },
    {
      q: "A $3\\times3$ Gram matrix has eigenvalues $1, 3, 13$. What can you conclude?",
      options: [
        "The kernel is invalid because one eigenvalue is much larger than the others",
        "The kernel is valid on that set: all eigenvalues are non-negative",
        "The kernel is valid only if the determinant is 1",
        "Nothing without knowing the feature map"
      ],
      answer: 1,
      explain: "Positive semidefiniteness requires every eigenvalue to be $\\ge0$, which holds here; the determinant $39\gt 0$ follows. Mercer's theorem then guarantees a feature map for that finite set.",
      level: "intermediate"
    },
    {
      q: "The memory cost of training a kernel SVM is dominated by",
      options: [
        "the $n\\times n$ Gram matrix, so $O(n^2)$",
        "the number of support vectors, so $O(n_{\\text{SV}})$",
        "the feature dimension, so $O(d)$",
        "the number of classes, so $O(k)$"
      ],
      answer: 0,
      explain: "Training needs all $n^2$ kernel entries, giving $O(n^2)$ memory; only prediction is proportional to the number of support vectors.",
      level: "basic"
    },
    {
      q: "The sigmoid kernel $\\tanh(\\kappa x^\\top z+\\theta)$ is problematic because",
      options: [
        "it is too slow to evaluate",
        "it is not positive semidefinite for all parameter values, so the dual may not be concave",
        "it cannot handle more than two classes",
        "it requires the data to be normalised to unit norm"
      ],
      answer: 1,
      explain: "The sigmoid kernel is PSD only on part of the $(\\kappa,\\theta)$ range. Outside it no feature map exists and the convexity guarantees of the derivation are lost.",
      level: "advanced"
    }
  ],
  formulas: [
    {
      name: "Kernel definition",
      tex: "K(x,z)=\\phi(x)^{\\top}\\phi(z)",
      vars: "\\phi = feature map into \\mathcal{H}, K = symmetric positive semidefinite similarity",
      when: "The object that replaces the inner product; valid exactly when K is symmetric and PSD (Mercer).",
      topic: "m2-16"
    },
    {
      name: "Kernelised dual",
      tex: "\\max_{\\alpha}\\;\\sum_{i=1}^{n}\\alpha_i-\\tfrac{1}{2}\\sum_{i,j}\\alpha_i\\alpha_jy_iy_jK(x_i,x_j)\\;\\text{s.t.}\\;\\sum_i\\alpha_iy_i=0,\\;0\\le\\alpha_i\\le C",
      vars: "K(x_i,x_j) = Gram entry, \\alpha_i = dual variable, C = box bound",
      when: "The problem solved by every kernel SVM; identical to the linear dual with a different matrix.",
      topic: "m2-16"
    },
    {
      name: "Kernelised decision function",
      tex: "f(x)=\\sum_{i=1}^{n}\\alpha_i^{*}y_iK(x_i,x)+b^{*}",
      vars: "\\alpha_i^{*} = optimal multipliers, K(x_i,x) = kernel against a support vector, b^{*} = bias",
      when: "Prediction; only support vectors contribute, so cost is O(n_{SV} d) per test point.",
      topic: "m2-16"
    },
    {
      name: "Polynomial kernel",
      tex: "K(x,z)=\\big(\\gamma\\,x^{\\top}z+c\\big)^{d_p}",
      vars: "d_p = degree, c \\ge 0 = offset, \\gamma > 0 = scale",
      when: "Feature interactions up to order d_p; finite-dimensional feature space of all monomials.",
      topic: "m2-16"
    },
    {
      name: "Gaussian (RBF) kernel",
      tex: "K(x,z)=\\exp\\!\\big(-\\gamma\\lVert x-z\\rVert^{2}\\big)=\\exp\\!\\big(-\\lVert x-z\\rVert^{2}/(2\\sigma^{2})\\big)",
      vars: "\\gamma > 0 = inverse bandwidth, \\sigma = length scale, \\gamma = 1/(2\\sigma^2)",
      when: "Default nonlinear kernel; infinite-dimensional feature space, local similarity, requires scaling.",
      topic: "m2-16"
    },
    {
      name: "Mercer expansion",
      tex: "K(x,z)=\\sum_{k=1}^{\\infty}\\lambda_k\\psi_k(x)\\psi_k(z),\\quad \\lambda_k\\ge 0 \\;\\Longrightarrow\\; \\phi(x)=\\big(\\sqrt{\\lambda_k}\\psi_k(x)\\big)_k",
      vars: "\\lambda_k = non-negative eigenvalues, \\psi_k = eigenfunctions of the kernel operator",
      when: "Guarantees that a symmetric PSD kernel really is an inner product in some feature space.",
      topic: "m2-16"
    }
  ]
}
);
