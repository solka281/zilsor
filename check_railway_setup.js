/**
 * Скрипт проверки конфигурации Railway для Toki API
 * 
 * Запуск: node check_railway_setup.js
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Проверка конфигурации Railway для Toki API');
console.log('=' .repeat(50));

const checks = [];

// Проверка 1: Файл railway.toml
checks.push({
  name: 'railway.toml',
  check: () => {
    try {
      const tomlPath = path.join(__dirname, 'railway.toml');
      if (!fs.existsSync(tomlPath)) {
        return { status: '❌', message: 'Файл railway.toml не найден' };
      }
      
      const content = fs.readFileSync(tomlPath, 'utf8');
      if (!content.includes('toki_bot.js')) {
        return { status: '⚠️', message: 'startCommand не указывает на toki_bot.js' };
      }
      
      return { status: '✅', message: 'railway.toml настроен правильно' };
    } catch (error) {
      return { status: '❌', message: `Ошибка чтения: ${error.message}` };
    }
  }
});

// Проверка 2: Файл toki_bot.js
checks.push({
  name: 'toki_bot.js',
  check: () => {
    try {
      const botPath = path.join(__dirname, 'toki_bot.js');
      if (!fs.existsSync(botPath)) {
        return { status: '❌', message: 'Файл toki_bot.js не найден' };
      }
      
      const content = fs.readFileSync(botPath, 'utf8');
      if (!content.includes('TOKI_BOT_TOKEN')) {
        return { status: '⚠️', message: 'Файл не использует TOKI_BOT_TOKEN' };
      }
      
      return { status: '✅', message: 'toki_bot.js существует' };
    } catch (error) {
      return { status: '❌', message: `Ошибка чтения: ${error.message}` };
    }
  }
});

// Проверка 3: package.json
checks.push({
  name: 'package.json',
  check: () => {
    try {
      const packagePath = path.join(__dirname, 'package.json');
      if (!fs.existsSync(packagePath)) {
        return { status: '❌', message: 'Файл package.json не найден' };
      }
      
      const content = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
      
      // Проверка зависимостей
      const deps = content.dependencies || {};
      const requiredDeps = ['express', 'cors', 'body-parser'];
      const missingDeps = requiredDeps.filter(dep => !deps[dep]);
      
      if (missingDeps.length > 0) {
        return { status: '⚠️', message: `Отсутствуют зависимости: ${missingDeps.join(', ')}` };
      }
      
      return { status: '✅', message: 'package.json валиден' };
    } catch (error) {
      return { status: '❌', message: `Ошибка чтения: ${error.message}` };
    }
  }
});

// Проверка 4: Структура проекта
checks.push({
  name: 'Структура проекта',
  check: () => {
    try {
      const requiredDirs = ['data', 'marketplace', 'wiki', 'roulette'];
      const missingDirs = [];
      
      for (const dir of requiredDirs) {
        const dirPath = path.join(__dirname, dir);
        if (!fs.existsSync(dirPath)) {
          missingDirs.push(dir);
        }
      }
      
      if (missingDirs.length > 0) {
        return { status: '⚠️', message: `Отсутствуют директории: ${missingDirs.join(', ')}` };
      }
      
      // Проверка файла базы данных
      const dbPath = path.join(__dirname, 'data', 'game.db');
      if (!fs.existsSync(dbPath)) {
        return { status: 'ℹ️', message: 'База данных game.db будет создана при первом запуске' };
      }
      
      return { status: '✅', message: 'Структура проекта в порядке' };
    } catch (error) {
      return { status: '❌', message: `Ошибка проверки: ${error.message}` };
    }
  }
});

// Проверка 5: .env.example
checks.push({
  name: '.env.example',
  check: () => {
    try {
      const envExamplePath = path.join(__dirname, '.env.example');
      if (!fs.existsSync(envExamplePath)) {
        return { status: '⚠️', message: 'Файл .env.example не найден' };
      }
      
      const content = fs.readFileSync(envExamplePath, 'utf8');
      if (!content.includes('TOKI_BOT_TOKEN')) {
        return { status: '⚠️', message: '.env.example не содержит TOKI_BOT_TOKEN' };
      }
      
      return { status: '✅', message: '.env.example настроен правильно' };
    } catch (error) {
      return { status: '❌', message: `Ошибка чтения: ${error.message}` };
    }
  }
});

// Проверка 6: Скрипты запуска
checks.push({
  name: 'Скрипты запуска',
  check: () => {
    try {
      const batFile = path.join(__dirname, 'run_toki_simple.bat');
      const shFile = path.join(__dirname, 'run_toki_simple.sh');
      
      const hasBat = fs.existsSync(batFile);
      const hasSh = fs.existsSync(shFile);
      
      if (!hasBat && !hasSh) {
        return { status: '⚠️', message: 'Отсутствуют скрипты запуска' };
      }
      
      const messages = [];
      if (hasBat) messages.push('Windows: ✅');
      if (hasSh) messages.push('Linux/Mac: ✅');
      
      return { status: '✅', message: messages.join(' ') };
    } catch (error) {
      return { status: '❌', message: `Ошибка проверки: ${error.message}` };
    }
  }
});

// Проверка 7: Документация
checks.push({
  name: 'Документация',
  check: () => {
    try {
      const requiredDocs = [
        'RAILWAY_TOKI_MIGRATION.md',
        'RAILWAY_VARIABLES.md'
      ];
      
      const missingDocs = [];
      
      for (const doc of requiredDocs) {
        const docPath = path.join(__dirname, doc);
        if (!fs.existsSync(docPath)) {
          missingDocs.push(doc);
        }
      }
      
      if (missingDocs.length > 0) {
        return { status: '⚠️', message: `Отсутствует документация: ${missingDocs.join(', ')}` };
      }
      
      return { status: '✅', message: 'Документация в порядке' };
    } catch (error) {
      return { status: '❌', message: `Ошибка проверки: ${error.message}` };
    }
  }
});

// Запуск проверок
console.log('\n📋 Выполнение проверок:');
console.log('=' .repeat(50));

let passed = 0;
let warnings = 0;
let errors = 0;

checks.forEach((check, index) => {
  const result = check.check();
  
  console.log(`\n${index + 1}. ${check.name}:`);
  console.log(`   ${result.status} ${result.message}`);
  
  if (result.status === '✅') passed++;
  if (result.status === '⚠️') warnings++;
  if (result.status === '❌') errors++;
});

// Итоговый отчет
console.log('\n' + '=' .repeat(50));
console.log('📊 Итоговый отчет:');
console.log('=' .repeat(50));

console.log(`✅ Успешно: ${passed}`);
console.log(`⚠️  Предупреждения: ${warnings}`);
console.log(`❌ Ошибки: ${errors}`);
console.log(`📊 Всего проверок: ${checks.length}`);

console.log('\n' + '=' .repeat(50));
console.log('🎯 Рекомендации:');
console.log('=' .repeat(50));

if (errors > 0) {
  console.log('❌ Критические ошибки найдены.');
  console.log('   Исправьте ошибки перед деплоем на Railway.');
  process.exit(1);
}

if (warnings > 0) {
  console.log('⚠️  Есть предупреждения.');
  console.log('   Проверьте и исправьте их для лучшей работы.');
}

if (passed === checks.length) {
  console.log('✅ Все проверки пройдены успешно!');
  console.log('\n🚀 Вы готовы к деплою на Railway:');
  console.log('   1. git add .');
  console.log('   2. git commit -m "feat: migrate to toki api"');
  console.log('   3. git push origin main');
  console.log('   4. Railway автоматически развернет изменения');
  console.log('   5. Установите TOKI_BOT_TOKEN в Railway Variables');
}

console.log('\n' + '=' .repeat(50));
console.log('📚 Полезные команды:');
console.log('=' .repeat(50));

console.log(`
# Проверка локально:
node toki_bot.js

# Проверка порта:
curl http://localhost:8080/health

# Запуск через скрипт:
./run_toki_simple.sh    # Linux/Mac
run_toki_simple.bat     # Windows

# Railway CLI:
railway login
railway link
railway up
railway logs
`);

console.log('\n📖 Документация:');
console.log('- RAILWAY_TOKI_MIGRATION.md - инструкция миграции');
console.log('- RAILWAY_VARIABLES.md - настройка переменных');
console.log('- railway.toml - конфигурация Railway');

process.exit(errors > 0 ? 1 : 0);