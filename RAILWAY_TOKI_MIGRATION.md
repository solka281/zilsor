# Миграция Zilsor Race на Toki API - Railway инструкции

## Текущее состояние
Бот развернут на Railway и использует:
- Стартовая команда: `node bot.js`
- Health check: `/health`
- Переменные окружения: `BOT_TOKEN` (Telegram)

## Шаги миграции

### Шаг 1: Подготовка репозитория

1. **Создайте ветку для миграции:**
```bash
git checkout -b toki-migration
```

2. **Добавьте файлы Toki API:**
- `toki_bot.js` - основной файл бота Toki
- `.env.example` - шаблон переменных
- `RAILWAY_TOKI_MIGRATION.md` - эта инструкция

### Шаг 2: Обновление railway.toml

Измените `railway.toml`:
```toml
[build]
builder = "NIXPACKS"

[deploy]
startCommand = "node toki_bot.js"  # Измените bot.js на toki_bot.js
healthcheckPath = "/health"
healthcheckTimeout = 30
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 3
```

### Шаг 3: Настройка переменных окружения на Railway

1. Войдите в Railway Dashboard
2. Перейдите в ваше приложение Zilsor Race
3. Перейдите в раздел **Variables**
4. Обновите/добавьте переменные:

#### Обязательные переменные:
```
TOKI_BOT_TOKEN=ваш_токен_бота_toki_здесь
```

#### Опциональные переменные:
```
SERVER_URL=https://your-app-name.railway.app  # Автоматически Railway установит
PORT=8080
NODE_ENV=production
```

#### Удалите или переименуйте старую переменную:
- Либо удалите `BOT_TOKEN`
- Либо переименуйте `BOT_TOKEN` → `TOKI_BOT_TOKEN`

### Шаг 4: Создание Toki бота

1. **Установите приложение Toki** на ваше устройство
2. **Создайте бота в Toki:**
   - Откройте Toki → Профиль → Мои боты → Создать бота
   - Укажите имя бота (например, "Zilsor Race")
   - Укажите юзернейм (например, `zilsor_race_bot`)
   - Скопируйте токен бота

3. **Настройте бота:**
   - Веб-приложение (опционально): `https://your-app-name.railway.app`
   - Включите типы обновлений: `message`, `callback`

### Шаг 5: Тестирование миграции

#### Вариант A: Тестирование локально (рекомендуется)

1. Установите переменные окружения локально:
```bash
# Создайте .env файл
echo TOKI_BOT_TOKEN=ваш_токен_toki > .env
echo PORT=8080 >> .env
echo SERVER_URL=http://localhost:8080 >> .env
```

2. Запустите локально:
```bash
node toki_bot.js
```

3. Проверьте:
   - Веб-интерфейс: `http://localhost:8080`
   - Health check: `http://localhost:8080/health`
   - В Toki: запустите бота и отправьте `/start`

#### Вариант B: Тестирование на Railway

1. Отправьте изменения в ветку `toki-migration`:
```bash
git add .
git commit -m "feat: migrate to toki api"
git push origin toki-migration
```

2. Создайте Pull Request в GitHub
3. В Railway создайте новое окружение для ветки `toki-migration`
4. Протестируйте на временном URL

### Шаг 6: Полная миграция

После успешного тестирования:

1. **Слейте ветку в main:**
```bash
git checkout main
git merge toki-migration
git push origin main
```

2. **Railway автоматически развернет изменения**

3. **Проверьте продакшн:**
   - Откройте приложение в Railway
   - Проверьте логи на наличие ошибок
   - Проверьте health check
   - Протестируйте бота в Toki

### Шаг 7: Откат (если нужно)

Если возникли проблемы:

1. **Верните railway.toml:**
```toml
startCommand = "node bot.js"  # Вернуть обратно
```

2. **Верните переменные окружения:**
```
BOT_TOKEN=ваш_старый_токен_telegram
TOKI_BOT_TOKEN=  # Удалить или оставить пустым
```

3. **Задеплойте предыдущий коммит**

## Структура файлов после миграции

```
zilsor-race/
├── bot.js                    # Старый бот Telegram (можно удалить позже)
├── toki_bot.js              # Новый бот Toki API ✅
├── railway.toml             # Обновленный конфиг ✅
├── package.json             # Без изменений
├── .env.example             # Шаблон для Toki ✅
├── data/                    # База данных
├── marketplace/             # Веб-интерфейс маркетплейса
├── wiki/                    # Энциклопедия
├── roulette/               # Рулетка
└── RAILWAY_TOKI_MIGRATION.md # Эта инструкция
```

## Особенности Toki API на Railway

### 1. Проксирование веб-интерфейса
Railway автоматически проксирует порт 8080. Веб-интерфейсы будут доступны по:
- `https://your-app-name.railway.app/marketplace`
- `https://your-app-name.railway.app/wiki`
- `https://your-app-name.railway.app/roulette`

### 2. База данных
SQLite файл `data/game.db` будет сохранен на volume Railway.

### 3. Long polling vs Webhook
- Текущая реализация использует long polling (подходит для Railway)
- Для production можно настроить webhook (требуется HTTPS домен)

### 4. Мониторинг
- Railway Dashboard: метрики, логи
- Health check: `GET /health`
- Статусная страница: `GET /`

## Проверка работоспособности

### После деплоя проверьте:

1. **Логи Railway:**
   - Нет ошибок подключения к Toki API
   - База данных инициализирована
   - Сервер запущен на порту 8080

2. **Веб-интерфейсы:**
   ```bash
   curl https://your-app-name.railway.app/health
   # Должен вернуть: {"status":"OK","port":8080,"platform":"Toki API"}
   ```

3. **Бот в Toki:**
   - Найти бота по юзернейму
   - Нажать "Запустить бота"
   - Отправить `/start`
   - Получить приветственное сообщение с кнопками

4. **Основные функции:**
   - Профиль игрока
   - Главное меню
   - Callback обработка
   - Веб-интерфейсы

## Устранение проблем

### Проблема: Бот не отвечает в Toki
**Решение:**
1. Проверьте токен в Railway Variables
2. Проверьте логи Railway на наличие ошибок API
3. Проверьте, запущен ли процесс бота

### Проблема: Веб-интерфейсы не работают
**Решение:**
1. Проверьте health check
2. Проверьте наличие статических файлов
3. Проверьте порт (должен быть 8080)

### Проблема: Ошибки базы данных
**Решение:**
1. Проверьте volume Railway
2. Проверьте права доступа к файлу
3. Проверьте инициализацию базы

### Проблема: Long polling ошибки
**Решение:**
1. Увеличьте timeout в коде
2. Добавьте обработку ошибок соединения
3. Проверьте доступность API Toki

## Оптимизация для Railway

### 1. Настройка NIXPACKS
Добавьте `nixpacks.toml` для лучшей сборки:
```toml
[phases.setup]
nixPkgs = ["nodejs-18.x"]

[phases.install]
cmds = ["npm ci --only=production"]

[start]
cmd = "node toki_bot.js"
```

### 2. Кеширование зависимостей
Railway автоматически кеширует зависимости между деплоями.

### 3. Автомасштабирование
Настройте в Railway Dashboard при необходимости.

## Контакты для поддержки

- Railway Support: https://railway.app/contact
- Toki Documentation: https://toki.biz/docs
- GitHub Issues: Ваш репозиторий

---

**Важно:** Перед миграцией на production убедитесь, что:
1. Тестирование завершено успешно
2. Токен Toki бота защищен
3. База данных сохранена
4. Пользователи уведомлены о переходе

**Удачи с миграцией!** 🚀