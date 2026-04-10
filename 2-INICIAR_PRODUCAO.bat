@echo off
title SYS-FARM - Servidor de Producao Local
chcp 65001 >nul

echo ==========================================================
echo  SYS-FARM - STARTUP DE PRODUCAO
echo ==========================================================
echo.
echo Iniciando a escuta da API logistica...
echo Acesse o sistema pelo navegador em: http://localhost:3000

call npm install --silent
call npm run start

echo.
echo O servidor foi desligado.
pause
