@echo off
rem Menjalankan API tiruan (port 3000) dan web statis (port 5173) dari folder repo.
rem Buka http://localhost:5173/pages/auth/login.html, masuk dengan email dan sandi apa saja.
cd /d "%~dp0.."
start "API tiruan" cmd /k node dev\api-tiruan.mjs
start "Web statis" cmd /k python -m http.server 5173
echo Selesai. Tutup kedua jendela untuk berhenti.
