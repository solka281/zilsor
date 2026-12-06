#!/bin/bash

# Zilsor Race - Toki API Запуск скрипт
# Для Linux/Mac

echo "🏎️ Zilsor Race - Toki API версия"
echo "================================"

# Проверка Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js не найден. Установите Node.js 18 или выше."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "⚠️  Обнаружена старая версия Node.js ($NODE_VERSION). Рекомендуется Node.js 18+."
    read -p "Продолжить? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Проверка токена
if [ ! -f .env ]; then
    echo "⚠️  Файл .env не найден. Создаю шаблон..."
    cat > .env << EOF
# Toki API Configuration
TOKI_BOT_TOKEN=your_toki_bot_token_here

# Server Configuration
SERVER_URL=http://localhost:8080
PORT=8080

# Game Configuration
INITIAL_GOLD=0
INITIAL_CRYSTALS=10
INITIAL_LEVEL=1
EOF
    echo "📝 Создан файл .env. Замените 'your_toki_bot_token_here' на ваш токен Toki."
    exit 1
fi

# Проверка токена в .env
if ! grep -q "TOKI_BOT_TOKEN" .env; then
    echo "❌ TOKI_BOT_TOKEN не найден в .env файле."
    exit 1
fi

TOKEN=$(grep "TOKI_BOT_TOKEN" .env | cut -d'=' -f2)
if [ "$TOKEN" = "your_toki_bot_token_here" ] || [ -z "$TOKEN" ]; then
    echo "❌ Токен не установлен. Установите TOKI_BOT_TOKEN в .env файле."
    exit 1
fi

# Проверка зависимостей
if [ ! -f package.json ]; then
    echo "❌ package.json не найден."
    exit 1
fi

if [ ! -d node_modules ]; then
    echo "📦 Установка зависимостей..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Ошибка установки зависимостей."
        exit 1
    fi
fi

# Проверка файла бота
if [ ! -f toki_bot.js ]; then
    echo "❌ Файл toki_bot.js не найден."
    exit 1
fi

# Проверка директории данных
if [ ! -d data ]; then
    echo "📁 Создание директории данных..."
    mkdir -p data
fi

# Проверка маркетплейса и wiki
echo "🔍 Проверка веб-компонентов..."
if [ ! -d marketplace ]; then
    echo "⚠️  Директория marketplace не найдена. Веб-интерфейс маркетплейса не будет доступен."
fi

if [ ! -d wiki ]; then
    echo "⚠️  Директория wiki не найдена. Веб-интерфейс wiki не будет доступен."
fi

if [ ! -d roulette ]; then
    echo "⚠️  Директория roulette не найдена. Веб-интерфейс рулетки не будет доступен."
fi

# Запуск бота
echo ""
echo "🚀 Запуск Zilsor Race Toki API..."
echo "📊 Токен: ${TOKEN:0:15}..."
echo "🌐 Веб-интерфейс: http://localhost:8080"
echo "📱 Для остановки нажмите Ctrl+C"
echo ""

# Запуск бота
node toki_bot.js

# Обработка выхода
echo ""
echo "👋 Бот остановлен."
echo "Для повторного запуска выполните: ./run_toki_simple.sh"