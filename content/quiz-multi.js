/* Supplementary multiple-correct-answer questions.
   The engine supports several correct options per question; these ten are the
   place where that format is genuinely better than a single-answer MCQ.
   Loaded after the content files and before the normaliser. */
(function () {
  "use strict";
  var extra = {
    "m1-03": [
      {
        q: "Which of these reduce the variance term of expected test error?",
        options: [
          "Collecting more training data",
          "Adding more features to the model",
          "Averaging many models fitted to bootstrap samples",
          "Increasing the strength of an L2 penalty"
        ],
        answer: [0, 2, 3],
        explain: "More data, bagging and stronger regularisation all stabilise the fitted function. Adding features raises capacity, which raises variance.",
        level: "intermediate"
      }
    ],
    "m1-06": [
      {
        q: "Which statements about penalised regression are correct?",
        options: [
          "Ridge can set a coefficient exactly to zero",
          "Lasso performs feature selection by producing exact zeros",
          "Features should be standardised before penalising",
          "Increasing lambda increases bias and decreases variance"
        ],
        answer: [1, 2, 3],
        explain: "Ridge only shrinks — its coefficients approach zero but never reach it, because the shrinkage factor lambda_j/(lambda_j + lambda) is never zero for finite lambda. The other three statements are true.",
        level: "intermediate"
      }
    ],
    "m2-11": [
      {
        q: "Which statements about k-nearest neighbours are correct?",
        options: [
          "It stores the training set instead of fitting parameters",
          "Feature scaling changes its predictions",
          "Increasing k generally reduces variance",
          "It performs well in very high-dimensional feature spaces"
        ],
        answer: [0, 1, 2],
        explain: "k-NN is a lazy, instance-based learner, so distance scaling matters and larger k smooths the boundary. In high dimensions distances concentrate and every point becomes almost equidistant, which is why it degrades there.",
        level: "basic"
      }
    ],
    "m2-14": [
      {
        q: "Which statements describe the hard-margin SVM correctly?",
        options: [
          "It assumes the classes are linearly separable",
          "Its geometric margin equals 2 divided by the norm of w",
          "It minimises one half of the squared norm of w",
          "It introduces slack variables to allow margin violations"
        ],
        answer: [0, 1, 2],
        explain: "Slack variables define the soft-margin SVM; the hard-margin formulation has none, and is infeasible when the data overlap.",
        level: "intermediate"
      }
    ],
    "m2-17": [
      {
        q: "For a k-class confusion matrix C, where C[i][j] counts true class i predicted as j, which are correct?",
        options: [
          "Diagonal entries C[i][i] are correct predictions",
          "Row i sums to the number of instances whose true class is i",
          "Precision for class i is C[i][i] divided by the sum of column i",
          "Accuracy equals the mean of the diagonal entries"
        ],
        answer: [0, 1, 2],
        explain: "Accuracy is the trace divided by the total number of instances, not the mean of the diagonal. The mean of the diagonal is the average per-class recall.",
        level: "advanced"
      }
    ],
    "m2-18": [
      {
        q: "Which metrics are unaffected by the prevalence of the positive class?",
        options: [
          "Recall (sensitivity)",
          "Precision",
          "Specificity",
          "Area under the ROC curve"
        ],
        answer: [0, 2, 3],
        explain: "Recall and specificity are computed within a true class, and ROC-AUC ranks across the two score distributions, so neither depends on how many positives there are. Precision depends directly on prevalence: the same classifier loses precision as positives become rarer.",
        level: "advanced"
      }
    ],
    "m3-04": [
      {
        q: "Which statements about Lloyd's algorithm for k-means are correct?",
        options: [
          "The objective decreases monotonically from one iteration to the next",
          "It is guaranteed to reach the global optimum",
          "The final partition depends on the initial centroids",
          "The number of clusters k must be chosen in advance"
        ],
        answer: [0, 2, 3],
        explain: "Both update steps can only reduce the within-cluster sum of squares, so the objective is monotone, but it converges to a local optimum that depends on initialisation — which is why k-means++ exists.",
        level: "intermediate"
      }
    ],
    "m3-05": [
      {
        q: "Which statements about DBSCAN are correct?",
        options: [
          "It can recover clusters of arbitrary shape",
          "Every point is assigned to some cluster",
          "It requires epsilon and minPts as parameters",
          "Without a spatial index its time cost is quadratic in the number of points"
        ],
        answer: [0, 2, 3],
        explain: "DBSCAN deliberately leaves low-density points unassigned and labels them noise; that is a feature, not a failure.",
        level: "intermediate"
      }
    ],
    "m4-04": [
      {
        q: "Which statements about the lift of a rule A to B are correct?",
        options: [
          "Lift equal to 1 means A and B are independent",
          "Lift greater than 1 indicates positive association",
          "Lift of A to B equals lift of B to A",
          "Lift is bounded above by 1"
        ],
        answer: [0, 1, 2],
        explain: "Lift is support(A and B) divided by support(A) times support(B), which is symmetric in A and B and unbounded above — its maximum is 1/support(B).",
        level: "advanced"
      }
    ],
    "m5-02": [
      {
        q: "Which statements about value-based reinforcement learning are correct?",
        options: [
          "Q-learning is off-policy because it bootstraps from the greedy action",
          "SARSA is on-policy because it bootstraps from the action actually taken",
          "Q-learning requires a model of the transition probabilities",
          "An epsilon-greedy policy keeps exploring while acting greedily most of the time"
        ],
        answer: [0, 1, 3],
        explain: "Q-learning is model-free: it learns from sampled transitions and never needs P(s'|s,a). The on-policy/off-policy distinction is exactly about which action the update bootstraps from.",
        level: "advanced"
      }
    ]
  };

  var C = window.MPML_CONTENT || [];
  C.forEach(function (t) {
    if (extra[t.id]) t.quiz = (t.quiz || []).concat(extra[t.id]);
  });
})();
