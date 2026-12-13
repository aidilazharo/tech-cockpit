param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('backend', 'frontend')]
    [string]$Component
)
$ErrorActionPreference = 'Stop'
if ($env:OS -ne 'Windows_NT') { throw 'Use this launcher from native Windows PowerShell.' }
$repo = Split-Path -Parent $PSScriptRoot
$nodeMajor = & node -p 'process.versions.node.split(".")[0]'
if ($LASTEXITCODE -ne 0 -or [int]$nodeMajor -lt 24) { throw 'Node.js 24 or newer is required.' }

if ($Component -eq 'backend') {
    # Private local Windows profile data, independent from the deployed SQLite file.
    $data = Join-Path $env:LOCALAPPDATA 'TechCockpit\local-dev'
    New-Item -ItemType Directory -Force -Path $data | Out-Null
    if ((Get-Item -LiteralPath $data -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) {
        throw 'Local database directory must not be a junction or symlink.'
    }
    # Protect the directory using NTFS ACLs rather than Linux chmod.
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent().User
    $acl = New-Object System.Security.AccessControl.DirectorySecurity
    $acl.SetOwner($identity)
    $acl.SetAccessRuleProtection($true, $false)
    foreach ($sid in @($identity.Value, 'S-1-5-18', 'S-1-5-32-544')) {
        $rule = [System.Security.AccessControl.FileSystemAccessRule]::new(
            [Security.Principal.SecurityIdentifier]::new($sid),
            [Security.AccessControl.FileSystemRights]::FullControl,
            [Security.AccessControl.InheritanceFlags]'ContainerInherit,ObjectInherit',
            [Security.AccessControl.PropagationFlags]::None,
            [Security.AccessControl.AccessControlType]::Allow)
        $acl.AddAccessRule($rule)
    }
    Set-Acl -LiteralPath $data -AclObject $acl
    $storage = Join-Path $data 'storage'
    New-Item -ItemType Directory -Force -Path $storage | Out-Null
    $secretFile = Join-Path $data 'session-secret'
    if (!(Test-Path -LiteralPath $secretFile)) {
        $secret = & node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
        if ($LASTEXITCODE -ne 0) { throw 'Failed to generate internal session signing secret.' }
        Set-Content -LiteralPath $secretFile -Value $secret -Encoding ascii
    }
    $env:SESSION_JWT_SECRET = (Get-Content -LiteralPath $secretFile -Raw).Trim()
    $env:NODE_ENV = 'development'
    $env:DB_DRIVER = 'sqlite'
    $env:SQLITE_DEV_ONLY = 'true'
    $env:DEV_AUTH_MODE = 'local-auto-login'
    $env:DB_PATH = Join-Path $data 'techcockpit.db'
    $env:APP_BASE_URL = 'http://localhost:5173'
    $env:API_BASE_URL = $env:APP_BASE_URL
    $env:FRONTEND_ORIGINS = $env:APP_BASE_URL
    $env:PORT = '3000'
    $env:STORAGE_DRIVER = 'local'
    $env:STORAGE_LOCAL_PATH = $storage
    Remove-Item Env:SAML_IDP_METADATA_URL, Env:SQLITE_DEV_PASSWORD -ErrorAction SilentlyContinue
    Set-Location (Join-Path $repo 'NestJS_Backend')
    & npm.cmd ci --include=dev
    if ($LASTEXITCODE -ne 0) { throw 'Backend npm ci failed.' }
    & npm.cmd run build
    if ($LASTEXITCODE -ne 0) { throw 'Backend build failed.' }
    & node dist/main.js
    exit $LASTEXITCODE
}
$env:VITE_SQLITE_LOCAL_DEV = 'true'
$env:VITE_SQLITE_DEV_AUTO_LOGIN = 'true'
Set-Location (Join-Path $repo 'ReactTS_Frontend')
& npm.cmd ci --include=dev
if ($LASTEXITCODE -ne 0) { throw 'Frontend npm ci failed.' }
& npm.cmd run dev -- --host localhost --port 5173 --strictPort
exit $LASTEXITCODE
