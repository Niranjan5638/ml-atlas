/* Module 2 — part B: classification, naive Bayes, decision trees, Gini index, k-NN */
window.MPML_CONTENT = window.MPML_CONTENT || [];
window.MPML_CONTENT.push(
{
  id: "m2-06",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Classification",
  subtitle: "Predicting discrete labels, decision boundaries and loss functions",
  order: 6,
  summary: "Classification assigns inputs to one of a finite set of labels; its quality is measured by 0-1 loss, which convex surrogate losses replace for tractable training.",
  tags: ["classification", "decision boundary", "0-1 loss", "surrogate loss", "discriminative", "generative"],
  viz: null,
  body: String.raw`
<p class="lead">Classification is the branch of supervised learning in which the target is a
<em>category</em> rather than a number. The model learns a rule that carves the input space into
regions, one region per class, and a new input is labelled by the region it falls into.</p>

<h2>Conceptual Foundation</h2>
<h3>Definition</h3>
<p>Given a training sample $D=\{(x_i,y_i)\}_{i=1}^{n}$ with feature vectors
$x_i\in\mathbb{R}^{d}$ and labels $y_i\in\mathcal{Y}=\{1,2,\dots,C\}$, a classifier is a function
$h:\mathbb{R}^{d}\to\mathcal{Y}$ selected from a hypothesis class $\mathcal{H}$ so that the
probability of a wrong label on a fresh draw from the same distribution is as small as possible.
When $C=2$ the problem is <em>binary</em>, otherwise <em>multiclass</em>; the label set is treated as
purely nominal, so there is no notion of "closer" or "further" between two labels.</p>

<p>The nominal character of $\mathcal{Y}$ is the whole source of difficulty. In regression, being
wrong by $2$ is four times as bad as being wrong by $1$, and the arithmetic of averages does useful
work. In classification, predicting class <em>cat</em> when the truth is <em>dog</em> is exactly as
wrong as predicting <em>aeroplane</em>; the penalty is all-or-nothing. Every design decision that
follows — the loss function, the evaluation metric, the treatment of class imbalance — traces back
to this fact.</p>

<h3>Why a separate framing is needed</h3>
<p>One can always encode labels as numbers and run linear regression, but the result is usually
poor. Fitting $y\in\{0,1\}$ by least squares gives a model whose output is unbounded, so a point far
from the boundary can be predicted as $1.4$ or $-0.3$ and then be wrong after thresholding even
though the fit looked fine. Least squares also lets a single far-away point drag the boundary,
because squared error grows without bound. Classification therefore uses losses that saturate: a
point that is already on the correct side and comfortably far from the boundary stops contributing,
which is what makes classifiers robust to well-separated outliers.</p>

<h3>Decision boundaries</h3>
<p>For a fixed classifier $h$, the <em>decision region</em> of class $k$ is
$R_k=\{x\in\mathbb{R}^{d}: h(x)=k\}$ and the <em>decision boundary</em> is the set of points where
the label changes. For a probabilistic model that predicts the posterior $p(y=k\mid x)$, the natural
boundary between classes $j$ and $k$ is the set where
$p(y=j\mid x)=p(y=k\mid x)$, i.e. a tie; with only two classes and symmetric costs this is the
contour $p(y=1\mid x)=1/2$.</p>
<p>The shape of the boundary is a property of the model, not of the data. A linear model such as
logistic regression or a linear SVM can only produce a hyperplane; a quadratic feature expansion
produces conics; a $k$-nearest-neighbour rule with $k=1$ produces a piecewise-linear boundary that
wraps every training point; a deep network can produce almost arbitrarily convoluted boundaries. A
model whose boundary is too rigid underfits (high bias), one whose boundary is too flexible overfits
(high variance). Choosing the boundary's flexibility is the central model-selection question of
classification.</p>

<div class="callout tip"><p class="c-title">Intuition</p><p>A decision boundary is a surface of
zero thickness, yet it carries all the information in the model. Points far from the boundary are
easy and almost never change prediction; points near it are the ones that decide the error rate. Good
classifiers are therefore those that put the boundary where the two classes are genuinely thin on the
ground.</p></div>

<h3>Two views of the same classifier: discriminative and generative</h3>
<p><strong>Generative</strong> models learn the joint distribution $p(x,y)=p(x\mid y)p(y)$ and then
obtain the classifier through Bayes' theorem:
$p(y\mid x)\propto p(x\mid y)p(y)$. Naive Bayes and Gaussian discriminant analysis are the standard
examples. Because the model describes how data are produced, it can be used to generate new samples,
to handle missing features by marginalising them out, and to be trained on partially labelled data.
The price is that it must model the entire distribution of $x$, which is a harder statistical problem
than classification itself and requires strong assumptions — assumptions that are frequently wrong,
which is why naive Bayes is well calibrated only when its independence assumption is not badly
violated.</p>
<p><strong>Discriminative</strong> models learn $p(y\mid x)$ directly, or even just a real-valued
score $f(x)$ whose sign or argmax gives the label. Logistic regression, SVMs, decision trees and
neural networks are discriminative. They spend their capacity only on the boundary, so with enough
data they usually reach a lower error rate than a generative model of the same family; with little
data the generative model's stronger assumptions act as regularisation and can win. This
small-data versus large-data trade-off is the practical summary of the classical generative /
discriminative debate.</p>

<h3>Loss functions</h3>
<p>Let $f(x)\in\mathbb{R}^{C}$ be the score (logit) vector of a model. Two quantities are used
constantly:</p>
<ul>
<li>the <em>predicted label</em> $\hat{y}=\arg\max_k f_k(x)$;</li>
<li>the <em>margin</em> of the correct class. For binary problems with labels
$y\in\{-1,+1\}$ and a scalar score $f(x)$, the signed margin is $z=y\,f(x)$: positive when the
prediction is correct, and its magnitude measures confidence.</li>
</ul>
<p>The <strong>0-1 loss</strong> charges $1$ for any mistake and $0$ otherwise, so
$L_{01}(y,f(x))=\mathbf{1}[y f(x)\le 0]$ in the binary case. Its average over a data set is exactly
the error rate, which is why it is the quantity we ultimately care about. It is, however, a terrible
objective to optimise numerically: it is piecewise constant, so its gradient is zero almost
everywhere and undefined at the jump; it is non-convex; and minimising it over a general hypothesis
class is computationally intractable (it contains empirical risk minimisation for linear
predictors as a hard special case).</p>
<p><strong>Surrogate losses</strong> replace it with a convex function of the margin that is easier to
optimise and, for the standard choices, never smaller than the 0-1 loss, so that driving the
surrogate down provably drives the error rate down. The three classical surrogates are the
<em>hinge</em> loss $\max(0,1-z)$ used by the SVM, the <em>logistic</em> loss $\log(1+e^{-z})$ used by
logistic regression, and the <em>exponential</em> loss $e^{-z}$ used by AdaBoost.</p>

<h3>Key terminology</h3>
<ul>
<li><strong>Posterior</strong> $p(y=k\mid x)$ — probability of class $k$ given the features.</li>
<li><strong>Prior</strong> $p(y=k)$ — class frequency before seeing features.</li>
<li><strong>Score / logit</strong> — unnormalised real number per class before any squashing.</li>
<li><strong>Confusion matrix</strong> — table of true versus predicted counts; the complete summary of
a classifier's behaviour on a fixed test set.</li>
<li><strong>True/false positive/negative</strong> — the four cells of the binary confusion matrix.</li>
<li><strong>Precision, recall, F1</strong> — per-class summaries that expose errors the error rate
hides.</li>
<li><strong>Bayes error</strong> — the smallest achievable error rate for a distribution, attained by
predicting the most probable class at every point.</li>
<li><strong>Calibration</strong> — agreement between predicted probabilities and observed
frequencies.</li>
</ul>

<h3>Real-world applications</h3>
<p>Spam filtering (binary), handwritten digit recognition and news-topic tagging (multiclass),
medical triage from symptoms and tests (binary or ordinal), credit-default prediction, churn
prediction, optical character recognition on Indian-language documents, sentiment classification of
reviews, and defect detection on a manufacturing line. In every case the output is a decision from a
small closed set, and the cost of the two error types is usually unequal — missing a fraud is not the
same as flagging an honest transaction.</p>

<h3>A concrete example</h3>
<p>Suppose a two-feature problem: a loan applicant is described by income (in lakh rupees) and
existing debt ratio. Historical data give two clusters, and a fitted logistic model produces the
boundary $0.8\,x_1-2.0\,x_2-1.0=0$. An applicant with $x_1=4$, $x_2=0.6$ gets score
$0.8(4)-2.0(0.6)-1.0=3.2-1.2-1.0=1.0>0$, so the predicted class is "repaid". The distance of this
point from the boundary, divided by the norm of the weight vector, is
$1.0/\sqrt{0.8^2+2.0^2}=1.0/2.154=0.464$ — a modest margin, so the prediction should be reported with
moderate rather than high confidence. That is the entire geometry of classification in one line: sign
gives the label, scaled magnitude gives the confidence.</p>

<h3>Connections to other topics</h3>
<p>Classification is the sibling of regression (continuous target) and the consumer of the
bias-variance decomposition. Logistic regression, SVMs, naive Bayes, decision trees and
$k$-nearest neighbours are all instances of the same template: pick a hypothesis class, pick a
surrogate loss, minimise empirical risk with regularisation. When labels are absent, the same feature
space is handled by clustering instead; when labels are expensive, semi-supervised methods combine a
small labelled set with a large unlabelled one.</p>

<h2>Mathematical Foundation</h2>
<h3>Notation</h3>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$n$</td><td>number of training examples</td></tr>
<tr><td>$d$</td><td>number of features</td></tr>
<tr><td>$C$</td><td>number of classes</td></tr>
<tr><td>$x_i\in\mathbb{R}^{d}$</td><td>feature vector of example $i$</td></tr>
<tr><td>$y_i\in\{1,\dots,C\}$</td><td>true label of example $i$</td></tr>
<tr><td>$h$</td><td>classifier (hypothesis)</td></tr>
<tr><td>$f_k(x)$</td><td>score assigned to class $k$</td></tr>
<tr><td>$z=y f(x)$</td><td>signed margin in the binary case, $y\in\{-1,+1\}$</td></tr>
<tr><td>$\eta(x)=p(y=1\mid x)$</td><td>posterior probability of the positive class</td></tr>
</tbody></table>

<h3>Risk, empirical risk and the Bayes classifier</h3>
<p>The quantity we would like to minimise is the expected 0-1 risk over the unknown distribution
$P(X,Y)$:</p>
$$R(h)=\mathbb{E}_{(X,Y)\sim P}\Big[\mathbf{1}\{h(X)\neq Y\}\Big]=\Pr\big(h(X)\neq Y\big)$$
<p>Because $P$ is unknown, we minimise the empirical risk, which is just the misclassification
rate on the training sample:</p>
$$\hat{R}_n(h)=\frac{1}{n}\sum_{i=1}^{n}\mathbf{1}\{h(x_i)\neq y_i\}=1-\text{accuracy}$$
<p>Pointwise minimisation of $R$ gives the <strong>Bayes classifier</strong>. Write the risk as an
expectation over $X$ only:</p>
$$R(h)=\mathbb{E}_{X}\Big[\sum_{k=1}^{C}\mathbf{1}\{h(X)\neq k\}\,p(y=k\mid X)\Big]$$
<p>For a fixed $x$ the bracket depends on $h(x)$ alone, so each point can be decided independently.
Choosing $h(x)=j$ costs $1-p(y=j\mid x)$, which is smallest when $j$ maximises $p(y=j\mid x)$:</p>
$$h^{*}(x)=\arg\max_{k}\;p(y=k\mid x)$$
<p>The risk of $h^{*}$ is the <strong>Bayes error</strong>,
$R^{*}=\mathbb{E}_X\big[1-\max_k p(y=k\mid X)\big]$. It is a property of the distribution: no
classifier, however clever, can beat it, and it is the benchmark against which the remaining error of
a fitted model should be read. Real-world error is roughly Bayes error plus estimation error plus
approximation error.</p>

<h3>Unequal costs: where the threshold 1/2 comes from</h3>
<p>The 0-1 loss assumes both error types cost the same. Let a false positive cost $c_{FP}$ and a
false negative cost $c_{FN}$. Predicting positive costs $c_{FP}\,(1-\eta(x))$ in expectation, and
predicting negative costs $c_{FN}\,\eta(x)$. Predict positive when the first is smaller:</p>
$$c_{FP}\big(1-\eta(x)\big)<c_{FN}\,\eta(x)\;\Longleftrightarrow\;\eta(x)>\frac{c_{FP}}{c_{FP}+c_{FN}}$$
<p>So the decision threshold is not intrinsically $1/2$; it is $1/2$ only when the costs are equal.
If a missed fraud costs ten times a false alarm, the threshold is $1/11\approx0.09$, and the model
should flag far more transactions.</p>

<h3>Surrogate losses</h3>
<p>With margin $z=y f(x)$ the four standard losses are:</p>
$$L_{01}(z)=\mathbf{1}\{z\le 0\},\qquad L_{\text{hinge}}(z)=\max(0,1-z),\qquad L_{\log}(z)=\log\big(1+e^{-z}\big),\qquad L_{\exp}(z)=e^{-z}$$
<p><strong>Upper-bound property.</strong> For $z\le 0$ we have $1-z\ge 1$, hence
$\max(0,1-z)\ge 1=L_{01}(z)$; also $e^{-z}\ge 1=L_{01}(z)$. For the logistic loss, when $z\le0$,
$e^{-z}\ge1$ so $\log(1+e^{-z})\ge\log 2$, giving
$L_{\log}(z)/\log 2\ge 1=L_{01}(z)$ — the logistic loss is an upper bound on the 0-1 loss only after
division by $\log 2$. For $z>0$ all four are non-negative while $L_{01}=0$, so the inequalities hold
on both sides of the boundary. Consequently a small average surrogate loss bounds the average 0-1
loss from above, which is the formal reason surrogates are safe objectives.</p>
<p><strong>Gradient of the logistic loss.</strong> With $f(x)=w^{\top}x+b$ and
$\sigma(u)=1/(1+e^{-u})$:</p>
$$\frac{\partial}{\partial u}\log\big(1+e^{-yu}\big)=-\frac{y e^{-yu}}{1+e^{-yu}}=-\,y\big(1-\sigma(yu)\big)$$
<p>so the per-example gradient is $-\,y\,x\,(1-\sigma(yu))$: a correctly and confidently classified
point with $\sigma(yu)\to1$ contributes almost nothing, and a badly wrong point contributes almost
the full $-yx$. This is the "saturating" behaviour that makes classification robust to easy
outliers.</p>

<h3>Assumptions and limitations of the formulation</h3>
<ul>
<li>Examples are drawn i.i.d. from a fixed distribution; a shifted test distribution invalidates the
empirical estimate.</li>
<li>Classes are mutually exclusive when a single label is predicted — an assumption that is false for
multilabel problems, which need one binary decision per label.</li>
<li>0-1 loss treats all errors equally; real deployments rarely do.</li>
<li>The empirical risk is an unbiased but high-variance estimate of the true risk for small $n$; a
single unlucky test split can move accuracy by several percentage points.</li>
<li>Hard labels discard confidence. Two predictions with very different margins are recorded
identically, so threshold-based review policies need calibrated probabilities, not labels.</li>
</ul>

<h3>Probabilistic interpretation</h3>
<p>Minimising the logistic loss is exactly maximum-likelihood estimation of a Bernoulli model with
$\eta(x)=\sigma(w^{\top}x+b)$: the negative log-likelihood of the sample is
$\sum_i\big[-y_i\log\eta(x_i)-(1-y_i)\log(1-\eta(x_i))\big]$, which equals
$\sum_i \log(1+e^{-z_i})$ when $y_i\in\{-1,+1\}$. The hinge loss has no likelihood interpretation; it
is instead the tightest convex upper bound on 0-1 loss that is also piecewise linear, which is what
makes the SVM's dual problem a quadratic program with box constraints.</p>

<h2>Algorithm and Working</h2>
<p>The classifier itself is model-specific, but the surrounding procedure is standard.</p>
<div class="steps"><ol>
<li><strong>Frame the problem.</strong> Fix the label set, decide whether it is binary, multiclass or
multilabel, and decide the cost of each error type.</li>
<li><strong>Split.</strong> Hold out a test set before looking at anything; use stratified splits so
that rare classes appear in every fold.</li>
<li><strong>Preprocess.</strong> Impute missing values, encode categorical features, scale features
for distance- and gradient-based models (trees do not need it).</li>
<li><strong>Choose a hypothesis class and a surrogate loss.</strong> Linear score plus logistic loss
for a calibrated baseline; trees or ensembles for tabular data with interactions; kernels or
networks for smooth nonlinear boundaries.</li>
<li><strong>Fit</strong> by minimising regularised empirical surrogate risk,
$\min_{h}\frac{1}{n}\sum_i L(y_i,h(x_i))+\lambda\Omega(h)$.</li>
<li><strong>Select hyperparameters</strong> by $k$-fold cross-validation on the training portion only,
scoring with the metric that matches the business cost.</li>
<li><strong>Predict</strong> scores, convert to labels by argmax (or by the cost-weighted threshold),
and optionally calibrate the probabilities on a held-out fold.</li>
<li><strong>Evaluate</strong> on the untouched test set with a confusion matrix, per-class precision
and recall, and macro or micro averages as appropriate.</li>
</ol></div>

<pre><code class="lang-text">PROCEDURE train_and_predict_classifier(D_train, D_test, model, loss)
  theta <- initialise_parameters(model)
  REPEAT until stopping rule
      grad <- 0
      FOR each (x_i, y_i) in D_train
          s <- score(theta, x_i)                 # vector of C scores
          grad <- grad + gradient_of(loss, s, y_i)
      END FOR
      theta <- theta - eta * (grad / |D_train| + lambda * regulariser_gradient(theta))
  END REPEAT
  FOR each x in D_test
      s <- score(theta, x)
      y_hat <- argmax_k s_k                      # or threshold on p(y=1|x)
      confidence <- max_k softmax(s)_k
      EMIT (y_hat, confidence)
  END FOR
END PROCEDURE</code></pre>

<p><strong>Complexity.</strong> It is entirely model-dependent: a linear classifier costs
$O(nd)$ per epoch to fit and $O(d)$ per prediction; a $k$-NN classifier costs nothing to fit and
$O(nd)$ per prediction; a fully grown decision tree costs $O(d\,n\log n)$ to fit on average and
$O(\text{depth})$ per prediction. Training cost is therefore never the deciding factor alone — the
number of predictions, the need for calibrated probabilities and the interpretability requirement
usually decide.</p>

<p><strong>Hyperparameters that matter most.</strong> The strength of regularisation ($\lambda$ or
$C$), the flexibility of the hypothesis class (polynomial degree, tree depth, number of neighbours),
the class weights when the classes are imbalanced, and the decision threshold when costs are
unequal.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages of the classification framing</h3>
<ul>
<li>The objective matches the decision that has to be made: a label, not a number.</li>
<li>Error rates, confusion matrices, precision and recall are directly interpretable by
stakeholders.</li>
<li>Surrogate losses are convex for the standard linear and kernel models, so training is reliable
and reproducible.</li>
<li>Cost-sensitive thresholds let one model serve several operating points without retraining.</li>
<li>The framework covers an enormous range of models, so model choice can follow the data rather than
the other way round.</li>
</ul>
<h3>Disadvantages and failure modes</h3>
<ul>
<li>Hard labels throw away confidence, and uncalibrated scores make thresholds unreliable.</li>
<li>Severe class imbalance makes accuracy meaningless: 99% accuracy on a 1%-positive problem is
achieved by predicting "negative" always.</li>
<li>0-1 loss ignores the size and direction of errors, so near-misses and absurd mistakes are
recorded identically.</li>
<li>Nominal labels forbid interpolation and any notion of ordinal distance; an ordinal problem forced
into nominal classification loses information.</li>
<li>Overlapping classes impose an irreducible Bayes error that no amount of tuning removes; chasing
it produces overfitted boundaries.</li>
<li>Multilabel problems cannot be handled by argmax and need per-label decisions plus a threshold
policy.</li>
</ul>
<h3>When to use it, and when not to</h3>
<p>Use classification when the decision is genuinely categorical and errors are of distinct types.
Use regression when the target is a quantity whose magnitude matters, and ordinal regression or
cost-sensitive thresholds when the categories are ordered. When the positive class is very rare,
prefer ranking (score-based) evaluation over thresholded accuracy.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — reading a 3-class confusion matrix</p>
<p><strong>Given.</strong> A classifier tested on $n=60$ samples with three classes produces the
confusion matrix below (rows = true class, columns = predicted class).</p>
<table class="tbl"><thead><tr><th>true \ pred</th><th>A</th><th>B</th><th>C</th><th>row total</th></tr></thead><tbody>
<tr><td>A</td><td>18</td><td>2</td><td>0</td><td>20</td></tr>
<tr><td>B</td><td>3</td><td>12</td><td>5</td><td>20</td></tr>
<tr><td>C</td><td>1</td><td>4</td><td>15</td><td>20</td></tr>
</tbody></table>
<p><strong>Find.</strong> Accuracy, the empirical 0-1 risk, per-class precision, recall and F1, and
the macro averages.</p>
<p><strong>Formula.</strong> $\text{accuracy}=\frac{1}{n}\sum_i \mathbf{1}\{\hat{y}_i=y_i\}$,
$P_k=\frac{TP_k}{TP_k+FP_k}$, $R_k=\frac{TP_k}{TP_k+FN_k}$,
$F1_k=\frac{2P_kR_k}{P_k+R_k}$.</p>
<p><strong>Step 1 (correct count).</strong> Diagonal sum: $18+12+15=45$.</p>
<p><strong>Step 2 (accuracy and risk).</strong> $45/60=0.75$, so the 0-1 empirical risk is
$1-0.75=0.25$.</p>
<p><strong>Step 3 (class A).</strong> $TP=18$; column-A total $=18+3+1=22$ so $FP=4$; row-A total
$=20$ so $FN=2$. $P=18/22=0.8182$, $R=18/20=0.9$,
$F1=2(0.8182)(0.9)/(0.8182+0.9)=1.4728/1.7182=0.8571$.</p>
<p><strong>Step 4 (class B).</strong> $TP=12$; column B $=2+12+4=18$ so $FP=6$; row B $=20$ so
$FN=8$. $P=12/18=0.6667$, $R=12/20=0.6$, $F1=1.6/1.2667=0.6316$.</p>
<p><strong>Step 5 (class C).</strong> $TP=15$; column C $=0+5+15=20$ so $FP=5$; row C $=20$ so
$FN=5$. $P=15/20=0.75$, $R=15/20=0.75$, $F1=0.75$.</p>
<p><strong>Step 6 (macro averages).</strong> Macro precision
$=(0.8182+0.6667+0.75)/3=2.2349/3=0.7450$; macro recall $=(0.9+0.6+0.75)/3=0.75$; macro F1
$=(0.8571+0.6316+0.75)/3=2.2387/3=0.7462$.</p>
<p><strong>Answer.</strong> Accuracy $0.75$, 0-1 risk $0.25$, macro precision $0.745$, macro recall
$0.750$, macro F1 $0.746$. Class B is the weak point: its recall is only $0.6$, and five of its
twenty samples leak into class C.</p>
<p class="p-note"><strong>Common mistake.</strong> Dividing precision by the row total instead of the
column total. Precision conditions on the <em>prediction</em>, so its denominator is the predicted
count (the column); recall conditions on the <em>truth</em>, so its denominator is the row.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — 0-1 loss against three surrogate losses</p>
<p><strong>Given.</strong> A binary classifier with labels $y\in\{-1,+1\}$ produces signed margins
$z=y f(x)$ equal to $2.0$, $0.5$ and $-1.0$ on three test points.</p>
<p><strong>Find.</strong> The four losses on each point, the average of each, and a check of the
upper-bound property.</p>
<p><strong>Formula.</strong> $L_{01}=\mathbf{1}\{z\le0\}$, $L_{\text{hinge}}=\max(0,1-z)$,
$L_{\log}=\log(1+e^{-z})$, $L_{\exp}=e^{-z}$.</p>
<p><strong>Step 1 ($z=2.0$).</strong> Correct and confident, so $L_{01}=0$; hinge
$\max(0,1-2)=\max(0,-1)=0$; logistic $\log(1+e^{-2})=\log(1.1353)=0.1269$; exponential
$e^{-2}=0.1353$.</p>
<p><strong>Step 2 ($z=0.5$).</strong> Correct but inside the margin, so $L_{01}=0$; hinge
$1-0.5=0.5$; logistic $\log(1+e^{-0.5})=\log(1.6065)=0.4741$; exponential $e^{-0.5}=0.6065$.</p>
<p><strong>Step 3 ($z=-1.0$).</strong> Wrong, so $L_{01}=1$; hinge $1-(-1)=2$; logistic
$\log(1+e^{1})=\log(3.7183)=1.3133$; exponential $e^{1}=2.7183$.</p>
<p><strong>Step 4 (averages over the three points).</strong>
0-1: $(0+0+1)/3=0.3333$; hinge: $(0+0.5+2)/3=0.8333$; logistic:
$(0.1269+0.4741+1.3133)/3=1.9143/3=0.6381$; exponential:
$(0.1353+0.6065+2.7183)/3=3.4601/3=1.1534$.</p>
<p><strong>Step 5 (bound check).</strong> At $z=-1$: hinge $2\ge1$ ✓, exponential $2.7183\ge1$ ✓,
logistic$/\!\log 2=1.3133/0.6931=1.895\ge1$ ✓. At $z=2$ and $z=0.5$ all surrogates are $\ge0$ while
$L_{01}=0$ ✓.</p>
<p><strong>Answer.</strong> The surrogates rank the points in the same order as the 0-1 loss (the
negative margin is the worst) but with different magnitudes; all three dominate the 0-1 loss, so
minimising any of them controls the error rate.</p>
<p class="p-note"><strong>Common mistake.</strong> Claiming that the logistic loss alone upper-bounds
the 0-1 loss. It does not: at $z=-0.1$, $\log(1+e^{0.1})=0.7444<1$. The bound holds for
$\log(1+e^{-z})/\log 2$, and this constant is usually dropped in informal statements.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — Bayes boundary, cost-sensitive threshold and Bayes error</p>
<p><strong>Given.</strong> A one-dimensional problem. Conditional on class $+1$ the feature is
$X\sim N(+1,1)$; conditional on class $-1$, $X\sim N(-1,1)$. Priors are $p(+1)=0.7$, $p(-1)=0.3$.
Assume a symmetric 0-1 loss.</p>
<p><strong>Find.</strong> The Bayes decision boundary, the Bayes error, and how the boundary moves if
a false negative costs three times a false positive.</p>
<p><strong>Formula.</strong> $p(y\mid x)\propto p(x\mid y)p(y)$; decide $+1$ when
$p(x\mid+1)p(+1)>p(x\mid-1)p(-1)$.</p>
<p><strong>Step 1 (write the comparison).</strong> Both densities share $\sigma^2=1$, so the
normalising constant $1/\sqrt{2\pi}$ cancels:</p>
$$0.7\exp\!\Big(-\tfrac{(x-1)^2}{2}\Big)\;>\;0.3\exp\!\Big(-\tfrac{(x+1)^2}{2}\Big)$$
<p><strong>Step 2 (take logs).</strong>
$\log\frac{0.7}{0.3}-\frac{(x-1)^2}{2}+\frac{(x+1)^2}{2}>0$.</p>
<p><strong>Step 3 (expand the squares).</strong> $(x+1)^2-(x-1)^2=(x^2+2x+1)-(x^2-2x+1)=4x$, so</p>
$$\log\frac{7}{3}-\frac{4x}{2}>0\;\Longrightarrow\;x<\frac{1}{2}\log\frac{7}{3}=\frac{0.8473}{2}=0.4236$$
<p>So the boundary is $x^{*}=0.4236$, pushed away from $0$ towards the less likely class: the more
probable class $+1$ claims territory up to $0.4236$ instead of stopping at the midpoint $0$.</p>
<p><strong>Step 4 (Bayes error).</strong> With $\Phi$ the standard normal CDF,
$R^{*}=0.7\,\Phi(x^{*}-1)+0.3\,\big(1-\Phi(x^{*}+1)\big)$
$=0.7\,\Phi(-0.5764)+0.3\,(1-\Phi(1.4236))$
$=0.7(0.2822)+0.3(1-0.9227)$
$=0.1975+0.0232=0.2207$.</p>
<p><strong>Step 5 (cost-sensitive threshold).</strong> With $c_{FN}=3c_{FP}$ the rule becomes
$\eta(x)>\frac{c_{FP}}{c_{FP}+c_{FN}}=\frac{1}{1+3}=0.25$. Solving
$\log\frac{0.7}{0.3}-\frac{4x}{2}>\log\frac{1-0.25}{0.25}=\log 3$ gives
$2x<0.8473-1.0986=-0.2513$, i.e. $x<-0.1257$.</p>
<p><strong>Answer.</strong> Bayes boundary $x^{*}=0.4236$ with Bayes error $0.2207$ (about 22%);
under the 3:1 cost ratio the boundary moves to $x^{*}=-0.1257$, which is on the other side of the
midpoint, because the model now demands strong evidence before it will risk a costly false
negative.</p>
<p class="p-note"><strong>Common mistake.</strong> Putting the boundary at the midpoint between the
means. That is correct only when the priors and the variances are equal; with unequal priors the
boundary always moves towards the class with the smaller prior.</p>
</div>

<h2>Python Implementation</h2>
<p>The first block builds a two-dimensional binary problem, implements the four losses from scratch
and fits a logistic classifier by plain gradient descent, using only NumPy.</p>
<pre><code class="lang-python">import numpy as np

rng = np.random.default_rng(0)
# two Gaussian blobs in 2-D: class 0 near (1,1), class 1 near (3,3)
X = np.vstack([rng.normal([1.0, 1.0], 0.7, size=(60, 2)),
               rng.normal([3.0, 3.0], 0.7, size=(60, 2))])
y = np.hstack([np.zeros(60), np.ones(60)])          # labels 0 / 1

def all_losses(z):
    """z = signed margin y_signed * score, with y_signed in {-1,+1}."""
    l01   = (z &lt;= 0).astype(float)
    hinge = np.maximum(0.0, 1.0 - z)
    logis = np.log1p(np.exp(-z))                     # stable form of log(1+e^-z)
    expo  = np.exp(-z)
    return l01.mean(), hinge.mean(), logis.mean(), expo.mean()

def fit_logistic(X, y, lr=0.5, epochs=3000):
    n, d = X.shape
    w, b = np.zeros(d), 0.0
    for _ in range(epochs):
        p  = 1.0 / (1.0 + np.exp(-(X @ w + b)))      # posterior p(y=1|x)
        gw = X.T @ (p - y) / n                       # gradient of mean log-loss
        gb = (p - y).mean()
        w -= lr * gw
        b -= lr * gb
    return w, b

w, b = fit_logistic(X, y)
score = X @ w + b
pred  = (score &gt; 0).astype(int)
acc   = (pred == y).mean()

z = (2 * y - 1) * score                              # map {0,1} to {-1,+1}, then multiply
print("weights", np.round(w, 3), "bias", round(b, 3))
print("accuracy", round(acc, 4), " 0-1 risk", round(1 - acc, 4))
print("mean losses (0-1, hinge, logistic, exp):", np.round(all_losses(z), 4))
print("margin of first test point:",
      round(((2 * y[0] - 1) * score[0]) / np.linalg.norm(w), 3))</code></pre>
<p><code>fit_logistic</code> performs batch gradient descent on the mean logistic loss; the gradient
<code>X.T @ (p - y) / n</code> is exactly the expression derived above. <code>z = (2*y-1)*score</code>
converts the 0/1 labels to $\pm1$ and multiplies by the score, producing the signed margin.
<code>all_losses</code> then reports each surrogate on the same scale. Expect accuracy near
$0.95$–$1.0$ because the two blobs are well separated, a mean 0-1 loss equal to $1-$accuracy, and
surrogate means that are all larger than it — a direct demonstration of the upper-bound property.
Reading the four numbers side by side shows that the exponential loss is dominated by the single
worst point while the 0-1 loss ignores how bad that point was.</p>

<pre><code class="lang-python">import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.metrics import (confusion_matrix, classification_report,
                             accuracy_score, log_loss, hinge_loss)

rng = np.random.default_rng(0)
X = np.vstack([rng.normal([1.0, 1.0], 0.7, size=(60, 2)),
               rng.normal([3.0, 3.0], 0.7, size=(60, 2))])
y = np.hstack([np.zeros(60), np.ones(60)])

Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.25,
                                      stratify=y, random_state=0)

clf = make_pipeline(StandardScaler(),
                    LogisticRegression(C=1.0, max_iter=1000))
clf.fit(Xtr, ytr)

prob = clf.predict_proba(Xte)[:, 1]        # calibrated posterior p(y=1|x)
pred = (prob &gt;= 0.5).astype(int)           # move this threshold to trade error types
print("accuracy", round(accuracy_score(yte, pred), 4))
print("log loss", round(log_loss(yte, prob), 4))
print("confusion matrix\n", confusion_matrix(yte, pred))
print(classification_report(yte, pred, digits=3))
print("threshold 0.25 predictions:", (prob &gt;= 0.25).astype(int))</code></pre>
<p><code>predict_proba</code> returns the posterior used by the decision rule; <code>log_loss</code>
is the mean logistic loss computed directly from those probabilities, so it is the library's version
of the third number printed above. <code>StandardScaler</code> inside the pipeline is important: it
is fitted on the training fold only, so no test information leaks. Expect accuracy close to $1.0$ and
a very small log loss on these well-separated blobs; on real data the interesting comparison is
between the $0.5$ threshold and the $0.25$ threshold, whose predictions differ for every point whose
posterior lies between the two.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Loss</th><th>Convex</th><th>Bounds 0-1</th><th>Penalty for a confident mistake</th><th>Used by</th></tr></thead><tbody>
<tr><td>0-1</td><td>No</td><td>—</td><td>1 (constant)</td><td>Evaluation only</td></tr>
<tr><td>Hinge $\max(0,1-z)$</td><td>Yes</td><td>Yes</td><td>Linear in $|z|$</td><td>Linear and kernel SVM</td></tr>
<tr><td>Logistic $\log(1+e^{-z})$</td><td>Yes</td><td>Yes, after dividing by $\log 2$</td><td>Linear in $|z|$ asymptotically</td><td>Logistic regression, neural nets</td></tr>
<tr><td>Exponential $e^{-z}$</td><td>Yes</td><td>Yes</td><td>Exponential in $|z|$</td><td>AdaBoost</td></tr>
<tr><td>Squared $(1-z)^2$</td><td>Yes</td><td>No</td><td>Quadratic in $|z|$</td><td>Least-squares classification</td></tr>
</tbody></table>
<p>Model choice is a separate axis: linear score (logistic regression, linear SVM) for a hyperplane
boundary and calibrated probabilities; trees for interactions and mixed feature types; $k$-NN for a
purely local boundary; naive Bayes when features are numerous and data scarce.</p>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<ul>
<li><strong>Why can the 0-1 loss not be optimised by gradient descent?</strong> It is piecewise
constant with zero gradient almost everywhere and undefined gradient at $z=0$, and it is
non-convex, so gradient information carries no direction towards a better solution.</li>
<li><strong>What is the Bayes classifier?</strong> $h^{*}(x)=\arg\max_k p(y=k\mid x)$; its risk is
the Bayes error, the lowest achievable for that distribution.</li>
<li><strong>State the difference between generative and discriminative models in one line.</strong>
Generative models estimate $p(x,y)$ and derive the classifier by Bayes' rule; discriminative models
estimate $p(y\mid x)$ or a score $f(x)$ directly.</li>
<li><strong>Why is the threshold not always 0.5?</strong> Because the two error types usually cost
differently; the optimal threshold is $c_{FP}/(c_{FP}+c_{FN})$.</li>
<li><strong>What does a margin of $+0.1$ tell you?</strong> The prediction is correct but the point is
close to the boundary, so small perturbations of the input could flip the label.</li>
</ul>
<h3>Long-answer questions (outline)</h3>
<ul>
<li><em>"Derive the Bayes-optimal decision rule for the 0-1 loss and discuss its limitations."</em>
Outline: write the risk as an expectation over $X$; argue pointwise minimisation; obtain argmax of the
posterior; define Bayes error; then discuss that $p(y\mid x)$ is unknown, that 0-1 loss ignores cost,
that the Bayes error may be large for overlapping classes, and that estimating posteriors from finite
data adds estimation error.</li>
<li><em>"Compare generative and discriminative classifiers."</em> Outline: definitions; the
$p(x\mid y)p(y)$ versus $p(y\mid x)$ factorisation; asymptotic error versus sample efficiency; the
naive Bayes independence bias; uses of the generative model (sampling, missing data, semi-supervised
learning); practical guidance.</li>
<li><em>"Explain surrogate losses and why they work."</em> Outline: intractability of 0-1
minimisation; convexity and differentiability; the upper-bound property and the $\log 2$ constant for
the logistic loss; consistency as $n\to\infty$; the effect of each surrogate's tail behaviour on
outlier sensitivity.</li>
</ul>
<h3>Derivation-based questions</h3>
<ul>
<li>Show that $\arg\min_h R(h)$ is the argmax of the posterior, starting from
$R(h)=\mathbb{E}_X\big[\sum_k \mathbf{1}\{h(X)\neq k\}p(y=k\mid X)\big]$.</li>
<li>Derive the cost-sensitive threshold $c_{FP}/(c_{FP}+c_{FN})$.</li>
<li>Differentiate $\log(1+e^{-yu})$ with respect to $u$ and interpret the result as a
misclassification-weighted update.</li>
</ul>
<h3>Common misconceptions</h3>
<ul>
<li>"High accuracy means a good classifier." False whenever the classes are imbalanced; always read
the confusion matrix.</li>
<li>"A decision boundary is a property of the data." It is a property of the model fitted to the
data.</li>
<li>"Surrogate loss values are comparable across models." They are on different scales; only the
0-1 loss and the metrics derived from it are model-agnostic.</li>
<li>"The logistic loss is an upper bound on the 0-1 loss." Only after division by $\log 2$.</li>
<li>"Bayes error can be reduced with a better model." It cannot; it is a property of the
distribution. Only estimation and approximation error can be reduced.</li>
</ul>
`,
  quiz: [
    {
      q: "What is the Bayes classifier for a two-class problem with posterior $\\eta(x)=p(y=1\\mid x)$ and a symmetric 0-1 loss?",
      options: ["Predict class 1 when $\\eta(x)>0$", "Predict class 1 when $\\eta(x)>0.5$", "Predict the class with the larger prior", "Always predict the majority class"],
      answer: 1,
      explain: "Minimising expected 0-1 loss pointwise means choosing the class with the larger posterior, so class 1 is chosen when eta(x) exceeds 1/2. Priors alone ignore the features; a threshold of 0 would classify everything as positive.",
      level: "basic"
    },
    {
      q: "A 0-1 loss function is a poor direct training objective mainly because it is:",
      options: ["Convex but non-differentiable", "Non-convex, piecewise constant and computationally hard to minimise", "Unbounded above", "Defined only for binary problems"],
      answer: 1,
      explain: "The 0-1 loss is a step function: zero gradient almost everywhere, undefined at the jump, non-convex, and empirically hard to minimise over general hypothesis classes. It is bounded above by 1 and extends to multiclass problems, so those options are wrong.",
      level: "basic"
    },
    {
      q: "For the hinge loss on a point with signed margin $z=-1$, the loss value is:",
      options: ["0", "1", "2", "e"],
      answer: 2,
      explain: "Hinge loss is max(0, 1-z) = max(0, 1-(-1)) = 2. It charges one unit of loss per unit of margin on the wrong side, so a margin of -1 costs 2, not 1 (which is the 0-1 loss) and not e (which is the exponential loss).",
      level: "basic"
    },
    {
      q: "A generative classifier is distinguished from a discriminative one because it:",
      options: ["Always achieves lower test error", "Models $p(x,y)$ and applies Bayes' rule to obtain $p(y\\mid x)$", "Cannot be used for binary problems", "Does not need any training data"],
      answer: 1,
      explain: "Generative models estimate the joint distribution p(x,y) = p(x|y)p(y) and then form the posterior. They can sample and handle missing features, but they do not always win on test error; with abundant data discriminative models often do better.",
      level: "intermediate"
    },
    {
      q: "A false negative costs 4 times a false positive. What posterior threshold $\\eta(x)$ should trigger a positive prediction?",
      options: ["0.5", "0.2", "0.8", "0.25"],
      answer: 1,
      explain: "The optimal threshold is c_FP/(c_FP+c_FN) = 1/(1+4) = 0.2. A low threshold makes the model flag positives more readily, which is what you want when missing a positive is expensive.",
      level: "intermediate"
    },
    {
      q: "For a well-separated binary problem the mean exponential loss is much larger than the mean 0-1 loss. This shows that:",
      options: ["The model is badly wrong", "Surrogate losses are unbounded and dominated by hard points, so their scales differ from the error rate", "The 0-1 loss is being computed incorrectly", "The exponential loss is not an upper bound on 0-1 loss"],
      answer: 1,
      explain: "Surrogates upper-bound the 0-1 loss but grow without bound, so a single confident mistake can dominate the average. That is why surrogate values are used for optimisation and the 0-1 rate for reporting.",
      level: "intermediate"
    },
    {
      q: "Which statement about the Bayes error is correct?",
      options: ["It decreases to zero as the training set grows", "It is the irreducible error of the distribution and cannot be beaten by any classifier", "It equals the training error of the Bayes classifier", "It is only defined for linear classifiers"],
      answer: 1,
      explain: "Bayes error is the expected 0-1 risk of the argmax-posterior rule; it is a property of the distribution. More data reduces estimation error but never the Bayes error itself, and it is defined for any classifier class.",
      level: "advanced"
    }
  ],
  formulas: [
    { name: "0-1 loss", tex: "L_{01}(y,f(x))=\\mathbf{1}\\{y f(x)\\le 0\\}", vars: "y = true label in {-1,+1}, f(x) = model score", when: "Binary classification; its average is the error rate.", topic: "m2-06" },
    { name: "Empirical 0-1 risk (error rate)", tex: "\\hat{R}_n(h)=\\frac{1}{n}\\sum_{i=1}^{n}\\mathbf{1}\\{h(x_i)\\neq y_i\\}", vars: "n = samples, h = classifier", when: "Reporting and model selection on a held-out set.", topic: "m2-06" },
    { name: "Bayes classifier", tex: "h^{*}(x)=\\arg\\max_{k}\\,p(y=k\\mid x)", vars: "k = class index, p(y=k|x) = posterior", when: "Optimal rule for the 0-1 loss; defines the Bayes error.", topic: "m2-06" },
    { name: "Cost-sensitive threshold", tex: "\\text{predict }+1\\iff \\eta(x)>\\frac{c_{FP}}{c_{FP}+c_{FN}}", vars: "c_FP = cost of false positive, c_FN = cost of false negative, eta(x) = posterior of the positive class", when: "Unequal error costs; gives 1/2 when costs are equal.", topic: "m2-06" },
    { name: "Hinge loss", tex: "L_{\\text{hinge}}(z)=\\max(0,1-z)", vars: "z = y f(x) = signed margin", when: "SVM training; convex upper bound on 0-1 loss.", topic: "m2-06" },
    { name: "Logistic loss", tex: "L_{\\log}(z)=\\log\\left(1+e^{-z}\\right)", vars: "z = y f(x) = signed margin", when: "Logistic regression and neural networks; equals the negative Bernoulli log-likelihood.", topic: "m2-06" }
  ]
},
{
  id: "m2-07",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Types of Classification",
  subtitle: "Binary, multiclass, multilabel, multioutput and the strategies that connect them",
  order: 7,
  summary: "Classification problems differ in label structure (binary, multiclass, multilabel, multioutput) and in boundary shape; reduction strategies such as one-vs-rest and one-vs-one bridge them.",
  tags: ["binary", "multiclass", "multilabel", "one-vs-rest", "one-vs-one", "linear classifier"],
  viz: null,
  body: String.raw`
<p class="lead">Not every classification problem is a two-way choice. The label structure — one
label out of two, one out of many, several out of many, or several outputs at once — decides which
algorithms apply, how many models must be trained and which metric is meaningful.</p>

<h2>Conceptual Foundation</h2>
<h3>The four label structures</h3>
<p><strong>Binary classification.</strong> $\mathcal{Y}=\{0,1\}$. The model produces one score; the
label is a threshold on it. Spam detection, disease screening, credit default, defect detection.
Binary is the base case because most learning algorithms are derived for it, and every other case is
usually reduced to it.</p>
<p><strong>Multiclass (single-label, mutually exclusive) classification.</strong>
$\mathcal{Y}=\{1,\dots,K\}$ with $K>2$ and exactly one correct label per example. Digit recognition
($K=10$), news-topic tagging ($K$ in the tens), crop-disease identification. The classes are
exhaustive and mutually exclusive, so posteriors sum to one: $\sum_k p(y=k\mid x)=1$.</p>
<p><strong>Multilabel classification.</strong> Each example may carry any subset of $L$ labels, so the
target space is $\{0,1\}^{L}$ with $2^{L}$ possible outcomes. A news article can be about
"cricket" and "economy"; a chest X-ray can show two findings; a legal document can cite several
statutes. Labels are no longer exclusive, posteriors do not sum to one, and the number of positive
labels per example varies.</p>
<p><strong>Multioutput classification.</strong> Each example produces a vector of outputs, each with
its own label set, and the label sets need not be identical. Predicting the brand, colour and
condition of a used car from a photograph is a three-output problem with 20, 8 and 4 classes. It is
the general case; multiclass is multioutput with one output, and multilabel is multioutput where
every output is binary and the outputs are not forced to be exclusive.</p>

<div class="callout note"><p class="c-title">Note</p><p>Multilabel and multioutput are often confused.
The distinguishing question is: <em>may several labels be true at the same time?</em> If yes for a
single decision (article topics), it is multilabel. If the outputs are distinct questions each with
its own single answer (brand, colour, condition), it is multioutput.</p></div>

<h3>Why the distinction matters in practice</h3>
<p>The label structure fixes three things. First, the <em>output layer</em>: softmax (which forces
probabilities to sum to one) for mutually exclusive classes, but independent sigmoids for multilabel,
because softmax would make a second label impossible. Second, the <em>loss</em>: cross-entropy over
$K$ classes for multiclass, but a sum of per-label binary cross-entropies for multilabel. Third, the
<em>metric</em>: accuracy is meaningful for single-label problems and misleading for multilabel ones,
where subset accuracy (all labels exactly right) is brutally strict and Hamming loss or micro-F1 is
the usual choice.</p>

<h3>Reduction strategies: one-vs-rest and one-vs-one</h3>
<p>Many algorithms — the perceptron, the linear SVM, logistic regression in its classical form — are
binary by construction. To use them on $K$ classes we reduce the multiclass problem to several binary
ones.</p>
<p><strong>One-vs-rest (OvR, also called one-vs-all).</strong> Train $K$ classifiers; classifier $k$
separates class $k$ from all remaining classes pooled together. At prediction time evaluate all $K$
and take the class with the largest score. Cost: $K$ models, each trained on the full data set, and
$K$ score evaluations per test point. The weakness is that each binary problem is imbalanced
($1$ versus $K-1$) and that the $K$ scores come from $K$ independently fitted models, so they are not
comparable probabilities — normalising them is a convenience, not a guarantee.</p>
<p><strong>One-vs-one (OvO).</strong> Train one classifier for every unordered pair of classes,
giving $K(K-1)/2$ models; classifier $(j,k)$ sees only the examples of classes $j$ and $k$. At
prediction time every model votes for one of its two classes and the class with most votes wins.
Cost: $K(K-1)/2$ models, but each sees roughly $2n/K$ examples, so total training work is often
lower than OvR despite the larger model count. OvO is the natural strategy for SVMs, where training
cost grows faster than linearly in $n$. Its weakness is that with $K$ large the number of models
explodes (for $K=100$, $4950$ models) and that votes are unweighted, so a confident and a marginal
win count the same.</p>

<div class="callout tip"><p class="c-title">Intuition</p><p>OvR asks each class "are you the one?" and
then compares confidences; OvO asks every pair "which of you two is it?" and then counts votes. OvR
can produce ties in the number of positive answers, which is why argmax of the score is used instead
of majority voting; OvO always gives $K-1$ votes per class, so the totals always sum consistently.</p></div>

<p><strong>Other reductions for multilabel.</strong> <em>Binary relevance</em> trains $L$ independent
binary classifiers, one per label, ignoring label correlations — simple, scalable, and the default.
<em>Classifier chains</em> also train $L$ classifiers but feed each one the true labels of the
preceding labels as extra features, capturing dependence at the cost of an arbitrary label order.
<em>Label powerset</em> treats every distinct label subset as a class, which models correlations
exactly but needs $2^{L}$ classes and collapses when subsets are rare.</p>

<h3>Linear and nonlinear classification</h3>
<p>A classifier is <strong>linear</strong> when its decision function is
$f(x)=w^{\top}x+b$ and the boundary is the hyperplane $w^{\top}x+b=0$. Linear methods — logistic
regression, linear SVM, linear discriminant analysis, the perceptron — are cheap, need $O(d)$
parameters, extrapolate predictably and are interpretable through $w$. They work when the classes are
(close to) linearly separable, which is common in high-dimensional sparse problems such as text with
tens of thousands of features and a few thousand documents.</p>
<p>A classifier is <strong>nonlinear</strong> when the boundary is curved: kernel SVMs, decision
trees, $k$-NN, random forests, gradient boosting, neural networks. These handle the XOR pattern and
concentric-ring patterns that no hyperplane can separate. The price is more parameters, more data
required, and less transparency. The standard middle path is to keep a linear model but map the
features into a richer space first — polynomial features, or an explicit kernel — which is exactly
what kernel methods do implicitly.</p>

<h3>Real-world mapping</h3>
<ul>
<li>Email spam: binary, linear model on TF-IDF features.</li>
<li>Handwritten digit recognition: multiclass (10), usually a nonlinear model or a softmax layer.</li>
<li>Medical coding of a discharge summary: multilabel over thousands of ICD codes.</li>
<li>Face attribute prediction (glasses, beard, smile): multilabel or multioutput binary.</li>
<li>Vehicle classification for tolling: multiclass over 5–8 categories, often a CNN.</li>
<li>Document routing into departments: multiclass, but the departments may overlap in practice, in
which case multilabel is the honest framing.</li>
</ul>

<h3>Connections</h3>
<p>The reduction strategies are instances of the general idea of problem transformation: any binary
learner can be lifted to any label structure by training several copies. Ensemble methods reuse the
same idea with voting. The choice between linear and nonlinear is the bias-variance trade-off in
geometric form, and the choice of averaging scheme (micro versus macro) in evaluation mirrors the
same tension between per-example and per-class fairness.</p>

<h2>Mathematical Foundation</h2>
<h3>Notation</h3>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$K$</td><td>number of classes in a single-label problem</td></tr>
<tr><td>$L$</td><td>number of labels (binary decisions) in a multilabel problem</td></tr>
<tr><td>$y\in\{1,\dots,K\}$</td><td>single label</td></tr>
<tr><td>$y\in\{0,1\}^{L}$</td><td>label vector in multilabel</td></tr>
<tr><td>$f_k(x)$</td><td>score of class $k$</td></tr>
<tr><td>$M$</td><td>number of models trained by a reduction</td></tr>
</tbody></table>

<h3>Multiclass posteriors: softmax</h3>
<p>For mutually exclusive classes the natural link from scores to probabilities is the softmax:</p>
$$p(y=k\mid x)=\frac{\exp\big(f_k(x)\big)}{\sum_{j=1}^{K}\exp\big(f_j(x)\big)},\qquad \sum_{k=1}^{K}p(y=k\mid x)=1$$
<p>Argmax of the softmax equals argmax of the raw scores, because the denominator is common and the
exponential is monotone. Softmax is therefore a probability device, not a decision device. Training
minimises the categorical cross-entropy
$-\sum_i \log p(y=y_i\mid x_i)$.</p>
<p>For multilabel targets the softmax is wrong: it forces the $L$ probabilities to sum to one, so
increasing the probability of one label must decrease another. The correct model applies an
independent sigmoid to each label,</p>
$$\hat{y}_\ell=\sigma\big(f_\ell(x)\big)=\frac{1}{1+e^{-f_\ell(x)}},\qquad \ell=1,\dots,L$$
<p>and trains with the sum of binary cross-entropies
$-\frac{1}{L}\sum_{\ell}\big[y_\ell\log\hat{y}_\ell+(1-y_\ell)\log(1-\hat{y}_\ell)\big]$. Each label
then has its own decision threshold, which may be tuned per label when the costs or base rates
differ.</p>

<h3>Counting models and votes</h3>
<p><strong>OvR:</strong> $M=K$ models. Prediction is
$\hat{y}=\arg\max_{k} f_k(x)$, which needs $K$ score evaluations.</p>
<p><strong>OvO:</strong> one model per unordered pair, so</p>
$$M=\binom{K}{2}=\frac{K(K-1)}{2}$$
<p>Each model $(j,k)$ outputs a vote for $j$ or $k$. Class $j$ takes part in exactly $K-1$ of the
$M$ models (one against each other class), so if all models are evaluated the votes satisfy
$\sum_{j} v_j = M$ and the winner is $\arg\max_j v_j$. For $K$ classes the number of distinct
comparisons is $K(K-1)/2$, and a full prediction costs that many score evaluations.</p>
<p><strong>Training cost.</strong> With a base learner whose cost is $T(n)$ on $n$ examples, OvR costs
$K\,T(n)$ and OvO costs $\binom{K}{2}T(2n/K)$. When $T$ is superlinear (as for kernel SVMs, where
$T(n)=O(n^{2})$ to $O(n^{3})$) OvO is usually cheaper overall: for $K=10$ and $T(n)=n^{2}$, OvR costs
$10n^{2}$ while OvO costs $45\,(0.2n)^{2}=45(0.04n^{2})=1.8n^{2}$ — about five times less.</p>

<h3>Multilabel metrics</h3>
<p>With $N$ examples and $L$ labels, let $TP,FP,FN$ be counts over all $(i,\ell)$ pairs.</p>
$$\text{Hamming loss}=\frac{1}{NL}\sum_{i=1}^{N}\sum_{\ell=1}^{L}\mathbf{1}\{\hat{y}_{i\ell}\neq y_{i\ell}\}$$
$$\text{subset accuracy}=\frac{1}{N}\sum_{i=1}^{N}\mathbf{1}\{\hat{y}_{i}=y_{i}\}$$
$$P_{\text{micro}}=\frac{TP}{TP+FP},\quad R_{\text{micro}}=\frac{TP}{TP+FN},\quad F1_{\text{micro}}=\frac{2\,TP}{2\,TP+FP+FN}$$
<p>Micro averages pool all decisions and are dominated by the frequent labels; macro averages compute
the metric per label and then take the unweighted mean, so rare labels count as much as common ones.
The two answer different questions: micro says "how well does the system perform per decision",
macro says "how well does it perform per label".</p>

<h3>Linear versus nonlinear: the separability condition</h3>
<p>A linear classifier exists for a two-class sample if and only if the convex hulls of the two class
point sets are disjoint. The XOR sample $\{(0,0),(1,1)\}$ versus $\{(0,1),(1,0)\}$ fails this test:
any hyperplane $w_1x_1+w_2x_2+b=0$ that puts $(0,0)$ and $(1,1)$ on one side also puts one of the
other two there. A quadratic feature map $\phi(x)=(x_1,x_2,x_1x_2)$ separates it, because
$x_1x_2=0$ on one class and $x_1x_2\in\{0,1\}$ with the product distinguishing the diagonal. This is
the formal reason nonlinear models are needed, and it also shows that "nonlinear" always means
"linear in a richer feature space".</p>

<h3>Assumptions and limitations</h3>
<ul>
<li>OvR assumes each binary score is comparable across classes; it is not, in general, so argmax can
be unstable near ties.</li>
<li>OvO assumes votes are equally informative; a class that wins every pairwise contest by a hair
scores the same as one that wins by a wide margin.</li>
<li>Binary relevance assumes label independence, which is false when labels co-occur strongly.</li>
<li>Softmax assumes exclusivity; sigmoid assumes independence. Both are modelling assumptions, not
facts about the data.</li>
<li>Macro averaging on a label with three positive examples gives an estimate with enormous variance;
read the support before trusting it.</li>
</ul>

<h2>Algorithm and Working</h2>
<div class="steps"><ol>
<li>Determine the label structure from the data: exclusive or not, one output or many.</li>
<li>Choose the output layer: softmax for exclusive classes, per-label sigmoid for multilabel,
independent softmaxes for multioutput.</li>
<li>If the base learner is binary only, choose a reduction: OvR when $K$ is small or the learner is
cheap, OvO when the learner is expensive in $n$ and $K$ is moderate.</li>
<li>Train the $M$ models, keeping the same folds for all of them so cross-validation is honest.</li>
<li>At prediction, evaluate all models, then combine by argmax of scores (OvR) or by majority vote
(OvO).</li>
<li>Threshold multilabel outputs per label, tuned on validation data, not at a blanket 0.5.</li>
<li>Evaluate with the metric matching the label structure: accuracy and confusion matrix for
single-label; Hamming loss, micro-F1 and subset accuracy for multilabel; per-output metrics for
multioutput.</li>
</ol></div>

<pre><code class="lang-text">PROCEDURE one_vs_rest_train(D, K)
  FOR k = 1 TO K
      D_k <- relabel(D, positive = (y == k))       # class k vs the rest
      model_k <- train_binary(D_k)
  END FOR
  RETURN {model_1, ..., model_K}
END PROCEDURE

FUNCTION one_vs_rest_predict(models, x)
  scores <- [ model_k.score(x) FOR k = 1 TO K ]
  RETURN argmax(scores), scores
END FUNCTION

PROCEDURE one_vs_one_train(D, K)
  FOR j = 1 TO K-1
      FOR k = j+1 TO K
          D_jk <- subset(D, y IN {j, k})
          model_jk <- train_binary(D_jk)
      END FOR
  END FOR
END PROCEDURE

FUNCTION one_vs_one_predict(models, x, K)
  votes <- zeros(K)
  FOR each model_jk
      winner <- model_jk.predict(x)                # j or k
      votes[winner] <- votes[winner] + 1
  END FOR
  RETURN argmax(votes)
END FUNCTION</code></pre>

<p><strong>Complexity summary.</strong> OvR: $M=K$ models, training $K\,T(n)$, prediction $K$ score
evaluations, memory $K$ parameter vectors. OvO: $M=K(K-1)/2$ models, training
$\binom{K}{2}T(2n/K)$, prediction $K(K-1)/2$ evaluations. Multilabel binary relevance: $L$ models,
training $L\,T(n)$, prediction $L$ scores. Label powerset: one model with up to $2^{L}$ classes, so
training and memory grow exponentially in $L$ and it is practical only for small $L$ or after pruning
rare subsets.</p>

<p><strong>Hyperparameters that matter.</strong> The reduction itself (OvR versus OvO versus native
multiclass), per-class or per-label decision thresholds, class weights to counter imbalance, and for
OvO the vote aggregation rule (hard votes versus summed pairwise confidence).</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages of choosing the right structure</h3>
<ul>
<li>Any binary learner becomes usable on any label structure, so the choice of base model stays free.</li>
<li>OvR is trivially parallel: the $K$ models are independent.</li>
<li>OvO trains on small subsets, which is a large speed-up for kernel methods and can help when $n$
is huge.</li>
<li>Multilabel framing preserves information that a forced single label would destroy.</li>
<li>Per-label thresholds in multilabel let one model serve several operating points.</li>
</ul>
<h3>Disadvantages and failure modes</h3>
<ul>
<li>OvR suffers from class imbalance inside each binary problem and produces incomparable scores.</li>
<li>OvO scales quadratically in $K$; with $K=1000$ it needs $499{,}500$ models.</li>
<li>Binary relevance ignores label correlation, so it can predict label combinations that never occur
in training.</li>
<li>Label powerset overfits rare subsets and cannot predict an unseen subset at all.</li>
<li>Multilabel metrics are easy to misreport: micro-F1 can look excellent while one important rare
label is never predicted.</li>
<li>Softmax on genuinely nonexclusive labels is a specification error that no amount of tuning
fixes.</li>
</ul>
<h3>When to use which</h3>
<p>Use native multiclass learners (softmax regression, trees, forests, boosting) whenever available —
they optimise the multiclass objective directly and need no reduction. Use OvR as the safe default
for a binary-only learner with small $K$; use OvO for SVMs with moderate $K$; use multilabel framing
whenever more than one label can be true, and multioutput framing when the outputs are different
questions.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — counting models and votes for $K=5$</p>
<p><strong>Given.</strong> A five-class problem ($K=5$) with a binary base learner.</p>
<p><strong>Find.</strong> The number of models trained by OvR and by OvO, and the outcome of an OvO
vote where the pairwise results are as in the table below.</p>
<table class="tbl"><thead><tr><th>pair</th><th>winner</th><th>pair</th><th>winner</th></tr></thead><tbody>
<tr><td>(1,2)</td><td>1</td><td>(2,5)</td><td>5</td></tr>
<tr><td>(1,3)</td><td>3</td><td>(3,4)</td><td>3</td></tr>
<tr><td>(1,4)</td><td>1</td><td>(3,5)</td><td>5</td></tr>
<tr><td>(1,5)</td><td>1</td><td>(4,5)</td><td>4</td></tr>
<tr><td>(2,3)</td><td>2</td><td>—</td><td>—</td></tr>
<tr><td>(2,4)</td><td>4</td><td>—</td><td>—</td></tr>
</tbody></table>
<p><strong>Formula.</strong> OvR: $M=K$. OvO: $M=\binom{K}{2}=K(K-1)/2$; each class appears in
$K-1$ contests.</p>
<p><strong>Step 1 (OvR count).</strong> $M=K=5$ models, each trained on all examples, with class $k$
as positive.</p>
<p><strong>Step 2 (OvO count).</strong> $M=5\cdot4/2=10$ models, one per unordered pair.</p>
<p><strong>Step 3 (tally the votes).</strong> Class 1 wins $(1,2)$, $(1,4)$, $(1,5)$: 3 votes. Class 2
wins $(2,3)$: 1 vote. Class 3 wins $(1,3)$, $(3,4)$: 2 votes. Class 4 wins $(2,4)$, $(4,5)$: 2 votes.
Class 5 wins $(2,5)$, $(3,5)$: 2 votes.</p>
<p><strong>Step 4 (check the totals).</strong> $3+1+2+2+2=10=M$ ✓ and every class contested exactly
$K-1=4$ pairs (class 1 in 4, class 2 in 4, class 3 in 4, class 4 in 4, class 5 in 4) ✓.</p>
<p><strong>Answer.</strong> OvR trains 5 models, OvO trains 10; the OvO vote gives class 1 with 3 of
10 votes, ahead of a three-way tie for second at 2 votes each.</p>
<p class="p-note"><strong>Common mistake.</strong> Using $K(K-1)$ instead of $K(K-1)/2$. The pair
$(j,k)$ and the pair $(k,j)$ are the same contest, so each is counted once.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — multilabel metrics by hand</p>
<p><strong>Given.</strong> Four documents, three labels (sport, business, tech). Truth and predictions
are shown below.</p>
<table class="tbl"><thead><tr><th>doc</th><th>true labels</th><th>predicted labels</th></tr></thead><tbody>
<tr><td>1</td><td>sport, tech</td><td>sport, tech</td></tr>
<tr><td>2</td><td>business, tech</td><td>business</td></tr>
<tr><td>3</td><td>sport, business</td><td>sport</td></tr>
<tr><td>4</td><td>tech</td><td>sport, tech</td></tr>
</tbody></table>
<p><strong>Find.</strong> Hamming loss, subset accuracy, micro precision/recall/F1 and per-label
F1 with the macro average.</p>
<p><strong>Formula.</strong> Hamming $=\frac{1}{NL}\sum\sum\mathbf{1}\{\hat{y}\neq y\}$,
$P=TP/(TP+FP)$, $R=TP/(TP+FN)$, $F1=2TP/(2TP+FP+FN)$.</p>
<p><strong>Step 1 (cell counts).</strong> $N=4$, $L=3$, so there are $12$ cells. Write each label
vector as (sport, business, tech). Doc 1: truth $(1,0,1)$ versus prediction $(1,0,1)$ — $3$ matches.
Doc 2: $(0,1,1)$ versus $(0,1,0)$ — $2$ matches. Doc 3: $(1,1,0)$ versus $(1,0,0)$ — $2$ matches.
Doc 4: $(0,0,1)$ versus $(1,0,1)$ — $2$ matches. Total matches $=3+2+2+2=9$, so mismatches
$=12-9=3$.</p>
<p><strong>Step 2 (Hamming loss).</strong> $3/12=0.25$.</p>
<p><strong>Step 3 (subset accuracy).</strong> Only doc 1 has an exactly correct label set, so
$1/4=0.25$.</p>
<p><strong>Step 4 (micro counts).</strong> Over all cells: $TP=5$ (doc 1 contributes 2, doc 2 one,
doc 3 one, doc 4 one), $FP=1$ (doc 4's sport), $FN=2$ (doc 2's tech, doc 3's business). Then
$P=5/(5+1)=0.8333$, $R=5/(5+2)=0.7143$, $F1=2(5)/(2\cdot5+1+2)=10/13=0.7692$.</p>
<p><strong>Step 5 (per-label).</strong> sport: $TP=2$ (docs 1, 3), predicted 3 times so $FP=1$, true
twice so $FN=0$; $P=2/3=0.6667$, $R=1.0$, $F1=0.8$. business: $TP=1$, predicted once so $FP=0$, true
twice so $FN=1$; $P=1.0$, $R=0.5$, $F1=0.6667$. tech: $TP=2$, predicted twice so $FP=0$, true three
times so $FN=1$; $P=1.0$, $R=0.6667$, $F1=0.8$.</p>
<p><strong>Step 6 (macro F1).</strong> $(0.8+0.6667+0.8)/3=2.2667/3=0.7556$.</p>
<p><strong>Answer.</strong> Hamming loss $0.25$, subset accuracy $0.25$, micro
$P=0.833$, $R=0.714$, $F1=0.769$, macro F1 $0.756$. Note that the two accuracy-like numbers agree by
coincidence here; subset accuracy is usually far smaller than $1-$Hamming loss.</p>
<p class="p-note"><strong>Common mistake.</strong> Treating the missed labels and the extra labels as
one error each in the same way. A missed label is a false negative and an extra label is a false
positive; they enter precision and recall differently even though Hamming loss counts both as 1.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — why micro-F1 equals accuracy in single-label multiclass</p>
<p><strong>Given.</strong> A single-label $K$-class classifier evaluated on $n$ examples, of which
$c$ are correct. Show that micro-precision, micro-recall and micro-F1 all equal $c/n$, and verify on
the confusion matrix with $K=3$, $n=60$, $c=45$.</p>
<p><strong>Find.</strong> The identity and a numerical check against the macro average.</p>
<p><strong>Formula.</strong> Micro counts are summed over classes:
$TP=\sum_k TP_k$, $FP=\sum_k FP_k$, $FN=\sum_k FN_k$.</p>
<p><strong>Step 1 (sum of true positives).</strong> In a single-label problem every correct prediction
is a true positive for exactly one class, so $\sum_k TP_k=c$.</p>
<p><strong>Step 2 (sum of false positives).</strong> Every incorrect prediction is a false positive
for the class it wrongly names and a false negative for the class it should have named. Hence
$\sum_k FP_k=\sum_k FN_k=n-c$.</p>
<p><strong>Step 3 (substitute).</strong>
$P_{\text{micro}}=\frac{c}{c+(n-c)}=\frac{c}{n}$,
$R_{\text{micro}}=\frac{c}{c+(n-c)}=\frac{c}{n}$,
$F1_{\text{micro}}=\frac{2c}{2c+(n-c)+(n-c)}=\frac{2c}{2n}=\frac{c}{n}$.</p>
<p><strong>Step 4 (numbers).</strong> $c=45$, $n=60$: micro $P=R=F1=45/60=0.75$.</p>
<p><strong>Step 5 (compare with macro).</strong> From the confusion matrix, per-class F1 values are
$0.8571$, $0.6316$ and $0.75$, so macro F1 $=2.2387/3=0.7462\ne0.75$. The gap appears because macro
weighting gives the weakest class one third of the influence regardless of its size.</p>
<p><strong>Answer.</strong> Micro-F1 is exactly the accuracy for single-label multiclass problems;
macro-F1 differs whenever the per-class F1 values differ, and the gap measures how unevenly the
errors are distributed across classes.</p>
<p class="p-note"><strong>Common mistake.</strong> Reporting micro-F1 as if it proved balanced
performance. It is a single number dominated by the large classes; pair it with macro-F1 and a
per-class breakdown.</p>
</div>

<h2>Python Implementation</h2>
<p>The first block implements one-vs-rest from scratch on a three-class problem, using a logistic
regression fitted by gradient descent as the binary base learner.</p>
<pre><code class="lang-python">import numpy as np

rng = np.random.default_rng(1)
# three Gaussian blobs, 2-D, 50 points each
centres = np.array([[0.0, 0.0], [3.0, 0.0], [1.5, 3.0]])
X = np.vstack([rng.normal(c, 0.8, size=(50, 2)) for c in centres])
y = np.repeat([0, 1, 2], 50)                      # multiclass labels, K = 3

def fit_binary_logistic(X, y_bin, lr=0.5, epochs=2000):
    n, d = X.shape
    w, b = np.zeros(d), 0.0
    for _ in range(epochs):
        p = 1.0 / (1.0 + np.exp(-(X @ w + b)))
        w -= lr * (X.T @ (p - y_bin) / n)
        b -= lr * ((p - y_bin).mean())
    return w, b

def score_binary(w, b, X):
    return X @ w + b                              # logit, higher = more likely positive

class OneVsRest:
    def __init__(self, K):
        self.K = K
        self.models = []
    def fit(self, X, y):
        for k in range(self.K):
            y_bin = (y == k).astype(float)         # class k vs everything else
            self.models.append(fit_binary_logistic(X, y_bin))
        return self
    def decision_function(self, X):
        return np.column_stack([score_binary(w, b, X) for w, b in self.models])
    def predict(self, X):
        return np.argmax(self.decision_function(X), axis=1)
    def predict_proba(self, X):
        s = self.decision_function(X)
        s = s - s.max(axis=1, keepdims=True)       # numerical stability
        e = np.exp(s)
        return e / e.sum(axis=1, keepdims=True)    # softmax over the K OvR scores

ovr = OneVsRest(K=3).fit(X, y)
pred = ovr.predict(X)
print("train accuracy", round((pred == y).mean(), 4))
print("scores for first 3 points\n", np.round(ovr.decision_function(X[:3]), 3))
print("normalised scores\n", np.round(ovr.predict_proba(X[:3]), 3))</code></pre>
<p><code>fit</code> loops over the $K$ classes and relabels the target as "class $k$ or not", which
is the whole of one-vs-rest. <code>decision_function</code> stacks the $K$ logits into a column per
class, and <code>predict</code> takes the argmax. <code>predict_proba</code> applies a softmax to
those logits — note that this is a convenience renormalisation, not a calibrated probability, because
the $K$ models were fitted independently. Expect training accuracy well above $0.95$ on these
well-separated blobs, and scores for the first three points that are large and positive in one column
and strongly negative in the other two.</p>

<pre><code class="lang-python">import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.multiclass import OneVsRestClassifier, OneVsOneClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
from sklearn.preprocessing import MultiLabelBinarizer

# --- multiclass: 10 handwritten digit classes ---
Xd, yd = load_digits(return_X_y=True)
Xtr, Xte, ytr, yte = train_test_split(Xd, yd, test_size=0.25,
                                      stratify=yd, random_state=0)
base = LogisticRegression(max_iter=2000)

ovr = OneVsRestClassifier(base).fit(Xtr, ytr)      # K = 10 binary problems
ovo = OneVsOneClassifier(base).fit(Xtr, ytr)       # K(K-1)/2 = 45 binary problems
print("OvR accuracy", round(accuracy_score(yte, ovr.predict(Xte)), 4))
print("OvO accuracy", round(accuracy_score(yte, ovo.predict(Xte)), 4))
print("number of OvO estimators:", len(ovo.estimators_))
print(classification_report(yte, ovr.predict(Xte), digits=3))

# --- multilabel: documents with overlapping labels ---
docs = [["sport", "tech"], ["business", "tech"],
        ["sport", "business"], ["tech"]]
mlb = MultiLabelBinarizer()
Y = mlb.fit_transform(docs)                        # shape (4, 3) of 0/1
print("label columns:", list(mlb.classes_))
print("binarised targets\n", Y)</code></pre>
<p><code>OneVsRestClassifier</code> wraps any binary estimator and exposes
<code>estimators_</code> of length $K=10$; <code>OneVsOneClassifier</code> creates
$10\cdot9/2=45$ of them, which the print confirms. Both should reach accuracy in the high 0.9s on
<code>digits</code>, since the 8&times;8 pixel features separate the ten classes well; the
<code>classification_report</code> shows whether any digit is systematically confused with another.
<code>MultiLabelBinarizer</code> converts a list of label sets into the $0/1$ matrix that multilabel
models require, and it is also the object that turns predictions back into label sets.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Aspect</th><th>Binary</th><th>Multiclass</th><th>Multilabel</th><th>Multioutput</th></tr></thead><tbody>
<tr><td>Label set</td><td>$\{0,1\}$</td><td>$\{1,\dots,K\}$, exactly one</td><td>$\{0,1\}^{L}$, any subset</td><td>$L$ separate label sets</td></tr>
<tr><td>Output layer</td><td>sigmoid or a single score</td><td>softmax</td><td>$L$ independent sigmoids</td><td>one head per output</td></tr>
<tr><td>Loss</td><td>binary cross-entropy / hinge</td><td>categorical cross-entropy</td><td>sum of binary cross-entropies</td><td>sum of per-output losses</td></tr>
<tr><td>Reduction to binary</td><td>not needed</td><td>OvR ($K$ models) or OvO ($K(K-1)/2$)</td><td>binary relevance ($L$ models) or classifier chains</td><td>one reduction per output</td></tr>
<tr><td>Natural metric</td><td>accuracy, ROC-AUC</td><td>accuracy, macro-F1</td><td>Hamming loss, micro/macro-F1, subset accuracy</td><td>per-output metrics, then average</td></tr>
<tr><td>Typical failure</td><td>class imbalance</td><td>minority classes drowned</td><td>ignoring label dependence</td><td>one weak output spoils the score</td></tr>
<tr><td>Example</td><td>spam filter</td><td>digit recognition</td><td>article topic tagging</td><td>car brand + colour + condition</td></tr>
</tbody></table>
<p>Boundary shape is a second, independent axis: linear models (logistic regression, linear SVM,
LDA) give hyperplanes and work best with many features relative to samples; nonlinear models (kernel
SVM, trees, forests, boosting, $k$-NN, neural networks) give curved boundaries and need more data.</p>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<ul>
<li><strong>When is multilabel the right framing?</strong> When several labels can be true for the
same example at the same time, so the label vector need not be one-hot.</li>
<li><strong>Why not use softmax for multilabel?</strong> Softmax forces the probabilities to sum to
one, which makes a second simultaneous label impossible; independent sigmoids are required.</li>
<li><strong>How many models does OvO train for $K=10$?</strong> $10\cdot9/2=45$.</li>
<li><strong>How many votes does each class receive in a complete OvO prediction?</strong> $K-1$,
because each class appears in one contest against every other class.</li>
<li><strong>What does binary relevance ignore?</strong> Label correlations; it treats the $L$ labels
as independent decisions.</li>
<li><strong>Give a sample that no linear classifier can separate.</strong> XOR: $(0,0),(1,1)$ versus
$(0,1),(1,0)$.</li>
</ul>
<h3>Long-answer questions (outline)</h3>
<ul>
<li><em>"Compare one-vs-rest and one-vs-one reductions."</em> Outline: model counts; training set
size per model; total training cost as a function of $T(n)$; prediction cost; how scores or votes are
combined; imbalance and comparability problems; when each is preferred.</li>
<li><em>"Explain multilabel classification and its evaluation."</em> Outline: definition and the
$2^{L}$ label space; binary relevance, classifier chains, label powerset; sigmoid output and
per-label thresholds; Hamming loss, subset accuracy, micro versus macro averaging; worked example.</li>
<li><em>"Discuss linear versus nonlinear classifiers."</em> Outline: the hyperplane and the
convex-hull separability condition; XOR; kernels and feature maps; capacity, data requirements and
interpretability; typical use cases.</li>
</ul>
<h3>Derivation-based questions</h3>
<ul>
<li>Show that argmax of the softmax equals argmax of the raw scores.</li>
<li>Derive $M=\binom{K}{2}$ and show $\sum_j v_j=M$ in a complete OvO vote.</li>
<li>Prove that micro-F1 equals accuracy for single-label multiclass classification.</li>
</ul>
<h3>Common misconceptions</h3>
<ul>
<li>"Multiclass and multilabel are the same thing with different names." They differ in whether
labels are exclusive, which changes the output layer, the loss and the metric.</li>
<li>"OvO is always slower than OvR because it trains more models." Not necessarily — each model sees
far fewer examples, and for superlinear learners OvO can be much cheaper.</li>
<li>"OvR scores are probabilities." They come from independently fitted models and are only
renormalised for convenience.</li>
<li>"Subset accuracy and $1-$Hamming loss are the same." Subset accuracy demands every label be
exactly right; $1-$Hamming loss gives partial credit per label.</li>
<li>"A high micro-F1 means every label is handled well." Rare labels can be entirely missed while
micro-F1 stays high.</li>
</ul>
`,
  quiz: [
    {
      q: "For $K=6$ classes, how many binary classifiers does one-vs-one train?",
      options: ["6", "15", "30", "36"],
      answer: 1,
      explain: "OvO trains one model per unordered pair: K(K-1)/2 = 6*5/2 = 15. K(K-1) = 30 would double-count each pair, and 6 is the OvR count.",
      level: "basic"
    },
    {
      q: "Which output layer is appropriate for a multilabel problem?",
      options: ["Softmax over the labels", "One independent sigmoid per label", "A single linear output", "No output layer is needed"],
      answer: 1,
      explain: "Sigmoids let several labels be simultaneously probable. Softmax forces the probabilities to sum to one, so it structurally forbids a second label being true.",
      level: "basic"
    },
    {
      q: "In a complete one-vs-one prediction over $K$ classes, each class takes part in how many contests?",
      options: ["$K$", "$K-1$", "$K(K-1)/2$", "2"],
      answer: 1,
      explain: "Each class is paired with every other class exactly once, giving K-1 contests. The total number of contests is K(K-1)/2, and the total number of votes cast is the same.",
      level: "intermediate"
    },
    {
      q: "Binary relevance for a multilabel problem with $L=40$ labels trains:",
      options: ["40 classifiers that ignore label dependence", "780 classifiers", "One classifier with 40 outputs that shares parameters", "2^40 classifiers"],
      answer: 0,
      explain: "Binary relevance trains one independent binary classifier per label, so 40 models, and by construction it cannot model correlations between labels. 2^40 is the size of the label powerset space, not the number of models.",
      level: "intermediate"
    },
    {
      q: "For a single-label multiclass classifier, micro-averaged F1 is always equal to:",
      options: ["Macro-averaged F1", "Accuracy", "Subset accuracy", "Hamming loss"],
      answer: 1,
      explain: "Micro counts pool over classes: TP = c, FP = FN = n-c, so P = R = F1 = c/n = accuracy. Macro-F1 differs whenever per-class F1 values differ, and Hamming loss is 1 - accuracy in that setting.",
      level: "advanced"
    },
    {
      q: "Why can no linear classifier separate the XOR problem?",
      options: ["The classes are not linearly independent in the statistical sense", "The convex hulls of the two classes intersect, so no hyperplane separates them", "XOR has only four points, too few for a linear model", "Because XOR requires a softmax output"],
      answer: 1,
      explain: "Linear separability holds exactly when the two convex hulls are disjoint. In XOR the hulls overlap (each contains the midpoint of the unit square), so every hyperplane misclassifies at least one point. Sample size and the output layer are irrelevant.",
      level: "advanced"
    },
    {
      q: "A team reports micro-F1 = 0.92 and macro-F1 = 0.41 on a 20-label problem. What does this indicate?",
      options: ["The metric was computed incorrectly", "The frequent labels are predicted well while several rare labels are handled poorly", "The model is underfitting everywhere", "Subset accuracy must also be 0.92"],
      answer: 1,
      explain: "Micro-F1 pools all decisions and is dominated by frequent labels; macro-F1 weights every label equally. A large gap means the rare labels are failing. Subset accuracy would be lower still, since it requires every label of an example to be right.",
      level: "advanced"
    }
  ],
  formulas: [
    { name: "Number of one-vs-one models", tex: "M=\\binom{K}{2}=\\frac{K(K-1)}{2}", vars: "K = number of classes", when: "Sizing an OvO reduction; each pair of classes gets one model.", topic: "m2-07" },
    { name: "Softmax posterior", tex: "p(y=k\\mid x)=\\frac{\\exp(f_k(x))}{\\sum_{j=1}^{K}\\exp(f_j(x))}", vars: "f_k(x) = score of class k, K = number of classes", when: "Mutually exclusive classes only.", topic: "m2-07" },
    { name: "Sigmoid per label", tex: "\\hat{y}_{\\ell}=\\sigma(f_\\ell(x))=\\frac{1}{1+e^{-f_\\ell(x)}}", vars: "f_l(x) = score of label l, L = number of labels", when: "Multilabel problems where several labels may hold at once.", topic: "m2-07" },
    { name: "Hamming loss", tex: "\\mathrm{HL}=\\frac{1}{NL}\\sum_{i=1}^{N}\\sum_{\\ell=1}^{L}\\mathbf{1}\\{\\hat{y}_{i\\ell}\\neq y_{i\\ell}\\}", vars: "N = examples, L = labels", when: "Multilabel evaluation with partial credit per label.", topic: "m2-07" },
    { name: "Micro-averaged F1", tex: "F1_{\\text{micro}}=\\frac{2\\,TP}{2\\,TP+FP+FN}", vars: "TP, FP, FN pooled over all classes or labels", when: "Comparing systems where each decision counts equally.", topic: "m2-07" },
    { name: "Macro-averaged F1", tex: "F1_{\\text{macro}}=\\frac{1}{K}\\sum_{k=1}^{K}\\frac{2P_kR_k}{P_k+R_k}", vars: "P_k, R_k = precision and recall of class k", when: "When every class must count equally, e.g. rare-class fairness.", topic: "m2-07" }
  ]
},
{
  id: "m2-08",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Naive Bayes",
  subtitle: "Bayes' theorem with a conditional-independence assumption, and why it works anyway",
  order: 8,
  summary: "Naive Bayes applies Bayes' theorem with the assumption that features are independent given the class, turning an intractable joint distribution into a product of per-feature counts.",
  tags: ["naive bayes", "bayes theorem", "conditional independence", "laplace smoothing", "generative"],
  viz: null,
  body: String.raw`
<p class="lead">Naive Bayes is the simplest probabilistic classifier that actually works at scale.
It estimates one probability per feature per class, multiplies them together, and predicts the class
with the largest product. The assumption behind the multiplication is usually false, and the
classifier is still often accurate — understanding exactly why is the point of this topic.</p>

<h2>Conceptual Foundation</h2>
<h3>Definition</h3>
<p>A naive Bayes classifier is a generative model that assumes the features
$x=(x_1,\dots,x_d)$ are <em>conditionally independent given the class label</em> $y$. Under that
assumption the joint distribution factorises as</p>
$$p(x,y)=p(y)\,p(x\mid y)=p(y)\prod_{j=1}^{d}p(x_j\mid y)$$
<p>Classification then follows Bayes' theorem: compute $p(y=k)\,p(x\mid y=k)$ for each class and
choose the largest. The word <em>naive</em> refers only to the independence assumption, not to the
mathematics, which is exact given the assumption.</p>

<h3>Why the assumption is needed</h3>
<p>To classify optimally we need $p(x\mid y)$, a distribution over $\mathbb{R}^{d}$. With binary
features that table has $2^{d}-1$ free parameters per class; with $d=30$ it has over a thousand
million, so no realistic data set can estimate it. If the features are conditionally independent, the
same distribution is described by $d$ one-dimensional distributions — for binary features just $d$
probabilities per class. The number of parameters falls from exponential to linear in $d$. The
independence assumption is therefore not a statement about the world; it is a <em>capacity control
device</em>, the cheapest possible regulariser for a density model.</p>

<div class="callout tip"><p class="c-title">Intuition</p><p>For a document, naive Bayes asks: "how often
does this word appear in sports articles, and how often in business articles?" It never asks how the
words co-occur. It is an expert who knows each symptom's frequency in each disease but has never seen
two symptoms together. Such an expert is surprisingly hard to fool, because the diagnosis is decided
by the accumulated evidence of many weak, individually noisy signals.</p></div>

<h3>Why it still classifies well</h3>
<p>Classification needs only the <em>argmax</em> of the posterior to be right, not the posterior
itself. The independence assumption distorts the probabilities badly — naive Bayes is famously
overconfident, pushing posteriors towards $0$ and $1$ — but the distortion is often similar for all
classes, so the ranking survives. When features are correlated, the same evidence gets counted
several times, which exaggerates confidence without necessarily changing which class wins. That is
why naive Bayes is a good ranker and a poor probability estimator, and why its probabilities should be
calibrated (Platt scaling or isotonic regression) before any cost-sensitive threshold is applied.</p>

<h3>Key terminology</h3>
<ul>
<li><strong>Prior</strong> $p(y=k)$ — class frequency in the training data (or a supplied value).</li>
<li><strong>Likelihood</strong> $p(x_j\mid y=k)$ — distribution of feature $j$ within class $k$.</li>
<li><strong>Evidence</strong> $p(x)=\sum_k p(x\mid y=k)p(y=k)$ — the normalising constant; identical
for every class, hence irrelevant to the decision.</li>
<li><strong>Posterior</strong> $p(y=k\mid x)$ — what we want.</li>
<li><strong>Zero-frequency problem</strong> — a feature value unseen with a class gives likelihood
$0$, which annihilates the whole product.</li>
<li><strong>Laplace (add-one) smoothing</strong> — the standard fix; add a pseudo-count to every
cell.</li>
<li><strong>Log-space computation</strong> — summing logs instead of multiplying probabilities, to
avoid numerical underflow.</li>
</ul>

<h3>Real-world applications</h3>
<ul>
<li><strong>Spam filtering</strong> — the historical application; word counts per class, retrained
cheaply as users label mail.</li>
<li><strong>Text categorisation</strong> — news routing, complaint triage, language identification,
sentiment baselines. Multinomial naive Bayes on TF-IDF or raw counts is a standard first baseline.</li>
<li><strong>Medical screening</strong> — combining symptom indicators where each test's sensitivity
per disease is known.</li>
<li><strong>Real-time scoring</strong> — because training is a single pass over the data and
prediction is a dot product, it fits easily inside latency budgets.</li>
<li><strong>As a component</strong> — naive Bayes features feed meta-classifiers, and its
log-likelihood ratio is a useful feature in ensembles.</li>
</ul>

<h3>A concrete example</h3>
<p>Consider the classic weather data set used throughout this page: 14 days, four categorical
features (outlook, temperature, humidity, wind) and a binary label (play or not). Nine days are
"yes" and five are "no". To classify a new day with outlook = sunny, temperature = cool,
humidity = high, wind = strong, naive Bayes multiplies four per-feature frequencies and one prior per
class and compares. The full arithmetic is worked out below; the answer is "no" with posterior
$486/611\approx0.795$.</p>

<h3>Connections to other topics</h3>
<p>Naive Bayes is the canonical <em>generative</em> classifier: it models $p(x,y)$ and derives
$p(y\mid x)$, in contrast to logistic regression which models $p(y\mid x)$ directly. In log space its
decision function is linear in the feature counts, which makes it a member of the same family as
logistic regression with a different (and much more strongly constrained) parameterisation. It is the
simplest instance of the bias-variance trade-off deliberately taken to the high-bias end, and it is
the standard baseline that every text classifier is measured against.</p>

<h2>Mathematical Foundation</h2>
<h3>Notation</h3>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$C$</td><td>number of classes</td></tr>
<tr><td>$d$</td><td>number of features</td></tr>
<tr><td>$x_j$</td><td>value of feature $j$</td></tr>
<tr><td>$n_k$</td><td>number of training examples of class $k$</td></tr>
<tr><td>$n$</td><td>total number of training examples</td></tr>
<tr><td>$n_{jkv}$</td><td>count of examples with class $k$, feature $j$, value $v$</td></tr>
<tr><td>$V_j$</td><td>number of distinct values of feature $j$</td></tr>
<tr><td>$\alpha$</td><td>smoothing pseudo-count</td></tr>
</tbody></table>

<h3>Bayes' theorem</h3>
<p>From the product rule of probability, $p(y,x)=p(y\mid x)p(x)=p(x\mid y)p(y)$. Dividing by $p(x)$
(which is non-zero for any observed $x$) gives Bayes' theorem:</p>
$$p(y=k\mid x)=\frac{p(x\mid y=k)\,p(y=k)}{p(x)},\qquad p(x)=\sum_{k'=1}^{C}p(x\mid y=k')\,p(y=k')$$
<p>The evidence $p(x)$ is the same for every $k$, so it never changes which class is largest. It is
needed only to turn the numerators into probabilities that sum to one.</p>

<h3>The conditional-independence assumption</h3>
<p>Writing $x=(x_1,\dots,x_d)$, the chain rule always gives
$p(x\mid y)=\prod_{j=1}^{d}p(x_j\mid x_1,\dots,x_{j-1},y)$. The naive assumption drops the
conditioning on the other features:</p>
$$p(x_1,\dots,x_d\mid y=k)=\prod_{j=1}^{d}p(x_j\mid y=k)$$
<p>Substituting into Bayes' theorem gives the naive Bayes posterior:</p>
$$p(y=k\mid x)=\frac{p(y=k)\prod_{j=1}^{d}p(x_j\mid y=k)}{\sum_{k'=1}^{C}p(y=k')\prod_{j=1}^{d}p(x_j\mid y=k')}$$

<h3>Deriving the decision rule</h3>
<p>We want the class minimising the 0-1 loss, which is the argmax of the posterior. Since the
denominator is common to all classes it can be dropped, giving the <em>maximum a posteriori</em>
(MAP) rule:</p>
$$\hat{y}=\arg\max_{k\in\{1,\dots,C\}}\;p(y=k)\prod_{j=1}^{d}p(x_j\mid y=k)$$
<p>Taking logarithms — legitimate because $\log$ is strictly increasing and the product of
non-negative likelihoods is positive whenever smoothing is used — turns the product into a sum
without changing the argmax:</p>
$$\hat{y}=\arg\max_{k}\Big[\log p(y=k)+\sum_{j=1}^{d}\log p(x_j\mid y=k)\Big]$$
<p>This is the form every real implementation uses. It is also the form that reveals the model's
structure: the score of class $k$ is an additive function of per-feature terms, i.e. a linear
function of the indicator vector of the observed feature values.</p>

<h3>Log-space computation</h3>
<p>Multiplying $d$ probabilities each around $10^{-2}$ gives $10^{-2d}$; for $d=500$ that is
$10^{-1000}$, below the smallest positive double ($\approx 2.2\times10^{-308}$), so the product
underflows to exactly $0.0$ and every class ties at zero. Summing logs keeps the numbers near
$-1000$, well inside double range. Two implementation details follow: use <code>log1p</code> and
<code>expm1</code> style stable formulas where possible, and normalise by subtracting the maximum log
score before exponentiating,</p>
$$p(y=k\mid x)=\frac{\exp\big(s_k-\max_{k'}s_{k'}\big)}{\sum_{k'}\exp\big(s_{k'}-\max_{k'}s_{k'}\big)},\qquad s_k=\log p(y=k)+\sum_{j=1}^{d}\log p(x_j\mid y=k)$$
<p>which is the numerically stable softmax of the log scores.</p>

<h3>Estimating the parameters</h3>
<p><strong>Priors.</strong> The maximum-likelihood estimate is the class frequency
$\hat{p}(y=k)=n_k/n$. A uniform prior can be forced instead with
<code>fit_prior=False</code>.</p>
<p><strong>Categorical / multinomial features.</strong> With counts $n_{jkv}$,</p>
$$\hat{p}(x_j=v\mid y=k)=\frac{n_{jkv}}{n_k}$$
<p><strong>Gaussian features.</strong> Assume $x_j\mid y=k\sim N(\mu_{jk},\sigma_{jk}^{2})$ and use
the maximum-likelihood estimates</p>
$$\hat{\mu}_{jk}=\frac{1}{n_k}\sum_{i:y_i=k}x_{ij},\qquad
\hat{\sigma}_{jk}^{2}=\frac{1}{n_k}\sum_{i:y_i=k}\big(x_{ij}-\hat{\mu}_{jk}\big)^{2}$$
<p>so the per-feature log-likelihood is</p>
$$\log p(x_j\mid y=k)=-\tfrac{1}{2}\log\big(2\pi\hat{\sigma}_{jk}^{2}\big)-\frac{(x_j-\hat{\mu}_{jk})^{2}}{2\hat{\sigma}_{jk}^{2}}$$
<p>Note the division by $n_k$, not $n_k-1$: this is maximum likelihood, not the unbiased variance
estimator. Scikit-learn adds a small <code>var_smoothing</code> term to every variance to avoid a
division by zero when a class has a single example or a constant feature.</p>
<p><strong>Bernoulli features.</strong> For binary presence indicators the likelihood is</p>
$$p(x_j\mid y=k)=p_{jk}^{\,x_j}\,\big(1-p_{jk}\big)^{1-x_j},\qquad \hat{p}_{jk}=\frac{1}{n_k}\sum_{i:y_i=k}x_{ij}$$
<p>Unlike multinomial naive Bayes, which only sees the words that occur, Bernoulli naive Bayes also
multiplies in $(1-p_{jk})$ for every absent word, so it explicitly rewards the absence of words that
are typical of a class. It is usually better for short documents and worse for long ones.</p>

<h3>Laplace smoothing and the zero-frequency problem</h3>
<p>If a feature value never occurs with a class in training, its estimated likelihood is $0$, and one
zero makes the entire product zero: the class becomes impossible regardless of all other evidence.
This is the <strong>zero-frequency problem</strong>, and it is severe — with $d$ features and many
values, most combinations are unseen, and a single unseen value in a $20{,}000$-word vocabulary is
certain to appear in any new document.</p>
<p>Add-$\alpha$ smoothing replaces the count estimate by</p>
$$\hat{p}(x_j=v\mid y=k)=\frac{n_{jkv}+\alpha}{n_k+\alpha V_j}$$
<p>where $V_j$ is the number of distinct values of feature $j$ (the vocabulary size for text). The
pseudo-counts sum to $\alpha V_j$, so the probabilities still sum to one over $v$. With $\alpha=1$
this is Laplace's rule of succession; with $\alpha<1$ it is Lidstone smoothing, which is standard for
text because it distorts the frequent words less.</p>
<p>The formula is not arbitrary: it is the posterior mean of a Dirichlet$(\alpha,\dots,\alpha)$ prior
on the multinomial parameters, i.e. a MAP estimate with a symmetric prior. That is why the same
$\alpha$ appears in the numerator of every cell and as $\alpha V_j$ in the denominator.</p>
<p>Smoothing has a systematic effect: it pulls every likelihood towards $1/V_j$, so classes with
fewer training examples are pulled more strongly in relative terms. Large $\alpha$ therefore makes
the classifier more conservative and less confident; small $\alpha$ recovers the unsmoothed model and
its overconfidence.</p>

<h3>Assumptions and limitations of the formulation</h3>
<ul>
<li><strong>Conditional independence</strong> — almost always false; causes double counting and
overconfident posteriors.</li>
<li><strong>Feature distribution family</strong> — Gaussian for continuous features assumes a single
mode per class; a multimodal feature is badly modelled.</li>
<li><strong>Nominal features</strong> — categorical naive Bayes treats values as unordered, so it
cannot use ordinal information.</li>
<li><strong>No feature interaction</strong> — the XOR pattern is unlearnable by naive Bayes, because
the model is additive in log space and its boundary is therefore linear (for Gaussian features with
shared covariance) or piecewise-linear in count space.</li>
<li><strong>Poor calibration</strong> — posteriors cluster near $0$ and $1$; never feed them directly
into an expected-cost calculation without recalibration.</li>
<li><strong>Sensitivity to $\alpha$</strong> — with very small classes, the choice of $\alpha$ can
flip predictions.</li>
</ul>

<h2>Algorithm and Working</h2>
<div class="steps"><ol>
<li>Choose the feature model: multinomial for counts, Bernoulli for presence/absence, Gaussian for
continuous, categorical for nominal codes.</li>
<li>Count: class frequencies $n_k$ and, for every class and feature, the sufficient statistics
(counts, or mean and variance).</li>
<li>Apply smoothing with the chosen $\alpha$ (and add a variance floor for Gaussian features).</li>
<li>Convert everything to logs at fit time, so prediction is a pure sum.</li>
<li>Predict: for each class, add the log prior to the log-likelihoods of the observed feature values;
take the argmax. Optionally softmax the log scores to obtain posteriors.</li>
<li>Tune $\alpha$ by cross-validation on a logarithmic grid; recalibrate the posteriors if
probabilities, not labels, are needed.</li>
</ol></div>

<pre><code class="lang-text">PROCEDURE train_naive_bayes(D, alpha)
  FOR k = 1 TO C
      n_k <- count of examples with label k
      log_prior[k] <- log(n_k / n)
      FOR j = 1 TO d
          FOR v in values(feature j)
              log_likelihood[k][j][v] <- log( (count(k,j,v) + alpha)
                                             / (n_k + alpha * V_j) )
          END FOR
      END FOR
  END FOR
END PROCEDURE

FUNCTION predict(x)
  FOR k = 1 TO C
      s[k] <- log_prior[k]
      FOR j = 1 TO d
          s[k] <- s[k] + log_likelihood[k][j][ x_j ]   # unseen value: smoothed, never -inf
      END FOR
  END FOR
  m <- max(s)
  post <- exp(s - m) / sum(exp(s - m))
  RETURN argmax(s), post
END FUNCTION</code></pre>

<p><strong>Complexity.</strong> Training is one pass over the data: $O(nd)$ to accumulate counts,
plus $O(\sum_k\sum_j V_j)$ to normalise. Prediction is $O(Cd)$ per example, since it sums $d$ logs
for each of $C$ classes. Memory is $O(\sum_k\sum_j V_j)$ for the tables — the only place naive Bayes
can be large, because a vocabulary of $50{,}000$ words and $C=20$ classes needs a million doubles.
Both training and prediction are linear and trivially parallel, which is why naive Bayes is the
standard choice for streaming and on-device text classification.</p>

<p><strong>Hyperparameters.</strong> $\alpha$ (default $1.0$; search over
$10^{-3}$ to $10$) is the only important one for count models. <code>fit_prior</code> and
<code>class_prior</code> control the prior; setting a uniform prior is useful when the training
sample is artificially balanced. For Gaussian naive Bayes, <code>var_smoothing</code> (default
$10^{-9}$ times the largest feature variance) is the stabiliser.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Extremely fast to train (one pass) and to predict (one dot product per class).</li>
<li>Works with very few training examples per class, because it estimates only $d$ parameters per
class instead of a joint distribution.</li>
<li>Handles high-dimensional sparse data — text with tens of thousands of features — without
difficulty.</li>
<li>Handles multiclass natively at $O(C)$ cost, with no reduction strategies.</li>
<li>Incremental: counts can be updated as new data arrives, without retraining from scratch.</li>
<li>Interpretable: the log-likelihood ratio per feature can be read as evidence.</li>
<li>A strong, cheap baseline that is hard to beat on small text data sets.</li>
</ul>
<h3>Disadvantages and limitations</h3>
<ul>
<li>The independence assumption is false for most real features, producing overconfident
probabilities.</li>
<li>Cannot represent feature interactions; XOR-like patterns defeat it.</li>
<li>Correlated features are double-counted, which can flip a decision when the correlation differs
between classes.</li>
<li>Continuous features need a distributional assumption; a Gaussian is often a poor fit.</li>
<li>Zero counts require smoothing, and the choice of $\alpha$ changes results.</li>
<li>If the test data contain a feature value absent from training, only smoothing saves the
prediction.</li>
<li>Usually beaten on accuracy by logistic regression, SVMs or gradient boosting when data are
plentiful.</li>
</ul>
<h3>When to use it</h3>
<p>Use naive Bayes for a fast baseline on text or categorical data, for very small training sets, for
streaming settings where retraining must be instantaneous, and as a component in an ensemble. Prefer
logistic regression when calibrated probabilities or feature weights are needed, and tree ensembles
when interactions dominate.</p>

<h2>Worked Numerical Problems</h2>
<p>All problems use the same 14-day data set. The count table below is the only summary needed;
every subsequent probability is a ratio of two entries in it.</p>
<table class="tbl"><thead><tr><th>feature</th><th>value</th><th>count with y = yes</th><th>count with y = no</th></tr></thead><tbody>
<tr><td>outlook</td><td>sunny</td><td>2</td><td>3</td></tr>
<tr><td>outlook</td><td>overcast</td><td>4</td><td>0</td></tr>
<tr><td>outlook</td><td>rain</td><td>3</td><td>2</td></tr>
<tr><td>temperature</td><td>hot</td><td>2</td><td>2</td></tr>
<tr><td>temperature</td><td>mild</td><td>4</td><td>2</td></tr>
<tr><td>temperature</td><td>cool</td><td>3</td><td>1</td></tr>
<tr><td>humidity</td><td>high</td><td>3</td><td>4</td></tr>
<tr><td>humidity</td><td>normal</td><td>6</td><td>1</td></tr>
<tr><td>wind</td><td>weak</td><td>6</td><td>2</td></tr>
<tr><td>wind</td><td>strong</td><td>3</td><td>3</td></tr>
<tr><td colspan="2">class totals $n_k$</td><td>9</td><td>5</td></tr>
</tbody></table>

<div class="problem">
<p class="p-title">Problem 1 (basic) — priors and likelihoods from the count table</p>
<p><strong>Given.</strong> The table above with $n=14$, $n_{\text{yes}}=9$, $n_{\text{no}}=5$, and
$V_{\text{outlook}}=V_{\text{temperature}}=3$, $V_{\text{humidity}}=V_{\text{wind}}=2$.</p>
<p><strong>Find.</strong> The priors and the four likelihoods for the query
$x=(\text{sunny},\text{cool},\text{high},\text{strong})$.</p>
<p><strong>Formula.</strong> $\hat{p}(y=k)=n_k/n$ and
$\hat{p}(x_j=v\mid y=k)=n_{jkv}/n_k$.</p>
<p><strong>Step 1 (priors).</strong> $p(\text{yes})=9/14=0.6429$,
$p(\text{no})=5/14=0.3571$; they sum to $14/14=1$ ✓.</p>
<p><strong>Step 2 (likelihoods given yes).</strong> sunny $2/9=0.2222$; cool $3/9=0.3333$; high
$3/9=0.3333$; strong $3/9=0.3333$.</p>
<p><strong>Step 3 (likelihoods given no).</strong> sunny $3/5=0.6$; cool $1/5=0.2$; high
$4/5=0.8$; strong $3/5=0.6$.</p>
<p><strong>Step 4 (sanity check).</strong> Within each feature and class the likelihoods over values
sum to one, e.g. outlook given yes: $2/9+4/9+3/9=9/9=1$ ✓; outlook given no:
$3/5+0/5+2/5=5/5=1$ ✓.</p>
<p><strong>Answer.</strong> Prior yes $0.6429$, prior no $0.3571$; likelihoods as listed. Note that
"no" has a higher likelihood on three of the four features even though "yes" is the more common
class — the decision will depend on the product, not on any single feature.</p>
<p class="p-note"><strong>Common mistake.</strong> Dividing by the feature total ($2/5$ for sunny)
instead of the class total ($2/9$). Every likelihood conditions on the class, so the denominator is
always $n_k$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — the full decision rule for one query</p>
<p><strong>Given.</strong> The same table and the query
$x=(\text{sunny},\text{cool},\text{high},\text{strong})$. No smoothing.</p>
<p><strong>Find.</strong> The unnormalised scores, the posteriors, the prediction, and the same
computation in log space.</p>
<p><strong>Formula.</strong>
$\hat{y}=\arg\max_k p(y=k)\prod_j p(x_j\mid y=k)$.</p>
<p><strong>Step 1 (score for yes).</strong></p>
$$\tfrac{9}{14}\cdot\tfrac{2}{9}\cdot\tfrac{3}{9}\cdot\tfrac{3}{9}\cdot\tfrac{3}{9}
=\tfrac{9}{14}\cdot\tfrac{2}{9}\cdot\Big(\tfrac{3}{9}\Big)^{3}$$
<p>The first two factors cancel: $\tfrac{9}{14}\cdot\tfrac{2}{9}=\tfrac{2}{14}=\tfrac{1}{7}$. Then
$\tfrac{1}{7}\cdot\tfrac{1}{3}\cdot\tfrac{1}{3}\cdot\tfrac{1}{3}=\tfrac{1}{7\cdot 27}=\tfrac{1}{189}=0.005291$.</p>
<p><strong>Step 2 (score for no).</strong></p>
$$\tfrac{5}{14}\cdot\tfrac{3}{5}\cdot\tfrac{1}{5}\cdot\tfrac{4}{5}\cdot\tfrac{3}{5}
=\tfrac{3}{14}\cdot\tfrac{1}{5}\cdot\tfrac{4}{5}\cdot\tfrac{3}{5}
=\tfrac{3}{14}\cdot\tfrac{12}{125}=\tfrac{36}{1750}=\tfrac{18}{875}=0.020571$$
<p><strong>Step 3 (normalise).</strong> Common denominator $23625$:
$\tfrac{1}{189}=\tfrac{125}{23625}$ and $\tfrac{18}{875}=\tfrac{486}{23625}$, so the total is
$\tfrac{611}{23625}$ and</p>
$$p(\text{yes}\mid x)=\frac{125}{611}=0.2046,\qquad p(\text{no}\mid x)=\frac{486}{611}=0.7954$$
<p><strong>Step 4 (log space).</strong>
$\log\tfrac{1}{189}=-5.2417$ and $\log\tfrac{18}{875}=-3.8839$; the difference is
$1.3579$, and $e^{1.3579}=3.888$, matching the ratio
$\tfrac{18/875}{1/189}=\tfrac{18\cdot 189}{875}=\tfrac{3402}{875}=3.888$ ✓.</p>
<p><strong>Answer.</strong> Predict <strong>no</strong> with posterior $0.795$; the odds are about
$3.9:1$ in favour of no. The single strongest piece of evidence is humidity = high, which is far more
common in the "no" class ($0.8$ versus $0.333$).</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting the prior and comparing only the product
of likelihoods. Here the prior favours yes ($0.643$), yet the likelihood product still wins for no;
dropping the prior changes the numbers and can change the answer.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — the zero-frequency problem and Laplace smoothing</p>
<p><strong>Given.</strong> The same table and the query
$x=(\text{overcast},\text{hot},\text{high},\text{strong})$. The cell
(count overcast, class no) is $0$.</p>
<p><strong>Find.</strong> The unsmoothed prediction, the prediction with add-one smoothing
($\alpha=1$), and the effect of the smoothing on the posteriors.</p>
<p><strong>Formula.</strong>
$\hat{p}(x_j=v\mid y=k)=\dfrac{n_{jkv}+\alpha}{n_k+\alpha V_j}$.</p>
<p><strong>Step 1 (unsmoothed).</strong> $p(\text{overcast}\mid\text{no})=0/5=0$, so the score for no
is $0$ and $p(\text{no}\mid x)=0$ exactly, whatever the other features say. The prediction is yes with
posterior $1.0$ — total confidence from a single unseen cell.</p>
<p><strong>Step 2 (smoothed priors).</strong> With $\alpha=1$ and $C=2$,
$p(\text{yes})=\frac{9+1}{14+2}=\frac{10}{16}=0.625$,
$p(\text{no})=\frac{6}{16}=0.375$.</p>
<p><strong>Step 3 (smoothed likelihoods, class yes).</strong> $n_{\text{yes}}=9$;
outlook $V=3$ so denominator $9+3=12$: overcast $\frac{4+1}{12}=\frac{5}{12}$, hot
$\frac{2+1}{12}=\frac{3}{12}$; humidity $V=2$ so denominator $11$: high $\frac{3+1}{11}=\frac{4}{11}$;
wind $V=2$: strong $\frac{3+1}{11}=\frac{4}{11}$.</p>
<p><strong>Step 4 (smoothed score, yes).</strong></p>
$$0.625\cdot\tfrac{5}{12}\cdot\tfrac{3}{12}\cdot\tfrac{4}{11}\cdot\tfrac{4}{11}
=0.625\cdot\tfrac{5\cdot 3\cdot 4\cdot 4}{12\cdot 12\cdot 11\cdot 11}
=0.625\cdot\tfrac{240}{17424}=0.625\cdot 0.013774=0.008609$$
<p><strong>Step 5 (smoothed likelihoods and score, class no).</strong> $n_{\text{no}}=5$; outlook
denominator $8$: overcast $\frac{0+1}{8}=\frac{1}{8}$, hot $\frac{2+1}{8}=\frac{3}{8}$; humidity
denominator $7$: high $\frac{4+1}{7}=\frac{5}{7}$; wind: strong $\frac{3+1}{7}=\frac{4}{7}$.</p>
$$0.375\cdot\tfrac{1}{8}\cdot\tfrac{3}{8}\cdot\tfrac{5}{7}\cdot\tfrac{4}{7}
=0.375\cdot\tfrac{60}{3136}=0.375\cdot 0.019133=0.007175$$
<p><strong>Step 6 (normalise).</strong> Total $=0.008609+0.007175=0.015784$; so
$p(\text{yes}\mid x)=0.008609/0.015784=0.5454$ and $p(\text{no}\mid x)=0.4546$.</p>
<p><strong>Answer.</strong> Unsmoothed, the classifier answers "yes" with probability $1.0$ purely
because of one empty cell. With add-one smoothing it still answers <strong>yes</strong>, but with
posterior $0.545$ — a cautious, honest $1.2:1$ verdict instead of a fabricated certainty. Smoothing
did not change the label here, but it changed the confidence by a factor of nearly two, and in many
data sets it also changes the label.</p>
<p class="p-note"><strong>Common mistake.</strong> Applying smoothing only to the zero cell. Every
cell must get $+\alpha$ and every denominator $+\alpha V_j$; otherwise the likelihoods no longer sum
to one and the model silently prefers classes with more values.</p>
</div>

<div class="problem">
<p class="p-title">Problem 4 (advanced) — Gaussian naive Bayes on continuous features</p>
<p><strong>Given.</strong> One continuous feature. Class A has values $2,4,6$; class B has values
$8,10,12$. Priors are equal. Classify $x=6.5$.</p>
<p><strong>Find.</strong> The class-conditional Gaussian parameters, the likelihoods and the
posterior.</p>
<p><strong>Formula.</strong>
$\hat{\mu}_k=\frac{1}{n_k}\sum x_i$, $\hat{\sigma}_k^2=\frac{1}{n_k}\sum(x_i-\hat{\mu}_k)^2$,
$p(x\mid k)=\frac{1}{\sqrt{2\pi\hat{\sigma}_k^2}}\exp\!\Big(-\frac{(x-\hat{\mu}_k)^2}{2\hat{\sigma}_k^2}\Big)$.</p>
<p><strong>Step 1 (means).</strong> $\mu_A=(2+4+6)/3=4$; $\mu_B=(8+10+12)/3=10$.</p>
<p><strong>Step 2 (variances).</strong> Deviations for A: $-2,0,2$, squares $4,0,4$, sum $8$, so
$\sigma_A^2=8/3=2.6667$. Deviations for B: $-2,0,2$, same sum, so $\sigma_B^2=8/3=2.6667$. Both
standard deviations are $\sqrt{2.6667}=1.6330$.</p>
<p><strong>Step 3 (normalising constant).</strong>
$1/\sqrt{2\pi\cdot 2.6667}=1/\sqrt{16.7552}=1/4.0933=0.24430$.</p>
<p><strong>Step 4 (likelihood for A).</strong> $(6.5-4)^2=6.25$; exponent
$-6.25/(2\cdot 2.6667)=-6.25/5.3333=-1.17188$; $e^{-1.17188}=0.30970$; so
$p(x\mid A)=0.24430\cdot 0.30970=0.07566$.</p>
<p><strong>Step 5 (likelihood for B).</strong> $(6.5-10)^2=12.25$; exponent
$-12.25/5.3333=-2.29688$; $e^{-2.29688}=0.10064$; so $p(x\mid B)=0.24430\cdot 0.10064=0.02459$.</p>
<p><strong>Step 6 (posterior).</strong> With equal priors the normalising constant cancels:
$p(A\mid x)=\frac{0.07566}{0.07566+0.02459}=\frac{0.07566}{0.10025}=0.7547$ and
$p(B\mid x)=0.2453$.</p>
<p><strong>Answer.</strong> Classify as <strong>A</strong> with posterior $0.755$. The point $6.5$ lies
$2.5$ from A's mean and $3.5$ from B's, but the decisive quantity is the exponential of the squared
distance divided by the variance, and the density ratio
$0.07566/0.02459=3.077$ equals $\exp\big((12.25-6.25)/5.3333\big)=e^{1.125}=3.08$ ✓.</p>
<p class="p-note"><strong>Common mistake.</strong> Comparing distances instead of densities. The
Gaussian likelihood depends on distance <em>squared</em> and is scaled by the variance, so with
unequal variances the nearer mean does not always win.</p>
</div>

<h2>Python Implementation</h2>
<p>The first block implements a categorical naive Bayes classifier from scratch with smoothing and
log-space scoring, and reproduces Problems 2 and 3 exactly.</p>
<pre><code class="lang-python">import numpy as np

# 14 days: outlook, temperature, humidity, wind -> play
X = np.array([
    ["sunny", "hot", "high", "weak"],
    ["sunny", "hot", "high", "strong"],
    ["overcast", "hot", "high", "weak"],
    ["rain", "mild", "high", "weak"],
    ["rain", "cool", "normal", "weak"],
    ["rain", "cool", "normal", "strong"],
    ["overcast", "cool", "normal", "strong"],
    ["sunny", "mild", "high", "weak"],
    ["sunny", "cool", "normal", "weak"],
    ["rain", "mild", "normal", "weak"],
    ["sunny", "mild", "normal", "strong"],
    ["overcast", "mild", "high", "strong"],
    ["overcast", "hot", "normal", "weak"],
    ["rain", "mild", "high", "strong"]])
y = np.array(["yes"] * 14)
y[[0, 1, 5, 7, 13]] = "no"          # 5 "no" days, 9 "yes" days

class CategoricalNB:
    def __init__(self, alpha=1.0):
        self.alpha = alpha
    def fit(self, X, y):
        self.classes_ = np.unique(y)
        self.values_ = [np.unique(X[:, j]) for j in range(X.shape[1])]
        self.log_prior_ = np.log([(np.sum(y == c) + self.alpha)
                                  / (len(y) + self.alpha * len(self.classes_))
                                  for c in self.classes_])
        self.log_lik_ = []
        for c in self.classes_:
            Xc = X[y == c]
            table = []
            for j, vals in enumerate(self.values_):
                counts = np.array([np.sum(Xc[:, j] == v) for v in vals])
                probs = (counts + self.alpha) / (len(Xc) + self.alpha * len(vals))
                table.append(dict(zip(vals, np.log(probs))))
            self.log_lik_.append(table)
        return self
    def log_scores(self, x):
        s = []
        for k in range(len(self.classes_)):
            total = self.log_prior_[k]
            for j, v in enumerate(x):
                total += self.log_lik_[k][j].get(v, -np.inf)   # unseen: smoothed away
            s.append(total)
        return np.array(s)
    def predict(self, X):
        return np.array([self.classes_[np.argmax(self.log_scores(x))] for x in X])
    def predict_proba(self, X):
        out = []
        for x in X:
            s = self.log_scores(x)
            e = np.exp(s - s.max())
            out.append(e / e.sum())
        return np.array(out)

nb = CategoricalNB(alpha=1e-9).fit(X, y)          # tiny alpha reproduces the unsmoothed maths
print("query 1:", nb.predict([["sunny", "cool", "high", "strong"]]),
      np.round(nb.predict_proba([["sunny", "cool", "high", "strong"]])[0], 4))
nb1 = CategoricalNB(alpha=1.0).fit(X, y)          # add-one smoothing
print("query 2:", nb1.predict([["overcast", "hot", "high", "strong"]]),
      np.round(nb1.predict_proba([["overcast", "hot", "high", "strong"]])[0], 4))</code></pre>
<p><code>fit</code> builds one dictionary per class and feature, mapping each observed value to a
smoothed log-probability; <code>log_scores</code> then sums the log prior with the four looked-up log
likelihoods. Working entirely in logs is what prevents underflow on realistic vocabularies. Note that
the prior is smoothed with the same $\alpha$, as scikit-learn does, so the probabilities stay
consistent. With <code>alpha=1e-9</code> the output reproduces Problem 2: label <code>no</code> with
probabilities <code>[0.7954, 0.2046]</code> for the class order <code>[no, yes]</code>. With
<code>alpha=1.0</code> it reproduces Problem 3: label <code>yes</code> with
<code>[0.4546, 0.5454]</code>. Note that the <code>.get(v,
-inf)</code> fallback is only a safety net; after smoothing, every training value has a finite
log-probability, and a genuinely unseen value should be handled by widening the vocabulary rather
than by returning minus infinity.</p>

<pre><code class="lang-python">import numpy as np
from sklearn.naive_bayes import GaussianNB, MultinomialNB, CategoricalNB, BernoulliNB
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics import accuracy_score

# --- 1. Gaussian NB on continuous pixel features ---
X, y = load_digits(return_X_y=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.25,
                                      stratify=y, random_state=0)
gnb = GaussianNB().fit(Xtr, ytr)
print("GaussianNB accuracy", round(accuracy_score(yte, gnb.predict(Xte)), 4))
print("per-class prior (first 5)", np.round(gnb.class_prior_[:5], 3))
print("theta (means) shape", gnb.theta_.shape, " sigma shape", gnb.var_.shape)

# --- 2. Multinomial NB on a small self-contained text corpus ---
texts = [
    "the team won the match and the players scored a goal",
    "the team lost the match but the players scored a goal",
    "the coach said the team must win the next match",
    "the players trained for the match and scored a goal",
    "the match ended and the team won with a late goal",
    "the captain said the players must win the match",
    "the software has a bug in the code and the server",
    "the code update fixed the bug in the software",
    "the server crashed and the code has a bug",
    "the software update changed the code on the server",
    "the program has a bug and the server is slow",
    "the code was rewritten and the software runs faster",
]
labels = ["sport"] * 6 + ["tech"] * 6

vec = CountVectorizer(stop_words="english")
Xt = vec.fit_transform(texts)                     # sparse document-term counts
grid = GridSearchCV(MultinomialNB(), {"alpha": [0.01, 0.1, 1.0, 10.0]},
                    cv=3, scoring="accuracy").fit(Xt, labels)
print("best alpha", grid.best_params_, "cv accuracy", round(grid.best_score_, 4))
print("vocabulary size", len(vec.vocabulary_))
print("top features:", vec.get_feature_names_out()[:8])</code></pre>
<p><code>GaussianNB</code> stores <code>theta_</code> (per-class, per-feature means) and
<code>var_</code> (per-class, per-feature variances) — exactly the two statistics derived above — and
<code>class_prior_</code> holds $\hat{p}(y=k)$. On <code>digits</code> expect accuracy in the
$0.80$–$0.86$ range: the pixel features are strongly dependent, so the independence assumption
costs real accuracy here, which is a useful contrast with the text case. For
<code>MultinomialNB</code> the grid search shows that $\alpha$ is a genuine hyperparameter: on a
twelve-document corpus the cross-validated accuracy is often flat across the whole grid, but on real
document collections the choice between $0.01$ and $10$ moves accuracy by a few percentage points,
and the best value depends on document length. <code>CategoricalNB</code> is the library equivalent
of the from-scratch class above and expects integer-coded categories; <code>BernoulliNB</code> expects
binary presence features.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Aspect</th><th>Naive Bayes</th><th>Logistic regression</th><th>Decision tree / forest</th></tr></thead><tbody>
<tr><td>Model type</td><td>Generative, models $p(x\mid y)p(y)$</td><td>Discriminative, models $p(y\mid x)$</td><td>Discriminative, axis-aligned partition</td></tr>
<tr><td>Decision boundary</td><td>Linear in log space</td><td>Linear (hyperplane)</td><td>Piecewise-linear, can be nonlinear</td></tr>
<tr><td>Parameters to estimate</td><td>$O(Cd)$ counts or moments</td><td>$O(Cd)$ weights</td><td>$O(\text{nodes})$ splits</td></tr>
<tr><td>Data requirement</td><td>Very small</td><td>Moderate</td><td>Moderate to large</td></tr>
<tr><td>Feature interactions</td><td>None</td><td>None unless engineered</td><td>Captured automatically</td></tr>
<tr><td>Probability calibration</td><td>Poor (overconfident)</td><td>Good</td><td>Poor without calibration</td></tr>
<tr><td>Training cost</td><td>$O(nd)$</td><td>$O(nd\cdot\text{iterations})$</td><td>$O(dn\log n)$</td></tr>
<tr><td>Best for</td><td>Text, small samples, streaming</td><td>Calibrated risk scoring</td><td>Tabular data with interactions</td></tr>
</tbody></table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<ul>
<li><strong>State the naive Bayes assumption in one sentence.</strong> Features are conditionally
independent given the class label, so the class-conditional joint density factorises into a product
of one-dimensional densities.</li>
<li><strong>Why is the assumption called naive?</strong> Because real features are almost always
correlated — the words in a document, the pixels of an image — so the factorisation is a
simplification chosen for tractability, not a claim about the data.</li>
<li><strong>What is the zero-frequency problem?</strong> A feature value never observed with a class
gets probability zero, and one zero multiplies the entire class score to zero, so the class can never
be predicted.</li>
<li><strong>How does Laplace smoothing fix it?</strong> By adding $\alpha$ to every count and
$\alpha V_j$ to the denominator, so no probability is ever exactly zero and all still sum to one.</li>
<li><strong>Why work in log space?</strong> Multiplying hundreds of small probabilities underflows to
zero in floating point; summing logs is numerically stable and equally correct because log is
monotone.</li>
<li><strong>Name the three common variants.</strong> Gaussian (continuous features), multinomial
(counts), Bernoulli (binary presence).</li>
</ul>
<h3>Long-answer questions (outline)</h3>
<ul>
<li><em>"Derive the naive Bayes classifier from Bayes' theorem and discuss the validity of its
assumption."</em> Outline: Bayes' theorem; the intractability of $p(x\mid y)$; the independence
factorisation; MAP and log-form decision rules; parameter counts before and after the assumption;
overconfidence and the argmax argument; when the assumption is harmless.</li>
<li><em>"Explain smoothing, its probabilistic justification and its effect."</em> Outline: zero
frequency; add-$\alpha$ formula; Dirichlet prior and posterior mean; effect on classes of different
sizes; choosing $\alpha$ by cross-validation; the Bernoulli versus multinomial denominators.</li>
<li><em>"Compare generative and discriminative classifiers using naive Bayes and logistic
regression."</em> Outline: what each models; asymptotic error versus sample efficiency; calibration;
interpretability; computational cost; a table of when to use each.</li>
</ul>
<h3>Derivation-based questions</h3>
<ul>
<li>Starting from $p(y,x)=p(x\mid y)p(y)$, derive the log-space decision rule.</li>
<li>Show that add-$\alpha$ smoothing corresponds to the posterior mean under a symmetric
Dirichlet$(\alpha)$ prior.</li>
<li>Derive the maximum-likelihood Gaussian parameters $\hat\mu_{jk}$ and $\hat\sigma^2_{jk}$ by
differentiating the log-likelihood.</li>
<li>Show that Gaussian naive Bayes with a shared covariance matrix has a linear decision boundary.</li>
</ul>
<h3>Common misconceptions</h3>
<ul>
<li>"Naive Bayes is accurate because the independence assumption holds." It is often accurate
<em>despite</em> the assumption failing, because only the argmax must be correct.</li>
<li>"Naive Bayes outputs are probabilities you can act on." They are systematically overconfident;
recalibrate before using them in a cost calculation.</li>
<li>"Smoothing changes only the zero cells." It changes every cell and every denominator.</li>
<li>"Gaussian naive Bayes divides by $n_k-1$." It divides by $n_k$: these are maximum-likelihood, not
unbiased, variance estimates.</li>
<li>"Naive Bayes can learn XOR." It cannot: in log space it is additive, so its boundary is linear
(or piecewise-linear in count space) and XOR is not separable.</li>
</ul>
`,
  quiz: [
    {
      q: "The naive Bayes assumption states that:",
      options: ["Features are independent of the class label", "Features are conditionally independent given the class label", "The classes are equally likely", "All features are Gaussian"],
      answer: 1,
      explain: "The assumption is conditional independence within each class: p(x|y) = product of p(x_j|y). Features are certainly not independent of the label, otherwise the label could not be predicted; class balance and Gaussianity are separate, optional assumptions.",
      level: "basic"
    },
    {
      q: "Why is the log of the likelihood product used at prediction time?",
      options: ["Logs make the classifier nonlinear", "It avoids numerical underflow and turns the product into a sum, without changing the argmax", "It makes the likelihoods sum to one", "It is required by Bayes' theorem"],
      answer: 1,
      explain: "Log is monotone, so the argmax is unchanged, and summing logs avoids the product of hundreds of small numbers underflowing to zero. Logs do not normalise anything and Bayes' theorem holds in either form.",
      level: "basic"
    },
    {
      q: "In add-one Laplace smoothing for a feature with $V=4$ values, class count $n_k=10$ and cell count $3$, the smoothed likelihood is:",
      options: ["3/10", "4/14", "4/10", "3/14"],
      answer: 1,
      explain: "The formula is (count + alpha)/(n_k + alpha*V) = (3+1)/(10+1*4) = 4/14 = 0.2857. Adding alpha only to the numerator would break normalisation.",
      level: "intermediate"
    },
    {
      q: "What is the zero-frequency problem?",
      options: ["Classes with zero training examples are skipped", "A feature value unseen with a class gets likelihood zero, which forces the whole class score to zero", "The prior of a rare class becomes zero", "Logarithms of zero appear in the evidence term"],
      answer: 1,
      explain: "An unseen (class, feature value) pair gives an estimated probability of zero; because the score is a product, one zero annihilates it. Smoothing gives every cell a positive pseudo-count so no score can be forced to zero.",
      level: "intermediate"
    },
    {
      q: "Bernoulli naive Bayes differs from multinomial naive Bayes because it:",
      options: ["Requires Gaussian features", "Also multiplies in a term for absent features", "Cannot handle more than two classes", "Does not use a prior"],
      answer: 1,
      explain: "Bernoulli NB models each feature as a binary indicator and includes (1 - p_jk) for features that are absent, so absence is evidence. Multinomial NB only uses the counts of the features that occur.",
      level: "advanced"
    },
    {
      q: "Gaussian naive Bayes on one feature gives class A mean 4 and class B mean 10, both with variance 8/3. At $x=6.5$ with equal priors, the posterior of class A is approximately:",
      options: ["0.50", "0.755", "0.245", "0.90"],
      answer: 1,
      explain: "The densities are 0.07566 and 0.02459, so the posterior is 0.07566/(0.07566+0.02459) = 0.7547. The point is closer to A's mean, and the density ratio exp((12.25-6.25)/5.3333) = 3.08 matches 0.0757/0.0246.",
      level: "advanced"
    },
    {
      q: "A naive Bayes classifier is often a good ranker but a poor probability estimator because:",
      options: ["It uses too many parameters", "Correlated features are double-counted, which inflates confidence without necessarily changing the argmax", "It cannot be trained by maximum likelihood", "The prior is always wrong"],
      answer: 1,
      explain: "Independence violations mean the same evidence enters the product several times, pushing posteriors towards 0 and 1. The ranking usually survives because the distortion affects all classes similarly, which is exactly why calibration is needed before thresholding.",
      level: "advanced"
    }
  ],
  formulas: [
    { name: "Bayes' theorem", tex: "p(y=k\\mid x)=\\frac{p(x\\mid y=k)\\,p(y=k)}{\\sum_{k'}p(x\\mid y=k')\\,p(y=k')}", vars: "x = feature vector, y = class, k = class index", when: "Any probabilistic classifier; the basis of the naive Bayes decision rule.", topic: "m2-08" },
    { name: "Naive Bayes decision rule", tex: "\\hat{y}=\\arg\\max_{k}\\,p(y=k)\\prod_{j=1}^{d}p(x_j\\mid y=k)", vars: "d = features, p(y=k) = prior, p(x_j|y=k) = class-conditional likelihood", when: "Categorical, multinomial, Bernoulli and Gaussian variants all reduce to this.", topic: "m2-08" },
    { name: "Log-space decision rule", tex: "\\hat{y}=\\arg\\max_{k}\\Big[\\log p(y=k)+\\sum_{j=1}^{d}\\log p(x_j\\mid y=k)\\Big]", vars: "same symbols as above", when: "Every practical implementation, to avoid floating-point underflow.", topic: "m2-08" },
    { name: "Laplace (add-alpha) smoothing", tex: "\\hat{p}(x_j=v\\mid y=k)=\\frac{n_{jkv}+\\alpha}{n_k+\\alpha V_j}", vars: "n_jkv = count of value v in class k, n_k = class size, V_j = number of values of feature j, alpha = pseudo-count", when: "Fixes the zero-frequency problem; alpha = 1 is Laplace, alpha < 1 is Lidstone.", topic: "m2-08" },
    { name: "Gaussian class-conditional density", tex: "p(x_j\\mid y=k)=\\frac{1}{\\sqrt{2\\pi\\hat{\\sigma}_{jk}^{2}}}\\exp\\!\\Big(-\\frac{(x_j-\\hat{\\mu}_{jk})^{2}}{2\\hat{\\sigma}_{jk}^{2}}\\Big)", vars: "mu_jk, sigma_jk = per-class mean and standard deviation of feature j", when: "Continuous features, one Gaussian mode per class.", topic: "m2-08" },
    { name: "Bernoulli class-conditional likelihood", tex: "p(x_j\\mid y=k)=p_{jk}^{\\,x_j}(1-p_{jk})^{1-x_j}", vars: "p_jk = fraction of class-k examples in which feature j is present, x_j in {0,1}", when: "Binary presence features; absence of a feature is also evidence.", topic: "m2-08" }
  ]
},
{
  id: "m2-09",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Decision Trees",
  subtitle: "Recursive partitioning, entropy, information gain, pruning and regression trees",
  order: 9,
  summary: "A decision tree partitions the feature space by recursive axis-aligned splits chosen to maximise impurity reduction, giving an interpretable model for classification and regression.",
  tags: ["decision tree", "entropy", "information gain", "ID3", "C4.5", "CART", "pruning", "regression tree"],
  viz: "tree-split",
  body: String.raw`
<p class="lead">A decision tree answers a question, then another question chosen according to the
first answer, and so on until it reaches a leaf that carries the prediction. The questions and their
order are learned from data by repeatedly picking the split that makes the resulting groups as pure
as possible.</p>

<h2>Conceptual Foundation</h2>
<h3>Definition and recursive partitioning</h3>
<p>A decision tree is a model that partitions the feature space into disjoint axis-aligned regions
and assigns one prediction to each region. The partition is built recursively: start with all
training examples at the root; choose a test on one feature; send each example down the branch that
matches its value; repeat inside each child until a stopping rule fires. The result is a tree whose
internal nodes are tests, whose edges are outcomes, and whose leaves are regions.</p>
<p>Formally, a tree $T$ with leaves $\ell_1,\dots,\ell_{|T|}$ defines a partition
$\mathbb{R}^{d}=\bigcup_{m}R_{m}$ where each $R_{m}$ is a box defined by the conjunction of the tests
on the path from the root to leaf $m$. A classification tree predicts
$h(x)=\arg\max_{k}\hat{p}(y=k\mid x\in R_{m})$ — the majority class of the training examples that
landed in the same leaf. A regression tree predicts the mean of their targets.</p>

<h3>Why the greedy construction works</h3>
<p>Finding the smallest tree consistent with the data is NP-hard, so every practical algorithm is
greedy: at each node it chooses the single best split and never reconsiders. This has two
consequences that a student must be able to state. First, the tree is <em>locally optimal but
globally arbitrary</em> — a different but equally good first split can lead to a completely different
tree with the same accuracy. Second, greedy growth overfits: left alone, the tree keeps splitting
until every leaf is pure, memorising noise. That is why pruning is not an optional extra but half the
algorithm.</p>

<div class="callout tip"><p class="c-title">Intuition</p><p>A split is good if, after it, you can guess
the label with fewer mistakes than before. Impurity measures formalise "how hard is it to guess":
entropy measures the average number of yes/no questions needed to transmit the label, Gini measures
the probability of labelling a random example wrongly if you guessed according to the node's class
distribution. Information gain is the drop in that difficulty.</p></div>

<h3>Key terminology</h3>
<ul>
<li><strong>Root</strong> — the first test, chosen by the largest impurity reduction.</li>
<li><strong>Internal node</strong> — a test on one feature (a threshold for numeric features, a subset
for categorical ones).</li>
<li><strong>Leaf / terminal node</strong> — a region with a prediction.</li>
<li><strong>Depth</strong> — number of tests on the longest root-to-leaf path.</li>
<li><strong>Purity</strong> — how close a node is to containing one class only.</li>
<li><strong>Impurity criterion</strong> — entropy, Gini or misclassification error; the function the
split search minimises.</li>
<li><strong>Information gain</strong> — parent impurity minus the weighted child impurity.</li>
<li><strong>Pruning</strong> — removing subtrees that do not pay for themselves on validation
data.</li>
<li><strong>Split information</strong> — the entropy of the split itself; the denominator of the
gain ratio.</li>
</ul>

<h3>Applications</h3>
<p>Credit scoring and loan approval (the interpretability is often a regulatory requirement),
medical decision rules, churn and attrition analysis, fault diagnosis in manufacturing, customer
segmentation, and feature screening before a more complex model. Trees are also the base learner of
random forests and gradient-boosted machines, which dominate tabular-data competitions and much of
industrial practice. In India they are common in credit underwriting for small borrowers, where a
short rule list can be explained to a loan officer and audited.</p>

<h3>A concrete example</h3>
<p>The 14-day weather data set used throughout: four categorical features and a binary label
"play". The parent node has 9 yes and 5 no, entropy $0.9403$ bits. Splitting on outlook gives three
children with entropies $0.971$, $0$ and $0.971$, weighted to $0.6935$, so the information gain is
$0.9403-0.6935=0.2467$ bits — the largest of the four features, so outlook becomes the root. The
overcast branch is pure (all 4 days are "yes") and becomes a leaf immediately; the other two branches
are split again.</p>

<h3>Connections</h3>
<p>A tree is a piecewise-constant model: piecewise-constant classification and piecewise-constant
regression are the same algorithm with different impurity functions. The greedy split search is
best-first search over a hypothesis space of conjunctions; the pruning criterion is a complexity
penalty exactly analogous to regularisation in linear models; and the instability of single trees is
the motivation for bagging, random forests and boosting.</p>

<h2>Mathematical Foundation</h2>
<h3>Notation</h3>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$S$</td><td>set of training examples at a node, $|S|=n$</td></tr>
<tr><td>$p_k$</td><td>fraction of $S$ with class $k$, $\sum_k p_k=1$</td></tr>
<tr><td>$S_L,S_R$</td><td>left and right child sets of a binary split</td></tr>
<tr><td>$H(S)$</td><td>entropy of node $S$</td></tr>
<tr><td>$\mathrm{IG}$</td><td>information gain of a split</td></tr>
<tr><td>$\mathrm{SplitInfo}$</td><td>entropy of the split sizes</td></tr>
<tr><td>$|T|$</td><td>number of leaves in tree $T$</td></tr>
<tr><td>$\alpha$</td><td>cost-complexity pruning parameter</td></tr>
</tbody></table>

<h3>Entropy</h3>
<p>For a node with class proportions $p_1,\dots,p_C$, the entropy is</p>
$$H(S)=-\sum_{k=1}^{C}p_k\log_2 p_k$$
<p>with the convention $0\log 0=0$. It is measured in bits. Two properties follow directly from the
definition. First, $H\ge0$ because each term $-p\log_2 p\ge0$ on $(0,1)$. Second, $H$ is maximised
when all classes are equally likely and zero when the node is pure.</p>
<p><strong>Maximum for two classes.</strong> Write $H(p)=-p\log_2 p-(1-p)\log_2(1-p)$ and
differentiate:</p>
$$\frac{dH}{dp}=-\log_2 p+\log_2(1-p)=\log_2\frac{1-p}{p}$$
<p>This is zero only at $p=1/2$, and $d^2H/dp^2=-\frac{1}{\ln 2}\big(\frac{1}{p}+\frac{1}{1-p}\big)<0$,
so the stationary point is a maximum, with $H(1/2)=1$ bit. For $C$ classes the same argument gives
$H\le\log_2 C$, attained at the uniform distribution.</p>

<h3>Information gain</h3>
<p>After splitting $S$ into $S_L$ and $S_R$ with $|S_L|+|S_R|=|S|$, the conditional entropy of the
label given the branch is the size-weighted average of the child entropies:</p>
$$H(Y\mid \text{split})=\frac{|S_L|}{|S|}H(S_L)+\frac{|S_R|}{|S|}H(S_R)$$
<p>and the information gain is the reduction:</p>
$$\mathrm{IG}(S,\text{split})=H(S)-H(Y\mid\text{split})$$
<p>Because $H(Y\mid\text{split})\ge0$ and is at most $H(S)$, information gain lies in
$[0,H(S)]$. Equivalently, $\mathrm{IG}$ is the mutual information between the label and the branch
indicator, $I(Y;\text{branch})$, which is why the same formula appears in feature selection.</p>

<h3>Gain ratio (C4.5)</h3>
<p>Information gain is biased towards features with many values: splitting on a unique identifier
gives perfectly pure leaves and maximum gain, yet generalises terribly. The gain ratio divides by the
split's own entropy:</p>
$$\mathrm{SplitInfo}(S,\text{split})=-\sum_{v\in\text{branches}}\frac{|S_v|}{|S|}\log_2\frac{|S_v|}{|S|},\qquad \mathrm{GainRatio}=\frac{\mathrm{IG}}{\mathrm{SplitInfo}}$$
<p>Since a $14$-valued identifier has $\mathrm{SplitInfo}=\log_2 14=3.807$ bits while a 2-valued
feature has at most $1$ bit, the denominator penalises high-cardinality splits. C4.5 additionally
discards features whose gain is below the average gain before comparing ratios.</p>

<h3>Gini impurity and misclassification error</h3>
$$G(S)=1-\sum_{k=1}^{C}p_k^{2},\qquad E(S)=1-\max_{k}p_k$$
<p>All three criteria are concave, zero at purity, maximal at uniformity, and agree on the ranking of
most splits. Gini and entropy are strictly concave, which makes them more sensitive to changes in
class proportions than the piecewise-linear $E$; the full comparison is in the Gini topic. CART uses
Gini, ID3 uses entropy, C4.5 uses gain ratio.</p>

<h3>Regression trees and variance reduction</h3>
<p>For a regression tree the leaf prediction is a constant $c_m$ and the natural loss is squared
error. Minimising $\sum_{i\in R_m}(y_i-c_m)^{2}$ over $c_m$ gives</p>
$$\frac{d}{dc_m}\sum_{i\in R_m}(y_i-c_m)^{2}=-2\sum_{i\in R_m}(y_i-c_m)=0\;\Longrightarrow\;c_m=\bar{y}_m$$
<p>so the best constant is the leaf mean and the leaf's contribution to the loss is
$\sum_{i\in R_m}(y_i-\bar{y}_m)^{2}=n_m\,\mathrm{Var}(R_m)$. The split criterion is therefore the
weighted variance,</p>
$$\mathrm{Var}(Y\mid\text{split})=\frac{n_L}{n}\mathrm{Var}(S_L)+\frac{n_R}{n}\mathrm{Var}(S_R),\qquad \Delta=\mathrm{Var}(S)-\mathrm{Var}(Y\mid\text{split})$$
<p>which is exactly the between-group sum of squares divided by $n$. The identity
$\sum_i (y_i-\bar{y})^2=n\,\mathrm{Var}(Y)$ and its decomposition into within- and between-group
parts is why regression trees are also called variance-reduction trees.</p>

<h3>Pruning</h3>
<p><strong>Pre-pruning</strong> stops growth early: maximum depth, minimum samples per leaf, minimum
impurity decrease. It is fast but short-sighted, because a split that looks useless now may enable a
very good split below it.</p>
<p><strong>Post-pruning</strong> grows the full tree and then removes subtrees. The standard criterion
is cost-complexity (weakest-link) pruning. For a subtree $T_t$ rooted at node $t$, define the
complexity-penalised risk</p>
$$R_{\alpha}(T)=R(T)+\alpha|T|,\qquad R(T)=\frac{1}{n}\sum_{m=1}^{|T|}\sum_{i\in R_m}L\big(y_i,\hat{y}_m\big)$$
<p>and collapse $T_t$ to a leaf whenever $R_{\alpha}(t)\le R_{\alpha}(T_t)$, i.e. whenever
$\alpha\ge\frac{R(t)-R(T_t)}{|T_t|-1}$. Increasing $\alpha$ from $0$ therefore produces a nested
sequence of trees from the fully grown one down to the root, and $\alpha$ is chosen by
cross-validation. This is the tree analogue of an $\ell_0$ penalty on the number of leaves, and
scikit-learn exposes it as <code>ccp_alpha</code>.</p>

<h3>Assumptions and limitations</h3>
<ul>
<li>Splits are axis-aligned, so a boundary that is a diagonal line must be approximated by a staircase
of many splits.</li>
<li>The greedy search gives no guarantee of the smallest or best tree.</li>
<li>Trees are unstable: a small change in the data can change the root and hence the whole
structure.</li>
<li>Predictions are piecewise constant, so a tree cannot extrapolate beyond the range of the training
targets.</li>
<li>Deep trees have high variance and low bias; shallow trees the reverse.</li>
<li>Categorical features with many levels are handled poorly without gain ratio or target
encoding.</li>
<li>No smoothness: prediction is discontinuous across a split boundary, so tiny input changes can
flip a prediction.</li>
</ul>

<h2>Algorithm and Working</h2>
<div class="steps"><ol>
<li>If the node is pure, or a stopping rule fires (depth, minimum samples, no impurity decrease), make
it a leaf with the majority class (or mean target).</li>
<li>For each feature, enumerate candidate splits: every midpoint between consecutive sorted distinct
values for numeric features, every subset (or, for CART, every binary partition) for
categorical.</li>
<li>Compute the impurity of each candidate's children and the weighted impurity.</li>
<li>Keep the split with the largest impurity reduction; if the best reduction is zero, make a
leaf.</li>
<li>Partition the data and recurse on each child.</li>
<li>Prune the grown tree using validation data or cost-complexity pruning.</li>
<li>Predict by routing the input down the tree to a leaf and returning the leaf's stored
prediction.</li>
</ol></div>

<pre><code class="lang-text">PROCEDURE grow_tree(S, depth)
  IF depth == max_depth OR |S| &lt; min_samples OR impurity(S) == 0 THEN
      RETURN Leaf(prediction = majority_class(S))
  END IF
  best_gain &lt;- 0 ; best_split &lt;- NONE
  FOR each feature j
      FOR each candidate split (j, threshold t)
          S_L &lt;- {x in S : x_j &lt;= t} ; S_R &lt;- S \ S_L
          IF |S_L| == 0 OR |S_R| == 0 THEN CONTINUE
          gain &lt;- H(S) - (|S_L|/|S|) H(S_L) - (|S_R|/|S|) H(S_R)
          IF gain &gt; best_gain THEN best_gain &lt;- gain ; best_split &lt;- (j, t)
      END FOR
  END FOR
  IF best_split == NONE THEN RETURN Leaf(majority_class(S))
  (S_L, S_R) &lt;- partition(S, best_split)
  RETURN Node(test = best_split,
              left  = grow_tree(S_L, depth + 1),
              right = grow_tree(S_R, depth + 1))
END PROCEDURE

FUNCTION predict(node, x)
  WHILE node is not a Leaf
      node &lt;- (x[node.test.feature] &lt;= node.test.threshold) ? node.left : node.right
  END WHILE
  RETURN node.prediction
END FUNCTION</code></pre>

<p><strong>Time complexity.</strong> At one node with $n$ examples and $d$ features, sorting each
feature costs $O(d\,n\log n)$, and with sorted values all $n-1$ thresholds are evaluated in one linear
pass per feature. A balanced tree has $O(\log n)$ levels, so the total build cost is
$O(d\,n\log^{2}n)$ for the naive version; pre-sorting or histogram binning reduces this to
$O(d\,n\log n)$. Prediction costs $O(\text{depth})$ comparisons, at most $O(d)$ for a tree that uses
each feature once, and $O(n)$ in the pathological case of a chain of depth $n$.</p>
<p><strong>Space complexity.</strong> $O(\text{nodes})$ to store the tree, which is at most
$O(n)$ nodes for a fully grown tree on $n$ examples (each leaf needs at least one example), plus
$O(n)$ working memory during the build if the data are partitioned by copying.</p>
<p><strong>Hyperparameters.</strong> <code>criterion</code> (gini or entropy), <code>max_depth</code>,
<code>min_samples_split</code>, <code>min_samples_leaf</code>, <code>max_features</code> (randomised
split search), <code>ccp_alpha</code> for post-pruning, and <code>class_weight</code> for imbalanced
problems. A single tree is tuned mostly by depth and leaf size; ensembles tune the same knobs plus
the number of trees.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Interpretable: the root-to-leaf path is a readable conjunction of conditions.</li>
<li>No feature scaling, no distance metric, no distributional assumption.</li>
<li>Handles mixed numeric and categorical features and missing values naturally.</li>
<li>Captures interactions and non-linearity without feature engineering.</li>
<li>Fast to train and extremely fast to predict.</li>
<li>Serves as the interpretable baseline and as the base learner of the strongest tabular
ensembles.</li>
</ul>
<h3>Disadvantages and limitations</h3>
<ul>
<li>High variance: small data changes produce very different trees.</li>
<li>Greedy and locally optimal; the globally best tree is not found.</li>
<li>Biased towards features with many levels unless gain ratio or a similar correction is used.</li>
<li>Poor at representing smooth functions and diagonal boundaries.</li>
<li>Cannot extrapolate in regression: every prediction lies within the observed target range.</li>
<li>Uncalibrated class probabilities; leaves with few examples give 0 or 1.</li>
<li>Single trees are usually beaten by random forests or gradient boosting on accuracy.</li>
</ul>
<h3>When to use, when not to</h3>
<p>Use a single tree when the explanation matters more than the last percent of accuracy, or as a
fast screening model. Use a pruned tree or a small forest when probabilities are needed. Prefer
ensembles for accuracy, linear or kernel models for smooth boundaries and extrapolation, and neural
networks for perceptual data.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — entropy of individual nodes</p>
<p><strong>Given.</strong> Nodes with class counts (yes, no) of $(2,3)$, $(4,0)$, $(6,1)$, $(2,2)$,
$(6,2)$ and $(9,5)$.</p>
<p><strong>Find.</strong> The entropy of each node, in bits, and the node that is hardest to
classify.</p>
<p><strong>Formula.</strong> $H=-\frac{a}{n}\log_2\frac{a}{n}-\frac{b}{n}\log_2\frac{b}{n}$ with
$n=a+b$.</p>
<p><strong>Step 1 ($(2,3)$).</strong> $n=5$, proportions $0.4$ and $0.6$.
$-0.4\log_2 0.4-0.6\log_2 0.6=-0.4(-1.3219)-0.6(-0.7370)=0.5288+0.4422=0.9710$.</p>
<p><strong>Step 2 ($(4,0)$).</strong> One class only, and the convention $0\log 0=0$ gives
$H=0$.</p>
<p><strong>Step 3 ($(6,1)$).</strong> $n=7$, proportions $0.8571$ and $0.1429$.
$-0.8571\log_2 0.8571-0.1429\log_2 0.1429=-0.8571(-0.2224)-0.1429(-2.8074)=0.1906+0.4012=0.5917$.</p>
<p><strong>Step 4 ($(2,2)$).</strong> Proportions $0.5/0.5$:
$-0.5(-1)-0.5(-1)=1.0000$ bit — the maximum for two classes.</p>
<p><strong>Step 5 ($(6,2)$).</strong> $n=8$, proportions $0.75$ and $0.25$:
$-0.75(-0.4150)-0.25(-2)=0.3113+0.5=0.8113$.</p>
<p><strong>Step 6 ($(9,5)$).</strong> $n=14$, proportions $0.6429$ and $0.3571$:
$-0.6429(-0.6374)-0.3571(-1.4854)=0.4098+0.5305=0.9403$.</p>
<p><strong>Answer.</strong> $0.9710$, $0$, $0.5917$, $1.0000$, $0.8113$, $0.9403$. The node
$(2,2)$ is hardest (entropy $1$ bit, no information at all); $(4,0)$ is easiest. Note that
$(9,5)$ has higher entropy than $(2,3)$ even though it is "more unbalanced" in absolute counts — only
the proportions matter.</p>
<p class="p-note"><strong>Common mistake.</strong> Using $\log_{10}$ or $\ln$. Entropy is normally
reported in bits with $\log_2$; using another base rescales every value and the units no longer mean
"yes/no questions".</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — choosing the root by information gain</p>
<p><strong>Given.</strong> The 14-day weather data with 9 yes and 5 no, and the four candidate
splits below.</p>
<table class="tbl"><thead><tr><th>feature</th><th>branches (yes, no)</th><th>branch sizes</th></tr></thead><tbody>
<tr><td>outlook</td><td>sunny (2,3), overcast (4,0), rain (3,2)</td><td>5, 4, 5</td></tr>
<tr><td>temperature</td><td>hot (2,2), mild (4,2), cool (3,1)</td><td>4, 6, 4</td></tr>
<tr><td>humidity</td><td>high (3,4), normal (6,1)</td><td>7, 7</td></tr>
<tr><td>wind</td><td>weak (6,2), strong (3,3)</td><td>8, 6</td></tr>
</tbody></table>
<p><strong>Find.</strong> The information gain of each split and the root of the tree.</p>
<p><strong>Formula.</strong>
$\mathrm{IG}=H(S)-\sum_v\frac{|S_v|}{|S|}H(S_v)$, with $H(S)=0.9403$.</p>
<p><strong>Step 1 (child entropies, from Problem 1).</strong>
outlook: $H(2,3)=0.9710$, $H(4,0)=0$, $H(3,2)=0.9710$.
temperature: $H(2,2)=1.0000$, $H(4,2)=0.9183$, $H(3,1)=0.8113$.
humidity: $H(3,4)=0.9852$, $H(6,1)=0.5917$.
wind: $H(6,2)=0.8113$, $H(3,3)=1.0000$.</p>
<p><strong>Step 2 (outlook).</strong>
$\frac{5}{14}(0.9710)+\frac{4}{14}(0)+\frac{5}{14}(0.9710)=0.3468+0+0.3468=0.6935$;
$\mathrm{IG}=0.9403-0.6935=0.2467$.</p>
<p><strong>Step 3 (temperature).</strong>
$\frac{4}{14}(1.0000)+\frac{6}{14}(0.9183)+\frac{4}{14}(0.8113)=0.2857+0.3936+0.2318=0.9111$;
$\mathrm{IG}=0.9403-0.9111=0.0292$.</p>
<p><strong>Step 4 (humidity).</strong>
$\frac{7}{14}(0.9852)+\frac{7}{14}(0.5917)=0.4926+0.2959=0.7885$;
$\mathrm{IG}=0.9403-0.7885=0.1518$.</p>
<p><strong>Step 5 (wind).</strong>
$\frac{8}{14}(0.8113)+\frac{6}{14}(1.0000)=0.4636+0.4286=0.8922$;
$\mathrm{IG}=0.9403-0.8922=0.0481$.</p>
<p><strong>Step 6 (gain ratio check).</strong> Split information: outlook
$=-(\frac{5}{14}\log_2\frac{5}{14}+\frac{4}{14}\log_2\frac{4}{14}+\frac{5}{14}\log_2\frac{5}{14})
=0.5305+0.5164+0.5305=1.5774$, giving a gain ratio of $0.2467/1.5774=0.1564$; humidity has
$\mathrm{SplitInfo}=1.0000$ and gain ratio $0.1518$; wind $0.9852$ and $0.0488$; temperature
$1.5567$ and $0.0188$.</p>
<p><strong>Answer.</strong> Information gain ranks outlook ($0.2467$) &gt; humidity ($0.1518$) &gt;
wind ($0.0481$) &gt; temperature ($0.0292$); gain ratio ranks outlook ($0.1564$) &gt; humidity
($0.1518$) &gt; wind ($0.0488$) &gt; temperature ($0.0188$). Both criteria choose
<strong>outlook</strong> as the root, though gain ratio compresses the margin because outlook has
three values and humidity only two.</p>
<p class="p-note"><strong>Common mistake.</strong> Averaging the child entropies with equal weights.
The weights are the branch sizes divided by the parent size; forgetting them makes a split that
isolates one tiny pure branch look excellent.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — gain ratio, and why it does not fully solve the bias</p>
<p><strong>Given.</strong> A useless "day identifier" feature with 14 distinct values, one per row,
added to the weather data.</p>
<p><strong>Find.</strong> Its information gain and gain ratio, and a comparison with outlook.</p>
<p><strong>Formula.</strong> $\mathrm{GainRatio}=\mathrm{IG}/\mathrm{SplitInfo}$.</p>
<p><strong>Step 1 (information gain of the identifier).</strong> Every branch is a single example, so
every child entropy is $0$ and $H(Y\mid\text{split})=0$. Hence
$\mathrm{IG}=0.9403-0=0.9403$ — the maximum possible, from a feature that carries no information
whatsoever.</p>
<p><strong>Step 2 (split information).</strong> Fourteen branches of size $1$:
$\mathrm{SplitInfo}=-\sum_{v=1}^{14}\frac{1}{14}\log_2\frac{1}{14}=\log_2 14=3.8074$.</p>
<p><strong>Step 3 (gain ratio).</strong> $0.9403/3.8074=0.2470$.</p>
<p><strong>Step 4 (compare with outlook).</strong> Outlook has $\mathrm{IG}=0.2467$ and gain ratio
$0.1564$.</p>
<p><strong>Step 5 (interpretation).</strong> The denominator reduced the identifier's score from
$0.9403$ to $0.2470$ — a factor of nearly four — but it is still slightly <em>higher</em> than
outlook's $0.1564$. Gain ratio therefore mitigates the many-valued bias; it does not eliminate it.
This is exactly why C4.5 does not use gain ratio alone: it first computes the average gain over all
features (here $(0.2467+0.0292+0.1518+0.0481)/4=0.1190$ for the real features) and only considers
features whose gain exceeds that average, and why practical systems drop unique identifiers before
training.</p>
<p><strong>Answer.</strong> $\mathrm{IG}=0.9403$, $\mathrm{SplitInfo}=3.8074$, gain ratio
$=0.2470$, versus outlook's gain ratio $0.1564$. The lesson is that no single impurity criterion is
safe on its own; the split search must be paired with a cardinality correction and with sensible
feature preparation.</p>
<p class="p-note"><strong>Common mistake.</strong> Believing that gain ratio always removes the
many-valued bias. It reweights, and a fully random high-cardinality feature can still win; the extra
average-gain filter and feature screening are part of the fix.</p>
</div>

<div class="problem">
<p class="p-title">Problem 4 (advanced) — regression tree split by variance reduction</p>
<p><strong>Given.</strong> Six examples with target values $y=(1,2,3,10,11,12)$ in the given order,
and a candidate threshold that splits them into the first three and the last three.</p>
<p><strong>Find.</strong> The parent variance, the weighted child variance and the variance
reduction; confirm that no other threshold does better.</p>
<p><strong>Formula.</strong>
$\Delta=\mathrm{Var}(S)-\big[\frac{n_L}{n}\mathrm{Var}(S_L)+\frac{n_R}{n}\mathrm{Var}(S_R)\big]$.</p>
<p><strong>Step 1 (parent mean and variance).</strong>
$\bar{y}=(1+2+3+10+11+12)/6=39/6=6.5$. Squared deviations: $(-5.5)^2=30.25$,
$(-4.5)^2=20.25$, $(-3.5)^2=12.25$, $(3.5)^2=12.25$, $(4.5)^2=20.25$, $(5.5)^2=30.25$. Sum
$=125.5$, so $\mathrm{Var}(S)=125.5/6=20.9167$.</p>
<p><strong>Step 2 (left child).</strong> Mean $=(1+2+3)/3=2$. Deviations $-1,0,1$, squares $1,0,1$,
sum $2$, so $\mathrm{Var}(S_L)=2/3=0.6667$.</p>
<p><strong>Step 3 (right child).</strong> Mean $=(10+11+12)/3=11$. Deviations $-1,0,1$, same sum, so
$\mathrm{Var}(S_R)=2/3=0.6667$.</p>
<p><strong>Step 4 (weighted child variance).</strong>
$\frac{3}{6}(0.6667)+\frac{3}{6}(0.6667)=0.5(0.6667)+0.5(0.6667)=0.6667$.</p>
<p><strong>Step 5 (reduction).</strong> $\Delta=20.9167-0.6667=20.25$.</p>
<p><strong>Step 6 (is any other threshold better?).</strong> Any split that keeps the group
$\{1,2,3\}$ together and the group $\{10,11,12\}$ together gives zero within-group variance apart
from the $2/3$ from the odd group size; a split of $\{1,2\}$ versus $\{3,10,11,12\}$ leaves the right
child with mean $9$ and variance $((3-9)^2+(10-9)^2+(11-9)^2+(12-9)^2)/4=(36+1+4+9)/4=50/4=12.5$,
weighted $=\frac{2}{6}(0.25)+\frac{4}{6}(12.5)=0.0833+8.3333=8.4167$, giving $\Delta=12.5$ — much
worse. The threshold between $3$ and $10$ is optimal.</p>
<p><strong>Answer.</strong> Parent variance $20.9167$, weighted child variance $0.6667$, variance
reduction $20.25$; the tree splits between $3$ and $10$ and stores the leaf means $2$ and $11$.</p>
<p class="p-note"><strong>Common mistake.</strong> Comparing unweighted child variances. An
unweighted average lets a leaf with one example dominate the criterion; the weights $n_L/n$ and
$n_R/n$ are mandatory.</p>
</div>

<h2>Python Implementation</h2>
<p>A from-scratch entropy-based tree for categorical features, implementing exactly the recursion and
the information-gain rule derived above.</p>
<pre><code class="lang-python">import numpy as np
from collections import Counter

def entropy(y):
    n = len(y)
    if n == 0:
        return 0.0
    probs = np.array(list(Counter(y).values())) / n
    return float(-(probs * np.log2(probs)).sum())

def information_gain(y, mask):
    """mask = boolean array: True goes left."""
    yl, yr = y[mask], y[~mask]
    n = len(y)
    if len(yl) == 0 or len(yr) == 0:
        return 0.0
    return entropy(y) - (len(yl) / n) * entropy(yl) - (len(yr) / n) * entropy(yr)

class TreeNode:
    def __init__(self, feature=None, threshold=None, left=None, right=None,
                 prediction=None, gain=0.0):
        self.feature, self.threshold = feature, threshold
        self.left, self.right = left, right
        self.prediction, self.gain = prediction, gain
    def is_leaf(self):
        return self.prediction is not None

class EntropyTree:
    """Binary CART-style tree using entropy; numeric thresholds only."""
    def __init__(self, max_depth=4, min_samples=2):
        self.max_depth, self.min_samples = max_depth, min_samples
    def fit(self, X, y):
        self.root = self._grow(X, y, depth=0)
        return self
    def _grow(self, X, y, depth):
        if (depth >= self.max_depth or len(y) &lt; self.min_samples
                or entropy(y) == 0.0):
            return TreeNode(prediction=Counter(y).most_common(1)[0][0])
        best = (0.0, None, None)
        n, d = X.shape
        for j in range(d):
            for t in np.unique(X[:, j])[:-1]:      # candidate thresholds
                mask = X[:, j] &lt;= t
                g = information_gain(y, mask)
                if g &gt; best[0]:
                    best = (g, j, t)
        g, j, t = best
        if g &lt;= 1e-12:
            return TreeNode(prediction=Counter(y).most_common(1)[0][0])
        mask = X[:, j] &lt;= t
        return TreeNode(feature=j, threshold=t, gain=g,
                        left=self._grow(X[mask], y[mask], depth + 1),
                        right=self._grow(X[~mask], y[~mask], depth + 1))
    def predict_one(self, x, node=None):
        node = node or self.root
        while not node.is_leaf():
            node = node.left if x[node.feature] &lt;= node.threshold else node.right
        return node.prediction
    def predict(self, X):
        return np.array([self.predict_one(x) for x in X])

rng = np.random.default_rng(0)
X = np.vstack([rng.normal([0, 0], 1, size=(60, 2)),
               rng.normal([3, 3], 1, size=(60, 2))])
y = np.array([0] * 60 + [1] * 60)

tree = EntropyTree(max_depth=3).fit(X, y)
print("root split feature", tree.root.feature,
      "threshold", round(tree.root.threshold, 3),
      "gain", round(tree.root.gain, 4))
print("train accuracy", round((tree.predict(X) == y).mean(), 4))
print("parent entropy", round(entropy(y), 4))</code></pre>
<p><code>entropy</code> is the $-p\log_2 p$ sum; <code>information_gain</code> implements
$H(S)-\frac{n_L}{n}H(S_L)-\frac{n_R}{n}H(S_R)$ and returns zero for degenerate splits.
<code>_grow</code> searches every feature and every candidate threshold, keeps the best gain, and
recurses; <code>predict_one</code> walks the tree with the same comparison used during training. The
parent entropy is exactly $1.0$ bit because the two classes are balanced, while the root gain comes
out near $0.69$ rather than the full bit: an axis-aligned threshold on one feature cannot perfectly
separate two diagonal Gaussian blobs, which is exactly the structural limitation of a tree. Expect
training accuracy near $0.98$ with <code>max_depth=3</code>, and a root threshold somewhere between
$1$ and $2$ on either feature — the tree has no strong preference between the two, which is the
instability that ensembles address.</p>

<pre><code class="lang-python">import numpy as np
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor, export_text
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.metrics import accuracy_score

X, y = load_iris(return_X_y=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3,
                                      stratify=y, random_state=0)

for crit in ["gini", "entropy"]:
    t = DecisionTreeClassifier(criterion=crit, random_state=0).fit(Xtr, ytr)
    print(crit, "train", round(accuracy_score(ytr, t.predict(Xtr)), 3),
          "test", round(accuracy_score(yte, t.predict(Xte)), 3),
          "leaves", t.get_n_leaves(), "depth", t.get_depth())

# pre-pruning grid
grid = GridSearchCV(DecisionTreeClassifier(random_state=0),
                    {"max_depth": [2, 3, 4, None],
                     "min_samples_leaf": [1, 3, 5]},
                    cv=5).fit(Xtr, ytr)
print("best params", grid.best_params_, "cv", round(grid.best_score_, 3))

# post-pruning by cost complexity
path = DecisionTreeClassifier(random_state=0).cost_complexity_pruning_path(Xtr, ytr)
print("ccp_alpha candidates (first 5)", np.round(path.ccp_alphas[:5], 5))
pruned = DecisionTreeClassifier(ccp_alpha=path.ccp_alphas[1],
                               random_state=0).fit(Xtr, ytr)
print("pruned leaves", pruned.get_n_leaves(),
      "test accuracy", round(accuracy_score(yte, pruned.predict(Xte)), 3))
print(export_text(pruned, feature_names=["sepal_len", "sepal_wid",
                                        "petal_len", "petal_wid"]))

# regression tree: variance reduction, piecewise-constant output
rng = np.random.default_rng(0)
Xr = np.sort(rng.uniform(0, 10, 200)).reshape(-1, 1)
yr = np.sin(Xr).ravel() + rng.normal(0, 0.2, 200)
reg = DecisionTreeRegressor(max_depth=3, random_state=0).fit(Xr, yr)
print("regression tree leaves:", reg.get_n_leaves(),
      "train R2:", round(reg.score(Xr, yr), 3))
print("first leaf values:", np.round(reg.tree_.value[:4].ravel(), 3))</code></pre>
<p>The unpruned tree reaches training accuracy $1.0$ while test accuracy is lower — the classic
overfitting signature — and <code>get_n_leaves</code> shows how many regions it created. The grid
search confirms that <code>max_depth</code> and <code>min_samples_leaf</code> trade bias for variance.
<code>cost_complexity_pruning_path</code> returns the nested sequence of $\alpha$ values described
above, and refitting with the second of them gives a smaller tree with the same test accuracy —
pruning that costs nothing, which is exactly what a good complexity parameter should do. A larger
$\alpha$ from the same path collapses the tree to two leaves and destroys the accuracy, so the
sequence must be searched rather than guessed. <code>export_text</code> prints the rules, which is the
practical reason to use a tree at all. The regression block shows the piecewise-constant
output: <code>tree_.value</code> holds the leaf means, and increasing <code>max_depth</code> fits the
sine curve with more steps.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Algorithm</th><th>Criterion</th><th>Splits</th><th>Handles numeric</th><th>Pruning</th><th>Notes</th></tr></thead><tbody>
<tr><td>ID3</td><td>Information gain (entropy)</td><td>Multiway on categorical features</td><td>No</td><td>None</td><td>Biased to many-valued features; historical</td></tr>
<tr><td>C4.5</td><td>Gain ratio</td><td>Multiway, binary for numeric</td><td>Yes</td><td>Error-based post-pruning</td><td>Handles missing values and continuous features</td></tr>
<tr><td>CART</td><td>Gini (classification), variance (regression)</td><td>Strictly binary</td><td>Yes</td><td>Cost-complexity pruning</td><td>The basis of scikit-learn's implementation</td></tr>
<tr><td>Random forest</td><td>Gini or variance on random subsets</td><td>Binary</td><td>Yes</td><td>Via tree depth</td><td>Averages many trees; much lower variance</td></tr>
<tr><td>Gradient boosting</td><td>Any differentiable loss, fitted by residuals</td><td>Binary</td><td>Yes</td><td>Shrinkage plus early stopping</td><td>Usually the strongest tabular model</td></tr>
</tbody></table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<ul>
<li><strong>Why is information gain biased?</strong> A feature with many distinct values can split the
data into many small, nearly pure nodes, so the weighted child entropy is low regardless of whether
the feature is informative.</li>
<li><strong>What does entropy of 0 mean?</strong> The node is pure: every example in it has the same
label, so no further question can reduce uncertainty.</li>
<li><strong>What is the maximum entropy for $C$ classes?</strong> $\log_2 C$ bits, attained when all
classes are equally frequent.</li>
<li><strong>Why is a decision tree called a piecewise-constant model?</strong> Every leaf predicts a
single constant (a class or a mean), so the fitted function is constant within each region and jumps
at the boundaries.</li>
<li><strong>Difference between pre-pruning and post-pruning?</strong> Pre-pruning stops growth early
using depth or size limits; post-pruning grows the full tree and then removes subtrees that do not
improve validation or cost-complexity risk.</li>
<li><strong>Why do trees not need feature scaling?</strong> Splits compare a single feature against a
threshold, so monotone rescaling of a feature changes the threshold but not the partition.</li>
</ul>
<h3>Long-answer questions (outline)</h3>
<ul>
<li><em>"Derive information gain and explain how a decision tree chooses its root."</em> Outline:
entropy definition and its maximum; conditional entropy of the split; information gain formula; the
14-day worked example; the greedy recursion; the many-valued bias and gain ratio.</li>
<li><em>"Explain pruning and its relation to regularisation."</em> Outline: overfitting in fully grown
trees; pre- versus post-pruning; cost-complexity risk $R+\alpha|T|$; weakest-link sequence; choosing
$\alpha$ by cross-validation; the analogy with an $\ell_0$ penalty.</li>
<li><em>"How does a regression tree differ from a classification tree?"</em> Outline: leaf value is a
mean rather than a class; the criterion is variance reduction; the derivation that the optimal
constant is the mean; piecewise-constant output and the inability to extrapolate.</li>
</ul>
<h3>Derivation-based questions</h3>
<ul>
<li>Show that binary entropy is maximised at $p=1/2$ by differentiating and checking the second
derivative.</li>
<li>Show that the best constant prediction for a leaf under squared error is the leaf mean.</li>
<li>Show that the variance-reduction criterion equals the between-group sum of squares divided by
$n$.</li>
<li>Derive the threshold $\alpha=\frac{R(t)-R(T_t)}{|T_t|-1}$ at which a subtree is pruned.</li>
</ul>
<h3>Common misconceptions</h3>
<ul>
<li>"A deeper tree is a better tree." Beyond a point it memorises noise; the test error rises while
training error falls.</li>
<li>"Information gain and Gini always pick different splits." They usually agree; disagreements are
rare and small.</li>
<li>"Trees can extrapolate." They cannot: predictions are always within the range of observed leaf
values.</li>
<li>"A tree is stable because it is simple to read." It is one of the least stable models; small data
changes alter the root.</li>
<li>"Gain ratio always fixes the many-valued bias." It reduces it; a random identifier can still
score highly, as Problem 3 shows.</li>
</ul>
`,
  quiz: [
    {
      q: "Entropy of a node with 3 positives and 3 negatives, in bits, is:",
      options: ["0", "0.5", "1", "3"],
      answer: 2,
      explain: "Proportions are 0.5 and 0.5, so H = -0.5*log2(0.5) - 0.5*log2(0.5) = 0.5 + 0.5 = 1 bit, the maximum for two classes. Zero would mean purity.",
      level: "basic"
    },
    {
      q: "Information gain of a split is computed as:",
      options: ["Parent impurity plus weighted child impurity", "Parent impurity minus the size-weighted average child impurity", "The average of the child impurities", "The largest child impurity"],
      answer: 1,
      explain: "IG = H(parent) - sum over children of (n_child/n) * H(child). Adding instead of subtracting would reward impure children, and an unweighted average ignores branch sizes.",
      level: "basic"
    },
    {
      q: "Which statement about the three impurity criteria is correct?",
      options: ["Misclassification error is strictly concave, so it is preferred by CART", "Gini and entropy are strictly concave; misclassification error is not, making it less sensitive to changes in class proportions", "All three are identical functions", "Entropy is used by CART and Gini by ID3"],
      answer: 1,
      explain: "Gini and entropy are strictly concave and respond to every change in class proportions, whereas the piecewise-linear misclassification error can stay flat across many candidate splits. CART uses Gini; ID3 uses entropy.",
      level: "intermediate"
    },
    {
      q: "The leaf prediction of a regression tree trained with squared error is:",
      options: ["The median of the targets in the leaf", "The mean of the targets in the leaf", "The most frequent target value", "The midpoint of the leaf's feature range"],
      answer: 1,
      explain: "Differentiating the sum of squared errors with respect to the constant gives -2*sum(y - c) = 0, so c is the mean. The median minimises absolute error, and the mode minimises 0-1 loss.",
      level: "intermediate"
    },
    {
      q: "Cost-complexity pruning minimises:",
      options: ["$R(T)$ alone", "$R(T)+\\alpha|T|$ where $|T|$ is the number of leaves", "$|T|$ alone", "$\\alpha R(T)$"],
      answer: 1,
      explain: "The criterion penalises both the empirical risk R(T) and the number of leaves, with alpha controlling the trade-off. Increasing alpha collapses subtrees, producing a nested sequence of trees chosen by cross-validation.",
      level: "advanced"
    },
    {
      q: "Why is information gain biased towards features with many distinct values?",
      options: ["Because such features have larger entropies", "Because they can create many small nearly pure children, lowering the weighted child entropy even when uninformative", "Because log2 of a large number is large", "Because they are always numeric"],
      answer: 1,
      explain: "A unique identifier splits into singleton pure nodes with zero child entropy, giving maximum gain from no information. Gain ratio divides by the split's own entropy to reduce this bias.",
      level: "advanced"
    },
    {
      q: "Building a tree by sorting each feature at every node costs approximately:",
      options: ["$O(nd)$", "$O(d\\,n\\log^{2}n)$ for a balanced tree, reducible to $O(d\\,n\\log n)$ with pre-sorting", "$O(2^{d})$", "$O(n^{2}d)$ always"],
      answer: 1,
      explain: "Each node sorts its d features in O(d n log n); a balanced tree has O(log n) levels, giving O(d n log^2 n). Pre-sorting or histogram binning removes one log factor. Exponential cost would apply only to exhaustive partition search.",
      level: "advanced"
    }
  ],
  formulas: [
    { name: "Entropy", tex: "H(S)=-\\sum_{k=1}^{C}p_k\\log_2 p_k", vars: "p_k = fraction of class k in node S, C = number of classes", when: "Impurity criterion for classification trees (ID3, C4.5); also a feature-selection score.", topic: "m2-09" },
    { name: "Information gain", tex: "\\mathrm{IG}(S)=\\ H(S)-\\sum_{v}\\frac{|S_v|}{|S|}H(S_v)", vars: "S_v = child node for branch v, |S| = node size", when: "Choosing the split at each node; equals the mutual information between label and branch.", topic: "m2-09" },
    { name: "Gain ratio", tex: "\\mathrm{GainRatio}=\\frac{\\mathrm{IG}}{-\\sum_v\\frac{|S_v|}{|S|}\\log_2\\frac{|S_v|}{|S|}}", vars: "denominator = split information (entropy of branch sizes)", when: "C4.5; corrects the many-valued bias of information gain.", topic: "m2-09" },
    { name: "Variance reduction for a regression tree", tex: "\\Delta=\\mathrm{Var}(S)-\\Big[\\frac{n_L}{n}\\mathrm{Var}(S_L)+\\frac{n_R}{n}\\mathrm{Var}(S_R)\\Big]", vars: "n_L, n_R = child sizes, Var = population variance of the targets", when: "Choosing splits in a regression tree trained with squared error.", topic: "m2-09" },
    { name: "Cost-complexity pruning", tex: "R_{\\alpha}(T)=R(T)+\\alpha|T|", vars: "R = empirical risk, |T| = number of leaves, alpha = complexity parameter", when: "Post-pruning; choose alpha by cross-validation (ccp_alpha in scikit-learn).", topic: "m2-09" }
  ]
},
{
  id: "m2-10",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Gini Index Classifier",
  subtitle: "Gini impurity, Gini gain and how it compares with entropy and misclassification error",
  order: 10,
  summary: "The Gini index measures the probability that a randomly drawn example would be mislabelled; CART minimises the weighted child Gini at every split.",
  tags: ["gini index", "gini impurity", "gini gain", "CART", "impurity", "split selection"],
  viz: "tree-split",
  body: String.raw`
<p class="lead">The Gini index is the impurity measure that CART uses to grow classification trees.
It asks a simple question of every candidate split: if I picked a random example from this group and
labelled it by drawing a label at random from the group's class distribution, how often would I be
wrong? The split that makes that number smallest wins.</p>

<h2>Conceptual Foundation</h2>
<h3>Definition</h3>
<p>For a node $S$ containing $C$ classes with proportions $p_1,\dots,p_C$, the Gini index is</p>
$$G(S)=1-\sum_{k=1}^{C}p_k^{2}=\sum_{k=1}^{C}p_k(1-p_k)$$
<p>It is zero when the node is pure ($p_k=1$ for some $k$) and largest when the classes are equally
mixed. Unlike entropy it needs no logarithm, only multiplications and a subtraction, which is why it
is the default criterion in most tree implementations.</p>

<h3>Probabilistic meaning: two ways to read the same formula</h3>
<p><strong>Reading 1 — random labelling.</strong> Pick an example at random from the node and guess
its class by drawing a label from the node's class distribution. The guess is right with probability
$\sum_k p_k^{2}$, so the expected error of this randomised guesser is $1-\sum_k p_k^{2}$, which is
exactly $G(S)$.</p>
<p><strong>Reading 2 — two random draws.</strong> Draw two examples independently, with replacement.
The probability that they carry different labels is</p>
$$\Pr(\text{different})=\sum_{k}\sum_{j\neq k}p_k p_j=\sum_k p_k(1-p_k)=1-\sum_k p_k^{2}=G(S)$$
<p>because $\sum_j p_j=1$ so $\sum_{j\ne k}p_j=1-p_k$. The two readings give the same number, which is
why the Gini index is sometimes called the Gini diversity index: it measures how diverse (mixed) a
node is.</p>

<div class="callout tip"><p class="c-title">Intuition</p><p>A pure node has diversity $0$ — every pair
of draws matches. A 50/50 node has diversity $0.5$ — half of all random pairs disagree. Gini is a
measure of disagreement inside the node, and a good split minimises the disagreement of the parts.</p></div>

<h3>Why a tree uses it</h3>
<p>Growing a tree means choosing, at each node, the split that leaves the children as pure as
possible. Any impurity function that is zero at purity and maximal at uniformity will do; the Gini
index is one such function, and it has three practical virtues: it is cheap (no logarithms), it is
strictly concave (so it responds to every change in class proportions, unlike misclassification
error), and it is bounded, which makes the numbers comparable across nodes of different sizes.</p>

<h3>Key terminology</h3>
<ul>
<li><strong>Impurity</strong> — a scalar measuring how mixed a node is; zero at purity.</li>
<li><strong>Gini gain</strong> — parent Gini minus the size-weighted child Gini.</li>
<li><strong>Weighted impurity</strong> — $\sum_v\frac{n_v}{n}G(S_v)$, the impurity of the children
averaged by their share of the data.</li>
<li><strong>Candidate split</strong> — one feature and one threshold (numeric) or one partition
(categorical).</li>
<li><strong>Best split</strong> — the candidate with the largest Gini gain at that node.</li>
<li><strong>Normalised Gini</strong> — $G/(1-1/C)$, which rescales the index to $[0,1]$ for
comparison across problems with different $C$.</li>
</ul>

<h3>Real-world use</h3>
<p>Gini is the default <code>criterion</code> of scikit-learn's <code>DecisionTreeClassifier</code>
and of <code>RandomForestClassifier</code> and the gradient-boosting implementations, so it sits
inside most production tabular models. It is also used directly for credit-scorecard rule generation,
churn segmentation and defect triage, where a short rule list derived from the top Gini splits is
presented to a human reviewer.</p>

<h3>A concrete example</h3>
<p>In the 14-day weather data (9 yes, 5 no) the root has Gini
$1-(9/14)^2-(5/14)^2=1-81/196-25/196=90/196=0.4592$. Splitting on outlook gives children with Gini
$0.48$, $0$ and $0.48$, weighted to $0.3429$, a gain of $0.1163$. Splitting on humidity gives
children with Gini $0.4898$ and $0.2449$, weighted to $0.3673$, a gain of $0.0918$. Outlook wins,
and the arithmetic for both candidates is set out in full in Problem 2.</p>

<h3>Connections</h3>
<p>Gini is one of a family of impurity criteria alongside entropy (ID3, C4.5) and misclassification
error. The same impurity-reduction idea appears in feature selection (Gini importance, mean decrease
in impurity) and in the Gini coefficient of economics, which is a rescaled version of the same
quantity. Because the criterion only orders candidate splits, any strictly concave impurity gives a
similar tree; the differences are in cost and in small-sample behaviour.</p>

<h2>Mathematical Foundation</h2>
<h3>Notation</h3>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$S$</td><td>node (set of examples), $|S|=n$</td></tr>
<tr><td>$p_k$</td><td>proportion of class $k$ in $S$</td></tr>
<tr><td>$C$</td><td>number of classes</td></tr>
<tr><td>$S_L,S_R$</td><td>children of a binary split</td></tr>
<tr><td>$G(S)$</td><td>Gini index of node $S$</td></tr>
<tr><td>$n_{kv}$</td><td>count of class $k$ in child $v$</td></tr>
</tbody></table>

<h3>Derivation of the Gini index</h3>
<p>Start from the randomised-guesser argument. A guesser that draws its label from the node's
distribution answers $k$ with probability $p_k$ and is wrong on that occasion with probability
$1-p_k$. Summing over the class it guessed:</p>
$$\mathbb{E}[\text{error}]=\sum_{k=1}^{C}p_k\,(1-p_k)=\sum_k p_k-\sum_k p_k^{2}=1-\sum_{k=1}^{C}p_k^{2}$$
<p>since $\sum_k p_k=1$. The equality with the two-draws probability follows from the same algebra:</p>
$$\sum_{k}\sum_{j\neq k}p_kp_j=\sum_k p_k\sum_{j\neq k}p_j=\sum_k p_k(1-p_k)$$
<p>Both expressions are the same function; the first is the one implemented, the second is the one
that explains the name.</p>

<h3>The binary case</h3>
<p>With $p_1=p$ and $p_2=1-p$,</p>
$$G(p)=1-p^{2}-(1-p)^{2}=1-p^{2}-(1-2p+p^{2})=2p-2p^{2}=2p(1-p)$$
<p>Differentiating, $G'(p)=2-4p$, which vanishes at $p=1/2$; $G''=-4<0$, so this is a maximum with
$G(1/2)=2\cdot\frac12\cdot\frac12=0.5$. So for two classes the Gini index lies in $[0,0.5]$.</p>

<h3>The multiclass case</h3>
<p>For $C$ classes the maximum is at the uniform distribution $p_k=1/C$:</p>
$$G_{\max}=1-\sum_{k=1}^{C}\frac{1}{C^{2}}=1-\frac{C}{C^{2}}=1-\frac{1}{C}=\frac{C-1}{C}$$
<p>so $C=2$ gives $0.5$, $C=3$ gives $0.667$, $C=10$ gives $0.9$. This is why raw Gini values are
not comparable across problems with different $C$; the normalised form
$G/(1-1/C)$ maps every problem to $[0,1]$.</p>

<h3>Weighted impurity and Gini gain</h3>
<p>A split sends fractions $n_L/n$ and $n_R/n$ of the node into two children. The impurity after the
split is the weighted average</p>
$$G(S\mid\text{split})=\frac{n_L}{n}G(S_L)+\frac{n_R}{n}G(S_R)$$
<p>and the <strong>Gini gain</strong> is the reduction</p>
$$\Delta G=G(S)-\Big[\frac{n_L}{n}G(S_L)+\frac{n_R}{n}G(S_R)\Big]$$
<p>Because each child Gini is non-negative and at most $G_{\max}$, the gain lies in
$[0,G(S)]$. The weights matter: without them a split that isolates a single example into a pure leaf
would look perfect.</p>

<h3>Why the weights must be the sample shares</h3>
<p>The impurity of a split is the expected impurity of the node you land in. If you pick a random
example from $S$ and follow the split, you land in the left child with probability $n_L/n$ and in the
right with probability $n_R/n$. The expected impurity is therefore exactly the weighted average, and
the expected reduction is the gain. Any other weighting would not be an expectation of anything.</p>

<h3>Relation to entropy and to misclassification error</h3>
<p>All three are of the form $1-\sum_k f(p_k)$ for a concave $f$: $f(p)=p^{2}$ gives Gini,
$f(p)=p\log_2 p$ scaled gives entropy, and $f(p)=\max$ indicator gives misclassification error. Two
consequences follow from concavity.</p>
<ul>
<li><strong>Gini and entropy are strictly concave</strong>, so any transfer of mass from a large class
to a small one strictly decreases them. They therefore distinguish between all candidate splits.</li>
<li><strong>Misclassification error is only concave, not strictly</strong>: it depends only on the
largest $p_k$. If the majority class is unchanged, moving mass among the minority classes does not
change it at all, so many distinct splits receive the identical score of zero gain. This is the
formal reason CART and C4.5 do not use misclassification error as a splitting criterion.</li>
</ul>
<p>Between Gini and entropy, the practical differences are small. Entropy's logarithm makes it more
sensitive near purity (it grows without bound in derivative as $p\to1$), so it slightly prefers splits
that create very pure nodes; Gini is more balanced across the mid-range and much cheaper to compute.
Comparative studies of the two criteria generally find little difference in final accuracy.</p>

<h3>Gini importance</h3>
<p>Summing the weighted Gini decrease of every split that uses feature $j$, over all nodes of a tree,
gives that feature's <strong>mean decrease in impurity</strong>:</p>
$$\mathrm{MDI}(j)=\sum_{t:\ \text{split on }j}\frac{n_t}{n}\,\Delta G_t$$
<p>normalised so the values sum to one. It is the default feature importance of scikit-learn. It is
biased towards high-cardinality and continuous features, because they offer more candidate splits and
therefore more opportunities to reduce impurity, so it should be read alongside permutation
importance.</p>

<h3>Assumptions and limitations</h3>
<ul>
<li>Gini assumes a nominal label: it is invariant to any relabelling of the classes.</li>
<li>It ignores the magnitude of errors — all misclassifications count equally.</li>
<li>It is a <em>local</em> criterion: minimising it at each node does not minimise it globally.</li>
<li>It favours features with many distinct values when used as a split criterion without a
cardinality correction.</li>
<li>It is undefined for empty nodes and gives no guidance when two splits tie exactly.</li>
<li>Computed on a small node it is a noisy estimate, which is why minimum-samples-per-leaf settings
exist.</li>
</ul>

<h2>Algorithm and Working</h2>
<div class="steps"><ol>
<li>Compute the class counts at the node and its Gini index $G(S)$.</li>
<li>For each feature, enumerate candidate splits: midpoints between consecutive sorted values for
numeric features; binary partitions for categorical features (CART is strictly binary).</li>
<li>For each candidate, count the classes in each child, compute $G(S_L)$ and $G(S_R)$, then the
weighted impurity and the gain $\Delta G$.</li>
<li>Select the candidate with the largest $\Delta G$; break ties by a fixed rule (lowest feature
index) so the tree is reproducible.</li>
<li>If $\Delta G$ is zero or below a threshold, or a stopping rule fires, make the node a leaf with
the majority class.</li>
<li>Otherwise partition the data and recurse on both children.</li>
<li>Accumulate $\frac{n_t}{n}\Delta G_t$ per feature to obtain the impurity-based
importances.</li>
</ol></div>

<pre><code class="lang-text">FUNCTION gini(counts)                      # counts[k] = number of class k
  n &lt;- sum(counts)
  IF n == 0 THEN RETURN 0
  RETURN 1 - sum( (counts[k]/n)^2 for k )

PROCEDURE best_gini_split(S)
  best_gain &lt;- 0 ; best &lt;- NONE
  parent &lt;- gini(class_counts(S))
  FOR each feature j
      FOR each candidate threshold t
          S_L &lt;- {x in S : x_j &lt;= t} ; S_R &lt;- S minus S_L
          IF S_L empty OR S_R empty THEN CONTINUE
          w &lt;- (|S_L|/|S|) * gini(class_counts(S_L))
             + (|S_R|/|S|) * gini(class_counts(S_R))
          gain &lt;- parent - w
          IF gain &gt; best_gain THEN best_gain &lt;- gain ; best &lt;- (j, t)
      END FOR
  END FOR
  RETURN (best, best_gain)
END PROCEDURE</code></pre>

<p><strong>Complexity.</strong> Computing Gini from counts is $O(C)$; counting the classes of a
candidate split costs $O(n)$ naively or $O(1)$ if the classes are accumulated incrementally while
scanning the sorted feature. The standard implementation sorts each feature once per node,
$O(d\,n\log n)$, then sweeps left to right maintaining running counts, so the whole node costs
$O(d\,n\log n)$ and a balanced tree costs $O(d\,n\log^{2}n)$ overall. Gini's advantage over entropy is
the constant factor: no logarithms in the inner loop, which matters when the split search runs
millions of times in a forest.</p>
<p><strong>Hyperparameters.</strong> <code>criterion="gini"</code>, <code>max_depth</code>,
<code>min_samples_split</code>, <code>min_samples_leaf</code> (the most effective control on noisy
Gini estimates), <code>max_features</code>, and <code>ccp_alpha</code> for pruning.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Cheap: only multiplications and additions, no logarithms.</li>
<li>Bounded and interpretable: $[0,1-1/C]$, with a clear probabilistic reading.</li>
<li>Strictly concave, so it discriminates between all candidate splits, unlike misclassification
error.</li>
<li>No parameters to tune and no distributional assumptions.</li>
<li>Works for any number of classes without modification.</li>
<li>Produces the impurity-based feature importances that practitioners rely on for screening.</li>
</ul>
<h3>Disadvantages and limitations</h3>
<ul>
<li>Local and greedy: a good Gini gain now can prevent a much better split later.</li>
<li>Biased towards features with many distinct values and towards continuous features.</li>
<li>Blind to the cost of different errors; it treats all mistakes as equal.</li>
<li>Estimates from small nodes are noisy, encouraging splits that do not generalise.</li>
<li>Very close in behaviour to entropy, so switching criteria rarely fixes a modelling
problem.</li>
<li>Impurity-based importances can mislead when features are correlated: the credit is split
arbitrarily between them.</li>
</ul>
<h3>When to use it</h3>
<p>Use Gini as the default criterion for classification trees, forests and boosted trees; switch to
entropy only if cross-validation shows a consistent gain, which is uncommon. Use misclassification
error for <em>evaluating</em> a finished tree, never for growing one. If interpretability and a small
tree matter more than raw accuracy, prefer a pruned Gini tree over an unpruned one.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — Gini of individual nodes</p>
<p><strong>Given.</strong> Five nodes with class counts: A $(9,5)$, B $(4,0)$, C $(2,3)$, D $(6,1)$,
E $(5,3,2)$ with three classes.</p>
<p><strong>Find.</strong> The Gini index of each, and the maximum possible value in each case.</p>
<p><strong>Formula.</strong> $G=1-\sum_k p_k^{2}$; binary maximum $0.5$; $C$-class maximum
$1-1/C$.</p>
<p><strong>Step 1 (node A, $n=14$).</strong> $p=(9/14,5/14)=(0.6429,0.3571)$.
$p_1^2=0.4133$, $p_2^2=0.1276$, sum $0.5408$, so $G=1-0.5408=0.4592$. In exact fractions:
$1-\frac{81}{196}-\frac{25}{196}=\frac{196-106}{196}=\frac{90}{196}=0.4592$ ✓.</p>
<p><strong>Step 2 (node B, $n=4$).</strong> $p=(1,0)$; $1-1-0=0$ — pure.</p>
<p><strong>Step 3 (node C, $n=5$).</strong> $p=(0.4,0.6)$; $0.16+0.36=0.52$; $G=0.48$. Check with
$2p(1-p)=2(0.4)(0.6)=0.48$ ✓.</p>
<p><strong>Step 4 (node D, $n=7$).</strong> $p=(0.8571,0.1429)$; $0.7347+0.0204=0.7551$;
$G=0.2449$. Exact: $1-\frac{36}{49}-\frac{1}{49}=\frac{12}{49}=0.2449$ ✓.</p>
<p><strong>Step 5 (node E, $n=10$, three classes).</strong> $p=(0.5,0.3,0.2)$;
$0.25+0.09+0.04=0.38$; $G=0.62$.</p>
<p><strong>Step 6 (maxima).</strong> For A, C, D (two classes) the maximum is $0.5$; for E (three
classes) it is $1-1/3=0.6667$.</p>
<p><strong>Answer.</strong> $0.4592$, $0$, $0.48$, $0.2449$, $0.62$. Node C at $0.48$ is almost
maximally impure for a two-class problem; node E at $0.62$ is impure but still $0.047$ short of the
three-class maximum.</p>
<p class="p-note"><strong>Common mistake.</strong> Comparing Gini values across problems with
different numbers of classes. $0.62$ looks worse than the binary maximum $0.5$ only because the scale
is different; normalise by $1-1/C$ before comparing.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — evaluating two candidate splits</p>
<p><strong>Given.</strong> The 14-day weather data (9 yes, 5 no) and two candidate splits:</p>
<table class="tbl"><thead><tr><th>split</th><th>branches (yes, no)</th><th>branch size</th></tr></thead><tbody>
<tr><td>outlook</td><td>sunny (2,3), overcast (4,0), rain (3,2)</td><td>5, 4, 5</td></tr>
<tr><td>humidity</td><td>high (3,4), normal (6,1)</td><td>7, 7</td></tr>
</tbody></table>
<p><strong>Find.</strong> The weighted Gini impurity after each split, the Gini gain, and which split
should be chosen.</p>
<p><strong>Formula.</strong>
$\Delta G=G(S)-\sum_v\frac{n_v}{n}G(S_v)$.</p>
<p><strong>Step 1 (parent).</strong> $G(S)=1-(9/14)^2-(5/14)^2=0.4592$.</p>
<p><strong>Step 2 (outlook children).</strong>
sunny $(2,3)$: $1-(0.4)^2-(0.6)^2=1-0.16-0.36=0.48$.
overcast $(4,0)$: $1-1-0=0$.
rain $(3,2)$: $1-(0.6)^2-(0.4)^2=0.48$.</p>
<p><strong>Step 3 (outlook weighted impurity).</strong></p>
$$\tfrac{5}{14}(0.48)+\tfrac{4}{14}(0)+\tfrac{5}{14}(0.48)=0.1714+0+0.1714=0.3429$$
<p><strong>Step 4 (outlook gain).</strong> $0.4592-0.3429=0.1163$.</p>
<p><strong>Step 5 (humidity children).</strong>
high $(3,4)$: $p=(3/7,4/7)=(0.4286,0.5714)$; $0.1837+0.3265=0.5102$; $G=0.4898$
(exact: $1-\frac{9}{49}-\frac{16}{49}=\frac{24}{49}=0.4898$ ✓).
normal $(6,1)$: $p=(0.8571,0.1429)$; $G=0.2449$.</p>
<p><strong>Step 6 (humidity weighted impurity and gain).</strong></p>
$$\tfrac{7}{14}(0.4898)+\tfrac{7}{14}(0.2449)=0.5(0.4898)+0.5(0.2449)=0.2449+0.1224=0.3673$$
<p>$\Delta G=0.4592-0.3673=0.0918$.</p>
<p><strong>Step 7 (compare).</strong> Outlook $0.1163$ versus humidity $0.0918$: outlook reduces
impurity by $0.0245$ more, so outlook becomes the root.</p>
<p><strong>Answer.</strong> Weighted impurities $0.3429$ (outlook) and $0.3673$ (humidity); gains
$0.1163$ and $0.0918$. Choose <strong>outlook</strong>. Note that the outlook split creates one
perfectly pure child (overcast, 4 examples, Gini $0$) while humidity creates none — purity of a large
child is what drives the lower weighted impurity.</p>
<p class="p-note"><strong>Common mistake.</strong> Summing child Ginis without the $n_v/n$ weights:
that gives $0.48+0+0.48=0.96$ for outlook, which is larger than the parent and would make the split
look harmful. Always weight by the share of examples.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — Gini versus entropy versus misclassification error on the same two splits</p>
<p><strong>Given.</strong> The same parent and the same two candidate splits as Problem 2.</p>
<p><strong>Find.</strong> The impurity reduction under all three criteria, and an explanation of any
disagreement.</p>
<p><strong>Formula.</strong> Entropy $H=-\sum p_k\log_2 p_k$; misclassification error
$E=1-\max_k p_k$.</p>
<p><strong>Step 1 (parent values).</strong> $G=0.4592$;
$H=-0.6429\log_2 0.6429-0.3571\log_2 0.3571=0.4098+0.5305=0.9403$;
$E=1-0.6429=0.3571$.</p>
<p><strong>Step 2 (entropy, outlook).</strong> $H(2,3)=H(3,2)=0.9710$, $H(4,0)=0$; weighted
$=\frac{5}{14}(0.9710)+\frac{4}{14}(0)+\frac{5}{14}(0.9710)=0.3468+0.3468=0.6935$;
gain $=0.9403-0.6935=0.2467$.</p>
<p><strong>Step 3 (entropy, humidity).</strong> $H(3,4)=0.9852$, $H(6,1)=0.5917$; weighted
$=0.5(0.9852)+0.5(0.5917)=0.4926+0.2959=0.7885$; gain $=0.9403-0.7885=0.1518$.</p>
<p><strong>Step 4 (error, outlook).</strong> Errors are the minority counts: sunny $2/5$, overcast
$0/4$, rain $2/5$. Weighted
$=\frac{5}{14}(0.4)+\frac{4}{14}(0)+\frac{5}{14}(0.4)=0.1429+0+0.1429=0.2857$;
gain $=0.3571-0.2857=0.0714$.</p>
<p><strong>Step 5 (error, humidity).</strong> high $3/7$, normal $1/7$; weighted
$=0.5(3/7)+0.5(1/7)=0.5(4/7)=2/7=0.2857$; gain $=0.3571-0.2857=0.0714$.</p>
<p><strong>Step 6 (summary table).</strong></p>
<table class="tbl"><thead><tr><th>criterion</th><th>outlook gain</th><th>humidity gain</th><th>verdict</th></tr></thead><tbody>
<tr><td>Gini</td><td>0.1163</td><td>0.0918</td><td>outlook</td></tr>
<tr><td>Entropy</td><td>0.2467</td><td>0.1518</td><td>outlook</td></tr>
<tr><td>Misclassification error</td><td>0.0714</td><td>0.0714</td><td>exact tie — no guidance</td></tr>
</tbody></table>
<p><strong>Step 7 (why the tie).</strong> The error criterion depends only on the majority class. In
every child of both splits the majority class stays "yes", so the error of each child is just one
minus the majority fraction; both splits move the same total mass of minority examples into the
minority position, so both score identically. Because $E$ is not strictly concave, it cannot tell
apart two splits that produce different class distributions but the same majority share.</p>
<p><strong>Answer.</strong> Gini and entropy agree that outlook is better (by $0.0245$ and $0.0949$
respectively), while misclassification error reports an exact tie and would be unable to choose. The
criterion used for splitting must be strictly concave, which is why CART uses Gini and C4.5 uses
entropy rather than the error rate.</p>
<p class="p-note"><strong>Common mistake.</strong> Concluding that misclassification error is "wrong".
It is the quantity we care about; it is simply too coarse to guide a greedy search, because its
gradient with respect to class proportions is zero almost everywhere.</p>
</div>

<div class="problem">
<p class="p-title">Problem 4 (advanced, interview style) — why Gini penalises a 50/50 node more than the error rate does</p>
<p><strong>Given.</strong> Two binary nodes: node P with $p=0.5$ and node Q with $p=0.9$.</p>
<p><strong>Find.</strong> Gini, entropy and error for both; the ratio of Gini to error at each; and
what this implies for split selection.</p>
<p><strong>Formula.</strong> $G=2p(1-p)$, $H=-p\log_2 p-(1-p)\log_2(1-p)$, $E=1-\max(p,1-p)$.</p>
<p><strong>Step 1 (node P, $p=0.5$).</strong> $G=2(0.5)(0.5)=0.5$; $H=1.0000$; $E=1-0.5=0.5$. All
three agree that this node is as bad as a two-class node can be.</p>
<p><strong>Step 2 (node Q, $p=0.9$).</strong> $G=2(0.9)(0.1)=0.18$; $H=-0.9\log_2 0.9-0.1\log_2 0.1
=-0.9(-0.1520)-0.1(-3.3219)=0.1368+0.3322=0.4690$; $E=0.1$.</p>
<p><strong>Step 3 (ratios).</strong> At $p=0.5$: $G/E=1$, $H/E=2$. At $p=0.9$: $G/E=1.8$,
$H/E=4.69$.</p>
<p><strong>Step 4 (interpretation).</strong> The error rate collapses much faster than Gini as a node
becomes unbalanced, because it only counts the minority examples, whereas Gini counts every pair of
disagreeing examples — and the number of disagreeing pairs grows like $2p(1-p)$, which is still
substantial at $p=0.9$ ($0.18$). Entropy is even more sensitive near purity.</p>
<p><strong>Step 5 (consequence for split selection).</strong> Suppose a split would take a node from
$p=0.9$ to two children at $p=1.0$ and $p=0.8$. The error gain is
$0.1-\big[\frac{n_L}{n}(0)+\frac{n_R}{n}(0.2)\big]$, which is small unless the pure child is large,
while the Gini gain is
$0.18-\big[\frac{n_L}{n}(0)+\frac{n_R}{n}(0.32)\big]$ — a comparatively larger fraction of the parent
value. Impurity criteria therefore keep splitting in the "almost pure" region longer, refining class
boundaries that the error rate would already consider good enough.</p>
<p><strong>Answer.</strong> $G=0.5,1.0,0.5$ for node P and $G=0.18,H=0.4690,E=0.1$ for node Q; the
Gini-to-error ratio rises from $1$ to $1.8$ and the entropy-to-error ratio from $2$ to $4.69$ as the
node becomes unbalanced. The practical reading: impurity criteria are more sensitive than the error
rate precisely where trees do most of their work, in the nearly pure nodes at the bottom of the
tree.</p>
<p class="p-note"><strong>Common mistake.</strong> Assuming that a criterion with a larger numerical
value is "stricter". The three criteria live on different scales ($0.5$, $1$, $0.5$ maxima for two
classes); only ratios and orderings are meaningful.</p>
</div>

<h2>Python Implementation</h2>
<p>A from-scratch Gini split search that reports the best split and the gains of every candidate, so
the numbers in Problem 2 can be reproduced on the weather data.</p>
<pre><code class="lang-python">import numpy as np
from collections import Counter

def gini(counts):
    n = sum(counts)
    if n == 0:
        return 0.0
    return 1.0 - sum((c / n) ** 2 for c in counts)

def gini_of(y):
    return gini(list(Counter(y).values()))

def weighted_gini(y, mask):
    yl, yr = y[mask], y[~mask]
    n = len(y)
    if len(yl) == 0 or len(yr) == 0:
        return np.inf                       # reject degenerate splits
    return (len(yl) / n) * gini_of(yl) + (len(yr) / n) * gini_of(yr)

# --- reproduce Problem 2 from the (yes, no) counts of each branch ---
outlook_groups  = [(2, 3), (4, 0), (3, 2)]      # sunny, overcast, rain
humidity_groups = [(3, 4), (6, 1)]              # high, normal

def gini_counts(pos, neg):
    n = pos + neg
    return 1.0 - (pos / n) ** 2 - (neg / n) ** 2

parent = gini_counts(9, 5)
w_out  = sum((a + b) / 14 * gini_counts(a, b) for a, b in outlook_groups)
w_hum  = sum((a + b) / 14 * gini_counts(a, b) for a, b in humidity_groups)

print("parent gini      ", round(parent, 4))
print("outlook weighted ", round(w_out, 4), " gain", round(parent - w_out, 4))
print("humidity weighted", round(w_hum, 4), " gain", round(parent - w_hum, 4))

# --- generic best-split search over numeric features ---
def best_split(X, y):
    best = (-1.0, None, None)
    parent = gini_of(y)
    for j in range(X.shape[1]):
        for t in np.unique(X[:, j])[:-1]:
            mask = X[:, j] &lt;= t
            gain = parent - weighted_gini(y, mask)
            if gain &gt; best[0]:
                best = (gain, j, t)
    return best

rng = np.random.default_rng(0)
X = np.vstack([rng.normal([0, 0], 1, size=(80, 2)),
               rng.normal([2.5, 2.5], 1, size=(80, 2))])
y = np.array([0] * 80 + [1] * 80)
print("best numeric split (gain, feature, threshold):", best_split(X, y))</code></pre>
<p><code>gini</code> implements $1-\sum p_k^2$ from counts; <code>weighted_gini</code> returns
infinity for a degenerate split so it is never chosen. The weather block should print a parent Gini of
<code>0.4592</code>, an outlook weighted impurity of <code>0.3429</code> with gain
<code>0.1163</code>, and a humidity weighted impurity of <code>0.3673</code> with gain
<code>0.0918</code> — exactly Problem 2. <code>best_split</code> then performs the same search a real
CART implementation performs, over every feature and every midpoint; on the synthetic blobs it finds a
gain close to the parent Gini, because a single threshold separates the two clusters almost
perfectly.</p>

<pre><code class="lang-python">import numpy as np
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.ensemble import RandomForestClassifier
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import accuracy_score

X, y = load_iris(return_X_y=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3,
                                      stratify=y, random_state=0)

# Gini versus entropy: same depth budget, same data
for crit in ["gini", "entropy"]:
    t = DecisionTreeClassifier(criterion=crit, max_depth=3,
                               random_state=0).fit(Xtr, ytr)
    cv = cross_val_score(DecisionTreeClassifier(criterion=crit, max_depth=3,
                                                random_state=0),
                         Xtr, ytr, cv=5).mean()
    print(crit, "test acc", round(accuracy_score(yte, t.predict(Xte)), 3),
          "cv acc", round(cv, 3), "leaves", t.get_n_leaves())

# Gini gain per split, printed node by node
t = DecisionTreeClassifier(criterion="gini", max_depth=2,
                           random_state=0).fit(Xtr, ytr)
tree = t.tree_
for node in range(tree.node_count):
    if tree.children_left[node] != -1:          # internal node
        print("node", node,
              "feature", tree.feature[node],
              "threshold", round(tree.threshold[node], 3),
              "impurity", round(tree.impurity[node], 4),
              "samples", tree.n_node_samples[node])

# impurity-based (Gini) feature importances
rf = RandomForestClassifier(n_estimators=300, random_state=0).fit(Xtr, ytr)
print("MDI importances", np.round(rf.feature_importances_, 3))
print(export_text(t, feature_names=["sepal_len", "sepal_wid",
                                    "petal_len", "petal_wid"]))</code></pre>
<p><code>criterion="gini"</code> is the library default; <code>tree.impurity</code> exposes the Gini
value at every node, so the weighted decrease can be recomputed by hand as
$\frac{n_t}{n}\big(G_t-\frac{n_L}{n_t}G_L-\frac{n_R}{n_t}G_R\big)$. Expect Gini and entropy to give
the same test accuracy here — iris is easy and the two criteria usually agree — while the node dump
shows which feature was split first and with what impurity. <code>feature_importances_</code> is the
normalised MDI sum; on iris it concentrates almost all the weight on the two petal features, which
matches the geometry of that data set. The <code>export_text</code> output is the human-readable rule
list that makes a small tree worth using in the first place.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Aspect</th><th>Gini index</th><th>Entropy</th><th>Misclassification error</th></tr></thead><tbody>
<tr><td>Formula</td><td>$1-\sum_k p_k^{2}$</td><td>$-\sum_k p_k\log_2 p_k$</td><td>$1-\max_k p_k$</td></tr>
<tr><td>Range, $C$ classes</td><td>$[0,\,1-1/C]$</td><td>$[0,\,\log_2 C]$</td><td>$[0,\,1-1/C]$</td></tr>
<tr><td>Value at $p=0.5$ (binary)</td><td>$0.5$</td><td>$1.0$ bit</td><td>$0.5$</td></tr>
<tr><td>Concavity</td><td>Strictly concave</td><td>Strictly concave</td><td>Concave but not strictly</td></tr>
<tr><td>Sensitive to all class-proportion changes</td><td>Yes</td><td>Yes</td><td>No — only the majority class matters</td></tr>
<tr><td>Computational cost</td><td>Multiplications only</td><td>Logarithms</td><td>Maximum only</td></tr>
<tr><td>Behaviour near purity</td><td>Quadratic fall-off</td><td>Slower fall-off, most sensitive</td><td>Linear fall-off</td></tr>
<tr><td>Used for</td><td>Splitting in CART, forests, boosting</td><td>Splitting in ID3/C4.5</td><td>Evaluating a finished tree</td></tr>
<tr><td>Can rank all candidate splits</td><td>Yes</td><td>Yes</td><td>No — frequent exact ties</td></tr>
</tbody></table>
<p>In practice Gini and entropy produce trees of very similar accuracy; Gini is preferred for speed
and entropy when very pure nodes are desired. Misclassification error is never used as a growth
criterion, but it is exactly what the tree is finally judged on.</p>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<ul>
<li><strong>Define the Gini index.</strong> $G=1-\sum_k p_k^2$: the probability that two independent
draws from the node's class distribution disagree, equivalently the error of labelling a random
example by a random draw from that distribution.</li>
<li><strong>What is its maximum for two classes?</strong> $0.5$, at $p=0.5$; for $C$ classes it is
$1-1/C$.</li>
<li><strong>What is Gini gain?</strong> Parent Gini minus the size-weighted average of the children's
Gini indices.</li>
<li><strong>Why is the weighted average used?</strong> Because the impurity after the split is the
expected impurity of the child a random example lands in, and the landing probabilities are the
branch size shares.</li>
<li><strong>Why not split on misclassification error?</strong> It is not strictly concave, so many
candidate splits score identically and the search cannot distinguish them.</li>
<li><strong>What is Gini importance?</strong> The sum over all splits on a feature of
$\frac{n_t}{n}\Delta G_t$, normalised across features; the default feature importance in
scikit-learn.</li>
</ul>
<h3>Long-answer questions (outline)</h3>
<ul>
<li><em>"Derive the Gini index from first principles and explain how CART uses it."</em> Outline: the
randomised-guesser argument; the two-draws interpretation; binary form $2p(1-p)$; maximum
$1-1/C$; weighted impurity and gain; the greedy split search; a full worked example.</li>
<li><em>"Compare Gini, entropy and misclassification error."</em> Outline: the common form
$1-\sum f(p_k)$; ranges and maxima; concavity and its consequence for split ranking; computational
cost; sensitivity near purity; the empirical finding that Gini and entropy give similar accuracy;
why the error rate is used only for evaluation.</li>
<li><em>"Discuss limitations of impurity-based feature importance."</em> Outline: the MDI formula;
bias towards high-cardinality and continuous features; correlation between features splitting the
credit; why permutation importance and SHAP are preferred for interpretation.</li>
</ul>
<h3>Derivation-based questions</h3>
<ul>
<li>Show that $\sum_k p_k(1-p_k)=1-\sum_k p_k^2$.</li>
<li>Show that binary Gini $2p(1-p)$ is maximised at $p=1/2$ and find the maximum value.</li>
<li>Show that $G_{\max}=1-1/C$ for $C$ classes.</li>
<li>Show that the misclassification error is not strictly concave, by giving two different class
distributions with the same error.</li>
</ul>
<h3>Common misconceptions</h3>
<ul>
<li>"Gini and entropy are interchangeable, so the choice never matters." They usually agree, but they
are not identical; on ties and near-ties the trees can differ.</li>
<li>"A Gini value of 0.6 is worse than 0.5." Only within the same $C$; the maxima differ.</li>
<li>"Minimising the weighted child Gini minimises the final error rate." The search is greedy and
local; a smaller impurity does not guarantee a better generalising tree.</li>
<li>"Gini gain is the same as information gain." They are different functions with different units;
only their ordering of splits tends to agree.</li>
<li>"High Gini importance proves a feature is causal." It proves the feature was used often and
usefully inside this forest, nothing more.</li>
</ul>
`,
  quiz: [
    {
      q: "The Gini index of a two-class node with proportions $p$ and $1-p$ equals:",
      options: ["$2p(1-p)$", "$p(1-p)$", "$-p\\log_2 p-(1-p)\\log_2(1-p)$", "$1-|p-(1-p)|$"],
      answer: 0,
      explain: "Expanding 1 - p^2 - (1-p)^2 gives 2p - 2p^2 = 2p(1-p), which is maximised at 0.5. The logarithmic expression is entropy, and p(1-p) is half the Gini value.",
      level: "basic"
    },
    {
      q: "A node has 7 examples of class A and 3 of class B. Its Gini index is:",
      options: ["0.21", "0.42", "0.30", "0.49"],
      answer: 1,
      explain: "p = (0.7, 0.3), so G = 1 - 0.49 - 0.09 = 0.42. The value 0.21 is p(1-p) for the majority class only, and 0.30 is the misclassification error.",
      level: "basic"
    },
    {
      q: "The maximum Gini index for a problem with $C=4$ classes is:",
      options: ["0.5", "0.75", "0.25", "1.0"],
      answer: 1,
      explain: "At the uniform distribution the Gini index is 1 - 1/C = 1 - 1/4 = 0.75. It is 0.5 only for two classes, and it can never reach 1 for a finite C.",
      level: "intermediate"
    },
    {
      q: "Gini gain for a split is:",
      options: ["The sum of the children's Gini indices", "Parent Gini minus the size-weighted average of the children's Gini indices", "The largest child Gini", "Parent Gini divided by the number of children"],
      answer: 1,
      explain: "The impurity after the split is the expected child impurity, weighted by the fraction of examples that land in each child, and the gain is the reduction from the parent. Unweighted sums would make any split look harmful.",
      level: "intermediate"
    },
    {
      q: "Why is misclassification error unsuitable as a splitting criterion?",
      options: ["It is too expensive to compute", "It is not strictly concave, so many different splits receive identical scores and cannot be ranked", "It cannot be computed for more than two classes", "It always prefers splits with more branches"],
      answer: 1,
      explain: "The error depends only on the majority class, so changes in the minority proportions leave it unchanged. Gini and entropy are strictly concave and therefore strictly respond to such changes.",
      level: "advanced"
    },
    {
      q: "In the weather example, Gini gain is 0.1163 for outlook and 0.0918 for humidity, while the misclassification-error gain is 0.0714 for both. This illustrates that:",
      options: ["Humidity is the better split", "The error criterion cannot distinguish the two splits, while Gini can", "Gini is always larger than entropy", "The two splits are mathematically identical"],
      answer: 1,
      explain: "Both splits leave the same majority-class share in every child, so the error rate is identical. Gini responds to the full class distribution and prefers outlook, which produces a perfectly pure overcast branch.",
      level: "advanced"
    },
    {
      q: "Gini impurity-based feature importance (MDI) is biased because:",
      options: ["It uses the test set", "Features with many distinct values offer more candidate splits and can accumulate more impurity reduction", "It ignores the number of leaves", "It requires normalised inputs"],
      answer: 1,
      explain: "MDI sums the weighted Gini decrease over all splits on a feature. High-cardinality and continuous features get more chances to reduce impurity, so their importance is inflated; permutation importance avoids this.",
      level: "advanced"
    }
  ],
  formulas: [
    { name: "Gini index", tex: "G(S)=1-\\sum_{k=1}^{C}p_k^{2}=\\sum_{k=1}^{C}p_k(1-p_k)", vars: "p_k = proportion of class k in node S, C = number of classes", when: "Impurity measure for CART classification trees; also the Gini diversity index.", topic: "m2-10" },
    { name: "Binary Gini index", tex: "G(p)=2p(1-p),\\quad \\max_{p}G=\\tfrac{1}{2}\\ \\text{at}\\ p=\\tfrac{1}{2}", vars: "p = proportion of the positive class", when: "Two-class problems; the form that shows the maximum of 0.5.", topic: "m2-10" },
    { name: "Weighted impurity after a split", tex: "G(S\\mid\\text{split})=\\frac{n_L}{n}G(S_L)+\\frac{n_R}{n}G(S_R)", vars: "n_L, n_R = child sizes, n = parent size", when: "The expected child impurity when an example is routed at random.", topic: "m2-10" },
    { name: "Gini gain", tex: "\\Delta G=G(S)-\\Big[\\frac{n_L}{n}G(S_L)+\\frac{n_R}{n}G(S_R)\\Big]", vars: "same symbols as above", when: "Choosing the best split at each node of a CART tree.", topic: "m2-10" },
    { name: "Maximum Gini for C classes", tex: "G_{\\max}=1-\\frac{1}{C}", vars: "C = number of classes", when: "Comparing Gini values across problems; normalise by dividing by this value.", topic: "m2-10" },
    { name: "Gini importance (MDI)", tex: "\\mathrm{MDI}(j)=\\sum_{t:\\,\\text{split on }j}\\frac{n_t}{n}\\,\\Delta G_t", vars: "n_t = samples at node t, Delta G_t = Gini gain at node t", when: "Impurity-based feature importance; biased towards high-cardinality features.", topic: "m2-10" }
  ]
},
{
  id: "m2-11",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "K-Nearest Neighbours (KNN)",
  subtitle: "Instance-based learning, distance metrics, weighted voting and the curse of dimensionality",
  order: 11,
  summary: "KNN predicts from the labels of the K closest training points, using a distance metric instead of a fitted model; its accuracy depends on K, the metric and feature scaling.",
  tags: ["knn", "instance-based", "lazy learning", "minkowski distance", "curse of dimensionality", "kd-tree"],
  viz: "knn",
  body: String.raw`
<p class="lead">$k$-nearest neighbours does almost nothing at training time. It stores the data, and
when a prediction is needed it finds the $k$ closest stored examples and lets them vote. The entire
model is the data set plus a distance metric, and every decision is local.</p>

<h2>Conceptual Foundation</h2>
<h3>Definition</h3>
<p>Given a training set $D=\{(x_i,y_i)\}_{i=1}^{n}$ and a query point $x$, let
$N_k(x)\subseteq\{1,\dots,n\}$ be the indices of the $k$ training points closest to $x$ under a
chosen distance $d(\cdot,\cdot)$. The $k$-nearest-neighbour classifier predicts the majority label
among those neighbours,</p>
$$\hat{y}(x)=\arg\max_{c}\sum_{i\in N_k(x)}\mathbf{1}\{y_i=c\}$$
<p>and the $k$-nearest-neighbour regressor predicts their mean,</p>
$$\hat{f}(x)=\frac{1}{k}\sum_{i\in N_k(x)}y_i .$$
<p>Nothing is estimated in advance, no parameters are fitted, and no global functional form is
assumed. This is why KNN is called a <em>lazy</em> or <em>instance-based</em> or
<em>non-parametric</em> learner: all the work happens at prediction time, and the model can represent
any shape of decision boundary given enough data.</p>

<h3>Why the idea works</h3>
<p>The formal justification is the <em>local averaging</em> argument. If the regression function
$f(x)=\mathbb{E}[Y\mid X=x]$ is continuous, then points near $x$ have targets near $f(x)$, so
averaging their targets estimates $f(x)$ with a bias that shrinks as the neighbourhood shrinks. For
classification, if the posterior $\eta_c(x)=p(y=c\mid x)$ is continuous, the fraction of neighbours
in class $c$ converges to $\eta_c(x)$ as $n\to\infty$ and $k\to\infty$ with $k/n\to0$, so the
majority vote converges to the Bayes decision. Two conditions are essential: $k$ must grow so the
average is stable, but slower than $n$ so the neighbourhood still shrinks to a point. This is the
precise sense in which KNN is a consistent estimator of the Bayes classifier.</p>

<div class="callout tip"><p class="c-title">Intuition</p><p>With $k=1$ the decision regions are the
Voronoi cells of the training points: every point is assigned to its nearest neighbour, and the
boundary is a set of hyperplane pieces. Increasing $k$ smooths the boundary, like blurring an image.
Decreasing $k$ to $1$ reproduces every training label exactly, noise included.</p></div>

<h3>Key terminology</h3>
<ul>
<li><strong>Query point</strong> — the input being classified.</li>
<li><strong>Neighbourhood</strong> — the $k$ closest training points.</li>
<li><strong>Distance metric</strong> — the function defining "closest"; it is a modelling choice, not
a detail.</li>
<li><strong>Lazy learning</strong> — no training phase; the cost moves to prediction.</li>
<li><strong>Voronoi tessellation</strong> — the partition induced by $k=1$.</li>
<li><strong>Curse of dimensionality</strong> — the loss of meaning of "near" as the number of features
grows.</li>
<li><strong>Distance weighting</strong> — giving closer neighbours more say in the vote.</li>
<li><strong>KD-tree / ball tree</strong> — spatial index structures that avoid scanning every
training point.</li>
</ul>

<h3>Distance metrics: the Minkowski family</h3>
<p>All of the standard continuous metrics are special cases of the Minkowski distance of order $p$:</p>
$$d_p(x,z)=\Big(\sum_{j=1}^{d}|x_j-z_j|^{p}\Big)^{1/p},\qquad p\ge1$$
<ul>
<li>$p=1$ — <strong>Manhattan</strong> (city-block) distance: the sum of absolute differences. Robust
to outliers in single coordinates and appropriate when movement happens along axes.</li>
<li>$p=2$ — <strong>Euclidean</strong> distance: the default, corresponding to straight-line distance
and to a spherical neighbourhood.</li>
<li>$p=3,4,\dots$ — intermediate metrics that weight large coordinate differences more heavily.</li>
<li>$p\to\infty$ — <strong>Chebyshev</strong> (maximum) distance:
$\max_j|x_j-z_j|$, giving a hypercubic neighbourhood.</li>
</ul>
<p>Because every coordinate difference is raised to the power $p$, larger $p$ concentrates the
distance on the single worst-matching coordinate. As $p$ grows the neighbourhood shape morphs from a
diamond ($p=1$) through a circle ($p=2$) to a square ($p=\infty$) in two dimensions.</p>
<p>Other metrics matter for other data types: <strong>cosine distance</strong>
$1-\frac{x^{\top}z}{\lVert x\rVert\lVert z\rVert}$ for text and embeddings, where direction matters
more than magnitude; <strong>Mahalanobis</strong> distance
$\sqrt{(x-z)^{\top}\Sigma^{-1}(x-z)}$, which rescales by the covariance and is the right choice when
features are correlated; <strong>Hamming</strong> distance (number of differing positions) for
categorical strings; and the <strong>Jaccard</strong> distance for sets. All of them must be chosen to
match the geometry of the problem, because KNN inherits the metric's notion of similarity
completely.</p>

<h3>Weighted KNN</h3>
<p>Plain voting treats a neighbour at distance $0.1$ exactly like one at distance $3.0$. Weighted KNN
gives each neighbour a weight that decreases with distance, most commonly $w_i=1/d(x,x_i)$ or the
Gaussian kernel $w_i=\exp(-d(x,x_i)^{2}/2\sigma^{2})$. The prediction becomes a weighted vote or a
weighted mean:</p>
$$\hat{y}(x)=\arg\max_c\sum_{i\in N_k(x)}w_i\,\mathbf{1}\{y_i=c\},\qquad
\hat{f}(x)=\frac{\sum_{i\in N_k(x)}w_iy_i}{\sum_{i\in N_k(x)}w_i}$$
<p>Weighting makes the prediction far less sensitive to the exact value of $k$, because the neighbours
that matter are the close ones, and it removes most ties. Its cost is a loss of robustness: a single
very close noisy point can dominate. In practice one protects against $d=0$ by adding a small
constant to the denominator.</p>

<h3>The curse of dimensionality</h3>
<p>"Nearest" loses meaning in high dimensions. Consider points uniformly distributed in the unit cube
$[0,1]^{d}$. The fraction of the cube's volume within distance $r$ of a point is $(2r)^{d}$ for
$r\le0.5$. To capture even 10% of the volume we need</p>
$$(2r)^{d}=0.1\;\Longrightarrow\;r=\tfrac{1}{2}(0.1)^{1/d}$$
<p>which gives $r=0.158$ for $d=2$ but $r=0.397$ for $d=10$ and $r=0.489$ for $d=100$ — that is,
$97.7\%$ of the maximum possible radius. In high dimensions the neighbourhood needed to contain a
fixed fraction of the data is almost the whole space, so "local" averaging is no longer local, and all
points become almost equally distant from the query. This is why KNN degrades sharply beyond roughly
ten to twenty well-scaled features unless the data are concentrated on a lower-dimensional manifold,
and why dimensionality reduction before KNN is often essential.</p>

<h3>Choosing $k$</h3>
<p>$k$ is the single most important hyperparameter and it is a pure bias-variance knob. With $k=1$ the
training error is exactly zero (every point is its own nearest neighbour) and the variance is
maximal: one mislabelled point creates a whole wrong region. As $k$ grows, the boundary smooths,
variance falls and bias rises; at $k=n$ the classifier predicts the global majority class regardless
of $x$. Practical guidance: start with $k\approx\sqrt{n}$, use an odd $k$ for binary problems to avoid
ties, and tune by cross-validation over a grid of odd values. If the classes are very imbalanced, the
vote is dominated by the majority class and either distance weighting or per-class normalisation is
needed.</p>

<h3>Feature scaling is mandatory</h3>
<p>Euclidean distance adds squared differences across features, so a feature measured in large units
dominates. Suppose one feature is annual income in rupees and another is age in years. Two customers
differing by ₹50,000 in income and 30 years in age have squared distance
$50000^{2}+30^{2}=2{,}500{,}000{,}900$, of which the age difference contributes
$900/2{,}500{,}000{,}900=0.000036\%$. After standardising (income standard deviation ₹25,000, age
standard deviation 10 years) the differences become $2$ and $3$ standard deviations, and the squared
distance is $4+9=13$ — age now contributes 69% of it. Always standardise, or use a metric that is
scale-invariant.</p>

<h3>Applications</h3>
<p>Recommender systems (users similar to you liked these items), handwritten-digit and character
recognition, image retrieval by visual similarity, anomaly detection (a point far from all its
neighbours is suspicious), imputation of missing values, and record linkage / deduplication. In Indian
banking and telecom practice KNN-style similarity matching is used for customer look-alike segments
and for detecting duplicate KYC records.</p>

<h3>Connections</h3>
<p>KNN is the extreme low-bias end of the model-complexity spectrum, the direct opposite of a linear
model: the boundary is learned from the data with almost no assumptions, at the cost of memory and
prediction time. It is a non-parametric kernel method — the uniform or distance-weighted kernel is
exactly a kernel smoother — and it is closely related to Parzen-window density estimation. Editing and
condensing techniques (removing redundant points, keeping only prototypes) turn it into a compressed
model, and approximate nearest-neighbour indexes such as HNSW are the same idea at web scale.</p>

<h2>Mathematical Foundation</h2>
<h3>Notation</h3>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$n$</td><td>number of training examples</td></tr>
<tr><td>$d$</td><td>number of features</td></tr>
<tr><td>$k$</td><td>number of neighbours</td></tr>
<tr><td>$d_p(x,z)$</td><td>Minkowski distance of order $p$</td></tr>
<tr><td>$N_k(x)$</td><td>indices of the $k$ nearest neighbours of $x$</td></tr>
<tr><td>$w_i$</td><td>weight of neighbour $i$</td></tr>
<tr><td>$\eta_c(x)$</td><td>posterior probability of class $c$ at $x$</td></tr>
</tbody></table>

<h3>Minkowski distance and its special cases</h3>
$$d_p(x,z)=\Big(\sum_{j=1}^{d}|x_j-z_j|^{p}\Big)^{1/p}$$
<p>For $p=1$ the exponent $1/p$ disappears and the formula is the sum of absolute differences; for
$p=2$ it is the square root of the sum of squares; taking $p\to\infty$ leaves only the largest term
because $\big(\sum_j a_j^{p}\big)^{1/p}\to\max_j a_j$ for non-negative $a_j$ (divide by the maximum:
$\big(\sum_j (a_j/a_{\max})^{p}\big)^{1/p}\to1$). Each member of the family is a valid metric —
non-negative, symmetric, zero only for identical points, and satisfying the triangle inequality — for
every $p\ge1$.</p>

<h3>The $k=1$ rule and its error</h3>
<p>For $k=1$ the expected error satisfies, asymptotically as $n\to\infty$,</p>
$$R_{1}\le 2R^{*}$$
<p>where $R^{*}$ is the Bayes error: the nearest-neighbour rule is never more than twice as bad as the
best possible classifier. The intuition is that the nearest neighbour's label is a draw from
$\eta(x)$ while the Bayes rule uses $\eta(x)$ itself, so the two disagree with probability
$2\eta(x)(1-\eta(x))$, whose expectation over $x$ is at most twice the Bayes error. For $k\to\infty$
with $k/n\to0$ the error converges to $R^{*}$ itself.</p>

<h3>Weighted voting</h3>
<p>With weights $w_i>0$ the weighted vote for class $c$ is $V_c=\sum_{i\in N_k(x)}w_i\mathbf{1}\{y_i=c\}$
and the prediction is $\arg\max_c V_c$. With $w_i=1/d_i$ a neighbour at half the distance has twice the
influence; as $d_i\to0$ that neighbour's weight diverges, so in practice one uses $w_i=1/(d_i+\epsilon)$.
The weighted regression estimate</p>
$$\hat{f}(x)=\frac{\sum_{i\in N_k(x)}w_iy_i}{\sum_{i\in N_k(x)}w_i}$$
<p>is a Nadaraya-Watson kernel estimator with a $k$-nearest-neighbour bandwidth: it is a locally
weighted average, and it reduces to the plain mean when all weights are equal.</p>

<h3>Bias and variance</h3>
<p>Write the regression estimate at $x$ as an average of $k$ targets. If the targets have variance
$\sigma^{2}$, the variance of the estimate is roughly $\sigma^{2}/k$ for unweighted averaging —
decreasing in $k$. The bias, however, grows with the radius of the neighbourhood: for a smooth $f$,
bias $\approx\frac{1}{2}\nabla^{2}f(x)\cdot\mathbb{E}[\,\lVert x-x_{(i)}\rVert^{2}\,]$, which increases
as $k$ grows because the neighbourhood widens. The optimal $k$ balances these two terms, which is
exactly why cross-validation works so well for it.</p>

<h3>Complexity</h3>
<p><strong>Brute force.</strong> Training is $O(1)$ — just store the data. Prediction requires
computing $n$ distances of cost $O(d)$ each, then selecting the $k$ smallest, so $O(nd)$ per query
($O(nd+n\log k)$ with a heap). Memory is $O(nd)$. For $m$ queries the total is $O(mnd)$.</p>
<p><strong>KD-tree.</strong> A binary space-partitioning tree that splits on the median of one
dimension at each level. Building costs $O(d\,n\log n)$; a query is $O(\log n)$ on average for
low-dimensional data but degenerates towards $O(n)$ as $d$ grows, because pruning requires the
bounding boxes to exclude the query ball, and in high dimensions almost every box intersects it. In
practice KD-trees help up to roughly $d\approx20$ and stop helping beyond that.</p>
<p><strong>Ball tree.</strong> Nodes are hyperspheres rather than boxes, with a triangle-inequality
pruning test on the distance to each ball's centre. It handles correlated features and moderate
dimensions better than a KD-tree and is the usual choice for $d$ in the tens.</p>
<p>Both structures cost $O(nd)$ memory, so memory — not time — is often the binding constraint for
large data sets, and approximate indexes (LSH, HNSW, IVF) become necessary beyond a few million
points.</p>

<h3>Assumptions and limitations</h3>
<ul>
<li>All features must be numeric and comparably scaled; the metric is the model.</li>
<li>The distance must be meaningful: irrelevant features add noise to every distance and can destroy
accuracy.</li>
<li>The classes must be locally homogeneous — KNN cannot represent a rule that depends on a
combination of far-apart features.</li>
<li>No extrapolation: a query far outside the training range gets the label of its nearest point,
however far away that is.</li>
<li>Class imbalance biases the vote; the majority class wins in mixed neighbourhoods.</li>
<li>Sensitive to noisy and mislabelled points, especially at small $k$.</li>
<li>Prediction cost grows linearly with the stored data; there is no compact model to deploy.</li>
</ul>

<h2>Algorithm and Working</h2>
<div class="steps"><ol>
<li>Store the training features and labels (optionally in a KD-tree or ball tree).</li>
<li>Scale the features — fit the scaler on training data only and apply the same transform to
queries.</li>
<li>For a query $x$, compute the distance from $x$ to every stored point (or search the index).</li>
<li>Select the $k$ smallest distances and their indices.</li>
<li>Classification: count the labels of those $k$ points (or sum their weights) and take the
argmax.</li>
<li>Regression: average the targets (or the weighted average).</li>
<li>Optionally return the class frequencies as a crude posterior estimate.</li>
</ol></div>

<pre><code class="lang-text">PROCEDURE knn_predict(X_train, y_train, x_query, k, p, weighted)
  best <- empty max-heap of size k          # keeps the k smallest distances
  FOR i = 1 TO n
      dist <- ( SUM_j |x_query_j - X_train[i][j]|^p )^(1/p)
      IF size(best) &lt; k THEN push(best, (dist, i))
      ELSE IF dist &lt; max(best) THEN pop_max(best) ; push(best, (dist, i))
      END IF
  END FOR
  IF weighted THEN w_i <- 1 / (dist_i + epsilon) ELSE w_i <- 1
  IF task is classification THEN
      FOR each class c
          V_c <- SUM over (dist_i, i) in best of w_i * [ y_train[i] == c ]
      RETURN argmax_c V_c
  ELSE
      RETURN SUM(w_i * y_train[i]) / SUM(w_i)
  END IF
END PROCEDURE</code></pre>

<p><strong>Hyperparameters.</strong> $k$ (tune over odd values, typically 1 to about
$\sqrt{n}$); the metric order $p$ or the choice of cosine/Jaccard/Mahalanobis; whether to weight by
distance and which kernel to use; and the scaling method. Feature selection or PCA is often treated as
part of the hyperparameter set, because removing useless features is the single most effective
remedy for the curse of dimensionality in KNN.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>No training phase and no parametric assumption: it can fit any decision boundary given enough
data.</li>
<li>Naturally multiclass and naturally multilabel (one vote per label).</li>
<li>Naturally handles regression with the same code, by averaging instead of voting.</li>
<li>New data can be added instantly, which suits streaming and online settings.</li>
<li>Interpretable in a local sense: "these five similar customers all defaulted" is a usable
explanation.</li>
<li>Asymptotically consistent, and at $k=1$ never worse than twice the Bayes error.</li>
</ul>
<h3>Disadvantages and limitations</h3>
<ul>
<li>Prediction is slow: $O(nd)$ per query with brute force, and no way to precompute.</li>
<li>Memory is $O(nd)$: the whole training set must be kept.</li>
<li>Degrades badly in high dimensions unless the data lie on a low-dimensional manifold.</li>
<li>Requires careful scaling and feature selection.</li>
<li>Sensitive to irrelevant features and to the choice of metric.</li>
<li>Biased by class imbalance and by noisy labels.</li>
<li>No interpretable global model and no extrapolation beyond the training range.</li>
</ul>
<h3>When to use it</h3>
<p>Use KNN when $n$ is moderate, $d$ is small, the data are clean and a similarity metric is
meaningful — recommender look-alikes, image retrieval, imputation, anomaly scoring. Prefer linear
models or trees when prediction latency matters, when $d$ is large, or when a compact deployable model
is needed. When $n$ is in the millions, an approximate nearest-neighbour index is mandatory.</p>

<h2>Worked Numerical Problems</h2>
<p>All problems use the same seven training points and the same query $q=(4,4)$.</p>
<table class="tbl"><thead><tr><th>point</th><th>$(x_1,x_2)$</th><th>class</th><th>target $y$ (regression)</th></tr></thead><tbody>
<tr><td>A</td><td>(1, 2)</td><td>+</td><td>—</td></tr>
<tr><td>B</td><td>(2, 3)</td><td>+</td><td>4</td></tr>
<tr><td>C</td><td>(3, 3)</td><td>+</td><td>6</td></tr>
<tr><td>D</td><td>(6, 6)</td><td>−</td><td>—</td></tr>
<tr><td>E</td><td>(7, 5)</td><td>−</td><td>—</td></tr>
<tr><td>F</td><td>(8, 7)</td><td>−</td><td>—</td></tr>
<tr><td>G</td><td>(5, 4)</td><td>−</td><td>8</td></tr>
</tbody></table>

<div class="problem">
<p class="p-title">Problem 1 (basic) — distances and an unweighted vote</p>
<p><strong>Given.</strong> The seven points above and the query $q=(4,4)$.</p>
<p><strong>Find.</strong> The Euclidean, Manhattan and Chebyshev distances to every point, the
ordering, and the prediction for $k=3$.</p>
<p><strong>Formula.</strong> $d_2=\sqrt{\sum_j(x_j-q_j)^2}$, $d_1=\sum_j|x_j-q_j|$,
$d_\infty=\max_j|x_j-q_j|$.</p>
<p><strong>Step 1 (squared differences).</strong>
A: $(1-4)^2+(2-4)^2=9+4=13$;
B: $4+1=5$;
C: $1+1=2$;
D: $4+4=8$;
E: $9+1=10$;
F: $16+9=25$;
G: $1+0=1$.</p>
<p><strong>Step 2 (Euclidean).</strong>
$\sqrt{13}=3.6056$, $\sqrt{5}=2.2361$, $\sqrt{2}=1.4142$, $\sqrt{8}=2.8284$, $\sqrt{10}=3.1623$,
$\sqrt{25}=5.0000$, $\sqrt{1}=1.0000$.</p>
<p><strong>Step 3 (ranking by Euclidean distance).</strong>
G $1.0000$ &lt; C $1.4142$ &lt; B $2.2361$ &lt; D $2.8284$ &lt; E $3.1623$ &lt; A $3.6056$ &lt;
F $5.0000$.</p>
<p><strong>Step 4 (Manhattan, for comparison).</strong>
A $3+2=5$; B $2+1=3$; C $1+1=2$; D $2+2=4$; E $3+1=4$; F $4+3=7$; G $1+0=1$. Ranking: G, C, B, then
D and E tied at $4$, then A, then F.</p>
<p><strong>Step 5 (Chebyshev).</strong>
A $\max(3,2)=3$; B $2$; C $1$; D $2$; E $3$; F $4$; G $1$. Ranking: G and C tied at $1$, then B and D
at $2$, then A and E at $3$, then F.</p>
<p><strong>Step 6 ($k=3$ vote, Euclidean).</strong> Neighbours are G (−), C (+), B (+), so
$+$ gets $2$ votes and $-$ gets $1$.</p>
<p><strong>Answer.</strong> Predict <strong>+</strong> by a $2$:$1$ majority. The metric changes the
ranking in the middle of the list (D and E tie under Manhattan and Chebyshev but not under Euclidean),
though the top three are the same here; with other data the metric can change the answer, which is why
it must be chosen deliberately.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting to take the square root when reporting
Euclidean distances, or comparing squared distances against Manhattan distances. Compare like with
like: the ranking is unaffected by dropping the square root, but the values are not comparable across
metrics.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — distance-weighted voting, and why $k$ matters</p>
<p><strong>Given.</strong> The same points and query, with weights $w_i=1/d_i$.</p>
<p><strong>Find.</strong> The weighted vote for $k=3$, the weighted vote for $k=5$, and the unweighted
predictions for $k=1,3,5,7$.</p>
<p><strong>Formula.</strong> $V_c=\sum_{i\in N_k}w_i\mathbf{1}\{y_i=c\}$, prediction
$\arg\max_c V_c$.</p>
<p><strong>Step 1 (weights, $k=3$).</strong> $w_G=1/1.0000=1.0000$;
$w_C=1/1.4142=0.7071$; $w_B=1/2.2361=0.4472$.</p>
<p><strong>Step 2 (weighted votes, $k=3$).</strong>
$V_-=1.0000$ (G only); $V_+=0.7071+0.4472=1.1543$.</p>
<p><strong>Step 3 (normalise).</strong> Total $=1.0000+1.1543=2.1543$, so
$p(+)=1.1543/2.1543=0.5358$ and $p(-)=0.4642$.</p>
<p><strong>Step 4 (weights, $k=5$).</strong> Add D at $2.8284$ and E at $3.1623$:
$w_D=0.3536$, $w_E=0.3162$.</p>
<p><strong>Step 5 (weighted votes, $k=5$).</strong>
$V_-=1.0000+0.3536+0.3162=1.6698$; $V_+=1.1543$. Prediction: <strong>−</strong> with
$1.6698/(1.6698+1.1543)=0.5913$.</p>
<p><strong>Step 6 (unweighted votes for several $k$).</strong>
$k=1$: only G, so −. $k=3$: G, C, B → $+2$, $-1$ → +. $k=5$: G, C, B, D, E → $+2$, $-3$ → −.
$k=7$: all seven → $+3$, $-4$ → −.</p>
<p><strong>Answer.</strong> Weighted $k=3$ predicts <strong>+</strong> with probability $0.5358$;
weighted $k=5$ predicts <strong>−</strong> with $0.5913$; unweighted predictions are
−, +, −, − for $k=1,3,5,7$. The query sits in a genuinely mixed region — one negative point is
closest, but the next two are positive — so the answer legitimately depends on $k$, and this is
exactly the situation cross-validation exists to resolve.</p>
<p class="p-note"><strong>Common mistake.</strong> Using $k$ even in a binary problem. With $k=4$ the
vote here would be $+2$ versus $-2$, an exact tie with no principled tie-break; odd $k$ avoids the
problem entirely.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — regression by KNN, weighted and unweighted</p>
<p><strong>Given.</strong> The same points and query, with targets $y_G=8$, $y_C=6$, $y_B=4$ (the other
four points have no target in this sub-problem).</p>
<p><strong>Find.</strong> The unweighted $k=3$ prediction, the distance-weighted $k=3$ prediction, and
the effect of doubling $k$.</p>
<p><strong>Formula.</strong>
$\hat{f}(x)=\frac{\sum_i w_iy_i}{\sum_i w_i}$.</p>
<p><strong>Step 1 (unweighted).</strong> $(8+6+4)/3=18/3=6.0000$.</p>
<p><strong>Step 2 (weighted numerator).</strong>
$w_Gy_G=1.0000\times8=8.0000$; $w_Cy_C=0.7071\times6=4.2426$; $w_By_B=0.4472\times4=1.7889$.
Sum $=14.0315$.</p>
<p><strong>Step 3 (weighted denominator).</strong> $1.0000+0.7071+0.4472=2.1543$.</p>
<p><strong>Step 4 (weighted prediction).</strong> $14.0315/2.1543=6.5132$.</p>
<p><strong>Step 5 (interpretation of the shift).</strong> The weighted estimate is $0.5132$ above the
unweighted one because the closest neighbour G has both the largest weight and the largest target
($8$); weighting pulls the prediction towards it. The unweighted mean treats the far point B
($d=2.2361$) as equal to G ($d=1.0000$), which is hard to justify.</p>
<p><strong>Step 6 (effect of larger $k$).</strong> With unweighted $k=5$ the five nearest are G, C, B,
D, E; using the full set of targets (say $y_D=7$, $y_E=5$) the mean becomes
$(8+6+4+7+5)/5=30/5=6.0000$ — the estimate barely moves here, but in general a larger $k$ shrinks the
variance of the estimate at the cost of smoothing away local structure.</p>
<p><strong>Answer.</strong> Unweighted $\hat{f}=6.0000$; distance-weighted $\hat{f}=6.5132$. The
weighted value is the more defensible one because it reflects the actual geometry, and it is also the
Nadaraya–Watson kernel estimate with a $k$-NN bandwidth.</p>
<p class="p-note"><strong>Common mistake.</strong> Dividing the weighted sum by $k$ instead of by
$\sum_i w_i$. The weights are not probabilities; they must be normalised by their own sum, or the
prediction is scaled by an arbitrary factor.</p>
</div>

<div class="problem">
<p class="p-title">Problem 4 (advanced, interview style) — quantifying the curse of dimensionality</p>
<p><strong>Given.</strong> Points uniformly distributed in the unit cube $[0,1]^{d}$, and a query at
the centre of the cube.</p>
<p><strong>Find.</strong> The radius needed to enclose 10% of the data for $d=2,10,100$, and the
consequence for KNN.</p>
<p><strong>Formula.</strong> Volume fraction within radius $r\le0.5$ is $(2r)^{d}$, so
$r=\frac{1}{2}(0.1)^{1/d}$.</p>
<p><strong>Step 1 ($d=2$).</strong> $(0.1)^{1/2}=\sqrt{0.1}=0.3162$, so $r=0.1581$. The neighbourhood
covers $31.6\%$ of the available radius — genuinely local.</p>
<p><strong>Step 2 ($d=10$).</strong> $(0.1)^{1/10}=0.7943$, so $r=0.3972$ — $79.4\%$ of the maximum
radius, for the same 10% of the data.</p>
<p><strong>Step 3 ($d=100$).</strong> $(0.1)^{1/100}=0.9772$, so $r=0.4886$ — $97.7\%$ of the maximum
radius.</p>
<p><strong>Step 4 (distance concentration).</strong> At $d=100$ the ball containing the nearest 10% of
the points already reaches almost the cube's corner distance, so the nearest and the farthest point
are nearly equidistant from the query. Formally the ratio
$(\max_i d_i-\min_i d_i)/\min_i d_i$ tends to $0$ as $d$ grows for i.i.d. coordinates, which is the
distance-concentration phenomenon.</p>
<p><strong>Step 5 (consequence).</strong> The $k$ "nearest" neighbours are effectively an arbitrary
sample of the data, so the local average is really a global average: bias grows, and the estimator
loses its advantage over simply predicting the mean. Practical responses are feature selection, PCA,
metric learning, or a different model class.</p>
<p><strong>Answer.</strong> $r=0.1581$, $0.3972$ and $0.4886$ for $d=2,10,100$ respectively. Beyond
about ten to twenty informative dimensions, KNN needs exponentially more data to keep the
neighbourhood local, which is why dimensionality reduction is not optional for it.</p>
<p class="p-note"><strong>Common mistake.</strong> Believing that adding features can only help,
because "more information". Irrelevant features add dimensions to every distance and dilute the
signal; KNN is one of the models where removing features usually improves accuracy.</p>
</div>

<h2>Python Implementation</h2>
<p>A from-scratch implementation covering the Minkowski family, unweighted and distance-weighted
voting, and regression, reproducing Problems 1 to 3 exactly.</p>
<pre><code class="lang-python">import numpy as np

X_train = np.array([[1, 2], [2, 3], [3, 3], [6, 6], [7, 5], [8, 7], [5, 4]], dtype=float)
y_cls   = np.array(["+", "+", "+", "-", "-", "-", "-"])
y_reg   = np.array([np.nan, 4.0, 6.0, np.nan, np.nan, np.nan, 8.0])
names   = np.array(list("ABCDEFG"))
q       = np.array([4.0, 4.0])

def minkowski(a, B, p=2):
    diff = np.abs(B - a)
    if np.isinf(p):
        return diff.max(axis=1)                  # Chebyshev: the largest coordinate gap
    return (diff ** p).sum(axis=1) ** (1.0 / p)

def knn(X, y, q, k=3, p=2, weighted=False, task="classification"):
    dist = minkowski(q, X, p)
    idx = np.argsort(dist)[:k]                       # the k smallest distances
    w = 1.0 / (dist[idx] + 1e-12) if weighted else np.ones(k)
    if task == "classification":
        scores = {c: w[y[idx] == c].sum() for c in np.unique(y[idx])}
        best = max(scores, key=scores.get)
        total = sum(scores.values())
        return best, {c: round(v / total, 4) for c, v in scores.items()}, dist[idx], idx
    return float((w * y[idx]).sum() / w.sum()), None, dist[idx], idx

for p in (1, 2, 3, np.inf):
    d = minkowski(q, X_train, p)
    print("p =", p, "distances", np.round(d, 4), "order", names[np.argsort(d)])

for k in (1, 3, 5, 7):
    lab, probs, d, idx = knn(X_train, y_cls, q, k=k)
    print("k =", k, "label", lab, "probs", probs, "neighbours", names[idx])

lab, probs, _, _ = knn(X_train, y_cls, q, k=3, weighted=True)
print("weighted k=3:", lab, probs)

mask = ~np.isnan(y_reg)
print("regression unweighted:", round(knn(X_train[mask], y_reg[mask], q, k=3,
                                         task="regression")[0], 4))
print("regression weighted  :", round(knn(X_train[mask], y_reg[mask], q, k=3,
                                         weighted=True, task="regression")[0], 4))</code></pre>
<p><code>minkowski</code> computes all distances at once with vectorised NumPy; the
<code>np.isinf(p)</code> branch is needed because <code>abs(diff)**inf</code> overflows to infinity
and then raises it to the power zero, which would return 1.0 for every point instead of the Chebyshev
distance. <code>knn</code> takes the <code>k</code> smallest distances with <code>argsort</code>,
builds the weights, and either sums them per class or forms the weighted mean; the
<code>task</code> argument selects which. The expected output matches the worked problems: Euclidean
distances in the order G, C, B, D, E, A, F with values $1.0, 1.414, 2.236, 2.828, 3.162, 3.606, 5.0$;
unweighted $k=3$ gives <code>+</code> with <code>{'+': 0.6667, '-': 0.3333}</code>; weighted $k=3$
gives <code>+</code> with <code>{'+': 0.5358, '-': 0.4642}</code>; regression gives <code>6.0</code>
unweighted and <code>6.5132</code> weighted. Note that <code>1e-12</code> is added to avoid division
by zero when a query coincides with a training point.</p>

<pre><code class="lang-python">import numpy as np
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
from sklearn.neighbors import KDTree, BallTree
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.metrics import accuracy_score

X, y = load_digits(return_X_y=True)          # 1797 images, 64 pixel features
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.25,
                                      stratify=y, random_state=0)

pipe = make_pipeline(StandardScaler(), KNeighborsClassifier())
grid = GridSearchCV(pipe, {"kneighborsclassifier__n_neighbors": [1, 3, 5, 9, 15],
                           "kneighborsclassifier__weights": ["uniform", "distance"]},
                    cv=5).fit(Xtr, ytr)
print("best", grid.best_params_, "cv", round(grid.best_score_, 4))
print("test accuracy", round(accuracy_score(yte, grid.predict(Xte)), 4))

# effects of k on train and test error
for k in (1, 3, 5, 15, 50):
    m = KNeighborsClassifier(n_neighbors=k).fit(Xtr, ytr)
    print(k, "train", round(accuracy_score(ytr, m.predict(Xtr)), 3),
             "test", round(accuracy_score(yte, m.predict(Xte)), 3))

# regression variant
rng = np.random.default_rng(0)
Xr = np.sort(rng.uniform(0, 10, 300)).reshape(-1, 1)
yr = np.sin(Xr).ravel() + rng.normal(0, 0.2, 300)
for k in (1, 5, 25):
    r = KNeighborsRegressor(n_neighbors=k, weights="distance").fit(Xr, yr)
    print("k =", k, "train R2", round(r.score(Xr, yr), 3))

# spatial indexes: same answers, different internal search
for tree_cls in (KDTree, BallTree):
    t = tree_cls(Xtr)
    dist, ind = t.query(Xte[:5], k=3)
    print(tree_cls.__name__, "neighbour distances", np.round(dist[0], 3))</code></pre>
<p>The grid search confirms the two structural choices that matter: <code>n_neighbors</code> and
<code>weights</code>. <code>k=1</code> always gives training accuracy $1.0$ — the model memorises —
while test accuracy typically peaks at a small odd $k$ and then falls as the neighbourhood becomes too
large; that U-shape is the bias-variance trade-off made visible. <code>StandardScaler</code> is inside
the pipeline so it is fitted on the training fold only; for pixel data the features already share a
scale, but for tabular data it changes results dramatically. <code>KDTree</code> and
<code>BallTree</code> return exactly the same neighbours as the brute-force search; they differ only in
how quickly they prune, and on 64-dimensional data the pruning benefit is already largely gone — a
practical demonstration of the curse of dimensionality. <code>KNeighborsRegressor</code> with
<code>weights="distance"</code> fits the sine curve almost perfectly at <code>k=1</code> and smooths it
progressively as <code>k</code> grows.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Aspect</th><th>KNN</th><th>Logistic regression</th><th>Decision tree</th><th>SVM (RBF)</th></tr></thead><tbody>
<tr><td>Training cost</td><td>$O(1)$ (store data)</td><td>$O(nd\cdot\text{iters})$</td><td>$O(dn\log^{2}n)$</td><td>$O(n^{2}d)$ to $O(n^{3})$</td></tr>
<tr><td>Prediction cost</td><td>$O(nd)$ brute force, $O(\log n)$ with a KD-tree in low $d$</td><td>$O(d)$</td><td>$O(\text{depth})$</td><td>$O(n_{SV}\,d)$</td></tr>
<tr><td>Memory</td><td>$O(nd)$ — the whole data set</td><td>$O(d)$</td><td>$O(\text{nodes})$</td><td>$O(n_{SV}\,d)$</td></tr>
<tr><td>Scaling required</td><td>Yes, mandatory</td><td>Yes (for regularised fits)</td><td>No</td><td>Yes</td></tr>
<tr><td>Boundary shape</td><td>Arbitrary, data-driven</td><td>Hyperplane</td><td>Axis-aligned steps</td><td>Smooth nonlinear</td></tr>
<tr><td>High dimensions</td><td>Poor</td><td>Good (with regularisation)</td><td>Moderate</td><td>Good with a kernel</td></tr>
<tr><td>Handles new data</td><td>Instantly</td><td>Requires refit</td><td>Requires refit</td><td>Requires refit</td></tr>
<tr><td>Interpretability</td><td>Local examples only</td><td>Global coefficients</td><td>Global rules</td><td>Low</td></tr>
</tbody></table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<ul>
<li><strong>Why is KNN called lazy?</strong> It performs no estimation at training time; all
computation happens when a query arrives.</li>
<li><strong>What is the Minkowski distance for $p=1$, $p=2$ and $p\to\infty$?</strong> Manhattan,
Euclidean and Chebyshev respectively.</li>
<li><strong>What happens as $k$ increases?</strong> The boundary smooths, variance falls and bias
rises; at $k=n$ the prediction is the global majority class.</li>
<li><strong>Why must features be scaled?</strong> Because distance sums squared differences across
features, so a feature with a large numeric range dominates the metric.</li>
<li><strong>State the curse of dimensionality in one sentence.</strong> In high dimensions the volume
needed to contain a fixed fraction of the data approaches the whole space, so nearest neighbours are
no longer meaningfully near.</li>
<li><strong>Why is $k=1$'s error at most twice the Bayes error?</strong> Because the neighbour's label
is a random draw from the local posterior, and two independent draws from the same distribution
disagree with probability at most twice the Bayes error.</li>
</ul>
<h3>Long-answer questions (outline)</h3>
<ul>
<li><em>"Explain KNN, its distance metrics and its hyperparameters."</em> Outline: instance-based
definition; the Minkowski family and other metrics; the algorithm; $k$ and the bias-variance
trade-off; distance weighting; scaling; complexity with and without spatial indexes.</li>
<li><em>"Discuss the curse of dimensionality and its remedies for KNN."</em> Outline: the volume
argument with the $r=\frac12(0.1)^{1/d}$ computation; distance concentration; why KD-trees stop
helping; remedies — feature selection, PCA, metric learning, approximate indexes, switching model
class.</li>
<li><em>"Compare KNN with parametric classifiers."</em> Outline: no training versus training;
memory and latency; boundary flexibility; data requirements; high-dimensional behaviour;
interpretability; the consistency result versus the finite-sample reality.</li>
</ul>
<h3>Derivation-based questions</h3>
<ul>
<li>Show that $\big(\sum_j a_j^{p}\big)^{1/p}\to\max_j a_j$ as $p\to\infty$.</li>
<li>Derive the weighted regression estimate as a Nadaraya-Watson kernel smoother.</li>
<li>Show that the volume fraction of a $d$-dimensional unit cube within radius $r\le0.5$ is
$(2r)^{d}$, and hence derive $r=\frac12(0.1)^{1/d}$.</li>
<li>Derive the bias and variance of the $k$-NN regression estimate for a smooth target
function.</li>
</ul>
<h3>Common misconceptions</h3>
<ul>
<li>"KNN has no model, so it cannot overfit." $k=1$ overfits completely; the training error is
zero.</li>
<li>"More neighbours is always safer." Large $k$ underfits and, with imbalance, simply predicts the
majority class.</li>
<li>"Euclidean distance is the default, so the choice of metric does not matter." The metric defines
similarity, and different metrics give different neighbours and different predictions.</li>
<li>"KNN needs a training phase that can be optimised." There is nothing to optimise except $k$ and
the metric; the "training" is storage.</li>
<li>"KD-trees make KNN fast in any dimension." Their advantage disappears as dimensionality grows,
because bounding boxes stop pruning the search.</li>
</ul>
`,
  quiz: [
    {
      q: "The Minkowski distance of order $p\\to\\infty$ is:",
      options: ["The Euclidean distance", "The Manhattan distance", "The maximum absolute coordinate difference (Chebyshev distance)", "The sum of absolute differences"],
      answer: 2,
      explain: "As p grows, the largest term dominates the sum, so the limit is max_j |x_j - z_j|, the Chebyshev distance. Euclidean is p = 2 and Manhattan is p = 1.",
      level: "basic"
    },
    {
      q: "KNN is described as a lazy learner because:",
      options: ["It uses few features", "It does no estimation at training time and defers all work to prediction", "It always converges slowly", "It ignores the training labels"],
      answer: 1,
      explain: "Training is just storage; all computation happens at query time. It certainly uses the labels, and its speed of convergence is not what lazy means.",
      level: "basic"
    },
    {
      q: "With $k=1$, the training error of a KNN classifier is:",
      options: ["Always 0", "Always 50%", "Equal to the Bayes error", "Undefined"],
      answer: 0,
      explain: "Every training point is its own nearest neighbour at distance zero, so it is predicted with its own label. That is memorisation, and it is why k = 1 typically has poor test accuracy.",
      level: "intermediate"
    },
    {
      q: "Increasing $k$ in KNN:",
      options: ["Decreases both bias and variance", "Increases bias and decreases variance", "Decreases bias and increases variance", "Has no effect on either"],
      answer: 1,
      explain: "A larger neighbourhood averages over more points, which stabilises the prediction (lower variance) but smooths away local structure (higher bias). At k = n the prediction is the global majority class.",
      level: "intermediate"
    },
    {
      q: "In a uniform distribution over the unit cube, what radius around a point is needed to enclose 10% of the data when $d=100$?",
      options: ["About 0.05", "About 0.16", "About 0.40", "About 0.49"],
      answer: 3,
      explain: "r = 0.5 * 0.1^(1/100) = 0.5 * 0.9772 = 0.4886, which is 97.7% of the maximum possible radius of 0.5. This is the curse of dimensionality: local neighbourhoods become almost the whole space.",
      level: "advanced"
    },
    {
      q: "Two features are annual income in rupees (spread about 25,000) and age in years (spread about 10). What must be done before using Euclidean KNN?",
      options: ["Nothing, Euclidean distance is scale-free", "Standardise the features, otherwise income dominates the distance", "Use Manhattan distance instead, which is scale-free", "Convert both features to ranks only if they are correlated"],
      answer: 1,
      explain: "Euclidean distance sums squared differences in the original units, so a rupee difference swamps a year difference. No Minkowski metric is scale-free, and rank transformation is a possible but less standard fix; standardisation is the correct default.",
      level: "advanced"
    },
    {
      q: "KD-trees fail to speed up KNN queries in high dimensions because:",
      options: ["They store too few points", "The bounding boxes almost always intersect the query ball, so almost no branches can be pruned", "They cannot handle continuous features", "They require the labels to be sorted"],
      answer: 1,
      explain: "Pruning relies on a bounding box being entirely farther than the current k-th distance. As dimensionality grows, most boxes intersect the query ball, so the search degenerates to a linear scan; ball trees help a little but not asymptotically.",
      level: "advanced"
    }
  ],
  formulas: [
    { name: "Minkowski distance", tex: "d_p(x,z)=\\Big(\\sum_{j=1}^{d}|x_j-z_j|^{p}\\Big)^{1/p}", vars: "d = features, p >= 1 = order; p = 1 Manhattan, p = 2 Euclidean, p -> infinity Chebyshev", when: "Defining the neighbourhood in KNN; the choice of p is a modelling decision.", topic: "m2-11" },
    { name: "KNN classification rule", tex: "\\hat{y}(x)=\\arg\\max_{c}\\sum_{i\\in N_k(x)}\\mathbf{1}\\{y_i=c\\}", vars: "N_k(x) = indices of the k nearest neighbours, c = class label", when: "Unweighted majority vote over the k nearest training points.", topic: "m2-11" },
    { name: "Distance-weighted vote", tex: "\\hat{y}(x)=\\arg\\max_{c}\\sum_{i\\in N_k(x)}\\frac{1}{d(x,x_i)+\\epsilon}\\,\\mathbf{1}\\{y_i=c\\}", vars: "d(x,x_i) = distance to neighbour i, epsilon = small constant to avoid division by zero", when: "When closer neighbours should count more; also removes most ties.", topic: "m2-11" },
    { name: "KNN regression estimate", tex: "\\hat{f}(x)=\\frac{\\sum_{i\\in N_k(x)}w_i\\,y_i}{\\sum_{i\\in N_k(x)}w_i}", vars: "w_i = neighbour weights (1 for uniform, 1/d for distance weighting)", when: "Regression by KNN; equals a Nadaraya-Watson kernel estimate with k-NN bandwidth.", topic: "m2-11" },
    { name: "1-NN error bound", tex: "R_1\\le 2R^{*}", vars: "R_1 = asymptotic error of the 1-NN rule, R* = Bayes error", when: "Theoretical guarantee: the nearest-neighbour rule is never more than twice as bad as the optimum.", topic: "m2-11" },
    { name: "Volume fraction of a neighbourhood", tex: "\\frac{V(r)}{V_{\\text{cube}}}=(2r)^{d},\\qquad r=\\tfrac{1}{2}\\,\\phi^{1/d}", vars: "r <= 0.5 = radius inside a unit cube, d = dimensions, phi = target fraction of the data", when: "Quantifying the curse of dimensionality; r approaches 0.5 as d grows.", topic: "m2-11" }
  ]
},
);
