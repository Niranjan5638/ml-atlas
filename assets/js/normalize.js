/* ==========================================================================
   Content normaliser.
   Runs immediately after the content files load, before anything renders.
   A raw "<" or ">" inside $...$ is legal LaTeX but illegal HTML: the parser
   sees "<q\le k" and starts an element, which destroys the maths and every
   delimiter after it. Convert them to the equivalent KaTeX commands.
   ========================================================================== */
(function () {
  "use strict";
  var SPAN = /\$\$[\s\S]+?\$\$|\$[^$\n]{1,400}?\$/g;

  function fixMath(tex) {
    return tex
      .replace(/&lt;/g, "\\lt ")
      .replace(/&gt;/g, "\\gt ")
      .replace(/&amp;/g, "\\&")
      .replace(/</g, "\\lt ")
      .replace(/>/g, "\\gt ");
  }

  function sanitize(html) {
    if (typeof html !== "string" || html.indexOf("$") === -1) return html;
    return html.replace(SPAN, fixMath);
  }

  /* Formula "vars" fields are plain prose that sometimes carries LaTeX-ish
     tokens (\sigma, C_{ij}, X^T). Render them as readable text with real
     subscripts and Greek letters instead of leaving the source visible. */
  var GREEK = {
    alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε",
    zeta: "ζ", eta: "η", theta: "θ", kappa: "κ", lambda: "λ", mu: "μ", nu: "ν",
    xi: "ξ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", phi: "φ", chi: "χ", psi: "ψ",
    omega: "ω", Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Sigma: "Σ",
    Phi: "Φ", Psi: "Ψ", Omega: "Ω", infty: "∞", le: "≤", leq: "≤", ge: "≥",
    geq: "≥", neq: "≠", times: "×", cdot: "·", lVert: "‖", rVert: "‖", lvert: "|",
    rvert: "|", to: "→", in: "∈", sum: "Σ", prod: "Π", partial: "∂", pm: "±"
  };

  function prettyVars(str) {
    if (typeof str !== "string") return str;
    var out = str
      .replace(/\\(mathit|mathbf|text|mathrm|operatorname)\{([^{}]*)\}/g, "$2")
      .replace(/\\([a-zA-Z]+)/g, function (m, name) { return GREEK[name] || name; })
      .replace(/\\hat\{([^{}]*)\}/g, "$1")
      .replace(/_\{([^{}]*)\}/g, "<sub>$1</sub>")
      .replace(/\^\{([^{}]*)\}/g, "<sup>$1</sup>")
      .replace(/_([A-Za-z0-9])/g, "<sub>$1</sub>")
      .replace(/\^([A-Za-z0-9T])/g, "<sup>$1</sup>")
      .replace(/\$/g, "")
      .replace(/\b(lambda|sigma|alpha|beta|gamma|delta|epsilon|theta|mu|tau|rho|omega|phi|psi)\b/g,
        function (m) { return GREEK[m]; })
      .replace(/>=/g, "≥").replace(/<=/g, "≤").replace(/!=/g, "≠");
    return out;
  }

  var C = window.MPML_CONTENT || [];
  C.forEach(function (t) {
    t.body = sanitize(t.body);
    if (t.summary) t.summary = String(t.summary).replace(/<\/?[a-z][^>]*>/gi, "");
    (t.quiz || []).forEach(function (q) {
      q.q = sanitize(q.q);
      q.explain = sanitize(q.explain);
      if (Array.isArray(q.options)) q.options = q.options.map(sanitize);
    });
    (t.formulas || []).forEach(function (f) {
      if (f.tex) f.tex = String(f.tex).replace(/&lt;/g, "\\lt ").replace(/&gt;/g, "\\gt ");
      if (f.vars) f.vars = prettyVars(sanitize(f.vars));
    });
  });
})();
