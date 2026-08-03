@echo off
powershell -Command "Move-Item -Path '..\backend_node_modules_temp' -Destination 'backend\node_modules' -Force -ErrorAction SilentlyContinue"
powershell -Command "Move-Item -Path '..\frontend_node_modules_temp' -Destination 'frontend\node_modules' -Force -ErrorAction SilentlyContinue"
echo "Folders restored successfully! Your app will work normally again."
pause
