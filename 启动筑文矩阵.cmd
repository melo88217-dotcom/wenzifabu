@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 筑文矩阵 - 运行中
node scripts\launch-all.cjs
if errorlevel 1 (
  echo.
  echo 启动失败，请把这个窗口里的错误截图发给开发人员。
  pause
)
