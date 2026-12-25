#!/usr/bin/env bash
set -euo pipefail

# Parse every first-party JavaScript module without executing browser APIs.
while IFS= read -r -d '' file; do
  echo "Checking $file"
  node --input-type=module --check < "$file"
done < <(find . -type f -name '*.js' -not -path './vendor/*' -not -path './.git/*' -print0)
echo "All first-party JavaScript modules parsed successfully."

python - <<'PY'
from pathlib import Path
import re
root = Path(".")
errors = []

for html in (root / "index.html", root / "faraday.html"):
    if not html.exists():
        errors.append(f"Missing page: {html}")
        continue
    source = html.read_text(encoding="utf-8")
    refs = re.findall(r'''(?:src|href)="([^"]+)"''', source)
    for ref in refs:
        if ref.startswith(("https://", "http://", "data:", "#", "mailto:")):
            continue
        path = ref.split("?", 1)[0].split("#", 1)[0]
        if path and not (root / path).exists():
            errors.append(f"{html}: missing local asset {path}")

catalog = (root / "experiments.js").read_text(encoding="utf-8")
ids = re.findall(r'''linear\(\s*["']([^"']+)["']''', catalog)
if len(ids) != 61 or len(set(ids)) != len(ids):
    errors.append(f"Expected 61 unique catalogue IDs; found {len(ids)} entries / {len(set(ids))} unique")
for experiment_id in ids:
    module = root / "labs" / f"{experiment_id}.js"
    if not module.exists():
        errors.append(f"Missing lab entry module: {module}")
    elif experiment_id not in module.read_text(encoding="utf-8") and module.stat().st_size < 1000:
        errors.append(f"Lab entry does not identify its catalogue ID: {module}")

engine = (root / "experiment-lab.js").read_text(encoding="utf-8")
if "function glowGuided(" not in engine:
    errors.append("Guided lab highlight helper must be hoisted before the first guided-step call")
if "const glowGuided=" in engine:
    errors.append("Found the old temporal-dead-zone-prone glowGuided initializer")

if errors:
    raise SystemExit("\n".join(errors))
print(f"Validated {len(ids)} experiment routes, page assets and guided-lab initialization.")
PY
