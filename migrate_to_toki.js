#!/usr/bin/env node

/**
 * Скрипт миграции для перехода с Telegram API на Toki API
 * 
 * Этот скрипт помогает мигрировать существующий код бота
 * с node-telegram-bot-api на Toki API.
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 Миграция на Toki API');
console.log('=======================\n');

// Проверка текущей конфигурации
const configPath = path.join(__dirname, 'config.js');
const botPath = path.join(__dirname, 'bot.js');
const envPath = path.join(__dirname, '.env');

// 1. Проверка файлов
console.log('🔍 Проверка файлов:');

if (!fs.existsSync(configPath)) {
  console.error('❌ Файл config.js не найден');
  process.exit(1);
}
console.log('   ✅ config.js найден');

if (!fs.existsSync(botPath)) {
  console.error('❌ Файл bot.js не найден');
  process.exit(1);
}
console.log('   ✅ bot.js найден');

// 2. Чтение текущей конфигурации
console.log('\n📋 Анализ текущей конфигурации:');
const configContent = fs.readFileSync(configPath, 'utf8');

// Проверка наличия BOT_TOKEN
const hasBotToken = configContent.includes('BOT_TOKEN');
console.log(`   ${hasBotToken ? '✅' : '❌'} BOT_TOKEN в конфигурации: ${hasBotToken ? 'да' : 'нет'}`);

// Проверка наличия TOKI_BOT_TOKEN
const hasTokiBotToken = configContent.includes('TOKI_BOT_TOKEN');
console.log(`   ${hasTokiBotToken ? '✅' : '❌'} TOKI_BOT_TOKEN в конфигурации: ${hasTokiBotToken ? 'да' : 'нет'}`);

// Проверка наличия API_TYPE
const hasApiType = configContent.includes('API_TYPE');
console.log(`   ${hasApiType ? '✅' : '❌'} API_TYPE в конфигурации: ${hasApiType ? 'да' : 'нет'}`);

// 3. Анализ кода бота
console.log('\n🔎 Анализ кода бота:');
const botContent = fs.readFileSync(botPath, 'utf8');

// Проверка импорта node-telegram-bot-api
const usesTelegramBot = botContent.includes('node-telegram-bot-api');
console.log(`   ${usesTelegramBot ? '📦' : '❓'} Использует node-telegram-bot-api: ${usesTelegramBot ? 'да' : 'нет'}`);

// Проверка создания экземпляра бота
const createsBotInstance = botContent.includes('new TelegramBot');
console.log(`   ${createsBotInstance ? '🤖' : '❓'} Создает экземпляр бота: ${createsBotInstance ? 'да' : 'нет'}`);

// Проверка использования глобальной переменной
const usesGlobalBot = botContent.includes('global.telegramBot') || botContent.includes('global.telegramBot');
console.log(`   ${usesGlobalBot ? '🌍' : '❓'} Использует global.telegramBot: ${usesGlobalBot ? 'да' : 'нет'}`);

// 4. Создание резервной копии
console.log('\n💾 Создание резервных копий:');
const backupDir = path.join(__dirname, 'backup_toki_migration');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

const backupFiles = ['config.js', 'bot.js', 'package.json'];
backupFiles.forEach(file => {
  const source = path.join(__dirname, file);
  const target = path.join(backupDir, `${file}.backup`);
  
  if (fs.existsSync(source)) {
    fs.copyFileSync(source, target);
    console.log(`   ✅ Резервная копия ${file} создана`);
  }
});

// 5. Предложения по миграции
console.log('\n🛠️ Рекомендации по миграции:');

if (!hasTokiBotToken) {
  console.log('   1. Добавьте TOKI_BOT_TOKEN в config.js и .env файл');
  console.log('      Пример в config.js:');
  console.log('      TOKI_BOT_TOKEN: process.env.TOKI_BOT_TOKEN,');
  console.log('');
  console.log('      Пример в .env:');
  console.log('      TOKI_BOT_TOKEN=ваш_toki_токен_здесь');
  console.log('');
}

if (!hasApiType) {
  console.log('   2. Добавьте API_TYPE в config.js');
  console.log('      Пример в config.js:');
  console.log('      API_TYPE: process.env.API_TYPE || \'telegram\', // telegram или toki');
  console.log('');
}

if (usesTelegramBot && createsBotInstance) {
  console.log('   3. Замените импорт и создание бота:');
  console.log('      // Было:');
  console.log('      const TelegramBot = require(\'node-telegram-bot-api\');');
  console.log('      const bot = new TelegramBot(config.BOT_TOKEN, { polling: true });');
  console.log('');
  console.log('      // Стало:');
  console.log('      const TokiAdapter = require(\'./toki_adapter\');');
  console.log('      const bot = new TokiAdapter(config.TOKI_BOT_TOKEN);');
  console.log('');
  console.log('      // И добавьте после инициализации:');
  console.log('      bot.startLongPolling();');
  console.log('');
}

// 6. Создание файла с инструкциями
console.log('\n📝 Создание инструкций по миграции...');

const migrationGuide = `# Инструкция по миграции на Toki API

## Дата: ${new Date().toLocaleDateString()}
## Исходное состояние:
- Использует node-telegram-bot-api: ${usesTelegramBot ? 'да' : 'нет'}
- Создает экземпляр бота: ${createsBotInstance ? 'да' : 'нет'}
- Использует global.telegramBot: ${usesGlobalBot ? 'да' : 'нет'}
- TOKI_BOT_TOKEN в конфигурации: ${hasTokiBotToken ? 'да' : 'нет'}

## Шаги миграции:

### 1. Настройка конфигурации
1. Добавьте в config.js:
   \`\`\`javascript
   TOKI_BOT_TOKEN: process.env.TOKI_BOT_TOKEN,
   API_TYPE: process.env.API_TYPE || 'telegram', // telegram или toki
   \`\`\`

2. Добавьте в .env файл:
   \`\`\`env
   TOKI_BOT_TOKEN=ваш_toki_токен_здесь
   API_TYPE=toki
   \`\`\`

### 2. Замена импорта бота
В файле bot.js замените:

**Было:**
\`\`\`javascript
const TelegramBot = require('node-telegram-bot-api');
const bot = new TelegramBot(config.BOT_TOKEN, { polling: true });
\`\`\`

**Стало:**
\`\`\`javascript
const TokiAdapter = require('./toki_adapter');
const bot = new TokiAdapter(config.TOKI_BOT_TOKEN);
\`\`\`

### 3. Запуск polling цикла
Добавьте после инициализации бота:
\`\`\`javascript
// Запуск long polling цикла для Toki API
bot.startLongPolling();
\`\`\`

### 4. Обработка ошибок polling
Удалите или закомментируйте обработчик 'polling_error', 
так как TokiAdapter реализует собственную обработку ошибок.

### 5. Тестирование
1. Установите токен Toki API в .env файл
2. Запустите тест интеграции:
   \`\`\`bash
   node test_toki_integration.js
   \`\`\`
3. Запустите бота:
   \`\`\`bash
   npm run start:toki
   \`\`\`

## Полезные команды:

### Проверка конфигурации:
\`\`\`bash
node test_toki_integration.js
\`\`\`

### Запуск Toki бота:
\`\`\`bash
npm run start:toki
\`\`\`

### Запуск веб-интерфейса:
\`\`\`bash
npm run start:webapp
\`\`\`

### Одновременный запуск всех компонентов:
\`\`\`bash
npm run start:all
\`\`\`

## Примечания:

1. TokiAdapter эмулирует ~80% методов node-telegram-bot-api
2. Некоторые методы могут работать иначе или не поддерживаться
3. Дополнительные методы Toki API доступны через \`bot.bot\`
4. Резервные копии файлов сохранены в папке ${backupDir}

## Поддержка:
Если возникнут проблемы с миграцией, обратитесь к документации:
- Toki API: https://docs.toki.com
- TokiAdapter: см. файл toki_adapter.js
- Примеры использования: см. файл starter.mjs

---

**Статус миграции:** ${hasTokiBotToken && hasApiType ? 'Готово к выполнению' : 'Требуется настройка конфигурации'}
**Сложность:** ${usesGlobalBot ? 'Средняя' : 'Низкая'}
**Рекомендуемое время:** ${usesGlobalBot ? '2-4 часа' : '1-2 часа'}
`;

const guidePath = path.join(backupDir, 'MIGRATION_GUIDE.md');
fs.writeFileSync(guidePath, migrationGuide);
console.log(`   ✅ Инструкции сохранены в ${guidePath}`);

// 7. Завершение
console.log('\n✅ Анализ завершен!');
console.log('\n📋 Далее:');
console.log('   1. Установите токен Toki API в .env файл');
console.log('   2. Внесите изменения в config.js согласно рекомендациям');
console.log('   3. Внесите изменения в bot.js для использования TokiAdapter');
console.log('   4. Протестируйте интеграцию: node test_toki_integration.js');
console.log('   5. Запустите бота: npm run start:toki');
console.log('\n💡 Подробные инструкции в: ' + guidePath);
console.log('\n⚠️  Всегда проверяйте резервные копии перед внесением изменений!');