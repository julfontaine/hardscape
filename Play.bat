@echo off
rem Opens HardScape with the Stats button enabled (#stats).
rem Chrome/Edge are called directly because Windows drops the "#stats" part
rem when a file is opened through the default-browser association.
set "URL=file:///%~dp0index.html#stats"
set "URL=%URL:\=/%"
set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if exist "%CHROME%" ( start "" "%CHROME%" "%URL%" & exit /b )
if exist "%EDGE%" ( start "" "%EDGE%" "%URL%" & exit /b )
start "" "%~dp0index.html"
