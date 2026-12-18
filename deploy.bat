@echo off
setlocal

:: Xoa thu muc deployment cu neu ton tai
if exist deployment rmdir /s /q deployment

:: Tao thu muc moi (tuong duong mkdir -p)
mkdir deployment\wwwroot
if %errorlevel% neq 0 goto :error

:: Copy cac file HTML
copy /Y "index.html" "deployment\index.html" >nul
if %errorlevel% neq 0 goto :error

copy /Y "pages\average-per-set.html" "deployment\average-per-set.html" >nul
if %errorlevel% neq 0 goto :error

:: Copy toan bo thu muc wwwroot (tuong duong cp -r wwwroot/. deployment/wwwroot/)
xcopy "wwwroot\*" "deployment\wwwroot\" /E /I /Y >nul
if %errorlevel% neq 0 goto :error

echo Build completed successfully. Deploying to Cloudflare...

:: Chay wrangler deploy
call npx wrangler deploy
if %errorlevel% neq 0 goto :error

echo.
echo === DEPLOY THANH CONG! ===
pause
exit /b 0

:error
echo.
echo [LOI] Qua trinh build hoac deploy that bai!
pause
exit /b 1
