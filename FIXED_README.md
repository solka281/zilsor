# 🚀 Zilsor Race - Исправленная миграция на Toki API

## 🔧 ИСПРАВЛЕННАЯ ПРОБЛЕМА

**Проблема:** Ошибка сборки Railway:
```
npm error 404 Not Found - GET https://registry.npmjs.org/toki-api - Not found
```

**Причина:** В `package.json` была несуществующая зависимость `"toki-api": "^0.1.0"`.

**Решение:** Зависимость удалена. Toki API работает через REST вызовы, а не через npm пакет.

## ✅ ЧТО БЫЛО ИСПРАВЛЕНО

1. **Удалена зависимость `toki-api` из `package.json`**
2. **Обновлены скрипты `start:toki` и `dev:toki`** - теперь указывают на `toki_bot.js`
3. **`toki_bot.js`** использует встроенные модули Node.js (`https`, `fs`, `path`)

## 📦 ТЕКУЩИЕ ЗАВИСИМОСТИ в package.json

```json
"dependencies": {
  "cors": "^2.8.5",
  "express": "^4.22.1",
  "node-telegram-bot-api": "^0.66.0",
  "pg": "^8.11.3",
  "sqlite3": "^5.1.7",
  "dotenv": "^16.4.7"
}
```

## 🚀 ШАГИ ДЛЯ УСПЕШНОГО ДЕПЛОЯ НА RAILWAY

### Шаг 1: Отправьте исправления в GitHub
```bash
git add package.json toki_bot.js railway.toml
git commit -m "fix: remove toki-api dependency and update scripts"
git push origin main
```

### Шаг 2: Настройте переменные окружения на Railway

1. **В Railway Dashboard** → ваш проект → **Variables**
2. **Добавьте переменную:**
   ```
   TOKI_BOT_TOKEN=ваш_токен_бота_toki_здесь
   ```
3. **Удалите старую переменную (если есть):**
   - `BOT_TOKEN` (для Telegram)

### Шаг 3: Railway автоматически пересоберет проект

После пуша в GitHub Railway:
1. Обнаружит изменения
2. Переустановит зависимости (без `toki-api`)
3. Запустит `toki_bot.js` как указано в `railway.toml`

### Шаг 4: Проверьте деплой

**В Railway Dashboard:**
1. **Logs** - убедитесь нет ошибок
2. **Health check** - `https://ваш-проект.railway.app/health`
3. **Variables** - `TOKI_BOT_TOKEN` установлен

**В приложении Toki:**
1. Найдите бота по юзернейму
2. Запустите бота
3. Отправьте `/start`

## 🧪 ПРОВЕРКА ПЕРЕД ДЕПЛОЕМ

Запустите локальную проверку:
```bash
node test_toki_simple.js
```

## 📁 СТРУКТУРА ФАЙЛОВ

```
├── toki_bot.js          # Основной бот Toki API ✅
├── package.json         # Исправленные зависимости ✅
├── railway.toml         # Конфигурация Railway ✅
├── .env.example         # Шаблон для токенов ✅
├── test_toki_simple.js  # Тест конфигурации ✅
└── README файлы с инструкциями
```

## 🔍 ЧТО ДЕЛАЕТ toki_bot.js

1. **Использует REST API Toki** через `https` модуль
2. **Long polling** для получения обновлений
3. **Express сервер** для веб-интерфейсов (порт 8080)
4. **Совместимость** с существующими модулями игры
5. **Не зависит от npm пакетов** для Toki API

## 🆘 ЕСЛИ ВОЗНИКЛИ ПРОБЛЕМЫ

### Проблема: Все еще ошибка сборки
```bash
# Проверьте текущие зависимости
npm list

# Удалите node_modules и установите заново
rm -rf node_modules package-lock.json
npm install
```

### Проблема: Бот не запускается
1. Проверьте логи Railway
2. Убедитесь, что `TOKI_BOT_TOKEN` установлен
3. Проверьте, что `toki_bot.js` существует

### Проблема: Ошибки подключения к Toki API
1. Проверьте токен
2. Проверьте доступность `https://toki.biz/api/bot/v1`
3. Проверьте сетевые настройки Railway

## 📞 ПОДДЕРЖКА

- **Railway Docs:** https://docs.railway.app
- **Toki Docs:** https://toki.biz/docs
- **Логи Railway:** Самый важный источник информации

---

**✅ Проект готов к деплою!** После исправления зависимости `toki-api` сборка должна пройти успешно.

**Отправьте изменения в GitHub и Railway автоматически развернет исправленную версию.**