@echo off
cd /d "%~dp0"
title EmbedX Lead Engine Server (DO NOT CLOSE)
echo ===================================================
echo Starting EmbedX Lead Engine and Web Dashboard...
echo ===================================================
call npm run dev
pause
