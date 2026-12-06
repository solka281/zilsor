# ⚡ Быстрый деплой на Railway

## 🚀 За 5 минут

### Вариант 1: Через GitHub (Лучший)

```bash
# 1. Добавьте код в Git
cd "Zilsor Race"
git add zilsor-adventure/
git commit -m "Add Zilsor Adventure"
git push

# 2. На Railway.app:
# - New Project → Deploy from GitHub
# - Выберите репозиторий
# - Settings → Root Directory: zilsor-adventure
# - Variables → Add existing Volume от основного бота
# - Variables → RAILWAY_VOLUME_MOUNT_PATH=/data
# - Deploy!
```

### Вариант 2: Через Railway CLI

```bash
# 1. Установите CLI
curl -fsSL https://railway.app/install.sh | sh

# 2. Деплой
cd zilsor-adventure
railway login
railway init
railway volume attach <VOLUME_ID_от_основного_бота> /data
railway variables set RAILWAY_VOLUME_MOUNT_PATH=/data
railway up
```

### Вариант 3: Ручной (ZIP)

```bash
# 1. Создайте ZIP из содержимого zilsor-adventure/
# (НЕ саму папку, а файлы внутри!)

# 2. На Railway.app:
# - New Project → Empty Project
# - New → Empty Service
# - Settings → Deploy from local directory
# - Загрузите ZIP
# - Variables → Add existing Volume
# - Variables → RAILWAY_VOLUME_MOUNT_PATH=/data
# - Deploy!
```

## ⚠️ ВАЖНО!

### 1. Используйте ТОТ ЖЕ Volume что и основной бот!
```
Основной бот: Volume ID = abc123
Новый бот:    Volume ID = abc123 (тот же!)
```

### 2. Путь к Volume должен совпадать:
```
RAILWAY_VOLUME_MOUNT_PATH=/data
```

### 3. Root Directory (если через Git):
```
Settings → Build → Root Directory: zilsor-adventure
```

## ✅ Проверка

После деплоя в логах должно быть:
```
📁 Railway Volume обнаружен: /data
📁 Подключение к основной базе данных: /data/game.db
🎮 Zilsor Adventure Bot запущен!
✅ Таблицы для приключений созданы
✅ Бот готов к работе!
```

В Telegram:
```
/start → Должен показать ваш профиль из основного бота
```

## 🐛 Если не работает

### "Database not found"
→ Проверьте что Volume подключен правильно

### "Вы не зарегистрированы"
→ Сначала зарегистрируйтесь в основном боте

### "Build failed"
→ Проверьте Root Directory (должен быть zilsor-adventure)

### "Bot not responding"
→ Проверьте токен и перезапустите сервис

## 📝 Переменные окружения

Обязательные:
```
RAILWAY_VOLUME_MOUNT_PATH=/data
```

Опциональные:
```
BOT_TOKEN=8743417992:AAFZEYQr_u9gfWWqjSK0oAJjreeg6h5opHk
(уже прописан в config.js)
```

## 🎯 Готово!

После деплоя:
- ✅ Бот работает 24/7
- ✅ Использует общую БД с основным ботом
- ✅ Все награды сохраняются в основной профиль
- ✅ Можно играть с друзьями!

---

**Полная инструкция:** `RAILWAY_DEPLOY.md`
