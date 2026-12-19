param([switch]$SkipSeed,[switch]$SkipAdmin)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
function Run-Npm {
  & npm.cmd @args
  if ($LASTEXITCODE -ne 0) { throw "npm command failed (exit $LASTEXITCODE)." }
}
function Read-Secret([string]$Prompt) {
  $secure = Read-Host $Prompt -AsSecureString
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw "Install Node.js 22 or 24 LTS first." }
$nodeVersion = [version]((& node -p 'process.versions.node').Trim())
if ($nodeVersion -lt [version]'22.12.0' -or $nodeVersion.Major -ge 25) { throw "Use Node 22.12+ or 24 LTS." }
if (-not (Test-Path 'backend/.env')) {
  $uri = Read-Secret 'MongoDB Atlas URI (with database name and encoded password)'
  if ($uri -notmatch '^mongodb(\+srv)?://') { throw 'Invalid MongoDB URI.' }
  $bytes = New-Object byte[] 48
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
  $secret = [Convert]::ToBase64String($bytes)
  $lines = @("MONGODB_URI=$uri", "JWT_SECRET=$secret", 'PORT=5000', 'NODE_ENV=development')
  [IO.File]::WriteAllLines((Join-Path $PSScriptRoot 'backend/.env'), $lines, (New-Object System.Text.UTF8Encoding($false)))
  Remove-Variable uri,secret
} else { Write-Host 'Existing backend/.env preserved.' }
Run-Npm ci
Run-Npm test
Run-Npm run build
if (-not $SkipSeed) { Run-Npm run seed }
if (-not $SkipAdmin) {
  $env:ADMIN_EMAIL = Read-Host 'New admin email (different from customer)'
  $env:ADMIN_PASSWORD = Read-Secret 'Admin password (at least 8 characters; use a strong password)'
  try { Run-Npm run admin } finally { Remove-Item Env:ADMIN_EMAIL,Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue }
}
Write-Host 'Setup completed. Run npm run dev and open http://localhost:5173' -ForegroundColor Green
