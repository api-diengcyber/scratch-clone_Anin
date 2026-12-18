param(
    [switch]$NpmInstall
)

$ErrorActionPreference = "Stop"
$RepoRoot = $PSScriptRoot
$RemoteHost = "root@51.79.175.186"
$RemotePort = "6322"
$RemoteDir = "/home/scratch-clone_Anin"

$RemoteCmd = "tar -C $RemoteDir -xzf -"
if ($NpmInstall) {
    $RemoteCmd += " && cd $RemoteDir/backend && npm install --omit=dev"
}
$RemoteCmd += " && pm2 restart 0"

Write-Host "Mengirim update ke $RemoteHost`:$RemoteDir ..." -ForegroundColor Cyan

$TarExcludes = @(
    "--exclude=.git",
    "--exclude=node_modules",
    "--exclude=.env",
    "--exclude=.env.*",
    "--exclude=uploads",
    "--exclude=plugin-data",
    "--exclude=*.sqlite",
    "--exclude=*.sqlite-shm",
    "--exclude=*.sqlite-wal",
    "--exclude=.agents",
    "--exclude=.claude",
    "--exclude=.gemini",
    "--exclude=.opencode",
    "--exclude=deploy.ps1"
) -join " "

$CmdLine = "tar -C `"$RepoRoot`" $TarExcludes -czf - . | ssh -p $RemotePort $RemoteHost `"$RemoteCmd`""
cmd /c $CmdLine

if ($LASTEXITCODE -eq 0) {
    Write-Host "Deploy selesai! Silakan Hard Refresh (Ctrl+Shift+R) di browser." -ForegroundColor Green
} else {
    Write-Host "Deploy gagal (exit code: $LASTEXITCODE)." -ForegroundColor Red
}
