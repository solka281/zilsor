@echo off
echo Deploying fixes to Railway...
git add .
git commit -m "Fix: isPlayer variable scope in battle_system_adventure.js"
git push
echo.
echo Deploy complete! Check Railway logs.
pause
