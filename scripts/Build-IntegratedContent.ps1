[CmdletBinding()]
param(
    [string]$OutputDirectory = "_integration"
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot

& (Join-Path $PSScriptRoot "Generate-DocsManifest.ps1")
& (Join-Path $PSScriptRoot "Build-DocsSite.ps1") -OutputDirectory $OutputDirectory -LayoutMode content

Write-Host "Built parent-site content at $(Join-Path $repoRoot $OutputDirectory)"
