/* Modules 4 and 5 — Association Rule Mining and Reinforcement Learning */
window.MPML_CONTENT = window.MPML_CONTENT || [];
window.MPML_CONTENT.push(
{
  id: "m4-01",
  module: 4,
  moduleTitle: "Association Rule Mining",
  title: "Introduction to Association Rule Mining",
  subtitle: "Transactions, itemsets, and the three measures that define a rule",
  order: 1,
  summary: "Association rule mining finds if-then patterns of co-occurring items in transactional data, scored by support, confidence and lift.",
  tags: ["association rules", "support", "confidence", "lift", "market basket"],
  viz: null,
  body: String.raw`<p class="lead">Association rule mining looks for statements of the form "customers who buy X also buy Y" inside large collections of transactions, and it does so without any labels, targets or predefined groups.</p>

<h2>Conceptual Foundation</h2>

<h3>Where the problem comes from</h3>
<p>The technique grew out of market-basket analysis in retail. Every time a customer pays, the point-of-sale system records the set of items in that basket. A supermarket with 8,000 products and a year of receipts produces tens of millions of such baskets. The store does not want a prediction for a single customer, and it does not want clusters of products; it wants short, checkable statements about co-occurrence that a merchandising team can act on: place the two items near each other, bundle them in a promotion, or notice that a discount on one cannibalises the other.</p>
<p>The formal problem was posed by Agrawal, Imielinski and Swami in 1993 and the first practical algorithm, Apriori, followed in 1994. The vocabulary they introduced — transaction, itemset, support, confidence — is still the standard vocabulary, so it is worth learning the measures at the same time as the definitions rather than after the algorithms.</p>

<h3>Transactions, items and itemsets</h3>
<p>Let $I=\lbrace i_1,i_2,\dots,i_m \rbrace$ be the set of all items on sale. A <em>transaction</em> is a subset $t \subseteq I$; the database is a multiset $D=\lbrace t_1,\dots,t_N \rbrace$ of $N$ transactions. An <em>itemset</em> is any subset $X \subseteq I$, and its <em>size</em> or <em>length</em> is $|X|$; an itemset of size $k$ is called a $k$-itemset. An itemset $X$ is <em>contained</em> in transaction $t$ when $X \subseteq t$.</p>
<p>An <em>association rule</em> is an implication $X \Rightarrow Y$ where $X, Y \subseteq I$, $X \neq \emptyset$, $Y \neq \emptyset$ and $X \cap Y = \emptyset$. The set $X$ is the antecedent (the "if" part), $Y$ is the consequent (the "then" part). The disjointness condition matters: a rule like $\lbrace \text{Bread} \rbrace \Rightarrow \lbrace \text{Bread}, \text{Milk} \rbrace$ is trivially true and carries no information.</p>
<p>A useful running example, used throughout this module, is a five-transaction grocery database over six items (Bread, Milk, Diapers, Beer, Eggs, Cola):</p>
<table class="tbl"><thead><tr><th>Transaction</th><th>Items</th></tr></thead><tbody>
<tr><td>T1</td><td>Bread, Milk</td></tr>
<tr><td>T2</td><td>Bread, Diapers, Beer, Eggs</td></tr>
<tr><td>T3</td><td>Milk, Diapers, Beer, Cola</td></tr>
<tr><td>T4</td><td>Bread, Milk, Diapers, Beer</td></tr>
<tr><td>T5</td><td>Bread, Milk, Diapers, Cola</td></tr>
</tbody></table>

<h3>The three measures, introduced early</h3>
<p>Every rule is scored by three numbers, and reading them correctly is the single most important skill in this module.</p>
<p><strong>Support</strong> is the fraction of transactions that contain the itemset. $\mathrm{supp}(X) = \sigma(X)/N$ where $\sigma(X)$ counts containing transactions. Support answers "how often does this pattern occur at all?" It is a measure of <em>frequency</em> and, indirectly, of statistical reliability: a rule built on 4 transactions out of 1,000,000 is not evidence of anything.</p>
<p><strong>Confidence</strong> is the conditional frequency of the consequent given the antecedent: $\mathrm{conf}(X \Rightarrow Y) = \mathrm{supp}(X \cup Y)/\mathrm{supp}(X)$. Confidence answers "when X is in the basket, how often is Y also there?" It is an estimate of $P(Y \mid X)$.</p>
<p><strong>Lift</strong> compares that conditional probability with the base rate of the consequent: $\mathrm{lift}(X \Rightarrow Y) = \mathrm{conf}(X \Rightarrow Y)/\mathrm{supp}(Y) = \mathrm{supp}(X \cup Y)/(\mathrm{supp}(X)\mathrm{supp}(Y))$. Lift answers the question confidence cannot: "is the co-occurrence more than we would expect if X and Y were unrelated?" A lift of 1 means independence, above 1 means positive association, below 1 means the items avoid each other.</p>
<div class="callout tip"><p class="c-title">Intuition</p><p>Support is about the rule's <em>reach</em>, confidence about its <em>reliability</em>, lift about its <em>surprise</em>. A rule that is narrow but surprising is often more commercially interesting than a broad, obvious one, and that is exactly why lift was added to support and confidence.</p></div>

<h3>The combinatorial explosion</h3>
<p>The number of distinct itemsets over $m$ items is $2^m$. For $m=100$ that is about $1.27\times 10^{30}$, and for a supermarket assortment it is astronomically larger than the number of transactions. The number of possible rules is larger still: summing $2^{|X|}-2$ over all non-empty $X$ gives $3^m - 2^{m+1} + 1$, which for $m=6$ is $729-128+1 = 602$ and for $m=20$ is already over three billion.</p>
<p>So brute-force enumeration is hopeless, and the entire algorithmic content of association rule mining is about <em>avoiding</em> enumeration. Two ideas do the work. First, the <strong>minimum support threshold</strong> prunes almost everything: real transaction data is sparse, so most itemsets never occur, and requiring an itemset to appear in at least $\mathit{minsup}\cdot N$ transactions eliminates them cheaply. Second, the <strong>downward-closure property</strong> (Section on Apriori) lets the algorithm infer that if an itemset is rare then every superset is rarer, so whole regions of the lattice can be discarded without counting them. Everything in the next two topics is a variation on these two ideas.</p>

<h3>Applications beyond retail</h3>
<ul>
<li><strong>Web log mining.</strong> A "transaction" is a user session and an "item" is a page or a URL prefix. Rules such as $\lbrace \text{/product/} \rbrace \Rightarrow \lbrace \text{/cart/} \rbrace$ describe navigation funnels and are used for prefetching, caching and site restructuring.</li>
<li><strong>Bioinformatics.</strong> Gene expression data is binarised (gene up-regulated / not) and each sample is a transaction; rules linking co-expressed gene sets suggest regulatory relationships. Protein–protein interaction and sequence-motif mining use the same machinery.</li>
<li><strong>Recommender systems.</strong> The classic "customers who bought this also bought" panel is a top-$k$ association rule list, filtered by confidence and sorted by lift. Rules are complementary to matrix factorisation: they are explainable and need no training, but they cannot generalise to unseen items.</li>
<li><strong>Fraud and anomaly detection.</strong> Rules over combinations of transaction attributes (channel, amount band, merchant category, hour) that are rare in normal traffic but frequent in confirmed fraud cases are used as screening filters and as features for a downstream classifier.</li>
<li><strong>Medical and insurance analytics.</strong> Diagnoses and prescriptions form itemsets per patient visit; rules like $\lbrace \text{diabetes}, \text{hypertension} \rbrace \Rightarrow \lbrace \text{statin} \rbrace$ are used for prescription auditing and adverse-event signal detection.</li>
<li><strong>Network and system telemetry.</strong> Alarm correlation — which alarms fire together — is an itemset problem, and rules are used to suppress duplicates and to build root-cause trees.</li>
</ul>

<h3>Where association rule mining sits in machine learning</h3>
<p>Association rule mining is <em>unsupervised</em> and <em>descriptive</em>. It shares with clustering the absence of labels, but it does not partition anything: itemsets overlap freely and a single item can appear in hundreds of rules. It differs from classification in that no attribute is privileged as the target; the same itemset can appear on either side of a rule. Its output is a set of human-readable statements rather than a function from inputs to outputs, which is why it is usually deployed as an exploratory step feeding a dashboard, a promotion engine or a feature-engineering pipeline rather than as the final model.</p>

<h2>Mathematical Foundation</h2>
<p>Let $N = |D|$ be the number of transactions and $\sigma(X) = |\lbrace t \in D : X \subseteq t \rbrace|$ the <em>support count</em> of $X$.</p>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$I$, $m$</td><td>set of all items, number of distinct items</td></tr>
<tr><td>$D$, $N$</td><td>transaction database, number of transactions</td></tr>
<tr><td>$X, Y$</td><td>antecedent and consequent itemsets, disjoint and non-empty</td></tr>
<tr><td>$\sigma(X)$</td><td>number of transactions containing $X$</td></tr>
<tr><td>$\mathrm{supp}(X)$</td><td>$\sigma(X)/N$, relative support</td></tr>
<tr><td>$\mathit{minsup}$</td><td>minimum support threshold, as a fraction of $N$</td></tr>
<tr><td>$F_k$</td><td>set of frequent $k$-itemsets</td></tr>
</tbody></table>

<p>The three definitions, written out:</p>
$$\mathrm{supp}(X)=\frac{\sigma(X)}{N}=\frac{|\lbrace t\in D: X\subseteq t\rbrace|}{N}$$
$$\mathrm{conf}(X\Rightarrow Y)=\frac{\mathrm{supp}(X\cup Y)}{\mathrm{supp}(X)}=\frac{\sigma(X\cup Y)}{\sigma(X)}$$
$$\mathrm{lift}(X\Rightarrow Y)=\frac{\mathrm{conf}(X\Rightarrow Y)}{\mathrm{supp}(Y)}=\frac{\sigma(X\cup Y)\,N}{\sigma(X)\,\sigma(Y)}$$
<p>The three forms of lift are worth memorising. The first is the definition, the second is the version that exposes lift as a ratio of a joint probability to a product of marginals, the third is the version that needs no division by $N$ at all and is the one used in code with integer counts.</p>

<p>Frequent itemset mining is the problem of finding $\mathcal{F} = \lbrace X \subseteq I : \mathrm{supp}(X) \ge \mathit{minsup} \rbrace$, and association rule mining is then the problem of finding pairs $(X,Y)$ with $X \cup Y \in \mathcal{F}$, $\mathrm{conf}(X \Rightarrow Y) \ge \mathit{minconf}$.</p>

<h3>Properties that follow immediately</h3>
<ol>
<li><em>Support is anti-monotone in the subset order:</em> $X \subseteq Z \Rightarrow \sigma(Z) \le \sigma(X)$, because every transaction containing $Z$ contains $X$. So $Z$ frequent implies every subset of $Z$ frequent; equivalently $X$ infrequent implies every superset infrequent. This is the downward-closure property proved in the Apriori topic.</li>
<li><em>Confidence is not anti-monotone.</em> Moving an item from the antecedent to the consequent can raise or lower confidence arbitrarily, which is why rule generation needs its own procedure even after all frequent itemsets are known.</li>
<li><em>Lift is symmetric:</em> $\mathrm{lift}(X \Rightarrow Y) = \mathrm{lift}(Y \Rightarrow X)$, since both equal $\sigma(X\cup Y)N/(\sigma(X)\sigma(Y))$. Confidence is not symmetric, which is why both directions of a pair must be reported separately.</li>
<li><em>Confidence dominates support:</em> $\mathrm{conf}(X \Rightarrow Y) \ge \mathrm{supp}(X \cup Y)$, because $\sigma(X) \le N$. A high-confidence rule can therefore have very low support, and vice versa — the two thresholds filter different failure modes.</li>
</ol>

<h3>Assumptions and limitations of the formulation</h3>
<p>The model assumes (i) binary presence/absence, so quantity and price are discarded or must be discretised into pseudo-items; (ii) transactions are independent, so a household shopping weekly is counted as several unrelated baskets; (iii) time order inside a basket is irrelevant, so a rule cannot distinguish "bought together" from "bought as a substitute in sequence". Support-based pruning also has a well-known weakness: at a support threshold high enough to be computationally safe, rare but valuable patterns (expensive items, fraud signatures) are lost entirely. That is the motivation for the metrics of the later topic, which are computed after mining precisely because support is a poor filter for rare events.</p>

<h2>Algorithm and Working</h2>
<p>All practical association rule miners follow the same three-phase decomposition, introduced with Apriori and kept by every successor.</p>
<div class="steps"><ol>
<li><strong>Frequent itemset generation.</strong> Enumerate all itemsets whose support meets $\mathit{minsup}$. This is the expensive phase and the one the algorithms differ on.</li>
<li><strong>Rule generation.</strong> For each frequent itemset $Z$ and each proper non-empty subset $X \subset Z$, form $X \Rightarrow Z \setminus X$ and keep it if confidence meets $\mathit{minconf}$.</li>
<li><strong>Evaluation and filtering.</strong> Rank and prune the surviving rules with additional measures (lift, leverage, conviction), remove redundant rules, and cap the output size for human consumption.</li>
</ol></div>
<p>Pseudocode for the framework, with the itemset phase left abstract:</p>
<pre><code class="lang-text">procedure MINE(D, minsup, minconf):
    F <- FIND_FREQUENT_ITEMS(D, minsup)        # algorithm-specific
    R <- empty list
    for each itemset Z in F with |Z| >= 2:
        for each non-empty proper subset X of Z:
            Y <- Z \ X
            c <- support_count(Z) / support_count(X)
            if c >= minconf:
                add rule (X => Y) with support support_count(Z)/N and confidence c
    return R</code></pre>
<p>The rule-generation loop costs $3^m$ in the worst case if implemented naively over all subsets, but restricted to the frequent itemsets it costs $\sum_{Z \in \mathcal{F}} (2^{|Z|}-2)$ confidence computations, each $O(1)$ given cached counts. In practice the itemset phase dominates by orders of magnitude.</p>
<p>Complexity: support counting for a candidate of size $k$ against $N$ transactions costs $O(Nk)$ with a naive subset test, or $O(N)$ with a hash-tree or vertical tid-set index. The number of candidates at level $k$ is bounded by $\binom{m}{k}$ but is usually far smaller after pruning. Memory is dominated by the frequent itemsets and their counts, which can itself be exponential in $m$ when the threshold is low.</p>
<p>Hyperparameters: $\mathit{minsup}$ is the real control knob — lower it and runtime grows super-linearly while the output explodes; $\mathit{minconf}$ only filters output and costs almost nothing; a lift or leverage floor is usually applied at the end to suppress statistically trivial rules. A common practical recipe is to choose $\mathit{minsup}$ so that the number of frequent itemsets is in the thousands, then sort by lift.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<p><strong>Advantages</strong></p>
<ul>
<li>Output is directly interpretable: each rule is a sentence a domain expert can accept or reject.</li>
<li>No labels, no loss function, no training/test split, no hyperparameter tuning beyond two thresholds.</li>
<li>Complete with respect to its thresholds: Apriori finds every itemset above $\mathit{minsup}$, so nothing is missed by a search heuristic.</li>
<li>Works on any data that can be binarised, and binarisation is often the only preprocessing needed.</li>
<li>Cheap to update conceptually and easy to explain to non-technical stakeholders, which matters for adoption.</li>
</ul>
<p><strong>Disadvantages and limitations</strong></p>
<ul>
<li>Combinatorially explosive: candidate count and runtime grow exponentially as $\mathit{minsup}$ falls.</li>
<li>Output explosion: a dense dataset can yield millions of rules, most of them redundant variations of each other.</li>
<li>Support-based pruning discards rare items, so the method is blind to exactly the high-value patterns that motivate fraud and cross-sell analysis.</li>
<li>Rules are associational, not causal. A rule $\lbrace \text{Diapers} \rbrace \Rightarrow \lbrace \text{Beer} \rbrace$ does not license a promotion; confounding by basket size, store layout or time of day is not modelled.</li>
<li>Confidence ignores the base rate of the consequent, and lift is unstable for rare itemsets; both need the corrective measures of the evaluation topic.</li>
<li>Binarisation loses magnitude. "Bought 1 milk" and "bought 12 milk" become the same item unless quantity bands are invented, and that invention changes the result.</li>
</ul>
<p><strong>When to use it, and when not to.</strong> Use association rules when you need an auditable, human-scale explanation of co-occurrence in transactional data, when the item universe is bounded and stable, and when you can afford a support threshold high enough to keep the search tractable. Prefer a supervised model when you have a target to predict (conversion, churn, fraud label), since a classifier will exploit feature interactions and magnitudes that rules throw away. Prefer matrix factorisation or embedding methods for personalisation at scale, where per-user generalisation matters more than per-basket explanation. Prefer sequential pattern mining when the order of events within a session is the point.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — support, confidence and lift for one rule</p>
<p><strong>Given.</strong> The five-transaction grocery database above ($N=5$). Consider the rule $\lbrace \text{Beer} \rbrace \Rightarrow \lbrace \text{Diapers} \rbrace$.</p>
<p><strong>Find.</strong> Support of the itemset, confidence of the rule, and lift.</p>
<p><strong>Formula.</strong> $\mathrm{supp}(X)=\sigma(X)/N$, $\mathrm{conf}=\sigma(X\cup Y)/\sigma(X)$, $\mathrm{lift}=\sigma(X\cup Y)N/(\sigma(X)\sigma(Y))$.</p>
<p><strong>Step 1.</strong> Count transactions containing Beer: T2, T3, T4, so $\sigma(\text{Beer})=3$ and $\mathrm{supp}(\text{Beer}) = 3/5 = 0.60$.</p>
<p><strong>Step 2.</strong> Count transactions containing Diapers: T2, T3, T4, T5, so $\sigma(\text{Diapers})=4$ and $\mathrm{supp}(\text{Diapers}) = 4/5 = 0.80$.</p>
<p><strong>Step 3.</strong> Count transactions containing both: T2, T3, T4, so $\sigma(\text{Beer},\text{Diapers})=3$ and $\mathrm{supp} = 3/5 = 0.60$.</p>
<p><strong>Step 4.</strong> Confidence: $3/3 = 1.00$ — every basket with Beer has Diapers.</p>
<p><strong>Step 5.</strong> Lift: $\dfrac{3 \times 5}{3 \times 4} = \dfrac{15}{12} = 1.25$. Equivalently $0.60/(0.60\times 0.80) = 0.60/0.48 = 1.25$.</p>
<p><strong>Answer.</strong> Support $0.60$, confidence $1.00$, lift $1.25$. Diapers are $25\%$ more likely than their base rate in Beer baskets.</p>
<p class="p-note"><strong>Common mistake.</strong> Reporting confidence as $\sigma(X\cup Y)/N = 0.60$. That is the support of the rule's itemset, not the confidence; confidence is conditional on the antecedent and so divides by $\sigma(X)$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — how large is the search space</p>
<p><strong>Given.</strong> A catalogue of $m = 12$ items. The number of non-empty itemsets is $2^m-1$; the number of possible rules is $3^m - 2^{m+1} + 1$.</p>
<p><strong>Find.</strong> The number of itemsets and rules for $m=12$, and the same for $m=20$.</p>
<p><strong>Formula.</strong> Itemsets $= 2^m-1$; rules $=\sum_{X \neq \emptyset}(2^{|X|}-2) = 3^m - 2^{m+1} + 1$.</p>
<p><strong>Step 1.</strong> $m=12$: $2^{12} = 4096$, so $4096 - 1 = 4095$ non-empty itemsets.</p>
<p><strong>Step 2.</strong> $m=12$: $3^{12} = 531441$ and $2^{13} = 8192$, so $531441 - 8192 + 1 = 523250$ rules.</p>
<p><strong>Step 3.</strong> $m=20$: $2^{20} = 1048576$, so $1048575$ non-empty itemsets.</p>
<p><strong>Step 4.</strong> $m=20$: $3^{20} = 3486784401$ and $2^{21} = 2097152$, so $3486784401 - 2097152 + 1 = 3484687250$ rules.</p>
<p><strong>Answer.</strong> $m=12$ gives $4095$ itemsets and $523250$ rules; $m=20$ gives about $1.05$ million itemsets and about $3.48$ billion rules. Only a threshold-driven search can survive this.</p>
<p class="p-note"><strong>Common mistake.</strong> Using $2^m \cdot 2^m$ or $2^{2m}$ for the rule count. Rules require a non-empty proper split of each itemset into two disjoint non-empty parts, which is what produces the $3^m$ form: each item is either absent, in the antecedent, or in the consequent.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — which single-item rules are positively associated</p>
<p><strong>Given.</strong> The same five-transaction database. Consider all rules of the form $\lbrace a \rbrace \Rightarrow \lbrace b \rbrace$ with $a \ne b$.</p>
<p><strong>Find.</strong> Every such rule with $\mathrm{lift} > 1.2$, with support and confidence shown.</p>
<p><strong>Formula.</strong> $\mathrm{lift}(a \Rightarrow b) = \sigma(a,b)N/(\sigma(a)\sigma(b))$, $\mathrm{conf} = \sigma(a,b)/\sigma(a)$.</p>
<p><strong>Step 1.</strong> Item supports: Bread $4/5=0.8$, Milk $4/5=0.8$, Diapers $4/5=0.8$, Beer $3/5=0.6$, Cola $2/5=0.4$, Eggs $1/5=0.2$.</p>
<p><strong>Step 2.</strong> Pair supports: $\lbrace \text{Beer,Diapers} \rbrace=3$, $\lbrace \text{Cola,Diapers} \rbrace=2$, $\lbrace \text{Cola,Milk} \rbrace=2$, $\lbrace \text{Bread,Diapers} \rbrace=3$, $\lbrace \text{Bread,Milk} \rbrace=3$, $\lbrace \text{Diapers,Milk} \rbrace=3$, $\lbrace \text{Beer,Bread} \rbrace=2$, $\lbrace \text{Beer,Milk} \rbrace=2$.</p>
<p><strong>Step 3.</strong> Lift for {Beer,Diapers}: $3\cdot 5/(3\cdot 4)=15/12=1.25$. Confidence $3/3=1.00$.</p>
<p><strong>Step 4.</strong> Lift for {Cola,Diapers}: $2\cdot 5/(2\cdot 4)=10/8=1.25$; confidence $2/2=1.00$. Lift for {Cola,Milk}: $2\cdot 5/(2\cdot 4)=10/8=1.25$; confidence $2/2=1.00$.</p>
<p><strong>Step 5.</strong> Lift for {Bread,Diapers}: $3\cdot5/(4\cdot4)=15/16=0.9375$; for {Bread,Milk}: $15/16=0.9375$; for {Diapers,Milk}: $15/16=0.9375$ — all below 1.2.</p>
<p><strong>Answer.</strong> Six rules survive, and they come in three symmetric pairs, all with lift exactly $1.25$: Beer$\Rightarrow$Diapers and Diapers$\Rightarrow$Beer; Cola$\Rightarrow$Diapers and Diapers$\Rightarrow$Cola; Cola$\Rightarrow$Milk and Milk$\Rightarrow$Cola. Note the confidences differ within a pair: $1.00$ versus $0.75$ for Beer/Diapers.</p>
<p class="p-note"><strong>Common mistake.</strong> Assuming the reverse rule has the same confidence. Confidence is directed, lift is not — that asymmetry is the whole reason both directions are reported.</p>
</div>

<h2>Python Implementation</h2>
<p>Imports: <code>numpy</code>, <code>pandas</code>, and <code>mlxtend</code> for the library version (<code>pip install mlxtend</code>). The from-scratch version below computes supports and rules directly from counts, which is fast enough for teaching-sized data and makes every quantity visible.</p>
<pre><code class="lang-python">import itertools
import numpy as np
import pandas as pd

transactions = [
    ["Bread", "Milk"],
    ["Bread", "Diapers", "Beer", "Eggs"],
    ["Milk", "Diapers", "Beer", "Cola"],
    ["Bread", "Milk", "Diapers", "Beer"],
    ["Bread", "Milk", "Diapers", "Cola"],
]
items = sorted({i for t in transactions for i in t})
N = len(transactions)

# 1. Binary transaction matrix: rows = transactions, columns = items
X = np.zeros((N, len(items)), dtype=np.int8)
for r, t in enumerate(transactions):
    for it in t:
        X[r, items.index(it)] = 1

# 2. Support count of any itemset by summing a column product
def support_count(cols):
    return int(np.all(X[:, cols] == 1, axis=1).sum())

minsup = 0.4
counts = {}
for k in range(1, len(items) + 1):
    for combo in itertools.combinations(range(len(items)), k):
        c = support_count(list(combo))
        if c / N &gt;= minsup:
            counts[tuple(items[j] for j in combo)] = c

# 3. Rule generation with confidence
rules = []
for itemset, c in counts.items():
    if len(itemset) &lt; 2:
        continue
    for k in range(1, len(itemset)):
        for ante in itertools.combinations(itemset, k):
            cons = tuple(i for i in itemset if i not in ante)
            conf = c / counts[ante]
            lift = (c * N) / (counts[ante] * counts[cons])
            rules.append((ante, cons, c / N, conf, lift))

df = pd.DataFrame(rules, columns=["antecedent", "consequent", "support", "confidence", "lift"])
print(df.sort_values("lift", ascending=False).head(8).to_string(index=False))
print("frequent itemsets:", len(counts), " rules:", len(df))</code></pre>
<p>Line by line: the loop over <code>itertools.combinations</code> is a deliberately brute-force enumeration of the lattice, which is only acceptable because $m=6$; the real algorithms replace it with level-wise or depth-first search. <code>np.all(X[:, cols] == 1, axis=1)</code> builds a boolean mask of transactions containing every column in the itemset and <code>.sum()</code> counts them — this is the support count $\sigma(X)$. The rule loop splits each frequent itemset into antecedent and consequent and reads both counts from the cached dictionary, so no rescanning happens. On this data, with <code>minsup = 0.4</code>, the output reports <strong>17 frequent itemsets and 40 rules</strong> — every split of every frequent itemset, with no confidence filter applied. The top rows by lift are Cola$\Rightarrow\lbrace \text{Diapers, Milk} \rbrace$ and $\lbrace \text{Diapers, Milk} \rbrace\Rightarrow$Cola at $1.667$, followed by a block of rules at $1.25$ that includes the six single-item rules found in Problem 3. Read the columns as: <code>support</code> = fraction of baskets, <code>confidence</code> = $P(\text{consequent}\mid\text{antecedent})$, <code>lift</code> = ratio to the consequent's base rate.</p>

<p>The same result with <code>mlxtend</code>, which is the standard library for this task:</p>
<pre><code class="lang-python">import pandas as pd
from mlxtend.preprocessing import TransactionEncoder
from mlxtend.frequent_patterns import apriori, association_rules

transactions = [
    ["Bread", "Milk"],
    ["Bread", "Diapers", "Beer", "Eggs"],
    ["Milk", "Diapers", "Beer", "Cola"],
    ["Bread", "Milk", "Diapers", "Beer"],
    ["Bread", "Milk", "Diapers", "Cola"],
]

te = TransactionEncoder()
basket = pd.DataFrame(te.fit(transactions).transform(transactions), columns=te.columns_)

freq = apriori(basket, min_support=0.4, use_colnames=True)
print(freq.sort_values("support", ascending=False).to_string(index=False))

rules = association_rules(freq, metric="confidence", min_threshold=0.6)
print(rules[["antecedents", "consequents", "support", "confidence", "lift"]].to_string(index=False))</code></pre>
<p><code>TransactionEncoder</code> performs exactly the binarisation the from-scratch version did by hand. <code>apriori</code> returns a frame with a <code>support</code> column and frozenset <code>itemsets</code>; <code>association_rules</code> takes that frame and computes <code>confidence</code>, <code>lift</code>, <code>leverage</code> and <code>conviction</code> for every split of every frequent itemset, filtering on the chosen metric. Running it on the block above returns <strong>17 frequent itemsets</strong> — the same itemset set the manual version produced, which is the cross-check you should always perform — and, at <code>min_threshold=0.6</code>, <strong>27 rules</strong>, which is the manual version's 40 rules after the confidence filter is applied. The rule <code>Beer -&gt; Diapers</code> appears with support $0.6$, confidence $1.0$, lift $1.25$, and <code>Cola -&gt; Diapers, Milk</code> with support $0.4$, confidence $1.0$, lift $1.667$.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Aspect</th><th>Association rule mining</th><th>Clustering (k-means, DBSCAN)</th><th>Supervised classification</th></tr></thead><tbody>
<tr><td>Labels required</td><td>None</td><td>None</td><td>Labelled target</td></tr>
<tr><td>Output</td><td>Set of if-then rules with scores</td><td>Partition of rows</td><td>A predictive function</td></tr>
<tr><td>Unit of analysis</td><td>Itemset co-occurrence</td><td>Distance between rows</td><td>Feature vector to target</td></tr>
<tr><td>Data type</td><td>Binary (after binarisation)</td><td>Numeric (after encoding)</td><td>Mixed, encoded</td></tr>
<tr><td>Main tuning knob</td><td>Minimum support</td><td>Number of clusters, epsilon</td><td>Model capacity, regularisation</td></tr>
<tr><td>Scalability</td><td>Exponential in item count at low support</td><td>Linear per iteration in $N$</td><td>Depends on model</td></tr>
<tr><td>Interpretability</td><td>High, per rule</td><td>Low, per cluster</td><td>Model-dependent</td></tr>
<tr><td>Typical use</td><td>Basket, log, alarm correlation</td><td>Segmentation, anomaly detection</td><td>Prediction, ranking</td></tr>
</tbody></table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q1. Define support, confidence and lift in one line each.</strong> Support of $X$ is the fraction of transactions containing $X$; confidence of $X\Rightarrow Y$ is the fraction of $X$-containing transactions that also contain $Y$; lift is the ratio of that confidence to the base rate of $Y$.</p>
<p><strong>Q2. Why must the antecedent and consequent of a rule be disjoint?</strong> Because otherwise the rule is a tautology — the consequent already contains the antecedent's information and confidence is inflated without any association being present.</p>
<p><strong>Q3. Is confidence monotone with respect to itemset size?</strong> No. Adding an item to the consequent can raise or lower confidence; only support is anti-monotone.</p>
<p><strong>Q4. What does a lift of exactly 1 mean?</strong> The antecedent and consequent are independent in the sample: $P(Y\mid X)=P(Y)$.</p>
<h3>Long-answer questions (outline)</h3>
<p><strong>Q5. "Association rule mining is descriptive, not predictive." Discuss.</strong> Outline: define descriptive vs predictive objectives; show that a rule set has no mechanism to score an unseen basket beyond matching antecedents; note the combinatorial, threshold-driven nature of the search; contrast with a classifier's generalisation guarantee; conclude that rules are best used for exploration, explanation and feature construction, and that predictive use requires wrapping them in a model.</p>
<p><strong>Q6. Explain why the number of candidate rules is $3^m-2^{m+1}+1$ and why this motivates thresholding.</strong> Outline: each item has three roles (absent, antecedent, consequent), giving $3^m$ assignments; subtract the assignments with empty antecedent or empty consequent, using inclusion–exclusion; tabulate the count for $m=6$ (602) and $m=20$ (about $3.49$ billion); argue that only a support threshold can cut the space, and that the threshold is therefore a modelling decision, not an implementation detail.</p>
<h3>Derivation-based question</h3>
<p><strong>Q7. Show that lift is symmetric and that confidence is not.</strong> Write both definitions from counts, cancel the factor $N$, and note the numerator and denominator of lift are invariant under swapping $X$ and $Y$, whereas confidence's denominator $\sigma(X)$ changes to $\sigma(Y)$. Give the numerical counterexample from Problem 3: Beer$\Rightarrow$Diapers has confidence $1.00$, Diapers$\Rightarrow$Beer has $0.75$, both have lift $1.25$.</p>
<h3>Common misconceptions</h3>
<ul>
<li>"High confidence implies a useful rule." False: if the consequent is present in $80\%$ of baskets, a confidence of $0.75$ is worse than the base rate.</li>
<li>"Support and confidence are enough." They are the mining thresholds; evaluation needs lift or a null-invariant measure.</li>
<li>"Rules are causal." They are co-occurrence statements in one sample; layout, promotions and basket size confound them.</li>
<li>"More rules mean a better analysis." Usually it means the support threshold is too low; the output should be filtered and deduplicated.</li>
<li>"Association rules need a train/test split." They are not fitted predictors, so there is nothing to overfit in the usual sense — but rules found on one period may not hold in the next, so validation on a holdout period is still good practice.</li>
</ul>
`,
  quiz: [
    {
      q: "Which measure is defined as the fraction of all transactions that contain an itemset $X$?",
      options: ["Confidence", "Support", "Lift", "Leverage"],
      answer: 1,
      explain: "Support is $\\sigma(X)/N$, the fraction of transactions containing $X$. Confidence is conditional on the antecedent, lift compares the joint frequency with the product of the marginals, and leverage is a difference of the same two quantities.",
      level: "basic"
    },
    {
      q: "Why must the antecedent and consequent of a rule be disjoint?",
      options: ["To keep the rule short enough to print", "Because otherwise confidence would exceed 1", "Because otherwise the rule is a tautology that carries no association", "Because lift is undefined for overlapping sets"],
      answer: 2,
      explain: "If the consequent shares items with the antecedent, the rule restates information already given and its confidence is inflated without any association being present. Confidence stays below 1 either way, and lift is still defined.",
      level: "basic"
    },
    {
      q: "A rule has $\\mathrm{lift}=1$. What does that say about the two items?",
      options: ["They are independent in the sample", "They always occur together", "They never occur together", "The rule has confidence 1"],
      answer: 0,
      explain: "Lift is the ratio of the observed joint frequency to the product of the marginals, so lift 1 means the joint equals the independence prediction. Lift above 1 indicates attraction, below 1 repulsion.",
      level: "basic"
    },
    {
      q: "How many distinct non-empty itemsets exist over $m=10$ items?",
      options: ["100", "1024", "1023", "90"],
      answer: 2,
      explain: "Every item is present or absent, giving $2^{10}=1024$ subsets including the empty set, so $1023$ non-empty itemsets. The number of possible rules is larger still, $3^{10}-2^{11}+1=57002$.",
      level: "intermediate"
    },
    {
      q: "What is the practical reason brute-force enumeration of all itemsets is abandoned?",
      options: ["Most itemsets are uninteresting to users", "The count grows as $2^m$, far exceeding the number of transactions", "Counting support requires sorting the database", "Rules cannot be stored in memory"],
      answer: 1,
      explain: "The lattice has $2^m$ itemsets, which for realistic catalogues is astronomically larger than the transaction count, so a support threshold plus the downward-closure property is the only way to make the search finite.",
      level: "intermediate"
    },
    {
      q: "For the rule $X\\Rightarrow Y$, confidence is computed by dividing the support of $X\\cup Y$ by",
      options: ["$N$, the number of transactions", "the support of $X$", "the support of $Y$", "the support of $X$ times the support of $Y$"],
      answer: 1,
      explain: "Confidence is the conditional frequency $P(Y\\mid X)=\\sigma(X\\cup Y)/\\sigma(X)$, so it divides by the antecedent's count. Dividing by $N$ gives support, and dividing by the product of marginals gives lift.",
      level: "basic"
    },
    {
      q: "Which of these is a genuine application of association rule mining outside retail?",
      options: ["Correlating alarms that fire together in network telemetry", "Fitting a regression to predict house prices", "Clustering customers by spend", "Training a policy to play a game from rewards"],
      answer: 0,
      explain: "Alarm correlation is an itemset problem: each incident is a transaction and each alarm type an item. Price prediction is supervised regression, clustering is unsupervised partitioning, and learning from rewards is reinforcement learning.",
      level: "basic"
    }
  ],
  formulas: [
    { name: "Support of an itemset", tex: "\\mathrm{supp}(X)=\\frac{\\sigma(X)}{N}=\\frac{|\\lbrace t\\in D: X\\subseteq t\\rbrace|}{N}", vars: "\\sigma(X) = number of transactions containing X, N = number of transactions", when: "Defines the frequency floor for every mining algorithm; also used as a reliability filter.", topic: "m4-01" },
    { name: "Confidence of a rule", tex: "\\mathrm{conf}(X\\Rightarrow Y)=\\frac{\\mathrm{supp}(X\\cup Y)}{\\mathrm{supp}(X)}=\\frac{\\sigma(X\\cup Y)}{\\sigma(X)}", vars: "X = antecedent, Y = consequent, disjoint and non-empty", when: "Estimates P(Y given X); the standard rule-generation threshold. Ignores the base rate of Y.", topic: "m4-01" },
    { name: "Lift of a rule", tex: "\\mathrm{lift}(X\\Rightarrow Y)=\\frac{\\mathrm{conf}(X\\Rightarrow Y)}{\\mathrm{supp}(Y)}=\\frac{\\sigma(X\\cup Y)\\,N}{\\sigma(X)\\,\\sigma(Y)}", vars: "all symbols as above, N = transactions", when: "Compares co-occurrence with independence; symmetric in X and Y. Above 1 attracts, below 1 repels.", topic: "m4-01" },
    { name: "Number of possible rules", tex: "\\#\\mathrm{rules}=\\sum_{X\\neq\\emptyset}\\big(2^{|X|}-2\\big)=3^{m}-2^{m+1}+1", vars: "m = number of distinct items", when: "Quantifies the search space and justifies support-based pruning; 602 for m = 6.", topic: "m4-01" }
  ]
},
{
  id: "m4-02",
  module: 4,
  moduleTitle: "Association Rule Mining",
  title: "Apriori Algorithm",
  subtitle: "Level-wise mining with the downward-closure property",
  order: 2,
  summary: "Apriori mines frequent itemsets level by level, pruning candidates with the downward-closure property, then derives association rules from them.",
  tags: ["apriori", "frequent itemsets", "anti-monotonicity", "candidate generation", "fp-growth"],
  viz: "apriori",
  body: String.raw`<p class="lead">Apriori is the level-wise algorithm that made frequent itemset mining practical: it uses one property — a frequent itemset cannot contain an infrequent subset — to prune the exponential search space down to a few thousand counts.</p>

<h2>Conceptual Foundation</h2>

<h3>The problem Apriori solves</h3>
<p>Given $N$ transactions over $m$ items and a minimum support threshold, find every itemset whose support meets the threshold. The naive answer is to count all $2^m$ itemsets, which is impossible beyond a handful of items. Apriori, published by Agrawal and Srikant in 1994, observes that on real data almost every itemset is rare, and that rarity is inherited by supersets. It therefore works level by level: find frequent single items, use them to build candidate pairs, count the candidates, use the surviving pairs to build candidate triples, and so on until a level produces nothing. At each level the candidate set is tiny compared with $\binom{m}{k}$, because a candidate can only exist if all of its $(k-1)$-subsets survived the previous level.</p>

<h3>The downward-closure property (anti-monotonicity)</h3>
<p><strong>Statement.</strong> If $X \subseteq Z$ then $\mathrm{supp}(Z) \le \mathrm{supp}(X)$. Equivalently: every subset of a frequent itemset is frequent, and every superset of an infrequent itemset is infrequent.</p>
<p><strong>Proof.</strong> Let $t$ be any transaction. If $Z \subseteq t$ then, since $X \subseteq Z$, also $X \subseteq t$. So the set of transactions containing $Z$ is a subset of the set containing $X$:</p>
$$\lbrace t \in D : Z \subseteq t \rbrace \;\subseteq\; \lbrace t \in D : X \subseteq t \rbrace$$
<p>Taking cardinalities preserves the inclusion, so $\sigma(Z) \le \sigma(X)$, and dividing by $N > 0$ gives $\mathrm{supp}(Z) \le \mathrm{supp}(X)$. $\square$</p>
<p><strong>Contrapositive form (the one the algorithm uses).</strong> If $\mathrm{supp}(X) < \mathit{minsup}$ then for every $Z \supseteq X$, $\mathrm{supp}(Z) \le \mathrm{supp}(X) < \mathit{minsup}$. So no superset of an infrequent itemset can be frequent, and the whole upward cone above $X$ can be deleted without counting anything in it.</p>
<div class="callout tip"><p class="c-title">Intuition</p><p>Think of the itemset lattice as a pyramid with the empty set at the apex and the full item set at the base. Support never increases as you walk downwards. So the moment a node fails the threshold, everything below it fails too — you can cut the pyramid at that node and never look at its descendants.</p></div>

<h3>Candidate generation and pruning</h3>
<p>Two operations run at each level $k$.</p>
<p><strong>Join (candidate generation).</strong> Sort the items in every frequent $(k-1)$-itemset. Join two of them, $L_1$ and $L_2$, if their first $k-2$ items are identical; the candidate is $L_1 \cup L_2$, which has size $k$. For example with $k=3$, $\lbrace a,b,c \rbrace$ joins $\lbrace a,b,d \rbrace$ to give $\lbrace a,b,c,d \rbrace$; $\lbrace a,b,c \rbrace$ does not join $\lbrace a,c,d \rbrace$ because their 1-item prefixes differ. Requiring a shared prefix guarantees that every $k$-itemset is generated exactly once from its two lexicographically smallest $(k-1)$-subsets, and it keeps the candidate count small.</p>
<p><strong>Prune.</strong> For each candidate, test all $k$ of its $(k-1)$-subsets against $F_{k-1}$. If any subset is missing, the candidate cannot be frequent by the property above, so discard it <em>before</em> the database scan. This is the step that saves most of the work: on sparse data, the join produces many candidates that the prune step kills for free.</p>
<div class="callout warn"><p class="c-title">Pitfall</p><p>The prune step uses the property, the scan step measures it. Candidates that survive pruning still have to be counted — pruning never removes a genuinely frequent itemset, but it cannot tell you a surviving candidate's support.</p></div>

<h3>Key terminology</h3>
<ul>
<li><em>Candidate itemset</em> $C_k$: a $k$-itemset that might be frequent and must be counted.</li>
<li><em>Frequent itemset</em> $F_k$: a $k$-itemset whose measured support met the threshold.</li>
<li><em>Database pass</em> or <em>scan</em>: one complete read of $D$ to count a level's candidates.</li>
<li><em>Support counting</em>: incrementing a counter for each candidate contained in the current transaction.</li>
<li><em>Level-wise search</em>: processing all $k$-itemsets before any $(k+1)$-itemset.</li>
</ul>

<h3>Connections</h3>
<p>Apriori is a breadth-first search over the itemset lattice with a monotone pruning rule, so it is the same idea as branch-and-bound in optimisation and as the A* closed-set in search. Its pruning is exactly the anti-monotone constraint propagation used in constraint satisfaction. Its weakness — repeated scans and candidate explosion — motivated FP-growth (depth-first, no candidates), ECLAT (vertical tid-sets), and later closed and maximal itemset mining, which compress the output rather than the search. The same level-wise idea reappears in sequential pattern mining (GSP) and in generalised rule mining over taxonomies.</p>

<h2>Mathematical Foundation</h2>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$D$, $N$</td><td>transaction database, number of transactions</td></tr>
<tr><td>$m$</td><td>number of distinct items</td></tr>
<tr><td>$\sigma(X)$</td><td>support count of itemset $X$</td></tr>
<tr><td>$\mathit{minsup}$</td><td>minimum support as a fraction; threshold count $= \lceil \mathit{minsup}\cdot N \rceil$</td></tr>
<tr><td>$C_k$</td><td>candidate $k$-itemsets</td></tr>
<tr><td>$F_k$</td><td>frequent $k$-itemsets</td></tr>
<tr><td>$k_{\max}$</td><td>size of the largest frequent itemset</td></tr>
</tbody></table>

<p><strong>Threshold in counts.</strong> Working in counts avoids floating-point comparison: an itemset is frequent iff $\sigma(X) \ge \lceil \mathit{minsup}\, N \rceil$. With $N=5$ and $\mathit{minsup}=0.4$ the threshold count is $\lceil 2 \rceil = 2$.</p>

<p><strong>Frequency test.</strong></p>
$$\sigma(X)=\sum_{t \in D} \mathbb{1}\left[\,X \subseteq t\,\right], \qquad X \in \mathcal{F} \iff \sigma(X) \ge \lceil \mathit{minsup}\,N \rceil$$

<p><strong>Candidate count bound.</strong> The join step at level $k$ examines at most $\binom{|F_{k-1}|}{2}$ pairs, and each successful join yields one candidate, so</p>
$$|C_k| \le \binom{|F_{k-1}|}{2}, \qquad |C_k| \le \binom{m}{k}$$

<p><strong>Number of database passes.</strong> The algorithm performs one pass per level, so the number of passes is $k_{\max}+1$ in the worst case (the final pass returns an empty $F_{k_{\max}+1}$ and terminates the loop). This is the quantity that hurts when $D$ does not fit in memory: passes mean I/O.</p>

<p><strong>Cost model.</strong> If support counting is done with a naive subset test, counting level $k$ costs $O(N \cdot |C_k| \cdot k)$ in the worst case, or $O(N \cdot k \cdot w)$ where $w$ is the average number of candidates matched per transaction, which is usually far smaller. With a hash-tree index on candidates the per-transaction cost drops to roughly the number of candidates whose items all appear in the transaction. Total runtime is dominated by the largest level, which is usually around $k=2$ or $3$ on sparse basket data.</p>

<p><strong>Rule generation and the confidence pruning rule.</strong> For a frequent itemset $Z$ and a consequent $Y \subset Z$, confidence is</p>
$$\mathrm{conf}(X \Rightarrow Y)=\frac{\sigma(Z)}{\sigma(Z \setminus Y)}$$
<p>Confidence obeys its own anti-monotone law <em>in the consequent</em>: for fixed $Z$ and $Y' \subset Y$,</p>
$$\mathrm{conf}(Z \setminus Y' \Rightarrow Y') \;\ge\; \mathrm{conf}(Z \setminus Y \Rightarrow Y)$$
<p>because the denominator $\sigma(Z\setminus Y')$ is the count of a <em>superset</em> of $Z \setminus Y$ and is therefore no larger. So if a rule with consequent $Y$ fails the confidence threshold, every rule with a smaller consequent contained in $Y$ also fails, and the level-wise search over consequents can be pruned. This is why rule generation is also done level-wise, from 1-item consequents upward.</p>

<p><strong>Assumptions.</strong> Binary item presence; a fixed support threshold chosen before mining; and the monotonicity property, which holds only for support-like measures. Lift, leverage and conviction are <em>not</em> anti-monotone, so they cannot be used as the pruning threshold inside Apriori — they can only filter afterwards.</p>

<h2>Algorithm and Working</h2>
<div class="steps"><ol>
<li>Scan $D$ once, count every single item, keep those with $\sigma \ge \lceil \mathit{minsup} N\rceil$ as $F_1$.</li>
<li>Set $k = 2$.</li>
<li>Generate $C_k$ by joining pairs of $F_{k-1}$ that share their first $k-2$ items.</li>
<li>Prune: delete every candidate having a $(k-1)$-subset that is not in $F_{k-1}$.</li>
<li>Scan $D$ and count support for the surviving candidates; keep those meeting the threshold as $F_k$.</li>
<li>If $F_k$ is empty, stop; otherwise $k \leftarrow k+1$ and go to step 3.</li>
<li>For each frequent itemset with $|Z| \ge 2$, enumerate its splits and keep the rules meeting $\mathit{minconf}$, pruning consequents level-wise.</li>
</ol></div>
<pre><code class="lang-text">procedure APRIORI(D, minsup):
    t <- ceil(minsup * |D|)
    F1 <- { i : sigma({i}) >= t }                 # pass 1
    k <- 2
    while F(k-1) not empty:
        Ck <- JOIN(F(k-1), k)                     # shared (k-2)-prefix
        Ck <- { c in Ck : every (k-1)-subset of c is in F(k-1) }   # prune
        for each transaction tr in D:             # pass k
            for each candidate c in Ck contained in tr:
                count[c] <- count[c] + 1
        Fk <- { c in Ck : count[c] >= t }
        k <- k + 1
    return union of all Fk

procedure JOIN(F(k-1), k):
    sort items inside each itemset
    for each unordered pair (L1, L2) in F(k-1):
        if L1[1..k-2] == L2[1..k-2]:
            emit L1 union L2

procedure GENRULES(Z, minconf):                  # Z frequent
    H1 <- { y in Z : conf(Z \ {y} => {y}) >= minconf }
    for m <- 2 while H(m-1) not empty:
        Hm <- candidates from H(m-1) with all (m-1)-subsets in H(m-1)
        keep h in Hm with conf(Z \ h => h) >= minconf</code></pre>
<p><strong>Training versus prediction.</strong> There is no training/prediction split in the usual sense. "Training" is the mining run, which produces the frequent itemsets and rules; "prediction" is matching a new basket against the rule antecedents and scoring the consequents by confidence and lift. Deployment therefore means storing the rule table and looking it up, which is cheap, but the rule table is a snapshot — it must be re-mined periodically as assortment and behaviour drift.</p>
<p><strong>Hyperparameters.</strong> $\mathit{minsup}$ is the only expensive knob: halving it can multiply the itemset count by an order of magnitude. Practical guidance is to start high, check the size of $F_2$ and $F_3$, and lower the threshold until the frequent itemset count reaches the thousands. $\mathit{minconf}$ is applied after mining and only affects output size. A maximum itemset length or a maximum output rule count is usually imposed for usability.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<p><strong>Advantages</strong></p>
<ul>
<li>Exact: it finds <em>all</em> frequent itemsets above the threshold, with no heuristic approximation.</li>
<li>Simple to implement, debug and teach; every step is a count and a comparison.</li>
<li>Pruning is sound and easy to prove, which makes the algorithm easy to defend in an exam or a review.</li>
<li>Works on any data that can be binarised, and needs no distance metric, no gradients and no random initialisation.</li>
<li>Output composes: the frequent itemsets are reusable for many downstream rule sets with different confidence thresholds.</li>
</ul>
<p><strong>Disadvantages and limitations</strong></p>
<ul>
<li><strong>Many database passes.</strong> One scan per level means $k_{\max}+1$ full reads; on disk-resident data this dominates runtime.</li>
<li><strong>Candidate explosion.</strong> When many long itemsets are frequent (dense data, low threshold, or correlated items), $\binom{|F_{k-1}|}{2}$ becomes enormous and the algorithm degenerates.</li>
<li><strong>Wasted work at level 2.</strong> Counting pairs is usually the most expensive pass, and the join over $F_1$ can be very large for wide catalogues.</li>
<li><strong>Repeated subset tests.</strong> Naive implementations test every candidate against every transaction, which is $O(N|C_k|)$ and often wasteful.</li>
<li><strong>Threshold sensitivity.</strong> A small change in $\mathit{minsup}$ can change the output from nothing to millions of itemsets.</li>
<li><strong>No use of item rarity.</strong> Rare but informative items never enter $F_1$ and so can never appear in any rule.</li>
</ul>
<p><strong>How FP-growth improves on it.</strong> FP-growth (Han, Pei and Yin, 2000) removes both bottlenecks at once. It makes exactly <strong>two</strong> passes over the database: the first counts item frequencies, the second inserts each transaction into an <em>FP-tree</em> — a compressed prefix tree in which transactions sharing a prefix share nodes, with a header table linking all nodes of the same item. No candidate itemsets are ever generated. Mining then proceeds depth-first: for each item in the header table, collect its <em>conditional pattern base</em> (the prefix paths of all nodes of that item, with counts), build a conditional FP-tree from it, and recurse. The result is the same complete set of frequent itemsets with two scans instead of $k_{\max}+1$, and with counting work proportional to the tree size rather than to $|C_k|$. The price is that the FP-tree must fit in memory and that it must be rebuilt if the threshold changes; Apriori's simpler memory profile and its ability to count candidates on disk are why it is still used in streaming and out-of-core settings. ECLAT takes the complementary route, replacing horizontal scans with vertical tid-set intersections.</p>
<p><strong>When to use Apriori.</strong> Sparse transactional data with a moderate number of items, a threshold that keeps $|F_2|$ manageable, and a setting where an exact, easily explained enumeration is worth more than speed. Prefer FP-growth for dense data or low thresholds, ECLAT when the vertical format is available and intersections are cheap, and sampling or approximate methods when even two passes are too many.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — the complete Apriori run on five transactions</p>
<p><strong>Given.</strong> $N=5$ transactions: T1 = {Bread, Milk}; T2 = {Bread, Diapers, Beer, Eggs}; T3 = {Milk, Diapers, Beer, Cola}; T4 = {Bread, Milk, Diapers, Beer}; T5 = {Bread, Milk, Diapers, Cola}. Threshold $\mathit{minsup}=0.4$.</p>
<p><strong>Find.</strong> Every frequent itemset with its support count, level by level.</p>
<p><strong>Formula.</strong> Threshold count $=\lceil 0.4 \times 5 \rceil = 2$. $F_k = \lbrace X : |X|=k,\ \sigma(X)\ge 2 \rbrace$.</p>
<p><strong>Step 1 — level 1 (pass 1).</strong> Count all six items: Bread 4, Milk 4, Diapers 4, Beer 3, Cola 2, Eggs 1. Eggs is below 2 and is dropped, so $F_1 = \lbrace \text{Bread:4, Milk:4, Diapers:4, Beer:3, Cola:2} \rbrace$.</p>
<p><strong>Step 2 — level 2 join.</strong> $\binom{5}{2}=10$ candidates from $F_1$: Beer-Bread, Beer-Cola, Beer-Diapers, Beer-Milk, Bread-Cola, Bread-Diapers, Bread-Milk, Cola-Diapers, Cola-Milk, Diapers-Milk. No pruning applies at this level, because every 1-subset is already frequent.</p>
<p><strong>Step 3 — level 2 count (pass 2).</strong> Beer-Bread 2, Beer-Cola 0, Beer-Diapers 3, Beer-Milk 2, Bread-Cola 1, Bread-Diapers 3, Bread-Milk 3, Cola-Diapers 2, Cola-Milk 2, Diapers-Milk 3. Dropping the two below 2 gives $|F_2| = 8$.</p>
<p><strong>Step 4 — level 3 join.</strong> Join pairs of $F_2$ sharing a 1-item prefix: {Beer,Bread} joins {Beer,Diapers} to give {Beer,Bread,Diapers}; {Beer,Bread} joins {Beer,Milk} to give {Beer,Bread,Milk}; {Beer,Diapers} joins {Beer,Milk} to give {Beer,Diapers,Milk}; {Bread,Diapers} joins {Bread,Milk} to give {Bread,Diapers,Milk}; {Cola,Diapers} joins {Cola,Milk} to give {Cola,Diapers,Milk}. That is 5 candidates.</p>
<p><strong>Step 5 — level 3 prune and count (pass 3).</strong> Every 2-subset of every candidate is in $F_2$ — for instance the subsets of {Beer,Bread,Milk} are {Beer,Bread}, {Beer,Milk} and {Bread,Milk}, all present — so no candidate is pruned and all five must be counted. Counts: Beer-Bread-Diapers 2, Beer-Bread-Milk 1, Beer-Diapers-Milk 2, Bread-Diapers-Milk 2, Cola-Diapers-Milk 2. So $F_3$ has 4 itemsets and {Beer,Bread,Milk} is dropped.</p>
<p><strong>Step 6 — level 4.</strong> Joining frequent triples requires two of them to share a 2-item prefix. The triples are {Beer,Bread,Diapers}, {Beer,Diapers,Milk}, {Bread,Diapers,Milk}, {Cola,Diapers,Milk}; the only 2-prefix that appears twice would be a pair like {Beer,Bread} or {Beer,Diapers}, and neither yields two frequent triples. So $C_4 = \emptyset$, the loop ends after 3 counting passes.</p>
<p><strong>Answer.</strong> $|F_1|=5$, $|F_2|=8$, $|F_3|=4$, $|F_4|=0$: <strong>17 frequent itemsets</strong> in total, from 22 candidates counted out of a possible 63 non-empty itemsets. The 4-itemset {Bread, Milk, Diapers, Beer} occurs once (T4) and is eliminated without ever being counted, because its subset {Beer, Bread, Milk} was already infrequent.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting that the join step needs the <em>prefix</em> to match, not just any shared item. Joining {Beer, Diapers} with {Bread, Diapers} would produce {Beer, Bread, Diapers}, which is a genuine frequent triple here — but it is correctly generated from {Beer, Bread} and {Beer, Diapers}. Generating it twice wastes a count but does not change the result; generating it never would be a bug.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — rule generation from one frequent itemset</p>
<p><strong>Given.</strong> The frequent itemset $Z=\lbrace \text{Beer, Diapers, Milk} \rbrace$ with $\sigma(Z)=2$, $N=5$. Item counts: Beer 3, Diapers 4, Milk 4. Minimum confidence $0.6$.</p>
<p><strong>Find.</strong> All rules from $Z$ with confidence and lift.</p>
<p><strong>Formula.</strong> $\mathrm{conf}(X\Rightarrow Y)=\sigma(Z)/\sigma(X)$, $\mathrm{lift}=\sigma(Z)N/(\sigma(X)\sigma(Y))$.</p>
<p><strong>Step 1 — consequents of size 1.</strong> Beer$\Rightarrow$Diapers,Milk: $2/3=0.667$; Diapers$\Rightarrow$Beer,Milk: $2/4=0.500$ (fails $0.6$); Milk$\Rightarrow$Beer,Diapers: $2/4=0.500$ (fails).</p>
<p><strong>Step 2 — confidence pruning.</strong> The two rules that failed have single-item antecedents. Their consequents are size-2 itemsets, so there is nothing smaller to prune; but note that the failure of Diapers$\Rightarrow$Beer,Milk immediately tells us that no rule with antecedent {Diapers, x} can be pruned this way — the law prunes smaller <em>consequents</em>, not larger antecedents, so the remaining rules must still be checked.</p>
<p><strong>Step 3 — consequents of size 2.</strong> Beer,Diapers$\Rightarrow$Milk: $2/3=0.667$ (passes); Beer,Milk$\Rightarrow$Diapers: $2/2=1.000$ (passes); Diapers,Milk$\Rightarrow$Beer: $2/3=0.667$ (passes).</p>
<p><strong>Step 4 — lift for the strongest rule.</strong> Beer,Milk$\Rightarrow$Diapers: $2\cdot5/(2\cdot4)=10/8=1.25$.</p>
<p><strong>Answer.</strong> Four of the six possible rules survive at $\mathit{minconf}=0.6$: Beer$\Rightarrow\lbrace \text{Diapers,Milk} \rbrace$ ($0.667$, lift $2\cdot5/(3\cdot4)=10/12=0.833$), Beer,Diapers$\Rightarrow$Milk ($0.667$, lift $10/12=0.833$), Beer,Milk$\Rightarrow$Diapers ($1.000$, lift $1.25$), Diapers,Milk$\Rightarrow$Beer ($0.667$, lift $10/12=0.833$).</p>
<p class="p-note"><strong>Common mistake.</strong> Dividing by $N$ instead of $\sigma(X)$. Confidence is a conditional fraction, so its denominator is the antecedent's count, not the database size.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — cost of one level and the effect of a lower threshold</p>
<p><strong>Given.</strong> A database with $N = 100{,}000$ transactions, $m = 50$ items. At $\mathit{minsup}=0.05$ the algorithm finds $|F_1| = 30$ and $|F_2| = 260$, and stops at $k_{\max}=3$. Suppose the threshold is halved to $0.025$ and $|F_1|$ rises to $40$, $|F_2|$ to 620, $|F_3|$ to 90.</p>
<p><strong>Find.</strong> The number of candidate pairs and the total number of candidate support tests in both runs, assuming a naive counting scheme that tests every candidate against every transaction.</p>
<p><strong>Formula.</strong> $|C_2| = \binom{|F_1|}{2}$; tests at level 2 $= N \cdot |C_2|$.</p>
<p><strong>Step 1.</strong> At $\mathit{minsup}=0.05$: $|C_2| = \binom{30}{2} = 30\cdot29/2 = 435$; tests $= 100000 \times 435 = 43{,}500{,}000$. Level 3 candidates are at most $\binom{260}{2}=33{,}670$ before pruning.</p>
<p><strong>Step 2.</strong> At $\mathit{minsup}=0.025$: $|C_2| = \binom{40}{2} = 40\cdot39/2 = 780$; tests $= 100000\times780 = 78{,}000{,}000$. Level 3 upper bound $= \binom{620}{2} = 620\cdot619/2 = 191{,}890$.</p>
<p><strong>Step 3.</strong> Compare the level-3 upper bounds: $33{,}670 \rightarrow 191{,}890$ is a factor of about $5.7$ for a factor of $2$ reduction in threshold.</p>
<p><strong>Answer.</strong> Halving the support threshold raised level-2 work by $78/43.5 \approx 1.79\times$ and the level-3 candidate bound by about $5.7\times$. The growth is super-linear in $1/\mathit{minsup}$ because both $|F_1|$ and $|F_2|$ grow, and the join is quadratic in $|F_{k-1}|$.</p>
<p class="p-note"><strong>Common mistake.</strong> Assuming runtime scales linearly with the number of frequent itemsets. It scales with the number of <em>candidates</em>, which is quadratic in the previous level's frequent count, and with the number of passes, which grows with the longest frequent itemset.</p>
</div>

<h2>Python Implementation</h2>
<p>Imports: <code>numpy</code>, <code>pandas</code>, <code>itertools</code> for the from-scratch version; <code>mlxtend</code> for the library version.</p>
<pre><code class="lang-python">import itertools
import numpy as np
import pandas as pd

transactions = [
    ["Bread", "Milk"],
    ["Bread", "Diapers", "Beer", "Eggs"],
    ["Milk", "Diapers", "Beer", "Cola"],
    ["Bread", "Milk", "Diapers", "Beer"],
    ["Bread", "Milk", "Diapers", "Cola"],
]
items = sorted({i for t in transactions for i in t})
N = len(transactions)
X = np.zeros((N, len(items)), dtype=np.int8)
for r, t in enumerate(transactions):
    for it in t:
        X[r, items.index(it)] = 1

minsup_count = 2

def count(itemset):
    cols = [items.index(i) for i in itemset]
    return int(np.all(X[:, cols] == 1, axis=1).sum())

def join_step(prev, k):
    prev = sorted(prev)
    out = set()
    for a, b in itertools.combinations(prev, 2):
        if a[:k - 2] == b[:k - 2]:
            out.add(tuple(sorted(set(a) | set(b))))
    return out

def apriori(X, minsup_count):
    # pass 1
    F = {}
    F[1] = {(it,): count((it,)) for it in items if count((it,)) &gt;= minsup_count}
    k = 2
    while F.get(k - 1):
        prev = list(F[k - 1].keys())
        cand = join_step(prev, k)
        # prune: every (k-1)-subset must be frequent
        cand = {c for c in cand
                if all(tuple(s) in F[k - 1] for s in itertools.combinations(c, k - 1))}
        Fk = {c: count(c) for c in cand}
        F[k] = {c: v for c, v in Fk.items() if v &gt;= minsup_count}
        print(f"level {k}: {len(cand)} candidates, {len(F[k])} frequent")
        k += 1
    return F

F = apriori(X, minsup_count)
allfreq = {c: v for lvl in F.values() for c, v in lvl.items()}
print("total frequent itemsets:", len(allfreq))
for c, v in sorted(allfreq.items(), key=lambda kv: (len(kv[0]), kv[0])):
    print(c, v, round(v / N, 2))</code></pre>
<p>The <code>join_step</code> function implements the shared-prefix join exactly as in the pseudocode, and the set comprehension below it is the prune step: a candidate survives only if all its $(k-1)$-subsets are in the previous level's frequent dictionary. <code>count</code> re-derives the support from the binary matrix on every call, which is wasteful but transparent — a production version keeps a counter during the scan. Expected output for this data: <code>level 2: 10 candidates, 8 frequent</code>, <code>level 3: 5 candidates, 4 frequent</code>, <code>level 4: 0 candidates, 0 frequent</code>, then <code>total frequent itemsets: 17</code> and the 17 lines matching Problem 1. Read the printed tuple as the itemset, the next number as its count, and the last as its relative support.</p>

<pre><code class="lang-python">import pandas as pd
from mlxtend.preprocessing import TransactionEncoder
from mlxtend.frequent_patterns import apriori, association_rules

transactions = [
    ["Bread", "Milk"],
    ["Bread", "Diapers", "Beer", "Eggs"],
    ["Milk", "Diapers", "Beer", "Cola"],
    ["Bread", "Milk", "Diapers", "Beer"],
    ["Bread", "Milk", "Diapers", "Cola"],
]

te = TransactionEncoder()
basket = pd.DataFrame(te.fit(transactions).transform(transactions), columns=te.columns_)

freq = apriori(basket, min_support=0.4, use_colnames=True, verbose=1)
freq["length"] = freq["itemsets"].apply(len)
print(freq.sort_values(["length", "support"], ascending=[True, False]).to_string(index=False))

rules = association_rules(freq, metric="confidence", min_threshold=0.6)
print(len(freq), "frequent itemsets;", len(rules), "rules")
print(rules.sort_values("lift", ascending=False).head(5).to_string(index=False))</code></pre>
<p><code>verbose=1</code> prints the library's own level-by-level progress, which should show the same 8 and 4 frequent itemsets at levels 2 and 3 that the manual version found — the cross-check worth running every time. The final line prints <strong>17 frequent itemsets and 27 rules</strong> for these settings, and the highest-lift rows are the Cola/Diapers/Milk family at $1.667$, then the single-item pairs at $1.25$. The library's <code>apriori</code> is a C-accelerated level-wise implementation, so the numbers match but the runtime does not.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Aspect</th><th>Apriori</th><th>FP-growth</th><th>ECLAT</th></tr></thead><tbody>
<tr><td>Search order</td><td>Level-wise (breadth-first)</td><td>Depth-first on a prefix tree</td><td>Depth-first on tid-set intersections</td></tr>
<tr><td>Database passes</td><td>$k_{\max}+1$</td><td>2</td><td>1 (if tid-sets are built in memory)</td></tr>
<tr><td>Candidates generated</td><td>Yes, at every level</td><td>No</td><td>Yes, but counted by intersection</td></tr>
<tr><td>Memory</td><td>Candidate set</td><td>Whole FP-tree</td><td>All tid-sets</td></tr>
<tr><td>Best when</td><td>Sparse data, many passes acceptable</td><td>Dense data, low threshold, tree fits in RAM</td><td>Short transactions, dense vertical index</td></tr>
<tr><td>Weakness</td><td>Candidate explosion, repeated scans</td><td>Memory, rebuild on threshold change</td><td>Long tid-lists, high memory</td></tr>
</tbody></table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q1. State the Apriori property and its contrapositive.</strong> Every subset of a frequent itemset is frequent; equivalently, every superset of an infrequent itemset is infrequent. The second form is what the algorithm uses to prune.</p>
<p><strong>Q2. Why is the join restricted to itemsets sharing a $(k-2)$-prefix?</strong> To generate each candidate exactly once and to avoid candidates whose subsets are not both frequent, which would be pruned immediately anyway.</p>
<p><strong>Q3. How many database passes does Apriori need?</strong> One per level, so $k_{\max}+1$ in the worst case, where $k_{\max}$ is the size of the largest frequent itemset.</p>
<p><strong>Q4. Can lift be used as the pruning threshold inside Apriori?</strong> No. Lift is not anti-monotone, so a rule failing a lift threshold does not imply its extensions fail; lift can only filter output after mining.</p>
<p><strong>Q5. What is the first thing to check when Apriori is too slow?</strong> The size of $F_2$ and the support threshold — level-2 counting usually dominates, and the threshold is the only lever with exponential effect.</p>
<h3>Long-answer questions (outline)</h3>
<p><strong>Q6. Prove the downward-closure property and show how it prunes the lattice.</strong> Outline: transaction-inclusion argument, cardinality argument, contrapositive; then draw the lattice for four items, mark the infrequent nodes, and shade the cones they eliminate; count the nodes saved on the five-transaction example (63 possible, 22 counted).</p>
<p><strong>Q7. Compare Apriori with FP-growth and say when each is preferable.</strong> Outline: passes, candidates, memory, sensitivity to threshold change, dense versus sparse data, streaming/out-of-core settings, and the fact that both return the same itemset set.</p>
<h3>Derivation-based question</h3>
<p><strong>Q8. Derive the confidence pruning rule for consequents.</strong> Write $\mathrm{conf}(Z\setminus Y \Rightarrow Y)=\sigma(Z)/\sigma(Z\setminus Y)$; note that for $Y' \subset Y$ the denominator $\sigma(Z\setminus Y')$ counts a superset of $Z\setminus Y$, hence is $\ge \sigma(Z\setminus Y)$; therefore the confidence with the smaller consequent is $\ge$ the confidence with the larger one; conclude that a failed size-$m$ consequent kills all larger consequents, giving level-wise search over consequents.</p>
<h3>Common misconceptions</h3>
<ul>
<li>"Apriori counts every itemset." No — it counts candidates only, and pruning removes candidates before counting.</li>
<li>"The prune step can lose frequent itemsets." It cannot: it only removes candidates with an infrequent subset, which are provably infrequent.</li>
<li>"A lower support threshold is always better." It multiplies candidates and runtime, and floods the output with trivial rules.</li>
<li>"Apriori and FP-growth give different results." Both are exact and return the same frequent itemset set for the same threshold.</li>
<li>"Confidence is monotone, so we can prune antecedents too." Confidence is anti-monotone in the consequent, not in the antecedent.</li>
</ul>
`,
  quiz: [
    {
      q: "State the Apriori property in the form the algorithm uses.",
      options: ["Every superset of a frequent itemset is frequent", "Every superset of an infrequent itemset is infrequent", "Support increases with itemset size", "Confidence is anti-monotone in the antecedent"],
      answer: 1,
      explain: "Support is non-increasing as items are added, so a superset of an infrequent itemset cannot be frequent. The first option reverses the inequality, support never increases with size, and confidence is anti-monotone in the consequent, not the antecedent.",
      level: "basic"
    },
    {
      q: "How many complete database passes does Apriori make in the worst case?",
      options: ["1", "2", "$k_{\\max}+1$, where $k_{\\max}$ is the size of the largest frequent itemset", "$2^m$, where $m$ is the number of items"],
      answer: 2,
      explain: "One pass is made per level, plus a final pass that returns an empty level and terminates the loop. Two passes is FP-growth, and $2^m$ is the brute-force count of itemsets.",
      level: "basic"
    },
    {
      q: "Why can lift NOT be used as the pruning threshold inside Apriori?",
      options: ["Lift is always below 1", "Lift is not anti-monotone, so a failing rule does not imply its extensions fail", "Lift requires floating-point arithmetic", "Lift is undefined for single items"],
      answer: 1,
      explain: "Pruning needs a property that propagates downward. Support has it; lift does not, so a rule with low lift can extend to one with high lift. Lift is therefore applied only as an output filter.",
      level: "intermediate"
    },
    {
      q: "In the five-transaction example with threshold count 2, how many frequent itemsets are found in total?",
      options: ["9", "13", "17", "22"],
      answer: 2,
      explain: "Five frequent single items, eight frequent pairs, four frequent triples, and no frequent 4-itemset give 17. Twenty-two candidates were counted and 63 non-empty itemsets exist in total.",
      level: "intermediate"
    },
    {
      q: "Two frequent $(k-1)$-itemsets are joined only when",
      options: ["they share at least one item", "their first $k-2$ items are identical after sorting", "their supports differ by less than a threshold", "they have the same support"],
      answer: 1,
      explain: "The shared-prefix rule generates each $k$-itemset exactly once from its two lexicographically smallest $(k-1)$-subsets. Sharing an arbitrary item can generate duplicates or candidates that pruning immediately removes.",
      level: "intermediate"
    },
    {
      q: "What is the main structural advantage of FP-growth over Apriori?",
      options: ["It makes two database passes and generates no candidate itemsets", "It finds a larger set of frequent itemsets", "It does not need a support threshold", "It works only on dense data, which is the common case"],
      answer: 0,
      explain: "FP-growth compresses the database into an FP-tree in two passes and mines it depth-first with conditional pattern bases, so there are no candidates and no per-level scans. Both algorithms return exactly the same frequent itemset set for the same threshold.",
      level: "advanced"
    },
    {
      q: "A candidate itemset has one $(k-1)$-subset that is not in $F_{k-1}$. What should the algorithm do?",
      options: ["Count it anyway to be safe", "Discard it before the database scan", "Add the missing subset to $F_{k-1}$", "Reduce the support threshold"],
      answer: 1,
      explain: "By anti-monotonicity the candidate cannot be frequent, so counting it would waste a scan. The prune step is sound: it never removes a genuinely frequent itemset.",
      level: "intermediate"
    }
  ],
  formulas: [
    { name: "Downward-closure property", tex: "X\\subseteq Z\\;\\Longrightarrow\\;\\mathrm{supp}(Z)\\le\\mathrm{supp}(X)", vars: "X, Z = itemsets with X a subset of Z", when: "The pruning rule of Apriori: infrequent X kills every superset; proved by transaction inclusion.", topic: "m4-02" },
    { name: "Frequency test in counts", tex: "X\\in\\mathcal{F}\\iff\\sigma(X)\\ge\\lceil \\mathit{minsup}\\cdot N\\rceil", vars: "\\sigma = support count, \\mathit{minsup} = threshold as a fraction, N = transactions", when: "Working in integer counts avoids floating-point comparisons in the scan.", topic: "m4-02" },
    { name: "Candidate bound at level k", tex: "|C_k|\\le\\binom{|F_{k-1}|}{2}\\le\\binom{m}{k}", vars: "C_k = candidates of size k, F_{k-1} = frequent itemsets of size k-1, m = items", when: "Explains why the join cost is quadratic in the previous level's frequent count.", topic: "m4-02" },
    { name: "Rule confidence from counts", tex: "\\mathrm{conf}(X\\Rightarrow Y)=\\frac{\\sigma(X\\cup Y)}{\\sigma(X)},\\qquad \\mathrm{conf}(Z\\setminus Y'\\Rightarrow Y')\\ge\\mathrm{conf}(Z\\setminus Y\\Rightarrow Y)\\ \\text{for}\\ Y'\\subset Y", vars: "Z = frequent itemset, Y, Y' = consequents with Y' a subset of Y", when: "The consequent anti-monotonicity that lets rule generation be pruned level-wise.", topic: "m4-02" },
    { name: "Number of database passes", tex: "\\#\\mathrm{passes}=k_{\\max}+1", vars: "k_{\\max} = size of the largest frequent itemset", when: "The cost that motivates FP-growth and ECLAT; passes mean I/O on disk-resident data.", topic: "m4-02" }
  ]
},
{
  id: "m4-03",
  module: 4,
  moduleTitle: "Association Rule Mining",
  title: "ECLAT Algorithm",
  subtitle: "Vertical tid-sets, intersection-based counting and depth-first mining",
  order: 3,
  summary: "ECLAT stores vertical tid-sets per item and counts support by intersecting them, mining depth-first over prefix equivalence classes.",
  tags: ["eclat", "tid-set", "vertical format", "diffset", "depth-first"],
  viz: null,
  body: String.raw`<p class="lead">ECLAT keeps the database upside down: instead of scanning transactions, it stores the list of transaction ids in which each item occurs, and computes support by intersecting those lists.</p>

<h2>Conceptual Foundation</h2>

<h3>The idea in one sentence</h3>
<p>Apriori counts an itemset by asking, for every transaction, whether the itemset is inside it. ECLAT (Equivalence CLAss Transformation, Zaki, 1997, later published as a full paper in 2000) asks the opposite question: each item already knows which transactions contain it, so the transactions containing $\lbrace A, B \rbrace$ are exactly those containing $A$ <em>and</em> those containing $B$. That is a set intersection, and set intersection is fast, needs no database scan at all once the index is built, and — crucially — can be done depth-first so that memory stays proportional to one branch of the search tree rather than to a whole level.</p>

<h3>Horizontal versus vertical data layout</h3>
<p>The usual layout is <em>horizontal</em>: one row per transaction, listing its items. ECLAT uses the <em>vertical</em> layout: one entry per item, listing its transaction identifiers, called a <strong>tid-set</strong>. The two layouts are transposes of each other, and the choice of layout determines what is cheap. In the horizontal layout, "which items are in this transaction?" is cheap and "which transactions contain this itemset?" is expensive. In the vertical layout, the second question is a single intersection and the first is not needed at all.</p>
<table class="tbl"><thead><tr><th>Transaction</th><th>Items (horizontal)</th><th>Item</th><th>tid-set (vertical)</th></tr></thead><tbody>
<tr><td>T1</td><td>A, B, C, E</td><td>A</td><td>{T1, T2, T4, T6}</td></tr>
<tr><td>T2</td><td>A, C</td><td>B</td><td>{T1, T3, T4, T5, T6}</td></tr>
<tr><td>T3</td><td>B, C, D</td><td>C</td><td>{T1, T2, T3, T4, T6}</td></tr>
<tr><td>T4</td><td>A, B, C, E</td><td>D</td><td>{T3, T5, T6}</td></tr>
<tr><td>T5</td><td>B, D</td><td>E</td><td>{T1, T4}</td></tr>
<tr><td>T6</td><td>A, B, C, D</td><td></td><td></td></tr>
</tbody></table>
<p>This six-transaction, five-item database is used for every calculation in this topic.</p>

<h3>Prefix equivalence classes</h3>
<p>ECLAT organises the search depth-first using <em>prefix equivalence classes</em>. For an itemset $P$, the class $[P]$ is the set of itemsets $P \cup \lbrace i \rbrace$ for items $i$ that come after $P$ in a fixed item order and that could still be frequent. The class for the empty prefix is all single items. The class $[A]$ is $\lbrace AB, AC, AD, AE \rbrace$; the class $[AB]$ is $\lbrace ABC, ABD, ABE \rbrace$; and so on. Mining $[P]$ means: compute the tid-set of every member by intersecting the tid-set of $P$ with the tid-set of the new item, discard members below the support threshold, output the survivors, and then recurse into the class of each survivor.</p>
<p>The name "equivalence class" is exact: members of $[P]$ all share the prefix $P$, and the recursive decomposition partitions the space of itemsets into these classes, so no itemset is visited twice and none is missed. This is the same partition used by FP-growth's conditional pattern bases, expressed with tid-sets instead of a prefix tree.</p>

<h3>Why depth-first helps</h3>
<p>A level-wise algorithm must hold all candidates of a level simultaneously, and it must keep every frequent itemset's count until the end. Depth-first ECLAT holds one path of the lattice at a time: when it enters the class $[AB]$ it needs the tid-sets of $AB$ and of the remaining items, and it can throw them away when it backtracks. On sparse data with long frequent itemsets this is a large memory saving. The cost is that ECLAT is not naturally suited to disk-resident data — the vertical index is usually built in memory, though it can be built with one pass and stored.</p>

<h3>Applications and connections</h3>
<p>ECLAT is used wherever the vertical index already exists or is cheap to build: clickstream sessions where each page has a posting list, market baskets in an in-memory columnar store, gene sets with sample indices, and alarm-correlation tables where each alarm type has a list of incidents. It is the natural partner of an inverted index, so it fits information-retrieval pipelines. The diffset variant and its descendants (dEclat, and the hybrid algorithms in the SPMF library) are the standard high-performance frequent itemset miners when the number of distinct items is moderate and the transactions are short.</p>

<h2>Mathematical Foundation</h2>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$t(X)$</td><td>tid-set of itemset $X$: set of transaction ids containing $X$</td></tr>
<tr><td>$\sigma(X)$</td><td>$|t(X)|$, the support count</td></tr>
<tr><td>$P$</td><td>prefix itemset; $[P]$ its equivalence class</td></tr>
<tr><td>$d(X)$</td><td>diffset of $X$ relative to its parent: $t(\text{parent}) \setminus t(X)$</td></tr>
<tr><td>$\mathit{t}$</td><td>support threshold in counts</td></tr>
</tbody></table>

<p><strong>Support by intersection.</strong> For disjoint $X$ and $Y$, a transaction contains $X \cup Y$ exactly when it contains both, so</p>
$$t(X \cup Y) = t(X) \cap t(Y), \qquad \sigma(X\cup Y) = |t(X)\cap t(Y)|$$
<p>The identity extends by induction to any number of items: $t(\lbrace i_1,\dots,i_k \rbrace) = t(i_1)\cap \dots \cap t(i_k)$.</p>

<p><strong>Class recursion.</strong> Let $P$ be a frequent itemset and let $I(P)$ be the set of items that can extend it. Then</p>
$$[P] = \left\lbrace P\cup\lbrace i\rbrace : i \in I(P) \right\rbrace, \qquad t(P\cup\lbrace i\rbrace) = t(P)\cap t(i)$$
<p>and the recursion continues with the frequent members only. Because intersection is associative and commutative, the order of intersection does not matter, so the algorithm can intersect in any order — usually from the smallest tid-set first, to shorten the work.</p>

<p><strong>Monotonicity inside the class.</strong> Since $t(P\cup\lbrace i\rbrace) \subseteq t(P)$, we have $\sigma(P\cup\lbrace i\rbrace)\le\sigma(P)$: support decreases down a branch. So if $\sigma(P) < \mathit{t}$, the whole subtree under $P$ can be abandoned, which is exactly the Apriori property re-derived in vertical form.</p>

<p><strong>Diffset.</strong> Storing full tid-sets costs $O(\sum_i \sigma(i))$ memory, which can be large when items are frequent. The diffset idea stores instead the <em>difference</em> between a parent's tid-set and the child's. For a class $[P]$ with child $X=P\cup\lbrace i\rbrace$,</p>
$$d(X)=t(P)\setminus t(X), \qquad \sigma(X)=\sigma(P)-|d(X)|$$
<p>and the diffset of a grandchild is obtained from two sibling diffsets by a set difference rather than an intersection. For siblings $X=P\cup\lbrace i\rbrace$ and $Y=P\cup\lbrace j\rbrace$ of the same class,</p>
$$t(X\cup Y)=t(X)\cap t(Y) \;\Rightarrow\; t(X)\setminus t(X\cup Y)=t(X)\setminus t(Y)$$
<p>and since $t(X)=t(P)\setminus d(X)$ and $t(Y)=t(P)\setminus d(Y)$, the child's diffset relative to $X$ is</p>
$$d(X\cup Y)=d(Y)\setminus d(X)$$
<p>so support propagates as $\sigma(X\cup Y)=\sigma(X)-|d(Y)\setminus d(X)|$. When items are very frequent their tid-sets are long but their diffsets are short, so the representation is compact exactly where the full tid-set is not — and the work is a difference of short lists instead of an intersection of long ones.</p>

<p><strong>Cost.</strong> Intersecting two sorted tid-lists of lengths $l_1$ and $l_2$ costs $O(l_1+l_2)$ with a merge, or $O(\min(l_1,l_2)\log\max(l_1,l_2))$ with binary search on the shorter list. The total mining cost is the sum of these over all class members visited, which is at most the number of frequent itemsets times the average tid-set length. There is exactly one database pass to build the index; after that, no transaction is ever read again.</p>

<p><strong>Assumptions and limits.</strong> The vertical index must fit in memory (or on a fast device); tid-sets are assumed to be sorted and stored compactly; and the item order used to define prefixes is fixed in advance and affects the size of intermediate tid-sets, so a good order (rare items first) materially reduces work. ECLAT is also sensitive to long transactions: a transaction of length 40 contributes 40 tid entries and every intersection touches them.</p>

<h2>Algorithm and Working</h2>
<div class="steps"><ol>
<li>One pass over $D$: for each item $i$, append the transaction id to $t(i)$.</li>
<li>Drop items with $|t(i)| < \mathit{t}$; the survivors are $F_1$.</li>
<li>Order the survivors (typically by increasing support, so long tid-sets are intersected last).</li>
<li>For the class of the empty prefix, intersect every pair $(i,j)$ to get $t(ij)$; keep those meeting the threshold as frequent 2-itemsets.</li>
<li>For each frequent $P\cup\lbrace i\rbrace$, recurse: intersect $t(P\cup\lbrace i\rbrace)$ with $t(j)$ for all $j$ after $i$ in the order, keep the survivors, and recurse again.</li>
<li>Backtrack when the class is empty; when all classes are exhausted, the union of everything output is the complete frequent itemset set.</li>
</ol></div>
<pre><code class="lang-text">procedure ECLAT(D, t):
    build t(i) for every item i in one pass over D
    F1 <- { i : |t(i)| >= t }
    order F1 by increasing |t(i)|
    for each i in F1 in order:
        emit {i} with support |t(i)|
        MINE_CLASS({i}, t({i}), items after i, t)

procedure MINE_CLASS(P, tidP, candidates, t):
    for each j in candidates:
        tidPj <- tidP INTERSECT t(j)          # sorted-list merge
        if |tidPj| >= t:
            emit P union {j} with support |tidPj|
            MINE_CLASS(P union {j}, tidPj, items after j in candidates, t)

function INTERSECT(a, b):                     # both sorted ascending
    out <- empty
    p <- 0; q <- 0
    while p < len(a) and q < len(b):
        if a[p] == b[q]: append a[p]; p <- p+1; q <- q+1
        else if a[p] < b[q]: p <- p+1
        else: q <- q+1
    return out</code></pre>
<p><strong>Training versus prediction.</strong> As with all frequent itemset miners there is no fitted predictor. The mining run produces itemsets and counts; a rule layer converts them into antecedents and consequents; deployment is a lookup over the stored rules.</p>
<p><strong>Hyperparameters.</strong> The support threshold is the main one. The item order is the second: ordering by ascending support (rare items first) keeps intermediate intersections short, because intersecting a short list with a long one terminates quickly. Whether to use tid-sets or diffsets is a third choice, decided by the density of the data — diffsets win when items are frequent, tid-sets when items are rare.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<p><strong>Advantages</strong></p>
<ul>
<li>Only one database pass is needed; all further counting is in-memory set arithmetic.</li>
<li>No candidate generation from a join and no repeated subset testing against transactions — support counting is a single merge.</li>
<li>Depth-first traversal keeps memory proportional to one branch, and the tid-sets can be freed on backtrack.</li>
<li>Naturally parallel: different equivalence classes are independent and can be mined on different cores.</li>
<li>Fast on sparse, short-transaction data, which is exactly the retail and clickstream case.</li>
<li>The vertical index is reusable for other itemset tasks (closed itemsets, sequential patterns) without rebuilding.</li>
</ul>
<p><strong>Disadvantages and limitations</strong></p>
<ul>
<li>Memory-heavy: the vertical index plus intermediate tid-sets can exceed RAM when transactions are long or items are frequent.</li>
<li>Poor for dense data, where tid-sets are nearly full and intersections cost as much as full scans.</li>
<li>The diffset variant helps in the dense case but adds implementation complexity and can lose on sparse data.</li>
<li>Not naturally out-of-core; disk-based ECLAT requires careful blocking.</li>
<li>Like every support-based method, it loses rare items below the threshold.</li>
<li>Results depend on the item order chosen, so runs are not reproducible across implementations unless the order is fixed.</li>
</ul>
<p><strong>When to use it.</strong> Use ECLAT when the data is sparse, transactions are short, and the whole vertical index fits in memory — a few million tid entries is comfortable. Prefer Apriori when you must work out-of-core with horizontal data and the threshold is high; prefer FP-growth when the data is dense and you want two passes with a compressed tree.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — build the tid-sets and find frequent 2-itemsets</p>
<p><strong>Given.</strong> The six transactions above: T1 = {A,B,C,E}, T2 = {A,C}, T3 = {B,C,D}, T4 = {A,B,C,E}, T5 = {B,D}, T6 = {A,B,C,D}. Threshold $\mathit{t}=3$.</p>
<p><strong>Find.</strong> Every frequent 2-itemset with its tid-set and count, computed by intersection only.</p>
<p><strong>Formula.</strong> $t(X\cup Y)=t(X)\cap t(Y)$, $\sigma=|t(X\cup Y)|$, frequent iff $\sigma\ge 3$.</p>
<p><strong>Step 1 — tid-sets.</strong> $t(A)=\lbrace \text{T1,T2,T4,T6} \rbrace$ (4), $t(B)=\lbrace \text{T1,T3,T4,T5,T6} \rbrace$ (5), $t(C)=\lbrace \text{T1,T2,T3,T4,T6} \rbrace$ (5), $t(D)=\lbrace \text{T3,T5,T6} \rbrace$ (3), $t(E)=\lbrace \text{T1,T4} \rbrace$ (2). $E$ has only 2 and is dropped, so $F_1 = \lbrace A,B,C,D \rbrace$.</p>
<p><strong>Step 2 — class $[A]$.</strong> $t(AB)=t(A)\cap t(B)=\lbrace \text{T1,T4,T6} \rbrace$, $\sigma=3$ ✓. $t(AC)=\lbrace \text{T1,T2,T4,T6} \rbrace$, $\sigma=4$ ✓. $t(AD)=\lbrace \text{T1,T2,T4,T6} \rbrace\cap\lbrace \text{T3,T5,T6} \rbrace=\lbrace \text{T6} \rbrace$, $\sigma=1$ ✗.</p>
<p><strong>Step 3 — class $[B]$.</strong> $t(BC)=\lbrace \text{T1,T3,T4,T5,T6} \rbrace\cap\lbrace \text{T1,T2,T3,T4,T6} \rbrace=\lbrace \text{T1,T3,T4,T6} \rbrace$, $\sigma=4$ ✓. $t(BD)=\lbrace \text{T1,T3,T4,T5,T6} \rbrace\cap\lbrace \text{T3,T5,T6} \rbrace=\lbrace \text{T3,T5,T6} \rbrace$, $\sigma=3$ ✓.</p>
<p><strong>Step 4 — class $[C]$.</strong> $t(CD)=\lbrace \text{T1,T2,T3,T4,T6} \rbrace\cap\lbrace \text{T3,T5,T6} \rbrace=\lbrace \text{T3,T6} \rbrace$, $\sigma=2$ ✗.</p>
<p><strong>Answer.</strong> Four frequent 2-itemsets: AB (3), AC (4), BC (4), BD (3). Six intersections were performed and no transaction was ever scanned.</p>
<p class="p-note"><strong>Common mistake.</strong> Intersecting with $E$'s tid-set after dropping $E$. Items below the threshold are removed from the candidate list, but their tid-sets must still be kept if a superset could be frequent — here no superset containing $E$ can be, since $\sigma(E)=2<3$, so dropping it is safe. The general rule: an infrequent item can never appear in a frequent itemset, so it may be deleted from every class.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — depth-first recursion and the complete frequent set</p>
<p><strong>Given.</strong> The same data and threshold $\mathit{t}=3$, with the frequent 2-itemsets from Problem 1.</p>
<p><strong>Find.</strong> Every frequent 3-itemset and 4-itemset, and the total count of frequent itemsets.</p>
<p><strong>Formula.</strong> $t(ABC)=t(AB)\cap t(C)$, $\sigma(ABC)=|t(ABC)|$.</p>
<p><strong>Step 1 — class $[AB]$.</strong> $t(ABC)=t(AB)\cap t(C)=\lbrace \text{T1,T4,T6} \rbrace\cap\lbrace \text{T1,T2,T3,T4,T6} \rbrace=\lbrace \text{T1,T4,T6} \rbrace$, $\sigma=3$ ✓. $t(ABD)=\lbrace \text{T1,T4,T6} \rbrace\cap\lbrace \text{T3,T5,T6} \rbrace=\lbrace \text{T6} \rbrace$, $\sigma=1$ ✗.</p>
<p><strong>Step 2 — class $[AC]$.</strong> $t(ACD)=t(AC)\cap t(D)=\lbrace \text{T1,T2,T4,T6} \rbrace\cap\lbrace \text{T3,T5,T6} \rbrace=\lbrace \text{T6} \rbrace$, $\sigma=1$ ✗.</p>
<p><strong>Step 3 — class $[BC]$.</strong> $t(BCD)=t(BC)\cap t(D)=\lbrace \text{T1,T3,T4,T6} \rbrace\cap\lbrace \text{T3,T5,T6} \rbrace=\lbrace \text{T3,T6} \rbrace$, $\sigma=2$ ✗.</p>
<p><strong>Step 4 — class $[BD]$.</strong> No items remain after $D$ in the order, so the class is empty.</p>
<p><strong>Step 5 — class $[ABC]$.</strong> $t(ABCD)=t(ABC)\cap t(D)=\lbrace \text{T1,T4,T6} \rbrace\cap\lbrace \text{T3,T5,T6} \rbrace=\lbrace \text{T6} \rbrace$, $\sigma=1$ ✗.</p>
<p><strong>Answer.</strong> Only one frequent 3-itemset, ABC with support 3, and no frequent 4-itemset. Total: 4 singletons + 4 pairs + 1 triple = <strong>9 frequent itemsets</strong>.</p>
<p class="p-note"><strong>Common mistake.</strong> Recursing into a class whose prefix failed. The recursion is entered only for members that passed the threshold, which is what makes the traversal a depth-first pruning search rather than an enumeration.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — support counting with diffsets</p>
<p><strong>Given.</strong> The same data, threshold $\mathit{t}=3$. Store diffsets relative to the class parent and verify the support counts of AB, AC, ABC and ABD.</p>
<p><strong>Find.</strong> The diffsets, the implied supports, and whether the compact representation agrees with the tid-set counts.</p>
<p><strong>Formula.</strong> $d(X)=t(P)\setminus t(X)$ for $X$ a child of $P$; $\sigma(X)=\sigma(P)-|d(X)|$; for siblings, $d(X\cup Y)=d(Y)\setminus d(X)$ with $\sigma(X\cup Y)=\sigma(X)-|d(Y)\setminus d(X)|$.</p>
<p><strong>Step 1 — class $[A]$, parent $A$ with $\sigma(A)=4$.</strong> $d(AB)=t(A)\setminus t(AB)=\lbrace \text{T1,T2,T4,T6} \rbrace\setminus\lbrace \text{T1,T4,T6} \rbrace=\lbrace \text{T2} \rbrace$, so $\sigma(AB)=4-1=3$ ✓. $d(AC)=\lbrace \text{T1,T2,T4,T6} \rbrace\setminus\lbrace \text{T1,T2,T4,T6} \rbrace=\emptyset$, so $\sigma(AC)=4-0=4$ ✓. $d(AD)=\lbrace \text{T1,T2,T4,T6} \rbrace\setminus\lbrace \text{T6} \rbrace=\lbrace \text{T1,T2,T4} \rbrace$, so $\sigma(AD)=4-3=1$ ✗.</p>
<p><strong>Step 2 — class $[AB]$, parent $AB$ with $\sigma(AB)=3$.</strong> The sibling diffsets are reused: $d(ABC)=d(AC)\setminus d(AB)=\emptyset\setminus\lbrace \text{T2} \rbrace=\emptyset$, so $\sigma(ABC)=3-0=3$ ✓. And $d(ABD)=d(AD)\setminus d(AB)=\lbrace \text{T1,T2,T4} \rbrace\setminus\lbrace \text{T2} \rbrace=\lbrace \text{T1,T4} \rbrace$, so $\sigma(ABD)=3-2=1$ ✓.</p>
<p><strong>Step 3 — storage comparison.</strong> The tid-sets cost $|t(AB)|+|t(AC)|+|t(AD)|=3+4+1=8$ entries at level 2 under $[A]$, whereas the diffsets cost $1+0+3=4$ entries — less than half. At level 3 under $[AB]$ the diffsets cost $0+2=2$ entries against $|t(ABC)|+|t(ABD)|=3+1=4$.</p>
<p><strong>Answer.</strong> The diffsets reproduce every tid-set support exactly — $\sigma(AB)=3$, $\sigma(AC)=4$, $\sigma(AD)=1$, $\sigma(ABC)=3$, $\sigma(ABD)=1$ — while using 4 stored entries instead of 8 at level 2 and 2 instead of 4 at level 3. The gain grows with item frequency, because frequent items have long tid-sets and short diffsets.</p>
<p class="p-note"><strong>Common mistake.</strong> Applying $d(X\cup Y)=d(X)\cup d(Y)$ to parent-relative diffsets. That union identity holds only for complements taken against the whole transaction set; with parent-relative diffsets the correct combination is the difference $d(Y)\setminus d(X)$, and using a union inflates the diffset and understates the support.</p>
</div>

<h2>Python Implementation</h2>
<p>Imports: <code>itertools</code>, <code>pandas</code>, <code>numpy</code>. The from-scratch ECLAT below uses Python sets as tid-sets and recursion over equivalence classes.</p>
<pre><code class="lang-python">import itertools
import pandas as pd

transactions = {
    "T1": ["A", "B", "C", "E"],
    "T2": ["A", "C"],
    "T3": ["B", "C", "D"],
    "T4": ["A", "B", "C", "E"],
    "T5": ["B", "D"],
    "T6": ["A", "B", "C", "D"],
}
minsup_count = 3

# 1. Vertical layout: item -> set of transaction ids
tids = {}
for tid, items in transactions.items():
    for it in items:
        tids.setdefault(it, set()).add(tid)

# 2. Drop infrequent items and order by increasing support
freq_items = sorted((i for i, s in tids.items() if len(s) &gt;= minsup_count),
                    key=lambda i: len(tids[i]))
print("F1:", [(i, len(tids[i])) for i in freq_items])

results = []

def mine(prefix, tid_prefix, candidates):
    for pos, item in enumerate(candidates):
        inter = tid_prefix &amp; tids[item]
        if len(inter) &gt;= minsup_count:
            new = prefix + (item,)
            results.append((new, len(inter)))
            mine(new, inter, candidates[pos + 1:])

for pos, item in enumerate(freq_items):
    results.append(((item,), len(tids[item])))
    mine((item,), tids[item], freq_items[pos + 1:])

df = pd.DataFrame([("".join(sorted(k)), v) for k, v in results], columns=["itemset", "count"])
print(df.sort_values(["count", "itemset"], ascending=[False, True]).to_string(index=False))
print("total frequent itemsets:", len(df))</code></pre>
<p>The first loop builds the vertical index, which is the only pass over the data. <code>tid_prefix &amp; tids[item]</code> is the tid-set intersection and <code>len(...)</code> is the support count — no transaction is consulted after line 12. The <code>mine</code> function is the class recursion: it only recurses when the intersection passes the threshold, and it passes only the items <em>after</em> the current one so that each itemset is generated once. Expected output: <code>F1: [('D', 3), ('A', 4), ('B', 5), ('C', 5)]</code> (note the ordering by ascending support), then a table of <strong>9 frequent itemsets</strong> — the four singletons, AB, AC, BC, BD, and ABC with support 3.</p>

<p>There is no ECLAT function in scikit-learn or mlxtend; <code>mlxtend</code> exposes <code>apriori</code> and <code>fpgrowth</code>, both of which return the same itemset set, so the standard way to validate a hand-written ECLAT is to compare against them:</p>
<pre><code class="lang-python">import pandas as pd
from mlxtend.preprocessing import TransactionEncoder
from mlxtend.frequent_patterns import apriori, fpgrowth

transactions = [["A", "B", "C", "E"], ["A", "C"], ["B", "C", "D"],
                ["A", "B", "C", "E"], ["B", "D"], ["A", "B", "C", "D"]]

te = TransactionEncoder()
basket = pd.DataFrame(te.fit(transactions).transform(transactions), columns=te.columns_)

freq = apriori(basket, min_support=0.5, use_colnames=True)   # 3/6 = 0.5
print(freq.sort_values("support", ascending=False).to_string(index=False))
print("counts match ECLAT:", len(freq) == 9)

freq2 = fpgrowth(basket, min_support=0.5, use_colnames=True)
print("apriori and fpgrowth agree:", set(map(frozenset, freq["itemsets"]))
      == set(map(frozenset, freq2["itemsets"])))</code></pre>
<p><code>min_support=0.5</code> is the fractional form of the count threshold $3/6$. The printed frame should have 9 rows with the same itemsets and supports as the hand-written ECLAT, and the two boolean checks should both print <code>True</code>. Comparing item <em>sets</em> rather than frames matters, because the two libraries order frozensets differently and may sort rows differently; always compare as sets of frozensets.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Aspect</th><th>Apriori</th><th>ECLAT</th><th>FP-growth</th></tr></thead><tbody>
<tr><td>Data layout</td><td>Horizontal</td><td>Vertical (tid-sets or diffsets)</td><td>Horizontal, compressed into an FP-tree</td></tr>
<tr><td>Search</td><td>Level-wise (breadth-first)</td><td>Depth-first over prefix classes</td><td>Depth-first over conditional pattern bases</td></tr>
<tr><td>Database passes</td><td>$k_{\max}+1$</td><td>1 to build the index</td><td>2</td></tr>
<tr><td>Support counting</td><td>Subset test per transaction per candidate</td><td>Sorted-list intersection</td><td>Tree traversal of prefix paths</td></tr>
<tr><td>Candidates</td><td>Generated and pruned</td><td>Generated implicitly, never scanned</td><td>None</td></tr>
<tr><td>Memory</td><td>One level of candidates</td><td>Full vertical index</td><td>Full FP-tree</td></tr>
<tr><td>Best data</td><td>Sparse, out-of-core, high threshold</td><td>Sparse, short transactions, in-memory index</td><td>Dense, low threshold</td></tr>
<tr><td>Weakness</td><td>Candidate explosion, many scans</td><td>Long tid-lists, dense data</td><td>Tree rebuild on threshold change</td></tr>
</tbody></table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q1. What does ECLAT stand for and what is the "equivalence class" in its name?</strong> Equivalence CLAss Transformation. The class of a prefix $P$ is the set of itemsets that extend $P$ by one item; members share the prefix and their tid-sets are obtained by intersecting $P$'s tid-set with the item's.</p>
<p><strong>Q2. How is support computed without scanning the database?</strong> By intersecting tid-sets: $\sigma(X\cup Y)=|t(X)\cap t(Y)|$. One pass builds the index, after which all counting is set arithmetic.</p>
<p><strong>Q3. What is a diffset and when is it better?</strong> The set difference between a parent's tid-set and a child's; support is $\sigma(\text{parent})-|d|$. It is better when items are frequent, because then the diffsets are much shorter than the tid-sets.</p>
<p><strong>Q4. Why order items by increasing support?</strong> Intersecting a short list with a long one finishes in time proportional to the short one, so putting rare items first keeps the intermediate tid-sets small.</p>
<p><strong>Q5. Which is faster, ECLAT or Apriori?</strong> There is no unconditional answer. ECLAT usually wins on sparse in-memory data with short transactions; Apriori can win when the vertical index does not fit in memory or when the threshold is high.</p>
<h3>Long-answer questions (outline)</h3>
<p><strong>Q6. Describe ECLAT's depth-first traversal with prefix equivalence classes and compare it with Apriori's level-wise traversal.</strong> Outline: define the vertical layout; define the class; show the recursion on the six-transaction example; contrast memory profiles (one branch versus one level); contrast counting mechanisms (intersection versus subset test); conclude with the density regimes where each wins.</p>
<p><strong>Q7. Derive the diffset recurrence and explain why it reduces memory.</strong> Outline: define $d(X)$; show $\sigma(X)=\sigma(P)-|d(X)|$; derive the union-with-difference recurrence for depth $\ge 2$; note that for frequent items the tid-sets are long and diffsets short, so the representation is complementary to the data density.</p>
<h3>Derivation-based question</h3>
<p><strong>Q8. Prove that $t(X\cup Y)=t(X)\cap t(Y)$ and that support is anti-monotone in the vertical representation.</strong> Write the transaction-membership definition, argue both inclusions, then use $t(P\cup\lbrace i\rbrace)\subseteq t(P)$ to get $\sigma(P\cup\lbrace i\rbrace)\le\sigma(P)$, which justifies abandoning a branch.</p>
<h3>Common misconceptions</h3>
<ul>
<li>"ECLAT avoids the exponential search." It does not; it changes the counting mechanism. Pruning still comes from anti-monotonicity.</li>
<li>"ECLAT always beats Apriori." Only when the vertical index fits in memory and transactions are short.</li>
<li>"The vertical format uses less memory." Usually more, unless diffsets are used on dense data.</li>
<li>"Itemsets are found in level order." ECLAT finds them depth-first, so the output order is not by size unless you sort it.</li>
<li>"Tid-sets must be rebuilt for every threshold." No — the index is threshold-independent; only the filtering changes.</li>
</ul>
`,
  quiz: [
    {
      q: "In ECLAT's vertical layout, what is stored for each item?",
      options: ["Its price and category", "The list of transaction ids in which it occurs", "The list of items it co-occurs with", "Its support count only"],
      answer: 1,
      explain: "The tid-set of an item is the set of transaction identifiers containing it. Support is then its cardinality, and the support of a union of items is the size of the intersection of their tid-sets.",
      level: "basic"
    },
    {
      q: "How is the support of $\\lbrace A,B \\rbrace$ computed in ECLAT?",
      options: ["$|t(A)|+|t(B)|$", "$|t(A)\\cap t(B)|$", "$|t(A)\\cup t(B)|$", "$|t(A)|\\times|t(B)|$"],
      answer: 1,
      explain: "A transaction contains both items exactly when it is in both tid-sets, so the count is the size of the intersection. The union would count transactions containing either item.",
      level: "basic"
    },
    {
      q: "What is a diffset?",
      options: ["The set of transactions containing neither item", "The parent's tid-set minus the child's tid-set", "The difference between two support counts", "The set of items missing from a transaction"],
      answer: 1,
      explain: "With parent-relative diffsets, $d(X)=t(P)\\setminus t(X)$ and the support is $\\sigma(P)-|d(X)|$. Diffsets are short when items are frequent, which is exactly when tid-sets are long.",
      level: "intermediate"
    },
    {
      q: "Why does ECLAT order items by increasing support before mining?",
      options: ["To make the output alphabetical", "Because rare items can never be frequent", "So that intersections involve a short list first and finish quickly", "Because support must be non-decreasing along a branch"],
      answer: 2,
      explain: "Intersecting a short list with a long one costs time proportional to the short list, so putting rare items first keeps intermediate tid-sets small. Support actually decreases along a branch, not increases.",
      level: "intermediate"
    },
    {
      q: "What is the main resource limitation of ECLAT?",
      options: ["It needs many database passes", "The vertical index and intermediate tid-sets must fit in memory", "It cannot prune infrequent itemsets", "It only works for 2-itemsets"],
      answer: 1,
      explain: "ECLAT makes one pass to build the index but then works entirely in memory, so long transactions or frequent items can exhaust RAM. Many passes is Apriori's problem, and ECLAT prunes through the same anti-monotonicity.",
      level: "intermediate"
    },
    {
      q: "The prefix equivalence class $[P]$ is",
      options: ["the set of itemsets equal to $P$", "the set of itemsets $P\\cup\\lbrace i\\rbrace$ for candidate items $i$ after $P$ in the order", "the set of transactions containing $P$", "the set of rules with antecedent $P$"],
      answer: 1,
      explain: "Members of the class share the prefix P and differ in one added item; ECLAT computes each member's tid-set by intersecting $t(P)$ with $t(i)$, then recurses into the frequent members.",
      level: "intermediate"
    },
    {
      q: "On the six-transaction example with threshold 3, how many frequent itemsets does ECLAT report?",
      options: ["6", "7", "9", "13"],
      answer: 2,
      explain: "Four frequent single items (A, B, C, D; E has support 2), four frequent pairs (AB, AC, BC, BD) and one frequent triple (ABC) give 9.",
      level: "advanced"
    }
  ],
  formulas: [
    { name: "Support by tid-set intersection", tex: "t(X\\cup Y)=t(X)\\cap t(Y),\\qquad \\sigma(X\\cup Y)=|t(X)\\cap t(Y)|", vars: "t(.) = tid-set, \\sigma = support count", when: "The core identity of ECLAT: replaces database scans with set intersection.", topic: "m4-03" },
    { name: "Class recursion", tex: "[P]=\\lbrace P\\cup\\lbrace i\\rbrace : i\\in I(P)\\rbrace,\\qquad t(P\\cup\\lbrace i\\rbrace)=t(P)\\cap t(i)", vars: "P = prefix itemset, I(P) = items that can extend it", when: "Defines the depth-first traversal; recurse only into frequent members.", topic: "m4-03" },
    { name: "Diffset support", tex: "d(X)=t(P)\\setminus t(X),\\qquad \\sigma(X)=\\sigma(P)-|d(X)|,\\qquad d(X\\cup Y)=d(Y)\\setminus d(X)", vars: "P = parent of X, X and Y siblings in the same class", when: "Compact representation when items are frequent; the child's diffset is a difference of short lists.", topic: "m4-03" },
    { name: "Cost of one intersection", tex: "\\mathrm{cost}=O(l_1+l_2)\\;\\text{(merge)}\\quad\\text{or}\\quad O\\big(\\min(l_1,l_2)\\log\\max(l_1,l_2)\\big)\\;\\text{(binary search)}", vars: "l_1, l_2 = lengths of the two sorted tid-lists", when: "Motivates ordering items by increasing support so the short list is intersected first.", topic: "m4-03" }
  ]
},
{
  id: "m4-04",
  module: 4,
  moduleTitle: "Association Rule Mining",
  title: "Association Rule Evaluation Metrics",
  subtitle: "Lift, leverage, conviction, chi-square, all-confidence and Kulczynski",
  order: 4,
  summary: "Lift, leverage, conviction, chi-square, all-confidence and Kulczynski evaluate mined rules, and disagree because each weights a different corner of the table.",
  tags: ["lift", "leverage", "conviction", "chi-square", "kulczynski", "null-invariance"],
  viz: null,
  body: String.raw`<p class="lead">Support and confidence find rules; the evaluation metrics decide which of them to believe. This topic derives five measures, shows where each one fails, and explains why they routinely disagree on the same rule.</p>

<h2>Conceptual Foundation</h2>

<h3>Why mining is not evaluation</h3>
<p>Support and confidence are the two thresholds Apriori needs, and it is tempting to treat them as the definition of a good rule. They are not. Support is a filter for statistical weight and confidence is a conditional frequency, and both can be high for rules that say nothing useful. The clearest example is a rule whose consequent is simply common: if $90\%$ of baskets contain Milk, then any antecedent — even one that has nothing to do with Milk — will show a confidence near $0.9$ for the rule $\text{anything} \Rightarrow \lbrace \text{Milk} \rbrace$, because $P(\text{Milk}\mid X)$ can be no lower than $P(\text{Milk})$ unless $X$ actively avoids Milk. Confidence cannot distinguish "X causes Y" from "Y is everywhere".</p>
<p>A second failure is scale. A rule with confidence $0.9$ on 10 transactions and a rule with confidence $0.55$ on 100,000 transactions are not comparable, and confidence reports the same number for both. A third is that confidence is not symmetric: $\text{A} \Rightarrow \text{B}$ and $\text{B} \Rightarrow \text{A}$ can have very different confidences while describing the same co-occurrence, so which direction you report changes the story.</p>
<p>The evaluation metrics exist to answer three separate questions that support and confidence conflate: <em>is the association stronger than chance?</em> (lift, leverage), <em>how much would a prediction improve?</em> (conviction, certainty factor), and <em>is the pattern real or an artefact of item frequency?</em> (chi-square, null-invariant measures).</p>

<h3>The contingency table is the whole story</h3>
<p>Every measure in this topic is a function of four counts. For a rule $A \Rightarrow B$ over $n$ transactions, tabulate presence of $A$ against presence of $B$:</p>
<table class="tbl"><thead><tr><th></th><th>$B$ present</th><th>$B$ absent</th><th>row total</th></tr></thead><tbody>
<tr><td><strong>$A$ present</strong></td><td>$f_{11}$</td><td>$f_{10}$</td><td>$f_{1\cdot}$</td></tr>
<tr><td><strong>$A$ absent</strong></td><td>$f_{01}$</td><td>$f_{00}$</td><td>$f_{0\cdot}$</td></tr>
<tr><td>column total</td><td>$f_{\cdot 1}$</td><td>$f_{\cdot 0}$</td><td>$n$</td></tr>
</tbody></table>
<p>Then $\mathrm{supp}(A)=f_{1\cdot}/n$, $\mathrm{supp}(B)=f_{\cdot 1}/n$, $\mathrm{supp}(A\cup B)=f_{11}/n$, and every other measure is arithmetic on these. Because all of them come from the same four numbers, they are <em>not independent evidence</em> — they are four different summaries of one table. That is the deep reason they can disagree: each measure is sensitive to a different corner of the table, and when the table is lopsided, the measures that look at the small corners and the measures that look at the big corners give opposite verdicts.</p>

<h3>Introducing the five measures</h3>
<p><strong>Lift</strong> is the ratio of the observed joint frequency to the joint frequency expected under independence. $\mathrm{lift}=1$ means the rule adds nothing; $\mathrm{lift}>1$ means the items attract; $\mathrm{lift}<1$ means they repel. Lift is symmetric and unbounded above.</p>
<p><strong>Leverage</strong> (also called Piatetsky-Shapiro's measure) is the same comparison as a difference instead of a ratio: $\mathrm{lev}=\mathrm{supp}(A\cup B)-\mathrm{supp}(A)\mathrm{supp}(B)$. It ranges over $[-1,1]$ and is symmetric. Its advantage over lift is that it is defined and finite when the consequent has zero support, and its disadvantage is that it is dominated by the frequent items, so it is small for rare-but-strong rules.</p>
<p><strong>Conviction</strong> measures how often the rule would be wrong if $A$ and $B$ were independent, relative to how often it is wrong in the data: $\mathrm{conv}=(1-\mathrm{supp}(B))/(1-\mathrm{conf})$. It is asymmetric and infinite when confidence is $1$, which is its way of saying "no counterexample was observed at all".</p>
<p><strong>Chi-square</strong> tests whether the $2\times2$ table departs from independence, using the usual $\sum (O-E)^2/E$. It is symmetric and has a known null distribution, which lets you attach a p-value — but it is not null-invariant, as shown below.</p>
<p><strong>All-confidence</strong> and <strong>Kulczynski</strong> are designed for the case where one item is much more frequent than the other. All-confidence is $\mathrm{supp}(A\cup B)/\max(\mathrm{supp}(A),\mathrm{supp}(B))$, which is the minimum of the two directional confidences; Kulczynski is their average. Both are null-invariant in the sense explained in the mathematical section, and both are bounded in $[0,1]$.</p>

<h3>Null-invariance, the property that separates them</h3>
<p>Consider two rules measured on databases of different sizes but with the same proportions among the transactions that contain at least one of the two items. "Null transactions" are those containing neither $A$ nor $B$; they inflate $n$ and $f_{00}$ without adding any information about the association. A measure is <strong>null-invariant</strong> if adding or removing null transactions leaves its value unchanged. Lift, all-confidence, Kulczynski and the cosine are null-invariant; leverage and chi-square are not, because they are computed against the full $n$. Confidence is null-invariant but is not symmetric and does not compare against a baseline.</p>
<p>This matters concretely. On a grocery database most baskets contain neither of two specific items, so $f_{00}$ dominates and $n$ is enormous; a measure that grows with $n$ will declare almost everything significant. That is exactly what happens to chi-square, and it is why the data-mining literature recommends null-invariant measures for rule ranking and reserves chi-square for a sanity check on a fixed dataset.</p>

<h3>Applications</h3>
<p>In retail analytics, lift and Kulczynski rank cross-sell candidates; conviction is used to reject rules that are merely "consequent is popular". In medical informatics, chi-square with a multiple-testing correction is used to screen drug–adverse-event pairs, where null-invariance matters because the number of reports varies wildly between drugs. In fraud screening, leverage is preferred because it is stable when a rule's consequent is rare, which is the normal case for fraud flags. In web analytics, all-confidence is used to find page sets that are always visited together, since it directly answers "is this a compulsory step in the funnel?".</p>

<h2>Mathematical Foundation</h2>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$n$</td><td>number of transactions</td></tr>
<tr><td>$f_{11},f_{10},f_{01},f_{00}$</td><td>counts in the $2\times2$ presence table</td></tr>
<tr><td>$P(A), P(B), P(AB)$</td><td>estimated marginal and joint probabilities, e.g. $P(AB)=f_{11}/n$</td></tr>
<tr><td>$\mathrm{conf}$</td><td>$\mathrm{conf}(A\Rightarrow B)=P(AB)/P(A)$</td></tr>
<tr><td>$\mathrm{lev}$, $\mathrm{conv}$</td><td>leverage, conviction</td></tr>
<tr><td>$\chi^2$</td><td>Pearson chi-square statistic on the $2\times2$ table</td></tr>
</tbody></table>

<p><strong>Lift, derived.</strong> Under independence the joint probability factorises, $P(AB)=P(A)P(B)$. The ratio of observed to expected joint is</p>
$$\mathrm{lift}(A\Rightarrow B)=\frac{P(AB)}{P(A)P(B)}=\frac{P(AB)/P(A)}{P(B)}=\frac{\mathrm{conf}(A\Rightarrow B)}{P(B)}$$
<p>So lift is confidence divided by the consequent's base rate. The middle expression shows symmetry: numerator and denominator are both symmetric in $A$ and $B$. Interpretation: $\mathrm{lift}=1$ means the rule is exactly what independence predicts; $\mathrm{lift}>1$ means $B$ is over-represented among $A$-transactions by that factor; $\mathrm{lift}<1$ means $B$ is under-represented, and $A$ is a mild <em>negative</em> indicator for $B$.</p>

<p><strong>Leverage.</strong></p>
$$\mathrm{lev}(A\Rightarrow B)=P(AB)-P(A)P(B)=P(A)\big(\mathrm{conf}(A\Rightarrow B)-P(B)\big)$$
<p>The second form shows leverage is confidence's excess over the base rate, weighted by how common $A$ is. A rare antecedent can have a large confidence excess and still a tiny leverage — which is the honest statement that a rare rule affects few transactions.</p>

<p><strong>Conviction, derived.</strong> Conviction compares the independence prediction of a rule failure with the observed failure rate:</p>
$$\mathrm{conv}(A\Rightarrow B)=\frac{P(A)\,P(\lnot B)}{P(A\land \lnot B)}$$
<p>Now $P(A\land\lnot B)=P(A)-P(AB)=P(A)\big(1-\mathrm{conf}(A\Rightarrow B)\big)$, and substituting,</p>
$$\mathrm{conv}=\frac{P(A)\big(1-P(B)\big)}{P(A)\big(1-\mathrm{conf}\big)}=\frac{1-P(B)}{1-\mathrm{conf}(A\Rightarrow B)}$$
<p>Conviction is $1$ when the rule is no better than independence, rises as confidence rises above the base rate, and is $\infty$ when $\mathrm{conf}=1$. It is asymmetric, but it <em>is</em> null-invariant, because it depends only on $P(B)$ and $\mathrm{conf}$, and both of those are null-invariant. Its failure mode is different from the others: it is undefined when $\mathrm{conf}=1$ and $P(B)=1$, and it is infinite whenever $\mathrm{conf}=1$, which happens routinely for rare rules that have no observed counterexample.</p>

<p><strong>Chi-square.</strong> With expected counts $E_{ij}=(\text{row }i)(\text{col }j)/n$,</p>
$$\chi^2=\sum_{i,j}\frac{(O_{ij}-E_{ij})^2}{E_{ij}}=\frac{n\,(f_{11}f_{00}-f_{10}f_{01})^2}{f_{1\cdot}f_{0\cdot}f_{\cdot1}f_{\cdot0}}$$
<p>For a $2\times2$ table the statistic has one degree of freedom, so the $5\%$ critical value is $3.841$ and the $1\%$ value is $6.635$. The closed form on the right is the one to remember: it shows immediately that $\chi^2$ scales linearly with $n$ at fixed proportions, so it is <em>not</em> null-invariant — doubling the database while keeping the association identical doubles the statistic.</p>
<p><strong>The rare-itemset problem with chi-square.</strong> Two related failures follow. (i) For a rare rule, $f_{11}$ is small and the expected count $E_{11}=nP(A)P(B)$ is smaller still; the normal approximation behind the $\chi^2$ distribution breaks down when any expected count is below about 5, and the p-value becomes meaningless. (ii) Because $\chi^2$ scales with $n$, a rule between two items that are essentially independent can be "significant" purely because the database is huge, while a genuinely strong rule on a rare pair is "insignificant" because it has few transactions. Neither verdict is about the association.</p>

<p><strong>All-confidence.</strong></p>
$$\mathrm{allconf}=\frac{P(AB)}{\max\big(P(A),P(B)\big)}=\min\big(\mathrm{conf}(A\Rightarrow B),\ \mathrm{conf}(B\Rightarrow A)\big)$$
<p>Since $P(AB)\le\min(P(A),P(B))$, all-confidence lies in $[0,1]$ and equals $1$ only when one item's transactions are a subset of the other's.</p>

<p><strong>Kulczynski.</strong></p>
$$\mathrm{Kulc}=\frac{1}{2}\Big(\mathrm{conf}(A\Rightarrow B)+\mathrm{conf}(B\Rightarrow A)\Big)=\frac{P(AB)}{2}\left(\frac{1}{P(A)}+\frac{1}{P(B)}\right)$$
<p>Kulczynski averages the two directional confidences, so it is large only when the association is strong in both directions — which makes it a good ranking measure when the two items have very different frequencies.</p>

<p><strong>Assumptions.</strong> All five treat transactions as independent Bernoulli draws, ignore multiplicity (thousands of rules tested at once), and ignore time. The p-value of $\chi^2$ additionally assumes expected counts are large. None of them is causal.</p>

<h2>Algorithm and Working</h2>
<p>Evaluating a mined rule set is a pipeline rather than an algorithm, and the order matters:</p>
<div class="steps"><ol>
<li>Mine frequent itemsets and generate candidate rules with a support floor only — a low support floor, since evaluation will filter later.</li>
<li>Build the $2\times2$ contingency table for every candidate rule from the item counts and the itemset count. This is four dictionary lookups, no rescanning.</li>
<li>Compute lift, leverage, conviction, all-confidence, Kulczynski (and $\chi^2$ if the expected counts are large enough to justify it).</li>
<li>Filter with the user's chosen thresholds; sort by the measure that matches the business question.</li>
<li>Remove redundant rules: if $A\Rightarrow B$ and $A'\Rightarrow B$ with $A\subset A'$ have the same consequent and nearly the same confidence, keep one.</li>
<li>Validate on a holdout period or a bootstrap sample before acting on the rules.</li>
</ol></div>
<pre><code class="lang-text">procedure EVALUATE_RULES(D, rules):
    n <- |D|
    for each rule (A => B) in rules:
        f11 <- count of transactions containing A and B
        f10 <- count(A) - f11
        f01 <- count(B) - f11
        f00 <- n - f11 - f10 - f01
        supp  <- f11 / n
        conf  <- f11 / (f11 + f10)
        lift  <- (f11 * n) / ((f11 + f10) * (f11 + f01))
        lev   <- supp - ((f11 + f10) / n) * ((f11 + f01) / n)
        conv  <- (1 - (f11 + f01) / n) / (1 - conf)      # inf if conf == 1
        allc  <- supp / max((f11 + f10) / n, (f11 + f01) / n)
        kulc  <- 0.5 * (conf + f11 / (f11 + f01))
        if min expected count >= 5:
            chi <- n * (f11*f00 - f10*f01)^2 /
                   ((f11+f10) * (f01+f00) * (f11+f01) * (f10+f00))
        emit scores
    return scored rules</code></pre>
<p><strong>Complexity.</strong> $O(|R|)$ per rule with cached counts, so evaluation is negligible compared with mining; the real cost is the number of rules, which is why output capping matters. Memory is one row per rule.</p>
<p><strong>Choosing thresholds.</strong> $\mathrm{lift}>1$ is a minimum, not a target — on real data most rules sit between $1$ and $1.2$ and the interesting ones are above $1.5$. $\mathrm{conv}>1.5$ is a reasonable screen for "better than the base rate by a useful margin". $\mathrm{lev}>0.01$ keeps rules that touch at least a percent of transactions. All-confidence above $0.5$ and Kulczynski above $0.4$ are typical for funnel-style analyses. Chi-square should be reported with its degrees of freedom and only when the expected counts support it.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<p><strong>Advantages</strong></p>
<ul>
<li>All measures are cheap — four counts per rule — so a full evaluation of a million rules is a second of arithmetic.</li>
<li>Each measure answers a specific, nameable question, which makes the choice of measure a modelling decision that can be defended.</li>
<li>Lift and conviction have direct probabilistic interpretations, so their values can be explained to non-specialists.</li>
<li>Null-invariant measures (lift, all-confidence, Kulczynski) are robust to database size, which makes them comparable across time periods and stores.</li>
<li>Chi-square, when its assumptions hold, is the only one with a formal significance test, which matters when the rule set will be acted on automatically.</li>
</ul>
<p><strong>Disadvantages and limitations</strong></p>
<ul>
<li>Lift is unstable for rare itemsets: a single extra transaction can move it by a factor of two, and it is undefined when either marginal is zero.</li>
<li>Leverage is dominated by frequent items and is tiny for rare, strong rules, so it systematically hides the patterns fraud analysis wants.</li>
<li>Conviction is infinite at confidence $1$ and undefined at $P(B)=1$, both of which occur often with rare consequents.</li>
<li>Chi-square is not null-invariant, is unreliable with small expected counts, and says nothing about the <em>direction</em> of the association.</li>
<li>All-confidence and Kulczynski are bounded and symmetric, so they cannot distinguish "A implies B" from "B implies A", which is sometimes exactly the question.</li>
<li>None of them accounts for multiple comparisons; testing $10^6$ rules at $\alpha=0.05$ yields tens of thousands of false positives by construction.</li>
<li>None of them is causal, and none accounts for the fact that the same household appears in many transactions.</li>
</ul>
<p><strong>When to use which.</strong> Use lift to rank for cross-sell when both items are reasonably common. Use leverage when you need a bounded, additive measure and the items are frequent. Use conviction to eliminate rules that beat independence only because the consequent is popular. Use all-confidence or Kulczynski when the two items differ greatly in frequency — the classic "rare antecedent, common consequent" case. Use chi-square only on a fixed dataset with large expected counts, and never to compare rules across datasets of different sizes. In practice, report at least two measures with different sensitivities, because a rule that scores well on only one of them is usually an artefact.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — support, confidence and lift from a contingency table</p>
<p><strong>Given.</strong> $n=1000$ transactions. For the rule $A\Rightarrow B$: $f_{11}=180$, $f_{10}=120$, $f_{01}=180$, $f_{00}=520$.</p>
<p><strong>Find.</strong> Support of $A$, of $B$ and of the itemset; confidence; lift; and the interpretation of the lift.</p>
<p><strong>Formula.</strong> $\mathrm{supp}(A)=f_{1\cdot}/n$, $\mathrm{supp}(B)=f_{\cdot1}/n$, $\mathrm{supp}(AB)=f_{11}/n$, $\mathrm{conf}=f_{11}/f_{1\cdot}$, $\mathrm{lift}=\mathrm{supp}(AB)/(\mathrm{supp}(A)\mathrm{supp}(B))$.</p>
<p><strong>Step 1.</strong> Row and column totals: $f_{1\cdot}=180+120=300$; $f_{\cdot1}=180+180=360$; check $f_{0\cdot}=180+520=700$ and $f_{\cdot0}=120+520=640$; total $300+700=1000$ ✓.</p>
<p><strong>Step 2.</strong> Marginals: $\mathrm{supp}(A)=300/1000=0.30$, $\mathrm{supp}(B)=360/1000=0.36$, $\mathrm{supp}(AB)=180/1000=0.18$.</p>
<p><strong>Step 3.</strong> Confidence: $180/300=0.60$. So $60\%$ of $A$-transactions also contain $B$.</p>
<p><strong>Step 4.</strong> Independence baseline: $0.30\times 0.36 = 0.108$. Lift $=0.18/0.108 = 1.6667$.</p>
<p><strong>Step 5.</strong> Interpretation: $B$ appears $66.7\%$ more often among $A$-transactions than its overall rate of $36\%$ would predict. Since $1.667>1$, the items attract.</p>
<p><strong>Answer.</strong> $\mathrm{supp}(AB)=0.18$, $\mathrm{conf}(A\Rightarrow B)=0.60$, $\mathrm{lift}=1.667$.</p>
<p class="p-note"><strong>Common mistake.</strong> Reading confidence $0.60$ as "the rule is right $60\%$ of the time". It is right $60\%$ of the time <em>when $A$ is present</em>, and the base rate of $B$ is already $36\%$, so the improvement is modest — which is what lift is for.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — the remaining metrics on the same table</p>
<p><strong>Given.</strong> The same table: $n=1000$, $f_{11}=180$, $f_{10}=120$, $f_{01}=180$, $f_{00}=520$, with $\mathrm{supp}(A)=0.30$, $\mathrm{supp}(B)=0.36$, $\mathrm{conf}(A\Rightarrow B)=0.60$.</p>
<p><strong>Find.</strong> Leverage, conviction, chi-square with its degrees of freedom and verdict, all-confidence, and Kulczynski.</p>
<p><strong>Formula.</strong> As derived in the mathematical section.</p>
<p><strong>Step 1 — leverage.</strong> $0.18 - (0.30)(0.36) = 0.18 - 0.108 = 0.072$. Equivalently $0.30\times(0.60-0.36)=0.30\times0.24=0.072$ ✓. The rule covers $7.2$ percentage points more of the database than independence would.</p>
<p><strong>Step 2 — conviction.</strong> $\dfrac{1-0.36}{1-0.60}=\dfrac{0.64}{0.40}=1.60$. A rule that always fired on $A$ would be wrong $40\%$ of the time; independence would be wrong $64\%$ of the time; the ratio is $1.6$.</p>
<p><strong>Step 3 — chi-square, by expected counts.</strong> $E_{11}=1000(0.30)(0.36)=108$, $E_{10}=1000(0.30)(0.64)=192$, $E_{01}=1000(0.70)(0.36)=252$, $E_{00}=1000(0.70)(0.64)=448$. All exceed $5$, so the test is admissible.</p>
<p><strong>Step 4 — chi-square, by terms.</strong> $(180-108)^2/108 = 5184/108 = 48.00$; $(120-192)^2/192 = 5184/192 = 27.00$; $(180-252)^2/252 = 5184/252 = 20.57$; $(520-448)^2/448 = 5184/448 = 11.57$. Sum $=48.00+27.00+20.57+11.57=107.14$.</p>
<p><strong>Step 5 — check with the closed form.</strong> $f_{11}f_{00}-f_{10}f_{01}=180(520)-120(180)=93600-21600=72000$. Then $\chi^2=\dfrac{1000\times 72000^2}{300\times700\times360\times640}=\dfrac{5.184\times10^{12}}{4.8384\times10^{10}}=107.14$ ✓.</p>
<p><strong>Step 6 — verdict.</strong> One degree of freedom; $107.14 \gg 6.635$ (the $1\%$ critical value), so the table departs from independence. Note the statistic says nothing about direction or strength — lift supplies that.</p>
<p><strong>Step 7 — all-confidence.</strong> $\mathrm{conf}(B\Rightarrow A)=180/360=0.50$, so all-confidence $=0.18/\max(0.30,0.36)=0.18/0.36=0.50$, which equals $\min(0.60,0.50)$ ✓.</p>
<p><strong>Step 8 — Kulczynski.</strong> $(0.60+0.50)/2=0.55$.</p>
<p><strong>Answer.</strong> Leverage $0.072$, conviction $1.60$, $\chi^2=107.14$ with $1$ df (significant at $1\%$), all-confidence $0.50$, Kulczynski $0.55$. All six measures agree that the rule is real and positive, though they disagree on <em>how</em> strong: lift says $1.67\times$, Kulczynski says $0.55$ on a $[0,1]$ scale, and leverage says it touches $7.2\%$ of the database.</p>
<p class="p-note"><strong>Common mistake.</strong> Dividing by $n-1$ or using a continuity correction without saying so. The formulas above are the standard Pearson statistic without correction; if you apply Yates' correction the value changes and must be reported as such.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — when the metrics disagree, and the null-invariance trap</p>
<p><strong>Given.</strong> A second table on $n=10{,}000$ transactions, for a rule $C\Rightarrow D$ where $C$ is rare and $D$ is common: $f_{11}=8$, $f_{10}=2$, $f_{01}=8992$, $f_{00}=998$.</p>
<p><strong>Find.</strong> Every measure, and an explanation of the disagreement. Then show what happens to chi-square when the same data is replicated $100$ times.</p>
<p><strong>Step 1 — marginals.</strong> $f_{1\cdot}=10$, so $\mathrm{supp}(C)=0.001$; $f_{\cdot1}=9000$, so $\mathrm{supp}(D)=0.90$; $\mathrm{supp}(CD)=8/10000=0.0008$.</p>
<p><strong>Step 2 — confidence.</strong> $8/10=0.80$. A confidence of $80\%$ looks excellent in isolation.</p>
<p><strong>Step 3 — lift.</strong> $0.0008/(0.001\times0.90)=0.0008/0.0009=0.889$. Lift is <em>below</em> $1$: conditional on $C$, $D$ is actually slightly <em>less</em> likely than its $90\%$ base rate. The high confidence was entirely inherited from the consequent's popularity.</p>
<p><strong>Step 4 — leverage.</strong> $0.0008-0.0009=-0.0001$, a negative association, but so small that it describes almost nothing.</p>
<p><strong>Step 5 — conviction.</strong> $(1-0.90)/(1-0.80)=0.10/0.20=0.50$, below $1$, confirming the rule is worse than independence.</p>
<p><strong>Step 6 — all-confidence and Kulczynski.</strong> $\mathrm{conf}(D\Rightarrow C)=8/9000=0.000889$, so all-confidence $=0.0008/\max(0.001,0.90)=0.0008/0.90=0.000889$ and Kulczynski $=(0.80+0.000889)/2=0.4004$.</p>
<p><strong>Step 7 — chi-square.</strong> $E_{11}=10000(0.001)(0.90)=9$, $E_{10}=1$, $E_{01}=8991$, $E_{00}=999$. Terms: $(8-9)^2/9=0.111$; $(2-1)^2/1=1.000$; $(8992-8991)^2/8991\approx0.000$; $(998-999)^2/999\approx0.001$. Total $\chi^2\approx1.11$, far below $3.841$, so the table is <em>not</em> significant. Note also that $E_{10}=1<5$, so the test's assumption is violated anyway.</p>
<p><strong>Step 8 — the null-invariance trap.</strong> Take a different table, $f_{11}=9$, $f_{10}=1$, $f_{01}=991$, $f_{00}=9999$ ($n=11{,}000$), where $\mathrm{supp}(A)=10/11000=0.000909$, $\mathrm{supp}(B)=1000/11000=0.0909$, $\mathrm{supp}(AB)=9/11000=0.000818$, $\mathrm{conf}=0.9$, $\mathrm{lift}=0.000818/(0.000909\times0.0909)=9.9$, and $\chi^2=79.28$. Now replicate every count $100$ times: $n=1{,}100{,}000$, and support, confidence and lift are all <em>unchanged</em> at $0.000909$, $0.9$ and $9.9$. But $\chi^2 = 7928.21$, a hundredfold increase from a hundredfold increase in database size with identical association.</p>
<p><strong>Answer.</strong> On the $C\Rightarrow D$ table, confidence $0.80$ says "strong rule" while lift $0.889$, leverage $-0.0001$ and conviction $0.50$ all say "no association, or slightly negative", and chi-square correctly declines to call it significant. On the replicated table, lift and all-confidence are stable while chi-square inflates by exactly the replication factor. The lesson: report lift (or another null-invariant measure) alongside confidence, and never compare chi-square values across datasets of different sizes.</p>
<p class="p-note"><strong>Common mistake.</strong> Ranking rules by confidence alone. The top of such a list is always populated by rules whose consequent is a frequent item, and those rules carry no information — which is precisely the failure conviction and lift were invented to expose.</p>
</div>

<h2>Python Implementation</h2>
<p>Imports: <code>numpy</code>, <code>pandas</code>, and <code>mlxtend</code> for the library version. The from-scratch version takes the four counts and computes every measure, which is how you should sanity-check any library output.</p>
<pre><code class="lang-python">import numpy as np
import pandas as pd

def rule_metrics(f11, f10, f01, f00):
    n = f11 + f10 + f01 + f00
    supp_a, supp_b, supp_ab = (f11 + f10) / n, (f11 + f01) / n, f11 / n
    conf = f11 / (f11 + f10)
    conf_rev = f11 / (f11 + f01)
    lift = supp_ab / (supp_a * supp_b)
    leverage = supp_ab - supp_a * supp_b
    conviction = (1 - supp_b) / (1 - conf) if conf &lt; 1 else np.inf
    all_conf = supp_ab / max(supp_a, supp_b)
    kulc = 0.5 * (conf + conf_rev)
    # chi-square by expected counts
    O = np.array([[f11, f10], [f01, f00]], dtype=float)
    E = np.outer(O.sum(1), O.sum(0)) / n
    chi2 = ((O - E) ** 2 / E).sum()
    return dict(support=supp_ab, confidence=conf, lift=lift, leverage=leverage,
                conviction=conviction, all_confidence=all_conf,
                kulczynski=kulc, chi2=chi2, min_expected=E.min())

for name, counts in {"main table": (180, 120, 180, 520),
                     "rare C -> common D": (8, 2, 8992, 998)}.items():
    m = rule_metrics(*counts)
    print(name)
    for k, v in m.items():
        print(f"  {k:15s} {v:.4f}")

# null-invariance demonstration: replicate every count 100 times
base = rule_metrics(9, 1, 991, 9999)
big = rule_metrics(900, 100, 99100, 999900)
print("lift unchanged:", round(base["lift"], 4), round(big["lift"], 4))
print("chi2 ratio:", round(big["chi2"] / base["chi2"], 1))</code></pre>
<p><code>E = np.outer(O.sum(1), O.sum(0)) / n</code> builds the four expected counts from the row and column totals in one line, and the elementwise division reproduces the four terms summed in Problem 2. The <code>if conf &lt; 1 else np.inf</code> guard is there because conviction diverges when a rule has no counterexamples. Expected output: for the main table, <code>support 0.1800, confidence 0.6000, lift 1.6667, leverage 0.0720, conviction 1.6000, all_confidence 0.5000, kulczynski 0.5500, chi2 107.1429</code>; for the rare rule, <code>lift 0.8889, conviction 0.5000, kulczynski 0.4004, chi2 1.1122</code> with <code>min_expected 1.0</code>, which is the warning that the chi-square p-value is not trustworthy. The last two lines print <code>lift unchanged: 9.9 9.9</code> and <code>chi2 ratio: 100.0</code>.</p>

<pre><code class="lang-python">import pandas as pd
from mlxtend.preprocessing import TransactionEncoder
from mlxtend.frequent_patterns import apriori, association_rules

transactions = [
    ["Bread", "Milk"],
    ["Bread", "Diapers", "Beer", "Eggs"],
    ["Milk", "Diapers", "Beer", "Cola"],
    ["Bread", "Milk", "Diapers", "Beer"],
    ["Bread", "Milk", "Diapers", "Cola"],
]

te = TransactionEncoder()
basket = pd.DataFrame(te.fit(transactions).transform(transactions), columns=te.columns_)
freq = apriori(basket, min_support=0.4, use_colnames=True)
rules = association_rules(freq, metric="confidence", min_threshold=0.5)

cols = ["antecedents", "consequents", "support", "confidence", "lift",
        "leverage", "conviction", "kulczynski"]
print(rules[cols].sort_values("lift", ascending=False).to_string(index=False))</code></pre>
<p><code>association_rules</code> returns <code>antecedent support</code>, <code>consequent support</code>, <code>support</code>, <code>confidence</code>, <code>lift</code>, <code>leverage</code>, <code>conviction</code>, <code>zhangs_metric</code>, <code>jaccard</code>, <code>certainty</code> and <code>kulczynski</code> — so every measure in this topic except chi-square is computed for you. On this dataset the highest-lift rows are the Cola family at $1.667$ (support $0.4$, confidence $1.0$) and the single-item pairs at $1.25$; the <code>conviction</code> column prints <code>inf</code> for every rule with confidence exactly $1.0$, which is the library's way of reporting "no counterexample in this sample" and a good reminder to treat such rules cautiously on five transactions.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Measure</th><th>Formula</th><th>Range</th><th>Symmetric</th><th>Null-invariant</th><th>Main weakness</th></tr></thead><tbody>
<tr><td>Support</td><td>$P(AB)$</td><td>$[0,1]$</td><td>Yes</td><td>Yes</td><td>Blind to the marginals</td></tr>
<tr><td>Confidence</td><td>$P(AB)/P(A)$</td><td>$[0,1]$</td><td>No</td><td>Yes</td><td>Rewards popular consequents</td></tr>
<tr><td>Lift</td><td>$P(AB)/(P(A)P(B))$</td><td>$[0,\infty)$</td><td>Yes</td><td>Yes</td><td>Unstable for rare items</td></tr>
<tr><td>Leverage</td><td>$P(AB)-P(A)P(B)$</td><td>$[-1,1]$</td><td>Yes</td><td>No</td><td>Tiny for rare strong rules</td></tr>
<tr><td>Conviction</td><td>$(1-P(B))/(1-\mathrm{conf})$</td><td>$[0,\infty]$</td><td>No</td><td>Yes</td><td>Infinite at conf $=1$</td></tr>
<tr><td>Chi-square</td><td>$\sum(O-E)^2/E$</td><td>$[0,n]$</td><td>Yes</td><td>No</td><td>Scales with $n$, needs large $E$</td></tr>
<tr><td>All-confidence</td><td>$P(AB)/\max(P(A),P(B))$</td><td>$[0,1]$</td><td>Yes</td><td>Yes</td><td>Loses direction</td></tr>
<tr><td>Kulczynski</td><td>$\frac{1}{2}(\mathrm{conf}+\mathrm{conf}_{rev})$</td><td>$[0,1]$</td><td>Yes</td><td>Yes</td><td>Averages away one-sided strength</td></tr>
</tbody></table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q1. Can a rule have confidence $0.9$ and lift below $1$? Give an example.</strong> Yes. If the consequent has support $0.95$, then lift $=0.9/0.95=0.947<1$: the rule fires often but less often than the consequent's own base rate, so it is worse than unconditionally guessing the consequent.</p>
<p><strong>Q2. Why is leverage not null-invariant?</strong> Because it is a difference of probabilities computed over all $n$ transactions, including the $f_{00}$ nulls; changing the number of nulls changes $P(A)$ and $P(B)$ even when the association among the non-null transactions is identical.</p>
<p><strong>Q3. State the relationship between lift and confidence.</strong> $\mathrm{lift}=\mathrm{conf}/\mathrm{supp}(B)$: lift is confidence expressed relative to the consequent's base rate.</p>
<p><strong>Q4. When is conviction infinite?</strong> When confidence is $1$, i.e. no transaction contains $A$ without $B$. It then means "no counterexamples observed", which is not the same as "no counterexamples exist".</p>
<p><strong>Q5. Which measures would you use for a rare antecedent and a common consequent?</strong> Kulczynski and all-confidence, because both are bounded and normalise by the larger marginal, so a common consequent cannot inflate them.</p>
<h3>Long-answer questions (outline)</h3>
<p><strong>Q6. Derive lift, leverage and conviction from the contingency table and explain why they can disagree.</strong> Outline: write the table; derive each from $P(AB)$ and the marginals; show that lift is a ratio, leverage a difference, conviction a ratio of failure probabilities; use the $C\Rightarrow D$ table to show confidence $0.80$ with lift $0.889$ and conviction $0.50$; conclude that the measures weight different corners of the table.</p>
<p><strong>Q7. Discuss null-invariance and its implications for rule ranking.</strong> Outline: define null transactions; list which measures are invariant; show the $100\times$ replication of chi-square; argue for null-invariant ranking plus a separate significance check on a fixed dataset; mention the multiple-comparison problem.</p>
<h3>Derivation-based questions</h3>
<p><strong>Q8. Show that $\mathrm{conv}(A\Rightarrow B)=(1-P(B))/(1-\mathrm{conf})$.</strong> Start from $P(A)P(\lnot B)/P(A\land\lnot B)$, expand $P(A\land\lnot B)=P(A)-P(AB)$, substitute $\mathrm{conf}=P(AB)/P(A)$, and cancel $P(A)$.</p>
<p><strong>Q9. Show that chi-square scales linearly with $n$ at fixed proportions.</strong> Write the closed form $\chi^2=n(f_{11}f_{00}-f_{10}f_{01})^2/(f_{1\cdot}f_{0\cdot}f_{\cdot1}f_{\cdot0})$, replace each count by $k$ times itself, and observe that the numerator scales by $k^5$ and the denominator by $k^4$, leaving a factor $k$.</p>
<h3>Common misconceptions</h3>
<ul>
<li>"Confidence is the probability the rule is correct." It is the conditional probability of the consequent given the antecedent, which is not the same as the rule's accuracy on all transactions.</li>
<li>"Lift above 1 always means a useful rule." With a rare consequent, lift can be huge on a handful of transactions; support must be checked too.</li>
<li>"Chi-square significance proves association." It proves departure from independence in that sample, in that table, at that $n$ — and it is inflated by large $n$ and broken by small expected counts.</li>
<li>"The metrics are independent evidence." They are all functions of four counts, so they cannot corroborate each other.</li>
<li>"Kulczynski is just the average of the two lifts." It is the average of the two <em>confidences</em>, which is a different and bounded quantity.</li>
</ul>
`,
  quiz: [
    {
      q: "A rule has confidence $0.9$ and the consequent has support $0.95$. What is the lift?",
      options: ["$0.947$, so the rule is worse than guessing the consequent", "$1.9$, so the rule is strong", "$0.9$, so the rule is neutral", "Undefined"],
      answer: 0,
      explain: "Lift equals confidence divided by the consequent's support: $0.9/0.95=0.947$. Below 1 means the antecedent makes the consequent slightly less likely than its base rate, which confidence alone would have hidden.",
      level: "basic"
    },
    {
      q: "Which pair of measures is null-invariant?",
      options: ["Leverage and chi-square", "Lift and Kulczynski", "Chi-square and support", "Conviction and leverage"],
      answer: 1,
      explain: "Lift and Kulczynski depend only on probabilities among non-null transactions, so adding transactions containing neither item leaves them unchanged. Leverage and chi-square both use $n$ and therefore grow or shrink with the database size.",
      level: "intermediate"
    },
    {
      q: "What is conviction when confidence equals 1?",
      options: ["0", "1", "Infinite", "Undefined for all rules"],
      answer: 2,
      explain: "Conviction is $(1-\\mathrm{supp}(Y))/(1-\\mathrm{conf})$, so a denominator of zero gives infinity — meaning no counterexample was observed, not that none exists.",
      level: "basic"
    },
    {
      q: "Replicating every cell of a $2\\times2$ table 100 times leaves support, confidence and lift unchanged. What happens to chi-square?",
      options: ["It is unchanged", "It falls by a factor of 100", "It grows by a factor of 100", "It becomes undefined"],
      answer: 2,
      explain: "Chi-square is $n(f_{11}f_{00}-f_{10}f_{01})^2/(f_{1\\cdot}f_{0\\cdot}f_{\\cdot1}f_{\\cdot0})$, so at fixed proportions it scales linearly with $n$. This is why it must never be compared across datasets of different sizes.",
      level: "advanced"
    },
    {
      q: "All-confidence of $A\\Rightarrow B$ is equal to",
      options: ["the maximum of the two directional confidences", "the minimum of the two directional confidences", "the average of the two lifts", "support of $A\\cup B$ divided by support of $A$"],
      answer: 1,
      explain: "$\\mathrm{supp}(AB)/\\max(\\mathrm{supp}(A),\\mathrm{supp}(B))$ equals $\\min(\\mathrm{conf}(A\\Rightarrow B),\\mathrm{conf}(B\\Rightarrow A))$. Kulczynski is the average of the two confidences, not the maximum.",
      level: "intermediate"
    },
    {
      q: "Which measure should you prefer for a rule whose antecedent is very rare and whose consequent is very common?",
      options: ["Confidence, because it is conditional on the antecedent", "Leverage, because it is bounded", "Kulczynski or all-confidence, because they normalise by the larger marginal", "Support, because rare rules need a low threshold"],
      answer: 2,
      explain: "Confidence is inflated by the common consequent, and leverage is tiny for rare antecedents. Kulczynski and all-confidence are bounded and normalise by the larger marginal, so a popular consequent cannot inflate them.",
      level: "advanced"
    },
    {
      q: "A rule has support $0.18$, $\\mathrm{supp}(A)=0.30$ and $\\mathrm{supp}(B)=0.36$. What are confidence and leverage?",
      options: ["$0.60$ and $0.072$", "$0.50$ and $0.108$", "$0.60$ and $0.108$", "$1.67$ and $0.072$"],
      answer: 0,
      explain: "Confidence is $0.18/0.30=0.60$; leverage is $0.18-(0.30)(0.36)=0.18-0.108=0.072$. The value $1.67$ is the lift, and $0.108$ is the independence baseline.",
      level: "intermediate"
    }
  ],
  formulas: [
    { name: "Lift", tex: "\\mathrm{lift}(A\\Rightarrow B)=\\frac{P(AB)}{P(A)P(B)}=\\frac{\\mathrm{conf}(A\\Rightarrow B)}{P(B)}", vars: "P(AB) = joint probability, P(A), P(B) = marginals", when: "Null-invariant and symmetric; above 1 attracts, below 1 repels. Unstable for rare itemsets.", topic: "m4-04" },
    { name: "Leverage", tex: "\\mathrm{lev}(A\\Rightarrow B)=P(AB)-P(A)P(B)=P(A)\\big(\\mathrm{conf}(A\\Rightarrow B)-P(B)\\big)", vars: "all as above; range [-1, 1]", when: "Bounded, additive, not null-invariant; tiny for rare strong rules.", topic: "m4-04" },
    { name: "Conviction", tex: "\\mathrm{conv}(A\\Rightarrow B)=\\frac{1-P(B)}{1-\\mathrm{conf}(A\\Rightarrow B)}", vars: "P(B) = consequent support, \\mathrm{conf} = rule confidence", when: "Penalises rules that only look good because the consequent is frequent; infinite at confidence 1.", topic: "m4-04" },
    { name: "Chi-square on a 2x2 table", tex: "\\chi^2=\\sum_{i,j}\\frac{(O_{ij}-E_{ij})^2}{E_{ij}}=\\frac{n\\,(f_{11}f_{00}-f_{10}f_{01})^2}{f_{1\\cdot}f_{0\\cdot}f_{\\cdot1}f_{\\cdot0}}", vars: "O = observed counts, E = expected counts, n = transactions, one degree of freedom", when: "Significance test only when every expected count exceeds about 5; not null-invariant.", topic: "m4-04" },
    { name: "All-confidence", tex: "\\mathrm{allconf}=\\frac{P(AB)}{\\max(P(A),P(B))}=\\min\\big(\\mathrm{conf}(A\\Rightarrow B),\\mathrm{conf}(B\\Rightarrow A)\\big)", vars: "range [0, 1]; symmetric", when: "Funnel-style analysis; robust when the two items have very different frequencies.", topic: "m4-04" },
    { name: "Kulczynski", tex: "\\mathrm{Kulc}=\\frac{1}{2}\\Big(\\mathrm{conf}(A\\Rightarrow B)+\\mathrm{conf}(B\\Rightarrow A)\\Big)", vars: "range [0, 1]; symmetric and null-invariant", when: "Ranks rules when one item is much more frequent than the other; averages the two directions.", topic: "m4-04" }
  ]
},
{
  id: "m5-01",
  module: 5,
  moduleTitle: "Reinforcement Learning",
  title: "Introduction to Reinforcement Learning",
  subtitle: "The agent-environment loop, MDPs and the Bellman equations",
  order: 5,
  summary: "Reinforcement learning maximises expected cumulative reward through the agent-environment loop, formalised as an MDP with Bellman equations.",
  tags: ["mdp", "bellman", "return", "policy", "discount", "exploration"],
  viz: null,
  body: String.raw`<p class="lead">Reinforcement learning is learning by acting: an agent tries actions in an environment, receives rewards, and adjusts its behaviour so that the total reward it collects over time increases.</p>

<h2>Conceptual Foundation</h2>

<h3>The agent–environment loop</h3>
<p>At each discrete time step $t$ the agent observes the current <em>state</em> $S_t$, selects an <em>action</em> $A_t$, and the environment responds with a <em>reward</em> $R_{t+1}$ and a new state $S_{t+1}$. The cycle repeats:</p>
$$S_0 \xrightarrow{A_0} R_1, S_1 \xrightarrow{A_1} R_2, S_2 \xrightarrow{A_2} R_3, S_3 \rightarrow \dots$$
<p>Everything else in the field is a refinement of this loop. What makes it hard is that the agent never sees the rules of the environment, its actions change the future data it will see, and the reward for a good decision may arrive many steps later. These three facts — unknown dynamics, closed feedback loop, delayed credit — are what separate reinforcement learning (RL) from the rest of machine learning.</p>

<h3>State, action, reward, policy, value</h3>
<ul>
<li><strong>State</strong> $s \in \mathcal{S}$: a summary of the situation sufficient for choosing an action. "Sufficient" is the Markov property, defined below.</li>
<li><strong>Action</strong> $a \in \mathcal{A}$: the choice available. Actions may be discrete (left, right, stop) or continuous (a joint torque, a bid price).</li>
<li><strong>Reward</strong> $r \in \mathbb{R}$: a scalar signal received after acting. It defines the task: everything the agent is asked to do is encoded here, and nothing else.</li>
<li><strong>Policy</strong> $\pi(a \mid s)$: the agent's behaviour — a distribution over actions given a state. A deterministic policy is written $a = \pi(s)$. The policy is the object being learned.</li>
<li><strong>Return</strong> $G_t$: the total reward collected from step $t$ onwards, usually discounted.</li>
<li><strong>Value</strong> $V^\pi(s)$: the expected return starting from $s$ and then following $\pi$. The action-value $Q^\pi(s,a)$ is the same but conditioned on taking $a$ first. Values are what make credit assignment tractable: instead of guessing which of fifty past actions earned today's reward, the agent compares predicted values.</li>
<li><strong>Model</strong>: the environment's transition and reward functions, if the agent has them. Having a model enables planning; not having one forces sampling.</li>
</ul>
<div class="callout tip"><p class="c-title">Intuition</p><p>Reward is what the agent gets, value is what the agent expects. Learning is the process of making value estimates match observed returns, and acting well follows automatically once the values are accurate: pick the action with the highest value.</p></div>

<h3>The Markov decision process</h3>
<p>The standard formalism is the Markov decision process (MDP), a tuple $\langle \mathcal{S}, \mathcal{A}, p, r, \gamma \rangle$:</p>
<ul>
<li>$\mathcal{S}$ — the set of states (finite in the tabular case, or a continuous feature space);</li>
<li>$\mathcal{A}$ — the set of actions (may depend on the state, $\mathcal{A}(s)$);</li>
<li>$p(s',r \mid s,a)$ — the transition probability: the chance of landing in $s'$ with reward $r$ after taking $a$ in $s$;</li>
<li>$r(s,a) = \mathbb{E}[R_{t+1} \mid S_t=s, A_t=a]$ — the expected immediate reward, or the full reward distribution inside $p$;</li>
<li>$\gamma \in [0,1)$ — the discount factor.</li>
</ul>
<p>The <strong>Markov property</strong> is the assumption that $p(s',r\mid s,a)$ depends only on the current state and action, not on the history that produced them. It is what lets the agent plan with a small state rather than a growing memory, and it is a modelling choice: if the state does not record enough, the process is only partially observable and the MDP formalism must be replaced by a POMDP.</p>
<p>The <strong>discount factor</strong> $\gamma$ has three roles: it keeps the infinite sum finite (the return is bounded by $R_{\max}/(1-\gamma)$), it encodes urgency or interest, and it acts as a horizon of roughly $1/(1-\gamma)$ steps. With $\gamma = 0.9$ the effective horizon is about 10 steps; with $\gamma = 0.99$ it is about 100; with $\gamma = 1$ the sum diverges for continuing tasks and must be handled with an average-reward formulation.</p>

<h3>Return and discounted return</h3>
<p>The undiscounted return from time $t$ is $G_t = R_{t+1} + R_{t+2} + \dots$; the discounted return is</p>
$$G_t = R_{t+1} + \gamma R_{t+2} + \gamma^2 R_{t+3} + \dots = \sum_{k=0}^{\infty} \gamma^k R_{t+k+1}$$
<p>The recursion $G_t = R_{t+1} + \gamma G_{t+1}$ is the single most used identity in the field, because it converts a sum over an unbounded future into a one-step relationship — which is exactly what an update rule needs.</p>

<h3>The Bellman equations</h3>
<p>Taking expectations of that recursion gives the <strong>Bellman expectation equation</strong> for a fixed policy:</p>
$$V^\pi(s) = \sum_{a} \pi(a\mid s) \sum_{s',r} p(s',r\mid s,a)\Big[ r + \gamma V^\pi(s') \Big]$$
<p>and the <strong>Bellman optimality equation</strong>, which characterises the best possible value function:</p>
$$V^*(s) = \max_{a} \sum_{s',r} p(s',r\mid s,a)\Big[ r + \gamma V^*(s') \Big]$$
<p>The only difference is $\max_a$ in place of the average over the policy, and that single change is what makes the optimality equation nonlinear — the reason dynamic programming needs iteration instead of one linear solve. Both equations say the same thing in words: the value of a state is the immediate reward plus the discounted value of where you end up.</p>

<h3>Exploration versus exploitation, and credit assignment</h3>
<p><strong>Exploration vs exploitation</strong> is the tension between taking the action that currently looks best (exploitation) and trying other actions to learn whether they are better (exploration). Pure exploitation locks in early mistakes; pure exploration never uses what has been learned. Every practical algorithm has a mechanism for this: $\epsilon$-greedy, optimistic initialisation, softmax/Boltzmann action selection, count-based bonuses, or entropy regularisation.</p>
<p><strong>Credit assignment</strong> is the question of which earlier action deserves the blame or credit for a reward received now. It has a temporal aspect (the reward may be 200 steps after the action) and a structural aspect (many actions were taken by other agents or were irrelevant). Value functions solve it by propagating information backwards one step at a time through the Bellman recursion; eligibility traces and $n$-step returns speed up that propagation.</p>

<h3>Differences from supervised learning</h3>
<table class="tbl"><thead><tr><th>Aspect</th><th>Supervised learning</th><th>Reinforcement learning</th></tr></thead><tbody>
<tr><td>Training data</td><td>Fixed i.i.d. sample, given in advance</td><td>Generated by the agent's own actions, sequentially correlated</td></tr>
<tr><td>Feedback</td><td>Instructive: the correct answer for every input</td><td>Evaluative: a scalar reward, no statement of what should have been done</td></tr>
<tr><td>Delay</td><td>Immediate, per example</td><td>May be many steps later</td></tr>
<tr><td>Data distribution</td><td>Stationary, fixed by the dataset</td><td>Non-stationary: the policy changes the distribution it trains on</td></tr>
<tr><td>Objective</td><td>Minimise expected loss on unseen inputs</td><td>Maximise expected cumulative reward over a trajectory</td></tr>
<tr><td>Error attribution</td><td>Direct: the label says what was wrong</td><td>Indirect: must be inferred from returns and values</td></tr>
<tr><td>Evaluation</td><td>Holdout set</td><td>Rollouts under the learned policy, multiple seeds</td></tr>
<tr><td>Typical failure</td><td>Overfitting</td><td>Instability, local optima in behaviour, reward hacking</td></tr>
</tbody></table>

<h3>Applications</h3>
<ul>
<li><strong>Games.</strong> Backgammon, Go, chess and video-game play are the canonical testbeds, because the environment is a simulator with a clean reward and unlimited experience.</li>
<li><strong>Robotics.</strong> Locomotion, grasping and manipulation, where the policy is learned in simulation and transferred, or learned on hardware with safety constraints.</li>
<li><strong>Recommendation and advertising.</strong> Choosing what to show a user is a sequential decision problem: the reward is engagement, the state is user context, and the exploration question is which new item to try.</li>
<li><strong>Resource control.</strong> Data-centre cooling, battery and HVAC scheduling, network routing, and traffic-signal control, where the reward is a cost per unit time and the dynamics are smooth but unknown.</li>
<li><strong>Operations research and finance.</strong> Inventory replenishment, dynamic pricing, portfolio rebalancing under transaction costs.</li>
<li><strong>Scientific control.</strong> Tuning experimental apparatus, plasma control in tokamaks, and molecule design where each "action" is an experiment.</li>
</ul>

<h2>Mathematical Foundation</h2>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$S_t, A_t, R_t$</td><td>state, action and reward at time $t$</td></tr>
<tr><td>$\mathcal{S}, \mathcal{A}$</td><td>state and action spaces</td></tr>
<tr><td>$p(s',r\mid s,a)$</td><td>transition probability (dynamics)</td></tr>
<tr><td>$\pi(a\mid s)$</td><td>policy: probability of $a$ in $s$</td></tr>
<tr><td>$\gamma$</td><td>discount factor, $0 \le \gamma < 1$</td></tr>
<tr><td>$G_t$</td><td>return from step $t$</td></tr>
<tr><td>$V^\pi, Q^\pi$</td><td>state value and action value under $\pi$</td></tr>
<tr><td>$V^*, Q^*$</td><td>optimal state and action values</td></tr>
</tbody></table>

<p><strong>Return.</strong></p>
$$G_t=\sum_{k=0}^{T-t-1}\gamma^{k}R_{t+k+1}\quad(\text{episodic}), \qquad G_t=\sum_{k=0}^{\infty}\gamma^{k}R_{t+k+1}\quad(\text{continuing})$$
<p>Boundedness: if $|R| \le R_{\max}$ then $|G_t| \le R_{\max}\sum_k \gamma^k = R_{\max}/(1-\gamma)$, finite for $\gamma<1$.</p>

<p><strong>Recursion.</strong></p>
$$G_t=R_{t+1}+\gamma G_{t+1}$$

<p><strong>State value and action value.</strong></p>
$$V^\pi(s)=\mathbb{E}_\pi[G_t\mid S_t=s], \qquad Q^\pi(s,a)=\mathbb{E}_\pi[G_t\mid S_t=s, A_t=a]$$
<p>and the two are linked by $V^\pi(s)=\sum_a \pi(a\mid s)Q^\pi(s,a)$.</p>

<p><strong>Bellman expectation equations.</strong></p>
$$V^\pi(s)=\sum_{a}\pi(a\mid s)\sum_{s',r}p(s',r\mid s,a)\big[r+\gamma V^\pi(s')\big]$$
$$Q^\pi(s,a)=\sum_{s',r}p(s',r\mid s,a)\Big[r+\gamma\sum_{a'}\pi(a'\mid s')Q^\pi(s',a')\Big]$$

<p><strong>Bellman optimality equations.</strong></p>
$$V^*(s)=\max_{a}\sum_{s',r}p(s',r\mid s,a)\big[r+\gamma V^*(s')\big]$$
$$Q^*(s,a)=\sum_{s',r}p(s',r\mid s,a)\Big[r+\gamma\max_{a'}Q^*(s',a')\Big]$$
<p>and the optimal policy is greedy in $Q^*$: $\pi^*(s)=\arg\max_a Q^*(s,a)$.</p>

<p><strong>Derivation of the expectation equation.</strong> Start from the definition and substitute the recursion:</p>
$$\begin{aligned}
V^\pi(s) &= \mathbb{E}_\pi\big[R_{t+1}+\gamma G_{t+1}\,\big|\,S_t=s\big]\\
&= \sum_a \pi(a\mid s)\sum_{s',r}p(s',r\mid s,a)\Big[\,r+\gamma\,\mathbb{E}_\pi[G_{t+1}\mid S_{t+1}=s']\,\Big]\\
&= \sum_a \pi(a\mid s)\sum_{s',r}p(s',r\mid s,a)\big[r+\gamma V^\pi(s')\big]
\end{aligned}$$
<p>The first step uses linearity of expectation, the second the Markov property — the inner expectation depends on the history only through $S_{t+1}=s'$ — and the third is the definition of $V^\pi(s')$.</p>

<p><strong>Why the optimality equation is a fixed point.</strong> Define the Bellman optimality operator $T$ on value functions by $(TV)(s)=\max_a\sum_{s',r}p(s',r\mid s,a)[r+\gamma V(s')]$. $T$ is a $\gamma$-contraction in the max norm: for any $U, V$, $\lVert TU-TV\rVert_\infty \le \gamma \lVert U-V\rVert_\infty$, because the max is non-expansive and the only other factor is $\gamma$. By the Banach fixed-point theorem $T$ has a unique fixed point, which is $V^*$, and value iteration $V_{k+1}=TV_k$ converges to it geometrically at rate $\gamma$. This is the theoretical reason RL algorithms converge at all, and the reason a $\gamma$ near 1 makes them slow.</p>

<p><strong>Assumptions.</strong> The Markov property; a bounded reward; $\gamma<1$ for continuing tasks; and, for the tabular guarantees, that every state–action pair is visited infinitely often. Violating the last one (poor exploration) breaks convergence in practice, which is why exploration is a first-class part of every algorithm rather than an afterthought.</p>

<h2>Algorithm and Working</h2>
<p>The generic template shared by almost every RL method:</p>
<div class="steps"><ol>
<li>Observe $S_0$; initialise value estimates or policy parameters.</li>
<li>Choose $A_t$ from the current policy, with some exploration.</li>
<li>Execute $A_t$; observe $R_{t+1}$ and $S_{t+1}$.</li>
<li>Update the value estimate, the policy, or a model, using the observed transition.</li>
<li>If the episode ended, reset; otherwise set $t \leftarrow t+1$ and go to step 2.</li>
</ol></div>
<pre><code class="lang-text">procedure GENERIC_RL(env, episodes):
    initialise V (or Q, or policy parameters theta)
    for each episode:
        S <- env.reset()
        while S is not terminal:
            A <- select_action(S)            # policy + exploration
            R, S_next, done <- env.step(A)
            UPDATE(S, A, R, S_next, done)    # value or policy update
            S <- S_next
    return learned policy</code></pre>
<p><strong>Two evaluation modes.</strong> During <em>training</em> the agent must explore, so its behaviour policy differs from the target policy it is trying to learn; this is the on-policy/off-policy distinction of the next topic. During <em>evaluation</em> the agent acts greedily and the only randomness is the environment's, which is why evaluation must average over many episodes and seeds.</p>
<p><strong>Complexity.</strong> Tabular methods cost $O(|\mathcal{S}||\mathcal{A}|)$ memory and $O(1)$ per update, with total cost $O(\text{episodes} \times \text{steps})$. Function-approximation methods cost $O(\text{parameters})$ per update but need many more samples. The real cost is always sample count: the number of environment interactions, not arithmetic, is the bottleneck.</p>
<p><strong>Hyperparameters.</strong> $\gamma$ sets the horizon; the learning rate sets how fast estimates move; the exploration schedule sets the exploration/exploitation balance over time; the episode or batch length sets how much variance each update sees. Of these, $\gamma$ and the exploration schedule change behaviour most.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<p><strong>Advantages</strong></p>
<ul>
<li>Optimises the actual objective (cumulative reward) rather than a proxy, so it can beat human-designed heuristics on sequential problems.</li>
<li>Needs no labelled data — only a simulator or an environment that returns rewards.</li>
<li>Handles delayed consequences and long horizons, which bandits and one-step predictors cannot.</li>
<li>Adapts to non-stationary environments when learning continues online.</li>
<li>Can discover strategies that no human designer wrote down, which is valuable in control and games.</li>
</ul>
<p><strong>Disadvantages and limitations</strong></p>
<ul>
<li>Sample-hungry: millions of interactions are routine, which is often the binding constraint in real deployments.</li>
<li>High variance and instability; results depend strongly on seeds, hyperparameters and reward scaling.</li>
<li>Sensitive to reward design — a misspecified reward produces the wrong behaviour, exploited with great efficiency (reward hacking).</li>
<li>Exploration is unsafe in real systems: trying a bad action on a production recommender or a robot can cause real damage.</li>
<li>Simulator bias: a policy trained in simulation may fail on hardware (the reality gap).</li>
<li>Hard to debug and to certify; there is no analogue of a confusion matrix, and no guarantee that a trained policy is safe outside its training distribution.</li>
<li>Offline evaluation is genuinely difficult, because the data was collected by a different policy.</li>
</ul>
<p><strong>When to use RL, and when not to.</strong> Use RL when the decision is sequential, the objective is a cumulative reward, and you can afford a simulator or a safe exploration budget. Do not use it when a supervised model suffices (if you have labelled examples of the right action, that is a supervised problem), when the decision is one-shot (that is a contextual bandit, and simpler methods will do), or when the cost of a bad action during learning is unacceptable and no simulator exists.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — discounted return and the effect of gamma</p>
<p><strong>Given.</strong> A 5-step episode with rewards $R_1=0$, $R_2=0$, $R_3=1$, $R_4=0$, $R_5=2$, then termination.</p>
<p><strong>Find.</strong> $G_0$ for $\gamma=0.9$, $\gamma=0.5$ and $\gamma=0.99$, and the effective horizon in each case.</p>
<p><strong>Formula.</strong> $G_0=\sum_{k=0}^{4}\gamma^{k}R_{k+1}$, effective horizon $\approx 1/(1-\gamma)$.</p>
<p><strong>Step 1 — $\gamma=0.9$.</strong> Powers: $\gamma^0=1$, $\gamma^1=0.9$, $\gamma^2=0.81$, $\gamma^3=0.729$, $\gamma^4=0.6561$. Weighted rewards: $0, 0, 0.81\times1=0.81$, $0, 0.6561\times2=1.3122$. Sum $=0.81+1.3122=2.1222$.</p>
<p><strong>Step 2 — $\gamma=0.5$.</strong> Powers: $1, 0.5, 0.25, 0.125, 0.0625$. Weighted: $0,0,0.25,0,0.125$. Sum $=0.375$.</p>
<p><strong>Step 3 — $\gamma=0.99$.</strong> Powers: $1, 0.99, 0.9801, 0.970299, 0.96059601$. Weighted: $0,0,0.9801,0,1.92119202$. Sum $=2.90129202\approx2.9013$.</p>
<p><strong>Step 4 — horizons.</strong> $1/(1-0.9)=10$; $1/(1-0.5)=2$; $1/(1-0.99)=100$.</p>
<p><strong>Answer.</strong> $G_0=2.1222$ at $\gamma=0.9$, $0.375$ at $\gamma=0.5$, $2.9013$ at $\gamma=0.99$. The reward at step 5 contributes $1.31$ at $\gamma=0.9$ but only $0.125$ at $\gamma=0.5$: a small $\gamma$ makes the agent myopic, a large one makes distant rewards matter almost as much as near ones.</p>
<p class="p-note"><strong>Common mistake.</strong> Starting the discount at $\gamma^1$ for $R_{t+1}$. The immediate reward is undiscounted, so the exponent for $R_{t+k+1}$ is $k$, which is $0$ for the first reward.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — policy evaluation with the Bellman expectation equation</p>
<p><strong>Given.</strong> A three-state chain: $S_1$, $S_2$ and a terminal state $S_3$. Policy $\pi$: in $S_1$ the agent stays in $S_1$ with probability $0.5$ and moves to $S_2$ with probability $0.5$, reward $0$ either way; in $S_2$ it always moves to $S_3$ and receives reward $1$; $S_3$ is terminal with $V(S_3)=0$. Discount $\gamma=0.9$.</p>
<p><strong>Find.</strong> $V^\pi(S_1)$ and $V^\pi(S_2)$.</p>
<p><strong>Formula.</strong> $V^\pi(s)=\sum_a \pi(a\mid s)\sum_{s'} p(s'\mid s,a)[r+\gamma V^\pi(s')]$.</p>
<p><strong>Step 1 — $S_2$.</strong> Only one action, deterministic: $V^\pi(S_2)=1+0.9\times V(S_3)=1+0.9\times 0=1.0$.</p>
<p><strong>Step 2 — $S_1$, set up the equation.</strong> $V^\pi(S_1)=0.5\,[0+0.9\,V^\pi(S_1)] + 0.5\,[0+0.9\,V^\pi(S_2)]$.</p>
<p><strong>Step 3 — substitute $V^\pi(S_2)=1$.</strong> $V=0.45V + 0.5\times 0.9 = 0.45V+0.45$.</p>
<p><strong>Step 4 — solve.</strong> $V-0.45V=0.45$, so $0.55V=0.45$ and $V=0.45/0.55=0.8182$.</p>
<p><strong>Step 5 — check by iteration.</strong> Start $V=0$: after one sweep $V_1=0.45$; after two, $0.45(0.45)+0.45=0.6525$; after three, $0.45(0.6525)+0.45=0.7436$; after four, $0.7846$; the sequence increases towards $0.8182$, which is the geometric convergence predicted by the contraction factor $\gamma\times 0.5=0.45$.</p>
<p><strong>Answer.</strong> $V^\pi(S_2)=1.0$ and $V^\pi(S_1)=0.8182$. The value at $S_1$ is below $1$ because half the time the agent wastes a step by staying put.</p>
<p class="p-note"><strong>Common mistake.</strong> Forgetting that $V^\pi(S_1)$ appears on both sides. When the policy can return to the same state the equation is implicit and must be solved, not evaluated once.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — optimal action by the Bellman optimality equation, and epsilon-greedy expectation</p>
<p><strong>Given.</strong> (a) A state $s$ with two actions, $\gamma=0.9$, both leading to terminal states: action $a_1$ gives reward $1$ with certainty; action $a_2$ gives reward $5$ with probability $0.9$ and reward $-10$ with probability $0.1$. (b) A later state where the estimated $Q$-values are $10$, $8$ and $3$ for three actions, with $\epsilon=0.1$.</p>
<p><strong>Find.</strong> (a) The optimal action by the Bellman optimality equation. (b) The expected value of the $\epsilon$-greedy policy and the probability of choosing the greedy action.</p>
<p><strong>Formula.</strong> $Q^*(s,a)=\sum_{s',r}p(s',r\mid s,a)[r+\gamma V^*(s')]$ with $V^*=0$ at terminals; $\mathbb{E}_{\epsilon\text{-greedy}}[Q]=(1-\epsilon)\max_a Q(a)+\epsilon\,\overline{Q}$.</p>
<p><strong>Step 1 — $a_1$.</strong> $Q(s,a_1)=1+0.9\times 0=1.0$.</p>
<p><strong>Step 2 — $a_2$.</strong> $Q(s,a_2)=0.9(5)+0.1(-10)=4.5-1.0=3.5$.</p>
<p><strong>Step 3 — choose.</strong> $\arg\max = a_2$, since $3.5>1.0$. Note that $a_2$ is chosen even though it is sometimes much worse: the optimality equation maximises expectation, not worst case.</p>
<p><strong>Step 4 — epsilon-greedy expectation.</strong> With $\epsilon=0.1$ and three actions, the greedy action is taken with probability $1-\epsilon+\epsilon/3 = 0.9+0.0333=0.9333$, and each other action with probability $\epsilon/3=0.0333$. Check: $0.9333+2(0.0333)=1.000$ ✓.</p>
<p><strong>Step 5 — expected value.</strong> $(1-0.1)\times 10 + 0.1\times\frac{10+8+3}{3}=9+0.1\times 7=9.7$. Equivalently $0.9333(10)+0.0333(8)+0.0333(3)=9.333+0.267+0.100=9.700$ ✓.</p>
<p><strong>Answer.</strong> (a) $a_2$ with $Q^*=3.5$ against $1.0$. (b) The $\epsilon$-greedy policy chooses the best action $93.3\%$ of the time and has expected value $9.70$, which is $0.30$ below the greedy value of $10$ — the explicit price of exploration.</p>
<p class="p-note"><strong>Common mistake.</strong> Assuming $\epsilon$-greedy picks a non-greedy action with probability $\epsilon$ overall. It explores with probability $\epsilon$ <em>in total</em>, so each of the other $|\mathcal{A}|-1$ actions gets $\epsilon/(|\mathcal{A}|-1)$, and the greedy action keeps $1-\epsilon+\epsilon/|\mathcal{A}|$.</p>
</div>

<h2>Python Implementation</h2>
<p>Imports: <code>numpy</code>, <code>pandas</code>, <code>matplotlib</code>. The from-scratch block implements policy evaluation by iterative application of the Bellman expectation equation, which is the numerical content of Problem 2.</p>
<pre><code class="lang-python">import numpy as np
import pandas as pd

# Chain MDP: states 0, 1 (S1, S2) and state 2 = terminal
gamma = 0.9
# transitions[s][a] = list of (probability, next_state, reward)
transitions = {
    0: {0: [(0.5, 0, 0.0), (0.5, 1, 0.0)]},   # stay or move on
    1: {0: [(1.0, 2, 1.0)]},                  # always reach terminal with reward 1
    2: {},
}
policy = {0: {0: 1.0}, 1: {0: 1.0}}           # deterministic in this example

def policy_evaluation(transitions, policy, gamma, theta=1e-10):
    V = {s: 0.0 for s in transitions}
    sweep = 0
    while True:
        delta = 0.0
        sweep += 1
        for s in transitions:
            if not transitions[s]:
                continue
            v_old = V[s]
            v_new = 0.0
            for a, pi_a in policy[s].items():
                inner = sum(p * (r + gamma * V[s2]) for p, s2, r in transitions[s][a])
                v_new += pi_a * inner
            V[s] = v_new
            delta = max(delta, abs(v_new - v_old))
        print(f"sweep {sweep:2d}: V = { {k: round(v, 4) for k, v in V.items()} }  delta = {delta:.2e}")
        if delta &lt; theta:
            break
    return V

V = policy_evaluation(transitions, policy, gamma)
print("V(S1) =", round(V[0], 4), " V(S2) =", round(V[1], 4))</code></pre>
<p>The inner <code>sum(p * (r + gamma * V[s2]) ...)</code> is exactly $r+\gamma V(s')$ averaged over the transition distribution, and the outer loop over <code>policy[s]</code> averages over actions with $\pi(a\mid s)$ — together they are one application of the Bellman expectation operator. Expected output: the printed sweeps rise $0.4500 \rightarrow 0.6525 \rightarrow 0.7436 \rightarrow 0.7846 \rightarrow \dots$ and settle at <code>V(S1) = 0.8182</code>, <code>V(S2) = 1.0</code>, matching the closed-form solution $0.45/0.55$. The convergence is geometric with ratio $0.45$, so each sweep shrinks the error by more than half — the contraction property made visible.</p>

<p>For a library implementation, Gymnasium (the maintained successor to OpenAI Gym) supplies the environments; the value iteration below uses its dynamics API. <code>pip install gymnasium</code> is required, and the code falls back to a hand-specified transition table if the package is absent.</p>
<pre><code class="lang-python">import numpy as np

# Try a Gymnasium environment; otherwise use an explicit 2-state MDP.
try:
    import gymnasium as gym
    env = gym.make("FrozenLake-v1", is_slippery=True)
    nS, nA = env.observation_space.n, env.action_space.n
    P = env.unwrapped.P                     # P[s][a] = [(prob, s2, reward, done), ...]
    print("FrozenLake:", nS, "states,", nA, "actions")
except Exception as exc:
    print("gymnasium unavailable, using the chain MDP:", exc)
    nS, nA = 2, 2
    P = {0: {0: [(1.0, 0, 0.0, False)], 1: [(1.0, 1, 0.0, False)]},
         1: {0: [(1.0, 0, 0.0, False)], 1: [(1.0, 1, 1.0, True)]}}

gamma = 0.9
V = np.zeros(nS)
for it in range(1000):
    delta = 0.0
    for s in range(nS):
        q = []
        for a in range(nA):
            q.append(sum(p * (r + gamma * (0.0 if d else V[s2])) for p, s2, r, d in P[s][a]))
        best = max(q)
        delta = max(delta, abs(best - V[s]))
        V[s] = best
    if delta &lt; 1e-10:
        break
print("sweeps:", it + 1)
print("V*:", np.round(V, 4))</code></pre>
<p>This is value iteration: <code>best = max(q)</code> replaces the policy average with a max, which is the Bellman <em>optimality</em> operator, and the loop is guaranteed to converge because that operator is a $\gamma$-contraction. With FrozenLake the reward is $1$ on reaching the goal and $0$ otherwise, so $V^*$ is the discounted probability of reaching the goal from each square under the best policy; expect most squares near the start to have small values and the squares adjacent to the goal to be largest. If the package is missing, the fallback chain prints $V^* = [0.9, 1.0]$, which you can verify by hand: from state 1, action 1 gives $1+\gamma\cdot 0=1$.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Aspect</th><th>Supervised learning</th><th>Unsupervised learning</th><th>Reinforcement learning</th></tr></thead><tbody>
<tr><td>Signal</td><td>Labels</td><td>None (structure only)</td><td>Scalar reward, delayed</td></tr>
<tr><td>Data source</td><td>Fixed dataset</td><td>Fixed dataset</td><td>Agent-generated, sequential</td></tr>
<tr><td>Objective</td><td>Predict the label</td><td>Describe the structure</td><td>Maximise cumulative reward</td></tr>
<tr><td>Feedback loop</td><td>Open</td><td>Open</td><td>Closed: actions change future data</td></tr>
<tr><td>Evaluation</td><td>Holdout accuracy</td><td>Internal criteria, inspection</td><td>Rollouts, multiple seeds</td></tr>
<tr><td>Cost driver</td><td>Labels</td><td>Computation</td><td>Environment interactions</td></tr>
</tbody></table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q1. State the Markov property.</strong> The next state and reward depend only on the current state and action, not on the earlier history: $p(s',r\mid s,a)$ is a complete description.</p>
<p><strong>Q2. Why do we discount?</strong> To keep the return finite on continuing tasks, to encode urgency, and because the future is less certain — the effective horizon is about $1/(1-\gamma)$.</p>
<p><strong>Q3. What is the difference between $V$ and $Q$?</strong> $V^\pi(s)$ is the expected return after being in $s$ and following $\pi$; $Q^\pi(s,a)$ additionally conditions on taking action $a$ first, which makes it directly usable for choosing actions without a model.</p>
<p><strong>Q4. Why is the Bellman optimality equation nonlinear?</strong> Because of the $\max_a$ operator, which is not a linear function of the value function; consequently it is solved by iteration rather than by a linear system.</p>
<p><strong>Q5. Give an example of the exploration–exploitation trade-off in a recommender.</strong> Showing the item with the highest estimated engagement exploits current knowledge; showing a rarely-shown item explores whether it is better, at the cost of some immediate engagement.</p>
<h3>Long-answer questions (outline)</h3>
<p><strong>Q6. Derive the Bellman expectation equation and explain each step.</strong> Outline: definition of $V^\pi$; the return recursion; linearity of expectation; the Markov property applied to the inner expectation; substitution of $V^\pi(s')$; then a worked numeric evaluation on the chain MDP.</p>
<p><strong>Q7. Contrast RL with supervised learning, and say why the differences matter in practice.</strong> Outline: the table above; the consequence of correlated data for variance and for validation; the consequence of a closed loop for distribution shift; the consequence of delayed reward for credit assignment; the consequence for evaluation methodology.</p>
<h3>Derivation-based questions</h3>
<p><strong>Q8. Show that the Bellman optimality operator is a $\gamma$-contraction.</strong> Write $\lvert TV(s)-TU(s)\rvert \le \max_a \lvert \sum p(\cdot)[\gamma(V-U)]\rvert \le \gamma\lVert V-U\rVert_\infty$ using the non-expansiveness of max and of the expectation, then take the max over $s$; conclude unique fixed point by Banach.</p>
<p><strong>Q9. Prove $V^\pi(s)=\sum_a\pi(a\mid s)Q^\pi(s,a)$.</strong> Condition the expectation defining $V^\pi$ on the action taken at $s$, using the law of total expectation.</p>
<h3>Common misconceptions</h3>
<ul>
<li>"RL needs a reward for every step." Rewards may be sparse; the algorithm propagates them through value estimates.</li>
<li>"The reward is the objective, so more reward is always better." The reward is a proxy written by a designer; agents optimise it literally, including its mistakes.</li>
<li>"Discounting is only a numerical trick." It changes the optimal policy, because it changes the trade-off between near and far rewards.</li>
<li>"An MDP means the environment is deterministic." It means the state is sufficient; transitions can still be stochastic.</li>
<li>"Policy evaluation and value iteration are the same." Evaluation averages over the policy; iteration maximises over actions.</li>
</ul>
`,
  quiz: [
    {
      q: "Which assumption makes a state a sufficient summary for planning?",
      options: ["The reward is bounded", "The Markov property: transitions depend only on the current state and action", "The action space is discrete", "The discount factor is below 1"],
      answer: 1,
      explain: "The Markov property is what allows $p(s',r\\mid s,a)$ to describe the future without the history. Bounded rewards and discounting are separate technical conditions, and discrete actions are not required.",
      level: "basic"
    },
    {
      q: "What does a discount factor of $\\gamma=0.9$ imply about the effective horizon?",
      options: ["About 1 step", "About 9 steps", "About 10 steps", "Infinite"],
      answer: 2,
      explain: "The effective horizon is roughly $1/(1-\\gamma)=1/0.1=10$ steps. With $\\gamma=0.99$ it would be about 100, and only $\\gamma=1$ gives an unbounded sum.",
      level: "basic"
    },
    {
      q: "The difference between $V^\\pi$ and $Q^\\pi$ is that",
      options: ["$V$ is for optimal policies and $Q$ for fixed policies", "$Q$ conditions on taking a specific action first, $V$ does not", "$V$ is discounted and $Q$ is not", "$Q$ requires a model and $V$ does not"],
      answer: 1,
      explain: "$V^\\pi(s)$ averages over actions according to the policy, while $Q^\\pi(s,a)$ conditions on action $a$ first. Both are defined for any policy, both are discounted, and neither requires a model — though $V$ alone needs one to choose an action.",
      level: "basic"
    },
    {
      q: "Why is the Bellman optimality equation solved by iteration rather than by solving a linear system?",
      options: ["Because the state space is infinite", "Because of the max operator, which makes the equation nonlinear", "Because the reward is random", "Because the discount factor is below 1"],
      answer: 1,
      explain: "The Bellman expectation equation is linear in $V$ for a fixed policy and can be solved directly, but replacing the policy average by $\\max_a$ makes the optimality equation nonlinear, so value iteration is used instead.",
      level: "intermediate"
    },
    {
      q: "A policy takes action $a_1$ with probability $0.7$ and $a_2$ with probability $0.3$; $Q(s,a_1)=10$ and $Q(s,a_2)=4$. What is $V^\\pi(s)$?",
      options: ["$10$", "$7$", "$8.2$", "$4$"],
      answer: 2,
      explain: "$V^\\pi(s)=\\sum_a\\pi(a\\mid s)Q^\\pi(s,a)=0.7(10)+0.3(4)=7+1.2=8.2$. The value of 10 would be the optimal value $V^*(s)$, which uses the greedy action instead of the policy average.",
      level: "intermediate"
    },
    {
      q: "Which statement about credit assignment is correct?",
      options: ["It is solved by giving a reward at every step", "It is the problem of attributing a delayed reward to the earlier actions responsible", "It only arises in supervised learning", "It means assigning equal reward to all actions"],
      answer: 1,
      explain: "Credit assignment is about which past decisions earned a reward that arrived later. Value functions propagate the information backwards one step at a time through the Bellman recursion.",
      level: "intermediate"
    },
    {
      q: "Why does reinforcement learning need exploration, unlike ordinary supervised training?",
      options: ["Because the reward is always sparse", "Because the agent only observes outcomes of the actions it actually tries", "Because the discount factor is below 1", "Because the policy is stochastic by definition"],
      answer: 1,
      explain: "Data is generated by the agent's own choices, so an action never tried is never evaluated. In supervised learning every labelled example is given regardless of what the model would have predicted.",
      level: "basic"
    }
  ],
  formulas: [
    { name: "Discounted return", tex: "G_t=\\sum_{k=0}^{\\infty}\\gamma^{k}R_{t+k+1}=R_{t+1}+\\gamma G_{t+1}", vars: "R = reward, \\gamma = discount factor in [0,1)", when: "The objective of every RL algorithm; bounded by $R_{\\max}/(1-\\gamma)$.", topic: "m5-01" },
    { name: "Bellman expectation equation", tex: "V^\\pi(s)=\\sum_{a}\\pi(a\\mid s)\\sum_{s',r}p(s',r\\mid s,a)\\big[r+\\gamma V^\\pi(s')\\big]", vars: "\\pi = policy, p = transition probabilities, r = reward", when: "Policy evaluation: linear in V for a fixed policy, so it can be solved or iterated.", topic: "m5-01" },
    { name: "Bellman optimality equation", tex: "V^*(s)=\\max_{a}\\sum_{s',r}p(s',r\\mid s,a)\\big[r+\\gamma V^*(s')\\big]", vars: "V^* = optimal state value", when: "Basis of value iteration and of Q-learning; nonlinear because of the max.", topic: "m5-01" },
    { name: "Optimal action value", tex: "Q^*(s,a)=\\sum_{s',r}p(s',r\\mid s,a)\\Big[r+\\gamma\\max_{a'}Q^*(s',a')\\Big]", vars: "Q^* = optimal action value, a' = next action", when: "Gives the greedy optimal policy $\\pi^*(s)=\\arg\\max_a Q^*(s,a)$ without a model.", topic: "m5-01" },
    { name: "Effective horizon", tex: "H_{\\mathrm{eff}}\\approx\\frac{1}{1-\\gamma}", vars: "\\gamma = discount factor", when: "Choosing gamma: 0.9 gives about 10 steps, 0.99 about 100, 0.999 about 1000.", topic: "m5-01" }
  ]
},
{
  id: "m5-02",
  module: 5,
  moduleTitle: "Reinforcement Learning",
  title: "Types of Reinforcement Learning",
  subtitle: "Model-free and model-based, value and policy methods, on- and off-policy",
  order: 6,
  summary: "Model-free vs model-based, value vs policy vs actor-critic, on- vs off-policy: the Q-learning and SARSA updates derived and traced by hand.",
  tags: ["q-learning", "sarsa", "policy gradient", "actor-critic", "dqn", "ppo"],
  viz: "rl-grid",
  body: String.raw`<p class="lead">Every reinforcement learning algorithm answers three questions: does it learn a model, does it learn values or a policy, and does it learn from its own actions or from someone else's. This topic maps those axes, derives the Q-learning and SARSA updates, and works a full Q-learning episode trace by hand.</p>

<h2>Conceptual Foundation</h2>

<h3>Axis 1: model-free versus model-based</h3>
<p>A <strong>model-based</strong> method learns or is given $p(s',r\mid s,a)$ — or a one-step predictor of next state and reward — and then plans with it, either by solving the Bellman equations (dynamic programming, value iteration) or by simulating imagined trajectories (Dyna, Monte Carlo tree search, learned-model RL). A <strong>model-free</strong> method never represents the dynamics; it improves behaviour directly from sampled transitions. The trade-off is sample efficiency against asymptotic quality: a model lets one real transition be reused many times in planning, which is why model-based methods often learn from far fewer interactions, but model error biases the plan, and in high-dimensional state spaces learning a good model is itself hard. Dyna is the canonical hybrid: it does one real update and then several imagined updates from a learned model, reusing each real sample $n$ times.</p>

<h3>Axis 2: value-based, policy-based, actor–critic</h3>
<p><strong>Value-based</strong> methods learn $Q(s,a)$ or $V(s)$ and derive the policy implicitly by acting greedily. Q-learning and SARSA are the tabular archetypes; DQN is the deep one. They are indirect — the policy is a by-product — and they handle discrete action sets naturally but continuous ones poorly, since a greedy step requires a maximisation over actions.</p>
<p><strong>Policy-based</strong> methods parameterise the policy $\pi_\theta(a\mid s)$ and adjust $\theta$ by gradient ascent on expected return. They handle continuous and stochastic action spaces directly, can represent mixed strategies that value-based greedy policies cannot, and have smoother convergence, at the cost of higher variance and of discarding the value function's ability to reuse information.</p>
<p><strong>Actor–critic</strong> methods keep both: an <em>actor</em> $\pi_\theta$ chooses actions and a <em>critic</em> $V_w$ or $Q_w$ evaluates them, and the critic's estimate replaces the high-variance return in the actor's gradient. A2C, PPO and DDPG are all actor–critic.</p>

<h3>Axis 3: on-policy versus off-policy</h3>
<p>An <strong>on-policy</strong> method evaluates and improves the same policy it is using to act. SARSA, REINFORCE, A2C and PPO are on-policy. An <strong>off-policy</strong> method learns about a target policy while behaving according to a different one — typically an exploratory behaviour policy. Q-learning and DQN are off-policy. Off-policy learning can reuse old data (experience replay) and learn from demonstrations or logs, which makes it far more sample-efficient; on-policy learning is usually more stable because the data always matches the policy being improved.</p>

<h3>Axis 4: tabular versus function approximation</h3>
<p><strong>Tabular</strong> methods store one number per state or state–action pair. They are exact, easy to analyse, and converge under stated conditions, but they cannot generalise: a state never visited has no value. <strong>Function approximation</strong> replaces the table with $\hat{V}_w(s)$ or $\hat{Q}_w(s,a)$ — linear features, a neural network, a decision tree — so experience in one state informs similar states. The price is that the convergence guarantees weaken (the deadly triad of function approximation, bootstrapping and off-policy data can diverge) and that hyperparameters now include architecture and optimiser settings.</p>

<h3>The Q-learning update, derived</h3>
<p>Start from the Bellman optimality equation for action values:</p>
$$Q^*(s,a)=\sum_{s',r}p(s',r\mid s,a)\Big[r+\gamma\max_{a'}Q^*(s',a')\Big]=\mathbb{E}\Big[R_{t+1}+\gamma\max_{a'}Q^*(S_{t+1},a')\,\Big|\,S_t=s,A_t=a\Big]$$
<p>This says $Q^*$ is the fixed point of an expectation. We cannot compute the expectation, but we can sample it: after observing one transition $(s,a,r,s')$ we get the unbiased sample target $r+\gamma\max_{a'}Q(s',a')$. Replacing the full expectation by a single sample and the equality by a small move towards that sample gives the <strong>tabular Q-learning update</strong>:</p>
$$Q(s,a)\leftarrow Q(s,a)+\alpha\Big[\underbrace{r+\gamma\max_{a'}Q(s',a')}_{\text{TD target}}-\underbrace{Q(s,a)}_{\text{current estimate}}\Big]$$
<p>The bracketed quantity is the <strong>temporal-difference (TD) error</strong> $\delta$. The update is stochastic approximation of the Bellman optimality operator: with a decaying learning rate and every pair visited infinitely often, $Q\to Q^*$ with probability one. The $\max$ makes it off-policy, because the target does not depend on which action the behaviour policy actually takes next.</p>
<p><strong>Acting:</strong> the behaviour policy is usually $\epsilon$-greedy,</p>
$$\pi(a\mid s)=\begin{cases}1-\epsilon+\epsilon/|\mathcal{A}| & a=\arg\max_{a'}Q(s,a')\\ \epsilon/|\mathcal{A}| & \text{otherwise}\end{cases}$$
<p>which explores with total probability $\epsilon$ and exploits otherwise. $\epsilon$ is annealed over training, large at the start and small later.</p>

<h3>SARSA and the difference from Q-learning</h3>
<p>SARSA takes its name from the quintuple $(s,a,r,s',a')$ it uses. It applies the same TD idea to the Bellman <em>expectation</em> equation for the policy actually being followed:</p>
$$Q(s,a)\leftarrow Q(s,a)+\alpha\big[r+\gamma\,Q(s',a')-Q(s,a)\big]$$
<p>where $a'$ is the action the behaviour policy really selects in $s'$ — including when that action is an exploratory one. The consequence is behavioural, not cosmetic: Q-learning learns the value of the optimal policy regardless of how it behaves, so it will happily learn that walking beside a cliff is optimal while occasionally falling off during exploration; SARSA learns the value of the $\epsilon$-greedy policy it is actually running, so it accounts for the chance of an exploratory slip and learns a safer path. This is the standard cliff-walking contrast: on-policy SARSA prefers the safe route, off-policy Q-learning prefers the optimal-but-risky one.</p>

<h3>Policy gradient and REINFORCE</h3>
<p>Policy gradient methods differentiate the objective $J(\theta)=\mathbb{E}_{\pi_\theta}[G_0]$ directly. The policy gradient theorem gives</p>
$$\nabla_\theta J(\theta)=\mathbb{E}_{\pi_\theta}\Big[\sum_t \nabla_\theta\log\pi_\theta(A_t\mid S_t)\,Q^{\pi_\theta}(S_t,A_t)\Big]$$
<p>which is remarkable because the gradient does not require differentiating the environment's dynamics — only the policy's log-probability. <strong>REINFORCE</strong> replaces $Q^{\pi_\theta}(S_t,A_t)$ with a single sampled return $G_t$:</p>
$$\theta\leftarrow\theta+\alpha\,G_t\,\nabla_\theta\log\pi_\theta(A_t\mid S_t)$$
<p>It is unbiased but very high variance, since $G_t$ is one noisy sample of a long random sum; subtracting a baseline $b(s)$ (typically $V(s)$) does not change the expectation but greatly reduces variance, giving $\theta\leftarrow\theta+\alpha(G_t-b(S_t))\nabla_\theta\log\pi_\theta(A_t\mid S_t)$.</p>

<h3>Deep variants, at a conceptual level</h3>
<ul>
<li><strong>DQN</strong> (deep Q-network) is Q-learning with a neural network $Q_w(s,a)$ and two stabilising devices: a <em>target network</em> whose weights are frozen and updated only periodically, so the regression target does not move with every gradient step, and <em>experience replay</em>, a buffer of past transitions sampled uniformly to break the correlation between consecutive samples. It is trained by minimising $(r+\gamma\max_{a'}Q_{w^-}(s',a')-Q_w(s,a))^2$.</li>
<li><strong>A2C</strong> (advantage actor–critic) runs many environments in parallel, uses the critic to compute an advantage estimate (a $k$-step return minus the critic's value), and updates a shared actor and critic with the averaged gradient. The parallelism decorrelates the data in place of a replay buffer.</li>
<li><strong>PPO</strong> (proximal policy optimisation) is an on-policy actor–critic that constrains how far each update moves the policy, using a clipped ratio objective so that a single batch of data can be reused for several epochs without the policy running away. It is popular because it is comparatively robust to hyperparameters.</li>
<li><strong>DDPG</strong> (deep deterministic policy gradient) is an off-policy actor–critic for continuous actions: the actor outputs a deterministic action, the critic evaluates it, and a replay buffer plus target networks provide stability. It is the deterministic counterpart of the stochastic policy-gradient family.</li>
</ul>
<div class="callout warn"><p class="c-title">Pitfall</p><p>These algorithms differ in stability, sample cost and tuning burden, but no single one dominates. Claims that one is "best" depend on the benchmark, the reward scaling and the compute budget, and published comparisons rarely transfer cleanly to a new problem.</p></div>

<h3>Applications</h3>
<p>Q-learning and SARSA remain the default choice for small tabular control problems: elevator scheduling, inventory policies, grid navigation, and teaching. DQN-style agents are used where the action set is discrete and a simulator exists. Policy-gradient and actor–critic methods dominate continuous control (robotics, HVAC and data-centre cooling, drone flight) and are the standard tools in large language model fine-tuning from human feedback, where the "action" is a token and the reward is a learned preference score.</p>

<h2>Mathematical Foundation</h2>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$\alpha$</td><td>learning rate (step size), $0<\alpha\le1$</td></tr>
<tr><td>$\gamma$</td><td>discount factor</td></tr>
<tr><td>$\epsilon$</td><td>exploration probability in $\epsilon$-greedy</td></tr>
<tr><td>$\delta$</td><td>TD error, the bracketed correction term</td></tr>
<tr><td>$\theta$, $w$</td><td>policy parameters, value-function parameters</td></tr>
<tr><td>$G_t$</td><td>sampled return from step $t$</td></tr>
</tbody></table>

<p><strong>Q-learning.</strong></p>
$$Q(s,a)\leftarrow Q(s,a)+\alpha\big[r+\gamma\max_{a'}Q(s',a')-Q(s,a)\big]$$
<p><strong>SARSA.</strong></p>
$$Q(s,a)\leftarrow Q(s,a)+\alpha\big[r+\gamma Q(s',a')-Q(s,a)\big],\quad a'\sim\pi(\cdot\mid s')$$
<p><strong>$\epsilon$-greedy behaviour.</strong></p>
$$\pi(a\mid s)=(1-\epsilon)\,\mathbb{1}\big[a=\arg\max_{a'}Q(s,a')\big]+\frac{\epsilon}{|\mathcal{A}|}$$
<p><strong>REINFORCE.</strong></p>
$$\theta\leftarrow\theta+\alpha\,G_t\,\nabla_\theta\log\pi_\theta(A_t\mid S_t)$$
<p><strong>DQN loss.</strong></p>
$$L(w)=\mathbb{E}_{(s,a,r,s')\sim\mathcal{D}}\Big[\big(r+\gamma\max_{a'}Q_{w^-}(s',a')-Q_w(s,a)\big)^2\Big]$$
<p><strong>Actor–critic gradient.</strong></p>
$$\theta\leftarrow\theta+\alpha_\theta\,\delta_t\,\nabla_\theta\log\pi_\theta(A_t\mid S_t),\qquad \delta_t=r+\gamma V_w(S_{t+1})-V_w(S_t)$$

<p><strong>Derivation of the Q-learning update from the Bellman optimality equation.</strong> Write the optimality equation as a fixed-point condition and subtract the current estimate:</p>
$$\begin{aligned}
Q^*(s,a) &= \mathbb{E}\big[R_{t+1}+\gamma\max_{a'}Q^*(S_{t+1},a')\big]\\
Q^*(s,a)-Q(s,a) &= \mathbb{E}\big[R_{t+1}+\gamma\max_{a'}Q^*(S_{t+1},a')\big]-Q(s,a)\\
&\approx \underbrace{r+\gamma\max_{a'}Q(s',a')}_{\text{one-sample target}}-\;Q(s,a)\;=\;\delta
\end{aligned}$$
<p>The second line is exact algebra; the third replaces the expectation by one sampled transition and $Q^*$ by the current estimate $Q$. Moving a fraction $\alpha$ of the way along $\delta$ gives the update. Three things are worth naming: the expectation becomes a sample (Monte Carlo), $Q^*$ becomes $Q$ (bootstrapping), and the full step becomes a fraction $\alpha$ (stochastic approximation). Every TD method is a different combination of those three substitutions.</p>

<p><strong>Conditions for convergence (tabular).</strong> Every pair visited infinitely often, $\sum_t\alpha_t=\infty$, $\sum_t\alpha_t^2<\infty$, rewards bounded, $\gamma<1$. SARSA converges to the value of the $\epsilon$-greedy policy under the same conditions; Q-learning converges to $Q^*$ even though it is off-policy.</p>

<h2>Algorithm and Working</h2>
<pre><code class="lang-text">procedure Q_LEARNING(env, alpha, gamma, epsilon, episodes):
    initialise Q(s,a) for all s, a   (often 0)
    for each episode:
        S <- env.reset()
        repeat:
            A <- epsilon_greedy(Q, S, epsilon)
            R, S_next, done <- env.step(A)
            best_next <- 0 if done else max over a' of Q(S_next, a')
            Q(S,A) <- Q(S,A) + alpha * (R + gamma * best_next - Q(S,A))
            S <- S_next
        until done

procedure SARSA(env, alpha, gamma, epsilon, episodes):
    initialise Q(s,a)
    for each episode:
        S <- env.reset()
        A <- epsilon_greedy(Q, S, epsilon)
        repeat:
            R, S_next, done <- env.step(A)
            A_next <- epsilon_greedy(Q, S_next, epsilon)
            target <- R if done else R + gamma * Q(S_next, A_next)
            Q(S,A) <- Q(S,A) + alpha * (target - Q(S,A))
            S, A <- S_next, A_next
        until done</code></pre>
<p><strong>Training versus deployment.</strong> Training uses $\epsilon>0$ and a decaying learning rate; deployment uses $\epsilon=0$ and freezes $Q$. The learned artefact is the $Q$ table (or the network weights), and the deployed policy is $\arg\max_a Q(s,a)$.</p>
<p><strong>Complexity.</strong> Tabular: $O(|\mathcal{S}||\mathcal{A}|)$ memory, $O(1)$ per update, and the sample cost is the number of steps until convergence, which grows with the state space and with $1/(1-\gamma)$. Deep: $O(|\text{params}|)$ memory and one forward and backward pass per update, with sample cost typically far larger than the arithmetic cost.</p>
<p><strong>Hyperparameters.</strong> $\alpha$ trades stability against speed; with a function approximator it must be small. $\gamma$ sets the horizon and interacts with reward scale. $\epsilon$ and its decay schedule determine whether the agent finds the good actions at all. Replay-buffer size, target-network update period and batch size are the extra knobs for DQN.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<p><strong>Advantages</strong></p>
<ul>
<li>Q-learning needs no model and converges to the optimal action values in the tabular case, which makes it the reference algorithm for small problems.</li>
<li>Off-policy methods reuse old data, so replay and offline learning are possible.</li>
<li>Policy-gradient methods handle continuous and high-dimensional action spaces where a greedy maximisation is infeasible.</li>
<li>Actor–critic combines the low variance of a critic with the direct policy representation of an actor.</li>
<li>All variants are online: they can keep improving as the environment changes.</li>
</ul>
<p><strong>Disadvantages and limitations</strong></p>
<ul>
<li>Tabular methods do not generalise and become infeasible beyond a few million state–action pairs.</li>
<li>Off-policy bootstrapping with function approximation can diverge (the deadly triad); DQN's target network and replay are engineering mitigations, not proofs.</li>
<li>On-policy methods throw data away after each update, which is expensive in real-world interactions.</li>
<li>Policy-gradient estimators are high variance; baselines and advantage estimation are necessary, not optional.</li>
<li>Q-learning's $\max$ operator overestimates values when the estimates are noisy, because the maximum of noisy numbers is biased upwards.</li>
<li>All methods are sensitive to reward scale and to the exploration schedule, and all are hard to evaluate honestly (next topic).</li>
</ul>
<p><strong>When to use which.</strong> Small discrete problem, simulator available, correctness matters: tabular Q-learning or SARSA. Large discrete action space with a simulator: DQN-style off-policy deep value learning. Continuous control: DDPG or a policy-gradient/actor–critic method. Need robustness and a simple implementation: PPO. Need to learn from logged data without new interaction: off-policy methods, with care.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — the Q-learning update in one step</p>
<p><strong>Given.</strong> A transition $(s,a,r,s')$ with $r=1$, and current estimates $Q(s,a)=0.4$, $Q(s',a_1)=0.6$, $Q(s',a_2)=0.2$. Parameters $\alpha=0.5$, $\gamma=0.5$.</p>
<p><strong>Find.</strong> The TD error and the new $Q(s,a)$.</p>
<p><strong>Formula.</strong> $\delta=r+\gamma\max_{a'}Q(s',a')-Q(s,a)$; $Q\leftarrow Q+\alpha\delta$.</p>
<p><strong>Step 1.</strong> $\max_{a'}Q(s',a')=\max(0.6,0.2)=0.6$.</p>
<p><strong>Step 2.</strong> TD target $=1+0.5\times0.6=1+0.30=1.30$.</p>
<p><strong>Step 3.</strong> TD error $\delta=1.30-0.40=0.90$.</p>
<p><strong>Step 4.</strong> Update: $Q(s,a)=0.40+0.5\times0.90=0.40+0.45=0.85$.</p>
<p><strong>Answer.</strong> $\delta=0.90$ and $Q(s,a)=0.85$. The estimate moved halfway from $0.40$ to the target $1.30$, exactly as $\alpha=0.5$ prescribes.</p>
<p class="p-note"><strong>Common mistake.</strong> Using $Q(s',a')$ for the action actually taken instead of the maximum. That is SARSA, not Q-learning — the two coincide only when the behaviour policy happens to be greedy in $s'$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — three episodes of Q-learning on a three-state gridworld</p>
<p><strong>Given.</strong> A line of three cells: $S_1$ — $S_2$ — $S_3$, where $S_3$ is the absorbing goal. Actions: $R$ (right) and $L$ (left). From $S_1$, $L$ hits a wall and stays in $S_1$ with reward $0$; $R$ moves to $S_2$ with reward $0$. From $S_2$, $L$ returns to $S_1$ with reward $0$; $R$ enters the goal $S_3$ with reward $+1$ and the episode ends. All $Q$ start at $0$; $\alpha=0.5$, $\gamma=0.5$. Trajectories: episode 1 = $S_1\!\to\!S_2$ (R), $S_2\!\to\!S_1$ (L, exploratory), $S_1\!\to\!S_2$ (R), $S_2\!\to\!S_3$ (R); episodes 2 and 3 = $S_1\!\to\!S_2$ (R), $S_2\!\to\!S_3$ (R).</p>
<p><strong>Find.</strong> Every update with its arithmetic, and the final $Q$ table.</p>
<p><strong>Formula.</strong> $Q(s,a)\leftarrow Q(s,a)+\alpha\big[r+\gamma\max_{a'}Q(s',a')-Q(s,a)\big]$.</p>
<p><strong>Step 1 — episode 1, move 1.</strong> $(S_1,R,r=0\to S_2)$: target $=0+0.5\max(Q(S_2,L),Q(S_2,R))=0+0.5(0,0)=0$. $Q(S_1,R)=0+0.5(0-0)=0$.</p>
<p><strong>Step 2 — episode 1, move 2 (exploration).</strong> $(S_2,L,r=0\to S_1)$: target $=0+0.5\max(Q(S_1,L),Q(S_1,R))=0+0.5(0,0)=0$. $Q(S_2,L)=0+0.5(0-0)=0$.</p>
<p><strong>Step 3 — episode 1, move 3.</strong> $(S_1,R,r=0\to S_2)$: still target $0$, so $Q(S_1,R)$ stays $0$.</p>
<p><strong>Step 4 — episode 1, move 4 (terminal).</strong> $(S_2,R,r=1\to S_3)$: $S_3$ is absorbing so the bootstrap term is $0$. Target $=1+0.5\times0=1$. $Q(S_2,R)=0+0.5(1-0)=0.5$.</p>
<p><strong>Step 5 — episode 2, move 1.</strong> $(S_1,R,r=0\to S_2)$: target $=0+0.5\max(0,0.5)=0.25$. $Q(S_1,R)=0+0.5(0.25-0)=0.125$.</p>
<p><strong>Step 6 — episode 2, move 2.</strong> $(S_2,R,r=1\to S_3)$: target $=1$. $Q(S_2,R)=0.5+0.5(1-0.5)=0.5+0.25=0.75$.</p>
<p><strong>Step 7 — episode 3, move 1.</strong> $(S_1,R,r=0\to S_2)$: target $=0+0.5\times0.75=0.375$. $Q(S_1,R)=0.125+0.5(0.375-0.125)=0.125+0.125=0.250$.</p>
<p><strong>Step 8 — episode 3, move 2.</strong> $(S_2,R,r=1\to S_3)$: $Q(S_2,R)=0.75+0.5(1-0.75)=0.75+0.125=0.875$.</p>
<p><strong>Answer.</strong> $Q(S_1,R)=0.25$, $Q(S_1,L)=0$, $Q(S_2,R)=0.875$, $Q(S_2,L)=0$. Both continue to rise towards their fixed points $Q^*(S_2,R)=1$ and $Q^*(S_1,R)=0+\gamma\max Q^*(S_2,\cdot)=0.5$; after three episodes they are at $87.5\%$ and $50\%$ of those limits. The greedy policy is already optimal: go right in both states.</p>
<p class="p-note"><strong>Common mistake.</strong> Bootstrapping from the terminal state. Once the episode ends there is no future, so the target is just $r$; using $\max_{a'}Q(S_3,a')$ would invent value that does not exist. Also note the learning rate: with $\alpha=0.5$ each update halves the distance to the target, which is why three episodes are enough to move $Q(S_2,R)$ from $0$ to $0.875$.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — the same trajectory under SARSA, and why the answers differ</p>
<p><strong>Given.</strong> The same gridworld, $\alpha=0.5$, $\gamma=0.5$, starting from the $Q$ table after episode 1 of Problem 2 ($Q(S_2,R)=0.5$, everything else $0$). In episode 2 the agent follows the same path as before but the exploratory policy selects $L$ at $S_2$ after the first move: trajectory $S_1\!\to\!S_2$ (R), then $S_2\!\to\!S_1$ (L), then $S_1\!\to\!S_2$ (R), then $S_2\!\to\!S_3$ (R).</p>
<p><strong>Find.</strong> The first update of the episode under SARSA and under Q-learning, and the explanation of the gap.</p>
<p><strong>Formula.</strong> SARSA: $Q(s,a)\leftarrow Q(s,a)+\alpha[r+\gamma Q(s',a')-Q(s,a)]$ with $a'$ the action actually taken. Q-learning: the same with $\max_{a'}Q(s',a')$.</p>
<p><strong>Step 1 — the state after the first move.</strong> The agent is in $S_2$ and the next action actually taken is $L$.</p>
<p><strong>Step 2 — SARSA target.</strong> $0+0.5\times Q(S_2,L)=0+0.5\times0=0$. Update: $Q(S_1,R)=0+0.5(0-0)=0$.</p>
<p><strong>Step 3 — Q-learning target.</strong> $0+0.5\max(Q(S_2,L),Q(S_2,R))=0+0.5\max(0,0.5)=0.25$. Update: $Q(S_1,R)=0+0.5(0.25-0)=0.125$.</p>
<p><strong>Step 4 — interpret the gap.</strong> SARSA evaluated the policy it is running, which wandered left, so it assigned no credit to moving right from $S_1$. Q-learning evaluated the greedy policy, which would have gone right, so it credited the move. After many episodes the two tables separate in exactly this way: Q-learning's $Q(S_1,R)$ approaches $0.5$, SARSA's stays lower because it prices in the probability of an exploratory detour.</p>
<p><strong>Answer.</strong> SARSA leaves $Q(S_1,R)=0$; Q-learning sets it to $0.125$. The difference is $0.125$ on this single step, and it is the entire on-policy/off-policy distinction expressed as one number.</p>
<p class="p-note"><strong>Common mistake.</strong> Believing SARSA is "Q-learning with a bug". Both are correct algorithms for different objectives — SARSA converges to the value of the $\epsilon$-greedy policy, Q-learning to the optimal value — and on a cliff-walking task the difference is the whole point.</p>
</div>

<h2>Python Implementation</h2>
<p>Imports: <code>numpy</code>, <code>pandas</code>, <code>matplotlib</code> (optional, for the learning curve). The from-scratch Q-learning loop below runs on the three-state gridworld of Problem 2 and prints the table it converges to.</p>
<pre><code class="lang-python">import numpy as np
import pandas as pd

# Gridworld: states 0,1,2 ; state 2 is the absorbing goal
N_STATES, N_ACTIONS = 3, 2          # 0 = left, 1 = right
GOAL = 2

def step(s, a):
    """Return (next_state, reward, done)."""
    if s == GOAL:
        return GOAL, 0.0, True
    if a == 1:                       # right
        ns = s + 1
        return ns, (1.0 if ns == GOAL else 0.0), ns == GOAL
    return max(s - 1, 0), 0.0, False  # left, wall at state 0

def q_learning(episodes=200, alpha=0.5, gamma=0.5, eps=0.1, seed=0):
    rng = np.random.default_rng(seed)
    Q = np.zeros((N_STATES, N_ACTIONS))
    returns = []
    for ep in range(episodes):
        s, done, total = 0, False, 0.0
        while not done:
            if rng.random() &lt; eps:
                a = int(rng.integers(N_ACTIONS))
            else:
                a = int(np.argmax(Q[s]))
            ns, r, done = step(s, a)
            best_next = 0.0 if done else Q[ns].max()
            Q[s, a] += alpha * (r + gamma * best_next - Q[s, a])
            s, total = ns, total + r
        returns.append(total)
    return Q, np.array(returns)

Q, returns = q_learning()
print(pd.DataFrame(Q, columns=["Q(s,left)", "Q(s,right)"],
                   index=["S1", "S2", "S3"]).round(3))
print("policy:", [["left", "right"][int(np.argmax(Q[s]))] for s in range(N_STATES - 1)])
print("mean return, first 20 episodes:", returns[:20].mean())
print("mean return, last 20 episodes: ", returns[-20:].mean())</code></pre>
<p><code>best_next = 0.0 if done else Q[ns].max()</code> is the terminal handling that Problem 2 stresses: no bootstrap after the episode ends. <code>Q[s, a] += alpha * (r + gamma * best_next - Q[s, a])</code> is the update in one line, and the <code>rng.random() &lt; eps</code> branch is the $\epsilon$-greedy rule. Expect the table to converge to approximately <code>Q(S1,right) = 0.5</code>, <code>Q(S2,right) = 1.0</code>, <code>Q(S2,left) = 0.25</code> and <code>Q(S1,left) = 0.25</code>, so the printed policy is <code>right, right</code>. Two of those numbers deserve comment. The left actions are worth $0.25$, not $0$, because neither ends the episode: moving left from $S_2$ returns to $S_1$, from where the goal is still reachable, so the action is worth $\gamma\times0.5=0.25$; and moving left from $S_1$ hits the wall and stays in $S_1$, which also leaves the goal reachable, so it inherits the same $0.25$. On this easy world the printed mean return is already $1.000$ in both the first and the last twenty episodes, because a single episode is enough to make the greedy action correct — which is exactly the point of the next topic: an easy task hides learning, and the numbers here differ between seeds only in the digits after the decimal point.</p>

<p>For a comparison run of SARSA on the same world, only two lines change — the target uses the action that is actually selected next:</p>
<pre><code class="lang-python">import numpy as np

N_STATES, N_ACTIONS, GOAL = 3, 2, 2

def step(s, a):
    if s == GOAL:
        return GOAL, 0.0, True
    if a == 1:
        ns = s + 1
        return ns, (1.0 if ns == GOAL else 0.0), ns == GOAL
    return max(s - 1, 0), 0.0, False

def sarsa(episodes=200, alpha=0.5, gamma=0.5, eps=0.1, seed=0):
    rng = np.random.default_rng(seed)
    Q = np.zeros((3, 2))
    for _ in range(episodes):
        s = 0
        a = int(rng.integers(2)) if rng.random() &lt; eps else int(np.argmax(Q[s]))
        done = False
        while not done:
            ns, r, done = step(s, a)
            a_next = (int(rng.integers(2)) if rng.random() &lt; eps
                      else int(np.argmax(Q[ns])))
            target = r if done else r + gamma * Q[ns, a_next]
            Q[s, a] += alpha * (target - Q[s, a])
            s, a = ns, a_next
    return Q

print(np.round(sarsa(), 3))</code></pre>
<p>The single structural difference is <code>Q[ns, a_next]</code> in place of <code>Q[ns].max()</code>: SARSA uses the value of the action it will really take, Q-learning the value of the best action. Running both on this small world gives the same greedy policy, because there is no cliff to avoid, but the tables differ in the off-path entries: SARSA settles near $Q(S_2,\text{left})=0.14$ where Q-learning gives $0.25$, because SARSA prices the action against the exploratory policy it is actually running. On a cliff-walking grid that same difference shows up in the greedy policy itself — SARSA typically takes the longer, safer path while Q-learning hugs the edge.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Algorithm</th><th>Model?</th><th>Learns</th><th>On/off-policy</th><th>Action space</th><th>Notes</th></tr></thead><tbody>
<tr><td>Dynamic programming / value iteration</td><td>Model-based</td><td>$V^*$ or $Q^*$</td><td>Not applicable</td><td>Discrete</td><td>Exact, needs the transition model</td></tr>
<tr><td>Q-learning</td><td>Model-free</td><td>$Q^*$</td><td>Off-policy</td><td>Discrete</td><td>Simple, converges in the tabular case</td></tr>
<tr><td>SARSA</td><td>Model-free</td><td>$Q^\pi$ for the running policy</td><td>On-policy</td><td>Discrete</td><td>Safer under exploration</td></tr>
<tr><td>REINFORCE</td><td>Model-free</td><td>$\pi_\theta$</td><td>On-policy</td><td>Discrete or continuous</td><td>Unbiased, high variance</td></tr>
<tr><td>DQN</td><td>Model-free</td><td>$Q_w$</td><td>Off-policy</td><td>Discrete</td><td>Replay + target network</td></tr>
<tr><td>A2C</td><td>Model-free</td><td>$\pi_\theta$ and $V_w$</td><td>On-policy</td><td>Both</td><td>Parallel environments</td></tr>
<tr><td>PPO</td><td>Model-free</td><td>$\pi_\theta$ and $V_w$</td><td>On-policy</td><td>Both</td><td>Clipped updates, robust default</td></tr>
<tr><td>DDPG</td><td>Model-free</td><td>Deterministic $\pi_\theta$ and $Q_w$</td><td>Off-policy</td><td>Continuous</td><td>Replay + target networks</td></tr>
</tbody></table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q1. Give the Q-learning and SARSA update rules and state the one-symbol difference.</strong> Q-learning uses $\gamma\max_{a'}Q(s',a')$; SARSA uses $\gamma Q(s',a')$ with $a'$ the action actually taken. The difference is $\max$ versus a sampled action.</p>
<p><strong>Q2. Which is on-policy and which is off-policy?</strong> SARSA is on-policy (it evaluates the behaviour policy); Q-learning is off-policy (it evaluates the greedy policy while behaving $\epsilon$-greedily).</p>
<p><strong>Q3. Why does DQN need a target network?</strong> Because the regression target $r+\gamma\max_{a'}Q_w(s',a')$ depends on the same weights being updated; freezing a copy for a while keeps the target approximately stationary and stabilises training.</p>
<p><strong>Q4. What is the advantage function?</strong> $A^\pi(s,a)=Q^\pi(s,a)-V^\pi(s)$: how much better action $a$ is than the policy's average behaviour in $s$. Actor–critic methods use it as a low-variance multiplier in the policy gradient.</p>
<p><strong>Q5. Why can policy-gradient methods handle continuous actions when Q-learning cannot?</strong> The greedy step needs $\arg\max_a Q(s,a)$, which is a hard optimisation over a continuous set; a policy network simply outputs the action.</p>
<h3>Long-answer questions (outline)</h3>
<p><strong>Q6. Derive the Q-learning update from the Bellman optimality equation and explain the three approximations involved.</strong> Outline: write the fixed-point equation; subtract the current estimate; replace the expectation by a sample; replace $Q^*$ by $Q$; take a step of size $\alpha$; name the three substitutions (sampling, bootstrapping, stochastic approximation); state the convergence conditions.</p>
<p><strong>Q7. Compare Q-learning, SARSA and REINFORCE on the four axes of this topic.</strong> Outline: model use, what is learned, on/off-policy, tabular versus function approximation; then sample efficiency, variance, stability and the kind of action space each suits; finish with a recommendation for a small discrete problem and for a continuous control problem.</p>
<h3>Derivation-based question</h3>
<p><strong>Q8. Show that subtracting a baseline does not bias the REINFORCE gradient.</strong> Write the baseline term $b(s)\nabla_\theta\log\pi_\theta(a\mid s)$ and use $\mathbb{E}_{a\sim\pi_\theta}[\nabla_\theta\log\pi_\theta(a\mid s)]=\nabla_\theta\sum_a\pi_\theta(a\mid s)=\nabla_\theta 1=0$.</p>
<h3>Common misconceptions</h3>
<ul>
<li>"SARSA is an approximation to Q-learning." They optimise different objectives; neither is a special case of the other.</li>
<li>"Off-policy means no exploration is needed." It means exploration does not bias the target, but without exploration some pairs are never visited and their values stay wrong.</li>
<li>"Deep RL removed the need for tabular methods." Tabular methods remain the correct tool for small problems and the reference for checking implementations.</li>
<li>"A larger learning rate learns faster." Past a point it makes the estimates oscillate or diverge.</li>
<li>"Q-learning always finds the optimal policy." Only in the tabular case with sufficient exploration; with function approximation the guarantees fail.</li>
</ul>
`,
  quiz: [
    {
      q: "What is the single formal difference between the Q-learning and SARSA updates?",
      options: ["Q-learning uses $\\max_{a'}Q(s',a')$; SARSA uses $Q(s',a')$ for the action actually taken", "SARSA uses a discount factor and Q-learning does not", "Q-learning needs a model and SARSA does not", "SARSA updates every state, Q-learning only the visited one"],
      answer: 0,
      explain: "Both are TD updates of the same form; the target differs. Q-learning bootstraps from the best next action, SARSA from the action the behaviour policy really chose — which is why one is off-policy and the other on-policy.",
      level: "basic"
    },
    {
      q: "Which algorithm is off-policy?",
      options: ["SARSA", "REINFORCE", "Q-learning", "A2C"],
      answer: 2,
      explain: "Q-learning learns about the greedy policy while behaving epsilon-greedily, so it is off-policy. SARSA, REINFORCE, A2C and PPO all evaluate the policy they use to act.",
      level: "basic"
    },
    {
      q: "Why does DQN keep a separate target network?",
      options: ["To double the number of parameters", "To keep the regression target approximately fixed while the online network is updated", "To explore the environment more", "To remove the need for a replay buffer"],
      answer: 1,
      explain: "The TD target depends on the weights being trained; freezing a copy and updating it periodically stops the target from chasing the estimate, which stabilises training. Replay and the target network are complementary, not alternatives.",
      level: "intermediate"
    },
    {
      q: "In epsilon-greedy selection over three actions with $\\epsilon=0.1$, the greedy action is chosen with probability",
      options: ["$0.900$", "$0.933$", "$0.967$", "$1.000$"],
      answer: 1,
      explain: "$1-\\epsilon+\\epsilon/|\\mathcal{A}|=0.9+0.1/3=0.9333$. Exploration happens with total probability 0.1, split over all three actions, so the greedy action also receives a share of it.",
      level: "intermediate"
    },
    {
      q: "REINFORCE updates the policy parameters using",
      options: ["the TD error at each step", "$G_t\\,\\nabla_\\theta\\log\\pi_\\theta(A_t\\mid S_t)$", "the gradient of the Bellman residual only", "a target network"],
      answer: 1,
      explain: "REINFORCE is a Monte Carlo policy gradient: it multiplies the sampled return by the score function of the policy. It is unbiased but high variance, which is why baselines and actor-critic critics are used in practice.",
      level: "intermediate"
    },
    {
      q: "Why can policy-gradient methods handle continuous actions more naturally than tabular Q-learning?",
      options: ["They do not need a reward signal", "A policy network outputs the action directly, whereas a greedy step needs a hard maximisation over a continuous set", "They always converge faster", "They do not need exploration"],
      answer: 1,
      explain: "Extracting a policy from Q requires $\\arg\\max_a Q(s,a)$, an optimisation at every step; a policy network sidesteps it. Policy-gradient methods still need rewards and still need exploration.",
      level: "advanced"
    },
    {
      q: "In a tabular gridworld with $\\alpha=0.5$, $\\gamma=0.5$ and all $Q=0$, a transition gives $r=1$ and reaches the terminal state. What is $Q(s,a)$ after the update?",
      options: ["$0.5$", "$1.0$", "$0.25$", "$0.75$"],
      answer: 0,
      explain: "The target is $r+\\gamma\\cdot0=1$ because the state is terminal, so $Q=0+0.5(1-0)=0.5$. Bootstrapping from the terminal state would invent value that does not exist.",
      level: "intermediate"
    }
  ],
  formulas: [
    { name: "Q-learning update", tex: "Q(s,a)\\leftarrow Q(s,a)+\\alpha\\big[r+\\gamma\\max_{a'}Q(s',a')-Q(s,a)\\big]", vars: "\\alpha = learning rate, \\gamma = discount, r = reward, s' = next state", when: "Off-policy tabular control; converges to $Q^*$ with decaying step sizes and sufficient exploration.", topic: "m5-02" },
    { name: "SARSA update", tex: "Q(s,a)\\leftarrow Q(s,a)+\\alpha\\big[r+\\gamma Q(s',a')-Q(s,a)\\big],\\quad a'\\sim\\pi(\\cdot\\mid s')", vars: "a' = the action actually selected in s'", when: "On-policy control; learns the value of the epsilon-greedy policy actually being run, so it is safer near cliffs.", topic: "m5-02" },
    { name: "Epsilon-greedy policy", tex: "\\pi(a\\mid s)=(1-\\epsilon)\\,\\mathbb{1}\\big[a=\\arg\\max_{a'}Q(s,a')\\big]+\\frac{\\epsilon}{|\\mathcal{A}|}", vars: "\\epsilon = exploration probability, |\\mathcal{A}| = number of actions", when: "The standard behaviour policy during training; epsilon is annealed from high to low.", topic: "m5-02" },
    { name: "REINFORCE gradient", tex: "\\theta\\leftarrow\\theta+\\alpha\\,G_t\\,\\nabla_\\theta\\log\\pi_\\theta(A_t\\mid S_t)", vars: "\\theta = policy parameters, G_t = sampled return", when: "Monte Carlo policy gradient; unbiased but high variance, so a baseline is usually subtracted.", topic: "m5-02" },
    { name: "DQN loss", tex: "L(w)=\\mathbb{E}_{(s,a,r,s')\\sim\\mathcal{D}}\\Big[\\big(r+\\gamma\\max_{a'}Q_{w^-}(s',a')-Q_w(s,a)\\big)^2\\Big]", vars: "w = online weights, w^- = frozen target weights, \\mathcal{D} = replay buffer", when: "Deep off-policy value learning; target network and replay are what make it stable.", topic: "m5-02" },
    { name: "Actor-critic advantage update", tex: "\\theta\\leftarrow\\theta+\\alpha_\\theta\\,\\delta_t\\,\\nabla_\\theta\\log\\pi_\\theta(A_t\\mid S_t),\\qquad \\delta_t=r+\\gamma V_w(S_{t+1})-V_w(S_t)", vars: "\\delta_t = TD error used as the advantage estimate, V_w = critic", when: "A2C and PPO style updates: the critic supplies a low-variance multiplier for the actor's gradient.", topic: "m5-02" }
  ]
},
{
  id: "m5-03",
  module: 5,
  moduleTitle: "Reinforcement Learning",
  title: "Reinforcement Learning Evaluation Metrics",
  subtitle: "Return, regret, sample efficiency and honest reporting across seeds",
  order: 7,
  summary: "Return, average reward, regret, sample efficiency and importance sampling, plus the seeds-and-intervals discipline that makes an RL result credible.",
  tags: ["evaluation", "regret", "importance sampling", "confidence interval", "seeds"],
  viz: null,
  body: String.raw`<p class="lead">In reinforcement learning the numbers you report are produced by a policy you trained, on an environment that may itself be random, from a run that started at a particular seed. This topic defines the metrics, and the reporting discipline that stops a lucky run from looking like a result.</p>

<h2>Conceptual Foundation</h2>

<h3>Why evaluation is the hard part</h3>
<p>In supervised learning the test set is fixed before training starts. In RL there is no test set: performance is measured by running the policy, and the policy is what changed. Three sources of noise then combine. The <em>environment</em> is stochastic (a slippery gridworld, a randomly generated customer). The <em>policy</em> is stochastic during training because of exploration. The <em>learning process</em> is stochastic because of random initialisation, replay sampling and tie-breaking. A single learning curve is therefore one draw from a distribution of curves, and the difference between two algorithms measured on one seed each is mostly noise.</p>
<p>There is a second trap: the metric can be gamed by the evaluation protocol rather than by the agent. Reporting the best checkpoint seen during training, or the best of several seeds, or the maximum over a smoothing window, all inflate the number without improving the policy. Honest reporting means fixing the protocol before the runs, keeping every seed, and reporting the dispersion.</p>

<h3>The metrics, and what each one is for</h3>
<ul>
<li><strong>Cumulative (undiscounted) return</strong> $G_0=\sum_{t=0}^{T-1}R_{t+1}$: the total reward of an episode. Use it when the task is episodic and every step counts equally. It is the most interpretable number and the one a domain expert can check.</li>
<li><strong>Discounted return</strong> $G_0^\gamma=\sum_t\gamma^t R_{t+1}$: the objective most algorithms actually optimise. Use it when the algorithm was trained on it, and report $\gamma$ alongside, because a discounted return is meaningless without it.</li>
<li><strong>Average reward</strong> $\bar{r}=\lim_{T\to\infty}\frac{1}{T}\sum_t R_t$: reward per step in a continuing task. It is the natural metric for control problems that never terminate (cooling, routing, recommendation), and it is the right denominator when episodes have very different lengths.</li>
<li><strong>Episode length / time to goal</strong>: a task-relevant secondary metric. An agent that gets the same return in half the steps is usually better, and a length that collapses can reveal a degenerate policy that terminates early to avoid penalties.</li>
<li><strong>Success rate</strong>: the fraction of episodes reaching the goal. For sparse-reward tasks this is often more informative than return, because return is $0$ for every failure and the average hides the difference between near-misses and never-starts.</li>
<li><strong>Sample efficiency</strong>: the number of environment interactions needed to reach a performance level. Reported as "reaches $X$ return within $N$ steps" or as the area under the learning curve up to a fixed budget. It is the metric that matters when interactions are expensive, which is almost always.</li>
<li><strong>Regret</strong>: the cumulative shortfall against the best action at each step, $\mathrm{Reg}_T=\sum_{t=1}^{T}\big(r_t^*-r_t\big)$. It is the natural metric for bandits and online learning, and it makes the cost of exploration explicit.</li>
<li><strong>Value-function error</strong>: $\frac{1}{|\mathcal{S}|}\sum_s(\hat{V}(s)-V^\pi(s))^2$ when the true value is known (a toy MDP). It diagnoses <em>why</em> a policy is bad, where return alone only says that it is.</li>
<li><strong>Stability across seeds</strong>: the spread of the metric over independent runs. A method that averages $0.8$ with a range of $0.1$–$1.0$ is not better than one that averages $0.75$ with a range of $0.7$–$0.8$; it is just luckier.</li>
</ul>

<h3>Why a single learning curve is not evidence</h3>
<p>Four reasons, all of which appear in practice. (i) <em>Seed variance</em>: initialisation and exploration noise can change the final return by a large fraction of its range, so one curve cannot distinguish two methods. (ii) <em>Smoothing</em>: moving averages hide the run-to-run spikes that show instability, and a curve smoothed over 100 episodes can look monotone while the underlying returns oscillate. (iii) <em>Cherry-picking</em>: plotting the best of five seeds is a selection effect, not a measurement. (iv) <em>Non-stationarity of the metric</em>: with a decaying exploration rate, return improves partly because the agent stopped exploring, which is a change in the evaluation policy rather than in the learned values — so the curve mixes two different things.</p>
<div class="callout warn"><p class="c-title">Pitfall</p><p>If you cannot state how many seeds you ran and what the spread was, you do not have a result yet — you have an anecdote. The fix is cheap: five to ten seeds, mean and a confidence interval, and a plot of every run as a thin line behind the mean.</p></div>

<h3>How to report honestly</h3>
<div class="steps"><ol>
<li>Fix the evaluation protocol before running: number of evaluation episodes, $\epsilon=0$ during evaluation, checkpoint rule (final, or a fixed step budget — not the best), and the metric definition including $\gamma$.</li>
<li>Run at least five seeds per configuration, and keep every seed in the results file.</li>
<li>Report the mean, the standard deviation and a confidence interval, or the median and interquartile range when the distribution is skewed (common for sparse-reward tasks where most runs score zero).</li>
<li>Show the per-seed curves as faint lines behind the mean curve, so a reader can see whether the mean is representative.</li>
<li>State the compute and sample budget: steps, wall-clock and hardware class. A method that needs ten times the samples is a different proposition even if it converges higher.</li>
<li>Report the evaluation-episode count, because the standard error of the mean return also shrinks with more evaluation episodes.</li>
<li>Compare against a random policy and a simple baseline, not only against other RL methods.</li>
</ol></div>

<h3>Offline evaluation with importance sampling</h3>
<p>Often you cannot run a new policy: the recommender is live, the robot is expensive, the data is a fixed log. <em>Off-policy evaluation</em> estimates the return of a target policy $\pi$ using trajectories collected by a different behaviour policy $\mu$. The tool is importance sampling. For a trajectory $\tau=(s_0,a_0,r_1,\dots)$ of length $T$, the importance weight is the ratio of the two policies' probabilities of the whole action sequence:</p>
$$\rho(\tau)=\prod_{t=0}^{T-1}\frac{\pi(a_t\mid s_t)}{\mu(a_t\mid s_t)}$$
<p>and the <strong>ordinary importance-sampling</strong> estimator averages $\rho(\tau)G(\tau)$ over the logged trajectories. It is unbiased but its variance grows exponentially with the horizon, because the weights multiply. <strong>Weighted importance sampling</strong> normalises by the sum of the weights and has much lower variance at the cost of a small bias. The <strong>effective sample size</strong> $\mathrm{ESS}=(\sum_i w_i)^2/\sum_i w_i^2$ tells you how many trajectories are really contributing; an ESS near 1 means the estimate rests on a single lucky trajectory and should not be trusted.</p>

<h3>Applications and connections</h3>
<p>These metrics are what make RL results comparable at all: benchmark suites report interquartile mean and stratified bootstrap intervals precisely because seed variance is so large. In industry, the same ideas appear as offline A/B evaluation for recommenders (importance sampling with clipping), as regret tracking for bidding and pricing systems, and as success-rate reporting for robotics, where a policy that succeeds $70\%$ of the time with a $20\%$ spread across seeds is not deployable regardless of its mean.</p>

<h2>Mathematical Foundation</h2>
<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td>$G_0$, $G_0^\gamma$</td><td>undiscounted and discounted return of an episode</td></tr>
<tr><td>$\bar{r}$</td><td>average reward per step</td></tr>
<tr><td>$\mathrm{Reg}_T$</td><td>cumulative regret over $T$ steps</td></tr>
<tr><td>$\rho(\tau)$</td><td>importance-sampling weight of a trajectory</td></tr>
<tr><td>$n$, $s$, $\mathrm{SE}$</td><td>number of seeds, sample standard deviation, standard error</td></tr>
<tr><td>$t_{n-1,1-\alpha/2}$</td><td>Student-$t$ critical value with $n-1$ degrees of freedom</td></tr>
</tbody></table>

<p><strong>Returns and average reward.</strong></p>
$$G_0=\sum_{t=0}^{T-1}R_{t+1}, \qquad G_0^{\gamma}=\sum_{t=0}^{T-1}\gamma^{t}R_{t+1}, \qquad \bar{r}=\frac{1}{T}\sum_{t=0}^{T-1}R_{t+1}$$
<p>Note $G_0^\gamma \le G_0$ for non-negative rewards with $\gamma\le1$, and $\bar r = G_0/T$: average reward is just cumulative return normalised by length, which is why it is the fair comparison when episode lengths differ.</p>

<p><strong>Regret.</strong></p>
$$\mathrm{Reg}_T=\sum_{t=1}^{T}\big(r_t^{*}-r_t\big)=T\,r^{*}-\sum_{t=1}^{T}r_t$$
<p>where $r_t^*$ is the reward of the best action in hindsight at step $t$. Regret is always non-negative and is the quantity bandit algorithms bound theoretically (typically $O(\log T)$ for well-designed exploration).</p>

<p><strong>Value-function error.</strong></p>
$$\mathrm{MSE}(\hat V)=\frac{1}{|\mathcal{S}|}\sum_{s\in\mathcal{S}}\big(\hat V(s)-V^\pi(s)\big)^2, \qquad \mathrm{RMSE}=\sqrt{\mathrm{MSE}}, \qquad \ell_\infty=\max_s\big|\hat V(s)-V^\pi(s)\big|$$
<p>RMSE is in reward units and therefore comparable to the return; the $\ell_\infty$ error is the worst-state error and is the norm used in the contraction argument for value iteration.</p>

<p><strong>Confidence interval over seeds.</strong> With $n$ independent seeds, sample mean $\bar x$ and sample standard deviation $s$ (with $n-1$ in the denominator),</p>
$$\mathrm{SE}=\frac{s}{\sqrt{n}}, \qquad \bar x \pm t_{n-1,1-\alpha/2}\,\mathrm{SE}$$
<p>The $t$ multiplier matters: with $n=5$ seeds and $95\%$ confidence, $t_{4,0.975}=2.776$, so the interval is $2.776$ standard errors wide on each side — much wider than the $1.96$ that would apply with many seeds. Reporting $\pm1.96\,\mathrm{SE}$ with five seeds understates the uncertainty by about $40\%$.</p>

<p><strong>Importance sampling.</strong></p>
$$\hat V_{\mathrm{IS}}=\frac{1}{n}\sum_{i=1}^{n}\rho(\tau_i)\,G(\tau_i), \qquad \hat V_{\mathrm{WIS}}=\frac{\sum_{i=1}^{n}\rho(\tau_i)\,G(\tau_i)}{\sum_{i=1}^{n}\rho(\tau_i)}$$
$$\mathrm{ESS}=\frac{\big(\sum_i \rho_i\big)^2}{\sum_i \rho_i^2}$$
<p><strong>Why ordinary IS is unbiased.</strong> For any function of the trajectory,</p>
$$\mathbb{E}_{\mu}\big[\rho(\tau)f(\tau)\big]=\sum_\tau \mu(\tau)\frac{\pi(\tau)}{\mu(\tau)}f(\tau)=\sum_\tau\pi(\tau)f(\tau)=\mathbb{E}_{\pi}[f(\tau)]$$
<p>provided $\mu(\tau)>0$ wherever $\pi(\tau)>0$ — the <em>support</em> condition. If the behaviour policy never takes an action the target policy would take, no reweighting can recover that action's value, and the estimator is silently wrong rather than merely noisy.</p>
<p><strong>Why the variance explodes.</strong> $\rho$ is a product of $T$ ratios; if each ratio has variance $\sigma^2$, the log-weight accumulates variance roughly linearly in $T$, so the weight's variance grows exponentially in $T$. Weighted IS divides by $\sum\rho_i$, which cancels the scale of the weights and bounds the estimate inside the observed return range — hence lower variance, at the price of bias of order $1/n$.</p>

<p><strong>Assumptions and limits.</strong> Seeds are treated as independent draws (they are, if the generator is seeded properly); the return distribution is treated as roughly symmetric for the $t$-interval to be meaningful; and offline evaluation assumes the logging policy's action probabilities were recorded. Logs that store only the chosen action, without its probability, cannot be used for importance sampling at all.</p>

<h2>Algorithm and Working</h2>
<pre><code class="lang-text">procedure EVALUATE(algorithm, env, seeds, eval_episodes):
    for each seed in seeds:
        agent <- TRAIN(algorithm, env, seed)         # training with exploration
        returns <- []
        for e in 1..eval_episodes:
            G, done, s <- 0, False, env.reset(seed_e)
            while not done:
                a <- argmax Q(s) or pi(s)            # no exploration
                s, r, done <- env.step(a)
                G <- G + r
            returns.append(G)
        record mean(returns), std(returns), episode lengths, success rate
    report mean over seeds, SD over seeds, t-interval, and every seed's curve

procedure OFF_POLICY_EVAL(log, pi_target):
    for each logged trajectory tau:
        rho <- 1
        for each step t in tau:
            rho <- rho * pi_target(a_t | s_t) / mu(a_t | s_t)   # mu must be logged
        store (rho, G(tau))
    V_IS  <- mean(rho * G)
    V_WIS <- sum(rho * G) / sum(rho)
    ESS   <- (sum rho)^2 / sum(rho^2)
    return V_IS, V_WIS, ESS</code></pre>
<p><strong>Evaluation versus training.</strong> Training runs with exploration on and the policy changing; evaluation runs with exploration off, the policy frozen, and the environment reseeded identically for every configuration so that comparisons are paired. Freezing the evaluation seeds is a real improvement in statistical power: it removes environment noise from the comparison and leaves only the difference between agents.</p>
<p><strong>Cost.</strong> Evaluation costs <code>seeds x eval_episodes x episode_length</code> environment steps, which is often a few percent of training but can dominate if evaluation episodes are long. With $n$ seeds the standard error falls as $1/\sqrt n$, so going from 5 to 20 seeds halves the interval — usually the cheapest improvement available.</p>
<p><strong>Choices that matter.</strong> Number of seeds (5 minimum, 10 preferred); evaluation episodes per seed (at least 30 for a success-rate estimate, more if the rate is near 0 or 1); the checkpoint rule; and whether to report mean or median. For sparse-reward tasks report the success rate and the median return, because the mean is dominated by a few lucky episodes.</p>

<h2>Advantages, Disadvantages and Limitations</h2>
<p><strong>Advantages</strong></p>
<ul>
<li>Multiple metrics triangulate: return says how good, success rate says how reliable, episode length says how efficient, value error says why.</li>
<li>Confidence intervals make the uncertainty explicit, which changes decisions — a method with a wide interval is not a safe choice regardless of its mean.</li>
<li>Importance sampling allows evaluation of a new policy from logged data, with no live traffic and no risk.</li>
<li>Regret gives a per-step accounting of the cost of exploration, which is the right frame for online systems.</li>
<li>Seeded evaluation is cheap to implement and immediately removes a large class of false claims.</li>
</ul>
<p><strong>Disadvantages and limitations</strong></p>
<ul>
<li>Every metric needs a policy rollout, so evaluation is as expensive as deployment in the environment's currency.</li>
<li>Importance sampling needs the behaviour policy's action probabilities; most production logs do not record them.</li>
<li>Ordinary IS has variance exponential in the horizon; weighted IS is biased and can be dominated by one trajectory (low ESS).</li>
<li>Confidence intervals assume independence and approximate symmetry, both of which fail for sparse-reward and heavy-tailed returns.</li>
<li>Regret requires knowing the best action in hindsight, which is available in bandits and simulators but rarely in the real world.</li>
<li>Value-function error requires the true values, so it is only computable on toy MDPs — useful for debugging, not for benchmarking.</li>
<li>Metrics can be Goodhart-ed: optimising the reported number (for example by tuning the evaluation seeds) degrades the underlying policy.</li>
</ul>
<p><strong>When to use which.</strong> Simulator available: run many seeds and report return, success rate and sample efficiency with intervals. Live system with a safe exploration budget: report regret and average reward per decision. Only logs available: weighted importance sampling with clipping and an ESS check, plus a clear statement of the support assumption. Toy MDP: also report value-function error, because it tells you whether the failure is in the value estimate or in the policy.</p>

<h2>Worked Numerical Problems</h2>

<div class="problem">
<p class="p-title">Problem 1 (basic) — cumulative, discounted and average reward</p>
<p><strong>Given.</strong> An episode with rewards $R_1=R_2=R_3=R_4=1$, then termination, and $\gamma=0.9$.</p>
<p><strong>Find.</strong> Cumulative return, discounted return, average reward, and the ratio between the two returns.</p>
<p><strong>Formula.</strong> $G_0=\sum R_t$; $G_0^\gamma=\sum\gamma^{t}R_{t+1}$; $\bar r=G_0/T$.</p>
<p><strong>Step 1.</strong> Cumulative: $1+1+1+1=4$.</p>
<p><strong>Step 2.</strong> Discount factors: $\gamma^0=1$, $\gamma^1=0.9$, $\gamma^2=0.81$, $\gamma^3=0.729$.</p>
<p><strong>Step 3.</strong> Discounted sum: $1+0.9+0.81+0.729=3.439$.</p>
<p><strong>Step 4.</strong> Average reward: $4/4=1.0$.</p>
<p><strong>Step 5.</strong> Ratio: $3.439/4=0.8598$, so discounting removes $14.0\%$ of the total on a 4-step episode at $\gamma=0.9$.</p>
<p><strong>Answer.</strong> $G_0=4$, $G_0^\gamma=3.439$, $\bar r=1.0$. All three are needed: two policies with the same $G_0$ but different lengths have different $\bar r$, and two with the same $\bar r$ but different lengths have different $G_0$.</p>
<p class="p-note"><strong>Common mistake.</strong> Comparing discounted returns computed with different $\gamma$. A $0.1$ change in $\gamma$ moves a 100-step episode's return by far more than most algorithmic improvements, so $\gamma$ must be reported and held fixed across the comparison.</p>
</div>

<div class="problem">
<p class="p-title">Problem 2 (intermediate) — five seeds, a confidence interval, and value-function error</p>
<p><strong>Given.</strong> Five seeds give evaluation returns $0.72$, $0.91$, $0.85$, $0.68$, $0.94$ on a task with maximum return $1$. Separately, on a toy MDP the true values are $V^\pi=(1,2,3,4)$ and an estimate is $\hat V=(0.9,2.4,2.7,4.4)$.</p>
<p><strong>Find.</strong> The mean, standard deviation, standard error and $95\%$ confidence interval of the returns; and the MSE, RMSE and maximum absolute error of the value estimate.</p>
<p><strong>Formula.</strong> $\mathrm{SE}=s/\sqrt n$; $\bar x\pm t_{n-1,0.975}\mathrm{SE}$; $\mathrm{MSE}=\frac{1}{n}\sum(\hat V-V)^2$.</p>
<p><strong>Step 1 — mean.</strong> $(0.72+0.91+0.85+0.68+0.94)/5=4.10/5=0.820$.</p>
<p><strong>Step 2 — deviations and squares.</strong> $-0.10\rightarrow0.0100$; $0.09\rightarrow0.0081$; $0.03\rightarrow0.0009$; $-0.14\rightarrow0.0196$; $0.12\rightarrow0.0144$. Sum $=0.0530$.</p>
<p><strong>Step 3 — standard deviation.</strong> Sample variance $=0.0530/4=0.01325$, so $s=\sqrt{0.01325}=0.1151$.</p>
<p><strong>Step 4 — standard error.</strong> $0.1151/\sqrt5=0.1151/2.2361=0.0515$.</p>
<p><strong>Step 5 — interval.</strong> $t_{4,0.975}=2.776$, so the half-width is $2.776\times0.0515=0.1429$ and the interval is $[0.820-0.143,\ 0.820+0.143]=[0.677,\ 0.963]$.</p>
<p><strong>Step 6 — value errors.</strong> Squared errors: $(0.9-1)^2=0.01$; $(2.4-2)^2=0.16$; $(2.7-3)^2=0.09$; $(4.4-4)^2=0.16$. MSE $=0.42/4=0.105$; RMSE $=\sqrt{0.105}=0.3240$; max absolute error $=0.4$ (at $s_2$ and $s_4$).</p>
<p><strong>Answer.</strong> Return $0.820$ with $95\%$ CI $[0.677,0.963]$; value MSE $0.105$, RMSE $0.324$, $\ell_\infty$ error $0.400$. The interval is $\pm0.14$ wide on a metric whose whole range is $1.0$, so a competing method would need to differ by more than about $0.2$ on five seeds before the difference is credible. Note also that a bootstrap percentile interval from these five points (computed with a fixed seed) came out at $[0.73,0.91]$ — narrower, because five points cannot estimate a tail.</p>
<p class="p-note"><strong>Common mistake.</strong> Using the population standard deviation (dividing by $n$) and the normal $1.96$ multiplier with five seeds. Both understate the interval; with small $n$ the $t$ multiplier and the $n-1$ denominator are the correct choices.</p>
</div>

<div class="problem">
<p class="p-title">Problem 3 (advanced) — off-policy evaluation with importance sampling</p>
<p><strong>Given.</strong> Three logged trajectories from a behaviour policy $\mu$ that picks each of two actions with probability $0.5$. The target policy $\pi$ is deterministic and always picks action $R$. The logged data is: $\tau_1$ with actions $(R,R,R)$, return $3$, weight $\rho_1=8$; $\tau_2$ with actions $(R,L,R)$, return $1$, weight $\rho_2=0$; $\tau_3$ with actions $(L,R,R)$, return $3$, weight $\rho_3=0$.</p>
<p><strong>Find.</strong> The ordinary and weighted importance-sampling estimates of the target policy's return, and the effective sample size. Then compute the regret of two policies against an optimal per-step reward of $1$ over five steps, where policy $A$ scores $(1,0,1,0,1)$ and policy $B$ scores $(1,1,0,1,1)$.</p>
<p><strong>Formula.</strong> $\hat V_{\mathrm{IS}}=\frac1n\sum\rho_iG_i$; $\hat V_{\mathrm{WIS}}=\sum\rho_iG_i/\sum\rho_i$; $\mathrm{ESS}=(\sum\rho_i)^2/\sum\rho_i^2$; $\mathrm{Reg}_T=\sum(r_t^*-r_t)$.</p>
<p><strong>Step 1 — check the weights.</strong> For $\tau_1$: each step contributes $\pi(R\mid s)/\mu(R\mid s)=1.0/0.5=2$, so $\rho_1=2\times2\times2=8$. For $\tau_2$: the second step is $L$, and $\pi(L\mid s)=0$, so $\rho_2=2\times0\times2=0$. For $\tau_3$: the first step is $L$, so $\rho_3=0$.</p>
<p><strong>Step 2 — ordinary IS.</strong> $\frac13(8\times3+0\times1+0\times3)=\frac{24}{3}=8.0$.</p>
<p><strong>Step 3 — weighted IS.</strong> $\frac{24+0+0}{8+0+0}=\frac{24}{8}=3.0$.</p>
<p><strong>Step 4 — effective sample size.</strong> $(8)^2/(8^2+0^2+0^2)=64/64=1.0$.</p>
<p><strong>Step 5 — regret of $A$.</strong> Step rewards: $1,0,1,0,1$, total $3$; optimal total $=5\times1=5$; $\mathrm{Reg}_5=5-3=2$.</p>
<p><strong>Step 6 — regret of $B$.</strong> Total $1+1+0+1+1=4$; $\mathrm{Reg}_5=5-4=1$.</p>
<p><strong>Answer.</strong> $\hat V_{\mathrm{IS}}=8.0$, $\hat V_{\mathrm{WIS}}=3.0$, $\mathrm{ESS}=1.0$. The ordinary estimate of $8$ is impossible as a per-episode return for a policy whose maximum reward per step is $1$ over three steps — it is pure weight variance, and the ESS of $1$ says the number rests on one trajectory. Weighted IS gives $3.0$, which is exactly $\tau_1$'s return and is the sane answer here. Regret: policy $B$ is better than $A$ ($1$ versus $2$) because $A$ misses two of the five steps while $B$ misses only one, and both misses cost a full unit of reward.</p>
<p class="p-note"><strong>Common mistake.</strong> Reporting ordinary importance sampling without an ESS check. A weight of $8$ on three trajectories means the estimate is dominated by one sample; clipping the weights (for example at $10$) or switching to weighted IS is the standard remedy, and the support condition — $\mu$ must be able to take every action $\pi$ takes — is what makes the whole procedure valid in the first place.</p>
</div>

<h2>Python Implementation</h2>
<p>Imports: <code>numpy</code>, <code>pandas</code>, and <code>scipy.stats</code> for the $t$ multiplier. This block is a complete evaluation harness for the tabular Q-learning agent: it trains on several seeds, evaluates greedily, and reports mean, standard deviation, standard error and a $t$-interval.</p>
<pre><code class="lang-python">import numpy as np
import pandas as pd
from scipy import stats

N_STATES, N_ACTIONS, GOAL = 3, 2, 2

def step(s, a):
    if s == GOAL:
        return GOAL, 0.0, True
    if a == 1:
        ns = s + 1
        return ns, (1.0 if ns == GOAL else 0.0), ns == GOAL
    return max(s - 1, 0), 0.0, False

def train(seed, episodes=200, alpha=0.5, gamma=0.5, eps=0.1):
    rng = np.random.default_rng(seed)
    Q = np.zeros((N_STATES, N_ACTIONS))
    for _ in range(episodes):
        s, done = 0, False
        while not done:
            a = int(rng.integers(N_ACTIONS)) if rng.random() &lt; eps else int(np.argmax(Q[s]))
            ns, r, done = step(s, a)
            best = 0.0 if done else Q[ns].max()
            Q[s, a] += alpha * (r + gamma * best - Q[s, a])
            s = ns
    return Q

def evaluate(Q, eval_episodes=30, seed=12345):
    rng = np.random.default_rng(seed)          # frozen across agents
    returns, lengths, successes = [], [], []
    for _ in range(eval_episodes):
        s, done, G, T = 0, False, 0.0, 0
        while not done:
            a = int(np.argmax(Q[s]))           # greedy: no exploration
            s, r, done = step(s, a)
            G += r; T += 1
        returns.append(G); lengths.append(T); successes.append(float(G &gt; 0))
    return np.array(returns), np.array(lengths), np.array(successes)

rows = []
for seed in range(8):
    Q = train(seed)
    R, L, S = evaluate(Q)
    rows.append(dict(seed=seed, mean_return=R.mean(), mean_length=L.mean(),
                     success=S.mean()))

df = pd.DataFrame(rows)
n = len(df)
mean, sd = df["mean_return"].mean(), df["mean_return"].std(ddof=1)
se = sd / np.sqrt(n)
t = stats.t.ppf(0.975, n - 1)
print(df.round(3).to_string(index=False))
print(f"return: {mean:.3f} +/- {t*se:.3f}  (95% t-CI, n={n}, t={t:.3f})")
print(f"success rate: {df['success'].mean():.3f}   mean episode length: {df['mean_length'].mean():.2f}")</code></pre>
<p>The two design decisions that matter are in <code>evaluate</code>: <code>np.argmax(Q[s])</code> removes exploration so the reported policy is the deployed one, and <code>seed=12345</code> is fixed so every seed's agent faces the identical evaluation episodes — a paired comparison. <code>stats.t.ppf(0.975, n-1)</code> returns $2.365$ for $n=8$, and the printed interval uses it rather than $1.96$. Expected output: every seed reaches the goal (success rate $1.0$), mean episode length $2.0$ steps, and mean return $1.0$ with a standard deviation of $0$ — this task is easy enough that all seeds converge, which is itself useful information: the interval collapses, and the harness is validated before being applied to a hard task where it would not.</p>

<p>For offline evaluation from a log, the from-scratch estimator below is the whole of importance sampling; it needs only the logged actions, the logged behaviour probabilities and the target policy's probabilities.</p>
<pre><code class="lang-python">import numpy as np

def off_policy_eval(log, pi_target, clip=None):
    """log: list of dicts with 'states', 'actions', 'rewards', 'mu_probs'."""
    weights, returns = [], []
    for traj in log:
        rho, G = 1.0, 0.0
        for t, (s, a, r) in enumerate(zip(traj["states"], traj["actions"], traj["rewards"])):
            p_pi = pi_target(s, a)
            p_mu = traj["mu_probs"][t]
            rho *= p_pi / p_mu
            G += r
        if clip is not None:
            rho = min(rho, clip)
        weights.append(rho); returns.append(G)
    w = np.array(weights); g = np.array(returns)
    v_is = float(np.mean(w * g))
    v_wis = float(np.sum(w * g) / np.sum(w)) if w.sum() &gt; 0 else float("nan")
    ess = float(w.sum() ** 2 / np.sum(w ** 2)) if np.sum(w ** 2) &gt; 0 else 0.0
    return dict(V_IS=v_is, V_WIS=v_wis, ESS=ess, max_weight=float(w.max()))

log = [
    dict(states=[0, 1, 2], actions=[1, 1, 1], rewards=[0, 0, 1], mu_probs=[0.5, 0.5, 0.5]),
    dict(states=[0, 1, 2], actions=[1, 0, 1], rewards=[0, 0, 1], mu_probs=[0.5, 0.5, 0.5]),
    dict(states=[0, 1, 2], actions=[0, 1, 1], rewards=[0, 0, 1], mu_probs=[0.5, 0.5, 0.5]),
]
pi_target = lambda s, a: 1.0 if a == 1 else 0.0
print(off_policy_eval(log, pi_target))
print(off_policy_eval(log, pi_target, clip=10.0))</code></pre>
<p><code>rho *= p_pi / p_mu</code> is the trajectory weight, accumulated in log space in practice to avoid underflow; <code>ESS</code> is the diagnostic that tells you whether to trust the number. For this log every trajectory returns $1$, so the ordinary estimate is inflated to $2.67$ by the first trajectory's weight of $8$, while weighted IS correctly reports $1.0$ — the return of the greedy policy on this chain. The ESS is $1.0$, a clear signal that three trajectories are far too few. The clipped call leaves the estimate unchanged here because the maximum weight is exactly $8$, below the clip of $10$; clipping only matters once the weights exceed it.</p>

<h2>Comparison</h2>
<table class="tbl"><thead><tr><th>Metric</th><th>What it answers</th><th>Needs</th><th>Main weakness</th></tr></thead><tbody>
<tr><td>Cumulative return</td><td>How much reward per episode</td><td>Episodic rollouts</td><td>Not comparable across episode lengths</td></tr>
<tr><td>Discounted return</td><td>The optimised objective</td><td>Fixed $\gamma$</td><td>Depends entirely on $\gamma$</td></tr>
<tr><td>Average reward</td><td>Reward per step</td><td>Long or continuing rollouts</td><td>Hides variance and rare large rewards</td></tr>
<tr><td>Success rate</td><td>How often the goal is reached</td><td>A goal definition</td><td>Binary: near-misses count as failures</td></tr>
<tr><td>Sample efficiency</td><td>Cost of reaching a level</td><td>A fixed budget and target</td><td>Sensitive to the target chosen</td></tr>
<tr><td>Regret</td><td>Cost of exploration</td><td>Best action in hindsight</td><td>Unavailable in the real world</td></tr>
<tr><td>Value-function error</td><td>Why the policy is wrong</td><td>True values (toy MDP)</td><td>Not computable on real tasks</td></tr>
<tr><td>Seed spread / CI</td><td>Whether the result is real</td><td>Multiple seeds</td><td>Costs $n$ times the compute</td></tr>
</tbody></table>

<h2>Exam and Interview Preparation</h2>
<h3>Short-answer questions</h3>
<p><strong>Q1. Why is a single learning curve not evidence?</strong> Because it is one draw from a distribution over runs: seed variance, smoothing, checkpoint selection and the changing exploration rate can all produce an apparent improvement that would not reproduce.</p>
<p><strong>Q2. What is the difference between ordinary and weighted importance sampling?</strong> Ordinary divides the sum of $\rho G$ by the number of trajectories and is unbiased; weighted divides by the sum of the weights and is biased but far lower in variance.</p>
<p><strong>Q3. What does an effective sample size of 1 mean?</strong> That the estimate is effectively supported by a single trajectory, so its variance is enormous and it should not be reported as a measurement.</p>
<p><strong>Q4. Why is average reward the right metric for a continuing task?</strong> Because there is no episode boundary to sum over; reward per step is the well-defined long-run quantity.</p>
<p><strong>Q5. What is the support condition in off-policy evaluation?</strong> The behaviour policy must assign positive probability to every action the target policy might take; otherwise the ratio is undefined and the estimate is invalid rather than merely noisy.</p>
<h3>Long-answer questions (outline)</h3>
<p><strong>Q6. "How would you evaluate an RL algorithm honestly?"</strong> Outline: fix the protocol; several seeds; frozen evaluation seeds; greedy evaluation; report mean and $t$-interval or median and IQR; plot per-seed curves; state sample and compute budget; include a random-policy baseline; discuss what the interval implies for the decision.</p>
<p><strong>Q7. Derive importance sampling for off-policy evaluation and explain its variance problem.</strong> Outline: the trajectory-probability ratio; the unbiasedness proof by change of measure; the product of per-step ratios; exponential variance growth in horizon; weighted IS as the variance-reducing fix; ESS as the diagnostic; the support assumption.</p>
<h3>Derivation-based question</h3>
<p><strong>Q8. Derive the standard error of the mean and the $t$-interval.</strong> Write the sample mean as a sum of independent terms, so $\mathrm{Var}(\bar x)=\sigma^2/n$; estimate $\sigma^2$ by $s^2$; note that $(\bar x-\mu)/(s/\sqrt n)$ follows a $t$ distribution with $n-1$ degrees of freedom when the observations are normal; invert the probability statement to get the interval.</p>
<h3>Common misconceptions</h3>
<ul>
<li>"The best seed is the result." It is a maximum, not an estimate, and reporting it is a selection effect.</li>
<li>"Higher return always means a better algorithm." Not at higher sample cost, and not if the interval overlaps the baseline.</li>
<li>"Importance sampling always works if you have logs." It needs action probabilities and support; most logs lack the first and violate the second.</li>
<li>"Clipping the weights removes the bias problem." Clipping reduces variance but introduces bias deliberately; report that you did it.</li>
<li>"More evaluation episodes remove seed variance." They reduce environment noise, not the variation between training runs; only more seeds do that.</li>
</ul>
`,
  quiz: [
    {
      q: "Why is a single learning curve not evidence that one algorithm beats another?",
      options: ["Because curves are hard to plot", "Because seed variance, smoothing and checkpoint selection can all produce an apparent difference that does not reproduce", "Because return is not a valid metric", "Because the environment is always deterministic"],
      answer: 1,
      explain: "One curve is one draw from a distribution over runs. Without several seeds, an interval and a fixed checkpoint rule, a difference of a few percent cannot be separated from noise.",
      level: "basic"
    },
    {
      q: "Ordinary importance sampling differs from weighted importance sampling in that it",
      options: ["is unbiased but has higher variance", "is biased but has lower variance", "does not need the behaviour policy's probabilities", "only works for deterministic policies"],
      answer: 0,
      explain: "Ordinary IS averages the weighted returns and is unbiased; weighted IS divides by the sum of the weights, which lowers variance at the cost of a small bias. Both require the behaviour probabilities.",
      level: "intermediate"
    },
    {
      q: "An effective sample size of about 1 means",
      options: ["the estimator is exact", "the estimate effectively rests on a single trajectory and should not be trusted", "one trajectory was logged", "the weights are all equal to 1"],
      answer: 1,
      explain: "ESS is $(\\sum w_i)^2/\\sum w_i^2$; a value near 1 means one weight dominates, so the variance of the estimate is enormous regardless of how many trajectories were logged.",
      level: "intermediate"
    },
    {
      q: "Cumulative regret over $T$ steps is",
      options: ["the sum of the rewards obtained", "the sum of the shortfalls against the best action in hindsight at each step", "the final return minus the initial return", "the variance of the returns"],
      answer: 1,
      explain: "Regret is $\\sum_t(r_t^*-r_t)$, always non-negative, and it makes the cost of exploration explicit. It requires knowing the best action in hindsight, which is available in bandits and simulators.",
      level: "basic"
    },
    {
      q: "Which metric is the fairest comparison when two policies produce episodes of different lengths?",
      options: ["Cumulative return", "Average reward per step", "Maximum reward observed", "Episode count"],
      answer: 1,
      explain: "Cumulative return favours long episodes mechanically. Average reward normalises by length, which is why it is the natural metric for continuing control tasks.",
      level: "intermediate"
    },
    {
      q: "You have 5 seeds and report a 95% interval for the mean. Which multiplier is correct?",
      options: ["$1.96$", "$2.776$", "$1.645$", "$5.0$"],
      answer: 1,
      explain: "With $n-1=4$ degrees of freedom the Student-$t$ value at 95% is $2.776$. Using $1.96$ assumes a known variance or a large sample and understates the interval by roughly 40%.",
      level: "advanced"
    },
    {
      q: "What is the support condition for off-policy evaluation to be valid?",
      options: ["The behaviour policy must be deterministic", "The behaviour policy must assign positive probability to every action the target policy may take", "The target policy must be uniform", "The returns must be non-negative"],
      answer: 1,
      explain: "If the logging policy never takes an action the target policy would take, no reweighting can recover that action's value, and the estimate is silently invalid rather than merely noisy.",
      level: "advanced"
    }
  ],
  formulas: [
    { name: "Cumulative and discounted return", tex: "G_0=\\sum_{t=0}^{T-1}R_{t+1},\\qquad G_0^{\\gamma}=\\sum_{t=0}^{T-1}\\gamma^{t}R_{t+1}", vars: "T = episode length, \\gamma = discount factor", when: "Primary performance metric; report gamma alongside a discounted figure or it is uninterpretable.", topic: "m5-03" },
    { name: "Average reward", tex: "\\bar{r}=\\frac{1}{T}\\sum_{t=0}^{T-1}R_{t+1}=\\frac{G_0}{T}", vars: "G_0 = cumulative return, T = episode length", when: "Continuing tasks and any comparison where episode lengths differ.", topic: "m5-03" },
    { name: "Cumulative regret", tex: "\\mathrm{Reg}_T=\\sum_{t=1}^{T}\\big(r_t^{*}-r_t\\big)", vars: "r_t^* = reward of the best action in hindsight at step t", when: "Bandits and online control; quantifies the cost of exploration.", topic: "m5-03" },
    { name: "Value-function error", tex: "\\mathrm{MSE}=\\frac{1}{|\\mathcal{S}|}\\sum_{s}\\big(\\hat{V}(s)-V^\\pi(s)\\big)^2", vars: "\\hat{V} = estimated values, V^\\pi = true values under the policy", when: "Debugging on toy MDPs where the true values are computable; not available on real tasks.", topic: "m5-03" },
    { name: "Importance sampling estimates", tex: "\\rho(\\tau)=\\prod_{t=0}^{T-1}\\frac{\\pi(a_t\\mid s_t)}{\\mu(a_t\\mid s_t)},\\qquad \\hat{V}_{\\mathrm{IS}}=\\frac{1}{n}\\sum_i\\rho_iG_i,\\qquad \\hat{V}_{\\mathrm{WIS}}=\\frac{\\sum_i\\rho_iG_i}{\\sum_i\\rho_i}", vars: "\\pi = target policy, \\mu = behaviour policy, n = logged trajectories", when: "Offline evaluation from logs; ordinary IS is unbiased with exploding variance, weighted IS trades bias for stability.", topic: "m5-03" },
    { name: "Confidence interval over seeds", tex: "\\mathrm{SE}=\\frac{s}{\\sqrt{n}},\\qquad \\bar{x}\\pm t_{n-1,1-\\alpha/2}\\,\\mathrm{SE}", vars: "n = number of seeds, s = sample standard deviation, t = Student-t critical value", when: "Reporting a result honestly; $t_{4,0.975}=2.776$ for five seeds.", topic: "m5-03" }
  ]
}
);
