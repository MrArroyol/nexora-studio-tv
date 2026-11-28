@echo off
title Nexora Studio TV - Vista Previa Local
cd /d "%~dp0"
echo Iniciando Nexora Studio TV en http://localhost:5175 ...
echo Presiona Ctrl+C para detener.
start "" "http://localhost:5175"
npm run dev
pause
