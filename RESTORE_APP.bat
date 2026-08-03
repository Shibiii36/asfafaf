@echo off
echo ===================================================
echo     Restoring Node Modules (Downloading...)
echo ===================================================
echo.
npm run install:all
echo.
echo ===================================================
echo     Restoring Heavy Files (Database & Uploads...)
echo ===================================================
powershell -Command "Move-Item -Path '..\backend_data_temp' -Destination 'backend\data' -Force -ErrorAction SilentlyContinue"
powershell -Command "Move-Item -Path '..\backend_uploads_temp' -Destination 'backend\uploads' -Force -ErrorAction SilentlyContinue"
echo.
echo ===================================================
echo Done! Your app is fully restored and ready to run.
echo ===================================================
pause
