import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile


root = Path(__file__).resolve().parents[1]
app = root / "examples" / "docs"
destination = root / "website" / "public" / "native"
with tempfile.TemporaryDirectory() as directory:
    subprocess.run(["nsh", "package", "--target", "web", "-o", directory], cwd=app, check=True)
    index, = Path(directory).glob("*/index.html")
    manifest = re.search(r'<script type="application/json" id="nsh-app">(.*?)</script>', index.read_text(), re.DOTALL)
    if not manifest:
        raise ValueError("The NSH web package did not include an app manifest")
    index.with_name("preview.json").write_text(json.dumps(json.loads(manifest[1])) + "\n")
    if destination.exists():
        shutil.rmtree(destination)
    shutil.copytree(index.parent, destination)
