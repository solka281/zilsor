#!/usr/bin/env python3
"""
Скрипт для настройки Zilsor Race на платформе Toki
"""

import os
import json
import sys
from pathlib import Path

def check_dependencies():
    """Проверяет необходимые зависимости"""
    print("🔍 Проверка зависимостей...")
    
    required_dirs = [
        'marketplace',
        'wiki',
        'roulette'
    ]
    
    for dir_name in required_dirs:
        dir_path = Path(dir_name)
        if not dir_path.exists():
            print(f"⚠️  Отсутствует директория: {dir_name}")
            if dir_name == 'marketplace':
                print("   Создайте маркетплейс с помощью npm init marketplace")
    
    return True

def update_package_json():
    """Обновляет package.json для поддержки Toki"""
    print("📦 Обновление package.json...")
    
    package_path = Path('package.json')
    if not package_path.exists():
        print("❌ package.json не найден")
        return False
    
    try:
        with open(package_path, 'r', encoding='utf-8') as f:
            package_data = json.load(f)
        
        # Добавляем скрипты для Toki
        if 'scripts' not in package_data:
            package_data['scripts'] = {}
        
        package_data['scripts']['start:toki'] = 'node toki_bot.js'
        package_data['scripts']['dev:toki'] = 'nodemon toki_bot.js'
        
        # Сохраняем обратно
        with open(package_path, 'w', encoding='utf-8') as f:
            json.dump(package_data, f, indent=2, ensure_ascii=False)
        
        print("✅ package.json обновлен")
        return True
        
    except Exception as e:
        print(f"❌ Ошибка обновления package.json: {e}")
        return False

def create_env_file():
    """Создает файл .env для Toki"""
    print("⚙️  Создание .env файла...")
    
    env_content = """# Toki API Configuration
TOKI_BOT_TOKEN=your_toki_bot_token_here

# Server Configuration
SERVER_URL=http://localhost:8080
PORT=8080

# Database
DB_PATH=./data/game.db

# Game Configuration
INITIAL_GOLD=0
INITIAL_CRYSTALS=10
INITIAL_LEVEL=1

# Redis (опционально)
# REDIS_URL=redis://localhost:6379
"""
    
    env_path = Path('.env')
    if env_path.exists():
        print("⚠️  .env файл уже существует")
        choice = input("Перезаписать? (y/N): ").strip().lower()
        if choice != 'y':
            print("Пропускаем создание .env")
            return True
    
    try:
        with open(env_path, 'w', encoding='utf-8') as f:
            f.write(env_content)
        
        print("✅ .env файл создан")
        print("📝 Замените 'your_toki_bot_token_here' на ваш токен бота Toki")
        return True
        
    except Exception as e:
        print(f"❌ Ошибка создания .env: {e}")
        return False

def create_readme():
    """Создает README для Toki версии"""
    print("📄 Создание README_TOKI.md...")
    
    readme_content = """# Zilsor Race - Toki API версия

## Описание
Это версия игры Zilsor Race адаптированная для работы с платформой Toki.

## Настройка

### 1. Получение токена бота
1. Откройте приложение Toki
2. Перейдите в Профиль → Мои боты → Создать бота
3. Укажите имя бота и юзернейм
4. Скопируйте токен бота

### 2. Настройка окружения
Создайте файл `.env` в корне проекта со следующим содержимым:
```env
TOKI_BOT_TOKEN=ваш_токен_бота_toki
SERVER_URL=http://localhost:8080
PORT=8080
```

### 3. Установка зависимостей
```bash
npm install
```

### 4. Запуск бота
```bash
# Запуск бота Toki
npm run start:toki

# Или напрямую
node toki_bot.js
```

### 5. Запуск в режиме разработки
```bash
npm run dev:toki
```

## Использование

### В приложении Toki
1. Откройте приложение Toki
2. Найдите бота по юзернейму
3. Нажмите "Запустить бота"
4. Используйте команду `/start` для начала игры

### Основные команды
- `/start` - начать игру
- `/help` - справка
- `/profile` - профиль игрока
- `/roll` - крутка расы
- `/duel` - дуэль
- `/raids` - рейды
- `/inventory` - инвентарь

### Веб-интерфейс
Бот также предоставляет веб-интерфейс:
- `http://localhost:8080/` - главная страница
- `http://localhost:8080/marketplace` - маркетплейс
- `http://localhost:8080/wiki` - энциклопедия игры
- `http://localhost:8080/roulette` - рулетка

## Архитектура

### Основные файлы
- `toki_bot.js` - основной файл бота Toki
- `bot.js` - оригинальный бот Telegram (не используется)
- `config.js` - конфигурация игры
- `package.json` - зависимости и скрипты

### Модули
- `database_simple.js` - работа с базой данных
- `races.js` - расы и их характеристики
- `items.js` - предметы игры
- `quests.js` - квесты
- `achievements.js` - достижения
- `clans.js` - кланы
- `duels.js` - дуэли
- `raids.js` - рейды
- `marketplace_api.js` - API маркетплейса

## Развертывание

### Railway
1. Создайте новое приложение на Railway
2. Подключите репозиторий
3. Установите переменные окружения:
   - `TOKI_BOT_TOKEN`
   - `PORT`
4. Запустите деплой

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 8080
CMD ["node", "toki_bot.js"]
```

## Мониторинг
- `http://localhost:8080/health` - health check
- `http://localhost:8080/` - статус бота

## Устранение проблем

### Бот не отвечает
1. Проверьте, установлен ли токен в `.env`
2. Проверьте, запущен ли процесс бота
3. Проверьте логи на наличие ошибок

### Ошибки подключения
1. Проверьте интернет-соединение
2. Проверьте доступность API Toki
3. Проверьте корректность токена

### Ошибки базы данных
1. Проверьте права доступа к файлу `data/game.db`
2. Проверьте, существует ли директория `data/`

## Контакты
Для вопросов и предложений обращайтесь к разработчикам проекта.

---

**Примечание:** Эта версия использует Toki API вместо Telegram API. Все игровые механики сохранены.
"""
    
    readme_path = Path('README_TOKI.md')
    try:
        with open(readme_path, 'w', encoding='utf-8') as f:
            f.write(readme_content)
        
        print("✅ README_TOKI.md создан")
        return True
        
    except Exception as e:
        print(f"❌ Ошибка создания README: {e}")
        return False

