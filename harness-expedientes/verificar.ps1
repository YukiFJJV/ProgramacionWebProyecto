# Ejecutar desde la raiz del repositorio. Salida resumida para ahorrar tokens.
$ErrorActionPreference = "Continue"
$script:fallos = 0
function Paso($nombre, $dir, $cmd) {
  Push-Location $dir
  $salida = cmd /c "$cmd 2>&1"
  $codigo = $LASTEXITCODE
  Pop-Location
  if ($codigo -eq 0) { Write-Output "OK    $nombre" }
  else { Write-Output "FALLO $nombre"; $salida | Select-Object -Last 30; $script:fallos++ }
}
if (-not (Test-Path "Backend/PsyLink") -or -not (Test-Path "Frontend/package.json")) {
  Write-Output "FALLO: ejecuta desde la raiz del repositorio"; exit 1
}
$sln = Get-ChildItem "Backend/PsyLink" -File | Where-Object { $_.Extension -in ".sln", ".slnx" } | Select-Object -First 1
if ($sln) {
  Paso "dotnet build" "Backend/PsyLink" "dotnet build `"$($sln.Name)`" --nologo -v q"
  Paso "dotnet test" "Backend/PsyLink" "dotnet test `"$($sln.Name)`" --nologo -v q"
} else { Write-Output "FALLO: no se encontro la solucion en Backend/PsyLink"; $script:fallos++ }
$pkg = Get-Content "Frontend/package.json" -Raw | ConvertFrom-Json
foreach ($s in "lint", "test", "build") {
  if ($pkg.scripts.$s) {
    $c = "npm run $s"
    if ($s -eq "test") { $c = "set CI=true&& npm run test" }
    Paso "frontend $s" "Frontend" $c
  } else { Write-Output "OMITIDO frontend $s (no existe el script)" }
}
exit $script:fallos
