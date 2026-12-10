import json
import re
from pathlib import Path


root = Path(__file__).resolve().parents[1]
app = root / "examples" / "docs"
samples = sorted((app / "samples").glob("*/*.tsx"))
imports = []
entries = []
sources = {}
for sample in samples:
    slug = sample.parent.name
    key = slug if sample.stem == "default" else f"{slug}--{sample.stem}"
    symbol = "".join(word.title() for word in f"{slug}-{sample.stem}".split("-"))
    imports.append(f'import {symbol} from "./samples/{slug}/{sample.stem}";')
    entries.append(f'  "{key}": {symbol},')
    sources[key] = sample.read_text()

guides = []
used = set()
for doc in sorted((root / "website/src/markdown/native").glob("*.mdx")):
    slug = doc.stem
    text = doc.read_text()
    title = re.search(r"^title: (.+)$", text, re.MULTILINE)[1].strip('"')
    description = json.loads(re.search(r"^description: (.+)$", text, re.MULTILINE)[1])
    usage, snippet = re.search(r"## Usage\n\n(.*?)\n\n```tsx\n(.*?)\n```", text, re.DOTALL).groups()
    variants = []
    used.add(slug)
    for component, name, heading in re.findall(r'<NativeSample component="([^"]+)" name="([^"]+)" title="([^"]+)" />', text):
        if component != slug:
            raise ValueError(f"{doc}: example belongs to {component}")
        key = slug if name == "default" else f"{slug}--{name}"
        used.add(key)
        variants.append({"key": key, "title": heading})
    guides.append({"id": slug, "title": title, "description": description, "usage": usage.replace("`", ""),
                   "snippet": snippet, "examples": variants})
if used != sources.keys():
    raise ValueError(f"Unmatched examples: {sorted(used.symmetric_difference(sources))}")
target = app / "sources.json"
content = json.dumps({"guides": guides, "code": sources}, ensure_ascii=False) + "\n"
if not target.exists() or target.read_text() != content:
    target.write_text(content)
registry = '\n'.join(['import type { JSX } from "nsh";', *imports, '',
                      'export const samples: Record<string, () => JSX.Element> = {', *entries, '};', ''])
target = app / "sample-registry.ts"
if not target.exists() or target.read_text() != registry:
    target.write_text(registry)
