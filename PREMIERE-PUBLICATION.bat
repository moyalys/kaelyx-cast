@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo   KAELYX CAST STUDIO - premiere publication
echo ============================================
echo.
where git >nul 2>nul || (echo Git n'est pas installe : https://git-scm.com/download/win & pause & exit /b 1)
for /f "delims=" %%r in ('node -p "const p=require('./package.json').build.publish;p.owner+'/'+p.repo"') do set REPO=%%r
for /f "delims=" %%v in ('node -p "require('./package.json').version"') do set VER=%%v
echo Depot GitHub : https://github.com/%REPO%
echo Version      : %VER%
echo.
pause
if not exist .git git init -b main
git config user.name >nul 2>nul || git config user.name "Kaelyx E-Sport"
git config user.email >nul 2>nul || git config user.email "kaelyxesport@gmail.com"
git add -A
git commit -m "KAELYX CAST STUDIO %VER%"
git remote remove origin >nul 2>nul
git remote add origin https://github.com/%REPO%.git
git push -u origin main || (echo. & echo Envoi impossible : verifie que le depot existe et que tu es connecte a GitHub. & pause & exit /b 1)
git tag v%VER%
git push origin v%VER%
echo.
echo C'est parti : GitHub construit l'installateur (environ 5 min).
echo Suivi : https://github.com/%REPO%/actions
echo Telechargement ensuite : https://github.com/%REPO%/releases/latest
pause
