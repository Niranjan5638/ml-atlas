/* Builds the printable document from the same content the site uses. */
(function () {
  "use strict";
  var C = (window.MPML_CONTENT || []).slice().sort(function (a, b) {
    return a.module - b.module || a.order - b.order;
  });
  var q = new URLSearchParams(location.search);
  var mod = q.get("module") ? parseInt(q.get("module"), 10) : 0;
  var one = q.get("topic");
  var all = q.get("all") === "1";
  var from = q.get("from") ? parseInt(q.get("from"), 10) : -Infinity;
  var to = q.get("to") ? parseInt(q.get("to"), 10) : Infinity;
  var cover = q.get("cover") !== "0";

  var doc = document.getElementById("doc");
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  };

  function words(t) { return String(t.body || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length; }
  function problems(t) { return (String(t.body || "").match(/class="problem"/g) || []).length; }

  function renderMath(node) {
    if (!window.renderMathInElement) return;
    window.renderMathInElement(node, {
      delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }],
      throwOnError: false,
      ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option"]
    });
  }

  function topicHtml(t) {
    return '<section class="topic"><div class="topic-head">' +
      '<div class="eyebrow">Module ' + t.module + " &middot; Topic " + t.order + "</div>" +
      "<h1>" + esc(t.title) + "</h1>" +
      (t.subtitle ? '<p class="sub">' + esc(t.subtitle) + "</p>" : "") +
      '</div><div class="prose">' + (t.body || "") + "</div></section>";
  }

  function formulaAppendix(topics, title) {
    var rows = "";
    topics.forEach(function (t) {
      (t.formulas || []).forEach(function (f) {
        rows += '<div class="formula-item"><div class="f-name">' + esc(f.name) + " <span style='font-weight:400;color:#777'>(Topic " +
          t.order + ")</span></div>$$" + f.tex + "$$" +
          (f.vars ? '<div class="f-vars"><strong>Symbols.</strong> ' + f.vars + "</div>" : "") +
          (f.when ? '<div class="f-when"><strong>Applies when.</strong> ' + f.when + "</div>" : "") +
          "</div>";
      });
    });
    if (!rows) return "";
    return '<section class="formula-appendix"><h1>' + esc(title) + ": formula sheet</h1>" + rows + "</section>";
  }

  function quizAppendix(topics, title) {
    var body = "";
    topics.forEach(function (t) {
      (t.quiz || []).forEach(function (qq, i) {
        var opts = (qq.options || []).map(function (o) {
          return "<li>" + o + "</li>";
        }).join("");
        var ans = Array.isArray(qq.answer) ? qq.answer : [qq.answer];
        var letters = ans.map(function (a) { return String.fromCharCode(65 + a); }).join(", ");
        body += '<div class="q"><p class="q-text">' + esc(t.title) + " — Q" + (i + 1) + ". " + qq.q + "</p>" +
          "<ol type='A'>" + opts + "</ol>" +
          '<p class="q-ans"><strong>Answer ' + letters + ".</strong> " + (qq.explain || "") + "</p></div>";
      });
    });
    if (!body) return "";
    return '<section class="quiz-block"><h1>' + esc(title) + ": practice questions with answers</h1>" + body + "</section>";
  }

  function chapter(moduleNo, topics, allTopics, withCover, withAppendices) {
    var title = "Module " + moduleNo + ": " + (topics[0].moduleTitle || "");
    var nProb = topics.reduce(function (a, t) { return a + problems(t); }, 0);
    var nWords = topics.reduce(function (a, t) { return a + words(t); }, 0);
    var nQuiz = topics.reduce(function (a, t) { return a + (t.quiz || []).length; }, 0);
    var html = '<section class="cover"><div class="kicker">ML Atlas &middot; Machine Learning notes</div>' +
      "<h1>" + esc(title) + "</h1>" +
      '<p class="sub">Complete notes: concepts, derivations, worked numerical problems, Python implementations and practice questions.</p>' +
      '<div class="meta"><div><strong>' + topics.length + "</strong> topics</div>" +
      "<div><strong>" + nWords.toLocaleString() + "</strong> words of notes</div>" +
      "<div><strong>" + nProb + "</strong> worked numerical problems</div>" +
      "<div><strong>" + nQuiz + "</strong> practice questions with answers</div>" +
      "<div>Generated " + new Date().toISOString().slice(0, 10) + "</div></div></section>";

    var tocTopics = allTopics || topics;
    var out = withCover ? html : "";
    out += '<section class="toc"><h2>Contents</h2><ol>' +
      tocTopics.map(function (t) { return '<li><span class="t-num">' + t.order + ".</span> " + esc(t.title) + "</li>"; }).join("") +
      "</ol></section>";
    out += topics.map(topicHtml).join("");
    if (withAppendices) {
      out += formulaAppendix(tocTopics, "Module " + moduleNo);
      out += quizAppendix(tocTopics, "Module " + moduleNo);
    }
    return out;
  }

  var html = "";
  if (one) {
    var t = C.filter(function (x) { return x.id === one; })[0];
    if (!t) { doc.innerHTML = "<p>Topic not found.</p>"; return; }
    document.title = "ML Atlas — " + t.title;
    html = '<section class="cover"><div class="kicker">ML Atlas &middot; Topic note</div><h1>' + esc(t.title) +
      "</h1>" + (t.subtitle ? '<p class="sub">' + esc(t.subtitle) + "</p>" : "") +
      '<div class="meta"><div>Module ' + t.module + " &middot; Topic " + t.order + "</div><div>Generated " +
      new Date().toISOString().slice(0, 10) + "</div></div></section>" +
      topicHtml(t) + formulaAppendix([t], t.title);
  } else if (all) {
    document.title = "ML Atlas — complete Machine Learning notes";
    var mods = {};
    C.forEach(function (x) { (mods[x.module] = mods[x.module] || []).push(x); });
    html = '<section class="cover"><div class="kicker">ML Atlas &middot; Complete course</div>' +
      "<h1>Machine Learning: complete notes</h1>" +
      '<p class="sub">Five modules — introduction, supervised learning with full SVM derivations, unsupervised learning, association rule mining and reinforcement learning.</p>' +
      '<div class="meta"><div><strong>' + C.length + "</strong> topics</div><div>Generated " +
      new Date().toISOString().slice(0, 10) + "</div></div></section>";
    Object.keys(mods).sort().forEach(function (k) {
      html += mods[k].map(topicHtml).join("");
      html += formulaAppendix(mods[k], "Module " + k);
      html += quizAppendix(mods[k], "Module " + k);
    });
  } else {
    var allTopics = C.filter(function (x) { return x.module === mod; });
    if (!allTopics.length) { doc.innerHTML = "<p>Module not found.</p>"; return; }
    var topics = allTopics.filter(function (x) { return x.order >= from && x.order <= to; });
    var lastOrder = allTopics[allTopics.length - 1].order;
    document.title = "ML Atlas — Module " + mod + " — " + allTopics[0].moduleTitle;
    html = chapter(mod, topics, allTopics, cover, to >= lastOrder);
  }

  doc.innerHTML = html;
  renderMath(doc);
  document.body.setAttribute("data-rendered", "1");
})();