def setup_toki_webhook():
    """Настройка webhook для Toki (опционально)"""
    print("🌐 Настройка webhook (опционально)...")
    
    webhook_content = """# Настройка Webhook для Toki

## Что такое webhook?
Webhook позволяет Toki отправлять обновления напрямую на ваш сервер вместо использования long polling.

## Преимущества
- Мгновенная доставка сообщений
- Нет необходимости в постоянном опросе
- Экономия ресурсов

## Настройка

### 1. Требования
- Публичный HTTPS сервер
- Открытый порт 443 (или другой с реверс-прокси)
- Доменное имя

### 2. Регистрация webhook
```bash
curl -X PUT \\
  -H "Authorization: Bearer YOUR_TOKI_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://ваш-домен.ру/toki-webhook"}' \\
  https://toki.biz/api/bot/v1/webhook
```

### 3. Обработчик webhook
Создайте endpoint для обработки webhook в вашем Express приложении:

```javascript
app.post('/toki-webhook', (req, res) => {
  const updates = req.body.updates;
  const nextCursor = req.body.next_cursor;
  
  // Обработка обновлений
  updates.forEach(update => processUpdate(update));
  
  // Сохранение курсора
  saveCursor(nextCursor);
  
  res.status(200).send('OK');
});
```

### 4. Верификация подписи
Для безопасности проверяйте заголовок `Toki-Signature`:

```javascript
function verifySignature(rawBody, signature, secret) {
  // Реализуйте проверку подписи
  // См. документацию Toki
  return true;
}
```

## Возврат к polling
Если нужно вернуться к long polling:

```bash
curl -X DELETE \\
  -H "Authorization: Bearer YOUR_TOKI_TOKEN" \\
  https://toki.biz/api/bot/v1/webhook
```

## Примечание
Webhook рекомендуется для продакшена, polling подходит для разработки.
"""
    
    webhook_path = Path('WEBHOOK_TOKI.md')
    try:
        with open(webhook_path, 'w', encoding='utf-8') as f:
            f.write(webhook_content)
        
        print("✅ WEBHOOK_TOKI.md создан (опционально)")
        return True
        
    except Exception as e:
        print(f"❌ Ошибка создания WEBHOOK_TOKI.md: {e}")
        return False

def main():
    """Основная функция настройки"""
    print("=" * 50)
    print("🚀 Настройка Zilsor Race для Toki API")
    print("=" * 50)
    
    # Проверяем текущую директорию
    current_dir = Path.cwd()
    print(f"📁 Текущая директория: {current_dir}")
    
    # Выполняем настройку шаг за шагом
    steps = [
        ("Проверка зависимостей", check_dependencies),
        ("Обновление package.json", update_package_json),
        ("Создание .env файла", create_env_file),
        ("Создание README", create_readme),
        ("Настройка webhook (опционально)", setup_toki_webhook),
    ]
    
    results = []
    
    for step_name, step_func in steps:
        print(f"\n📋 Шаг: {step_name}")
        try:
            success = step_func()
            results.append((step_name, success))
            if success:
                print(f"✅ {step_name} - УСПЕХ")
            else:
                print(f"❌ {step_name} - ОШИБКА")
        except Exception as e:
            print(f"❌ {step_name} - ИСКЛЮЧЕНИЕ: {e}")
            results.append((step_name, False))
    
    # Выводим итог
    print("\n" + "=" * 50)
    print("📊 Итог настройки:")
    print("=" * 50)
    
    successful_steps = sum(1 for _, success in results if success)
    total_steps = len(results)
    
    for step_name, success in results:
        status = "✅" if success else "❌"
        print(f"{status} {step_name}")
    
    print(f"\n📈 Успешно: {successful_steps}/{total_steps}")
    
    if successful_steps == total_steps:
        print("\n🎉 Все шаги выполнены успешно!")
        print("\n📋 Дальнейшие действия:")
        print("1. Установите токен бота в файле .env")
        print("2. Установите зависимости: npm install")
        print("3. Запустите бота: npm run start:toki")
        print("4. Откройте приложение Toki и найдите вашего бота")
    else:
        print("\n⚠️  Некоторые шаги завершились с ошибками.")
        print("Проверьте вывод выше и попробуйте исправить ошибки.")
    
    return successful_steps == total_steps

if __name__ == "__main__":
    try:
        success = main()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\n⏹️  Настройка прервана пользователем")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Непредвиденная ошибка: {e}")
        sys.exit(1)