#!/usr/bin/env bash
# Publishes the site to GitHub Pages.
# 1. Create an empty public repo named ml-atlas at https://github.com/new
#    (or grant the GitHub App permission to create repositories).
# 2. Make sure the App installation includes the new repo.
# 3. Run: bash scripts/publish.sh <owner>
set -euo pipefail
OWNER="${1:?usage: publish.sh <github-owner>}"
REPO="${2:-ml-atlas}"
git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/${OWNER}/${REPO}.git"
git branch -M main
git push -u origin main
gh api -X POST "repos/${OWNER}/${REPO}/pages" \
  -f 'source[branch]=main' -f 'source[path]=/' 2>/dev/null || \
  gh api -X PUT "repos/${OWNER}/${REPO}/pages" \
    -f 'source[branch]=main' -f 'source[path]=/' 2>/dev/null || true
echo "Pushed. Pages URL: https://${OWNER}.github.io/${REPO}/"
gh api "repos/${OWNER}/${REPO}/pages" --jq '.html_url' 2>/dev/null || true
