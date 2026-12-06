# 🚂 Деплой Zilsor Adventure на Railway

## Пошаговая инструкция

### Вариант 1: Через GitHub (Рекомендуется)

#### Шаг 1: Подготовка репозитория

1. Создайте новый репозиторий на GitHub или используйте существующий
2. Добавьте папку `zilsor-adventure` в репозиторий:

```bash
# Если у вас еще нет git репозитория
cd "Zilsor Race"
git init
git add zilsor-adventure/
git commit -m "Add Zilsor Adventure bot"

# Создайте репозиторий на GitHub и добавьте remote
git remote add origin https://github.com/ваш-username/zilsor-bots.git
git push -u origin main
```

#### Шаг 2: Создание нового сервиса на Railway

1. Откройте [Railway.app](https://railway.app)
2. Нажмите **"New Project"**
3. Выберите **"Deploy from GitHub repo"**
4. Выберите ваш репозиторий
5. Railway автоматически обнаружит проект

#### Шаг 3: Настройка Root Directory

**ВАЖНО!** Нужно указать Railway, что код находится в папке `zilsor-adventure`:

1. В настройках сервиса найдите **"Settings"**
2. Найдите секцию **"Build"**
3. В поле **"Root Directory"** укажите: `zilsor-adventure`
4. Сохраните изменения

#### Шаг 4: Подключение Volume

**КРИТИЧЕСКИ ВАЖНО!** Используйте тот же Volume, что и основной бот:

1. В настройках сервиса найдите **"Variables"**
2. Найдите существующий Volume от основного бота (обычно называется `data` или `volume`)
3. Нажмите **"+ New Variable"**
4. Добавьте переменную:
   ```
   Name: RAILWAY_VOLUME_MOUNT_PATH
   Value: /data
   ```
   (используйте тот же путь, что и в основном боте)

5. В разделе **"Volumes"** подключите **существующий Volume**:
   - Нажмите **"+ Add Volume"**
   - Выберите **"Attach existing volume"**
   - Выберите Volume от основного бота
   - Mount Path: `/data` (тот же что в переменной)

#### Шаг 5: Проверка переменных окружения

Убедитесь что установлены:
```
BOT_TOKEN=8743417992:AAFZEYQr_u9gfWWqjSK0oAJjreeg6h5opHk
RAILWAY_VOLUME_MOUNT_PATH=/data
```

#### Шаг 6: Деплой

1. Railway автоматически начнет деплой
2. Дождитесь завершения (обычно 2-3 минуты)
3. Проверьте логи - должно быть:
   ```
   📁 Railway Volume обнаружен: /data
   📁 Подключение к основной базе данных: /data/game.db
   🎮 Zilsor Adventure Bot запущен!
   ✅ Таблицы для приключений созданы
   ✅ Бот готов к работе!
   ```

---

### Вариант 2: Через Railway CLI

#### Шаг 1: Установка Railway CLI

```bash
# Windows (PowerShell)
iwr https://railway.app/install.ps1 | iex

# macOS/Linux
curl -fsSL https://railway.app/install.sh | sh
```

#### Шаг 2: Логин

```bash
railway login
```

#### Шаг 3: Создание проекта

```bash
cd zilsor-adventure
railway init
```

Выберите:
- **"Create a new project"**
- Введите имя: `zilsor-adventure`

#### Шаг 4: Подключение Volume

```bash
# Получите ID существующего Volume от основного бота
railway volumes

# Подключите Volume
railway volume attach <VOLUME_ID> /data
```

#### Шаг 5: Установка переменных

```bash
railway variables set BOT_TOKEN=8743417992:AAFZEYQr_u9gfWWqjSK0oAJjreeg6h5opHk
railway variables set RAILWAY_VOLUME_MOUNT_PATH=/data
```

#### Шаг 6: Деплой

```bash
railway up
```

---

### Вариант 3: Ручной деплой (если нет Git)

#### Шаг 1: Создайте ZIP архив

1. Зайдите в папку `zilsor-adventure`
2. Выберите все файлы (НЕ саму папку!)
3. Создайте ZIP архив

**Важно:** Структура архива должна быть:
```
zilsor-adventure.zip
├── bot.js
├── config.js
├── database.js
├── battle_system_adventure.js
├── race_abilities_adventure.js
├── monsters.js
├── package.json
└── ...
```

А НЕ:
```
zilsor-adventure.zip
└── zilsor-adventure/
    ├── bot.js
    └── ...
```

#### Шаг 2: Создание проекта на Railway

1. Откройте [Railway.app](https://railway.app)
2. Нажмите **"New Project"**
3. Выберите **"Empty Project"**
4. Нажмите **"+ New"** → **"Empty Service"**

#### Шаг 3: Загрузка кода

1. В настройках сервиса найдите **"Settings"**
2. Найдите **"Deploy"**
3. Выберите **"Deploy from local directory"**
4. Загрузите ZIP архив

#### Шаг 4: Настройка

Следуйте шагам 4-6 из Варианта 1

---

## 🔍 Проверка работы

### 1. Проверьте логи

В Railway откройте **"Deployments"** → **"View Logs"**

Должно быть:
```
📁 Railway Volume обнаружен: /data
📁 Подключение к основной базе данных: /data/game.db
🎮 Zilsor Adventure Bot запущен!
✅ Таблицы для приключений созданы
✅ Бот готов к работе!
```

### 2. Проверьте базу данных

Логи должны показать:
```
✅ Таблица adventure_lobbies создана
✅ Таблица lobby_members создана
✅ Таблица active_adventures создана
✅ Таблица summoned_creatures создана
✅ Таблица adventure_history создана
```

### 3. Проверьте бота в Telegram

1. Найдите бота по токену
2. Отправьте `/start`
3. Должно появиться меню

### 4. Проверьте интеграцию

Если вы зарегистрированы в основном боте:
- ✅ Новый бот должен показать ваш профиль
- ✅ Должна отображаться ваша раса
- ✅ Должен отображаться ваш уровень

Если не зарегистрированы:
- ❌ Бот скажет "Вы не зарегистрированы в основном боте"

---

## ⚠️ Важные моменты

### 1. Один Volume для обоих ботов

**КРИТИЧЕСКИ ВАЖНО:** Оба бота должны использовать **ОДИН И ТОТ ЖЕ Volume**!

Проверьте:
```bash
# В основном боте
railway volumes
# Запомните ID Volume

# В новом боте
railway volumes
# Должен быть тот же Volume!
```

### 2. Путь к Volume

Убедитесь что оба бота используют **одинаковый путь**:
```
RAILWAY_VOLUME_MOUNT_PATH=/data
```

### 3. Токен бота

Токен уже прописан в `config.js`:
```
8743417992:AAFZEYQr_u9gfWWqjSK0oAJjreeg6h5opHk
```

Но можно переопределить через переменную окружения:
```bash
railway variables set BOT_TOKEN=ваш-токен
```

### 4. Порт

Новый бот **НЕ использует веб-сервер**, поэтому порт не нужен.

Если Railway требует порт, можно добавить в `bot.js`:
```javascript
// В конце файла
const PORT = process.env.PORT || 3000;
require('http').createServer((req, res) => {
  res.writeHead(200);
  res.end('Zilsor Adventure Bot is running!');
}).listen(PORT, () => {
  console.log(`Health check server on port ${PORT}`);
});
```

---

## 🐛 Решение проблем

### Проблема: "Database not found"

**Решение:**
1. Проверьте что Volume подключен
2. Проверьте путь в `RAILWAY_VOLUME_MOUNT_PATH`
3. Проверьте что основной бот создал `game.db`

### Проблема: "Вы не зарегистрированы"

**Решение:**
1. Сначала запустите основного бота
2. Зарегистрируйтесь там
3. Выберите расу
4. Вернитесь в новый бот

### Проблема: "Build failed"

**Решение:**
1. Проверьте что `package.json` есть в корне
2. Проверьте что `Root Directory` указан правильно
3. Проверьте логи сборки

### Проблема: "Bot not responding"

**Решение:**
1. Проверьте что деплой завершен
2. Проверьте логи на ошибки
3. Проверьте что токен правильный
4. Перезапустите сервис

---

## 📊 Мониторинг

### Логи

Смотрите логи в реальном времени:
```bash
railway logs
```

Или в веб-интерфейсе: **Deployments** → **View Logs**

### Метрики

Railway показывает:
- CPU usage
- Memory usage
- Network traffic

### Алерты

Настройте уведомления в **Settings** → **Notifications**

---

## 🔄 Обновление

### Через Git

```bash
git add zilsor-adventure/
git commit -m "Update Zilsor Adventure"
git push
```

Railway автоматически задеплоит изменения.

### Через CLI

```bash
cd zilsor-adventure
railway up
```

### Ручное

Загрузите новый ZIP архив в Railway.

---

## 💡 Советы

### 1. Используйте Git

Git - самый удобный способ деплоя. Railway автоматически деплоит при каждом push.

### 2. Проверяйте логи

Всегда проверяйте логи после деплоя. Они покажут все ошибки.

### 3. Тестируйте локально

Перед деплоем тестируйте локально:
```bash
npm start
```

### 4. Бэкапы

Railway автоматически делает бэкапы Volume, но лучше делать свои:
```bash
railway volume backup
```

### 5. Мониторинг

Следите за метриками. Если бот тормозит - увеличьте ресурсы.

---

## ✅ Чеклист деплоя

Перед деплоем проверьте:

- [ ] Код загружен в Git/ZIP
- [ ] Root Directory указан (если нужно)
- [ ] Volume подключен (тот же что у основного бота!)
- [ ] RAILWAY_VOLUME_MOUNT_PATH установлен
- [ ] BOT_TOKEN установлен
- [ ] package.json есть в корне
- [ ] Основной бот работает
- [ ] База данных game.db существует

После деплоя проверьте:

- [ ] Логи показывают успешный запуск
- [ ] Бот отвечает в Telegram
- [ ] Профиль игрока отображается
- [ ] Раса отображается
- [ ] Можно создать лобби

---

## 🎉 Готово!

После успешного деплоя:
1. Бот работает 24/7
2. Использует общую базу данных
3. Все награды сохраняются в основной профиль
4. Можно играть с друзьями!

**Приятной игры!** 🎮

---

## 📞 Поддержка

Если что-то не работает:
1. Проверьте логи Railway
2. Проверьте что Volume подключен
3. Проверьте что основной бот работает
4. Перезапустите сервис

**Токен бота:** `8743417992:AAFZEYQr_u9gfWWqjSK0oAJjreeg6h5opHk`
