@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

:: Zilsor Race - Toki API Запуск скрипт для Windows
echo ========================================
echo            Zilsor Race - Toki API
echo ========================================

:: Проверка Node.js
where node >nul 2>nul
if errorlevel 1 (
    echo ❌ Node.js не найден. Установите Node.js 18 или выше.
    pause
    exit /b 1
)

:: Проверка файла .env
if not exist ".env" (
    echo ⚠️  Файл .env не найден. Создаю шаблон...
    (
        echo # Toki API Configuration
        echo TOKI_BOT_TOKEN=your_toki_bot_token_here
        echo.
        echo # Server Configuration
        echo SERVER_URL=http://localhost:8080
        echo PORT=8080
        echo.
        echo # Game Configuration
        echo INITIAL_GOLD=0
        echo INITIAL_CRYSTALS=10
        echo INITIAL_LEVEL=1
    ) > .env
    echo 📝 Создан файл .env. Замените 'your_toki_bot_token_here' на ваш токен Toki.
    pause
    exit /b 1
)

:: Проверка токена в .env
findstr /i "TOKI_BOT_TOKEN" .env >nul
if errorlevel 1 (
    echo ❌ TOKI_BOT_TOKEN не найден в .env файле.
    pause
    exit /b 1
)

:: Извлечение токена
for /f "tokens=2 delims==" %%a in ('findstr "TOKI_BOT_TOKEN" .env') do set TOKEN=%%a
if "!TOKEN!"=="your_toki_bot_token_here" (
    echo ❌ Токен не установлен. Установите TOKI_BOT_TOKEN в .env файле.
    pause
    exit /b 1
)

:: Проверка зависимостей
if not exist "package.json" (
    echo ❌ package.json не найден.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo 📦 Установка зависимостей...
    call npm install
    if errorlevel 1 (
        echo ❌ Ошибка установки зависимостей.
        pause
        exit /b 1
    )
)

:: Проверка файла бота
if not exist "toki_bot.js" (
    echo ❌ Файл toki_bot.js не найден.
    pause
    exit /b 1
)

:: Проверка директории данных
if not exist "data" (
    echo 📁 Создание директории данных...
    mkdir data
)

:: Проверка веб-компонентов
echo 🔍 Проверка веб-компонентов...
if not exist "marketplace" echo ⚠️  Директория marketplace не найдена.
if not exist "wiki" echo ⚠️  Директория wiki не найдена.
if not exist "roulette" echo ⚠️  Директория roulette не найдена.

:: Запуск бота
echo.
echo ========================================
echo 🚀 Запуск Zilsor Race Toki API...
echo 📊 Токен: !TOKEN:~0,15!...
echo 🌐 Веб-интерфейс: http://localhost:8080
echo 🛑 Для остановки нажмите Ctrl+C
echo ========================================
echo.

node toki_bot.js

echo.
echo 👋 Бот остановлен.
echo Для повторного запуска выполните: run_toki_simple.bat
pause