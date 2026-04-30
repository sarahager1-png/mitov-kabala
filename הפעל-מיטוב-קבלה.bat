@echo off
cd /d "c:\tmp\claude\שרה\מיטוב-קבלה"
start "" cmd /k "npm run dev -- --port 5176"
timeout /t 3 /nobreak >nul
start "" "http://localhost:5176"
