/* Module 2 - part: classification evaluation. Topic 1 of 2: confusion matrix. */
window.MPML_CONTENT = window.MPML_CONTENT || [];
window.MPML_CONTENT.push(
{
  id: "m2-17",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Confusion Matrix",
  subtitle: "The full tally of errors behind every classification metric",
  order: 17,
  summary: "A confusion matrix counts every true-versus-predicted class pair, so accuracy, precision, recall and every other scalar metric can be read straight off its cells.",
  tags: ["evaluation", "confusion matrix", "precision", "recall", "imbalanced data"],
  viz: null,
  body: String.raw`
<p class="lead">A confusion matrix is the raw evidence of a classifier's behaviour. Accuracy, precision, recall, F1, kappa and the area under the ROC curve are all arithmetic performed on its cells — once you can read the matrix, you can derive the metrics instead of memorising them.</p>

<h2>Conceptual Foundation</h2>

<h3>Definition</h3>
<p>Let a classifier $f$ assign each input $x$ one label from a finite set of $K$ classes $\mathcal{Y}=\{1,2,\dots,K\}$. Let a labelled evaluation set contain $N$ examples $(x_i, y_i)$ with $y_i\in\mathcal{Y}$, and let $\hat{y}_i=f(x_i)$ be the prediction. The <strong>confusion matrix</strong> is the $K\times K$ integer matrix $C$ whose entry is</p>
$$C_{ij}=\sum_{n=1}^{N}\mathbf{1}\{\,y_n=i\ \text{and}\ \hat{y}_n=j\,\}$$
<p>That is, $C_{ij}$ is the number of examples whose <em>true</em> class is $i$ and whose <em>predicted</em> class is $j$. The diagonal $C_{ii}$ counts correct predictions; every off-diagonal $C_{ij}$ with $i\neq j$ is a specific, named mistake — the model said $j$ when the truth was $i$. The matrix is also called an <em>error matrix</em> or a <em>contingency table</em> of truth against prediction.</p>
<p>The convention that matters, and the one used throughout this module: <strong>rows are the actual class, columns are the predicted class</strong>. Library functions in scikit-learn follow exactly this convention, so a row sum equals the number of examples that truly belong to that class and a column sum equals the number of examples the model assigned to it.</p>

<h3>The binary case: four cells, four names</h3>
<p>When $K=2$ the matrix has four cells and each cell has a standard abbreviation. Fix one class as the <em>positive</em> class (the class you are trying to detect) and the other as <em>negative</em>.</p>
<table class="tbl">
<thead><tr><th></th><th>Predicted positive</th><th>Predicted negative</th><th>Row total</th></tr></thead>
<tbody>
<tr><td><strong>Actual positive</strong></td><td>True Positive (TP)</td><td>False Negative (FN) — a miss</td><td>$P$</td></tr>
<tr><td><strong>Actual negative</strong></td><td>False Positive (FP) — a false alarm</td><td>True Negative (TN)</td><td>$N$</td></tr>
<tr><td><strong>Column total</strong></td><td>$\hat{P}$</td><td>$\hat{N}$</td><td>$N_{\text{total}}$</td></tr>
</tbody>
</table>
<p>The naming rule is mechanical: the first word says whether the prediction was right, the second says what the model predicted. A <em>false positive</em> is a prediction of positive that was false. A <em>false negative</em> is a prediction of negative that was false. Students very often swap FN and FP when writing formulas, which silently swaps precision with recall.</p>
<div class="callout tip"><p class="c-title">Intuition</p><p>Read the two error cells as two different human failures. A false negative is the smoke detector that stayed silent during a fire. A false positive is the detector that screamed at burnt toast. Both are errors, but they are not interchangeable, and the matrix keeps them apart.</p></div>

<h3>The multiclass case: one $k\times k$ table plus $K$ one-vs-rest tables</h3>
<p>For $K>2$ there is a single $K\times K$ matrix, and there are also $K$ derived $2\times 2$ matrices, one per class, obtained by the <em>one-vs-rest</em> (OvR) reduction. For class $k$:</p>
<ul>
<li>$TP_k=C_{kk}$ — truly class $k$ and predicted $k$.</li>
<li>$FN_k=\sum_{j\neq k}C_{kj}$ — truly class $k$ but predicted something else (the rest of row $k$).</li>
<li>$FP_k=\sum_{i\neq k}C_{ik}$ — not class $k$ but predicted $k$ (the rest of column $k$).</li>
<li>$TN_k=N-TP_k-FN_k-FP_k$ — correctly rejected everywhere else.</li>
</ul>
<p>This reduction is why precision and recall are meaningful per class in a multiclass problem, and why multiclass metrics are usually reported as a table with one row per class. As a concrete illustration, take the following $3\times 3$ matrix over classes A, B and C for $N=150$ test examples:</p>
<table class="tbl">
<thead><tr><th>Actual \ Predicted</th><th>A</th><th>B</th><th>C</th><th>Row total</th></tr></thead>
<tbody>
<tr><td><strong>A</strong></td><td>45</td><td>5</td><td>2</td><td>52</td></tr>
<tr><td><strong>B</strong></td><td>8</td><td>38</td><td>4</td><td>50</td></tr>
<tr><td><strong>C</strong></td><td>3</td><td>5</td><td>40</td><td>48</td></tr>
<tr><td><strong>Column total</strong></td><td>56</td><td>48</td><td>46</td><td>150</td></tr>
</tbody>
</table>
<p>For class B the one-vs-rest table is: $TP_B=38$, $FN_B=8+4=12$, $FP_B=5+5=10$, $TN_B=150-38-12-10=90$. Class B is therefore treated as "B versus {A, C}" and all the binary formulas apply unchanged. The same matrix read as three separate binary problems gives three different sensitivities, which is exactly the information a single accuracy number destroys.</p>

<h3>How to read a matrix</h3>
<p>Reading a confusion matrix is a fixed procedure, and it repays practice because exam questions are usually "interpret this table".</p>
<div class="steps"><ol>
<li><strong>Check the totals.</strong> Do the row sums add to $N$? Do the column sums also add to $N$? If not, the matrix is mis-transposed or examples were dropped.</li>
<li><strong>Read the diagonal.</strong> The diagonal entries are the correct predictions. Their sum divided by $N$ is accuracy.</li>
<li><strong>Find the largest off-diagonal cell.</strong> That is the dominant failure mode, and it names a specific pair of classes to investigate. In the table above the largest is $C_{BA}=8$: real B objects are being called A.</li>
<li><strong>Compare rows.</strong> A row with a small diagonal relative to its total is a class the model cannot recall. Above, row B has $38/50=0.76$, the weakest recall of the three.</li>
<li><strong>Compare columns.</strong> A column with many off-diagonal entries is a class the model over-predicts — it acts as an attractor. Column A totals 56 while only 52 examples are truly A, so A is over-assigned.</li>
<li><strong>Look for asymmetry.</strong> $C_{AB}=5$ but $C_{BA}=8$ means the confusion is directional. Symmetric confusion usually means the two classes genuinely overlap in feature space; strongly asymmetric confusion usually means a class-prior or threshold problem.</li>
</ol></div>

<h3>Class imbalance and why the matrix beats accuracy</h3>
<p>Accuracy is $\sum_i C_{ii}/N$, a single number that weights every example equally. When one class dominates, a degenerate classifier that predicts the majority class always can score very high accuracy while being useless. Consider a screening test on 1,000 patients of whom 20 have the disease. The rule "always predict healthy" achieves $(0+980)/1000=0.98$ accuracy, with recall $0/20=0$: it detects nobody. Accuracy has told you the model is 98% right; the matrix tells you it is 100% useless for the task you built it for.</p>
<p>The reason is structural, not a matter of taste. If the positive prevalence is $\pi=P(Y=1)$ and $\pi$ is small, then the all-negative rule scores $1-\pi$, which is close to 1 by construction. Accuracy is therefore not comparable across datasets with different prevalence, and it is not a meaningful target when $\pi$ is small. The matrix exposes the two error counts separately, so you can see which error the model is making and price it correctly.</p>

<h3>Normalised confusion matrices</h3>
<p>Raw counts are hard to compare when class sizes differ. Normalising removes the scale and exposes rates. There are three standard normalisations:</p>
<ul>
<li><strong>Row normalisation</strong> (normalise over the true class): divide row $i$ by its total. Cell $(i,j)$ becomes the estimated $P(\hat{Y}=j\mid Y=i)$, so the diagonal becomes per-class recall. This is the most useful normalisation for diagnosis.</li>
<li><strong>Column normalisation</strong> (normalise over the predicted class): divide column $j$ by its total. Cell $(i,j)$ becomes the estimated $P(Y=i\mid\hat{Y}=j)$, so the diagonal becomes per-class precision. This answers "when the model says $j$, how often is it right?".</li>
<li><strong>Global normalisation</strong>: divide the whole matrix by $N$. Cell $(i,j)$ is the joint frequency of truth $i$ and prediction $j$; the diagonal sums to accuracy.</li>
</ul>
<p>For the $3\times 3$ matrix above the row-normalised version is $\begin{bmatrix}0.8654 & 0.0962 & 0.0385\\ 0.1600 & 0.7600 & 0.0800\\ 0.0625 & 0.1042 & 0.8333\end{bmatrix}$. Every row now sums to 1, and the visual pattern of dark diagonal cells versus light off-diagonal cells is much easier to scan than the counts. Plotting the normalised matrix as a heat map is the single most informative diagnostic plot in applied classification.</p>

<h3>Multi-label confusion matrices</h3>
<p>In multi-label classification each example may carry several labels at once (a news article tagged "finance" and "urgent"), so predictions cannot be forced into a single $k\times k$ table. Two constructions are used.</p>
<p><strong>Per-label binary matrices.</strong> Treat each label as an independent binary problem and report one $2\times 2$ matrix per label. An example counts as $TP$ for label $\ell$ if $\ell$ is both true and predicted, $FP$ if predicted but not true, $FN$ if true but not predicted, and $TN$ only if neither. Because $TN$ counts examples that have nothing to do with the label, per-label $TN$ values are enormous and dominated by the empty-label majority — which is why $TN$-based metrics such as accuracy and specificity are near 1 and uninformative in multi-label settings.</p>
<p><strong>The $k\times(k+1)$ or subset matrix.</strong> Alternatively, use one column per label plus a "no label predicted" column, and one row per true label plus a "no true label" row. This keeps the exact-set error visible but grows quadratically.</p>
<p>The practical consequence: in multi-label work, precision, recall and their micro/macro averages are the standard report, and a single accuracy figure is almost never quoted. Micro-averaging is the default because it lets frequently occurring labels dominate, matching how the classifier's errors actually accumulate.</p>

<h3>Cost-sensitive reading: which error is worse?</h3>
<p>The matrix is symmetric in appearance but rarely in consequence. A false negative in cancer screening may cost a life; a false positive may cost one follow-up test. A false positive in spam filtering costs a lost business email; a false negative costs one annoying message. The matrix separates the two error counts precisely so they can be priced separately. If a false positive costs $c_{FP}$ and a false negative costs $c_{FN}$, the empirical cost of a model is</p>
$$\hat{L}=c_{FP}\cdot\sum_{i\neq j}C_{ij}\ \text{restricted to negative truth} + c_{FN}\cdot\sum C_{ij}\ \text{restricted to positive truth}$$
<p>and two models can be ranked by $\hat{L}$ instead of by accuracy. A model with lower accuracy but far fewer costly errors is the better model. Section 5 works this out numerically.</p>

<h3>Where confusion matrices are used</h3>
<p>Medical screening and diagnostic triage (which error is fatal); credit-default and fraud models (where the positive class is a fraction of a percent); search and recommendation (where a false positive wastes a slot); manufacturing defect detection; speech recognition, where the off-diagonal structure reveals which phonemes are systematically merged; and NLP, where the matrix over parts of speech or intent labels is the standard error analysis artefact. In every one of these, the diagonal alone is a summary and the off-diagonal structure is the finding.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$N$</td><td>Total number of examples in the evaluation set</td></tr>
<tr><td>$K$</td><td>Number of classes</td></tr>
<tr><td>$C_{ij}$</td><td>Count of examples with true class $i$ and predicted class $j$</td></tr>
<tr><td>$TP,FP,FN,TN$</td><td>True positives, false positives, false negatives, true negatives for one chosen positive class</td></tr>
<tr><td>$P$</td><td>Number of actual positives, $P=TP+FN$</td></tr>
<tr><td>$N_{\text{neg}}$</td><td>Number of actual negatives, $N_{\text{neg}}=FP+TN$</td></tr>
<tr><td>$\hat{P}$</td><td>Number of predicted positives, $\hat{P}=TP+FP$</td></tr>
<tr><td>$\pi$</td><td>Prevalence, the proportion of positives, $\pi=P/N$</td></tr>
<tr><td>$c_{FP},c_{FN}$</td><td>Cost of one false positive and one false negative</td></tr>
</tbody>
</table>

<h3>Every scalar metric as a function of the four cells</h3>
<p>All of the following hold for a fixed positive class; multiclass versions are obtained by applying them once per class with the one-vs-rest reduction.</p>
<p><strong>Accuracy</strong> — the fraction of all examples classified correctly:</p>
$$\mathrm{Acc}=\frac{TP+TN}{TP+FP+FN+TN}=\frac{TP+TN}{N}$$
<p><strong>Error rate</strong> — its complement, the fraction misclassified: $\mathrm{Err}=1-\mathrm{Acc}=(FP+FN)/N$.</p>
<p><strong>Precision</strong> (positive predictive value) — of the examples the model <em>called</em> positive, what fraction truly are:</p>
$$\mathrm{Prec}=\frac{TP}{TP+FP}=\frac{TP}{\hat{P}}$$
<p><strong>Recall</strong> (sensitivity, true positive rate, TPR, hit rate) — of the examples that truly <em>are</em> positive, what fraction the model found:</p>
$$\mathrm{Rec}=\frac{TP}{TP+FN}=\frac{TP}{P}$$
<p><strong>Specificity</strong> (true negative rate, TNR, selectivity) — of the true negatives, what fraction were correctly rejected:</p>
$$\mathrm{Spec}=\frac{TN}{TN+FP}=\frac{TN}{N_{\text{neg}}}$$
<p><strong>False positive rate</strong> and <strong>false negative rate</strong> — the complements of the two above:</p>
$$\mathrm{FPR}=\frac{FP}{TN+FP}=1-\mathrm{Spec},\qquad \mathrm{FNR}=\frac{FN}{TP+FN}=1-\mathrm{Rec}$$
<p><strong>F1 score</strong> — the harmonic mean of precision and recall, written directly in cells:</p>
$$F_1=\frac{2}{\dfrac{1}{\mathrm{Prec}}+\dfrac{1}{\mathrm{Rec}}}=\frac{2\,TP}{2\,TP+FP+FN}$$
<p><strong>Balanced accuracy</strong> — the unweighted mean of the two class-wise accuracies, which neutralises imbalance:</p>
$$\mathrm{BA}=\frac{\mathrm{Rec}+\mathrm{Spec}}{2}=\frac{1}{2}\left(\frac{TP}{P}+\frac{TN}{N_{\text{neg}}}\right)$$
<p><strong>Matthews correlation coefficient</strong> — a single-cell summary that uses all four cells symmetrically and stays honest under imbalance:</p>
$$\mathrm{MCC}=\frac{TP\cdot TN-FP\cdot FN}{\sqrt{(TP+FP)(TP+FN)(TN+FP)(TN+FN)}}$$

<h3>Multiclass aggregation</h3>
<p>With per-class precision $\mathrm{Prec}_k$, recall $\mathrm{Rec}_k$ and support $n_k=\sum_j C_{kj}$ (the number of true examples of class $k$):</p>
$$\mathrm{Prec}_{\text{macro}}=\frac{1}{K}\sum_{k=1}^{K}\mathrm{Prec}_k,\qquad \mathrm{Prec}_{\text{micro}}=\frac{\sum_k TP_k}{\sum_k (TP_k+FP_k)}$$
$$\mathrm{Prec}_{\text{weighted}}=\frac{1}{N}\sum_{k=1}^{K} n_k\,\mathrm{Prec}_k$$
<p>In single-label multiclass, $\sum_k TP_k=\mathrm{trace}(C)$ and $\sum_k(TP_k+FP_k)=N$, so micro-precision, micro-recall and micro-F1 all collapse to the accuracy $\mathrm{trace}(C)/N$. Micro-averaging therefore re-weights classes by their frequency, macro-averaging gives every class equal weight, and weighted averaging sits in between using the class supports.</p>

<h3>Deriving the cost-sensitive decision rule</h3>
<p>Suppose the model outputs an estimated probability $p=P(Y=1\mid x)$. If we predict positive, the expected cost is $c_{FP}(1-p)$; if we predict negative, it is $c_{FN}\,p$. Predicting positive is cheaper when</p>
$$c_{FP}(1-p)<c_{FN}\,p\ \Longrightarrow\ \frac{p}{1-p}>\frac{c_{FP}}{c_{FN}}$$
<p>Solving for $p$ gives the optimal threshold</p>
$$p^{*}=\frac{c_{FN}}{c_{FN}+c_{FP}}=\frac{1}{1+c_{FP}/c_{FN}}$$
<p>With equal costs this returns $p^{*}=0.5$, the familiar default. With $c_{FN}=100\,c_{FP}$ it returns $p^{*}=100/101\approx 0.9901$ for predicting <em>negative</em>, equivalently a threshold of about $0.0099$ for predicting positive: when a miss is a hundred times worse than a false alarm, almost any suspicion should be reported. The threshold is a decision about costs, not a property of the classifier, and moving it traces out the trade-off curve discussed in the next topic.</p>

<h3>Conditions, properties and limitations</h3>
<ul>
<li>The matrix is only defined relative to a fixed decision threshold and a fixed evaluation set. Changing either changes it.</li>
<li>Row and column sums are not interchangeable; transposing the matrix swaps precision and recall.</li>
<li>Counts are estimates from a finite sample. A cell with 3 observations carries much more uncertainty than one with 300, and confidence intervals on per-class recall can be wide. Bootstrapping the evaluation set is the standard remedy.</li>
<li>Every derived metric assumes each example is independent and identically distributed; grouped or time-ordered data violate this and inflate all estimates.</li>
<li>Precision is undefined when $TP+FP=0$ (the model never predicts positive) and recall is undefined when $TP+FN=0$ (there are no positives). Libraries conventionally return 0 with a warning; the honest reading is "undefined".</li>
<li>A confusion matrix is a summary of performance, not a causal explanation of errors. It tells you <em>what</em> was confused, never <em>why</em>.</li>
</ul>

<h2>Algorithm and Working</h2>
<p>Constructing and using a confusion matrix is a short, deterministic procedure with no training involved — it is pure evaluation on held-out data.</p>
<div class="steps"><ol>
<li>Hold out a labelled evaluation set that the model has never seen. Training-set matrices are meaningless.</li>
<li>Fix the label order $\ell_1,\dots,\ell_K$ explicitly, so that rows and columns are aligned and comparable across runs.</li>
<li>Obtain a hard prediction $\hat{y}_n$ for every example. If the model outputs probabilities, apply the chosen threshold first; the threshold choice is part of the model being evaluated.</li>
<li>Increment $C_{ij}$ where $i$ is the index of $y_n$ and $j$ the index of $\hat{y}_n$. One pass over $N$ examples.</li>
<li>Verify that the grand total is $N$ and that no label appeared only in predictions (an unseen predicted label is a real bug, not a rounding artefact).</li>
<li>Optionally normalise by rows or columns, and inspect the off-diagonal structure.</li>
<li>Reduce to per-class $TP,FP,FN,TN$ and compute the scalar metrics; aggregate by macro, micro or weighted averaging as the task requires.</li>
</ol></div>
<pre><code class="lang-text">BUILD-CONFUSION-MATRIX(y_true, y_pred, labels)
  K = length(labels)
  index = map from label to position in labels
  C = K x K matrix of zeros
  for n = 1 to N
      i = index[y_true[n]]
      j = index[y_pred[n]]
      C[i][j] = C[i][j] + 1
  return C

READ-CELLS(C, k)
  TP = C[k][k]
  FN = sum over j != k of C[k][j]
  FP = sum over i != k of C[i][k]
  TN = total(C) - TP - FN - FP
  return (TP, FP, FN, TN)

METRICS(TP, FP, FN, TN)
  precision = TP / (TP + FP)        if TP + FP > 0 else undefined
  recall    = TP / (TP + FN)        if TP + FN > 0 else undefined
  accuracy  = (TP + TN) / (TP + FP + FN + TN)
  f1        = 2*TP / (2*TP + FP + FN) if 2*TP + FP + FN > 0 else 0
  return (precision, recall, accuracy, f1)</code></pre>
<p><strong>Complexity.</strong> Building the matrix costs $O(N)$ time and $O(K^2)$ space. Reading all $K$ one-vs-rest reductions naively costs $O(K^3)$ if you rescan the matrix for each class, or $O(K^2)$ if you accumulate row and column sums once and reuse them — which is what any competent implementation does. Normalising is $O(K^2)$. None of this depends on the model, so evaluation is always cheap relative to training.</p>
<p><strong>Choices that are actually hyperparameters in disguise.</strong> The threshold, the label set (including whether to merge rare classes into "other"), and the evaluation sample size are all decisions that change the matrix. Reporting a matrix without stating the threshold and the evaluation set is incomplete reporting.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Complete: it preserves all the information a hard-labelled evaluation set contains about a classifier, so every scalar metric can be recomputed from it later.</li>
<li>Diagnostic: it identifies <em>which</em> classes are confused with <em>which</em>, which no single number can do.</li>
<li>Imbalance-aware when read correctly: it separates the two error types, so a misleading 98% accuracy is immediately exposed.</li>
<li>Cost-flexible: any cost matrix can be applied to the same table without re-running the model.</li>
<li>Model-agnostic and cheap: works for any classifier, costs one pass over the test set.</li>
<li>Directly comparable across models only when the evaluation set is fixed — a strong reason to publish the matrix alongside the score.</li>
</ul>
<h3>Disadvantages and limitations</h3>
<ul>
<li>Not a scalar: it cannot rank models on its own, and any single number you extract from it re-introduces a weighting choice.</li>
<li>Grows quadratically: with hundreds of classes the table becomes unreadable, and off-diagonal structure must be summarised (top confusions, hierarchical grouping).</li>
<li>Threshold-dependent: one matrix is one operating point, so it hides the full trade-off that ROC and precision-recall curves show.</li>
<li>Blind to confidence: it discards the predicted probability, so a near-certain error and a coin-flip error are counted identically.</li>
<li>Silent about severity: for ordinal classes it treats confusing "mild" with "severe" exactly like confusing "mild" with "none", although the consequences differ.</li>
<li>Sampling noise: small cells are unstable, and per-class metrics on rare classes can swing wildly between folds.</li>
</ul>
<p><strong>Use it when</strong> you need to understand a classifier rather than merely score it, when classes are imbalanced, when error costs differ, or when you must justify a model to a domain expert. <strong>Prefer a curve or a ranking metric</strong> (ROC-AUC, average precision) when you are comparing models across operating points, and <strong>prefer a proper scoring rule</strong> (log loss, Brier score) when the quality of the probabilities themselves matters.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — every metric from a 3-class matrix</p>
<p><strong>Given.</strong> A 3-class classifier (A, B, C) evaluated on $N=150$ examples produces the matrix below, rows = actual, columns = predicted.</p>
<table class="tbl">
<thead><tr><th>Actual \ Predicted</th><th>A</th><th>B</th><th>C</th><th>Row total</th></tr></thead>
<tbody>
<tr><td><strong>A</strong></td><td>45</td><td>5</td><td>2</td><td>52</td></tr>
<tr><td><strong>B</strong></td><td>8</td><td>38</td><td>4</td><td>50</td></tr>
<tr><td><strong>C</strong></td><td>3</td><td>5</td><td>40</td><td>48</td></tr>
<tr><td><strong>Column total</strong></td><td>56</td><td>48</td><td>46</td><td>150</td></tr>
</tbody>
</table>
<p><strong>Find.</strong> Accuracy, per-class precision, per-class recall, per-class F1, and the macro averages of all three.</p>
<p><strong>Formula.</strong> $\mathrm{Prec}_k=\frac{TP_k}{TP_k+FP_k}$, $\mathrm{Rec}_k=\frac{TP_k}{TP_k+FN_k}$, $F1_k=\frac{2\,TP_k}{2\,TP_k+FP_k+FN_k}$, $\mathrm{Acc}=\frac{\operatorname{trace}(C)}{N}$, macro $=\frac{1}{K}\sum_k$.</p>
<p><strong>Step 1 — accuracy.</strong> Diagonal sum $=45+38+40=123$. Errors $=150-123=27$, which matches the off-diagonal cells $5+2+8+4+3+5=27$. So $\mathrm{Acc}=\frac{123}{150}=0.8200$ and the error rate is $0.1800$.</p>
<p><strong>Step 2 — class A (A vs rest).</strong> $TP_A=45$, $FN_A=5+2=7$, $FP_A=8+3=11$, $TN_A=150-45-7-11=87$. Precision $=\frac{45}{45+11}=\frac{45}{56}=0.8036$. Recall $=\frac{45}{45+7}=\frac{45}{52}=0.8654$. $F1=\frac{2\cdot45}{2\cdot45+11+7}=\frac{90}{108}=0.8333$.</p>
<p><strong>Step 3 — class B.</strong> $TP_B=38$, $FN_B=8+4=12$, $FP_B=5+5=10$, $TN_B=150-38-12-10=90$. Precision $=\frac{38}{48}=0.7917$. Recall $=\frac{38}{50}=0.7600$. $F1=\frac{76}{76+10+12}=\frac{76}{98}=0.7755$.</p>
<p><strong>Step 4 — class C.</strong> $TP_C=40$, $FN_C=3+5=8$, $FP_C=2+4=6$, $TN_C=150-40-8-6=96$. Precision $=\frac{40}{46}=0.8696$. Recall $=\frac{40}{48}=0.8333$. $F1=\frac{80}{80+6+8}=\frac{80}{94}=0.8511$.</p>
<p><strong>Step 5 — macro averages.</strong> Macro precision $=\frac{0.8036+0.7917+0.8696}{3}=\frac{2.4649}{3}=0.8216$. Macro recall $=\frac{0.8654+0.7600+0.8333}{3}=\frac{2.4587}{3}=0.8196$. Macro F1 $=\frac{0.8333+0.7755+0.8511}{3}=\frac{2.4599}{3}=0.8200$.</p>
<p><strong>Answer.</strong> Accuracy $=0.8200$; per class (A, B, C) precision $=(0.8036,\,0.7917,\,0.8696)$, recall $=(0.8654,\,0.7600,\,0.8333)$, F1 $=(0.8333,\,0.7755,\,0.8511)$; macro precision $=0.8216$, macro recall $=0.8196$, macro F1 $=0.8200$. Note that micro-F1 here equals accuracy, because $123/150=0.82$ — with balanced supports, macro and micro happen to agree closely.</p>
<p class="p-note"><strong>Common mistake.</strong> Using the column total as the denominator of recall. Recall divides by the <em>row</em> total (how many truly belong to the class); precision divides by the <em>column</em> total (how many were predicted as the class). Using 56 instead of 52 for class A recall gives 0.8036 instead of 0.8654.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — a misleading 98% accuracy under imbalance</p>
<p><strong>Given.</strong> A disease-screening classifier is evaluated on 1,000 patients, of whom 20 have the disease. Its confusion matrix is $TP=12$, $FN=8$, $FP=98$, $TN=882$. A colleague proposes the trivial rule "predict healthy for everyone".</p>
<p><strong>Find.</strong> Accuracy, recall, precision, specificity, F1 and balanced accuracy for both the classifier and the trivial rule, and the row-normalised matrix of the classifier.</p>
<p><strong>Formula.</strong> As in the Mathematical Foundation; balanced accuracy $=\frac{\mathrm{Rec}+\mathrm{Spec}}{2}$.</p>
<p><strong>Step 1 — check the totals.</strong> Positives $=12+8=20$; negatives $=98+882=980$; $20+980=1000$. Predicted positive $=12+98=110$; predicted negative $=8+882=890$; total $1000$. Consistent.</p>
<p><strong>Step 2 — classifier accuracy.</strong> $\frac{12+882}{1000}=\frac{894}{1000}=0.8940$.</p>
<p><strong>Step 3 — classifier rates.</strong> Recall $=\frac{12}{20}=0.6000$. Precision $=\frac{12}{110}=0.1091$. Specificity $=\frac{882}{980}=0.9000$. F1 $=\frac{2\cdot12}{2\cdot12+98+8}=\frac{24}{130}=0.1846$. Balanced accuracy $=\frac{0.6000+0.9000}{2}=0.7500$.</p>
<p><strong>Step 4 — trivial rule.</strong> $TP=0$, $FN=20$, $FP=0$, $TN=980$. Accuracy $=\frac{980}{1000}=0.9800$. Recall $=\frac{0}{20}=0$. Precision is $0/0$: undefined, reported as 0 by convention. Specificity $=\frac{980}{980}=1.0000$. F1 $=0$. Balanced accuracy $=\frac{0+1}{2}=0.5000$.</p>
<p><strong>Step 5 — normalise.</strong> Row 1 (actual positive): $\frac{12}{20}=0.60$ and $\frac{8}{20}=0.40$. Row 2 (actual negative): $\frac{98}{980}=0.10$ and $\frac{882}{980}=0.90$. Matrix $=\begin{bmatrix}0.60 & 0.40\\ 0.10 & 0.90\end{bmatrix}$.</p>
<p><strong>Answer.</strong> The real classifier scores accuracy $0.8940$, recall $0.6000$, precision $0.1091$, F1 $0.1846$, balanced accuracy $0.7500$. The trivial rule scores accuracy $0.9800$ — higher — with recall $0$, F1 $0$ and balanced accuracy $0.5000$. Accuracy ranks the useless rule first; every matrix-derived metric ranks it last.</p>
<p class="p-note"><strong>Common mistake.</strong> Concluding that the real classifier is "worse than doing nothing". Accuracy is maximised by the majority class, not by usefulness. On a task with 2% prevalence, always quoting accuracy is a reporting error; quote recall, precision, F1 or balanced accuracy, and show the matrix.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (intermediate) — cost-sensitive reading of three models</p>
<p><strong>Given.</strong> The same screening task has 200 patients, 75 positive and 125 negative. A false positive costs $c_{FP}=500$ rupees (one repeat test); a false negative costs $c_{FN}=50{,}000$ rupees (a missed case). Three decision rules give: Model A $TP=60$, $FP=30$, $FN=15$, $TN=95$; Model B $TP=70$, $FP=60$, $FN=5$, $TN=65$; Model C (always positive) $TP=75$, $FP=125$, $FN=0$, $TN=0$.</p>
<p><strong>Find.</strong> Accuracy and total cost for each, and the optimal decision threshold.</p>
<p><strong>Formula.</strong> $\hat{L}=c_{FP}\,FP+c_{FN}\,FN$; optimal threshold $p^{*}=\frac{c_{FN}}{c_{FN}+c_{FP}}$ for predicting positive.</p>
<p><strong>Step 1 — Model A.</strong> Accuracy $=\frac{60+95}{200}=\frac{155}{200}=0.7750$. Cost $=500\cdot30+50{,}000\cdot15=15{,}000+750{,}000=765{,}000$ rupees, that is ₹7,65,000. Per patient $=765{,}000/200=3{,}825$ rupees.</p>
<p><strong>Step 2 — Model B.</strong> Accuracy $=\frac{70+65}{200}=\frac{135}{200}=0.6750$. Cost $=500\cdot60+50{,}000\cdot5=30{,}000+250{,}000=280{,}000$ rupees, that is ₹2,80,000. Per patient $=1{,}400$ rupees.</p>
<p><strong>Step 3 — Model C.</strong> Accuracy $=\frac{75+0}{200}=0.3750$. Cost $=500\cdot125+50{,}000\cdot0=62{,}500+0=62{,}500$ rupees, that is ₹62,500. Per patient $=312.50$ rupees.</p>
<p><strong>Step 4 — threshold.</strong> $p^{*}=\frac{50{,}000}{50{,}000+500}=\frac{50{,}000}{50{,}500}=0.9901$. So predict negative only when the estimated probability of disease is below $0.9901$ — equivalently, predict positive as soon as that probability exceeds $1-0.9901=0.0099$. The cost ratio $c_{FN}/c_{FP}=100$ is the reason.</p>
<p><strong>Answer.</strong> Accuracy ranks A ($0.7750$) &gt; B ($0.6750$) &gt; C ($0.3750$), but cost ranks C (₹62,500) &lt; B (₹2,80,000) &lt; A (₹7,65,000). With a 100:1 cost ratio, the always-positive rule is genuinely optimal at the aggregate level: it buys total recall for ₹62,500, cheaper than any of the "better" classifiers.</p>
<p class="p-note"><strong>Common mistake.</strong> Choosing Model A because its accuracy is highest. Accuracy is the special case of expected cost with $c_{FP}=c_{FN}$ and a 0.5 threshold; when the costs are unequal, the correct objective is the cost-weighted one. The other trap is forgetting that "always positive" is only acceptable here because the follow-up test is cheap and harmless — the cost matrix, not the accuracy, decided that.</p>
</div>

<div class="problem">
<p class="p-title">Problem 4 (advanced, interview style) — multi-label per-label matrices</p>
<p><strong>Given.</strong> A document tagger assigns four independent labels. Aggregated over the test set, per-label counts are: spam $TP=18$, $FP=4$, $FN=6$; urgent $TP=9$, $FP=3$, $FN=11$; finance $TP=25$, $FP=5$, $FN=5$; personal $TP=30$, $FP=8$, $FN=2$.</p>
<p><strong>Find.</strong> Per-label precision, recall and F1, plus micro-averaged and macro-averaged precision, recall and F1.</p>
<p><strong>Formula.</strong> $\mathrm{Prec}=\frac{TP}{TP+FP}$, $\mathrm{Rec}=\frac{TP}{TP+FN}$, $F1=\frac{2TP}{2TP+FP+FN}$; micro sums the cells across labels first, macro averages the per-label scores.</p>
<p><strong>Step 1 — per label.</strong> spam: $\mathrm{Prec}=\frac{18}{22}=0.8182$, $\mathrm{Rec}=\frac{18}{24}=0.7500$, $F1=\frac{36}{36+4+6}=\frac{36}{46}=0.7826$. urgent: $\mathrm{Prec}=\frac{9}{12}=0.7500$, $\mathrm{Rec}=\frac{9}{20}=0.4500$, $F1=\frac{18}{18+3+11}=\frac{18}{32}=0.5625$. finance: $\mathrm{Prec}=\frac{25}{30}=0.8333$, $\mathrm{Rec}=\frac{25}{30}=0.8333$, $F1=\frac{50}{60}=0.8333$. personal: $\mathrm{Prec}=\frac{30}{38}=0.7895$, $\mathrm{Rec}=\frac{30}{32}=0.9375$, $F1=\frac{60}{60+8+2}=\frac{60}{70}=0.8571$.</p>
<p><strong>Step 2 — micro totals.</strong> $\sum TP=18+9+25+30=82$; $\sum FP=4+3+5+8=20$; $\sum FN=6+11+5+2=24$. Micro precision $=\frac{82}{82+20}=\frac{82}{102}=0.8039$. Micro recall $=\frac{82}{82+24}=\frac{82}{106}=0.7736$. Micro $F1=\frac{2\cdot82}{2\cdot82+20+24}=\frac{164}{208}=0.7885$.</p>
<p><strong>Step 3 — macro averages.</strong> Macro precision $=\frac{0.8182+0.7500+0.8333+0.7895}{4}=\frac{3.1910}{4}=0.7977$. Macro recall $=\frac{0.7500+0.4500+0.8333+0.9375}{4}=\frac{2.9708}{4}=0.7427$. Macro $F1=\frac{0.7826+0.5625+0.8333+0.8571}{4}=\frac{3.0355}{4}=0.7589$.</p>
<p><strong>Answer.</strong> Micro-F1 $=0.7885$, macro-F1 $=0.7589$. Macro is lower because the weak label "urgent" (recall $0.45$) counts as much as the strong label "personal", while micro weights each label by how often it occurs.</p>
<p class="p-note"><strong>Common mistake.</strong> Assuming macro-F1 must equal the harmonic mean of macro-precision and macro-recall. Here that harmonic mean is $\frac{2(0.7977)(0.7427)}{0.7977+0.7427}=0.7692$, not $0.7589$. Macro-F1 is the average of per-class F1 values, and averaging is not linear in the harmonic mean.</p>
</div>

<h2>Python Implementation</h2>
<p>Imports: <code>numpy</code> and, for the second block, <code>scikit-learn</code>. Both snippets run as written.</p>
<p>The first block builds the matrix and every metric from scratch, so nothing is hidden behind a library call.</p>
<pre><code class="lang-python">import numpy as np

def confusion_matrix(y_true, y_pred, labels=None):
    """Rows = actual class, columns = predicted class (sklearn convention)."""
    y_true = np.asarray(y_true)
    y_pred = np.asarray(y_pred)
    if labels is None:
        labels = np.unique(np.concatenate([y_true, y_pred]))
    labels = list(labels)
    pos = {lab: i for i, lab in enumerate(labels)}
    cm = np.zeros((len(labels), len(labels)), dtype=int)
    for t, p in zip(y_true, y_pred):
        cm[pos[t], pos[p]] += 1          # one increment per example: O(N)
    return cm, labels

def ovr_cells(cm, k):
    """One-vs-rest TP, FP, FN, TN for class index k."""
    tp = cm[k, k]
    fn = cm[k, :].sum() - tp             # rest of row k
    fp = cm[:, k].sum() - tp             # rest of column k
    tn = cm.sum() - tp - fn - fp
    return tp, fp, fn, tn

def report(cm, labels):
    total = cm.sum()
    print(f"accuracy = {np.trace(cm)}/{total} = {np.trace(cm)/total:.4f}")
    P, R, F = [], [], []
    for k, lab in enumerate(labels):
        tp, fp, fn, tn = ovr_cells(cm, k)
        prec = tp / (tp + fp) if tp + fp else float("nan")
        rec  = tp / (tp + fn) if tp + fn else float("nan")
        spec = tn / (tn + fp) if tn + fp else float("nan")
        f1   = 2 * tp / (2 * tp + fp + fn)
        P.append(prec); R.append(rec); F.append(f1)
        print(f"{lab}: TP={tp} FP={fp} FN={fn} TN={tn} "
              f"prec={prec:.4f} rec={rec:.4f} spec={spec:.4f} f1={f1:.4f}")
    print(f"macro  P={np.mean(P):.4f} R={np.mean(R):.4f} F1={np.mean(F):.4f}")
    micro_p = np.trace(cm) / total
    print(f"micro  P={micro_p:.4f} R={micro_p:.4f} F1={micro_p:.4f}")
    print("row-normalised:\n", np.round(cm / cm.sum(axis=1, keepdims=True), 4))

# the 3-class example from Problem 1
y_true = np.array(["A"]*52 + ["B"]*50 + ["C"]*48)
y_pred = np.array(
    ["A"]*45 + ["B"]*5  + ["C"]*2 +     # 52 true A
    ["A"]*8  + ["B"]*38 + ["C"]*4 +     # 50 true B
    ["A"]*3  + ["B"]*5  + ["C"]*40      # 48 true C
)
cm, labels = confusion_matrix(y_true, y_pred, labels=["A", "B", "C"])
print(cm)
report(cm, labels)</code></pre>
<p>The loop in <code>confusion_matrix</code> is the whole algorithm: one increment per example. <code>ovr_cells</code> is where students go wrong in exams — <code>fn</code> is the remainder of the <em>row</em>, <code>fp</code> the remainder of the <em>column</em>. The <code>report</code> function prints exactly the numbers derived in Problem 1: accuracy 0.8200, per-class F1 0.8333 / 0.7755 / 0.8511, macro F1 0.8200, and a row-normalised matrix whose rows each sum to 1.0. Expected output of <code>print(cm)</code> is the 3-by-3 integer matrix itself.</p>
<p>The second block reproduces the same numbers with scikit-learn, which is what you should use in practice; the from-scratch version is for understanding and for when you need a metric scikit-learn does not provide.</p>
<pre><code class="lang-python">import numpy as np
from sklearn.metrics import confusion_matrix, classification_report

y_true = np.array(["A"]*52 + ["B"]*50 + ["C"]*48)
y_pred = np.array(
    ["A"]*45 + ["B"]*5  + ["C"]*2 +
    ["A"]*8  + ["B"]*38 + ["C"]*4 +
    ["A"]*3  + ["B"]*5  + ["C"]*40
)

# labels= fixes the row/column order; without it sklearn sorts alphabetically
cm = confusion_matrix(y_true, y_pred, labels=["A", "B", "C"])
print(cm)
# [[45  5  2]
#  [ 8 38  4]
#  [ 3  5 40]]

# normalise by row (true label) -> per-class recall on the diagonal
print(np.round(cm / cm.sum(axis=1, keepdims=True), 4))

print(classification_report(y_true, y_pred,
                            labels=["A", "B", "C"], digits=4))
#               precision    recall  f1-score   support
#             A     0.8036    0.8654    0.8333        52
#             B     0.7917    0.7600    0.7755        50
#             C     0.8696    0.8333    0.8511        48
#      accuracy                         0.8200       150
#     macro avg     0.8216    0.8196    0.8200       150
#  weighted avg     0.8207    0.8200    0.8197       150</code></pre>
<p><code>confusion_matrix</code> returns the counts in the order given by <code>labels=</code>; omitting it sorts labels alphabetically, which silently reorders rows if your classes are numeric strings. <code>classification_report</code> prints precision, recall and F1 per class plus the accuracy and the macro and weighted averages — the weighted row weights each class by its support, and since the supports here (52, 50, 48) are almost equal, the weighted row sits almost on top of the macro row. Compare the printed macro row (0.8216 / 0.8196 / 0.8200) with the hand computation in Problem 1; they agree to four decimals.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Aspect</th><th>Confusion matrix</th><th>Accuracy</th><th>Precision / recall / F1</th><th>ROC-AUC</th></tr></thead>
<tbody>
<tr><td>Information kept</td><td>All cell counts</td><td>One number</td><td>Three numbers (per class)</td><td>Ranking quality over all thresholds</td></tr>
<tr><td>Threshold-dependent</td><td>Yes</td><td>Yes</td><td>Yes</td><td>No</td></tr>
<tr><td>Handles imbalance</td><td>Yes, if read correctly</td><td>No — inflated by the majority class</td><td>Yes</td><td>Partly; can look optimistic</td></tr>
<tr><td>Shows which classes confuse</td><td>Yes</td><td>No</td><td>No</td><td>No</td></tr>
<tr><td>Needs a cost matrix</td><td>Can absorb any cost matrix</td><td>Assumes equal costs</td><td>F1 assumes equal weight on P and R</td><td>Assumes equal costs across thresholds</td></tr>
<tr><td>Best used for</td><td>Diagnosis and error analysis</td><td>Balanced, cost-neutral problems</td><td>Imbalanced problems, rare positive class</td><td>Comparing models independent of threshold</td></tr>
</tbody>
</table>
<p>The matrix is the source of truth; the other three columns are compressions of it. Report the matrix, then quote the compression that matches your cost structure.</p>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q1. What does the entry $C_{ij}$ of a confusion matrix count?</strong> The number of examples whose true class is $i$ and whose predicted class is $j$. Off-diagonal entries are errors, and each one names a specific ordered pair of classes.</p>
<p><strong>Q2. Why can accuracy be 99% on a useless classifier?</strong> Because accuracy weights all examples equally. If 99% of examples are negative, the constant rule "predict negative" is correct on all of them and scores 0.99 while its recall on the positive class is zero.</p>
<p><strong>Q3. Which normalisation gives recall on the diagonal?</strong> Row normalisation — dividing each row by its total, i.e. by the number of examples truly in that class.</p>
<p><strong>Q4. Distinguish a false positive from a false negative in a spam filter.</strong> A false positive is a legitimate email marked spam (the user loses a real message). A false negative is spam that reaches the inbox (the user sees one unwanted message). Their costs differ, which is why the threshold should not be 0.5 by default.</p>
<p><strong>Q5. In a multiclass problem, what is $TN$ for a given class?</strong> The number of examples that are neither truly of that class nor predicted as that class: $N-TP-FN-FP$.</p>
<p><strong>Q6. Why does micro-F1 equal accuracy in single-label multiclass?</strong> Because $\sum_k TP_k=\operatorname{trace}(C)$ and $\sum_k(TP_k+FP_k)=N$, so micro-precision and micro-recall both reduce to $\operatorname{trace}(C)/N$.</p>

<h3>Long-answer questions (with outline)</h3>
<p><strong>L1. "A confusion matrix is more informative than any single metric." Discuss.</strong> Outline: (i) define the matrix and its cells; (ii) show that accuracy, precision, recall, specificity, F1, balanced accuracy and MCC are all functions of the cells, so the matrix is a sufficient statistic for them; (iii) show the imbalance counterexample where accuracy and F1 disagree by an order of magnitude; (iv) note that the matrix identifies <em>which</em> classes are confused, which no scalar can; (v) concede the limits — it is threshold-specific, it discards confidence, and it is unwieldy for many classes; (vi) conclude that the matrix should be reported alongside, not instead of, a task-appropriate scalar.</p>
<p><strong>L2. "Explain how to choose a decision threshold for an imbalanced, cost-sensitive problem."</strong> Outline: (i) state the cost matrix $c_{FP}$, $c_{FN}$; (ii) derive the optimal threshold $p^{*}=c_{FN}/(c_{FN}+c_{FP})$ from expected cost; (iii) show the 100:1 example giving $p^{*}\approx 0.99$ for negative; (iv) discuss estimating $c$ from the domain, not from the data; (v) mention that the threshold trades recall against precision along the ROC or PR curve and that the choice of operating point is a business decision; (vi) warn that a threshold tuned on the test set leaks information and must be set on validation data.</p>
<p><strong>L3. "How would you report results for a 50-class classifier?"</strong> Outline: (i) full matrix as a heat map, row-normalised; (ii) per-class table sorted by F1 ascending so the worst classes are on top; (iii) macro and micro aggregates; (iv) top-10 confusions by count; (v) hierarchical grouping of classes into super-classes to reduce $K$; (vi) discussion of rare classes with unstable counts and their confidence intervals.</p>

<h3>Derivation-based questions</h3>
<p><strong>D1.</strong> Starting from $F_1=2/(1/\mathrm{Prec}+1/\mathrm{Rec})$, show that $F_1=2TP/(2TP+FP+FN)$. Substitute $\mathrm{Prec}=TP/(TP+FP)$ and $\mathrm{Rec}=TP/(TP+FN)$, so $1/\mathrm{Prec}=(TP+FP)/TP$ and $1/\mathrm{Rec}=(TP+FN)/TP$; the sum is $(2TP+FP+FN)/TP$; inverting and multiplying by 2 gives the result.</p>
<p><strong>D2.</strong> Derive the optimal threshold from expected cost. Predict positive when $c_{FP}(1-p)<c_{FN}p$; rearrange to $c_{FP}<p(c_{FP}+c_{FN})$; hence $p>c_{FP}/(c_{FP}+c_{FN})$, whose complement is $p^{*}=c_{FN}/(c_{FN}+c_{FP})$ for predicting negative.</p>
<p><strong>D3.</strong> Show that balanced accuracy equals macro recall in binary classification. Macro recall $=\frac{1}{2}(\mathrm{Rec}_1+\mathrm{Rec}_0)$ where $\mathrm{Rec}_1=TP/P$ and $\mathrm{Rec}_0=TN/N_{\text{neg}}=\mathrm{Spec}$; hence macro recall $=(\mathrm{Rec}+\mathrm{Spec})/2=\mathrm{BA}$.</p>

<h3>Common misconceptions</h3>
<ul>
<li>"The diagonal is the matrix." It is only the successes; the entire diagnostic value lies off the diagonal.</li>
<li>"High accuracy means a good model." Only when classes are balanced and error costs are equal.</li>
<li>"Rows are predictions." Rows are actual classes. Transposing swaps precision with recall and is a very common exam error.</li>
<li>"Precision and recall can both be improved by changing the threshold." They move in opposite directions along the curve; only a better model improves both.</li>
<li>"A confusion matrix measures calibration." It does not — it throws away the predicted probabilities.</li>
<li>"A perfect diagonal means the model is ready to deploy." It may mean leakage: the test set overlapped the training set.</li>
</ul>
`,
  quiz: [
    {
      q: "In a confusion matrix, the entry in row $i$ and column $j$ counts:",
      options: [
        "Examples predicted as $i$ whose true class is $j$",
        "Examples whose true class is $i$ and predicted class is $j$",
        "The probability that class $i$ is confused with class $j$",
        "Examples that were misclassified in both directions"
      ],
      answer: 1,
      explain: "Rows are the actual class and columns the predicted class, so $C_{ij}$ counts true $i$, predicted $j$. Option 0 is the transposed convention, option 2 confuses counts with probabilities, and option 3 would be the sum of $C_{ij}$ and $C_{ji}$.",
      level: "basic"
    },
    {
      q: "A dataset has 990 negatives and 10 positives. A model predicts negative for every example. Its accuracy and recall on the positive class are:",
      options: ["0.99 and 0.99", "0.50 and 0.50", "0.99 and 0.00", "0.01 and 0.00"],
      answer: 2,
      explain: "It is correct on all 990 negatives, so accuracy $=990/1000=0.99$, but it finds none of the 10 positives, so recall $=0/10=0$. This is exactly why accuracy misleads under class imbalance.",
      level: "basic"
    },
    {
      q: "With $TP=40$, $FP=10$, $FN=20$, $TN=130$, the precision and recall are:",
      options: ["0.80 and 0.667", "0.667 and 0.80", "0.80 and 0.80", "0.75 and 0.60"],
      answer: 0,
      explain: "Precision $=40/(40+10)=40/50=0.80$; recall $=40/(40+20)=40/60=0.667$. Option 1 swaps them, which is what happens if you divide by the wrong totals.",
      level: "basic"
    },
    {
      q: "Which normalisation of a confusion matrix puts per-class recall on the diagonal?",
      options: [
        "Dividing the whole matrix by $N$",
        "Dividing each column by its column total",
        "Dividing each row by its row total",
        "Dividing each cell by the diagonal entry"
      ],
      answer: 2,
      explain: "A row total is the number of examples truly in that class, so dividing by it gives $P(\\hat{Y}=j \\mid Y=i)$, whose diagonal is recall. Column normalisation gives precision on the diagonal, and global normalisation gives joint frequencies.",
      level: "intermediate"
    },
    {
      q: "In a single-label 3-class problem, micro-averaged F1 is always equal to:",
      options: [
        "Macro-averaged F1",
        "The accuracy",
        "The harmonic mean of macro-precision and macro-recall",
        "The smallest per-class F1"
      ],
      answer: 1,
      explain: "Micro-averaging sums TP, FP and FN across classes first. Since every example has exactly one true and one predicted label, $\\sum TP = \\mathrm{trace}(C)$ and $\\sum(TP+FP)=N$, so micro-precision, micro-recall and micro-F1 all collapse to $\\mathrm{trace}(C)/N$, the accuracy. Macro-F1 differs whenever class supports or per-class scores differ.",
      level: "intermediate"
    },
    {
      q: "Which situation makes macro-averaging differ most from micro-averaging?",
      options: [
        "All classes have equal support and equal per-class scores",
        "Classes have very unequal support, and the rare classes are poorly classified",
        "There are only two classes",
        "The classifier is perfectly accurate on every class"
      ],
      answer: 1,
      explain: "Macro gives every class equal weight regardless of size, micro weights by frequency. Unequal support plus poor performance on rare classes drives a large gap. In the other three cases the two averages coincide or nearly coincide.",
      level: "intermediate"
    },
    {
      q: "A false negative costs 100 times as much as a false positive. The cost-optimal decision threshold for predicting positive is approximately:",
      options: ["0.99", "0.50", "0.01", "0.10"],
      answer: 2,
      explain: "The optimal threshold is $p^{*}=c_{FP}/(c_{FP}+c_{FN})=1/(1+100)\\approx 0.0099$. Because a miss is so expensive, even a small probability of the positive class should trigger a positive prediction. 0.99 is the mirror-image error of predicting negative too readily.",
      level: "advanced"
    },
    {
      q: "Precision and recall are both undefined (0/0) for a particular class. Which statement is correct?",
      options: [
        "Precision is undefined when the model never predicts that class; recall is undefined when no example truly has that class",
        "Both are undefined only when the model is perfect",
        "Both equal 1 by convention",
        "Precision is undefined when no example truly has that class"
      ],
      answer: 0,
      explain: "Precision has denominator $TP+FP$, which is zero if the class is never predicted. Recall has denominator $TP+FN$, which is zero if the class never occurs in the evaluation set. Libraries return 0 with a warning, but the honest value is undefined.",
      level: "advanced"
    },
    {
      q: "A classifier has a single confusion matrix. What information does that matrix NOT contain?",
      options: [
        "The number of false positives",
        "The per-class recall",
        "The predicted probability assigned to each example",
        "The number of true negatives"
      ],
      answer: 2,
      explain: "The matrix is built from hard labels after thresholding, so all confidence information is discarded. FP, TN and per-class recall are all directly recoverable from the counts.",
      level: "basic"
    }
  ],
  formulas: [
    {
      name: "Accuracy from the confusion matrix",
      tex: "\\mathrm{Acc}=\\frac{TP+TN}{TP+FP+FN+TN}=\\frac{\\operatorname{trace}(C)}{N}",
      vars: "TP, TN = correct positives and negatives; FP, FN = the two error types; C = confusion matrix; N = total examples",
      when: "Balanced classes with equal error costs. Misleading when one class dominates.",
      topic: "m2-17"
    },
    {
      name: "Precision and recall from the four cells",
      tex: "\\mathrm{Prec}=\\frac{TP}{TP+FP},\\qquad \\mathrm{Rec}=\\frac{TP}{TP+FN}",
      vars: "TP = true positives; FP = false positives (row of the column); FN = false negatives (rest of the row); P = TP+FN = actual positives",
      when: "Any imbalanced problem, and per class in multiclass via one-vs-rest.",
      topic: "m2-17"
    },
    {
      name: "One-vs-rest cells for class k",
      tex: "TP_k=C_{kk},\\quad FN_k=\\sum_{j\\neq k}C_{kj},\\quad FP_k=\\sum_{i\\neq k}C_{ik},\\quad TN_k=N-TP_k-FN_k-FP_k",
      vars: "C_{ij} = count of true class i predicted as j; k = the class treated as positive",
      when: "Reducing a k-by-k confusion matrix to K binary problems.",
      topic: "m2-17"
    },
    {
      name: "Row-normalised confusion matrix",
      tex: "\\tilde{C}_{ij}=\\frac{C_{ij}}{\\sum_{j'}C_{ij'}}=P(\\hat{Y}=j\\mid Y=i)",
      vars: "C_{ij} = raw count; the denominator is the number of examples truly in class i",
      when: "Comparing classes of different sizes; the diagonal becomes per-class recall.",
      topic: "m2-17"
    },
    {
      name: "Cost-sensitive expected loss and optimal threshold",
      tex: "\\hat{L}=c_{FP}\\,FP+c_{FN}\\,FN,\\qquad p^{*}=\\frac{c_{FN}}{c_{FN}+c_{FP}}",
      vars: "c_FP, c_FN = cost of one false positive and one false negative; p* = threshold on P(Y=1|x) below which we predict negative",
      when: "Screening, fraud and any task where the two error types have different prices.",
      topic: "m2-17"
    }
  ]
},
/* Module 2 - part: classification evaluation. Topic 2 of 2: metrics. */
{
  id: "m2-18",
  module: 2,
  moduleTitle: "Supervised Learning",
  title: "Classification Evaluation Metrics: Accuracy, Precision, Recall and F1",
  subtitle: "Choosing the right scalar summary of a classifier, and knowing when it lies",
  order: 18,
  summary: "Accuracy, precision, recall, F1 and F-beta are all functions of the four confusion cells; this page derives them, contrasts macro and micro averaging, and covers ROC-AUC, average precision, kappa and MCC.",
  tags: ["evaluation", "precision", "recall", "F1 score", "ROC AUC", "imbalanced data"],
  viz: null,
  body: String.raw`
<p class="lead">A classifier produces a matrix; a metric compresses that matrix into one number, and every compression encodes an opinion about which errors matter. This page derives the standard metrics, shows where each one breaks, and gives a decision table for choosing between them.</p>

<h2>Conceptual Foundation</h2>

<h3>The four cells, once more</h3>
<p>Fix a positive class. Every metric on this page is a ratio built from four counts: $TP$ (correctly detected positives), $FP$ (negatives wrongly flagged), $FN$ (positives missed) and $TN$ (correctly cleared negatives). Accuracy uses $TP+TN$; precision uses $TP$ and $FP$; recall uses $TP$ and $FN$; specificity uses $TN$ and $FP$. There are exactly two independent error counts, so there are exactly two independent error <em>rates</em>, and any single scalar metric must trade them off.</p>

<h3>Accuracy and its one legitimate use</h3>
<p>$\mathrm{Acc}=(TP+TN)/N$ answers "what fraction did the model get right?". It is the natural metric when the classes are roughly balanced and both error types cost about the same. It is the wrong metric when either condition fails, for a structural reason: accuracy is a weighted average in which the majority class contributes almost all the weight. On a task with prevalence $\pi$, the constant "always negative" rule scores $1-\pi$, so accuracy has a floor near 1 that has nothing to do with skill. Comparing accuracy across datasets with different prevalence is therefore meaningless.</p>

<h3>Precision and recall: the two questions people actually ask</h3>
<p><strong>Precision</strong> (positive predictive value) answers: <em>of everything I flagged, how much was real?</em> It is the metric that governs the cost of false alarms. <strong>Recall</strong> (sensitivity, true positive rate) answers: <em>of everything real, how much did I find?</em> It is the metric that governs the cost of misses. A smoke detector tuned for high recall screams at everything; one tuned for high precision stays silent through most fires. Neither is "correct" in the abstract — the task decides.</p>
<div class="callout tip"><p class="c-title">Intuition</p><p>Precision is a promise about the flags you raised. Recall is a promise about the events you were supposed to catch. A model can keep either promise trivially: flag nothing and precision is perfect (or undefined), flag everything and recall is perfect. Only the pair is informative.</p></div>
<p>This is why precision and recall are always reported together, and why the pair is summarised by F1 or by a curve rather than by either number alone.</p>

<h3>The precision-recall trade-off and its geometric picture</h3>
<p>Most classifiers produce a score $s(x)\in[0,1]$ and a threshold $t$; predicting positive when $s(x)\ge t$. Lowering $t$ admits more examples: recall cannot fall, but every newly admitted example is more likely to be a false positive, so precision tends to fall. Sweeping $t$ from 1 down to 0 traces a curve in the recall-precision plane, starting at the point $(0,\,1)$ or $(0,\,\text{undefined})$ and ending at $(1,\,\pi)$ — because when everything is predicted positive, precision equals the prevalence $\pi$.</p>
<p>Geometrically, each threshold is a single point $(R,P)$; the curve is the locus of all achievable points. A model dominates another when its curve lies above and to the right everywhere. Iso-performance contours are curves of constant F1: setting $\frac{2PR}{P+R}=c$ and solving for $P$ gives $P=\frac{cR}{2R-c}$, a hyperbola with asymptote $R=c/2$. Two models with the same F1 sit on the same hyperbola even if their operating points differ, which is exactly why F1 is a fair single-number comparison across thresholds. The same construction in ROC space (TPR against FPR) produces iso-accuracy lines of slope $(1-\pi)/\pi$, and it is prevalence that makes the two pictures different.</p>

<h3>Why the harmonic mean and not the arithmetic mean</h3>
<p>We want a single number that is high only when <em>both</em> precision and recall are high, and that is pulled down hard by whichever is worse. The arithmetic mean fails at this: with $P=1.0$ and $R=0.01$ it returns $0.505$, awarding half marks to a model that finds one percent of the positives. The harmonic mean of the same pair is $\frac{2(1.0)(0.01)}{1.01}=0.0198$, which correctly reports near-total failure. The reason is algebraic: the harmonic mean is the reciprocal of the arithmetic mean of the reciprocals, so a small value in the denominator dominates. Formally $H\le G\le A$ for any positive pair, with equality only when the two values are equal — so the harmonic mean is the most conservative of the three and it reaches 1 only when both inputs are 1.</p>

<h3>F-beta: choosing how much you care about recall</h3>
<p>$F_1$ weights precision and recall equally. When misses are more expensive than false alarms (screening, fraud, safety) you want $\beta>1$, which weights recall higher; when false alarms are expensive (spam filtering that must never drop a real email) you want $\beta<1$. The weight ratio is $\beta^2$: $F_2$ values recall twice as much as precision, $F_{0.5}$ values precision twice as much as recall. $\beta$ is not a free parameter to tune for a better score — it is a statement about the cost asymmetry of the task, and it should be fixed before looking at the test set.</p>

<h3>Sensitivity, specificity and balanced accuracy</h3>
<p>Sensitivity is another name for recall. Specificity (true negative rate) is the recall of the negative class. Balanced accuracy is their unweighted mean, which is the same as macro-recall in the binary case, and the same as plain accuracy when the classes are balanced. It exists precisely because accuracy is prevalence-dependent: by averaging the two class-wise accuracies it gives each class half the weight regardless of how many examples it has. A model with balanced accuracy $0.5$ is at chance level no matter what its accuracy says.</p>

<h3>ROC curves and AUC</h3>
<p>The receiver operating characteristic curve plots the true positive rate against the false positive rate as the threshold sweeps. Each class-wise rate is normalised by its own class size, so the ROC curve is invariant to class prevalence — a genuine strength and a genuine weakness. The area under it, AUC, has a clean probabilistic reading: it is the probability that a randomly chosen positive example receives a higher score than a randomly chosen negative example. AUC $=1$ means perfect separation, $0.5$ means the scores carry no information, and below $0.5$ means the ranking is systematically inverted (usually a sign of a label or sign error). Because the ROC curve only uses ranks, AUC ignores calibration entirely: adding a constant to every score, or applying any monotone transform, leaves it unchanged.</p>

<h3>Precision-recall curves and average precision</h3>
<p>Under heavy imbalance, ROC has a flaw: the false positive rate divides by the enormous negative count, so a thousand false alarms in a million negatives look like a tiny move on the x-axis, and AUC stays high while the classifier is unusable in practice. The precision-recall curve replaces FPR with precision, whose denominator is the number of predictions actually made, so the false alarms are felt immediately. The summary is the area under this curve, called average precision (AP): the precision averaged over the recall levels actually reached. AP is prevalence-sensitive by design — that is the point — and it is the right summary for rare-positive detection such as fraud, defect detection or information retrieval.</p>

<h3>Cohen's kappa and the Matthews correlation coefficient</h3>
<p><strong>Cohen's kappa</strong> asks how much better than chance the agreement is. If two labellers (or a model and the truth) agree on a fraction $p_o$ of cases, and would agree on a fraction $p_e$ by chance given their marginal rates, then $\kappa=(p_o-p_e)/(1-p_e)$. $\kappa=0$ is chance level, $\kappa=1$ is perfect agreement, and negative values mean worse than chance. It is the standard metric when the question is "is this better than guessing given how often each class occurs?" — annotator agreement studies, ordinal grading, and multiclass problems with skewed priors.</p>
<p><strong>Matthews correlation coefficient</strong> is a single number in $[-1,1]$ that uses all four cells symmetrically and behaves like a correlation between the truth and the prediction. It is high only when the model does well on both classes, so it cannot be gamed by predicting the majority class. It reduces to the phi coefficient for binary data and is arguably the most honest one-number summary of an imbalanced binary confusion matrix.</p>

<h3>Where these metrics are used</h3>
<p>Medical screening reports sensitivity and specificity, because clinicians reason in those terms. Information retrieval and search report precision at $k$ and MAP. Fraud and anomaly detection report precision-recall AUC and recall at a fixed alert budget. Kaggle-style competitions for imbalanced problems usually score F1, macro-F1 or MCC. Academic grading and annotation studies report kappa. Every one of these is a statement about which error the domain refuses to tolerate.</p>

<h2>Mathematical Foundation</h2>

<h3>Notation</h3>
<table class="tbl">
<thead><tr><th>Symbol</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>$TP,FP,FN,TN$</td><td>Confusion-matrix cells for one chosen positive class</td></tr>
<tr><td>$P=TP+FN$</td><td>Actual positives; $N_{\text{neg}}=FP+TN$ actual negatives</td></tr>
<tr><td>$\hat{P}=TP+FP$</td><td>Predicted positives</td></tr>
<tr><td>$\pi=P/N$</td><td>Prevalence of the positive class</td></tr>
<tr><td>$\beta$</td><td>Recall-to-precision weight in $F_\beta$, applied as $\beta^2$</td></tr>
<tr><td>$K$, $n_k$</td><td>Number of classes; support (true count) of class $k$</td></tr>
<tr><td>$p_o$, $p_e$</td><td>Observed and chance-expected agreement in kappa</td></tr>
<tr><td>$s(x)$</td><td>Model score; $t$ the decision threshold</td></tr>
</tbody>
</table>

<h3>Precision, recall and specificity</h3>
$$\mathrm{Prec}=\frac{TP}{TP+FP},\qquad \mathrm{Rec}=\mathrm{TPR}=\frac{TP}{TP+FN},\qquad \mathrm{Spec}=\mathrm{TNR}=\frac{TN}{TN+FP}$$
<p>Recall and specificity are the same formula applied to the two classes; the false positive rate is $\mathrm{FPR}=1-\mathrm{Spec}=FP/N_{\text{neg}}$ and the false negative rate is $\mathrm{FNR}=1-\mathrm{Rec}=FN/P$. Balanced accuracy is</p>
$$\mathrm{BA}=\tfrac{1}{2}\big(\mathrm{Rec}+\mathrm{Spec}\big)$$

<h3>F1: the harmonic mean, derived</h3>
<p>Define $F_1$ as the harmonic mean of precision and recall:</p>
$$F_1=\frac{2}{\dfrac{1}{\mathrm{Prec}}+\dfrac{1}{\mathrm{Rec}}}$$
<p>Substituting $\mathrm{Prec}=TP/(TP+FP)$ and $\mathrm{Rec}=TP/(TP+FN)$:</p>
$$\begin{aligned}
F_1 &= \frac{2}{\dfrac{TP+FP}{TP}+\dfrac{TP+FN}{TP}}
= \frac{2}{\dfrac{(TP+FP)+(TP+FN)}{TP}}\\[4pt]
&= \frac{2\,TP}{2\,TP+FP+FN}
\end{aligned}$$
<p>which is the form you should use when only the cells are available. Two properties follow immediately. First, $F_1$ is not the arithmetic mean: for $P=1$, $R=0.01$ the arithmetic mean is $0.505$ while $F_1=2/(1+100)=0.0198$. Second, $F_1$ reaches 1 only if $FP=0$ and $FN=0$, i.e. only for a perfect classifier, whereas the arithmetic mean reaches 1 whenever $P+R=2$, which requires the same thing but is far less sensitive to imbalance between them.</p>
<p><strong>Why harmonic and not arithmetic, formally.</strong> For any $a,b>0$ the three Pythagorean means satisfy $H\le G\le A$, where</p>
$$H=\frac{2ab}{a+b},\qquad G=\sqrt{ab},\qquad A=\frac{a+b}{2}$$
<p>with equality in all three only when $a=b$. Proof of $H\le G$: $(a-b)^2\ge 0 \Rightarrow a^2+2ab+b^2\ge 4ab \Rightarrow (a+b)^2\ge 4ab \Rightarrow \frac{2ab}{a+b}\le \frac{2ab}{2\sqrt{ab}}=\sqrt{ab}$. So the harmonic mean is the smallest of the three and is the one most sensitive to a low value in either input. Because $P$ and $R$ live in $[0,1]$ and we require a high score only when both are high, $H$ is the correct aggregator; the geometric mean $\sqrt{PR}$ is a defensible alternative (it is the $G$ of $F_\beta$ at $\beta=1$ under a different parameterisation) but the harmonic mean has the extra virtue of being expressible as a ratio of counts, which is why $F_1$ is the convention.</p>

<h3>F-beta: derivation of the formula</h3>
<p>Generalise by using a <em>weighted</em> harmonic mean in which recall carries weight $\beta^2$ and precision carries weight $1$, normalised so the weights sum to $1+\beta^2$:</p>
$$F_\beta=\left[\frac{\beta^2}{1+\beta^2}\cdot\frac{1}{\mathrm{Rec}}+\frac{1}{1+\beta^2}\cdot\frac{1}{\mathrm{Prec}}\right]^{-1}$$
<p>Clear the common factor $1+\beta^2$ from the bracket:</p>
$$F_\beta=\frac{1+\beta^2}{\dfrac{\beta^2}{\mathrm{Rec}}+\dfrac{1}{\mathrm{Prec}}}$$
<p>Now substitute the reciprocals and put over a common denominator:</p>
$$\begin{aligned}
F_\beta &= \frac{1+\beta^2}{\dfrac{\beta^2(TP+FN)}{TP}+\dfrac{TP+FP}{TP}}
= \frac{(1+\beta^2)\,TP}{\beta^2(TP+FN)+(TP+FP)}\\[4pt]
&= \frac{(1+\beta^2)\,TP}{(1+\beta^2)\,TP+\beta^2\,FN+FP}
\end{aligned}$$
<p>Dividing numerator and denominator by $TP$ gives the familiar form in precision and recall:</p>
$$F_\beta=\frac{(1+\beta^2)\,\mathrm{Prec}\cdot\mathrm{Rec}}{\beta^2\,\mathrm{Prec}+\mathrm{Rec}}$$
<p>Checks: $\beta=1$ recovers $2TP/(2TP+FP+FN)$. $\beta\to 0$ gives $TP/(TP+FP)=\mathrm{Prec}$. $\beta\to\infty$ gives $TP/(TP+FN)=\mathrm{Rec}$. So $\beta$ is a dial that slides the metric from pure precision to pure recall, with $\beta^2$ as the ratio in which the two are weighted.</p>

<h3>Multiclass averaging</h3>
<p>With per-class scores $\mathrm{Prec}_k$, $\mathrm{Rec}_k$, $F1_k$ and supports $n_k$:</p>
$$\mathrm{Prec}_{\text{macro}}=\frac{1}{K}\sum_{k=1}^{K}\mathrm{Prec}_k,\qquad
\mathrm{Prec}_{\text{micro}}=\frac{\sum_k TP_k}{\sum_k(TP_k+FP_k)},\qquad
\mathrm{Prec}_{\text{weighted}}=\frac{1}{N}\sum_{k=1}^{K} n_k\,\mathrm{Prec}_k$$
<p>Macro gives each class weight $1/K$ and therefore treats a rare class as equal to a common one; it is the right choice when every class matters equally. Micro pools the counts before dividing, so it weights each class by its frequency and is dominated by the common classes; in single-label multiclass it collapses to accuracy because $\sum_k TP_k=\operatorname{trace}(C)$ and $\sum_k(TP_k+FP_k)=N$. Weighted averaging interpolates using the supports $n_k$. All three reduce to the same number when the classes are balanced and equally well classified — the difference is entirely a statement about weighting.</p>

<h3>ROC-AUC and its probabilistic interpretation</h3>
<p>Let $S^{+}$ be the score of a random positive and $S^{-}$ the score of an independent random negative. Then</p>
$$\mathrm{AUC}=P\big(S^{+}>S^{-}\big)+\tfrac{1}{2}P\big(S^{+}=S^{-}\big)$$
<p>Equivalently, with $n_+=P$ and $n_-=N_{\text{neg}}$, AUC is the normalised Mann-Whitney statistic</p>
$$\mathrm{AUC}=\frac{1}{n_+n_-}\sum_{i:\,y_i=1}\sum_{j:\,y_j=0}\left[\mathbf{1}\{s_i>s_j\}+\tfrac{1}{2}\mathbf{1}\{s_i=s_j\}\right]$$
<p>The trapezoidal area under the empirical ROC curve equals this quantity exactly, which is why AUC can be computed either by sweeping thresholds or by counting concordant pairs. Ties count one half so that a constant classifier scores exactly $0.5$.</p>

<h3>Average precision</h3>
<p>Sort the examples by decreasing score and let $P_n$, $R_n$ be the precision and recall after including the first $n$. Then</p>
$$\mathrm{AP}=\sum_{n}\big(R_n-R_{n-1}\big)P_n$$
<p>Only ranks where a positive is added change the recall, so the sum reduces to the mean of the precision values measured at each positive:</p>
$$\mathrm{AP}=\frac{1}{n_+}\sum_{k=1}^{n_+}P\!\left(\text{at the rank of the }k\text{-th positive}\right)$$
<p>AP is not the area under a smoothed curve; it is a step-wise sum, which is why it penalises a classifier that ranks a positive late.</p>

<h3>Cohen's kappa and MCC</h3>
$$\kappa=\frac{p_o-p_e}{1-p_e},\qquad p_e=\frac{(TP+FN)(TP+FP)+(FP+TN)(FN+TN)}{N^2}$$
$$\mathrm{MCC}=\frac{TP\cdot TN-FP\cdot FN}{\sqrt{(TP+FP)(TP+FN)(TN+FP)(TN+FN)}}$$
<p>In kappa, $p_e$ is the agreement expected if predictions were drawn independently with the observed marginal rates. In MCC, the numerator is the determinant of the $2\times2$ matrix — the "covariance" of truth and prediction — and the denominator normalises it into a correlation. MCC is undefined (0/0) when any row or column sum is zero, for instance when the model never predicts positive.</p>

<h3>Assumptions and limitations</h3>
<ul>
<li>All metrics assume i.i.d. examples and a fixed threshold; a metric computed on data the model saw during training is not an estimate of anything.</li>
<li>F1, F-beta and AP assume the positive class is the one you care about. They say nothing about the negative class.</li>
<li>ROC-AUC is prevalence-invariant, which is a limitation under heavy imbalance: it can look excellent for a model whose precision at any usable recall is near zero.</li>
<li>Kappa depends on the marginal rates and is hard to compare across studies with different class distributions; it can also be low despite high accuracy when one class dominates.</li>
<li>Every metric here is a point estimate from a finite sample; differences smaller than the sampling variability (obtainable by bootstrap) are not real differences.</li>
</ul>

<h2>Algorithm and Working</h2>
<p>Computing a full metric report is mechanical once the confusion cells are known. The only real decisions are the threshold and the averaging scheme.</p>
<div class="steps"><ol>
<li>Obtain scores $s(x)$ on a held-out set, and the hard labels at the chosen threshold $t$.</li>
<li>Build the confusion matrix and extract $TP$, $FP$, $FN$, $TN$.</li>
<li>Compute precision, recall and specificity from the cells; guard every denominator and report "undefined" rather than a silent zero.</li>
<li>Compute $F_1$ directly from the cells, then $F_\beta$ if the task has an asymmetric cost.</li>
<li>For $K>2$, repeat per class by one-vs-rest and aggregate with macro, micro or weighted averaging according to the task.</li>
<li>If you need a threshold-independent summary, sort by score and sweep the threshold to build the ROC and PR curves; report AUC and AP.</li>
<li>Report the metric with an uncertainty estimate (bootstrap standard error or a confidence interval) and the evaluation-set size.</li>
</ol></div>
<pre><code class="lang-text">METRIC-REPORT(y_true, scores, threshold, beta)
  y_pred = (scores >= threshold)
  TP, FP, FN, TN = confusion cells of (y_true, y_pred)
  prec = TP / (TP + FP)            if TP + FP > 0
  rec  = TP / (TP + FN)            if TP + FN > 0
  spec = TN / (TN + FP)            if TN + FP > 0
  acc  = (TP + TN) / (TP + FP + FN + TN)
  f1   = 2*TP / (2*TP + FP + FN)
  fbeta= (1 + beta^2)*TP / ((1 + beta^2)*TP + beta^2*FN + FP)
  ba   = (rec + spec) / 2
  return prec, rec, spec, acc, f1, fbeta, ba

ROC-AUC(y_true, scores)
  sort examples by decreasing score
  n_pos = count(y_true == 1); n_neg = count(y_true == 0)
  concordant = 0
  for each positive p, for each negative q
      concordant += 1 if s_p > s_q else 0.5 if s_p == s_q else 0
  return concordant / (n_pos * n_neg)

AVERAGE-PRECISION(y_true, scores)
  sort by decreasing score
  tp = 0; fp = 0; total = 0
  for each example in order
      if label == 1: tp += 1; total += tp / (tp + fp)
      else:          fp += 1
  return total / n_pos</code></pre>
<p><strong>Complexity.</strong> Confusion-cell metrics are $O(N)$ time and $O(1)$ extra space; for $K$ classes, $O(N+K^2)$. Sorting for ROC and AP costs $O(N\log N)$; the pair-counting form of AUC is $O(n_+n_-)$, which is quadratic and should be replaced by the rank-sum identity $\mathrm{AUC}=(U)/(n_+n_-)$ where $U$ comes from a single $O(N\log N)$ sort when $N$ is large. A full threshold sweep needs $O(N)$ distinct thresholds, each evaluated in $O(1)$ amortised time if you accumulate cells incrementally, giving $O(N\log N)$ overall.</p>
<p><strong>Choices that behave like hyperparameters.</strong> The threshold $t$ (set on validation data from the cost ratio, never on test), the $\beta$ of $F_\beta$, and the averaging scheme are all decisions that change the number reported. State them; a metric quoted without them is not reproducible.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<h3>Advantages</h3>
<ul>
<li>Interpretable: each metric answers a question a domain expert already asks ("how many cases did we miss?").</li>
<li>Directly derived from the confusion matrix, so nothing is hidden and any of them can be recomputed later.</li>
<li>Cost-aware options exist ($F_\beta$, precision at fixed recall, cost-weighted loss) for asymmetric error costs.</li>
<li>Threshold-free summaries (AUC, AP) let you compare models before choosing an operating point.</li>
<li>Chance-corrected options (kappa, MCC) remain meaningful when one class dominates.</li>
<li>Cheap: one pass over the test set, no retraining.</li>
</ul>
<h3>Disadvantages and limitations</h3>
<ul>
<li>Single numbers compress; different metrics on the same classifier can disagree, and choosing the metric after seeing results is a form of overfitting.</li>
<li>Accuracy is prevalence-dependent and easily gamed by the majority class.</li>
<li>F1 ignores true negatives entirely and assumes precision and recall matter equally.</li>
<li>ROC-AUC is prevalence-invariant and therefore over-optimistic under heavy imbalance; AP fixes this but is not comparable across datasets with different prevalence.</li>
<li>Kappa is sensitive to the marginal distribution and hard to compare across studies; MCC is undefined when a row or column of the matrix is empty.</li>
<li>None of them measures calibration; a well-ranked but badly calibrated model can have excellent AUC and unusable probabilities.</li>
<li>All are point estimates with sampling error, and rare-class metrics on small test sets can vary enormously between folds.</li>
</ul>
<p><strong>Use these metrics when</strong> you need to choose between models, report performance to a stakeholder, or set a decision threshold. <strong>Prefer proper scoring rules</strong> (log loss, Brier score) when the probabilities themselves will be consumed downstream, and <strong>always report the confusion matrix</strong> alongside whatever scalar you quote.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — every metric from one classifier</p>
<p><strong>Given.</strong> A binary classifier evaluated on $N=300$ examples gives $TP=85$, $FP=15$, $FN=35$, $TN=165$.</p>
<p><strong>Find.</strong> Accuracy, precision, recall, specificity, FPR, FNR, $F_1$, $F_2$, balanced accuracy, Cohen's kappa and MCC.</p>
<p><strong>Formula.</strong> The definitions in the Mathematical Foundation; $F_2=\frac{5\,TP}{5\,TP+4\,FN+FP}$.</p>
<p><strong>Step 1 — totals.</strong> $N=85+15+35+165=300$. Actual positives $P=85+35=120$; actual negatives $=15+165=180$. Predicted positives $\hat{P}=85+15=100$.</p>
<p><strong>Step 2 — accuracy.</strong> $\frac{85+165}{300}=\frac{250}{300}=0.8333$.</p>
<p><strong>Step 3 — precision and recall.</strong> $\mathrm{Prec}=\frac{85}{100}=0.8500$; $\mathrm{Rec}=\frac{85}{120}=0.7083$.</p>
<p><strong>Step 4 — specificity and error rates.</strong> $\mathrm{Spec}=\frac{165}{180}=0.9167$; $\mathrm{FPR}=\frac{15}{180}=0.0833$; $\mathrm{FNR}=\frac{35}{120}=0.2917$. Check: $\mathrm{Rec}+\mathrm{FNR}=0.7083+0.2917=1$. ✓</p>
<p><strong>Step 5 — F1 and F2.</strong> $F_1=\frac{2\cdot85}{2\cdot85+15+35}=\frac{170}{220}=0.7727$. $F_2=\frac{5\cdot85}{5\cdot85+4\cdot35+15}=\frac{425}{425+140+15}=\frac{425}{580}=0.7328$. Since recall ($0.7083$) is below precision ($0.8500$) and $F_2$ weights recall more, $F_2<F_1$.</p>
<p><strong>Step 6 — balanced accuracy.</strong> $\frac{0.7083+0.9167}{2}=0.8125$.</p>
<p><strong>Step 7 — kappa.</strong> $p_o=0.8333$. Expected agreement $p_e=\frac{120\cdot100+180\cdot200}{300^2}=\frac{12{,}000+36{,}000}{90{,}000}=\frac{48{,}000}{90{,}000}=0.5333$. So $\kappa=\frac{0.8333-0.5333}{1-0.5333}=\frac{0.3000}{0.4667}=0.6429$.</p>
<p><strong>Step 8 — MCC.</strong> Numerator $=85\cdot165-15\cdot35=14{,}025-525=13{,}500$. Denominator $=\sqrt{100\cdot120\cdot180\cdot200}=\sqrt{432{,}000{,}000}=20{,}784.61$. $\mathrm{MCC}=\frac{13{,}500}{20{,}784.61}=0.6495$.</p>
<p><strong>Answer.</strong> Accuracy $0.8333$, precision $0.8500$, recall $0.7083$, specificity $0.9167$, FPR $0.0833$, FNR $0.2917$, $F_1=0.7727$, $F_2=0.7328$, balanced accuracy $0.8125$, kappa $0.6429$, MCC $0.6495$.</p>
<p class="p-note"><strong>Common mistake.</strong> Computing $F_2$ as the arithmetic mean of precision and recall, giving $(0.85+0.7083)/2=0.7792$. That is not $F_2$; the arithmetic mean is not even $F_1$. Also note that kappa and MCC agree here to within 0.01 because the classes are moderately balanced — under strong imbalance they diverge sharply, as Problem 2 shows.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — 94% accuracy with 30% recall</p>
<p><strong>Given.</strong> A rare-disease screen is evaluated on 1,000 patients of whom 20 are positive. It gives $TP=6$, $FN=14$, $FP=48$, $TN=932$. Compare it with the rule "predict healthy for everyone".</p>
<p><strong>Find.</strong> Accuracy, precision, recall, specificity, $F_1$, $F_2$, balanced accuracy, kappa and MCC for both.</p>
<p><strong>Formula.</strong> As above; MCC for the trivial rule is undefined because $TP+FP=0$.</p>
<p><strong>Step 1 — totals.</strong> Positives $=6+14=20$; negatives $=48+932=980$; total $1000$; predicted positives $=6+48=54$.</p>
<p><strong>Step 2 — classifier.</strong> Accuracy $=\frac{6+932}{1000}=0.9380$. Precision $=\frac{6}{54}=0.1111$. Recall $=\frac{6}{20}=0.3000$. Specificity $=\frac{932}{980}=0.9510$. $F_1=\frac{12}{12+48+14}=\frac{12}{74}=0.1622$. $F_2=\frac{30}{30+56+48}=\frac{30}{134}=0.2239$. BA $=\frac{0.3000+0.9510}{2}=0.6255$.</p>
<p><strong>Step 3 — kappa for the classifier.</strong> $p_o=0.9380$. $p_e=\frac{20\cdot54+980\cdot946}{1000^2}=\frac{1{,}080+927{,}080}{1{,}000{,}000}=\frac{928{,}160}{1{,}000{,}000}=0.92816$. $\kappa=\frac{0.9380-0.92816}{1-0.92816}=\frac{0.00984}{0.07184}=0.1370$.</p>
<p><strong>Step 4 — MCC for the classifier.</strong> Numerator $=6\cdot932-48\cdot14=5{,}592-672=4{,}920$. Denominator $=\sqrt{54\cdot20\cdot980\cdot946}=\sqrt{1{,}001{,}246{,}400}=31{,}642.48$. $\mathrm{MCC}=\frac{4{,}920}{31{,}642.48}=0.1555$.</p>
<p><strong>Step 5 — trivial rule.</strong> $TP=0$, $FN=20$, $FP=0$, $TN=980$. Accuracy $=\frac{980}{1000}=0.9800$. Recall $=0$. Precision undefined (0/0). Specificity $=1$. $F_1=F_2=0$. BA $=\frac{0+1}{2}=0.5000$. $p_e=\frac{20\cdot0+980\cdot1000}{10^6}=0.98$, so $\kappa=\frac{0.98-0.98}{1-0.98}=0$. MCC undefined.</p>
<p><strong>Answer.</strong> The classifier: accuracy $0.9380$, precision $0.1111$, recall $0.3000$, specificity $0.9510$, $F_1=0.1622$, $F_2=0.2239$, BA $0.6255$, kappa $0.1370$, MCC $0.1555$. The trivial rule: accuracy $0.9800$, recall $0$, $F_1=0$, BA $0.5000$, kappa $0$. Accuracy prefers the rule that detects nothing; recall, $F_1$, $F_2$, balanced accuracy, kappa and MCC all prefer the real classifier — though its kappa of $0.137$ shows that "better than nothing" is a low bar.</p>
<p class="p-note"><strong>Common mistake.</strong> Reading 0.938 as "the model is 94% good" and shipping it. With $\pi=0.02$, the chance-level accuracy is 0.98, so the model is <em>below</em> the majority-class baseline in accuracy terms while still being genuinely informative — which is precisely the contradiction that balanced accuracy, kappa and MCC exist to resolve. Note also that specificity 0.9510 looks high but means 48 of 980 healthy patients were flagged.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (intermediate) — macro-F1 and micro-F1 disagree</p>
<p><strong>Given.</strong> A 3-class classifier with very unequal supports produces this matrix ($N=125$), rows = actual:</p>
<table class="tbl">
<thead><tr><th>Actual \ Predicted</th><th>A</th><th>B</th><th>C</th><th>Support</th></tr></thead>
<tbody>
<tr><td><strong>A</strong></td><td>80</td><td>10</td><td>0</td><td>90</td></tr>
<tr><td><strong>B</strong></td><td>5</td><td>15</td><td>5</td><td>25</td></tr>
<tr><td><strong>C</strong></td><td>0</td><td>5</td><td>5</td><td>10</td></tr>
<tr><td><strong>Predicted</strong></td><td>85</td><td>30</td><td>10</td><td>125</td></tr>
</tbody>
</table>
<p><strong>Find.</strong> Per-class precision, recall and F1, then macro-, micro- and weighted-averaged versions of all three.</p>
<p><strong>Formula.</strong> $\mathrm{Prec}_k=\frac{TP_k}{TP_k+FP_k}$, $\mathrm{Rec}_k=\frac{TP_k}{n_k}$, $F1_k=\frac{2TP_k}{2TP_k+FP_k+FN_k}$; micro pools cells first; weighted uses supports $n_k$ as weights.</p>
<p><strong>Step 1 — cells per class.</strong> Class A: $TP=80$, $FN=10+0=10$, $FP=5+0=5$, $TN=125-80-10-5=30$. Class B: $TP=15$, $FN=5+5=10$, $FP=10+5=15$, $TN=125-15-10-15=85$. Class C: $TP=5$, $FN=0+5=5$, $FP=0+5=5$, $TN=125-5-5-5=110$.</p>
<p><strong>Step 2 — per-class scores.</strong> A: $\mathrm{Prec}=\frac{80}{85}=0.9412$, $\mathrm{Rec}=\frac{80}{90}=0.8889$, $F1=\frac{160}{160+5+10}=\frac{160}{175}=0.9143$. B: $\mathrm{Prec}=\frac{15}{30}=0.5000$, $\mathrm{Rec}=\frac{15}{25}=0.6000$, $F1=\frac{30}{30+15+10}=\frac{30}{55}=0.5455$. C: $\mathrm{Prec}=\frac{5}{10}=0.5000$, $\mathrm{Rec}=\frac{5}{10}=0.5000$, $F1=\frac{10}{10+5+5}=\frac{10}{20}=0.5000$.</p>
<p><strong>Step 3 — macro.</strong> $\mathrm{Prec}_{\text{macro}}=\frac{0.9412+0.5000+0.5000}{3}=\frac{1.9412}{3}=0.6471$. $\mathrm{Rec}_{\text{macro}}=\frac{0.8889+0.6000+0.5000}{3}=\frac{1.9889}{3}=0.6630$. $F1_{\text{macro}}=\frac{0.9143+0.5455+0.5000}{3}=\frac{1.9597}{3}=0.6532$.</p>
<p><strong>Step 4 — micro.</strong> $\sum TP=80+15+5=100=\operatorname{trace}(C)$, and $N=125$. $\mathrm{Prec}_{\text{micro}}=\mathrm{Rec}_{\text{micro}}=F1_{\text{micro}}=\frac{100}{125}=0.8000$, which is also the accuracy.</p>
<p><strong>Step 5 — weighted.</strong> $\mathrm{Prec}_{\text{w}}=\frac{90(0.9412)+25(0.5000)+10(0.5000)}{125}=\frac{84.7059+12.5000+5.0000}{125}=\frac{102.2059}{125}=0.8176$. $\mathrm{Rec}_{\text{w}}=\frac{90(0.8889)+25(0.6000)+10(0.5000)}{125}=\frac{80.0000+15.0000+5.0000}{125}=\frac{100}{125}=0.8000$. $F1_{\text{w}}=\frac{90(0.9143)+25(0.5455)+10(0.5000)}{125}=\frac{82.2857+13.6364+5.0000}{125}=\frac{100.9221}{125}=0.8074$.</p>
<p><strong>Answer.</strong> Macro-F1 $=0.6532$; micro-F1 $=0.8000$; weighted-F1 $=0.8074$. The gap is $0.147$ — large. Micro-F1 is flattered by class A, which holds $90/125=72\%$ of the data and is classified at $0.91$. Macro-F1 gives classes B and C, which hold $20\%$ and $8\%$ of the data, a full third of the weight each, and it collapses to $0.65$.</p>
<p class="p-note"><strong>Common mistake.</strong> Quoting micro-F1 (equal to accuracy here) on an imbalanced multiclass problem and concluding the model is fine. If every class matters — a medical triage system where the rare class is the dangerous one — macro-F1 is the honest number, and the $0.15$ gap is the headline finding, not a footnote. Also do not confuse macro-F1 ($0.6532$) with the harmonic mean of macro-precision and macro-recall, which is $\frac{2(0.6471)(0.6630)}{0.6471+0.6630}=0.6549$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 4 (advanced, interview style) — ROC-AUC and average precision from a ranked list</p>
<p><strong>Given.</strong> Eight examples have scores and labels (1 = positive): $(0.95,1)$, $(0.90,1)$, $(0.80,0)$, $(0.70,1)$, $(0.60,0)$, $(0.55,1)$, $(0.40,0)$, $(0.30,0)$. There are $n_+=4$ positives and $n_-=4$ negatives.</p>
<p><strong>Find.</strong> The precision-recall points at each rank, average precision, and ROC-AUC by pair counting.</p>
<p><strong>Formula.</strong> $\mathrm{AP}=\frac{1}{n_+}\sum_{k}P$ at the rank of the $k$-th positive; $\mathrm{AUC}=\frac{1}{n_+n_-}\sum_{i\in+}\sum_{j\in-}\mathbf{1}\{s_i>s_j\}$.</p>
<p><strong>Step 1 — cumulative counts and points.</strong> Rank 1: $TP=1,FP=0 \Rightarrow P=1.0000$, $R=1/4=0.2500$. Rank 2: $TP=2,FP=0 \Rightarrow P=1.0000$, $R=0.5000$. Rank 3: $TP=2,FP=1 \Rightarrow P=\frac{2}{3}=0.6667$, $R=0.5000$. Rank 4: $TP=3,FP=1 \Rightarrow P=\frac{3}{4}=0.7500$, $R=0.7500$. Rank 5: $TP=3,FP=2 \Rightarrow P=\frac{3}{5}=0.6000$, $R=0.7500$. Rank 6: $TP=4,FP=2 \Rightarrow P=\frac{4}{6}=0.6667$, $R=1.0000$. Rank 7: $TP=4,FP=3 \Rightarrow P=\frac{4}{7}=0.5714$, $R=1$. Rank 8: $TP=4,FP=4 \Rightarrow P=\frac{4}{8}=0.5000$, $R=1$.</p>
<p><strong>Step 2 — average precision.</strong> The positives sit at ranks 1, 2, 4 and 6, with precisions $1.0000$, $1.0000$, $0.7500$ and $0.6667$. So $\mathrm{AP}=\frac{1.0000+1.0000+0.7500+0.6667}{4}=\frac{3.4167}{4}=0.8542$.</p>
<p><strong>Step 3 — AUC by pairs.</strong> Positive $0.95$ beats all 4 negatives (4). Positive $0.90$ beats all 4 (4). Positive $0.70$ beats $0.60, 0.40, 0.30$ but not $0.80$ (3). Positive $0.55$ beats $0.40, 0.30$ but not $0.80, 0.60$ (2). Total concordant pairs $=4+4+3+2=13$ out of $n_+n_-=16$, so $\mathrm{AUC}=\frac{13}{16}=0.8125$.</p>
<p><strong>Step 4 — cross-check by trapezoids.</strong> ROC points $(\mathrm{FPR},\mathrm{TPR})$ in order: $(0,0)$, $(0,0.25)$, $(0,0.5)$, $(0.25,0.5)$, $(0.25,0.75)$, $(0.5,0.75)$, $(0.5,1.0)$, $(0.75,1.0)$, $(1,1)$. Horizontal segments contribute $0.25(0.5)+0.25(0.75)+0.25(1.0)+0.25(1.0)=0.125+0.1875+0.25+0.25=0.8125$. ✓</p>
<p><strong>Answer.</strong> $\mathrm{AP}=0.8542$ and $\mathrm{AUC}=0.8125$. AP exceeds AUC because the top of the ranking is very strong (the first two examples are both positives) while the tail is weak, and AP weights the top of the ranking heavily whereas AUC weights all 16 pairs equally.</p>
<p class="p-note"><strong>Common mistake.</strong> Reporting "the area under the PR curve" as if it were a trapezoidal integral. Linear interpolation between PR points overstates the area when the curve is jagged; AP is the step-wise sum defined above, and scikit-learn's <code>average_precision_score</code> implements exactly that. A second trap: assuming AP and AUC must rank two models the same way. They frequently disagree, and under heavy imbalance AP is the one to trust.</p>
</div>

<h2>Python Implementation</h2>
<p>Imports: <code>numpy</code> and <code>scikit-learn</code>. The first block computes every metric from scratch so you can see each formula; the second uses scikit-learn, which is what you should use in production.</p>
<pre><code class="lang-python">import numpy as np

def cells(y_true, y_pred, positive=1):
    """TP, FP, FN, TN for one chosen positive label."""
    y_true = np.asarray(y_true)
    y_pred = np.asarray(y_pred)
    tp = int(((y_true == positive) & (y_pred == positive)).sum())
    fp = int(((y_true != positive) & (y_pred == positive)).sum())
    fn = int(((y_true == positive) & (y_pred != positive)).sum())
    tn = int(((y_true != positive) & (y_pred != positive)).sum())
    return tp, fp, fn, tn

def metrics(tp, fp, fn, tn, beta=2.0):
    n = tp + fp + fn + tn
    prec = tp / (tp + fp) if tp + fp else float("nan")
    rec  = tp / (tp + fn) if tp + fn else float("nan")
    spec = tn / (tn + fp) if tn + fp else float("nan")
    acc  = (tp + tn) / n
    f1   = 2 * tp / (2 * tp + fp + fn) if (2 * tp + fp + fn) else 0.0
    b2   = beta ** 2
    fb   = (1 + b2) * tp / ((1 + b2) * tp + b2 * fn + fp)
    ba   = (rec + spec) / 2
    p_e  = ((tp + fn) * (tp + fp) + (fp + tn) * (fn + tn)) / n ** 2
    kappa = (acc - p_e) / (1 - p_e) if p_e != 1 else float("nan")
    den = np.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn))
    mcc = (tp * tn - fp * fn) / den if den else float("nan")
    return dict(acc=acc, prec=prec, rec=rec, spec=spec,
                f1=f1, fbeta=fb, bal_acc=ba, kappa=kappa, mcc=mcc)

def roc_auc(y_true, scores):
    """Mann-Whitney form: P(score of a random positive > score of a random negative)."""
    y_true = np.asarray(y_true)
    scores = np.asarray(scores, dtype=float)
    pos, neg = scores[y_true == 1], scores[y_true == 0]
    greater = (pos[:, None] > neg[None, :]).sum()
    ties    = (pos[:, None] == neg[None, :]).sum()
    return (greater + 0.5 * ties) / (len(pos) * len(neg))

def average_precision(y_true, scores):
    """Step-wise AP: mean precision at the rank of each positive."""
    y_true = np.asarray(y_true)
    order  = np.argsort(-np.asarray(scores, dtype=float))
    y = y_true[order]
    tp = fp = 0
    total = 0.0
    for label in y:
        if label == 1:
            tp += 1
            total += tp / (tp + fp)     # precision at this positive
        else:
            fp += 1
    return total / y.sum()

# Problem 1
print(metrics(85, 15, 35, 165))
# {'acc': 0.8333, 'prec': 0.85, 'rec': 0.7083, 'spec': 0.9167,
#  'f1': 0.7727, 'fbeta': 0.7328, 'bal_acc': 0.8125,
#  'kappa': 0.6429, 'mcc': 0.6495}

# Problem 4
y = np.array([1, 1, 0, 1, 0, 1, 0, 0])
s = np.array([0.95, 0.90, 0.80, 0.70, 0.60, 0.55, 0.40, 0.30])
print(round(roc_auc(y, s), 4), round(average_precision(y, s), 4))
# 0.8125 0.8542</code></pre>
<p><code>cells</code> is a set of four boolean masks and is the only place the positive label is fixed — every later formula inherits that choice. In <code>metrics</code>, note the guards: precision is <code>nan</code> when nothing is predicted positive, and MCC is <code>nan</code> when any marginal sum is zero. <code>roc_auc</code> is the pair-counting identity from the derivation, with ties credited a half so a constant score gives exactly 0.5. <code>average_precision</code> adds the precision only when it meets a positive, which is why it needs no explicit recall bookkeeping. Running the two test calls reproduces the answers to Problems 1 and 4 exactly: MCC 0.6495, AUC 0.8125, AP 0.8542.</p>
<pre><code class="lang-python">import numpy as np
from sklearn.metrics import (confusion_matrix, classification_report,
                             roc_auc_score, average_precision_score,
                             f1_score, matthews_corrcoef, cohen_kappa_score)

y = np.array([1, 1, 0, 1, 0, 1, 0, 0])
s = np.array([0.95, 0.90, 0.80, 0.70, 0.60, 0.55, 0.40, 0.30])
y_hat = (s >= 0.5).astype(int)          # threshold 0.5 -> ranks 1..6 positive

print(confusion_matrix(y, y_hat))
# [[2 2]
#  [0 4]]   rows = actual [0, 1], columns = predicted [0, 1]
# so TN=2, FP=2, FN=0, TP=4
print(classification_report(y, y_hat, digits=4))
#              precision    recall  f1-score   support
#            0     1.0000    0.5000    0.6667         4
#            1     0.6667    1.0000    0.8000         4
#     accuracy                         0.7500         8
#    macro avg     0.8333    0.7500    0.7333         8
# weighted avg     0.8333    0.7500    0.7333         8

print(round(roc_auc_score(y, s), 4))              # 0.8125
print(round(average_precision_score(y, s), 4))    # 0.8542
print(round(f1_score(y, y_hat), 4))               # 0.8000
print(round(matthews_corrcoef(y, y_hat), 4))      # 0.5774
print(round(cohen_kappa_score(y, y_hat), 4))      # 0.5000

# multiclass: macro vs micro vs weighted on the Problem 3 matrix
y_true3 = np.array(["A"]*90 + ["B"]*25 + ["C"]*10)
y_pred3 = np.array(["A"]*80 + ["B"]*10 +
                   ["A"]*5  + ["B"]*15 + ["C"]*5 +
                   ["B"]*5  + ["C"]*5)
print(classification_report(y_true3, y_pred3, digits=4))
#               precision    recall  f1-score   support
#            A     0.9412    0.8889    0.9143        90
#            B     0.5000    0.6000    0.5455        25
#            C     0.5000    0.5000    0.5000        10
#     accuracy                         0.8000       125
#    macro avg     0.6471    0.6630    0.6532       125
# weighted avg     0.8176    0.8000    0.8074       125</code></pre>
<p><code>confusion_matrix</code> orders rows and columns by sorted class label, so read the printed <code>[0 1]</code> order carefully: here <code>TN=2</code>, <code>FP=2</code>, <code>FN=0</code>, <code>TP=4</code>, giving accuracy $6/8=0.75$ even though every positive was found. The threshold of 0.5 admitted the two negatives scored 0.80 and 0.60, and those are exactly the two false positives. <code>classification_report</code> prints per-class scores, the accuracy, and both macro and weighted averages — the last two lines of the multiclass output are exactly the $0.6532$ and $0.8074$ computed in Problem 3, and the accuracy row is the micro-F1 of $0.8000$. <code>roc_auc_score</code> and <code>average_precision_score</code> take <em>scores</em>, not hard labels; passing <code>y_hat</code> by mistake silently produces a much lower, meaningless number. <code>cohen_kappa_score</code> and <code>matthews_corrcoef</code> are the two chance-corrected summaries, and note that MCC here ($0.5774$) sits above kappa ($0.5000$) because kappa charges for the chance agreement created by the six-of-eight positive predictions, whereas MCC works from all four cells symmetrically.</p>

<h2>Comparison</h2>
<table class="tbl">
<thead><tr><th>Metric</th><th>Uses which cells</th><th>Balanced data</th><th>Imbalanced data</th><th>Needs a threshold</th><th>Typical use</th></tr></thead>
<tbody>
<tr><td>Accuracy</td><td>$TP+TN$</td><td>Good</td><td>Misleading</td><td>Yes</td><td>Balanced, cost-neutral problems</td></tr>
<tr><td>Precision</td><td>$TP,FP$</td><td>Useful</td><td>Good</td><td>Yes</td><td>False alarms are expensive</td></tr>
<tr><td>Recall / sensitivity</td><td>$TP,FN$</td><td>Useful</td><td>Good</td><td>Yes</td><td>Misses are expensive</td></tr>
<tr><td>Specificity</td><td>$TN,FP$</td><td>Useful</td><td>Can look excellent trivially</td><td>Yes</td><td>Clinical reporting alongside sensitivity</td></tr>
<tr><td>$F_1$</td><td>$TP,FP,FN$</td><td>Good</td><td>Good</td><td>Yes</td><td>Single-number summary of a rare-positive task</td></tr>
<tr><td>$F_\beta$</td><td>$TP,FP,FN$</td><td>Good</td><td>Good</td><td>Yes</td><td>Asymmetric error costs</td></tr>
<tr><td>Balanced accuracy</td><td>$TP,FN,TN,FP$</td><td>Equals accuracy</td><td>Good</td><td>Yes</td><td>Quick imbalance-robust check</td></tr>
<tr><td>ROC-AUC</td><td>All, over all thresholds</td><td>Excellent</td><td>Over-optimistic</td><td>No</td><td>Model comparison, balanced data</td></tr>
<tr><td>Average precision</td><td>All, over all thresholds</td><td>Good</td><td>Excellent</td><td>No</td><td>Model comparison, rare positive class</td></tr>
<tr><td>Cohen's kappa</td><td>All, chance-corrected</td><td>Good</td><td>Low when priors are skewed</td><td>Yes</td><td>Inter-rater and ordinal agreement</td></tr>
<tr><td>MCC</td><td>All, symmetrically</td><td>Good</td><td>Good</td><td>Yes</td><td>Honest one-number summary</td></tr>
</tbody>
</table>

<h3>Decision table: which metric for which problem</h3>
<table class="tbl">
<thead><tr><th>Problem type</th><th>Primary metric</th><th>Report alongside</th><th>Why</th></tr></thead>
<tbody>
<tr><td>Balanced binary, equal costs</td><td>Accuracy</td><td>Confusion matrix, $F_1$</td><td>No weighting problem exists</td></tr>
<tr><td>Imbalanced binary, misses costly (screening, fraud)</td><td>Recall at a fixed precision, or $F_2$</td><td>Precision, PR curve, AP</td><td>Accuracy is dominated by the majority class</td></tr>
<tr><td>Imbalanced binary, false alarms costly (spam)</td><td>Precision at a fixed recall, or $F_{0.5}$</td><td>Recall, specificity</td><td>Every flag costs the user something</td></tr>
<tr><td>Ranking matters, threshold not yet fixed</td><td>ROC-AUC (balanced) or AP (imbalanced)</td><td>Both curves</td><td>Threshold-free comparison of models</td></tr>
<tr><td>Multiclass, every class equally important</td><td>Macro-$F_1$</td><td>Per-class table, micro-$F_1$</td><td>Rare classes must not be drowned out</td></tr>
<tr><td>Multiclass, overall throughput matters</td><td>Micro-$F_1$ (equals accuracy)</td><td>Macro-$F_1$</td><td>Weights by frequency, matching real traffic</td></tr>
<tr><td>Multiclass with known class priors in deployment</td><td>Weighted-$F_1$</td><td>Per-class table</td><td>Weights by support, a middle path</td></tr>
<tr><td>Ordinal classes (grades, severity)</td><td>Quadratic weighted kappa</td><td>Confusion matrix, MAE</td><td>Near-misses should count less than far-misses</td></tr>
<tr><td>Multi-label tagging</td><td>Micro-$F_1$, per-label AP</td><td>Hamming loss</td><td>Labels co-occur; $TN$ is meaningless</td></tr>
<tr><td>Probabilities consumed downstream</td><td>Log loss or Brier score</td><td>Reliability curve</td><td>Ranking metrics ignore calibration</td></tr>
<tr><td>Annotator agreement study</td><td>Cohen's kappa</td><td>Raw agreement $p_o$</td><td>Corrects for chance agreement</td></tr>
<tr><td>Need one number robust to imbalance</td><td>MCC</td><td>Confusion matrix</td><td>Uses all four cells symmetrically</td></tr>
</tbody>
</table>
<p>The pattern: pick the metric whose implicit cost weighting matches the domain's actual cost weighting, then report the matrix so a reader can check your choice.</p>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q1. Define precision and recall in words and in cells.</strong> Precision $=TP/(TP+FP)$ is the fraction of flagged examples that are truly positive. Recall $=TP/(TP+FN)$ is the fraction of truly positive examples that were flagged.</p>
<p><strong>Q2. Why is $F_1$ the harmonic mean and not the arithmetic mean?</strong> Because we need a score that collapses when either precision or recall is low. The harmonic mean is dominated by the smaller input ($H\le G\le A$), so $P=1,R=0.01$ gives $0.0198$ instead of the arithmetic mean's misleading $0.505$.</p>
<p><strong>Q3. What does $\beta$ control in $F_\beta$?</strong> The relative weight of recall against precision, applied as $\beta^2$. $\beta>1$ favours recall, $\beta<1$ favours precision, and $F_\beta\to\mathrm{Prec}$ as $\beta\to0$, $F_\beta\to\mathrm{Rec}$ as $\beta\to\infty$.</p>
<p><strong>Q4. State the probabilistic interpretation of AUC.</strong> It is the probability that a randomly chosen positive example is scored above a randomly chosen negative example, counting ties as one half.</p>
<p><strong>Q5. When does micro-F1 equal accuracy?</strong> In single-label multiclass classification, because then $\sum_k TP_k=\operatorname{trace}(C)$ and $\sum_k(TP_k+FP_k)=N$.</p>
<p><strong>Q6. Why prefer average precision to ROC-AUC for a 1%-positive problem?</strong> Because FPR divides by the huge negative count, so many false alarms barely move it and AUC stays high; precision's denominator is the number of predictions, so false alarms are felt immediately.</p>
<p><strong>Q7. What is the range and interpretation of MCC?</strong> $[-1,1]$; $+1$ perfect prediction, $0$ no better than random, $-1$ total disagreement (systematically inverted). It is undefined if any row or column of the matrix is empty.</p>

<h3>Long-answer questions (with outline)</h3>
<p><strong>L1. "Derive $F_1$ and $F_\beta$ and justify the choice of the harmonic mean."</strong> Outline: (i) define precision and recall; (ii) write $F_1=2/(1/P+1/R)$ and substitute cells to get $2TP/(2TP+FP+FN)$; (iii) prove $H\le G\le A$ from $(a-b)^2\ge0$; (iv) argue that only the harmonic mean collapses when either input is small, and that it reaches 1 only at $P=R=1$; (v) introduce the weighted harmonic mean with weights $\beta^2$ and $1$, clear denominators to reach $(1+\beta^2)TP/((1+\beta^2)TP+\beta^2 FN+FP)$; (vi) check the $\beta\to0$ and $\beta\to\infty$ limits; (vii) note the limitation that $F_1$ ignores $TN$ and assumes equal costs.</p>
<p><strong>L2. "A model reports 99% accuracy on a fraud dataset. What questions do you ask?"</strong> Outline: (i) what is the prevalence, and what accuracy does the majority-class rule achieve? (ii) show the confusion matrix and the actual $TP$, $FP$, $FN$; (iii) compute recall, precision, $F_1$ and MCC; (iv) compute balanced accuracy and kappa to compare against chance; (v) ask what one missed fraud and one false alert cost, and derive the appropriate threshold; (vi) ask for the PR curve and AP rather than AUC; (vii) ask how the test set was constructed and whether the threshold was tuned on it.</p>
<p><strong>L3. "Compare macro, micro and weighted averaging."</strong> Outline: (i) definitions; (ii) the micro-equals-accuracy identity for single-label problems with proof; (iii) a numeric example where macro-F1 $=0.6532$ and micro-F1 $=0.8000$; (iv) which to use when — equal class importance versus realistic traffic; (v) the trap that macro-F1 is not the harmonic mean of macro-precision and macro-recall.</p>

<h3>Derivation-based questions</h3>
<p><strong>D1.</strong> Show $F_1=2TP/(2TP+FP+FN)$ from the harmonic-mean definition. $1/P=(TP+FP)/TP$, $1/R=(TP+FN)/TP$; sum $=(2TP+FP+FN)/TP$; invert and double.</p>
<p><strong>D2.</strong> Show $F_\beta\to\mathrm{Prec}$ as $\beta\to0$. From $F_\beta=(1+\beta^2)TP/((1+\beta^2)TP+\beta^2FN+FP)$, set $\beta=0$: $F_0=TP/(TP+FP)=\mathrm{Prec}$.</p>
<p><strong>D3.</strong> Prove AUC equals the trapezoidal area under the ROC curve. Both equal $\frac{1}{n_+n_-}\sum_{i\in+}\sum_{j\in-}[\mathbf{1}\{s_i>s_j\}+\frac12\mathbf{1}\{s_i=s_j\}]$: each concordant pair contributes exactly the rectangle of width $1/n_-$ and height $1/n_+$ that the ROC curve traces when the positive is admitted before the negative.</p>
<p><strong>D4.</strong> Show balanced accuracy equals macro recall for two classes. Macro recall $=\frac12(\mathrm{Rec}_1+\mathrm{Rec}_0)$ and $\mathrm{Rec}_0=TN/N_{\text{neg}}=\mathrm{Spec}$, so the mean is $(\mathrm{Rec}+\mathrm{Spec})/2$.</p>

<h3>Common misconceptions</h3>
<ul>
<li>"$F_1$ is the average of precision and recall." It is the harmonic mean; the arithmetic mean overstates performance badly when the two disagree.</li>
<li>"High AUC means a usable classifier." AUC can be 0.95 while precision at any usable recall is near zero under heavy imbalance.</li>
<li>"Macro-F1 is always lower than micro-F1." It is lower when the frequent classes are the well-classified ones, and higher in the opposite case.</li>
<li>"Accuracy and micro-F1 are different things in multiclass." They are the same number for single-label problems.</li>
<li>"Precision and recall can both be raised by moving the threshold." They trade off; only a better model lifts both.</li>
<li>"AUC measures calibration." It is rank-based and completely blind to calibration — a monotone transform of the scores leaves it unchanged.</li>
<li>"Kappa above 0.6 always means good agreement." The thresholds are conventions, not laws, and kappa behaves oddly when the marginals are extremely skewed.</li>
<li>"Metrics can be compared across datasets." Precision, AP and kappa all depend on prevalence; only ROC-AUC is prevalence-invariant, and that is not always a virtue.</li>
</ul>
`,
  quiz: [
    {
      q: "The F1 score is defined as the harmonic mean of precision and recall. For $P=1.0$ and $R=0.01$, F1 is approximately:",
      options: ["0.505", "0.020", "0.010", "0.100"],
      answer: 1,
      explain: "$F_1 = 2PR/(P+R) = 2(1.0)(0.01)/1.01 = 0.0198 \\approx 0.020$. Option 0 is the arithmetic mean, which wrongly awards half marks to a model that finds 1% of positives; the harmonic mean is dominated by the smaller value.",
      level: "basic"
    },
    {
      q: "Why is the harmonic mean preferred over the arithmetic mean for combining precision and recall?",
      options: [
        "It is easier to compute from the confusion matrix",
        "It is always larger, so it rewards good models",
        "It is bounded above by the arithmetic mean and collapses when either input is small",
        "It is unaffected by class imbalance"
      ],
      answer: 2,
      explain: "For positive $a,b$ we have $H \\le G \\le A$ with equality only when $a=b$, so the harmonic mean is the most conservative and is pulled down by whichever of precision or recall is worse. It is not larger (option 1 is backwards), and it does not remove imbalance effects.",
      level: "basic"
    },
    {
      q: "A 3-class problem has supports 90, 25 and 10 with per-class F1 scores 0.914, 0.545 and 0.500. Macro-F1 and micro-F1 (equal to accuracy 0.80) are:",
      options: [
        "Macro 0.653, micro 0.800",
        "Macro 0.800, micro 0.653",
        "Macro 0.807, micro 0.800",
        "Macro 0.653, micro 0.653"
      ],
      answer: 0,
      explain: "Macro-F1 $=(0.914+0.545+0.500)/3=1.959/3=0.653$, giving each class equal weight. Micro-F1 pools the cells and equals the accuracy 0.800. Option 2 is the weighted average (0.807), which uses the supports 90, 25, 10 as weights.",
      level: "intermediate"
    },
    {
      q: "Micro-averaged F1 in a single-label multiclass problem is always equal to:",
      options: ["Macro-averaged F1", "The accuracy", "The mean of per-class recalls", "The largest per-class F1"],
      answer: 1,
      explain: "Micro-averaging sums TP, FP and FN over classes before dividing. Since each example has one true and one predicted label, $\\sum TP = \\mathrm{trace}(C)$ and $\\sum(TP+FP) = N$, so micro-precision, micro-recall and micro-F1 all equal $\\mathrm{trace}(C)/N$, the accuracy.",
      level: "intermediate"
    },
    {
      q: "A fraud model reports 99% accuracy on a dataset with 0.5% fraud. Which statement is correct?",
      options: [
        "The model is excellent because 99% of predictions are correct",
        "The majority-class rule already achieves about 99.5%, so accuracy alone says nothing",
        "Accuracy is the right metric here because the dataset is large",
        "Accuracy and F1 must agree because the data is imbalanced"
      ],
      answer: 1,
      explain: "Predicting 'not fraud' always is correct on the 99.5% negatives, so accuracy has a floor of about 0.995 regardless of skill. Under such imbalance you must report recall, precision, F1, MCC or average precision, and inspect the confusion matrix.",
      level: "basic"
    },
    {
      q: "In $F_\\beta$, setting $\\beta = 2$ compared with $\\beta = 1$ means:",
      options: [
        "Precision is weighted twice as much as recall",
        "Recall is weighted twice as much as precision",
        "Both are weighted equally but the score is doubled",
        "The metric becomes the arithmetic mean of precision and recall"
      ],
      answer: 1,
      explain: "The weight ratio in $F_\\beta$ is $\\beta^2$, so $\\beta=2$ weights recall four times as much as precision — i.e. recall counts twice as heavily as precision does. $\\beta<1$ does the reverse.",
      level: "intermediate"
    },
    {
      q: "The probabilistic interpretation of ROC-AUC is the probability that:",
      options: [
        "A randomly chosen example is classified correctly",
        "A randomly chosen positive is scored higher than a randomly chosen negative",
        "The model's predicted probability equals the true frequency",
        "A positive example is predicted positive at threshold 0.5"
      ],
      answer: 1,
      explain: "AUC equals the normalised Mann-Whitney statistic: the chance that a random positive outranks a random negative, with ties counted as one half. Option 0 is accuracy, option 2 is calibration, option 3 is recall at a specific threshold.",
      level: "intermediate"
    },
    {
      q: "Why is average precision often preferred to ROC-AUC for a task with 1% positives?",
      options: [
        "AP is cheaper to compute",
        "AP is threshold-free while AUC is not",
        "FPR divides by the huge negative count, so AUC stays high while precision is unusable",
        "AP is prevalence-invariant and therefore comparable across datasets"
      ],
      answer: 2,
      explain: "AUC's x-axis is $FP/N_{\\text{neg}}$, so with a million negatives a thousand false alarms move it barely at all. Precision's denominator is the number of predictions, so the same false alarms are felt immediately. AUC, not AP, is the prevalence-invariant one (option 3 is backwards).",
      level: "advanced"
    },
    {
      q: "With $TP=85$, $FP=15$, $FN=35$, $TN=165$, the specificity and balanced accuracy are:",
      options: ["0.917 and 0.813", "0.813 and 0.917", "0.708 and 0.813", "0.917 and 0.833"],
      answer: 0,
      explain: "Specificity $=165/(165+15)=165/180=0.9167$. Recall $=85/120=0.7083$, so balanced accuracy $=(0.7083+0.9167)/2=0.8125$. Option 3 uses plain accuracy (0.8333) instead of balanced accuracy.",
      level: "basic"
    },
    {
      q: "Cohen's kappa is preferred to raw agreement when:",
      options: [
        "The classes are perfectly balanced",
        "One class dominates, so high raw agreement could arise by chance",
        "The model outputs calibrated probabilities",
        "There are more than two classes"
      ],
      answer: 1,
      explain: "Kappa subtracts the agreement expected from the marginal rates: $\\kappa=(p_o-p_e)/(1-p_e)$. When one class dominates, $p_e$ is close to $p_o$ and kappa exposes that the agreement is mostly chance.",
      level: "advanced"
    }
  ],
  formulas: [
    {
      name: "F1 score (harmonic mean form)",
      tex: "F_1=\\frac{2}{\\dfrac{1}{\\mathrm{Prec}}+\\dfrac{1}{\\mathrm{Rec}}}=\\frac{2\\,TP}{2\\,TP+FP+FN}",
      vars: "Prec = TP/(TP+FP); Rec = TP/(TP+FN); TP, FP, FN = confusion cells",
      when: "Single-number summary of a rare-positive task where precision and recall matter equally.",
      topic: "m2-18"
    },
    {
      name: "F-beta score",
      tex: "F_\\beta=\\frac{(1+\\beta^2)\\,\\mathrm{Prec}\\cdot\\mathrm{Rec}}{\\beta^2\\,\\mathrm{Prec}+\\mathrm{Rec}}=\\frac{(1+\\beta^2)\\,TP}{(1+\\beta^2)\\,TP+\\beta^2\\,FN+FP}",
      vars: "beta = recall-to-precision weight applied as beta squared; beta>1 favours recall, beta<1 favours precision",
      when: "Asymmetric error costs, e.g. F2 for screening and F0.5 for spam filtering.",
      topic: "m2-18"
    },
    {
      name: "Balanced accuracy",
      tex: "\\mathrm{BA}=\\frac{1}{2}\\left(\\mathrm{Rec}+\\mathrm{Spec}\\right)=\\frac{1}{2}\\left(\\frac{TP}{TP+FN}+\\frac{TN}{TN+FP}\\right)",
      vars: "Rec = sensitivity = TP/(TP+FN); Spec = TN/(TN+FP); equals macro recall for two classes",
      when: "Quick imbalance-robust check; 0.5 means chance level whatever the accuracy says.",
      topic: "m2-18"
    },
    {
      name: "Macro, micro and weighted precision",
      tex: "\\mathrm{Prec}_{\\text{macro}}=\\frac{1}{K}\\sum_{k}\\mathrm{Prec}_k,\\quad \\mathrm{Prec}_{\\text{micro}}=\\frac{\\sum_k TP_k}{\\sum_k(TP_k+FP_k)},\\quad \\mathrm{Prec}_{\\text{weighted}}=\\frac{1}{N}\\sum_k n_k\\,\\mathrm{Prec}_k",
      vars: "K = number of classes; n_k = support of class k; N = total examples",
      when: "Multiclass reporting: macro for equal class importance, micro for realistic traffic, weighted for known priors.",
      topic: "m2-18"
    },
    {
      name: "ROC-AUC as a concordance probability",
      tex: "\\mathrm{AUC}=\\frac{1}{n_+n_-}\\sum_{i\\in+}\\sum_{j\\in-}\\left[\\mathbf{1}\\{s_i>s_j\\}+\\tfrac{1}{2}\\mathbf{1}\\{s_i=s_j\\}\\right]",
      vars: "n_+ = number of positives; n_- = number of negatives; s = model score",
      when: "Threshold-free model comparison on roughly balanced data; equals the area under the ROC curve.",
      topic: "m2-18"
    },
    {
      name: "Matthews correlation coefficient and Cohen's kappa",
      tex: "\\mathrm{MCC}=\\frac{TP\\cdot TN-FP\\cdot FN}{\\sqrt{(TP+FP)(TP+FN)(TN+FP)(TN+FN)}},\\qquad \\kappa=\\frac{p_o-p_e}{1-p_e}",
      vars: "p_o = observed agreement (accuracy); p_e = agreement expected by chance from the marginal rates",
      when: "Single-number summaries robust to imbalance and to chance agreement; MCC is undefined if any marginal is zero.",
      topic: "m2-18"
    }
  ]
}
);
