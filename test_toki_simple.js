/**
 * Простой тест для проверки работы Toki бота
 */

console.log('🧪 Тест Toki API интеграции');
console.log('==========================');

// Проверка зависимостей
const requiredModules = [
  'fs', 'path', 'https', 'http',
  'express', 'cors', 'sqlite3'
];

console.log('🔍 Проверка зависимостей...');
requiredModules.forEach(moduleName => {
  try {
    require(moduleName);
    console.log(`✅ ${moduleName}`);
  } catch (error) {
    console.log(`❌ ${moduleName}: ${error.message}`);
  }
});

// Проверка файлов
console.log('\n📁 Проверка файлов...');
const requiredFiles = [
  'toki_bot.js',
  'package.json',
  'railway.toml',
  '.env.example',
  'config.js',
  'database_simple.js'
];

requiredFiles.forEach(file => {
  const fs = require('fs');
  const path = require('path');
  const filePath = path.join(__dirname, file);
  
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} не найден`);
  }
});

// Проверка package.json
console.log('\n📦 Проверка package.json...');
try {
  const packageJson = require('./package.json');
  
  // Проверяем, что нет toki-api зависимости
  if (packageJson.dependencies && packageJson.dependencies['toki-api']) {
    console.log('❌ Обнаружена зависимость toki-api - ее нужно удалить');
    console.log('   toki-api не существует как npm пакет');
  } else {
    console.log('✅ Зависимости в порядке');
  }
  
  // Проверяем скрипты
  if (packageJson.scripts['start:toki']) {
    console.log(`✅ Скрипт start:toki: ${packageJson.scripts['start:toki']}`);
  } else {
    console.log('❌ Отсутствует скрипт start:toki');
  }
  
} catch (error) {
  console.log(`❌ Ошибка чтения package.json: ${error.message}`);
}

// Проверка railway.toml
console.log('\n🚂 Проверка railway.toml...');
try {
  const fs = require('fs');
  const railwayContent = fs.readFileSync('./railway.toml', 'utf8');
  
  if (railwayContent.includes('toki_bot.js')) {
    console.log('✅ railway.toml настроен на запуск toki_bot.js');
  } else {
    console.log('❌ railway.toml не настроен на toki_bot.js');
  }
  
  if (railwayContent.includes('startCommand')) {
    console.log('✅ Найден startCommand в railway.toml');
  }
  
} catch (error) {
  console.log(`❌ Ошибка чтения railway.toml: ${error.message}`);
}

// Проверка toki_bot.js на наличие проблем
console.log('\n🤖 Проверка toki_bot.js...');
try {
  const fs = require('fs');
  const botContent = fs.readFileSync('./toki_bot.js', 'utf8');
  
  if (botContent.includes('TOKI_BOT_TOKEN')) {
    console.log('✅ Использует TOKI_BOT_TOKEN');
  } else {
    console.log('❌ Не использует TOKI_BOT_TOKEN');
  }
  
  if (botContent.includes('https://toki.biz/api/bot/v1')) {
    console.log('✅ Использует правильный API URL');
  } else {
    console.log('❌ Неправильный API URL');
  }
  
  if (!botContent.includes('require(\'toki-api\')') && !botContent.includes('from \'toki-api\'')) {
    console.log('✅ Не зависит от несуществующего пакета toki-api');
  } else {
    console.log('❌ Зависит от toki-api - нужно удалить импорт');
  }
  
} catch (error) {
  console.log(`❌ Ошибка чтения toki_bot.js: ${error.message}`);
}

// Итог
console.log('\n' + '='.repeat(40));
console.log('🎯 РЕКОМЕНДАЦИИ ДЛЯ RAILWAY ДЕПЛОЯ:');
console.log('='.repeat(40));
console.log('\n1. Убедитесь, что переменная окружения установлена:');
console.log('   TOKI_BOT_TOKEN=ваш_токен_toki_здесь');
console.log('\n2. Удалите старую переменную BOT_TOKEN если есть');
console.log('\n3. Отправьте изменения в Git:');
console.log('   git add .');
console.log('   git commit -m "fix: remove toki-api dependency"');
console.log('   git push origin main');
console.log('\n4. Railway автоматически пересоберет проект');
console.log('\n5. Проверьте логи Railway после деплоя');
console.log('\n✅ Готово!');