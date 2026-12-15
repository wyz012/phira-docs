"""Build the read-only /old tree from the last release before the guide rewrite."""
from pathlib import Path
import re
import subprocess
import tempfile
import zipfile

REV = "743f0d0953ca2dc6524fd4e4d0fd8af224040fa8"
ROOT = Path(__file__).resolve().parent
MDBOOK = ROOT.parent / "PhiEditor/project/logs/pcs-unsafe-20261212/doc-tools/mdbook.exe"
target = ROOT / "book/old"
if target.exists():
    raise SystemExit("Build the current book first, with an empty archive destination")

# Export just the public book. Never copy working files, secrets or the Pages worker.
with tempfile.TemporaryDirectory(prefix="pez-docs-") as temp:
    src = Path(temp)
    archive = src / "source.zip"
    subprocess.run(["git", "archive", "--format=zip", "-o", archive, REV,
                    "src", "book.toml", "search-zh.js"], cwd=ROOT, check=True)
    with zipfile.ZipFile(archive) as z:
        z.extractall(src)
    config = src / "book.toml"
    config.write_bytes(config.read_bytes().replace(b', "docs-edit.js"', b''))
    subprocess.run([MDBOOK, "build", src, "-d", target], check=True)

pages = list(target.rglob("*.html"))
for page in pages:
    html = page.read_text(encoding="utf-8")
    if "docs-edit-" in html or "/_docs/" in html or "/_session/" in html:
        raise SystemExit(f"Editing is not allowed on {page}")
    if "<main>" not in html:
        continue
    path = page.relative_to(target).as_posix()
    current = "/" + re.sub(r"(?:^|(?<=/))index\.html$|\.html$", "", path)
    html = html.replace("<head>", '<head>\n<meta name="robots" content="noindex">', 1)
    html = html.replace("<main>", '<main><p style="padding: .6em 1em;border-left:3px solid var(--links);background:var(--quote-bg)">'
                         '旧版文档 · 2026 年 12 月 15 日存档　'
                         f'<a href="{current}">查看新版</a></p>', 1)
    page.write_text(html, encoding="utf-8", newline="\n")
if not (target / "pcs/reference.html").is_file() or not list(target.glob("searchindex-*.js")):
    raise SystemExit("Archive missing guide or search")
print(f"Read-only /old snapshot {REV}, {len(pages)} HTML files")
