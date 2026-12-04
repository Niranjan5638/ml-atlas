#!/usr/bin/env python3
"""Assembles chapter PDFs from chunked renders.

For each module: render the topics in chunks of five with headless Chromium,
merge the chunks, then stamp a continuous footer ("Page i of N") on every page.
The complete course is the same parts merged again with continuous numbering.

Usage: python3 scripts/build-pdfs.py [module ...]
"""
import json
import os
import subprocess
import sys

import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PARTS = os.path.join(ROOT, "pdfs", "parts")
OUT = os.path.join(ROOT, "pdfs")
CHUNK = 5

TITLES = {
    1: "Module 1 — Introduction to Machine Learning",
    2: "Module 2 — Supervised Learning",
    3: "Module 3 — Unsupervised Learning",
    4: "Module 4 — Association Rule Mining",
    5: "Module 5 — Reinforcement Learning",
}
SLUGS = {
    1: "Module-1-Introduction-to-Machine-Learning",
    2: "Module-2-Supervised-Learning",
    3: "Module-3-Unsupervised-Learning",
    4: "Module-4-Association-Rule-Mining",
    5: "Module-5-Reinforcement-Learning",
}


def orders():
    """module -> sorted list of topic orders, read from the content files."""
    script = """
global.window={};const fs=require('fs');
fs.readdirSync('content').filter(f=>f.endsWith('.js')&&f!=='pdfs.js').forEach(f=>new Function(fs.readFileSync('content/'+f,'utf8'))());
const out={};window.MPML_CONTENT.forEach(t=>{(out[t.module]=out[t.module]||[]).push(t.order)});
Object.keys(out).forEach(k=>out[k].sort((a,b)=>a-b));
console.log(JSON.stringify(out));
"""
    return json.loads(subprocess.check_output(["node", "-e", script], cwd=ROOT).decode())


def stamp(doc, label):
    total = doc.page_count
    for i, page in enumerate(doc):
        rect = page.rect
        y = rect.height - 26
        page.insert_text((45, y), "Machine Learning notes", fontsize=7.5, color=(0.53, 0.55, 0.6))
        text = "Page %d of %d" % (i + 1, total)
        w = pymupdf.get_text_length(text, fontsize=7.5)
        page.insert_text((rect.width - 45 - w, y), text, fontsize=7.5, color=(0.53, 0.55, 0.6))
    doc.set_metadata({"title": label, "author": "ML Atlas", "subject": "Machine Learning course notes"})
    return doc


def build_module(mod, ords, book_parts):
    chunks = [ords[i:i + CHUNK] for i in range(0, len(ords), CHUNK)]
    part_files = []
    for k, chunk in enumerate(chunks):
        out = os.path.join(PARTS, "m%d-%02d-%02d.pdf" % (mod, chunk[0], chunk[-1]))
        if not os.path.exists(out):
            subprocess.run(
                ["node", os.path.join(ROOT, "scripts", "pdf-part.js"), str(mod),
                 str(chunk[0]), str(chunk[-1]), out, "1" if k == 0 else "0"],
                cwd=ROOT, check=True)
        part_files.append(out)
        book_parts.append(out)
    merged = pymupdf.open()
    for f in part_files:
        merged.insert_pdf(pymupdf.open(f))
    target = os.path.join(OUT, "ML-Atlas-%s.pdf" % SLUGS[mod])
    stamp(merged, TITLES[mod])
    merged.save(target, garbage=3, deflate=True)
    print("%-58s %4d pages" % (os.path.basename(target), merged.page_count))
    return target


def main():
    os.makedirs(PARTS, exist_ok=True)
    all_orders = orders()
    wanted = [int(a) for a in sys.argv[1:]] or sorted(int(k) for k in all_orders)
    book_parts = []
    for mod in sorted(int(k) for k in all_orders):
        if mod not in wanted:
            continue
        build_module(mod, all_orders[str(mod)], book_parts)

    if len(wanted) == len(all_orders) and os.environ.get("BUILD_BOOK", "1") == "1":
        book = pymupdf.open()
        for f in book_parts:
            book.insert_pdf(pymupdf.open(f))
        stamp(book, "ML Atlas — complete Machine Learning notes")
        target = os.path.join(OUT, "ML-Atlas-Complete-Course.pdf")
        book.save(target, garbage=3, deflate=True)
        print("%-58s %4d pages" % (os.path.basename(target), book.page_count))


if __name__ == "__main__":
    main()
