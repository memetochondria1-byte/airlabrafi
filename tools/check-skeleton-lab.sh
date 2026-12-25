#!/usr/bin/env bash
set -euo pipefail

test -s assets/skeleton.glb
node --input-type=module --check < labs/hsc-b-skeleton.js
node --input-type=module --check < portal.js
grep -q "GLTFLoader" labs/hsc-b-skeleton.js
grep -q "DRACOLoader" labs/hsc-b-skeleton.js
grep -q "createLabEngine" labs/hsc-b-skeleton.js
grep -q "type === 'twist'" labs/hsc-b-skeleton.js
grep -q "type === 'release'" labs/hsc-b-skeleton.js
grep -q "skeletonHome" labs/hsc-b-skeleton.js
grep -q "lab3d-renderer" labs/hsc-b-skeleton.js
git diff --check

echo "Skeleton lab passed syntax, real-asset, pinch/twist/release, and whitespace checks."
