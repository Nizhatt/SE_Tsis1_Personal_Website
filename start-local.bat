@echo off
REM Starts the website on http://localhost:8080 (needs Python 3 or Node.js)
cd /d "%~dp0"
start "" http://localhost:8080/index.html
where python >nul 2>nul && (python -m http.server 8080 & goto :eof)
where py >nul 2>nul && (py -m http.server 8080 & goto :eof)
npx --yes http-server . -p 8080 -c-1
