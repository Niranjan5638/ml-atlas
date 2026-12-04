/* ==========================================================================
   ML Atlas — interactive demonstrations
   Every figure is drawn on a canvas with plain geometry; controls are plain
   DOM. No charting library, no external requests, works offline.
   ========================================================================== */
(function () {
  "use strict";

  var V = (window.MPML_VIZ = {});
  var redraws = [];
  var cssVar = function (name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#333";
  };
  var COL = {
    accent: "#3b4ce0", accent2: "#7c3aed", red: "#d64545", green: "#17a673",
    amber: "#d98a1a", blue: "#2b7cd3", slate: "#8892a6"
  };

  /* theme changes repaint every live figure */
  new MutationObserver(function () { redraws.forEach(function (f) { try { f(); } catch (e) {} }); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  /* ---------------------------------------------------------------- helpers */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(rand) {
    var u = 1 - rand(), v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function panel(box, opts) {
    box.innerHTML = '<div class="viz-head"><h3>' + opts.title + "</h3>" +
      (opts.desc ? "<p>" + opts.desc + "</p>" : "") + "</div>" +
      '<div class="viz-stage"></div>';
    var stage = box.querySelector(".viz-stage");
    var canvas = null;
    if (opts.canvas !== false) {
      canvas = document.createElement("canvas");
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", opts.alt || opts.title);
      stage.appendChild(canvas);
    }
    var controls = document.createElement("div");
    controls.className = "viz-controls";
    stage.appendChild(controls);
    return { canvas: canvas, controls: controls };
  }

  function surface(canvas, w, h) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.maxWidth = "100%";
    canvas.style.height = "auto";
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return ctx;
  }

  function slider(host, o) {
    var wrap = document.createElement("label");
    wrap.className = "ctrl";
    wrap.innerHTML = '<span class="c-row"><span>' + o.label + '</span><span class="c-val"></span></span>' +
      '<input type="range" min="' + o.min + '" max="' + o.max + '" step="' + (o.step || 1) + '" value="' + o.value + '">';
    var input = wrap.querySelector("input");
    var out = wrap.querySelector(".c-val");
    var fmt = o.fmt || function (v) { return v; };
    out.textContent = fmt(o.value);
    input.addEventListener("input", function () {
      var v = parseFloat(input.value);
      out.textContent = fmt(v);
      o.on(v);
    });
    host.appendChild(wrap);
    return { input: input, set: function (v) { input.value = v; out.textContent = fmt(v); } };
  }

  function select(host, o) {
    var wrap = document.createElement("label");
    wrap.className = "ctrl";
    wrap.innerHTML = "<span>" + o.label + "</span><select></select>";
    var sel = wrap.querySelector("select");
    o.options.forEach(function (opt) {
      var op = document.createElement("option");
      op.value = opt.value; op.textContent = opt.label;
      if (opt.value === o.value) op.selected = true;
      sel.appendChild(op);
    });
    sel.addEventListener("change", function () { o.on(sel.value); });
    host.appendChild(wrap);
    return sel;
  }

  function buttons(host, list) {
    var row = document.createElement("div");
    row.className = "viz-btns";
    list.forEach(function (b) {
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "btn"; btn.textContent = b.label;
      btn.addEventListener("click", b.on);
      row.appendChild(btn);
    });
    host.appendChild(row);
    return row;
  }

  function readout(host) {
    var d = document.createElement("div");
    d.className = "viz-readout";
    host.appendChild(d);
    return d;
  }

  /* least squares by normal equations with partial pivoting */
  function solve(A, b) {
    var n = b.length, M = A.map(function (r, i) { return r.slice().concat([b[i]]); });
    for (var c = 0; c < n; c++) {
      var p = c;
      for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      var tmp = M[c]; M[c] = M[p]; M[p] = tmp;
      if (Math.abs(M[c][c]) < 1e-12) M[c][c] = 1e-12;
      for (r = c + 1; r < n; r++) {
        var f = M[r][c] / M[c][c];
        for (var k = c; k <= n; k++) M[r][k] -= f * M[c][k];
      }
    }
    var x = new Array(n).fill(0);
    for (var i = n - 1; i >= 0; i--) {
      var s = M[i][n];
      for (var j = i + 1; j < n; j++) s -= M[i][j] * x[j];
      x[i] = s / M[i][i];
    }
    return x;
  }

  function polyFit(xs, ys, degree, lambda) {
    lambda = lambda || 0;
    var p = degree + 1, A = [], b = [];
    for (var i = 0; i < p; i++) { A.push(new Array(p).fill(0)); b.push(0); }
    for (var n = 0; n < xs.length; n++) {
      var basis = [];
      for (var d = 0; d < p; d++) basis.push(Math.pow(xs[n], d));
      for (i = 0; i < p; i++) {
        b[i] += basis[i] * ys[n];
        for (var j = 0; j < p; j++) A[i][j] += basis[i] * basis[j];
      }
    }
    for (i = 0; i < p; i++) A[i][i] += lambda;
    return solve(A, b);
  }
  function polyVal(c, x) {
    var s = 0;
    for (var i = c.length - 1; i >= 0; i--) s = s * x + c[i];
    return s;
  }

  function axes(ctx, W, H, pad) {
    var bg = cssVar("--bg-sunken"), line = cssVar("--border-strong");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = line; ctx.lineWidth = 1;
    ctx.strokeRect(pad, pad, W - 2 * pad, H - 2 * pad);
  }

  /* ============================================================ 1. polynomial
     Shared by "bias-variance" and "overfitting".                                  */
  function polyDemo(box, mode) {
    var W = 520, H = 330, pad = 26;
    var p = panel(box, {
      title: mode === "overfit" ? "Fit complexity against noise" : "Bias, variance and the fit",
      desc: mode === "overfit"
        ? "Raise the polynomial degree with noisy data: training error keeps falling while test error turns up."
        : "A polynomial fit to noisy samples, with the bias-variance decomposition of its test error.",
      alt: "Polynomial regression fits of increasing degree with training and test error"
    });
    var ctx = surface(p.canvas, W, H);
    var bars = document.createElement("canvas");
    p.controls.appendChild(bars);
    var bctx = surface(bars, 300, 74);

    var truth = function (x) { return 0.5 + 0.34 * Math.sin(2 * Math.PI * x); };
    var rand = mulberry32(7);
    var N = 22, trainX = [], trainY = [], testX = [], testY = [];
    for (var i = 0; i < N; i++) { var x = (i + 0.5) / N; trainX.push(x); trainY.push(truth(x)); }
    for (i = 0; i < 160; i++) { x = i / 159; testX.push(x); testY.push(truth(x)); }

    var state = { degree: 1, noise: 0.12 };
    var sigma = state.noise;

    function resample() {
      var r = mulberry32(19);
      trainY = trainX.map(function (x) { return truth(x) + sigma * gauss(r); });
    }

    function mse(coef, xs, ys) {
      var s = 0;
      for (var i = 0; i < xs.length; i++) { var e = polyVal(coef, xs[i]) - ys[i]; s += e * e; }
      return s / xs.length;
    }

    function decompose(deg) {
      // Monte-Carlo bias-variance decomposition over 40 training sets
      var R = 40, grid = 20, preds = [], r = mulberry32(101 + deg);
      for (var g = 0; g < grid; g++) preds.push([]);
      for (var rep = 0; rep < R; rep++) {
        var xs = trainX.slice(), ys = trainX.map(function (x) { return truth(x) + sigma * gauss(r); });
        var coef = polyFit(xs, ys, deg, 0);
        for (g = 0; g < grid; g++) preds[g].push(polyVal(coef, g / (grid - 1)));
      }
      var bias2 = 0, vari = 0;
      for (g = 0; g < grid; g++) {
        var mean = preds[g].reduce(function (a, b) { return a + b; }, 0) / R;
        var f = truth(g / (grid - 1));
        bias2 += Math.pow(mean - f, 2) / grid;
        vari += preds[g].reduce(function (a, v) { return a + (v - mean) * (v - mean); }, 0) / R / grid;
      }
      return { bias2: bias2, vari: vari, noise: sigma * sigma };
    }

    var deco = { bias2: 0, vari: 0, noise: 0 };
    var coef = null;

    function draw() {
      ctx = surface(p.canvas, W, H);
      axes(ctx, W, H, pad);
      var X = function (v) { return pad + v * (W - 2 * pad); };
      var Y = function (v) { return H - pad - v * (H - 2 * pad); };

      // truth
      ctx.strokeStyle = cssVar("--text-mute"); ctx.setLineDash([5, 5]); ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (var i = 0; i <= 100; i++) { var t = i / 100; var px = X(t), py = Y(truth(t)); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke(); ctx.setLineDash([]);

      // points
      ctx.fillStyle = COL.blue;
      for (i = 0; i < trainX.length; i++) {
        ctx.beginPath(); ctx.arc(X(trainX[i]), Y(trainY[i]), 3.2, 0, 6.2832); ctx.fill();
      }

      // fit
      coef = polyFit(trainX, trainY, state.degree, 1e-9);
      ctx.strokeStyle = COL.accent; ctx.lineWidth = 2.4; ctx.beginPath();
      var started = false;
      for (i = 0; i <= 300; i++) {
        t = i / 300;
        var v = polyVal(coef, t);
        if (!isFinite(v) || v < -0.6 || v > 1.7) { started = false; continue; }
        px = X(t); py = Y(v);
        if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.fillStyle = cssVar("--text-mute"); ctx.font = "11px system-ui, sans-serif";
      ctx.fillText("degree " + state.degree + " · noise σ = " + sigma.toFixed(2), pad + 6, pad + 14);

      var tr = mse(coef, trainX, trainY), te = mse(coef, testX, testY);
      deco = decompose(state.degree);

      // decomposition bars
      bctx = surface(bars, 300, 74);
      var tot = deco.bias2 + deco.vari + deco.noise || 1;
      var segs = [
        { v: deco.bias2, c: COL.blue, l: "bias²" },
        { v: deco.vari, c: COL.amber, l: "variance" },
        { v: deco.noise, c: COL.slate, l: "noise" }
      ];
      var bx = 4, by = 22, bw = 292, bh = 18;
      bctx.fillStyle = cssVar("--bg-sunken"); bctx.fillRect(0, 0, 300, 74);
      bctx.font = "10.5px system-ui, sans-serif"; bctx.fillStyle = cssVar("--text-mute");
      bctx.fillText("expected test error = bias² + variance + noise", 4, 12);
      var acc = 0;
      segs.forEach(function (s) {
        var w = (s.v / tot) * bw;
        bctx.fillStyle = s.c; bctx.fillRect(bx + acc, by, Math.max(1, w), bh);
        acc += w;
      });
      bctx.fillStyle = cssVar("--text-soft");
      var lx = 4;
      segs.forEach(function (s) {
        bctx.fillStyle = s.c; bctx.fillRect(lx, 50, 8, 8);
        bctx.fillStyle = cssVar("--text-soft");
        bctx.fillText(s.l + " " + s.v.toFixed(3), lx + 12, 58);
        lx += 100;
      });

      var floor = sigma * sigma;
      var verdict = deco.bias2 > 0.5 * floor && deco.bias2 >= deco.vari
        ? "underfitting: bias dominates, the class is too rigid"
        : deco.vari > 0.5 * floor ? "overfitting: variance dominates, the fit is unstable"
        : "balanced: bias and variance are both below the noise floor";
      ro.innerHTML = "<strong>train MSE</strong> " + tr.toFixed(4) + " &nbsp; <strong>test MSE</strong> " +
        te.toFixed(4) + " &nbsp; <strong>bias²</strong> " + deco.bias2.toFixed(4) +
        " &nbsp; <strong>variance</strong> " + deco.vari.toFixed(4) + " &nbsp; <strong>noise</strong> " +
        (sigma * sigma).toFixed(4) + "<br><strong>reading</strong> " + verdict + ".";
    }

    var ro = readout(p.controls);
    slider(p.controls, {
      label: "Polynomial degree", min: 1, max: 12, value: 1,
      on: function (v) { state.degree = v; draw(); }
    });
    slider(p.controls, {
      label: "Noise σ", min: 0, max: 0.25, step: 0.01, value: 0.12,
      fmt: function (v) { return v.toFixed(2); },
      on: function (v) { sigma = v; resample(); draw(); }
    });
    buttons(p.controls, [{ label: "Resample data", on: function () { resample(); draw(); } }]);

    resample();
    draw();
    redraws.push(draw);
  }

  V["bias-variance"] = function (box) { polyDemo(box, "bias"); };
  V["overfitting"] = function (box) { polyDemo(box, "overfit"); };

  /* ================================================================ 2. regression */
  V["regression"] = function (box) {
    var W = 520, H = 330, pad = 30;
    var p = panel(box, {
      title: "Residuals of a straight line",
      desc: "Drag the slope and intercept. The residuals are the vertical gaps; least squares picks the line that minimises their squared sum.",
      alt: "Scatter plot with a fitted line and residuals"
    });
    var ctx = surface(p.canvas, W, H);
    var rand = mulberry32(42);
    var pts = [];
    for (var i = 0; i < 26; i++) {
      var x = 0.08 + rand() * 0.84;
      pts.push({ x: x, y: Math.min(0.95, Math.max(0.05, 0.18 + 0.62 * x + 0.1 * gauss(rand))) });
    }
    // least squares in normalised coordinates
    var mx = pts.reduce(function (a, q) { return a + q.x; }, 0) / pts.length;
    var my = pts.reduce(function (a, q) { return a + q.y; }, 0) / pts.length;
    var sxy = pts.reduce(function (a, q) { return a + (q.x - mx) * (q.y - my); }, 0);
    var sxx = pts.reduce(function (a, q) { return a + (q.x - mx) * (q.x - mx); }, 0);
    var bOls = sxy / sxx, aOls = my - bOls * mx;

    var st = { a: 0.2, b: 0.4 };
    var ro = readout(p.controls);

    function draw() {
      ctx = surface(p.canvas, W, H);
      axes(ctx, W, H, pad);
      var X = function (v) { return pad + v * (W - 2 * pad); };
      var Y = function (v) { return H - pad - v * (H - 2 * pad); };
      var f = function (x) { return st.a + st.b * x; };

      var sse = 0;
      pts.forEach(function (q) {
        var pred = f(q.x), e = q.y - pred; sse += e * e;
        ctx.strokeStyle = "rgba(214,69,69,.55)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(X(q.x), Y(q.y)); ctx.lineTo(X(q.x), Y(pred)); ctx.stroke();
        ctx.fillStyle = COL.blue;
        ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), 3.2, 0, 6.2832); ctx.fill();
      });
      ctx.strokeStyle = COL.accent; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(X(0), Y(f(0))); ctx.lineTo(X(1), Y(f(1))); ctx.stroke();

      var my2 = pts.reduce(function (a, q) { return a + q.y; }, 0) / pts.length;
      var sst = pts.reduce(function (a, q) { return a + (q.y - my2) * (q.y - my2); }, 0);
      ro.innerHTML = "<strong>SSE</strong> " + sse.toFixed(3) + " &nbsp; <strong>R²</strong> " +
        (1 - sse / sst).toFixed(3) + " &nbsp; <strong>least squares</strong> y = " +
        aOls.toFixed(2) + " + " + bOls.toFixed(2) + "x";
    }

    slider(p.controls, {
      label: "Intercept a", min: 0, max: 0.8, step: 0.01, value: st.a,
      fmt: function (v) { return v.toFixed(2); },
      on: function (v) { st.a = v; draw(); }
    });
    slider(p.controls, {
      label: "Slope b", min: 0, max: 1.2, step: 0.01, value: st.b,
      fmt: function (v) { return v.toFixed(2); },
      on: function (v) { st.b = v; draw(); }
    });
    buttons(p.controls, [{
      label: "Snap to least squares", on: function () {
        st.a = aOls; st.b = bOls;
        p.controls.querySelectorAll('input[type="range"]').forEach(function (inp, k) {
          inp.value = k === 0 ? st.a : st.b;
          inp.dispatchEvent(new Event("input"));
        });
        draw();
      }
    }]);
    draw();
    redraws.push(draw);
  };

  /* ========================================================= 3. regularization */
  V["regularization"] = function (box) {
    var W = 520, H = 300, pad = 40;
    var p = panel(box, {
      title: "Coefficient shrinkage paths",
      desc: "Three correlated features, one true signal. As the penalty grows, ridge shrinks all coefficients smoothly while lasso drives some exactly to zero.",
      alt: "Coefficient paths for ridge and lasso regression"
    });
    var ctx = surface(p.canvas, W, H);
    var rand = mulberry32(11);
    var n = 60, X = [], y = [];
    for (var i = 0; i < n; i++) {
      var x1 = gauss(rand), x2 = 0.85 * x1 + 0.5 * gauss(rand), x3 = gauss(rand);
      X.push([x1, x2, x3]);
      y.push(2 * x1 + 1.6 * x2 + 0 * x3 + 0.35 * gauss(rand));
    }
    // standardise
    var means = [0, 1, 2].map(function (j) { return X.reduce(function (a, r) { return a + r[j]; }, 0) / n; });
    var sds = [0, 1, 2].map(function (j) {
      return Math.sqrt(X.reduce(function (a, r) { return a + Math.pow(r[j] - means[j], 2); }, 0) / n);
    });
    var Xs = X.map(function (r) { return r.map(function (v, j) { return (v - means[j]) / sds[j]; }); });

    function ridge(lam) {
      var A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0];
      for (var i = 0; i < n; i++) for (var j = 0; j < 3; j++) {
        b[j] += Xs[i][j] * y[i];
        for (var k = 0; k < 3; k++) A[j][k] += Xs[i][j] * Xs[i][k];
      }
      for (j = 0; j < 3; j++) A[j][j] += lam;
      return solve(A, b);
    }
    function lasso(lam) {
      // coordinate descent on the partially-residualised problem
      var beta = [0, 0, 0], r = y.slice();
      var norm = [0, 1, 2].map(function (j) { return Xs.reduce(function (a, row) { return a + row[j] * row[j]; }, 0); });
      for (var it = 0; it < 200; it++) {
        for (var j = 0; j < 3; j++) {
          var rho = 0, old = beta[j];
          for (var i = 0; i < n; i++) rho += Xs[i][j] * (r[i] + Xs[i][j] * old);
          var soft = Math.sign(rho) * Math.max(0, Math.abs(rho) - lam) / norm[j];
          beta[j] = soft;
          for (i = 0; i < n; i++) r[i] -= Xs[i][j] * (soft - old);
        }
      }
      return beta;
    }

    var lams = [];
    for (i = 0; i <= 40; i++) lams.push(Math.pow(10, -2 + (i / 40) * 3.2));
    var paths = { ridge: lams.map(ridge), lasso: lams.map(lasso) };
    var mode = "ridge", idx = 20;
    var ro = readout(p.controls);

    function draw() {
      ctx = surface(p.canvas, W, H);
      axes(ctx, W, H, pad);
      var xmax = Math.log10(lams[lams.length - 1]), xmin = Math.log10(lams[0]);
      var Xp = function (l) { return pad + ((Math.log10(l) - xmin) / (xmax - xmin)) * (W - 2 * pad); };
      var ymax = 2.4;
      var Yp = function (v) { return H - pad - ((v + 0.4) / (ymax + 0.4)) * (H - 2 * pad); };

      ctx.strokeStyle = cssVar("--border"); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, Yp(0)); ctx.lineTo(W - pad, Yp(0)); ctx.stroke();

      var cols = [COL.accent, COL.green, COL.amber];
      for (var jf = 0; jf < 3; jf++) {
        ctx.strokeStyle = cols[jf]; ctx.lineWidth = 2; ctx.beginPath();
        for (var kk = 0; kk < lams.length; kk++) {
          var px = Xp(lams[kk]), py = Yp(paths[mode][kk][jf]);
          kk ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.stroke();
      }

      var cur = paths[mode][idx];
      ctx.strokeStyle = cssVar("--text-mute"); ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(Xp(lams[idx]), pad); ctx.lineTo(Xp(lams[idx]), H - pad); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = cssVar("--text-mute"); ctx.font = "10.5px system-ui, sans-serif";
      ctx.fillText("λ (log scale) →", W - pad - 84, H - pad + 22);
      ctx.save(); ctx.translate(12, pad + 70); ctx.rotate(-Math.PI / 2);
      ctx.fillText("coefficient", 0, 0); ctx.restore();
      ctx.fillStyle = cssVar("--text-soft");
      ["x₁", "x₂", "x₃"].forEach(function (lab, j) {
        ctx.fillStyle = cols[j];
        ctx.fillRect(pad + 8 + j * 52, pad + 8, 8, 8);
        ctx.fillStyle = cssVar("--text-soft");
        ctx.fillText(lab, pad + 20 + j * 52, pad + 16);
      });

      ro.innerHTML = "<strong>" + mode + "</strong> at λ = " + lams[idx].toFixed(3) + ": β = [" +
        cur.map(function (v) { return v.toFixed(2); }).join(", ") + "]" +
        (mode === "lasso" ? " &nbsp;— zeros are exact sparsity, not tiny numbers." : " &nbsp;— all three stay non-zero.");
    }

    select(p.controls, {
      label: "Penalty", value: "ridge",
      options: [{ value: "ridge", label: "Ridge (L2)" }, { value: "lasso", label: "Lasso (L1)" }],
      on: function (v) { mode = v; draw(); }
    });
    slider(p.controls, {
      label: "log₁₀ λ", min: 0, max: 40, value: 20,
      on: function (v) { idx = v; draw(); }
    });
    draw();
    redraws.push(draw);
  };

  /* ============================================================ 4. tree split */
  V["tree-split"] = function (box) {
    var W = 520, H = 280, pad = 30;
    var p = panel(box, {
      title: "Impurity of a single split",
      desc: "One feature, two classes, one threshold. Move the cut and watch the weighted impurity; the best split is where the weighted child impurity is smallest.",
      alt: "Points along one axis split by a threshold, with impurity values"
    });
    var ctx = surface(p.canvas, W, H);
    var rand = mulberry32(5);
    var pts = [];
    for (var i = 0; i < 18; i++) pts.push({ x: 0.04 + rand() * 0.42, c: 0 });
    for (i = 0; i < 14; i++) pts.push({ x: 0.58 + rand() * 0.4, c: 1 });
    // a little overlap: no split is perfect, which is the realistic case
    pts.push({ x: 0.36, c: 1 }, { x: 0.44, c: 1 }, { x: 0.58, c: 0 }, { x: 0.64, c: 0 });
    pts.sort(function (a, b) { return a.x - b.x; });
    var th = 0.5, crit = "gini";
    var ro = readout(p.controls);

    function impurity(counts) {
      var tot = counts[0] + counts[1];
      if (!tot) return 0;
      var p1 = counts[0] / tot;
      if (crit === "gini") return 1 - p1 * p1 - (1 - p1) * (1 - p1);
      if (crit === "entropy") {
        var h = 0;
        [p1, 1 - p1].forEach(function (q) { if (q > 0) h -= q * Math.log2(q); });
        return h;
      }
      return 1 - Math.max(p1, 1 - p1); // misclassification error
    }

    function evaluate(t) {
      var L = [0, 0], R = [0, 0];
      pts.forEach(function (q) { (q.x <= t ? L : R)[q.c]++; });
      var nl = L[0] + L[1], nr = R[0] + R[1], n = nl + nr;
      var w = (nl / n) * impurity(L) + (nr / n) * impurity(R);
      var root = [0, 0];
      pts.forEach(function (q) { root[q.c]++; });
      return { L: L, R: R, nl: nl, nr: nr, w: w, gain: impurity(root) - w, root: root };
    }

    function best() {
      var cands = [];
      for (var i = 0; i < pts.length - 1; i++) if (pts[i].x !== pts[i + 1].x) cands.push((pts[i].x + pts[i + 1].x) / 2);
      var b = cands[0], bv = Infinity;
      cands.forEach(function (c) { var e = evaluate(c); if (e.w < bv) { bv = e.w; b = c; } });
      return b;
    }

    function draw() {
      ctx = surface(p.canvas, W, H);
      axes(ctx, W, H, pad);
      var X = function (v) { return pad + v * (W - 2 * pad); };
      var base = H - pad - 30;
      var e = evaluate(th);

      // shaded regions
      ctx.fillStyle = "rgba(59,76,224,.07)"; ctx.fillRect(X(0), pad, X(th) - X(0), base - pad);
      ctx.fillStyle = "rgba(23,166,115,.07)"; ctx.fillRect(X(th), pad, X(1) - X(th), base - pad);
      ctx.strokeStyle = COL.accent; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(X(th), pad); ctx.lineTo(X(th), base + 26); ctx.stroke();

      pts.forEach(function (q) {
        ctx.fillStyle = q.c === 0 ? COL.accent : COL.green;
        ctx.beginPath(); ctx.arc(X(q.x), base - 6 - (q.c === 0 ? 16 : 0), 4, 0, 6.2832); ctx.fill();
      });

      // proportion bars
      [["left", e.L, e.nl, X(0), X(th)], ["right", e.R, e.nr, X(th), X(1)]].forEach(function (g) {
        var x0 = g[3] + 4, x1 = g[4] - 4, w = Math.max(0, x1 - x0), y = base + 4;
        if (g[2] === 0) return;
        var f0 = g[1][0] / g[2];
        ctx.fillStyle = COL.accent; ctx.fillRect(x0, y, w * f0, 12);
        ctx.fillStyle = COL.green; ctx.fillRect(x0 + w * f0, y, w * (1 - f0), 12);
        ctx.fillStyle = cssVar("--text-mute"); ctx.font = "10.5px system-ui, sans-serif";
        ctx.fillText(g[2] + " pts", x0 + 2, y + 26);
      });

      ctx.fillStyle = cssVar("--text-soft"); ctx.font = "11px system-ui, sans-serif";
      ctx.fillText("threshold = " + th.toFixed(3), pad + 6, pad + 14);
      ro.innerHTML = "<strong>" + crit + "</strong> before " + impurity(e.root).toFixed(4) +
        " → weighted after <strong>" + e.w.toFixed(4) + "</strong> &nbsp; (gain " + e.gain.toFixed(4) + ")" +
        "<br>left: " + e.L[0] + "/" + e.L[1] + " &nbsp; right: " + e.R[0] + "/" + e.R[1] +
        " &nbsp; best threshold on this data = " + best().toFixed(3);
    }

    select(p.controls, {
      label: "Criterion", value: "gini",
      options: [{ value: "gini", label: "Gini impurity" }, { value: "entropy", label: "Entropy" }, { value: "error", label: "Misclassification error" }],
      on: function (v) { crit = v; draw(); }
    });
    slider(p.controls, {
      label: "Split threshold", min: 0.05, max: 0.95, step: 0.005, value: 0.5,
      fmt: function (v) { return v.toFixed(3); },
      on: function (v) { th = v; draw(); }
    });
    buttons(p.controls, [{ label: "Jump to best split", on: function () {
      th = best();
      var inp = p.controls.querySelector('input[type="range"]');
      inp.value = th; inp.dispatchEvent(new Event("input"));
    } }]);
    draw();
    redraws.push(draw);
  };

  /* ================================================================== 5. KNN */
  V["knn"] = function (box) {
    var W = 480, H = 380, pad = 18;
    var p = panel(box, {
      title: "Decision regions for k-nearest neighbours",
      desc: "Click the plot to move the query point (cross). The ring marks the k neighbours that vote.",
      alt: "k-nearest neighbour decision regions with a query point"
    });
    var ctx = surface(p.canvas, W, H);
    var rand = mulberry32(23);
    var pts = [];
    for (var i = 0; i < 20; i++) pts.push({ x: 0.18 + 0.16 * rand(), y: 0.2 + 0.16 * rand(), c: 0 });
    for (i = 0; i < 20; i++) pts.push({ x: 0.66 + 0.16 * rand(), y: 0.62 + 0.16 * rand(), c: 1 });
    var k = 5, query = { x: 0.5, y: 0.5 }, action = "query";
    var ro = readout(p.controls);

    function nearest(q, kk) {
      return pts.map(function (p2, i) { return { i: i, d: Math.hypot(p2.x - q.x, p2.y - q.y) }; })
        .sort(function (a, b) { return a.d - b.d; }).slice(0, kk);
    }

    function draw() {
      ctx = surface(p.canvas, W, H);
      axes(ctx, W, H, pad);
      var X = function (v) { return pad + v * (W - 2 * pad); };
      var Y = function (v) { return H - pad - v * (H - 2 * pad); };

      var step = 8;
      for (var px = pad; px < W - pad; px += step) {
        for (var py = pad; py < H - pad; py += step) {
          var q = { x: (px - pad) / (W - 2 * pad), y: (H - pad - py) / (H - 2 * pad) };
          var nb = nearest(q, k), v0 = 0;
          nb.forEach(function (n) { v0 += pts[n.i].c ? 1 : 0; });
          var share = v0 / k;
          ctx.fillStyle = share >= 0.5
            ? "rgba(23,166,115," + (0.06 + 0.34 * Math.abs(share - 0.5) * 2) + ")"
            : "rgba(59,76,224," + (0.06 + 0.34 * Math.abs(share - 0.5) * 2) + ")";
          ctx.fillRect(px, py, step, step);
        }
      }

      pts.forEach(function (p2) {
        ctx.fillStyle = p2.c === 0 ? COL.accent : COL.green;
        ctx.beginPath(); ctx.arc(X(p2.x), Y(p2.y), 3.6, 0, 6.2832); ctx.fill();
      });

      var nb = nearest(query, k), votes = [0, 0], maxd = 0;
      nb.forEach(function (n) {
        votes[pts[n.i].c]++;
        maxd = Math.max(maxd, n.d);
        ctx.strokeStyle = cssVar("--text-mute"); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(X(query.x), Y(query.y)); ctx.lineTo(X(pts[n.i].x), Y(pts[n.i].y)); ctx.stroke();
        ctx.strokeStyle = pts[n.i].c === 0 ? COL.accent : COL.green; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(X(pts[n.i].x), Y(pts[n.i].y), 7, 0, 6.2832); ctx.stroke();
      });
      ctx.strokeStyle = cssVar("--text"); ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.arc(X(query.x), Y(query.y), maxd * (W - 2 * pad), 0, 6.2832); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = cssVar("--text"); ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(X(query.x) - 7, Y(query.y)); ctx.lineTo(X(query.x) + 7, Y(query.y));
      ctx.moveTo(X(query.x), Y(query.y) - 7); ctx.lineTo(X(query.x), Y(query.y) + 7);
      ctx.stroke();

      var label = votes[0] === votes[1] ? "tie — most implementations break it by distance" :
        (votes[1] > votes[0] ? "class B (green)" : "class A (indigo)");
      ro.innerHTML = "<strong>k = " + k + "</strong> → votes A " + votes[0] + " : B " + votes[1] +
        " &nbsp; prediction <strong>" + label + "</strong>";
    }

    function toWorld(ev) {
      var r = p.canvas.getBoundingClientRect();
      var sx = p.canvas.width / (window.devicePixelRatio || 1) / r.width;
      var cx = (ev.clientX - r.left) * sx, cy = (ev.clientY - r.top) * (p.canvas.height / (window.devicePixelRatio || 1) / r.height);
      return {
        x: Math.min(1, Math.max(0, (cx - pad) / (W - 2 * pad))),
        y: Math.min(1, Math.max(0, (H - pad - cy) / (H - 2 * pad)))
      };
    }
    p.canvas.addEventListener("pointerdown", function (ev) {
      var w = toWorld(ev);
      if (action === "query") query = w;
      else if (action === "remove") {
        var n = nearest(w, 1)[0];
        if (n && n.d < 0.06) pts.splice(n.i, 1);
      } else {
        pts.push({ x: w.x, y: w.y, c: action === "a" ? 0 : 1 });
      }
      draw();
    });

    slider(p.controls, { label: "k (neighbours)", min: 1, max: 15, value: 5, on: function (v) { k = v; draw(); } });
    select(p.controls, {
      label: "Click does", value: "query",
      options: [
        { value: "query", label: "Move the query point" },
        { value: "a", label: "Add a class A point" },
        { value: "b", label: "Add a class B point" },
        { value: "remove", label: "Remove nearest point" }
      ],
      on: function (v) { action = v; }
    });
    draw();
    redraws.push(draw);
  };

  /* ================================================================== 6. SVM */
  function smo(kernel, X, y, C, tol, maxPass) {
    var n = X.length, alpha = new Float64Array(n), b = 0;
    var K = [];
    for (var i = 0; i < n; i++) { K.push([]); for (var j = 0; j < n; j++) K[i].push(kernel(X[i], X[j])); }
    function f(i) {
      var s = 0;
      for (var t = 0; t < n; t++) s += alpha[t] * y[t] * K[t][i];
      return s + b;
    }
    var rnd = mulberry32(3);
    for (var pass = 0; pass < maxPass; pass++) {
      var changed = 0;
      for (i = 0; i < n; i++) {
        var Ei = f(i) - y[i];
        if ((y[i] * Ei < -tol && alpha[i] < C) || (y[i] * Ei > tol && alpha[i] > 0)) {
          var j2 = Math.floor(rnd() * (n - 1)); if (j2 >= i) j2++;
          var Ej = f(j2) - y[j2];
          var ai = alpha[i], aj = alpha[j2], L, H;
          if (y[i] !== y[j2]) { L = Math.max(0, aj - ai); H = Math.min(C, C + aj - ai); }
          else { L = Math.max(0, aj + ai - C); H = Math.min(C, aj + ai); }
          if (L >= H) continue;
          var eta = 2 * K[i][j2] - K[i][i] - K[j2][j2];
          if (eta >= 0) continue;
          var ajNew = aj - (y[j2] * (Ei - Ej)) / eta;
          ajNew = Math.min(H, Math.max(L, ajNew));
          if (Math.abs(ajNew - aj) < 1e-6) continue;
          alpha[j2] = ajNew;
          alpha[i] = ai + y[i] * y[j2] * (aj - ajNew);
          var b1 = b - Ei - y[i] * (alpha[i] - ai) * K[i][i] - y[j2] * (alpha[j2] - aj) * K[i][j2];
          var b2 = b - Ej - y[i] * (alpha[i] - ai) * K[i][j2] - y[j2] * (alpha[j2] - aj) * K[j2][j2];
          if (alpha[i] > 1e-8 && alpha[i] < C) b = b1;
          else if (alpha[j2] > 1e-8 && alpha[j2] < C) b = b2;
          else b = (b1 + b2) / 2;
          changed++;
        }
      }
      if (!changed) break;
    }
    return { alpha: alpha, b: b, K: K };
  }

  V["svm-margin"] = function (box) {
    var W = 480, H = 380, pad = 18;
    var p = panel(box, {
      title: "Margin, slack and the kernel",
      desc: "Support vectors are ringed. Small C allows slack and a wider, softer boundary; large C insists on separating everything.",
      alt: "SVM decision boundary with support vectors, C and kernel controls"
    });
    var ctx = surface(p.canvas, W, H);
    var rand = mulberry32(31);
    var pts = [];
    for (var i = 0; i < 16; i++) pts.push({ x: 0.22 + 0.14 * rand(), y: 0.24 + 0.16 * rand(), c: -1 });
    for (i = 0; i < 16; i++) pts.push({ x: 0.6 + 0.16 * rand(), y: 0.6 + 0.14 * rand(), c: 1 });
    // a couple of overlapping points so slack matters
    pts.push({ x: 0.46, y: 0.52, c: 1 });
    pts.push({ x: 0.42, y: 0.34, c: -1 });

    var st = { C: 1, gamma: 6, kernel: "rbf" };
    var ro = readout(p.controls);

    function kern(a, b) {
      var d2 = Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2);
      if (st.kernel === "linear") return a.x * b.x + a.y * b.y;
      if (st.kernel === "poly") return Math.pow(a.x * b.x + a.y * b.y + 1, 2);
      return Math.exp(-st.gamma * d2);
    }

    function draw() {
      ctx = surface(p.canvas, W, H);
      axes(ctx, W, H, pad);
      var X = pts.map(function (q) { return q; }), y = pts.map(function (q) { return q.c; });
      var model = smo(kern, X, y, st.C, 1e-3, 12);

      function fval(q) {
        var s = model.b;
        for (var t = 0; t < pts.length; t++) if (model.alpha[t] > 1e-8) s += model.alpha[t] * y[t] * kern(pts[t], q);
        return s;
      }

      var step = 7;
      for (var px = pad; px < W - pad; px += step) {
        for (var py = pad; py < H - pad; py += step) {
          var q = { x: (px - pad) / (W - 2 * pad), y: (H - pad - py) / (H - 2 * pad) };
          var v = fval(q), a = Math.min(0.4, Math.abs(v) * 0.55);
          ctx.fillStyle = v > 0 ? "rgba(23,166,115," + a + ")" : "rgba(59,76,224," + a + ")";
          ctx.fillRect(px, py, step, step);
        }
      }

      var svCount = 0;
      pts.forEach(function (q, idx) {
        var isSv = model.alpha[idx] > 1e-5;
        if (isSv) svCount++;
        ctx.fillStyle = q.c > 0 ? COL.green : COL.accent;
        ctx.beginPath(); ctx.arc(pad + q.x * (W - 2 * pad), H - pad - q.y * (H - 2 * pad), 3.8, 0, 6.2832); ctx.fill();
        if (isSv) {
          ctx.strokeStyle = cssVar("--text"); ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(pad + q.x * (W - 2 * pad), H - pad - q.y * (H - 2 * pad), 8, 0, 6.2832); ctx.stroke();
        }
      });

      var margin = 0;
      if (st.kernel === "linear") {
        var wx = 0, wy = 0;
        pts.forEach(function (q, idx) { if (model.alpha[idx] > 1e-8) { wx += model.alpha[idx] * y[idx] * q.x; wy += model.alpha[idx] * y[idx] * q.y; } });
        margin = 1 / Math.hypot(wx, wy);
      }

      ro.innerHTML = "<strong>" + st.kernel + " kernel</strong> · C = " + st.C + " · support vectors " +
        svCount + " / " + pts.length +
        (st.kernel === "linear" ? " · geometric margin 2‖w‖⁻¹ = " + (2 * margin).toFixed(3) : " · RBF has no closed-form margin") +
        "<br>Points inside the margin, or on the wrong side, are the ones with slack ξ &gt; 0.";
    }

    select(p.controls, {
      label: "Kernel", value: "rbf",
      options: [{ value: "linear", label: "Linear" }, { value: "poly", label: "Polynomial (d = 2)" }, { value: "rbf", label: "RBF / Gaussian" }],
      on: function (v) { st.kernel = v; draw(); }
    });
    slider(p.controls, {
      label: "C (log scale)", min: 0, max: 40, value: 20,
      on: function (v) { st.C = Math.pow(10, -1.5 + (v / 40) * 3.5); draw(); }
    });
    slider(p.controls, {
      label: "γ (RBF width)", min: 1, max: 40, value: 6,
      on: function (v) { st.gamma = v; draw(); }
    });
    draw();
    redraws.push(draw);
  };

  /* =============================================================== 7. k-means */
  V["kmeans"] = function (box) {
    var W = 480, H = 360, pad = 16;
    var p = panel(box, {
      title: "Lloyd's algorithm, one step at a time",
      desc: "Assign every point to its nearest centroid, then move each centroid to the mean of its points. The objective can only fall.",
      alt: "k-means clustering with animated centroid updates"
    });
    var ctx = surface(p.canvas, W, H);
    var rand = mulberry32(77);
    var centers = [{ x: 0.28, y: 0.3 }, { x: 0.7, y: 0.36 }, { x: 0.5, y: 0.74 }];
    var pts = [];
    centers.forEach(function (c) {
      for (var i = 0; i < 34; i++) pts.push({ x: Math.min(0.97, Math.max(0.03, c.x + 0.075 * gauss(rand))), y: Math.min(0.97, Math.max(0.03, c.y + 0.075 * gauss(rand))) });
    });
    var k = 3, cents = [], assign = [], inertia = 0, steps = 0, timer = null;
    var cols = [COL.accent, COL.green, COL.amber, COL.accent2, COL.blue, COL.red];
    var ro = readout(p.controls);

    function initCents() {
      cents = [];
      for (var i = 0; i < k; i++) {
        var c = centers[i % centers.length];
        cents.push({ x: Math.min(0.95, Math.max(0.05, c.x + (rand() - 0.5) * 0.28)), y: Math.min(0.95, Math.max(0.05, c.y + (rand() - 0.5) * 0.28)) });
      }
      assign = pts.map(function (q) {
        var best = 0, bd = Infinity;
        cents.forEach(function (c, j) { var d = Math.pow(c.x - q.x, 2) + Math.pow(c.y - q.y, 2); if (d < bd) { bd = d; best = j; } });
        return best;
      });
      steps = 0;
      inertia = pts.reduce(function (a, q, k) {
        var c = cents[assign[k]];
        return a + Math.pow(c.x - q.x, 2) + Math.pow(c.y - q.y, 2);
      }, 0);
    }

    function step() {
      var changed = false;
      pts.forEach(function (q, i) {
        var best = 0, bd = Infinity;
        cents.forEach(function (c, j) { var d = Math.pow(c.x - q.x, 2) + Math.pow(c.y - q.y, 2); if (d < bd) { bd = d; best = j; } });
        if (assign[i] !== best) { assign[i] = best; changed = true; }
      });
      var sums = cents.map(function () { return { x: 0, y: 0, n: 0 }; });
      pts.forEach(function (q, i) { sums[assign[i]].x += q.x; sums[assign[i]].y += q.y; sums[assign[i]].n++; });
      sums.forEach(function (s, j) { if (s.n) { cents[j].x = s.x / s.n; cents[j].y = s.y / s.n; } });
      inertia = pts.reduce(function (a, q, i) {
        var c = cents[assign[i]];
        return a + Math.pow(c.x - q.x, 2) + Math.pow(c.y - q.y, 2);
      }, 0);
      steps++;
      return changed;
    }

    function draw() {
      ctx = surface(p.canvas, W, H);
      axes(ctx, W, H, pad);
      var X = function (v) { return pad + v * (W - 2 * pad); };
      var Y = function (v) { return H - pad - v * (H - 2 * pad); };

      pts.forEach(function (q, i) {
        var a = assign[i];
        ctx.fillStyle = a < 0 ? cssVar("--text-mute") : cols[a % cols.length];
        ctx.globalAlpha = 0.72;
        ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), 3.4, 0, 6.2832); ctx.fill();
      });
      ctx.globalAlpha = 1;

      cents.forEach(function (c, j) {
        ctx.strokeStyle = cols[j % cols.length]; ctx.lineWidth = 2;
        ctx.fillStyle = cssVar("--bg-elev");
        ctx.beginPath(); ctx.arc(X(c.x), Y(c.y), 7, 0, 6.2832); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(c.x) - 4, Y(c.y)); ctx.lineTo(X(c.x) + 4, Y(c.y));
        ctx.moveTo(X(c.x), Y(c.y) - 4); ctx.lineTo(X(c.x), Y(c.y) + 4); ctx.stroke();
      });

      ro.innerHTML = "<strong>k = " + k + "</strong> · step " + steps + " · WCSS/inertia = " +
        (isFinite(inertia) ? inertia.toFixed(4) : "—") + " · " + pts.length + " points";
    }

    function run() {
      if (timer) { clearInterval(timer); timer = null; return; }
      timer = setInterval(function () {
        if (!document.body.contains(p.canvas)) { clearInterval(timer); timer = null; return; }
        var changed = step();
        draw();
        if (!changed) { clearInterval(timer); timer = null; }
      }, 420);
    }

    slider(p.controls, {
      label: "Clusters k", min: 2, max: 6, value: 3,
      on: function (v) { k = v; if (timer) { clearInterval(timer); timer = null; } initCents(); draw(); }
    });
    buttons(p.controls, [
      { label: "One step", on: function () { step(); draw(); } },
      { label: "Run / pause", on: run },
      { label: "Re-initialise", on: function () { if (timer) { clearInterval(timer); timer = null; } initCents(); draw(); } }
    ]);
    initCents();
    draw();
    redraws.push(draw);
  };

  /* ================================================================ 8. DBSCAN */
  V["dbscan"] = function (box) {
    var W = 480, H = 360, pad = 16;
    var p = panel(box, {
      title: "Core, border and noise points",
      desc: "Raise ε and more points fall inside each other's neighbourhood; lower minPts and sparse regions qualify as dense.",
      alt: "DBSCAN clustering showing core, border and noise points"
    });
    var ctx = surface(p.canvas, W, H);
    var rand = mulberry32(91);
    var pts = [], i;
    [[0.24, 0.32, 0.07], [0.62, 0.3, 0.05], [0.5, 0.74, 0.09]].forEach(function (c) {
      for (var k = 0; k < 26; k++) pts.push({ x: Math.min(0.97, Math.max(0.03, c[0] + c[2] * gauss(rand))), y: Math.min(0.97, Math.max(0.03, c[1] + c[2] * gauss(rand))) });
    });
    for (i = 0; i < 9; i++) pts.push({ x: 0.08 + rand() * 0.86, y: 0.08 + rand() * 0.86, noise: true });

    var eps = 0.06, minPts = 6;
    var ro = readout(p.controls);
    var cols = [COL.accent, COL.green, COL.amber, COL.accent2, COL.blue, COL.red];

    function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

    function run() {
      var nb = pts.map(function (q) { return pts.map(function (r, j) { return j; }).filter(function (j) { return dist(q, pts[j]) <= eps; }); });
      var core = nb.map(function (n) { return n.length >= minPts; });
      var label = pts.map(function () { return -1; }), cluster = 0;
      for (var i = 0; i < pts.length; i++) {
        if (!core[i] || label[i] !== -1) continue;
        var queue = [i];
        label[i] = cluster;
        while (queue.length) {
          var q = queue.shift();
          nb[q].forEach(function (j) {
            if (label[j] === -1) { label[j] = cluster; if (core[j]) queue.push(j); }
          });
        }
        cluster++;
      }
      return { label: label, core: core, k: cluster };
    }

    function draw() {
      ctx = surface(p.canvas, W, H);
      axes(ctx, W, H, pad);
      var X = function (v) { return pad + v * (W - 2 * pad); };
      var Y = function (v) { return H - pad - v * (H - 2 * pad); };
      var res = run(), nCore = 0, nBorder = 0, nNoise = 0;

      pts.forEach(function (q, i) {
        if (res.core[i]) nCore++;
        else if (res.label[i] > -1) nBorder++;
        else nNoise++;
      });

      // epsilon circles on core points
      ctx.strokeStyle = "rgba(136,146,166,.28)"; ctx.lineWidth = 1;
      pts.forEach(function (q, i) {
        if (!res.core[i]) return;
        ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), eps * (W - 2 * pad), 0, 6.2832); ctx.stroke();
      });

      pts.forEach(function (q, i) {
        var l = res.label[i];
        if (l === -1) { ctx.fillStyle = cssVar("--text-mute"); ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), 3, 0, 6.2832); ctx.fill(); return; }
        ctx.fillStyle = cols[l % cols.length];
        if (res.core[i]) { ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), 4.2, 0, 6.2832); ctx.fill(); }
        else {
          ctx.strokeStyle = cols[l % cols.length]; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), 4, 0, 6.2832); ctx.stroke();
        }
      });

      ro.innerHTML = "<strong>" + res.k + " clusters</strong> · core " + nCore + " · border " + nBorder +
        " · noise " + nNoise + "<br>Filled = core, hollow = border, grey = noise.";
    }

    slider(p.controls, {
      label: "ε (radius)", min: 0.02, max: 0.2, step: 0.005, value: 0.06,
      fmt: function (v) { return v.toFixed(3); },
      on: function (v) { eps = v; draw(); }
    });
    slider(p.controls, { label: "minPts", min: 2, max: 12, value: 6, on: function (v) { minPts = v; draw(); } });
    draw();
    redraws.push(draw);
  };

  /* =========================================== 9. hierarchical + OPTICS plot */
  V["hierarchical"] = function (box) {
    var W = 520, H = 330, pad = 30;
    var p = panel(box, {
      title: "Dendrogram and reachability",
      desc: "Agglomerative merging with the chosen linkage, and the OPTICS reachability plot of the same points. Valleys in the reachability plot are clusters.",
      alt: "Dendrogram and OPTICS reachability plot"
    });
    var ctx = surface(p.canvas, W, H);
    var rand = mulberry32(61);
    var pts = [];
    [[0.2, 0.3, 0.06], [0.55, 0.25, 0.05], [0.42, 0.72, 0.07]].forEach(function (c) {
      for (var i = 0; i < 5; i++) pts.push({ x: c[0] + c[2] * gauss(rand), y: c[1] + c[2] * gauss(rand) });
    });
    var mode = "dendro", linkage = "average";
    var ro = readout(p.controls);

    function d(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
    function clusterDist(A, B) {
      var sum = 0, cnt = 0, mn = Infinity, mx = -Infinity;
      A.members.forEach(function (i) {
        B.members.forEach(function (j) {
          var dd = d(pts[i], pts[j]);
          sum += dd; cnt++;
          if (dd < mn) mn = dd;
          if (dd > mx) mx = dd;
        });
      });
      if (linkage === "single") return mn;
      if (linkage === "complete") return mx;
      return sum / cnt;
    }

    function agglomerate() {
      var clusters = pts.map(function (q, i) { return { members: [i], pos: i, height: 0 }; });
      var merges = [], seq = pts.length;
      while (clusters.length > 1) {
        var bi = 0, bj = 1, bd = Infinity;
        for (var i = 0; i < clusters.length; i++) for (var j = i + 1; j < clusters.length; j++) {
          var dd = clusterDist(clusters[i], clusters[j]);
          if (dd < bd) { bd = dd; bi = i; bj = j; }
        }
        var A = clusters[bi], B = clusters[bj];
        merges.push({ a: A, b: B, h: bd, id: seq++ });
        var merged = { members: A.members.concat(B.members), pos: (A.pos * A.members.length + B.pos * B.members.length) / (A.members.length + B.members.length), height: bd };
        clusters = clusters.filter(function (c, k) { return k !== bi && k !== bj; });
        clusters.push(merged);
      }
      return merges;
    }

    function optics() {
      // core distance = distance to the minSamples-th nearest point (self excluded)
      var minSamples = 3, n = pts.length;
      var core = [], processed = new Array(n).fill(false), order = [], reach = [];
      for (var i = 0; i < n; i++) {
        var ds = pts.map(function (q, j) { return j === i ? Infinity : d(pts[i], q); })
          .sort(function (a, b) { return a - b; });
        core.push(ds[minSamples - 1]);
      }
      var seedIdx = [], seedReach = [];
      function update(p) {
        for (var q = 0; q < n; q++) {
          if (processed[q]) continue;
          var r = Math.max(core[p], d(pts[p], pts[q]));
          var at = seedIdx.indexOf(q);
          if (at === -1) { seedIdx.push(q); seedReach.push(r); }
          else if (r < seedReach[at]) seedReach[at] = r;
        }
      }
      for (var s = 0; s < n; s++) {
        if (processed[s]) continue;
        processed[s] = true; order.push(s); reach.push(undefined);
        if (core[s] <= 0.35) update(s);
        while (seedIdx.length) {
          var bi = 0;
          for (var k = 1; k < seedReach.length; k++) if (seedReach[k] < seedReach[bi]) bi = k;
          var j = seedIdx[bi], rj = seedReach[bi];
          seedIdx.splice(bi, 1); seedReach.splice(bi, 1);
          if (processed[j]) continue;
          processed[j] = true; order.push(j); reach.push(rj);
          if (core[j] <= 0.35) update(j);
        }
      }
      return { order: order, reach: reach };
    }

    function draw() {
      ctx = surface(p.canvas, W, H);
      axes(ctx, W, H, pad);

      if (mode === "dendro") {
        var merges = agglomerate();
        var maxH = merges[merges.length - 1].h || 1;
        var n = pts.length, slot = (W - 2 * pad) / (n - 1);
        var X = function (i) { return pad + i * slot; };
        var Y = function (h) { return H - pad - (h / maxH) * (H - 2 * pad - 10); };
        merges.forEach(function (m) {
          var xa = X(m.a.pos), xb = X(m.b.pos), y = Y(m.h);
          ctx.strokeStyle = cssVar("--text-mute"); ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(xa, Y(m.a.height)); ctx.lineTo(xa, y);
          ctx.lineTo(xb, y); ctx.lineTo(xb, Y(m.b.height));
          ctx.stroke();
        });
        pts.forEach(function (q, i) {
          ctx.fillStyle = COL.accent;
          ctx.beginPath(); ctx.arc(X(i), H - pad, 2.6, 0, 6.2832); ctx.fill();
        });
        ctx.fillStyle = cssVar("--text-mute"); ctx.font = "10.5px system-ui, sans-serif";
        ctx.fillText("merge height (distance) →", pad + 4, pad + 12);
        ro.innerHTML = "<strong>" + linkage + " linkage</strong> · " + pts.length +
          " points · final merge height " + merges[merges.length - 1].h.toFixed(3) +
          " · cut the tree where the vertical gaps are largest to choose k.";
      } else {
        var res = optics();
        var vals = res.reach.map(function (r) { return r == null ? 0 : r; });
        var mx = Math.max.apply(null, vals) || 1;
        var bw = (W - 2 * pad) / vals.length;
        vals.forEach(function (v, i) {
          var h = (v / mx) * (H - 2 * pad - 10);
          ctx.fillStyle = v ? COL.accent : cssVar("--border-strong");
          ctx.fillRect(pad + i * bw + 1, H - pad - h, Math.max(1, bw - 2), h);
        });
        ctx.fillStyle = cssVar("--text-mute"); ctx.font = "10.5px system-ui, sans-serif";
        ctx.fillText("points in OPTICS processing order →", pad + 4, pad + 12);
        ro.innerHTML = "<strong>reachability plot</strong> · " + pts.length +
          " points · deep valleys separated by high peaks indicate clusters; there is no single ε to choose.";
      }
    }

    select(p.controls, {
      label: "View", value: "dendro",
      options: [{ value: "dendro", label: "Dendrogram" }, { value: "optics", label: "OPTICS reachability" }],
      on: function (v) { mode = v; draw(); }
    });
    select(p.controls, {
      label: "Linkage", value: "average",
      options: [{ value: "single", label: "Single" }, { value: "complete", label: "Complete" }, { value: "average", label: "Average" }],
      on: function (v) { linkage = v; draw(); }
    });
    draw();
    redraws.push(draw);
  };

  /* =============================================================== 10. apriori */
  V["apriori"] = function (box) {
    var p = panel(box, {
      title: "Frequent itemsets and rules",
      desc: "Ten baskets. Raise the support threshold and itemsets disappear; raise confidence and weak rules are dropped.",
      alt: "Apriori frequent itemsets and association rules table",
      canvas: false
    });
    var baskets = [
      ["bread", "milk"], ["bread", "diaper", "beer", "eggs"], ["milk", "diaper", "beer", "cola"],
      ["bread", "milk", "diaper", "beer"], ["bread", "milk", "diaper", "cola"],
      ["milk", "diaper", "beer"], ["bread", "beer", "eggs"], ["bread", "milk", "diaper", "beer", "eggs"],
      ["milk", "cola"], ["bread", "milk", "diaper", "beer"]
    ];
    var items = ["bread", "milk", "diaper", "beer", "eggs", "cola"];
    var minSup = 3, minConf = 0.5;
    var ro = readout(p.controls);
    ro.style.maxHeight = "260px";
    ro.style.overflow = "auto";

    function count(sub) {
      return baskets.filter(function (b) { return sub.every(function (i) { return b.indexOf(i) > -1; }); }).length;
    }

    function apriori() {
      var freq = [], level = items.map(function (i) { return [i]; });
      while (level.length) {
        var keep = level.filter(function (s) { return count(s) >= minSup; });
        freq = freq.concat(keep);
        var next = [];
        keep.forEach(function (a) {
          keep.forEach(function (b) {
            if (a === b) return;
            var u = Array.from(new Set(a.concat(b))).sort();
            if (u.length !== a.length + 1) return;
            // every subset of size len-1 must be frequent (downward closure)
            var ok = true;
            for (var i = 0; i < u.length; i++) {
              var sub = u.filter(function (x, k) { return k !== i; });
              if (!keep.some(function (s) { return s.join("|") === sub.join("|"); })) { ok = false; break; }
            }
            if (ok && !next.some(function (s) { return s.join("|") === u.join("|"); })) next.push(u);
          });
        });
        level = next;
      }
      return freq;
    }

    function draw() {
      var freq = apriori();
      var rows = freq.map(function (s) { return { s: s, sup: count(s) }; })
        .sort(function (a, b) { return b.sup - a.sup || a.s.length - b.s.length; });
      var rules = [];
      freq.forEach(function (s) {
        if (s.length < 2) return;
        for (var mask = 1; mask < (1 << s.length) - 1; mask++) {
          var A = s.filter(function (x, i) { return mask & (1 << i); });
          var B = s.filter(function (x, i) { return !(mask & (1 << i)); });
          var sA = count(A), sAB = count(s);
          var conf = sAB / sA, lift = conf / (count(B) / baskets.length);
          if (conf >= minConf) rules.push({ A: A, B: B, sup: sAB / baskets.length, conf: conf, lift: lift });
        }
      });
      rules.sort(function (a, b) { return b.lift - a.lift; });

      var html = "<strong>" + rows.length + " frequent itemsets, " + rules.length + " rules</strong>" +
        '<table class="tbl" style="margin-top:6px"><thead><tr><th>Itemset</th><th>Count</th><th>Support</th></tr></thead><tbody>' +
        rows.slice(0, 10).map(function (r) {
          return "<tr><td>" + r.s.join(", ") + "</td><td>" + r.sup + "</td><td>" + (r.sup / baskets.length).toFixed(2) + "</td></tr>";
        }).join("") + "</tbody></table>" +
        '<table class="tbl" style="margin-top:8px"><thead><tr><th>Rule</th><th>Conf</th><th>Lift</th></tr></thead><tbody>' +
        (rules.length ? rules.slice(0, 6).map(function (r) {
          return "<tr><td>" + r.A.join(", ") + " → " + r.B.join(", ") + "</td><td>" + r.conf.toFixed(2) +
            "</td><td>" + r.lift.toFixed(2) + "</td></tr>";
        }).join("") : '<tr><td colspan="3">No rule passes the confidence threshold.</td></tr>') +
        "</tbody></table>";
      ro.innerHTML = html;
    }

    slider(p.controls, {
      label: "Minimum support (count of 10)", min: 1, max: 8, value: 3,
      on: function (v) { minSup = v; draw(); }
    });
    slider(p.controls, {
      label: "Minimum confidence", min: 0.1, max: 1, step: 0.05, value: 0.5,
      fmt: function (v) { return v.toFixed(2); },
      on: function (v) { minConf = v; draw(); }
    });
    draw();
    redraws.push(draw);
  };

  /* =============================================================== 11. RL grid */
  V["rl-grid"] = function (box) {
    var W = 420, H = 420, N = 5;
    var p = panel(box, {
      title: "Q-learning on a 5×5 grid",
      desc: "Reward +10 at the goal, −10 in the pit, −0.1 per step. Arrows show the greedy action after training; darker cells have higher value.",
      alt: "Q-learning gridworld with value shading and greedy policy arrows"
    });
    var ctx = surface(p.canvas, W, H);
    var goal = 0, pit = 12, start = 24;
    var Q = [];
    function resetQ() { Q = []; for (var i = 0; i < N * N; i++) Q.push([0, 0, 0, 0]); episodes = 0; }
    var acts = [[-1, 0], [1, 0], [0, -1], [0, 1]]; // up down left right
    var alpha = 0.2, gamma = 0.95, eps = 0.15, episodes = 0;
    var ro = readout(p.controls);

    function move(s, a) {
      var r = Math.floor(s / N), c = s % N;
      r = Math.min(N - 1, Math.max(0, r + acts[a][0]));
      c = Math.min(N - 1, Math.max(0, c + acts[a][1]));
      return r * N + c;
    }
    function reward(s) { return s === goal ? 10 : s === pit ? -10 : -0.1; }

    function train(n) {
      var rnd = mulberry32(1234 + episodes);
      for (var e = 0; e < n; e++) {
        var s = start, steps = 0;
        while (s !== goal && s !== pit && steps < 60) {
          var a = rnd() < eps ? Math.floor(rnd() * 4) : Q[s].indexOf(Math.max.apply(null, Q[s]));
          var s2 = move(s, a);
          var target = reward(s2) + (s2 === goal || s2 === pit ? 0 : gamma * Math.max.apply(null, Q[s2]));
          Q[s][a] += alpha * (target - Q[s][a]);
          s = s2; steps++;
        }
        episodes++;
      }
    }

    function draw() {
      ctx = surface(p.canvas, W, H);
      var cell = (W - 24) / N, off = 12;
      var vals = Q.map(function (q) { return Math.max.apply(null, q); });
      var mx = Math.max.apply(null, vals.map(Math.abs)) || 1;
      for (var s = 0; s < N * N; s++) {
        var r = Math.floor(s / N), c = s % N;
        var x = off + c * cell, y = off + r * cell;
        var v = vals[s] / mx;
        ctx.fillStyle = s === goal ? "rgba(23,166,115,.35)" : s === pit ? "rgba(214,69,69,.35)"
          : (v >= 0 ? "rgba(59,76,224," + (0.05 + 0.4 * v) + ")" : "rgba(214,69,69," + (0.05 + 0.4 * -v) + ")");
        ctx.fillRect(x, y, cell - 1, cell - 1);
        ctx.strokeStyle = cssVar("--border-strong"); ctx.lineWidth = 1;
        ctx.strokeRect(x, y, cell - 1, cell - 1);

        if (s === goal || s === pit) {
          ctx.fillStyle = cssVar("--text"); ctx.font = "600 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(s === goal ? "+10" : "−10", x + cell / 2, y + cell / 2 + 4);
          ctx.textAlign = "left";
          continue;
        }
        var a = Q[s].indexOf(Math.max.apply(null, Q[s]));
        var cx = x + cell / 2, cy = y + cell / 2;
        ctx.strokeStyle = cssVar("--text-soft"); ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx - acts[a][1] * 8, cy - acts[a][0] * 8);
        ctx.lineTo(cx + acts[a][1] * 8, cy + acts[a][0] * 8);
        ctx.stroke();
        ctx.fillStyle = cssVar("--text-mute"); ctx.font = "9px system-ui, sans-serif";
        ctx.fillText(vals[s].toFixed(1), x + 4, y + 11);
      }
      if (!document.body.contains(p.canvas)) return;
      ro.innerHTML = "<strong>" + episodes + " episodes</strong> · α = " + alpha + " · γ = " + gamma +
        " · ε = " + eps + "<br>Start cell is bottom-left; the policy arrows are the arg-max Q action.";
    }

    slider(p.controls, { label: "Learning rate α", min: 0.05, max: 0.9, step: 0.05, value: 0.2, fmt: function (v) { return v.toFixed(2); }, on: function (v) { alpha = v; draw(); } });
    slider(p.controls, { label: "Discount γ", min: 0.5, max: 0.99, step: 0.01, value: 0.95, fmt: function (v) { return v.toFixed(2); }, on: function (v) { gamma = v; draw(); } });
    slider(p.controls, { label: "Exploration ε", min: 0, max: 0.5, step: 0.01, value: 0.15, fmt: function (v) { return v.toFixed(2); }, on: function (v) { eps = v; draw(); } });
    buttons(p.controls, [
      { label: "Train 100 episodes", on: function () { train(100); draw(); } },
      { label: "Train 500", on: function () { train(500); draw(); } },
      { label: "Reset Q", on: function () { resetQ(); draw(); } }
    ]);
    resetQ();
    train(150);
    draw();
    redraws.push(draw);
  };
})();
