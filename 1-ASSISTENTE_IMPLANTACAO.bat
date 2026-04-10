@echo off
title SYS-FARM - Assistente Interativo de Implantacao
chcp 65001 >nul
cls

echo ==========================================================
echo  SYS-FARM - ASSISTENTE DE INSTALACAO (v1.0)
echo ==========================================================
echo.

node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO CRITICO] Node.js nao esta instalado neste servidor!
    echo O SYS-FARM requer o ecossistema NodeJS para rodar. Instale-o e volte aqui.
    pause
    exit /b
)

echo Passo Oculto: Instalando modulos fundamentais...
echo (Isso so acontece na primeira vez e pode demorar 1-2 min)
echo.
call npm install --silent
echo.

echo ==========================================================
echo  Iniciando Motor do Assistente Inteligente...
echo ==========================================================
echo.
call npx tsx scripts/wizard_implantacao.ts

echo.
pause
