@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo   KAELYX CAST STUDIO - publier une mise a jour
echo ============================================
echo.
where git >nul 2>nul || (echo Git n'est pas installe : https://git-scm.com/download/win & pause & exit /b 1)
for /f "delims=" %%v in ('node -p "require('./package.json').version"') do set CUR=%%v
for /f "delims=" %%v in ('node -p "const [a,b,c]=require('./package.json').version.split('.').map(Number);[a,b,c+1].join('.')"') do set NEXT=%%v
for /f "delims=" %%r in ('node -p "const p=require('./package.json').build.publish;p.owner+'/'+p.repo"') do set REPO=%%r
echo Version actuelle : %CUR%
echo Nouvelle version : %NEXT%
echo.
set /p MSG=Qu'est-ce qui change dans cette version ? 
if "%MSG%"=="" set MSG=Corrections et ameliorations.
if not exist notes mkdir notes
> "notes\v%NEXT%.md" echo %MSG%
node -e "const f='package.json',fs=require('fs'),j=JSON.parse(fs.readFileSync(f,'utf8'));j.version='%NEXT%';fs.writeFileSync(f,JSON.stringify(j,null,2)+'\n')"
call npm install --package-lock-only --ignore-scripts >nul 2>nul
git config user.name >nul 2>nul || git config user.name "Kaelyx E-Sport"
git config user.email >nul 2>nul || git config user.email "kaelyxesport@gmail.com"
git add -A
git commit -m "v%NEXT% - %MSG%"
git tag v%NEXT%
git push && git push origin v%NEXT% || (echo. & echo Envoi impossible : verifie ta connexion GitHub. & pause & exit /b 1)
echo.
echo Version %NEXT% envoyee. GitHub construit l'installateur (environ 5 min),
echo puis toutes les applications installees se mettent a jour toutes seules.
echo Suivi : https://github.com/%REPO%/actions
pause
