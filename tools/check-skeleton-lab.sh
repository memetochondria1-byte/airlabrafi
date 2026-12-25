#!/usr/bin/env bash
set -euo pipefail
node --check labs/hsc-b-skeleton.js
git diff --check
echo "Skeleton lab JavaScript syntax and whitespace checks passed."
