$ErrorActionPreference = 'Stop'
$nodeHome = & (Join-Path $PSScriptRoot 'ensure-node.ps1')
if (-not $nodeHome) {
  throw 'Impossible de préparer Node.'
}
$env:PATH = "$nodeHome;" + $env:PATH
if ($args.Count -eq 0) {
  Write-Output "node $(node -v)"
  Write-Output "pnpm $(pnpm -v)"
  exit 0
}
& @args
exit $LASTEXITCODE
