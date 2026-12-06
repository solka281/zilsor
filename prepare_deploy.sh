#!/bin/bash

# Скрипт подготовки к деплою на Railway с Toki API

set -e

echo "🚀 Подготовка к деплою Zilsor Race на Railway с Toki API"
echo "========================================================"

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Функции вывода
success() { echo -e "${GREEN}✅ $1${NC}"; }
warning() { echo -e "${YELLOW}⚠️  $1${NC}"; }
error() { echo -e "${RED}❌ $1${NC}"; exit 1; }

# Проверка Git
echo "🔍 Проверка Git репозитория..."
if [ ! -d .git ]; then
    error "Текущая директория не является Git репозиторием"
fi

git status --porcelain | grep -q "." && warning "Есть несохраненные изменения"

# Проверка Railway конфигурации
echo "🔍 Проверка Railway конфигурации..."
if [ ! -f railway.toml ]; then
    error "Файл railway.toml не найден"
fi

if ! grep -q "toki_bot.js" railway.toml; then
    error "railway.toml не настроен на запуск toki_bot.js"
fi
success "Railway конфигурация в порядке"

# Проверка основного файла бота
echo "🔍 Проверка toki_bot.js..."
if [ ! -f toki_bot.js ]; then
    error "Файл toki_bot.js не найден"
fi
success "toki_bot.js найден"

# Проверка .env.example
echo "🔍 Проверка .env.example..."
if [ ! -f .env.example ]; then
    warning "Создаю .env.example"
    cp .env.example .env.example.backup 2>/dev/null || true
    cat > .env.example << EOF
# Toki API Configuration
TOKI_BOT_TOKEN=your_toki_bot_token_here

# Server Configuration
SERVER_URL=https://your-app-name.railway.app
PORT=8080

# Game Configuration
INITIAL_GOLD=0
INITIAL_CRYSTALS=10
INITIAL_LEVEL=1
EOF
fi

if ! grep -q "TOKI_BOT_TOKEN" .env.example; then
    warning ".env.example не содержит TOKI_BOT_TOKEN, обновляю..."
    echo "TOKI_BOT_TOKEN=your_toki_bot_token_here" >> .env.example
fi
success ".env.example в порядке"

# Проверка зависимостей
echo "🔍 Проверка package.json..."
if [ ! -f package.json ]; then
    error "Файл package.json не найден"
fi

# Проверка скриптов запуска
echo "🔍 Проверка скриптов запуска..."
[ -f run_toki_simple.bat ] && success "run_toki_simple.bat найден" || warning "run_toki_simple.bat отсутствует"
[ -f run_toki_simple.sh ] && success "run_toki_simple.sh найден" || warning "run_toki_simple.sh отсутствует"

# Проверка структуры проекта
echo "🔍 Проверка структуры проекта..."
[ -d data ] && success "Директория data найдена" || warning "Директория data отсутствует"
[ -d marketplace ] && success "Директория marketplace найдена" || warning "Директория marketplace отсутствует"
[ -d wiki ] && success "Директория wiki найдена" || warning "Директория wiki отсутствует"
[ -d roulette ] && success "Директория roulette найдена" || warning "Директория roulette отсутствует"

# Проверка документации
echo "🔍 Проверка документации..."
[ -f RAILWAY_TOKI_MIGRATION.md ] && success "RAILWAY_TOKI_MIGRATION.md найден" || warning "RAILWAY_TOKI_MIGRATION.md отсутствует"
[ -f RAILWAY_VARIABLES.md ] && success "RAILWAY_VARIABLES.md найден" || warning "RAILWAY_VARIABLES.md отсутствует"
[ -f README_RAILWAY_TOKI.md ] && success "README_RAILWAY_TOKI.md найден" || warning "README_RAILWAY_TOKI.md отсутствует"

# Проверка Git игнорирования
echo "🔍 Проверка .gitignore..."
if [ ! -f .gitignore ]; then
    warning "Создаю .gitignore"
    cat > .gitignore << EOF
# Dependencies
node_modules/

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Toki cursor file
.toki-cursor*

# Database
*.db
*.db-journal

# OS
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo

# Test
coverage/
EOF
fi

if ! grep -q ".env" .gitignore; then
    warning ".gitignore не содержит .env, добавляю..."
    echo ".env" >> .gitignore
fi
success ".gitignore настроен"

# Создание инструкции для Railway Variables
echo "📝 Создание инструкции по настройке Railway..."
cat > RAILWAY_SETUP_INSTRUCTIONS.txt << EOF
========================================================
         НАСТРОЙКА RAILWAY VARIABLES ДЛЯ TOKI API
========================================================

ПЕРЕД ДЕПЛОЕМ выполните в Railway Dashboard:

1. Откройте проект Zilsor Race
2. Перейдите в раздел Variables
3. Добавьте новую переменную:

   Ключ: TOKI_BOT_TOKEN
   Значение: ваш_токен_бота_toki_здесь

4. (Опционально) Удалите старую переменную BOT_TOKEN

========================================================
        ПОСЛЕ ДЕПЛОЯ проверьте:

1. Логи Railway (должны быть без ошибок)
2. Health check: https://ваш-проект.railway.app/health
3. Веб-интерфейс: https://ваш-проект.railway.app/
4. Бота в Toki (команда /start)

========================================================
        ПОЛЕЗНЫЕ КОМАНДЫ:

# Проверка локально:
node toki_bot.js

# Проверка health check:
curl https://ваш-проект.railway.app/health

# Railway CLI:
railway logs
railway variables

========================================================
EOF
success "Инструкция создана: RAILWAY_SETUP_INSTRUCTIONS.txt"

# Предложение коммита
echo ""
echo "📊 Подготовка завершена!"
echo ""
echo "📋 Следующие шаги:"
echo ""
echo "1. Просмотрите изменения:"
echo "   git status"
echo ""
echo "2. Добавьте файлы в Git:"
echo "   git add ."
echo ""
echo "3. Создайте коммит:"
echo "   git commit -m \"feat: migrate to toki api\""
echo ""
echo "4. Отправьте в GitHub:"
echo "   git push origin main"
echo ""
echo "5. Railway автоматически развернет изменения"
echo ""
echo "6. Установите TOKI_BOT_TOKEN в Railway Variables"
echo ""
echo "📖 Подробная инструкция в RAILWAY_TOKI_MIGRATION.md"
echo ""

# Проверка текущей ветки
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "main" ]; then
    warning "Вы находитесь в ветке '$CURRENT_BRANCH', а не в 'main'"
    echo "Рекомендуется:"
    echo "  git checkout main"
    echo "  git merge $CURRENT_BRANCH"
fi

echo "🚀 Готово к деплою!"