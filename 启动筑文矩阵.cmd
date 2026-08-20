@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 筑文矩阵 - 运行中
where node >nul 2>nul
if not errorlevel 1 goto run_with_path_node
set "NODE_EXE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if exist "%NODE_EXE%" goto run_launcher
echo Node.js 未安装或未加入 PATH，请先安装 Node.js 20.9 或更高版本。
pause
exit /b 1
:run_with_path_node
set "NODE_EXE=node"
:run_launcher
"%NODE_EXE%" scripts\launch-all.cjs
if errorlevel 1 (
  echo.
  echo 启动失败，请把这个窗口里的错误截图发给开发人员。
  pause
)
