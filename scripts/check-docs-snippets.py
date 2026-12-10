import json
from pathlib import Path
import re
import subprocess
import tempfile


root = Path(__file__).resolve().parents[1]
app = root / "examples" / "docs"
markdown = root / "website" / "src" / "markdown"
guides = sorted((markdown / "native").glob("*.mdx"))

with tempfile.TemporaryDirectory(prefix="nsh-docs-check-") as directory:
    target = Path(directory)
    for guide in [*guides, markdown / "docs" / "installation.mdx"]:
        blocks = re.findall(r"^```tsx\n(.*?)^```$", guide.read_text(), re.MULTILINE | re.DOTALL)
        if not blocks:
            raise SystemExit(f"Missing TSX example in {guide}")
        for index, block in enumerate(blocks):
            (target / f"{guide.stem}-{index + 1}.tsx").write_text(block)
    config = target / "tsconfig.json"
    config.write_text(json.dumps({"extends": str(app / "tsconfig.json"), "include": ["*.tsx"]}))
    subprocess.run(["nsh", "check", str(app), "--", "-p", str(config)], check=True)
