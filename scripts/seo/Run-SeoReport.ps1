# Exports fresh Search Console data and writes a private report beside it.
# Nothing is written into this repository.
#   powershell -ExecutionPolicy Bypass -File scripts\seo\Run-SeoReport.ps1
#   powershell -ExecutionPolicy Bypass -File scripts\seo\Run-SeoReport.ps1 -Deployed 2026-12-10
param(
  [string]$Exporter = (Join-Path $HOME "Downloads\gsc-exporter"),
  [string]$Deployed = ""
)
$ErrorActionPreference = "Stop"
$site = "sc-domain:hfremovalsadelaide.com.au"

Push-Location $Exporter
try {
  py gsc_export.py --site $site
  if ($LASTEXITCODE -ne 0) { throw "Search Console export failed with exit code $LASTEXITCODE." }
} finally {
  Pop-Location
}

$run = Get-ChildItem (Join-Path $Exporter "gsc-reports") -Directory | Sort-Object Name | Select-Object -Last 1
$property = Get-ChildItem $run.FullName -Directory -Filter "sc-domain_hfremovalsadelaide.com.au_*" | Select-Object -First 1
if (-not $property) { throw "No HF property folder in $($run.FullName)." }

$arguments = @((Join-Path $PSScriptRoot "weekly-report.mjs"), $property.FullName, (Join-Path $run.FullName "HF-report.md"))
if ($Deployed) { $arguments += @("--deployed", $Deployed) }
node @arguments
if ($LASTEXITCODE -ne 0) { throw "Report generation failed with exit code $LASTEXITCODE." }
