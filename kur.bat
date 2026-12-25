@echo off
setlocal
title Turna Klon (Nuxt) - Kurulum
cd /d "%~dp0"

echo ==================================================
echo   Turna Klon (Nuxt 3) - otomatik kurulum ve baslatma
echo ==================================================
echo.

where node >nul 2>nul
if %errorlevel%==0 goto node_ok

echo Node.js bulunamadi, winget ile Node.js LTS kuruluyor...
where winget >nul 2>nul
if not %errorlevel%==0 (
  echo winget bulunamadi. Node.js LTS'yi https://nodejs.org adresinden elle kurup bu dosyayi tekrar calistir.
  pause
  exit /b 1
)
winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
set "PATH=%PATH%;%ProgramFiles%\nodejs"
where node >nul 2>nul
if not %errorlevel%==0 (
  echo Node.js kuruldu ama bu pencere henuz goremiyor. Pencereyi kapatip kur.bat'i tekrar calistir.
  pause
  exit /b 1
)

:node_ok
for /f "delims=" %%v in ('node -v') do echo Node.js surumu: %%v
echo.

if not exist "node_modules" (
  echo Paketler yukleniyor, bu birkac dakika surebilir...
  call npm install
  if not %errorlevel%==0 (
    echo npm install basarisiz oldu. Internet baglantini kontrol edip tekrar dene.
    pause
    exit /b 1
  )
) else (
  echo Paketler zaten yuklu, atlaniyor.
)

if not exist ".env" (
  echo .env bulunamadi: site DEMO modunda calisacak ^(veriler tarayicida tutulur^).
  echo Firebase icin README'deki "Firebase kurulumu" adimlarini izle.
) else (
  echo .env bulundu: Firebase anahtarlari kullanilacak.
)
echo.

echo Fotograflar kontrol ediliyor (internetsiz sunum icin public\images klasorune indirilir)...
echo Eksik fotograf yoksa hemen gecer. Internet yoksa site renkli yedek zeminle yine calisir.
call npm run images
echo.

echo [1/2] Express API ayri pencerede baslatiliyor (http://localhost:3001/api)...
start "Turna Klon API" cmd /k "npm run api"
timeout /t 3 /nobreak >nul

echo [2/2] Site baslatiliyor (http://localhost:3000), tarayici otomatik acilacak.
echo Demo hesabi: test@turnaklon.com / Test1234
echo Durdurmak icin bu pencerede ve API penceresinde Ctrl+C yap.
echo.
call npm run dev -- --open
pause
