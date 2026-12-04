/* ==========================================================================
   ML Atlas — application shell
   Hash router, sidebar, global search, theme, progress, bookmarks, notes,
   quizzes, problem bank, formula sheet, dashboard. No framework, no build.
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------- storage */
  var KEY = "mlatlas:";
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(KEY + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(KEY + key, JSON.stringify(value)); } catch (e) { /* private mode */ }
  }

  var store = {
    done: function () { return read("done", {}); },
    isDone: function (id) { return !!read("done", {})[id]; },
    setDone: function (id, on) { var d = read("done", {}); if (on) d[id] = Date.now(); else delete d[id]; write("done", d); },
    marks: function () { return read("marks", {}); },
    isMarked: function (id) { return !!read("marks", {})[id]; },
    setMark: function (id, on) { var d = read("marks", {}); if (on) d[id] = Date.now(); else delete d[id]; write("marks", d); },
    notes: function () { return read("notes", {}); },
    note: function (id) { return read("notes", {})[id] || ""; },
    setNote: function (id, text) {
      var n = read("notes", {});
      if (text && text.trim()) n[id] = text; else delete n[id];
      write("notes", n);
    },
    scores: function () { return read("scores", {}); },
    setScore: function (id, got, total) {
      var s = read("scores", {});
      var prev = s[id];
      if (!prev || got / total > prev.got / prev.total) s[id] = { got: got, total: total, at: Date.now() };
      else s[id] = { got: prev.got, total: prev.total, at: prev.at, last: { got: got, total: total } };
      write("scores", s);
    }
  };

  /* --------------------------------------------------------------- content */
  var CONTENT = (window.MPML_CONTENT || []).slice().sort(function (a, b) {
    return a.module - b.module || a.order - b.order;
  });
  var BY_ID = {};
  CONTENT.forEach(function (t) { BY_ID[t.id] = t; });

  var MODULES = [];
  (function () {
    var seen = {};
    CONTENT.forEach(function (t) {
      if (!seen[t.module]) {
        seen[t.module] = { n: t.module, title: t.moduleTitle || "Module " + t.module, topics: [] };
        MODULES.push(seen[t.module]);
      }
      seen[t.module].topics.push(t);
    });
    MODULES.sort(function (a, b) { return a.n - b.n; });
  })();

  var ORDER = CONTENT.map(function (t) { return t.id; });

  /* --------------------------------------------------------------- helpers */
  function el(html) {
    var d = document.createElement("div");
    d.innerHTML = html.trim();
    return d.firstElementChild;
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function stripTags(html) {
    var d = document.createElement("div");
    d.innerHTML = String(html || "");
    d.querySelectorAll("script,style").forEach(function (n) { n.remove(); });
    return (d.textContent || "").replace(/\s+/g, " ").trim();
  }
  function words(t) { return stripTags(t.body).split(/\s+/).filter(Boolean).length; }
  function readTime(t) { return Math.max(3, Math.round(words(t) / 210)); }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : (many || one + "s")); }

  function math(node) {
    if (!window.renderMathInElement) return;
    try {
      window.renderMathInElement(node, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false }
        ],
        throwOnError: false,
        errorColor: "#b3261e",
        ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option"]
      });
    } catch (e) { /* leave the raw text visible rather than break the page */ }
  }

  var toastTimer;
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 1900);
  }

  /* ------------------------------------------------------------------ theme */
  function setTheme(mode) {
    document.documentElement.setAttribute("data-theme", mode);
    try { localStorage.setItem(KEY + "theme", mode); } catch (e) {}
    var b = document.getElementById("themeBtn");
    if (b) b.setAttribute("aria-label", mode === "dark" ? "Switch to light mode" : "Switch to dark mode");
  }
  document.getElementById("themeBtn").addEventListener("click", function () {
    setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });
  setTheme(document.documentElement.getAttribute("data-theme") || "light");

  /* ---------------------------------------------------------------- sidebar */
  var navBuilt = false;
  function buildNav() {
    var host = document.getElementById("navModules");
    var html = "";
    MODULES.forEach(function (m) {
      var done = m.topics.filter(function (t) { return store.isDone(t.id); }).length;
      html += '<div class="nav-module" aria-expanded="false" data-mod="' + m.n + '">' +
        '<button type="button" aria-controls="navm-' + m.n + '">' +
        '<span class="m-num">' + m.n + "</span>" +
        '<span class="m-title">' + esc(m.title) + "</span>" +
        '<span class="m-count">' + done + "/" + m.topics.length + "</span>" +
        '<svg class="chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>' +
        "</button></div>" +
        '<div class="nav-topics" id="navm-' + m.n + '">' +
        m.topics.map(function (t) {
          return '<a href="#/topic/' + t.id + '" data-topic="' + t.id + '" class="' + (store.isDone(t.id) ? "done" : "") + '">' +
            '<span class="tick" aria-hidden="true">&#10003;</span><span>' + esc(t.title) + "</span></a>";
        }).join("") +
        "</div>";
    });
    host.innerHTML = html;
    navBuilt = true;

    host.querySelectorAll(".nav-module > button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var wrap = btn.parentElement;
        var open = wrap.getAttribute("aria-expanded") === "true";
        wrap.setAttribute("aria-expanded", open ? "false" : "true");
      });
    });
    host.querySelectorAll(".nav-topics a").forEach(function (a) {
      a.addEventListener("click", function () { closeSidebar(); });
    });
  }

  function refreshNav(activeId) {
    if (!navBuilt) return;
    var done = store.done();
    document.querySelectorAll(".nav-topics a").forEach(function (a) {
      var id = a.getAttribute("data-topic");
      a.classList.toggle("done", !!done[id]);
      a.classList.toggle("active", id === activeId);
      if (id === activeId) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    document.querySelectorAll(".nav-module").forEach(function (wrap) {
      var n = wrap.getAttribute("data-mod");
      var m = MODULES.filter(function (x) { return String(x.n) === n; })[0];
      if (!m) return;
      var c = m.topics.filter(function (t) { return done[t.id]; }).length;
      wrap.querySelector(".m-count").textContent = c + "/" + m.topics.length;
    });
    var total = CONTENT.length;
    var n = CONTENT.filter(function (t) { return done[t.id]; }).length;
    var pct = total ? Math.round((n / total) * 100) : 0;
    document.getElementById("sidePct").textContent = pct + "%";
    document.getElementById("sideBar").style.width = pct + "%";
  }

  function openSidebar() {
    document.getElementById("sidebar").classList.add("open");
    var s = document.getElementById("scrim");
    s.hidden = false; s.classList.add("show");
    document.getElementById("menuBtn").setAttribute("aria-expanded", "true");
  }
  function closeSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    var s = document.getElementById("scrim");
    s.classList.remove("show"); s.hidden = true;
    document.getElementById("menuBtn").setAttribute("aria-expanded", "false");
  }
  document.getElementById("menuBtn").addEventListener("click", function () {
    if (document.getElementById("sidebar").classList.contains("open")) closeSidebar(); else openSidebar();
  });
  document.getElementById("scrim").addEventListener("click", closeSidebar);

  /* ----------------------------------------------------------------- search */
  var INDEX = null;
  function buildIndex() {
    if (INDEX) return INDEX;
    INDEX = CONTENT.map(function (t) {
      return {
        id: t.id, title: t.title, module: t.module, moduleTitle: t.moduleTitle,
        summary: t.summary || "", tags: (t.tags || []).join(" "),
        text: stripTags(t.body).toLowerCase(),
        titleL: t.title.toLowerCase(), sumL: (t.summary || "").toLowerCase(),
        tagsL: (t.tags || []).join(" ").toLowerCase()
      };
    });
    return INDEX;
  }

  function runSearch(q) {
    var terms = q.toLowerCase().split(/\s+/).filter(function (w) { return w.length > 1; });
    if (!terms.length) return [];
    var idx = buildIndex();
    var out = [];
    idx.forEach(function (row) {
      var score = 0, all = true;
      terms.forEach(function (t) {
        var s = 0;
        if (row.titleL.indexOf(t) > -1) s += 12;
        if (row.tagsL.indexOf(t) > -1) s += 5;
        if (row.sumL.indexOf(t) > -1) s += 4;
        var count = row.text.split(t).length - 1;
        if (count) s += Math.min(6, 1 + count * 0.35);
        if (!s) all = false;
        score += s;
      });
      if (!all) return;
      out.push({ row: row, score: score });
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, 40).map(function (o) {
      var row = o.row, at = -1;
      terms.forEach(function (t) { var i = row.text.indexOf(t); if (i > -1 && (at < 0 || i < at)) at = i; });
      var snip = at < 0 ? row.summary : row.text.slice(Math.max(0, at - 90), at + 190);
      return {
        id: row.id, title: row.title, path: "Module " + row.module + " · " + row.moduleTitle,
        snippet: (at < 0 ? "" : "…") + snip + (at < 0 ? "" : "…"), terms: terms
      };
    });
  }

  function highlight(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      if (t.length < 2) return;
      var re = new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
      out = out.replace(re, "<mark>$1</mark>");
    });
    return out;
  }

  var searchInput = document.getElementById("globalSearch");
  var searchTimer;
  searchInput.addEventListener("input", function () {
    clearTimeout(searchTimer);
    var q = searchInput.value.trim();
    searchTimer = setTimeout(function () {
      if (!q) { if (location.hash.indexOf("#/search") === 0) location.hash = "#/home"; return; }
      location.hash = "#/search?q=" + encodeURIComponent(q);
    }, 220);
  });
  searchInput.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { searchInput.value = ""; searchInput.blur(); }
    if (e.key === "Enter") { e.preventDefault(); location.hash = "#/search?q=" + encodeURIComponent(searchInput.value.trim()); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== searchInput && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
      e.preventDefault(); searchInput.focus(); searchInput.select();
    }
    if (e.key === "Escape") closeSidebar();
  });

  /* ---------------------------------------------------------------- routing */
  var view = document.getElementById("view");
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  function parseHash() {
    var h = location.hash.replace(/^#/, "") || "/home";
    var qi = h.indexOf("?");
    var path = qi > -1 ? h.slice(0, qi) : h;
    var anchor = null;
    var ai = path.indexOf("#");
    if (ai > -1) { anchor = path.slice(ai + 1); path = path.slice(0, ai); }
    var query = {};
    if (qi > -1) {
      h.slice(qi + 1).split("&").forEach(function (kv) {
        var p = kv.split("=");
        if (p[0]) query[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || "").replace(/\+/g, " "));
      });
    }
    var parts = path.split("/").filter(Boolean);
    return { parts: parts, query: query, anchor: anchor };
  }

  function render() {
    var r = parseHash();
    var route = r.parts[0] || "home";
    var activeId = null;

    if (route === "topic") { activeId = r.parts[1]; renderTopic(r.parts[1], r.anchor); }
    else if (route === "module") renderModule(parseInt(r.parts[1], 10));
    else if (route === "search") { renderSearch(r.query.q || ""); searchInput.value = r.query.q || ""; }
    else if (route === "formulas") renderFormulas();
    else if (route === "practice") renderPractice();
    else if (route === "quiz") renderQuizPage(r.query.m);
    else if (route === "downloads") renderDownloads();
    else if (route === "bookmarks") renderBookmarks();
    else if (route === "notes") renderNotes();
    else if (route === "dashboard") renderDashboard();
    else renderHome();

    refreshNav(activeId);
    document.querySelectorAll(".nav-util a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-route") === route);
    });
    document.querySelectorAll(".nav-topics a").forEach(function (a) {
      if (a.getAttribute("data-topic") === activeId) {
        var mod = a.closest(".nav-topics").previousElementSibling;
        if (mod) mod.setAttribute("aria-expanded", "true");
      }
    });
    window.scrollTo({ top: 0, behavior: "auto" });
    view.focus({ preventScroll: true });
  }

  window.addEventListener("hashchange", render);

  /* ------------------------------------------------------------------ home */
  function renderHome() {
    var done = store.done();
    var nDone = CONTENT.filter(function (t) { return done[t.id]; }).length;
    var html = '<div class="page-head">' +
      "<h1>Machine Learning, end to end</h1>" +
      "<p>Five modules, " + CONTENT.length + " topics. Every page carries the concept, the mathematics " +
      "with its derivation, a from-scratch and a library implementation, worked numerical problems, " +
      "and exam-style questions — plus interactive demonstrations you can drag.</p>" +
      "</div>" +
      '<div class="stat-row">' +
      '<div class="stat"><div class="s-val">' + CONTENT.length + '</div><div class="s-lab">Topics</div></div>' +
      '<div class="stat"><div class="s-val">' + MODULES.length + '</div><div class="s-lab">Modules</div></div>' +
      '<div class="stat"><div class="s-val">' + nDone + '</div><div class="s-lab">Completed</div></div>' +
      '<div class="stat"><div class="s-val">' + (window.MPML_PDFS ? window.MPML_PDFS.length : 0) + '</div><div class="s-lab">PDF chapters</div></div>' +
      "</div>";

    html += '<h2 style="font-size:var(--step-2);margin:0 0 var(--space-4)">Modules</h2><div class="grid cols-2">';
    MODULES.forEach(function (m) {
      var d = m.topics.filter(function (t) { return done[t.id]; }).length;
      var pct = Math.round((d / m.topics.length) * 100);
      html += '<a class="card" href="#/module/' + m.n + '">' +
        '<span class="c-kicker">Module ' + m.n + "</span>" +
        "<h3>" + esc(m.title) + "</h3>" +
        "<p>" + esc(m.topics.slice(0, 3).map(function (t) { return t.title; }).join(" · ")) +
        (m.topics.length > 3 ? " · …" : "") + "</p>" +
        '<div class="bar" style="margin-top:6px"><span style="width:' + pct + '%"></span></div>' +
        '<span class="c-foot">' + d + " of " + m.topics.length + " topics complete · " + pct + "%</span>" +
        "</a>";
    });
    html += "</div>";

    html += '<h2 style="font-size:var(--step-2);margin:var(--space-6) 0 var(--space-4)">Start here</h2><div class="grid cols-3">' +
      shortcut("#/topic/m1-01", "Foundations", "What machine learning is", "The definition, the hypothesis-class view, and how learning differs from programming.") +
      shortcut("#/topic/m2-14", "Derivation", "Hard-margin SVM", "Maximum margin, Lagrangian, KKT conditions, and the dual — every step shown.") +
      shortcut("#/topic/m3-04", "Clustering", "K-Means", "The objective, both update steps, and an animated run you control.") +
      shortcut("#/practice", "Practice", "Problem bank", "Every worked numerical problem on the site, with the solution hidden until you ask.") +
      shortcut("#/formulas", "Reference", "Formula sheet", "Every formula with its symbols, conditions and a link to the full treatment.") +
      shortcut("#/quiz", "Test", "Quizzes", "Multiple-choice questions with explanations and retry.") +
      "</div>";

    html += '<div class="callout note" style="margin-top:var(--space-6)"><p class="c-title">How to use this site</p>' +
      "<p>Read a topic, drag the demonstration until the behaviour matches the formula, then attempt the " +
      "numerical problems with the solutions covered. Mark the topic complete only when you can " +
      "reproduce the derivation on paper. Progress, bookmarks and notes are stored in this browser " +
      "only — no account, no server, nothing leaves your device.</p></div>";

    view.innerHTML = html;
  }

  function shortcut(href, kicker, title, desc) {
    return '<a class="card" href="' + href + '"><span class="c-kicker">' + esc(kicker) + "</span>" +
      "<h3>" + esc(title) + "</h3><p>" + esc(desc) + "</p></a>";
  }

  /* ---------------------------------------------------------------- module */
  function renderModule(n) {
    var m = MODULES.filter(function (x) { return x.n === n; })[0];
    if (!m) { notFound(); return; }
    var done = store.done();
    var d = m.topics.filter(function (t) { return done[t.id]; }).length;
    var html = '<nav class="crumbs"><a href="#/home">Home</a><span class="sep">/</span><span>Module ' + m.n + "</span></nav>" +
      '<div class="page-head"><h1>Module ' + m.n + ": " + esc(m.title) + "</h1>" +
      "<p>" + plural(m.topics.length, "topic") + " · " + d + " complete</p></div>" +
      '<div class="grid cols-2">';
    m.topics.forEach(function (t) {
      html += '<a class="card" href="#/topic/' + t.id + '">' +
        '<span class="c-kicker">Topic ' + t.order + (store.isDone(t.id) ? " · complete" : "") + "</span>" +
        "<h3>" + esc(t.title) + "</h3>" +
        "<p>" + esc(t.summary || "") + "</p>" +
        '<span class="c-foot">' + readTime(t) + " min read · " + plural((t.quiz || []).length, "quiz question") + "</span>" +
        "</a>";
    });
    html += "</div>";
    view.innerHTML = html;
  }

  function notFound() {
    view.innerHTML = '<div class="page-head"><h1>Not found</h1><p>That page does not exist. ' +
      '<a href="#/home">Go to the home page</a>.</p></div>';
  }

  /* ----------------------------------------------------------------- topic */
  /* Floating "on this page" outline for long derivation pages. */
  var outlineObserver = null;
  function buildOutline() {
    var old = document.getElementById("outline");
    if (old) old.remove();
    if (outlineObserver) { outlineObserver.disconnect(); outlineObserver = null; }
    var heads = Array.prototype.slice.call(document.querySelectorAll("#view .prose h2"));
    if (heads.length < 4) return;
    var nav = document.createElement("nav");
    nav.className = "outline no-print";
    nav.id = "outline";
    nav.setAttribute("aria-label", "On this page");
    nav.innerHTML = '<p class="o-title">On this page</p><ul></ul>';
    var ul = nav.querySelector("ul");
    heads.forEach(function (h, i) {
      if (!h.id) h.id = "sec-" + i + "-" + (h.textContent || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 32);
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent;
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        h.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      li.appendChild(a);
      ul.appendChild(li);
    });
    document.body.appendChild(nav);
    if ("IntersectionObserver" in window) {
      outlineObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          ul.querySelectorAll("a").forEach(function (a) { a.classList.remove("active"); });
          var link = ul.querySelector('a[href="#' + en.target.id + '"]');
          if (link) link.classList.add("active");
        });
      }, { rootMargin: "-70px 0px -70% 0px" });
      heads.forEach(function (h) { outlineObserver.observe(h); });
    }
  }

  function renderTopic(id, anchor) {
    var t = BY_ID[id];
    if (!t) { notFound(); return; }
    var i = ORDER.indexOf(id);
    var prev = i > 0 ? BY_ID[ORDER[i - 1]] : null;
    var next = i < ORDER.length - 1 ? BY_ID[ORDER[i + 1]] : null;
    var nQuiz = (t.quiz || []).length;

    var html = '<nav class="crumbs" aria-label="Breadcrumb"><a href="#/home">Home</a>' +
      '<span class="sep">/</span><a href="#/module/' + t.module + '">Module ' + t.module + ": " + esc(t.moduleTitle || "") + "</a>" +
      '<span class="sep">/</span><span>' + esc(t.title) + "</span></nav>" +
      '<article><header class="topic-head">' +
      '<div class="eyebrow">Module ' + t.module + " · Topic " + t.order + "</div>" +
      '<h1 class="topic-title">' + esc(t.title) + "</h1>" +
      (t.subtitle ? '<p class="topic-sub">' + esc(t.subtitle) + "</p>" : "") +
      '<div class="topic-meta">' +
      '<span class="chip accent">' + readTime(t) + " min read</span>" +
      (nQuiz ? '<span class="chip">' + nQuiz + " quiz questions</span>" : "") +
      ((t.formulas || []).length ? '<span class="chip">' + t.formulas.length + " formulas</span>" : "") +
      (store.isDone(id) ? '<span class="chip ok">Completed</span>' : "") +
      "</div></header>" +
      '<div class="topic-toolbar no-print">' +
      '<button class="btn" id="markBtn" aria-pressed="' + (store.isDone(id) ? "true" : "false") + '">' +
      (store.isDone(id) ? "Completed ✓" : "Mark complete") + "</button>" +
      '<button class="btn" id="bmBtn" aria-pressed="' + (store.isMarked(id) ? "true" : "false") + '">' +
      (store.isMarked(id) ? "Bookmarked ★" : "Bookmark") + "</button>" +
      '<button class="btn" id="noteBtn">My note</button>' +
      '<button class="btn" id="printBtn">Print / save PDF</button>' +
      "</div>" +
      '<div class="prose" id="topicBody">' + (t.body || "") + "</div>" +
      '<section id="vizMount"></section>' +
      '<section id="noteMount"></section>' +
      (nQuiz ? '<section class="quiz" id="quiz"></section>' : "") +
      '<nav class="pager no-print">' +
      (prev ? '<a class="prev" href="#/topic/' + prev.id + '"><span class="p-lab">Previous</span><span class="p-name">' + esc(prev.title) + "</span></a>" : "<span></span>") +
      (next ? '<a class="next" href="#/topic/' + next.id + '"><span class="p-lab">Next</span><span class="p-name">' + esc(next.title) + "</span></a>" : "<span></span>") +
      "</nav></article>";

    view.innerHTML = html;
    var body = document.getElementById("topicBody");

    /* Place the demonstration between the opening paragraphs and the first
       section, outside the reading-measure column so the canvas has room. */
    if (t.viz && window.MPML_VIZ && window.MPML_VIZ[t.viz]) {
      var split = body.innerHTML.indexOf("<h2");
      if (split > -1) {
        var tail = document.createElement("div");
        tail.className = "prose";
        tail.innerHTML = body.innerHTML.slice(split);
        body.innerHTML = body.innerHTML.slice(0, split);
        var box = el('<div class="viz"></div>');
        body.parentNode.insertBefore(box, body.nextSibling);
        body.parentNode.insertBefore(tail, box.nextSibling);
        try { window.MPML_VIZ[t.viz](box, t); }
        catch (e) {
          box.innerHTML = '<p class="viz-head"><strong>Demonstration unavailable.</strong> ' + esc(e.message) + "</p>";
        }
      }
    }
    math(view);
    var vm = document.getElementById("vizMount");
    if (vm) vm.remove();
    buildOutline();

    /* toolbar */
    document.getElementById("markBtn").addEventListener("click", function () {
      var on = !store.isDone(id);
      store.setDone(id, on);
      this.setAttribute("aria-pressed", on ? "true" : "false");
      this.textContent = on ? "Completed ✓" : "Mark complete";
      this.classList.toggle("done-state", on);
      toast(on ? "Marked complete" : "Marked incomplete");
      refreshNav(id);
    });
    document.getElementById("bmBtn").addEventListener("click", function () {
      var on = !store.isMarked(id);
      store.setMark(id, on);
      this.setAttribute("aria-pressed", on ? "true" : "false");
      this.textContent = on ? "Bookmarked ★" : "Bookmark";
      toast(on ? "Bookmarked" : "Bookmark removed");
    });
    document.getElementById("printBtn").addEventListener("click", function () { window.print(); });
    document.getElementById("noteBtn").addEventListener("click", function () {
      var ed = document.getElementById("noteMount");
      ed.innerHTML = "";
      renderNoteEditor(ed, t);
      ed.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    if (nQuiz) renderQuiz(document.getElementById("quiz"), t, "topic");
    if (anchor) {
      var target = document.getElementById(anchor) || document.querySelector(".quiz");
      if (target) setTimeout(function () { target.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
    }
  }

  /* ----------------------------------------------------------- note editor */
  function renderNoteEditor(host, t) {
    host.innerHTML = '<div class="note-editor" style="margin:var(--space-5) 0">' +
      '<p style="font-weight:640;margin:0 0 8px">My note on “' + esc(t.title) + '”</p>' +
      '<label class="sr-only" for="noteText">Note text</label>' +
      '<textarea id="noteText" placeholder="Write what you want to remember — stored in this browser only."></textarea>' +
      '<div class="topic-toolbar" style="margin:8px 0 0">' +
      '<button class="btn primary" id="noteSave">Save note</button>' +
      '<button class="btn" id="noteClear">Delete note</button></div></div>';
    var ta = host.querySelector("#noteText");
    ta.value = store.note(t.id);
    host.querySelector("#noteSave").addEventListener("click", function () {
      store.setNote(t.id, ta.value);
      toast(ta.value.trim() ? "Note saved" : "Note deleted");
    });
    host.querySelector("#noteClear").addEventListener("click", function () {
      ta.value = ""; store.setNote(t.id, ""); toast("Note deleted");
    });
  }

  /* ------------------------------------------------------------------ quiz */
  function renderQuiz(host, topic, mode) {
    var qs = topic.quiz || [];
    if (!qs.length) { host.innerHTML = ""; return; }
    var answered = new Array(qs.length).fill(false);
    var score = 0;

    host.innerHTML = '<h2 style="font-size:var(--step-2);margin:var(--space-6) 0 var(--space-3)">Check yourself</h2>' +
      '<p style="color:var(--text-soft);font-size:var(--step--1);margin:0 0 var(--space-4)">' +
      qs.length + " questions. Pick an answer to see the explanation.</p>" +
      '<div id="qList"></div>' +
      '<div class="quiz-foot" id="qFoot" style="margin-top:var(--space-3)">' +
      '<span id="qScore">0 / ' + qs.length + '</span>' +
      '<button class="btn" id="qRetry" type="button">Retry</button></div>';

    var list = host.querySelector("#qList");

    /* Option order is shuffled per attempt so the answer cannot be memorised
       by position; explanations never refer to option letters. */
    function shuffle(n) {
      var idx = [];
      for (var i = 0; i < n; i++) idx.push(i);
      for (var j = n - 1; j > 0; j--) {
        var k = Math.floor(Math.random() * (j + 1));
        var tmp = idx[j]; idx[j] = idx[k]; idx[k] = tmp;
      }
      return idx;
    }

    function paint() {
      list.innerHTML = "";
      qs.forEach(function (q, qi) {
        var multi = Array.isArray(q.answer);
        var order = shuffle((q.options || []).length);
        var correct = (multi ? q.answer : [q.answer]).map(function (a) { return order.indexOf(a); });
        var box = el('<div class="quiz-q"><p class="q-text"></p><div class="quiz-opts"></div></div>');
        box.querySelector(".q-text").innerHTML = (qi + 1) + ". " + (q.q || "") +
          (q.level ? ' <span class="chip" style="margin-left:6px;vertical-align:1px">' + esc(q.level) + "</span>" : "");
        if (multi) {
          var hint = document.createElement("span");
          hint.className = "chip";
          hint.style.marginLeft = "6px";
          hint.textContent = "select all that apply";
          box.querySelector(".q-text").appendChild(hint);
        }
        var opts = box.querySelector(".quiz-opts");
        var chosen = [], checkRef = null;
        order.forEach(function (oi) {
          var b = el('<button type="button" class="quiz-opt"><span class="mark">✓</span><span></span></button>');
          b.querySelector("span:last-child").innerHTML = q.options[oi];
          b.addEventListener("click", function () {
            if (answered[qi]) return;
            if (multi) {
              var at = chosen.indexOf(oi);
              if (at > -1) chosen.splice(at, 1); else chosen.push(oi);
              b.classList.toggle("selected", at === -1);
              if (chosen.length && chosen.every(function (c) { return correct.indexOf(c) > -1; }) && chosen.length === correct.length) {
                finish();
              }
            } else {
              chosen = [oi];
              finish();
            }
          });
          opts.appendChild(b);
        });
        if (multi) {
          var check = el('<button class="btn" type="button" style="margin-top:10px">Check answer</button>');
          check.addEventListener("click", function () {
            if (answered[qi] || !chosen.length) return;
            finish();
          });
          box.appendChild(check);
          var checkRef = check;
        }
        list.appendChild(box);
        math(box);

        function finish() {
          answered[qi] = true;
          if (checkRef) checkRef.remove();
          var right = multi
            ? chosen.length === correct.length && chosen.every(function (c) { return correct.indexOf(c) > -1; })
            : correct[0] === chosen[0];
          Array.prototype.forEach.call(opts.children, function (b, pos) {
            b.disabled = true;
            var oi = order[pos];
            b.classList.remove("selected");
            if (correct.indexOf(oi) > -1) b.classList.add("correct");
            else if (chosen.indexOf(oi) > -1) b.classList.add("wrong");
          });
          if (right) score++;
          var ex = el('<div class="quiz-explain"><strong>' + (right ? "Correct." : "Not quite.") + "</strong> </div>");
          ex.insertAdjacentHTML("beforeend", q.explain || "");
          box.appendChild(ex);
          math(ex);
          updateFoot();
        }
      });
    }

    function updateFoot() {
      host.querySelector("#qScore").textContent = score + " / " + qs.length;
      if (answered.every(Boolean)) {
        store.setScore(topic.id, score, qs.length);
        toast("Score saved: " + score + "/" + qs.length);
      }
    }

    paint();
    host.querySelector("#qRetry").addEventListener("click", function () {
      score = 0; answered = new Array(qs.length).fill(false);
      paint();
      updateFoot();
    });
  }

  /* ---------------------------------------------------------------- search */
  function renderSearch(q) {
    var html = '<div class="page-head"><h1>Search</h1><p>' +
      (q ? "Results for “" + esc(q) + "”" : "Type in the search box above.") + "</p></div>";
    if (!q) { view.innerHTML = html; return; }
    var hits = runSearch(q);
    html += '<p style="color:var(--text-mute);font-size:var(--step--1);margin:0 0 var(--space-4)">' +
      plural(hits.length, "result") + "</p>";
    if (!hits.length) {
      html += '<div class="empty">No page matched every word. Try fewer or shorter words — for example ' +
        "“margin”, “gini”, “silhouette”, “epsilon”, “apriori”.</div>";
    } else {
      html += '<div class="search-results">' + hits.map(function (h) {
        return '<a class="result" href="#/topic/' + h.id + '">' +
          '<div class="r-path">' + esc(h.path) + "</div>" +
          '<div class="r-title">' + highlight(h.title, h.terms) + "</div>" +
          '<div class="r-snip">' + highlight(h.snippet, h.terms) + "</div></a>";
      }).join("") + "</div>";
    }
    view.innerHTML = html;
  }

  /* -------------------------------------------------------------- formulas */
  function renderFormulas() {
    var rows = [];
    CONTENT.forEach(function (t) {
      (t.formulas || []).forEach(function (f) { rows.push({ t: t, f: f }); });
    });
    var html = '<div class="page-head"><h1>Formula sheet</h1><p>' + rows.length +
      " formulas from every module, with the meaning of each symbol and the conditions under which it holds.</p></div>" +
      '<div class="header-search" style="max-width:420px;margin:0 0 var(--space-5)">' +
      '<label class="sr-only" for="fFilter">Filter formulas</label>' +
      '<input id="fFilter" type="search" placeholder="Filter by name, symbol or topic…"></div>' +
      '<div id="fList"></div>';
    view.innerHTML = html;
    var list = document.getElementById("fList");

    function paint(filter) {
      var q = (filter || "").toLowerCase();
      var out = "";
      MODULES.forEach(function (m) {
        var group = rows.filter(function (r) {
          if (r.t.module !== m.n) return false;
          if (!q) return true;
          return (r.f.name + " " + (r.f.vars || "") + " " + r.t.title + " " + (r.f.tex || "")).toLowerCase().indexOf(q) > -1;
        });
        if (!group.length) return;
        out += '<h2 style="font-size:var(--step-2);margin:var(--space-5) 0 var(--space-3)">Module ' + m.n + ": " + esc(m.title) + "</h2>";
        group.forEach(function (r) {
          out += '<div class="formula-item"><div class="f-name">' + esc(r.f.name || "") + "</div>" +
            "$$" + (r.f.tex || "") + "$$" +
            (r.f.vars ? '<div class="f-vars">' + r.f.vars + "</div>" : "") +
            (r.f.when ? '<div class="f-when">' + r.f.when + "</div>" : "") +
            '<a class="f-link" href="#/topic/' + r.t.id + '">' + esc(r.t.title) + " →</a></div>";
        });
      });
      list.innerHTML = out || '<div class="empty">Nothing matched that filter.</div>';
      math(list);
    }
    paint("");
    document.getElementById("fFilter").addEventListener("input", function () { paint(this.value); });
  }

  /* -------------------------------------------------------------- practice */
  function renderPractice() {
    var topics = CONTENT.filter(function (t) { return /class="problem"/.test(t.body || ""); });
    var total = 0;
    topics.forEach(function (t) {
      var d = document.createElement("div");
      d.innerHTML = t.body;
      total += d.querySelectorAll(".problem").length;
    });
    var html = '<div class="page-head"><h1>Problem bank</h1><p>' + total +
      " worked numerical problems across " + topics.length + " topics. The question is visible; " +
      "the solution stays covered until you reveal it.</p></div><div id='pBank'></div>";
    view.innerHTML = html;
    var bank = document.getElementById("pBank");

    topics.forEach(function (t) {
      var d = document.createElement("div");
      d.innerHTML = t.body;
      var problems = Array.prototype.slice.call(d.querySelectorAll(".problem"));
      if (!problems.length) return;
      var sec = el('<section><h2 style="font-size:var(--step-2);margin:var(--space-5) 0 var(--space-3)">' +
        esc(t.title) + ' <span style="font-size:11px;color:var(--text-mute);font-weight:500">Module ' + t.module + "</span></h2></section>");
      problems.forEach(function (p) {
        var card = document.createElement("div");
        card.className = "problem";
        var kids = Array.prototype.slice.call(p.children);
        var title = p.querySelector(".p-title");
        card.appendChild(title ? title.cloneNode(true) : document.createElement("p"));
        var hidden = [];
        kids.forEach(function (k, idx) {
          if (k === title) return;
          var strong = k.querySelector ? k.querySelector("strong") : null;
          var label = strong ? strong.textContent.trim() : "";
          var isGivenOrFind = /^(Given|Find|Question|Setup|Task)/i.test(label);
          var node = k.cloneNode(true);
          if (!isGivenOrFind && idx > 1) { node.classList.add("p-hidden"); node.style.display = "none"; hidden.push(node); }
          card.appendChild(node);
        });
        var btn = el('<button class="btn" type="button" style="margin-top:6px">Reveal solution</button>');
        var open = false;
        btn.addEventListener("click", function () {
          open = !open;
          hidden.forEach(function (n) { n.style.display = open ? "" : "none"; });
          btn.textContent = open ? "Hide solution" : "Reveal solution";
        });
        card.appendChild(btn);
        sec.appendChild(card);
        math(card);
      });
      bank.appendChild(sec);
    });
    if (!bank.children.length) bank.innerHTML = '<div class="empty">No problems found.</div>';
  }

  /* ------------------------------------------------------------------ quiz */
  function renderQuizPage(mFilter) {
    var m = mFilter ? parseInt(mFilter, 10) : 0;
    var topics = CONTENT.filter(function (t) { return (t.quiz || []).length && (!m || t.module === m); });
    var totalQ = topics.reduce(function (a, t) { return a + t.quiz.length; }, 0);
    var scores = store.scores();
    var html = '<div class="page-head"><h1>Quizzes</h1><p>' + totalQ +
      " multiple-choice questions with explanations. Your best score for each topic is kept.</p></div>" +
      '<div class="topic-toolbar">' +
      '<button class="btn' + (!m ? " primary" : "") + '" data-m="0">All modules</button>' +
      MODULES.map(function (mod) {
        return '<button class="btn' + (m === mod.n ? " primary" : "") + '" data-m="' + mod.n + '">Module ' + mod.n + "</button>";
      }).join("") + "</div><div class='grid cols-2' id='quizList'></div>";
    view.innerHTML = html;
    view.querySelectorAll("[data-m]").forEach(function (b) {
      b.addEventListener("click", function () { location.hash = "#/quiz?m=" + b.getAttribute("data-m"); });
    });
    var list = document.getElementById("quizList");
    topics.forEach(function (t) {
      var s = scores[t.id];
      var best = s ? Math.round((s.got / s.total) * 100) + "% best" : "not attempted";
      list.appendChild(el('<a class="card" href="#/topic/' + t.id + '#quiz"><span class="c-kicker">Module ' + t.module +
        "</span><h3>" + esc(t.title) + "</h3><p>" + t.quiz.length + " questions · " + best + "</p></a>"));
    });
    if (!topics.length) list.innerHTML = '<div class="empty">No quizzes in this module.</div>';
  }

  /* ------------------------------------------------------------- downloads */
  function renderDownloads() {
    var pdfs = window.MPML_PDFS || [];
    var html = '<div class="page-head"><h1>PDF notes</h1><p>Each chapter as a print-ready PDF with ' +
      "typeset mathematics, worked problems and code. Generated from the same content as these pages.</p></div>";
    if (!pdfs.length) {
      html += '<div class="empty">The PDF build has not been run yet.</div>';
    } else {
      pdfs.forEach(function (p) {
        html += '<div class="dl-row"><div class="dl-icon">PDF</div><div class="dl-body">' +
          '<div class="dl-name">' + esc(p.title) + "</div>" +
          '<div class="dl-meta">' + esc(p.meta || "") + "</div></div>" +
          '<a class="btn primary" href="' + esc(p.file) + '" download>Download</a></div>';
      });
      html += '<div class="callout note" style="margin-top:var(--space-5)"><p class="c-title">Also available</p>' +
        "<p>Any topic page can be saved as a PDF with the “Print / save PDF” button — the layout is " +
        "print-optimised, with the navigation and controls removed.</p></div>";
    }
    view.innerHTML = html;
  }

  /* ------------------------------------------------------------- bookmarks */
  function renderBookmarks() {
    var marks = store.marks();
    var ids = Object.keys(marks).sort(function (a, b) { return marks[b] - marks[a]; });
    var html = '<div class="page-head"><h1>Bookmarks</h1><p>' + plural(ids.length, "topic") + " saved.</p></div>";
    if (!ids.length) {
      html += '<div class="empty">No bookmarks yet. Open any topic and press <strong>Bookmark</strong>.</div>';
    } else {
      html += '<div class="grid cols-2">' + ids.map(function (id) {
        var t = BY_ID[id];
        if (!t) return "";
        return '<a class="card" href="#/topic/' + id + '"><span class="c-kicker">Module ' + t.module +
          "</span><h3>" + esc(t.title) + "</h3><p>" + esc(t.summary || "") + "</p></a>";
      }).join("") + "</div>";
    }
    view.innerHTML = html;
  }

  /* ----------------------------------------------------------------- notes */
  function renderNotes() {
    var notes = store.notes();
    var ids = Object.keys(notes).sort(function (a, b) { return (notes[b] || "").length - (notes[a] || "").length; });
    var html = '<div class="page-head"><h1>My notes</h1><p>' + plural(ids.length, "note") +
      " stored in this browser. Nothing is uploaded.</p></div>";
    if (!ids.length) {
      html += '<div class="empty">No notes yet. Open a topic and press <strong>My note</strong>.</div>';
    } else {
      ids.forEach(function (id) {
        var t = BY_ID[id];
        html += '<div class="note-card" style="margin-bottom:var(--space-3)"><div class="n-head">' +
          '<a href="#/topic/' + id + '">' + esc(t ? t.title : id) + "</a>" +
          '<button class="btn" data-del="' + esc(id) + '">Delete</button></div>' +
          '<p class="n-body">' + esc(notes[id]) + "</p></div>";
      });
    }
    view.innerHTML = html;
    view.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-del");
        if (!confirm("Delete this note?")) return;
        store.setNote(id, "");
        renderNotes();
        toast("Note deleted");
      });
    });
  }

  /* ------------------------------------------------------------- dashboard */
  function renderDashboard() {
    var done = store.done();
    var total = CONTENT.length;
    var nDone = CONTENT.filter(function (t) { return done[t.id]; }).length;
    var pct = total ? Math.round((nDone / total) * 100) : 0;
    var scores = store.scores();
    var sids = Object.keys(scores);
    var qTotal = sids.reduce(function (a, id) { return a + scores[id].total; }, 0);
    var qGot = sids.reduce(function (a, id) { return a + scores[id].got; }, 0);

    var html = '<div class="page-head"><h1>Progress</h1><p>Completion, quiz results and practice activity for this browser.</p></div>' +
      '<div class="stat-row">' +
      '<div class="stat"><div class="s-val">' + pct + '%</div><div class="s-lab">Course complete</div></div>' +
      '<div class="stat"><div class="s-val">' + nDone + "/" + total + '</div><div class="s-lab">Topics done</div></div>' +
      '<div class="stat"><div class="s-val">' + (qTotal ? Math.round((qGot / qTotal) * 100) + "%" : "—") + '</div><div class="s-lab">Quiz accuracy</div></div>' +
      '<div class="stat"><div class="s-val">' + Object.keys(store.marks()).length + '</div><div class="s-lab">Bookmarks</div></div>' +
      "</div>";

    html += '<h2 style="font-size:var(--step-2);margin:0 0 var(--space-3)">By module</h2>';
    MODULES.forEach(function (m) {
      var d = m.topics.filter(function (t) { return done[t.id]; }).length;
      var p = Math.round((d / m.topics.length) * 100);
      html += '<div style="margin-bottom:var(--space-3)"><div class="pc-top" style="display:flex;justify-content:space-between;font-size:var(--step--1);color:var(--text-soft)">' +
        '<span><a href="#/module/' + m.n + '">Module ' + m.n + ": " + esc(m.title) + "</a></span><span>" + d + "/" + m.topics.length + "</span></div>" +
        '<div class="bar"><span style="width:' + p + '%"></span></div></div>';
    });

    html += '<h2 style="font-size:var(--step-2);margin:var(--space-6) 0 var(--space-3)">Quiz results</h2>';
    if (!sids.length) {
      html += '<div class="empty">No quizzes attempted yet. <a href="#/quiz">Start with a module quiz</a>.</div>';
    } else {
      html += '<table class="tbl"><thead><tr><th>Topic</th><th>Best score</th><th>Questions</th></tr></thead><tbody>' +
        sids.sort(function (a, b) { return scores[b].at - scores[a].at; }).map(function (id) {
          var t = BY_ID[id], s = scores[id];
          if (!t) return "";
          return '<tr><td><a href="#/topic/' + id + '">' + esc(t.title) + "</a></td><td>" +
            s.got + "/" + s.total + " (" + Math.round((s.got / s.total) * 100) + "%)</td><td>" + s.total + "</td></tr>";
        }).join("") + "</tbody></table>";
    }

    html += '<h2 style="font-size:var(--step-2);margin:var(--space-6) 0 var(--space-3)">Incomplete topics</h2>';
    var open = CONTENT.filter(function (t) { return !done[t.id]; });
    html += open.length
      ? '<p style="color:var(--text-soft);font-size:var(--step--1);margin:0 0 var(--space-3)">' + open.length + " remaining</p><div class='grid cols-2'>" +
        open.slice(0, 8).map(function (t) {
          return '<a class="card" href="#/topic/' + t.id + '"><span class="c-kicker">Module ' + t.module + "</span><h3>" +
            esc(t.title) + "</h3></a>";
        }).join("") + "</div>"
      : '<p style="color:var(--ok);font-weight:600">Every topic is marked complete.</p>';

    html += '<div class="topic-toolbar" style="margin-top:var(--space-6)">' +
      '<button class="btn" id="resetBtn">Reset all progress</button></div>';

    view.innerHTML = html;
    document.getElementById("resetBtn").addEventListener("click", function () {
      if (!confirm("Delete all progress, bookmarks, notes and quiz scores from this browser?")) return;
      ["done", "marks", "notes", "scores"].forEach(function (k) {
        try { localStorage.removeItem(KEY + k); } catch (e) {}
      });
      renderDashboard();
      refreshNav(null);
      toast("Progress reset");
    });
  }

  /* ------------------------------------------------------------------ boot */
  buildNav();
  refreshNav(null);
  if (!location.hash) location.hash = "#/home";
  render();
})();
