@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0.." || exit /b 1
node -e "if(Number(process.versions.node.split('.')[0])<24)process.exit(1)"
if errorlevel 1 (
    echo Install Node.js 24 or newer, then run this file again.
    exit /b 1
)
where npm.cmd >nul 2>&1 || exit /b 1

if "%~1"=="" goto all
if /i "%~1"=="backend" goto backend
if /i "%~1"=="frontend" goto frontend
if /i "%~1"=="prepare" goto prepare
if /i "%~1"=="browser" goto browser
if /i "%~1"=="diagnose" goto diagnose
if /i "%~1"=="offline" goto offline
echo Usage: install.bat [backend^|frontend^|prepare^|browser^|diagnose^|offline]
exit /b 1

:offline
set "NPM_CONFIG_OFFLINE=true"
echo Offline npm mode: only cached packages will be used.

:all
echo Checking for previous Tech Cockpit servers...
node "%~dp0stop-local-servers.mjs"
if errorlevel 1 (
    echo Unable to safely free the local ports. See the process details above.
    pause
    exit /b 1
)
echo [1/3] Starting backend and checking SQLite health...
start "Tech Cockpit Backend" "%ComSpec%" /d /k call "%~f0" backend
node "%~dp0wait-for-local.mjs" backend
if errorlevel 1 (
    echo Backend startup failed. Frontend was not started.
    echo Inspect the backend window for errors.
    pause
    exit /b 1
)
echo [2/3] Backend ready. Starting frontend...
start "Tech Cockpit Frontend" "%ComSpec%" /d /k call "%~f0" frontend
node "%~dp0wait-for-local.mjs" windows
if errorlevel 1 (
    echo Startup check failed. Inspect the backend and frontend windows.
    pause
    exit /b 1
)
echo [3/3] Backend and frontend ready. Opening a clean browser profile...
goto openbrowser

:browser
node "%~dp0wait-for-local.mjs" browser
if errorlevel 1 (
    echo Local servers are not ready. Run install.bat first.
    pause
    exit /b 1
)

:openbrowser
node "%~dp0open-clean-browser.mjs"
if errorlevel 1 (
    echo Browser launch failed. Inspect the message above.
    pause
    exit /b 1
)
exit /b 0

:diagnose
node "%~dp0diagnose-local.mjs"
exit /b %errorlevel%

:prepare
call :localconfig
exit /b %errorlevel%

:backend
call :localconfig || exit /b 1
cd /d "%~dp0..\NestJS_Backend" || exit /b 1
call :dependencies nest || exit /b 1
call npm.cmd run build || exit /b 1
echo Starting backend on 127.0.0.1:3000
node dist/main.js
exit /b %errorlevel%

:frontend
set "VITE_SQLITE_LOCAL_DEV=true"
set "VITE_SQLITE_DEV_AUTO_LOGIN=true"
cd /d "%~dp0..\ReactTS_Frontend" || exit /b 1
call :dependencies vite || exit /b 1
echo Open http://localhost:5173 once the backend is running.
call npm.cmd run dev -- --host localhost --port 5173 --strictPort --force
exit /b %errorlevel%

:dependencies
node "%~dp0check-dependencies.mjs" "%~1"
if not errorlevel 1 (
    echo Existing dependencies verified. Skipping npm ci.
    exit /b 0
)
echo Missing or incomplete dependencies. Installing from npm cache first...
call npm.cmd ci --include=dev --bin-links=true --prefer-offline --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000
if errorlevel 1 (
    echo Dependency installation failed. If registry access is restricted, use your approved corporate npm registry or a complete offline npm cache.
    echo See install\README.md for offline setup. Do not disable TLS certificate verification.
    exit /b 1
)
node "%~dp0check-dependencies.mjs" "%~1"
exit /b %errorlevel%

:localconfig
if not defined LOCALAPPDATA exit /b 1
set "DATA=%LOCALAPPDATA%\TechCockpit\local-dev"
set "USER_SID="
for /f "tokens=2 delims=," %%I in ('whoami /user /fo csv /nh') do set "USER_SID=%%~I"
if not defined USER_SID (
    echo Cannot determine current Windows user SID.
    exit /b 1
)

rem Use a private local profile folder. Reject existing symlinks and junctions.
node -e "const f=require('node:fs'),p=require('node:path');for(const d of [p.dirname(process.env.DATA),process.env.DATA]){if(f.existsSync(d)){const s=f.lstatSync(d);if(s.isSymbolicLink()||!s.isDirectory())throw Error('Unsafe data directory');}else f.mkdirSync(d);}"
if errorlevel 1 exit /b 1
rem Restrict access to the current user, SYSTEM and administrators.
rem Reset directory ACL before removing inherited permissions.
icacls "%DATA%" /reset >nul || exit /b 1
icacls "%DATA%" /grant:r "*%USER_SID%:(OI)(CI)F" "*S-1-5-18:(OI)(CI)F" "*S-1-5-32-544:(OI)(CI)F" /inheritance:r >nul || exit /b 1
node -e "const f=require('node:fs'),p=require('node:path'),c=require('node:crypto');const d=process.env.DATA;for(const n of ['storage','session-secret','techcockpit.db']){const x=p.join(d,n);if(f.existsSync(x)){const s=f.lstatSync(x);if(s.isSymbolicLink()||(n==='storage'?!s.isDirectory():!s.isFile()))throw Error('Unsafe local data path');}}f.mkdirSync(p.join(d,'storage'),{recursive:true});const s=p.join(d,'session-secret');if(!f.existsSync(s))f.writeFileSync(s,c.randomBytes(48).toString('hex')+'\n',{flag:'wx'});if(!/^[a-f0-9]{96}$/.test(f.readFileSync(s,'utf8').trim()))throw Error('Invalid local signing secret');"
if errorlevel 1 exit /b 1
set "SESSION_JWT_SECRET="
set /p SESSION_JWT_SECRET=<"%DATA%\session-secret"
if not defined SESSION_JWT_SECRET exit /b 1

set "NODE_ENV=development"
set "DB_DRIVER=sqlite"
set "SQLITE_DEV_ONLY=true"
set "DEV_AUTH_MODE=local-auto-login"
set "DB_PATH=%DATA%\techcockpit.db"
set "APP_BASE_URL=http://localhost:5173"
set "API_BASE_URL=http://localhost:5173"
set "FRONTEND_ORIGINS=http://localhost:5173"
set "PORT=3000"
set "STORAGE_DRIVER=local"
set "STORAGE_LOCAL_PATH=%DATA%\storage"
set "SAML_IDP_METADATA_URL="
set "SQLITE_DEV_PASSWORD="
set "SQLITE_DEV_PROXY_SOCKET="
echo Local SQLite data directory: "%DATA%"
exit /b 0
