# Использование Zilsor Race с Toki API

## 🚀 Быстрый старт

### Вариант 1: Использование готового скрипта (Windows)
```bash
run_toki.bat
```

### Вариант 2: Использование готового скрипта (Linux/Mac)
```bash
chmod +x run_toki.sh
./run_toki.sh
```

### Вариант 3: Ручной запуск
```bash
# Установите токен
export TOKI_BOT_TOKEN=ваш_токен

# Или создайте .env файл
echo "TOKI_BOT_TOKEN=ваш_токен" > .env

# Установите зависимости
npm install

# Запустите бота
npm run start:toki
```

## 📁 Файлы интеграции

### Основные файлы:
1. **starter.mjs** - Основной скрипт Toki API
2. **toki_adapter.js** - Адаптер для совместимости
3. **webapp.mjs** - Веб-интерфейс
4. **config.js** - Конфигурация с поддержкой обоих API

### Вспомогательные файлы:
1. **test_toki_integration.js** - Тестирование интеграции
2. **migrate_to_toki.js** - Скрипт миграции
3. **run_toki.bat** / **run_toki.sh** - Скрипты запуска
4. **README_TOKI.md** - Документация

## 🔧 Конфигурация

### Переменные окружения (.env файл):
```env
# Обязательные
TOKI_BOT_TOKEN=ваш_toki_токен_здесь
API_TYPE=toki  # или telegram для обратной совместимости

# Опциональные (для совместимости)
BOT_TOKEN=ваш_telegram_токен_здесь
PORT=8080
SERVER_URL=http://localhost:8080
```

### Основные параметры в config.js:
```javascript
module.exports = {
  TOKI_BOT_TOKEN: process.env.TOKI_BOT_TOKEN,    // Токен Toki API
  BOT_TOKEN: process.env.BOT_TOKEN,             // Токен Telegram API
  API_TYPE: process.env.API_TYPE || 'telegram', // telegram или toki
  SERVER_URL: process.env.SERVER_URL || 'http://localhost:8080',
  // ... остальные параметры игры
};
```

## 🎮 Команды бота

### Основные команды:
- `/start` - Главное меню и начало игры
- `/help` - Справка по всем командам
- `/profile` - Профиль игрока
- `/roll` - Крутка расы (10 кристаллов)
- `/quests` - Активные квесты
- `/duel [@игрок]` - Дуэль с другим игроком
- `/clan` - Управление кланом
- `/inventory` - Инвентарь
- `/marketplace` - Маркетплейс
- `/wiki` - Wiki энциклопедия
- `/roulette` - Игровая рулетка

### Примеры использования:
```
/start - Начать игру
/profile - Посмотреть свой профиль
/roll - Крутить новую расу
/duel @username - Вызвать на дуэль
```

## 🌐 Веб-интерфейс

### Запуск веб-интерфейса:
```bash
npm run start:webapp
```

### Доступные страницы:
- `http://localhost:3000` - Главная страница
- `http://localhost:3000/auth` - Аутентификация
- `http://localhost:3000/dashboard` - Панель управления

### API endpoints:
- `GET /api/profile` - Получить профиль
- `POST /api/auth/toki` - Аутентификация
- `POST /api/send-message` - Отправить сообщение
- `GET /api/updates` - Получить обновления
- `GET /api/game-info` - Информация об игре

## 🔄 Миграция существующего кода

### Автоматическая миграция:
```bash
node migrate_to_toki.js
```

### Ручная миграция:

1. **Обновите config.js:**
```javascript
// Добавьте эти параметры
TOKI_BOT_TOKEN: process.env.TOKI_BOT_TOKEN,
API_TYPE: process.env.API_TYPE || 'telegram',
```

