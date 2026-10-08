[CmdletBinding()]
param([ValidateSet('dev','check','build','preview','test','typecheck','lint','validate:content','validate:m0','test:e2e','build:publicacion','audit:content','optimize:hero','optimize:places','optimize:botanico','optimize:saval','optimize:bosque','optimize:mut','optimize:obrien','optimize:cervantes','optimize:torreon','optimize:niebla','optimize:oncol','optimize:punta','optimize:playa','optimize:corral','optimize:reserva','optimize:kunstmann','optimize:entrelagos','optimize:regreso','optimize:naguilan','optimize:melillanca','optimize:villa','optimize:events','prepare:vercel','build:presentacion','validate:presentacion')][string]$Task='dev', [string]$NodePath='')
$ErrorActionPreference='Stop'
$project=Split-Path $PSScriptRoot -Parent
if (-not $NodePath) { $NodePath=(Get-Command node).Source }
$nodeVersion=& $NodePath --version
if ($nodeVersion -notmatch '^v24\.') { throw 'Usa Node 24. Indica -NodePath si tu instalación predeterminada utiliza otra versión.' }
$npmSource=(Get-Command npm).Source
$npmCli=Join-Path (Split-Path $npmSource -Parent) 'node_modules/npm/bin/npm-cli.js'
$previousPath=$env:PATH
Push-Location -LiteralPath $project
try { $env:PATH=(Split-Path $NodePath -Parent)+[IO.Path]::PathSeparator+$previousPath; & $NodePath $npmCli run $Task; $result=$LASTEXITCODE }
finally { $env:PATH=$previousPath; Pop-Location }
exit $result











