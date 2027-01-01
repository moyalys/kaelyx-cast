@echo off
chcp 65001 >nul
cd /d "%~dp0"
title KAELYX CAST STUDIO - Mot de passe
where node >nul 2>nul || (echo Node.js est introuvable. Installe-le depuis nodejs.org puis relance. & pause & exit /b 1)
node outils\definir-mot-de-passe.js
pause
