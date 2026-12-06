# 🚂 Деплой через Railway CLI - Пошаговая инструкция

## Шаг 1: Перейдите в папку проекта

```bash
cd zilsor-adventure
```

## Шаг 2: Инициализация проекта

```bash
railway init
```

Выберите:
- **"Create a new project"**
- Введите имя: `zilsor-adventure` (или любое другое)

## Шаг 3: Узнайте ID Volume от основного бота

Сначала нужно узнать ID Volume, который использует основной бот.

### Вариант A: Через веб-интерфейс Railway

1. Откройте [Railway.app](https://railway.app)
2. Откройте проект основного бота
3. Перейдите в **"Volumes"**
4. Скопируйте **Volume ID** (например: `vol_abc123xyz`)

### Вариант B: Через CLI (если основной бот тоже через CLI)

```bash
# Перейдите в папку основного бота
cd ..
railway volumes

# Вы увидите что-то вроде:
# Volume ID: vol_abc123xyz
# Mount Path: /data
# Size: 1GB
```

Скопируйте **Volume ID**.

## Шаг 4: Вернитесь в папку нового бота

```bash
cd zilsor-adventure
```

## Шаг 5: Подключите существующий Volume

```bash
railway volume attach vol_abc123xyz /data
```

Замените `vol_abc123xyz` на реальный ID Volume от основного бота!

**ВАЖНО:** Путь `/data` должен совпадать с основным ботом!

## Шаг 6: Установите переменные окружения

```bash
railway variables set RAILWAY_VOLUME_MOUNT_PATH=/data
```

Токен уже прописан в `config.js`, но если хотите переопределить:

```bash
railway variables set BOT_TOKEN=8743417992:AAFZEYQr_u9gfWWqjSK0oAJjreeg6h5opHk
```

## Шаг 7: Проверьте переменные

```bash
railway variables
```

Должно быть:
```
RAILWAY_VOLUME_MOUNT_PATH=/data
```

## Шаг 8: Проверьте Volume

```bash
railway volumes
```

Должно показать тот же Volume что и у основного бота:
```
Volume ID: vol_abc123xyz
Mount Path: /data
```

## Шаг 9: Деплой!

```bash
railway up
```

Railway начнет загрузку и деплой. Это займет 2-3 минуты.

## Шаг 10: Проверьте логи

```bash
railway logs
```

Должно быть:
```
📁 Railway Volume обнаружен: /data
📁 Подключение к основной базе данных: /data/game.db
🎮 Zilsor Adventure Bot запущен!
✅ Таблицы для приключений созданы
✅ Бот готов к работе!
```

## Шаг 11: Проверьте в Telegram

1. Найдите бота по токену
2. Отправьте `/start`
3. Если вы зарегистрированы в основном боте - увидите свой профиль!

---

## 🎯 Полная последовательность команд

```bash
# 1. Перейти в папку
cd zilsor-adventure

# 2. Инициализация
railway init

# 3. Подключить Volume (замените vol_abc123xyz на реальный ID!)
railway volume attach vol_abc123xyz /data

# 4. Установить переменные
railway variables set RAILWAY_VOLUME_MOUNT_PATH=/data

# 5. Проверить
railway volumes
railway variables

# 6. Деплой
railway up

# 7. Проверить логи
railway logs
```

---

## ⚠️ Важные моменты

### 1. Volume ID должен быть от основного бота!

**НЕ создавайте новый Volume!** Используйте существующий:

```bash
# ПРАВИЛЬНО ✅
railway volume attach vol_abc123xyz /data

# НЕПРАВИЛЬНО ❌
railway volume create
```

### 2. Путь /data должен совпадать

Если в основном боте используется другой путь (например `/app/data`), используйте его:

```bash
railway volume attach vol_abc123xyz /app/data
railway variables set RAILWAY_VOLUME_MOUNT_PATH=/app/data
```

### 3. Проверьте что основной бот работает

Перед деплоем убедитесь что:
- ✅ Основной бот запущен на Railway
- ✅ База данных `game.db` существует в Volume
- ✅ Есть зарегистрированные игроки

---

## 🐛 Решение проблем

### Ошибка: "Volume not found"

**Причина:** Неправильный Volume ID

**Решение:**
1. Проверьте ID через веб-интерфейс Railway
2. Убедитесь что копируете полный ID (например: `vol_abc123xyz`)

### Ошибка: "Database not found"

**Причина:** Неправильный путь к Volume

**Решение:**
1. Проверьте путь в основном боте
2. Используйте тот же путь в новом боте
3. Проверьте переменную `RAILWAY_VOLUME_MOUNT_PATH`

### Ошибка: "Build failed"

**Причина:** Отсутствуют зависимости

**Решение:**
```bash
# Убедитесь что package.json есть
ls package.json

# Если нет - создайте
npm init -y
npm install node-telegram-bot-api sqlite3
```

### Бот не отвечает

**Решение:**
1. Проверьте логи: `railway logs`
2. Проверьте что деплой завершен: `railway status`
3. Перезапустите: `railway restart`

---

## 📊 Полезные команды

### Просмотр логов в реальном времени
```bash
railway logs --follow
```

### Проверка статуса
```bash
railway status
```

### Перезапуск сервиса
```bash
railway restart
```

### Просмотр переменных
```bash
railway variables
```

### Просмотр Volume
```bash
railway volumes
```

### Открыть проект в браузере
```bash
railway open
```

### Удалить проект (если нужно начать заново)
```bash
railway delete
```

---

## 🔄 Обновление кода

После изменений в коде:

```bash
cd zilsor-adventure
railway up
```

Railway автоматически задеплоит изменения.

---

## ✅ Чеклист

Перед деплоем:
- [ ] Вы в папке `zilsor-adventure`
- [ ] Railway CLI установлен
- [ ] Вы залогинены: `railway login`
- [ ] Вы знаете Volume ID основного бота
- [ ] Основной бот работает

Команды:
- [ ] `railway init` - выполнено
- [ ] `railway volume attach vol_xxx /data` - выполнено
- [ ] `railway variables set RAILWAY_VOLUME_MOUNT_PATH=/data` - выполнено
- [ ] `railway up` - выполнено
- [ ] `railway logs` - проверено

Проверка:
- [ ] Логи показывают успешный запуск
- [ ] Бот отвечает в Telegram
- [ ] Профиль отображается
- [ ] Раса отображается

---

## 🎉 Готово!

Теперь у вас два бота на Railway:
1. **Основной бот** - одиночная игра, прокачка, рейды
2. **Zilsor Adventure** - совместные приключения

Оба используют **одну базу данных** через общий Volume!

**Приятной игры!** 🎮

---

## 💡 Совет

Добавьте алиас для быстрого доступа:

```bash
# В основном боте
railway link

# В новом боте
railway link
```

Теперь можно переключаться между проектами:
```bash
railway switch
```
