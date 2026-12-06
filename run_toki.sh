#!/bin/bash

echo "🚀 Запуск Zilsor Race с Toki API"
echo "================================"

# Проверка переменных окружения
if [ -z "$TOKI_BOT_TOKEN" ]; then
    echo "❌ TOKI_BOT_TOKEN не установлен"
    echo "💡 Установите переменную окружения или добавьте в .env файл"
    echo ""
    echo "Пример .env файла:"
    echo "TOKI_BOT_TOKEN=ваш_toki_токен_здесь"
    echo ""
    exit 1
fi

# Проверка Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js не установлен или не найден в PATH"
    exit 1
fi

echo "✅ Node.js найдена: $(node --version)"
echo "🤖 Токен: ${TOKI_BOT_TOKEN:0:10}..."
echo "📁 Директория: $(pwd)"
echo ""

# Установка зависимостей если нужно
if [ ! -d "node_modules" ]; then
    echo "📦 Установка зависимостей..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ Ошибка установки зависимостей"
        exit 1
    fi
    echo "✅ Зависимости установлены"
    echo ""
fi

# Проверка конфигурации
echo "🔧 Проверка конфигурации..."
node -e "try { const config = require('./config.js'); console.log('✅ Конфигурация загружена'); console.log('   API_TYPE:', config.API_TYPE || 'не установлен'); } catch(e) { console.log('❌ Ошибка загрузки config.js:', e.message); process.exit(1); }"

if [ $? -ne 0 ]; then
    exit 1
fi

# Тестирование интеграции
echo ""
echo "🧪 Тестирование интеграции Toki API..."
node test_toki_integration.js

if [ $? -ne 0 ]; then
    echo ""
    echo "❌ Тестирование не пройдено"
    echo "💡 Исправьте ошибки перед запуском"
    exit 1
fi

echo ""
echo "✅ Все тесты пройдены успешно!"
echo ""

# Запуск Toki бота
echo "🚀 Запуск Toki API бота..."
echo "📝 Логи будут отображаться ниже..."
echo ""
echo "================================"
echo ""

node starter.mjs

if [ $? -ne 0 ]; then
    echo ""
    echo "❌ Ошибка при запуске бота"
    echo "💡 Проверьте логи выше"
    exit 1
fi