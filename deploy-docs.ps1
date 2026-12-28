param([switch]$Publish)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
& ../PhiEditor/project/logs/pcs-unsafe-20261212/doc-tools/mdbook.exe build
if($LASTEXITCODE){throw 'mdBook failed'}
python -X utf8 build-archive.py
if($LASTEXITCODE){throw 'Archive build failed'}
& ../PhiEditor/project/logs/pcs-unsafe-20261212/doc-tools/mdbook.exe build pcs-spec -d "$PSScriptRoot/book/pcs-spec"
if($LASTEXITCODE){throw 'PCS spec build failed'}
node playground/build.mjs
if($LASTEXITCODE){throw 'PCS examples build failed'}
node --test playground/worker.test.mjs
if($LASTEXITCODE){throw 'PCS examples tests failed'}
node pages-worker.test.mjs
if($LASTEXITCODE){throw 'Gateway tests failed'}
Copy-Item -LiteralPath pages-worker.js -Destination book/_worker.js -Force
if(!$Publish){return}
if(git status --porcelain){throw 'Uncommitted changes'}
$sha=git rev-parse HEAD
$main=git ls-remote --exit-code origin refs/heads/main
if($LASTEXITCODE -or $main.Split()[0] -ne $sha){throw 'Different main revision'}
& ../phi-collab-server/node_modules/.bin/wrangler.cmd pages deploy book --project-name pezeditor-docs --branch main --commit-hash $sha --commit-message 'Pezeditor documentation and online authoring'
if($LASTEXITCODE){throw 'Pages deployment failed'}
