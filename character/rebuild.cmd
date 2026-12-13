@echo off
setlocal
cd /d "%~dp0.."
if not defined BLENDER set "BLENDER=blender"
"%BLENDER%" -b "character\Dev.blend" --python-exit-code 1 -P "character\export.py" || exit /b 1
if not exist "node_modules\.bin\esbuild.cmd" call npm install --no-save three@0.160.0 esbuild@0.28.2
if errorlevel 1 exit /b 1
call npx esbuild main.js --bundle --minify --outfile=game.js || exit /b 1
python package_game.py || exit /b 1
echo Updated index.html assets and Voice-Edition.html
