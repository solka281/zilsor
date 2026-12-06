@echo off
echo 🚀 Запуск Zilsor Race с Toki API
echo =================================

REM Проверка переменных окружения
if not defined TOKI_BOT_TOKEN (
    echo ❌ TOKI_BOT_TOKEN не установлен
    echo 💡 Установите переменную окружения или добавьте в .env файл
    echo.
    echo Пример .env файла:
    echo TOKI_BOT_TOKEN=ваш_toki_токен_здесь
    echo.
    pause
    exit /b 1
)

REM Проверка Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js не установлен или не найден в PATH
    pause
    exit /b 1
)

echo ✅ Node.js найдена: %nodejs_version%
echo 🤖 Токен: %TOKI_BOT_TOKEN:~0,10%...
echo 📁 Директория: %cd%
echo.

REM Установка зависимостей если нужно
if not exist "node_modules" (
    echo 📦 Установка зависимостей...
    npm install
    echo ✅ Зависимости установлены
    echo.
)

REM Проверка конфигурации
echo 🔧 Проверка конфигурации...
node -e "try { const config = require('./config.js'); console.log('✅ Конфигурация загружена'); console.log('   API_TYPE:', config.API_TYPE || 'не установлен'); } catch(e) { console.log('❌ Ошибка загрузки config.js:', e.message); process.exit(1); }"

if errorlevel 1 (
    pause
    exit /b 1
)

REM Тестирование интеграции
echo.
echo 🧪 Тестирование интеграции Toki API...
node test_toki_integration.js

if errorlevel 1 (
    echo.
    echo ❌ Тестирование не пройдено
    echo 💡 Исправьте ошибки перед запуском
    pause
    exit /b 1
)

echo.
echo ✅ Все тесты пройдены успешно!
echo.

REM Запуск Toki бота
echo 🚀 Запуск Toki API бота...
echo 📝 Логи будут отображаться ниже...
echo.
echo =================================
echo.

node starter.mjs

if errorlevel 1 (
    echo.
    echo ❌ Ошибка при запуске бота
    echo 💡 Проверьте логи выше
    pause
    exit /b 1
)

pause