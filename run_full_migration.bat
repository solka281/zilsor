@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo ========================================
echo   Zilsor Race - ПОЛНАЯ миграция на Toki API
echo ========================================

echo.
echo 🔍 Проверка наличия Python...
python --version >nul 2>nul
if errorlevel 1 (
    echo ❌ Python не найден. Установите Python 3.8 или выше.
    echo Скачайте с: https://www.python.org/downloads/
    pause
    exit /b 1
)

echo ✅ Python обнаружен

echo.
echo 🚀 Запуск полной миграции...
python migrate_full_bot.py

if errorlevel 1 (
    echo.
    echo ❌ Миграция завершилась с ошибками.
    pause
    exit /b 1
)

echo.
echo ========================================
echo 🎉 ПОЛНАЯ МИГРАЦИЯ ЗАВЕРШЕНА!
echo ========================================
echo.
echo 📋 ФИНАЛЬНЫЕ ШАГИ:
echo.
echo 1. Проверьте проект:
echo    node test_migration.js
echo.
echo 2. Установите TOKI_BOT_TOKEN в Railway Variables:
echo    TOKI_BOT_TOKEN=ваш_токен_toki_здесь
echo.
echo 3. Отправьте изменения в GitHub:
echo    git add .
echo    git commit -m "feat: complete migration to toki api"
echo    git push origin main
echo.
echo 4. Railway автоматически развернет ПОЛНУЮ версию
echo.
echo 📖 Документация: MIGRATION_COMPLETE.md
echo.

pause