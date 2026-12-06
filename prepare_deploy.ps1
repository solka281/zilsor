# Скрипт подготовки к деплою на Railway с Toki API для Windows PowerShell

Write-Host "🚀 Подготовка к деплою Zilsor Race на Railway с Toki API" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan

# Проверка Git репозитория
Write-Host "`n🔍 Проверка Git репозитория..." -ForegroundColor Yellow
if (!(Test-Path ".git")) {
    Write-Host "❌ Текущая директория не является Git репозиторием" -ForegroundColor Red
    exit 1
}

# Проверка Railway конфигурации
Write-Host "`n🔍 Проверка Railway конфигурации..." -ForegroundColor Yellow
if (!(Test-Path "railway.toml")) {
    Write-Host "❌ Файл railway.toml не найден" -ForegroundColor Red
    exit 1
}

$railwayContent = Get-Content "railway.toml" -Raw
if ($railwayContent -notmatch "toki_bot\.js") {
    Write-Host "❌ railway.toml не настроен на запуск toki_bot.js" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Railway конфигурация в порядке" -ForegroundColor Green

# Проверка основного файла бота
Write-Host "`n🔍 Проверка toki_bot.js..." -ForegroundColor Yellow
if (!(Test-Path "toki_bot.js")) {
    Write-Host "❌ Файл toki_bot.js не найден" -ForegroundColor Red
    exit 1
}
Write-Host "✅ toki_bot.js найден" -ForegroundColor Green

# Проверка .env.example
Write-Host "`n🔍 Проверка .env.example..." -ForegroundColor Yellow
if (!(Test-Path ".env.example")) {
    Write-Host "⚠️  Создаю .env.example" -ForegroundColor Yellow
    @"
# Toki API Configuration
TOKI_BOT_TOKEN=your_toki_bot_token_here

# Server Configuration
SERVER_URL=https://your-app-name.railway.app
PORT=8080

# Game Configuration
INITIAL_GOLD=0
INITIAL_CRYSTALS=10
INITIAL_LEVEL=1
"@ | Out-File -FilePath ".env.example" -Encoding UTF8
}

$envExampleContent = Get-Content ".env.example" -Raw
if ($envExampleContent -notmatch "TOKI_BOT_TOKEN") {
    Write-Host "⚠️  .env.example не содержит TOKI_BOT_TOKEN, обновляю..." -ForegroundColor Yellow
    "TOKI_BOT_TOKEN=your_toki_bot_token_here" | Add-Content -Path ".env.example"
}
Write-Host "✅ .env.example в порядке" -ForegroundColor Green

# Проверка зависимостей
Write-Host "`n🔍 Проверка package.json..." -ForegroundColor Yellow
if (!(Test-Path "package.json")) {
    Write-Host "❌ Файл package.json не найден" -ForegroundColor Red
    exit 1
}
Write-Host "✅ package.json найден" -ForegroundColor Green

# Проверка скриптов запуска
Write-Host "`n🔍 Проверка скриптов запуска..." -ForegroundColor Yellow
if (Test-Path "run_toki_simple.bat") {
    Write-Host "✅ run_toki_simple.bat найден" -ForegroundColor Green
} else {
    Write-Host "⚠️  run_toki_simple.bat отсутствует" -ForegroundColor Yellow
}

if (Test-Path "run_toki_simple.sh") {
    Write-Host "✅ run_toki_simple.sh найден" -ForegroundColor Green
} else {
    Write-Host "⚠️  run_toki_simple.sh отсутствует" -ForegroundColor Yellow
}

# Проверка структуры проекта
Write-Host "`n🔍 Проверка структуры проекта..." -ForegroundColor Yellow
$directories = @("data", "marketplace", "wiki", "roulette")
foreach ($dir in $directories) {
    if (Test-Path $dir) {
        Write-Host "✅ Директория $dir найдена" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Директория $dir отсутствует" -ForegroundColor Yellow
    }
}

# Проверка документации
Write-Host "`n🔍 Проверка документации..." -ForegroundColor Yellow
$docs = @("RAILWAY_TOKI_MIGRATION.md", "RAILWAY_VARIABLES.md", "README_RAILWAY_TOKI.md")
foreach ($doc in $docs) {
    if (Test-Path $doc) {
        Write-Host "✅ $doc найден" -ForegroundColor Green
    } else {
        Write-Host "⚠️  $doc отсутствует" -ForegroundColor Yellow
    }
}

# Проверка Git игнорирования
Write-Host "`n🔍 Проверка .gitignore..." -ForegroundColor Yellow
if (!(Test-Path ".gitignore")) {
    Write-Host "⚠️  Создаю .gitignore" -ForegroundColor Yellow
    @"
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
"@ | Out-File -FilePath ".gitignore" -Encoding UTF8
}

$gitignoreContent = Get-Content ".gitignore" -Raw
if ($gitignoreContent -notmatch "\.env") {
    Write-Host "⚠️  .gitignore не содержит .env, добавляю..." -ForegroundColor Yellow
    ".env" | Add-Content -Path ".gitignore"
}
Write-Host "✅ .gitignore настроен" -ForegroundColor Green

# Создание инструкции для Railway Variables
Write-Host "`n📝 Создание инструкции по настройке Railway..." -ForegroundColor Yellow
@"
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
"@ | Out-File -FilePath "RAILWAY_SETUP_INSTRUCTIONS.txt" -Encoding UTF8
Write-Host "✅ Инструкция создана: RAILWAY_SETUP_INSTRUCTIONS.txt" -ForegroundColor Green

# Итоговые инструкции
Write-Host "`n📊 Подготовка завершена!" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "`n📋 Следующие шаги:" -ForegroundColor White
Write-Host "`n1. Просмотрите изменения:" -ForegroundColor Yellow
Write-Host "   git status" -ForegroundColor Gray
Write-Host "`n2. Добавьте файлы в Git:" -ForegroundColor Yellow
Write-Host "   git add ." -ForegroundColor Gray
Write-Host "`n3. Создайте коммит:" -ForegroundColor Yellow
Write-Host '   git commit -m "feat: migrate to toki api"' -ForegroundColor Gray
Write-Host "`n4. Отправьте в GitHub:" -ForegroundColor Yellow
Write-Host "   git push origin main" -ForegroundColor Gray
Write-Host "`n5. Railway автоматически развернет изменения" -ForegroundColor Yellow
Write-Host "`n6. Установите TOKI_BOT_TOKEN в Railway Variables" -ForegroundColor Yellow
Write-Host "`n📖 Подробная инструкция в RAILWAY_TOKI_MIGRATION.md" -ForegroundColor Cyan

# Проверка текущей ветки
Write-Host "`n🔍 Проверка текущей ветки..." -ForegroundColor Yellow
try {
    $currentBranch = git branch --show-current 2>$null
    if ($LASTEXITCODE -ne 0) {
        $currentBranch = "unknown"
    }
    
    if ($currentBranch -ne "main") {
        Write-Host "⚠️  Вы находитесь в ветке '$currentBranch', а не в 'main'" -ForegroundColor Yellow
        Write-Host "Рекомендуется:" -ForegroundColor White
        Write-Host "  git checkout main" -ForegroundColor Gray
        Write-Host "  git merge $currentBranch" -ForegroundColor Gray
    } else {
        Write-Host "✅ Вы находитесь в ветке main" -ForegroundColor Green
    }
} catch {
    Write-Host "⚠️  Не удалось определить текущую ветку" -ForegroundColor Yellow
}

Write-Host "`n🚀 Готово к деплою!" -ForegroundColor Green