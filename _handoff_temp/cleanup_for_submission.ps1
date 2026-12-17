# BakiBoi — 1-Click Auto-Cleanup for Final Hackathon Submission (PowerShell 5.1 Safe)
# Deletes _handoff_temp/ and non-project boilerplate, scans for leaked secrets,
# runs npm test + npm run build, and commits & pushes a 100% clean repo!

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
Set-Location $RepoRoot

Write-Host "=== [1/5] Removing non-project handoff & temporary files ===" -ForegroundColor Cyan
$toRemove = @(
    "_handoff_temp",
    "AGENTS.md",
    "tmp",
    "scratch"
)
foreach ($item in $toRemove) {
    $full = Join-Path $RepoRoot $item
    if (Test-Path $full) {
        Remove-Item -Recurse -Force $full
        Write-Host "  Deleted: $item" -ForegroundColor Yellow
    }
}
Get-ChildItem -Path $RepoRoot -Filter "*.log" -ErrorAction SilentlyContinue | Remove-Item -Force

Write-Host "=== [2/5] Scanning git-tracked files for accidental secrets ===" -ForegroundColor Cyan
$tracked = git ls-files
$secretPatterns = @("AIza[0-9A-Za-z_-]{35}", "AQ\.Ab8[0-9A-Za-z_-]{30,}", "LEDGER_HMAC_SECRET=[0-9a-f]{32,}", "service_role")
$leaks = @()
foreach ($f in $tracked) {
    if (Test-Path -LiteralPath $f) {
        $txt = Get-Content -Raw -LiteralPath $f -ErrorAction SilentlyContinue
        if ($txt) {
            foreach ($pat in $secretPatterns) {
                if ($txt -match $pat) {
                    $leaks += "$f matched $pat"
                }
            }
        }
    }
}
if ($leaks.Count -gt 0) {
    Write-Host "ABORT: Potential secret leak detected!" -ForegroundColor Red
    $leaks | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
    exit 1
}
Write-Host "  0 secrets detected across tracked files." -ForegroundColor Green

Write-Host "=== [3/5] Running Vitest automated test suite ===" -ForegroundColor Cyan
npm test
if ($LASTEXITCODE -ne 0) { throw "npm test failed!" }

Write-Host "=== [4/5] Running Next.js production build ===" -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) { throw "npm run build failed!" }

Write-Host "=== [5/5] Committing & pushing 100% clean submission repo ===" -ForegroundColor Cyan
git add -A
$status = git status --porcelain
if ($status) {
    git commit -m "chore: remove temporary handoff files for clean final submission"
    git push origin main
    Write-Host "DONE! Clean production repo pushed to GitHub & deploying on Vercel." -ForegroundColor Green
} else {
    Write-Host "Working tree already clean — nothing to commit." -ForegroundColor Green
}
