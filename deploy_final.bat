@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo ========================================
echo   Zilsor Race - ФИНАЛЬНЫЙ ДЕПЛОЙ на Railway
echo ========================================

echo.
echo 🔍 Проверка проекта...
echo.

:: Проверка файлов
if not exist "toki_working_bot.js" (
    echo ❌ toki_working_bot.js не найден
    pause
    exit /b 1
)

if not exist "toki_full_adapter.js" (
    echo ❌ toki_full_adapter.js не найден
    pause
    exit /b 1
)

if not exist "package.json" (
    echo ❌ package.json не найден
    pause
    exit /b 1
)

if not exist "railway.toml" (
    echo ❌ railway.toml не найден
    pause
    exit /b 1
)

echo ✅ Основные файлы найдены

:: Проверка зависимостей в package.json
echo.
echo 📦 Проверка package.json...
findstr /i "toki-api" package.json >nul
if not errorlevel 1 (
    echo ❌ В package.json все еще есть зависимость toki-api
    echo    Удалите ее перед деплоем
    pause
    exit /b 1
)

findstr /i "toki_working_bot" railway.toml >nul
if errorlevel 1 (
    echo ❌ railway.toml не настроен на toki_working_bot.js
    pause
    exit /b 1
)

echo ✅ Конфигурация в порядке

:: Проверка Git
echo.
echo 🔧 Проверка Git статуса...
git status --porcelain > git_status.txt
set /p git_status=<git_status.txt
del git_status.txt

if "!git_status!"=="" (
    echo ✅ Нет несохраненных изменений
) else (
    echo ⚠️  Есть несохраненные изменения
)

:: Итоговые инструкции
echo.
echo ========================================
echo 🎯 ФИНАЛЬНЫЕ ШАГИ ДЛЯ ДЕПЛОЯ:
echo ========================================
echo.
echo 1. 📝 Установите токен в Railway Variables:
echo    TOKI_BOT_TOKEN=ваш_токен_бота_toki_здесь
echo.
echo 2. 💾 Сохраните изменения в Git:
echo    git add .
echo    git commit -m "feat: complete migration to toki api"
echo    git push origin main
echo.
echo 3. 🚀 Railway автоматически:
echo    - Пересоберет проект
echo    - Установит зависимости
echo    - Запустит toki_working_bot.js
echo.
echo 4. ✅ Проверьте после деплоя:
echo    - Логи Railway (без ошибок)
echo    - Health check: /health
echo    - Бота в Toki (команда /start)
echo.
echo 📖 Подробная инструкция в FINAL_INSTRUCTIONS.md
echo.

:: Предложение запустить команды
set /p choice="Запустить git команды сейчас? (y/N): "
if /i "!choice!"=="y" (
    echo.
    echo 💾 Сохранение изменений...
    git add .
    git commit -m "feat: complete migration to toki api"
    
    echo.
    set /p push="Отправить в GitHub? (y/N): "
    if /i "!push!"=="y" (
        git push origin main
        echo.
        echo ✅ Изменения отправлены в GitHub
        echo 🚀 Railway начнет деплой автоматически
    )
)

echo.
echo 🎉 Готово! Следуйте инструкциям выше.
pause