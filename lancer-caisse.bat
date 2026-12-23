@echo off
rem Lance la base, le serveur et l'interface de la caisse, puis ouvre la page de connexion.
rem Tout tourne dans cette fenetre : la fermer arrete la caisse.
setlocal
title Caisse Loft - ne pas fermer
cd /d "%~dp0"

where node >nul 2>nul || (set "ERREUR=Node.js n'est pas installe : https://nodejs.org" & goto erreur)
for %%F in (backend\.env backend\.local-db backend\node_modules frontend\node_modules) do (
  if not exist "%%F" (set "ERREUR=%%F est absent. Suis d'abord la partie Installation du README." & goto erreur)
)
if not exist backend\logs mkdir backend\logs

echo.
echo   Demarrage de la caisse...
echo.

call :ouvert 5432 || start "" /b /d backend cmd /c "node scripts\local-db.js > logs\base.log 2>&1"
call :attendre 5432 "Base de donnees" base || goto erreur

call :ouvert 3001 || start "" /b /d backend cmd /c "node src\server.js > logs\serveur.log 2>&1"
call :attendre 3001 "Serveur" serveur || goto erreur

call :ouvert 3000 || start "" /b /d frontend cmd /c "node node_modules\vite\bin\vite.js --strictPort > ..\backend\logs\interface.log 2>&1"
call :attendre 3000 "Interface" interface || goto erreur

start "" http://localhost:3000/login
echo.
echo   La caisse est ouverte : http://localhost:3000/login
echo   Garde cette fenetre ouverte. Pour arreter la caisse, ferme-la.

:rester
ping -n 3600 127.0.0.1 >nul
goto rester

:ouvert
node -e "require('net').connect(%1,'localhost').on('connect',()=>process.exit(0)).on('error',()=>process.exit(1))" >nul 2>nul
exit /b %errorlevel%

:attendre
for /l %%I in (1,1,40) do (
  call :ouvert %1 && (echo   [OK] %~2 & exit /b 0)
  ping -n 2 127.0.0.1 >nul
)
set "ERREUR=%~2 : pas de reponse. Details dans backend\logs\%3.log"
exit /b 1

:erreur
echo.
echo   [ERREUR] %ERREUR%
echo.
pause
exit /b 1