2. **Измените bot.js:**
```javascript
// Было:
const TelegramBot = require('node-telegram-bot-api');
const bot = new TelegramBot(config.BOT_TOKEN, { polling: true });

// Стало:
const TokiAdapter = require('./toki_adapter');
const bot = new TokiAdapter(config.TOKI_BOT_TOKEN);

// После инициализации добавьте:
bot.startLongPolling();
```

3. **Настройте переменные окружения:**
```bash
export TOKI_BOT_TOKEN=ваш_токен
export API_TYPE=toki
```

## 🧪 Тестирование

### Проверка интеграции:
```bash
node test_toki_integration.js
```

### Проверка конфигурации:
```bash
node -e "const config = require('./config.js'); console.log('API_TYPE:', config.API_TYPE);"
```

### Проверка токена:
```bash
node -e "console.log('Токен:', process.env.TOKI_BOT_TOKEN ? 'установлен' : 'не установлен')"
```

## 🐛 Отладка

### Включение детального логгирования:
```bash
export DEBUG=toki:*
npm run start:toki
```

### Проверка ошибок:
1. **Токен не установлен:** Установите TOKI_BOT_TOKEN в .env файл
2. **Ошибка подключения:** Проверьте интернет-соединение
3. **Ошибки API:** Проверьте правильность токена
4. **Ошибки зависимостей:** Выполните `npm install`

### Логи:
- Ошибки выводятся в консоль с префиксом ❌
- Информационные сообщения выводятся с префиксом ℹ️
- Успешные операции выводятся с префиксом ✅

## 📊 Мониторинг

### Проверка статуса:
```bash
# Проверка работы бота
curl -X GET "http://localhost:8080/health"

# Проверка веб-интерфейса
curl -X GET "http://localhost:3000"
```

### Логирование обновлений:
- Каждое обновление логируется с ID и типом
- Ошибки обрабатываются и логируются
- Статистика по количеству обработанных обновлений

## 🔒 Безопасность

### Рекомендации:
1. Храните токены в переменных окружения, а не в коде
2. Используйте HTTPS в продакшене
3. Ограничивайте доступ к API endpoints
4. Регулярно обновляйте зависимости

### Безопасная конфигурация:
```env
# В продакшене
NODE_ENV=production
TOKI_BOT_TOKEN=ваш_производственный_токен
API_TYPE=toki
PORT=443
SERVER_URL=https://ваш-домен.ком
```

## 🚀 Продакшен

### Деплой на Railway:
1. Добавьте Railway переменные:
   - `TOKI_BOT_TOKEN`
   - `API_TYPE=toki`
   - `PORT=8080`

2. Используйте Procfile:
```
web: npm run start:all
```

### Деплой на собственный сервер:
1. Установите Node.js >= 18
2. Склонируйте репозиторий
3. Настройте .env файл
4. Установите PM2 для управления процессами
5. Настройте Nginx для проксирования

### PM2 конфигурация:
```bash
# Установка PM2
npm install -g pm2

# Запуск бота
pm2 start starter.mjs --name "zilsor-toki"

# Запуск веб-интерфейса
pm2 start webapp.mjs --name "zilsor-webapp"

# Сохранение конфигурации
pm2 save
pm2 startup
```

## 📞 Поддержка

### Полезные ссылки:
- Документация Toki API: https://docs.toki.com
- Issues проекта: создайте issue в репозитории
- Примеры кода: смотрите starter.mjs и toki_adapter.js

### Частые проблемы:

**Проблема:** Токен не работает
**Решение:** Проверьте правильность токена и перевыпустите если нужно

**Проблема:** Бот не отвечает на команды
**Решение:** Проверьте лог на наличие ошибок, убедитесь что polling работает

**Проблема:** Веб-интерфейс недоступен
**Решение:** Проверьте порт 3000, убедитесь что процесс запущен

**Проблема:** Ошибки совместимости
**Решение:** Используйте адаптер toki_adapter.js для миграции существующего кода

---

**Обновлено:** $(date)
**Версия:** 2.0.0
**Статус:** Готово к использованию