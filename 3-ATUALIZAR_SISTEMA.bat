@echo off
set "DATABASE_URL=mysql://root:CreativeBox2016%%24@localhost:3306/sys_farm"
echo Reconstruindo Binarios de Producao (Build)...
npm run build
echo Build Concluido.
pause
