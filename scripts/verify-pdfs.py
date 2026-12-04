#!/usr/bin/env python3
"""Verifies every generated PDF: opens, has pages, contains each topic title,
has no blank pages, and carries typeset mathematics."""
import json
import os
import re
import sys

import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


# topic titles per module, read from the content files by running node
import subprocess

node_script = """
global.window={};const fs=require('fs');
fs.readdirSync('content').filter(f=>/^m.*\\.js$/.test(f)&&f!=='pdfs.js').forEach(f=>new Function(fs.readFileSync('content/'+f,'utf8'))());
const out={};
window.MPML_CONTENT.forEach(t=>{(out[t.module]=out[t.module]||[]).push([t.id,t.title,t.order])});
console.log(JSON.stringify(out));
"""
titles = json.loads(subprocess.check_output(["node", "-e", node_script], cwd=ROOT).decode())

manifest = []
for f in sorted(os.listdir(os.path.join(ROOT, "pdfs"))):
    if not f.endswith(".pdf"):
        continue
    m = re.search(r"Module-(\d)", f)
    manifest.append({"file": "pdfs/" + f, "module": int(m.group(1)) if m else 0})
problems = []
print(f"{'file':58s} {'pages':>5s} {'blank':>5s} {'titles':>10s} {'math':>6s}")
for entry in manifest:
    path = os.path.join(ROOT, entry["file"])
    if not os.path.exists(path):
        problems.append(f"{entry['file']}: missing")
        continue
    doc = pymupdf.open(path)
    blank = 0
    text_all = []
    for page in doc:
        t = page.get_text().strip()
        text_all.append(t)
        if len(t) < 40:
            blank += 1
    full = "\n".join(text_all)
    mod = entry.get("module")
    if mod == 0:
        wanted = [t for m in titles for _, t, _ in titles[m]]
    else:
        wanted = [t for _, t, _ in titles.get(str(mod), [])]
    norm = re.sub(r"\s+", " ", full)
    missing = [t for t in wanted if re.sub(r"\s+", " ", t) not in norm]
    # KaTeX output puts maths in its own fonts; count non-ASCII maths-ish glyphs
    math_glyphs = sum(1 for c in full if ord(c) > 0x390 and c not in "–—’“”…")
    ok = doc.page_count > 0 and blank == 0 and not missing and math_glyphs > 200
    print(f"{os.path.basename(path):58s} {doc.page_count:5d} {blank:5d} "
          f"{len(wanted)-len(missing):4d}/{len(wanted):<4d} {math_glyphs:6d} {'OK' if ok else 'CHECK'}")
    if blank:
        problems.append(f"{entry['file']}: {blank} near-blank pages")
    if missing:
        problems.append(f"{entry['file']}: titles missing -> {missing[:4]}")
    if math_glyphs <= 200:
        problems.append(f"{entry['file']}: almost no maths glyphs ({math_glyphs})")

print()
if problems:
    print("PROBLEMS:")
    for p in problems:
        print("  -", p)
    sys.exit(1)
print("All PDFs open, are complete, and contain typeset mathematics.")
