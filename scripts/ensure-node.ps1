$ErrorActionPreference = 'Stop'
$version = (Get-Content (Join-Path $PSScriptRoot '..\.node-version') -Raw).Trim()
$nodeHome = Join-Path $env:LOCALAPPDATA "node-versions\node-v$version-win-x64"
$nodeExe = Join-Path $nodeHome 'node.exe'

if (-not (Test-Path $nodeExe)) {
  $dest = Join-Path $env:LOCALAPPDATA 'node-versions'
  New-Item -ItemType Directory -Force -Path $dest | Out-Null
  $zip = Join-Path $dest "node-v$version-win-x64.zip"
  $url = "https://nodejs.org/dist/v$version/node-v$version-win-x64.zip"
  Write-Host "Téléchargement de Node $version (installation isolée, le Node global n'est pas remplacé)."
  Invoke-WebRequest -Uri $url -OutFile $zip
  Expand-Archive -Path $zip -DestinationPath $dest -Force
}

if (-not (Test-Path $nodeExe)) {
  throw "Node $version est introuvable dans $nodeHome"
}

$env:PATH = "$nodeHome;" + $env:PATH
& corepack enable *>&1 | Out-Host
& corepack prepare pnpm@10.28.2 --activate *>&1 | Out-Host
Write-Output $nodeHome
