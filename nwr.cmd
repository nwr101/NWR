@echo off
setlocal
cd /d "%~dp0"
set "PATH=%CD%\.runtime\node_modules\node-win-x64\bin;%PATH%"
if exist ".runtime\node_modules\npm\bin\npm-cli.js" (
  node .runtime\node_modules\npm\bin\npm-cli.js %*
) else (
  call npm.cmd %*
)
