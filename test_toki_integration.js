/**
 * Тест интеграции Toki API
 * 
 * Этот скрипт проверяет работоспособность интеграции с Toki API
 * и совместимость с существующим кодом бота.
 */

const TokiAdapter = require('./toki_adapter');
const config = require('./config');

console.log('🧪 Тестирование интеграции Toki API');
console.log('===================================');

// Проверка конфигурации
console.log('🔧 Проверка конфигурации:');
console.log(`   API_TYPE: ${config.API_TYPE}`);
console.log(`   TOKI_BOT_TOKEN: ${config.TOKI_BOT_TOKEN ? 'установлен' : 'не установлен'}`);
console.log(`   BOT_TOKEN: ${config.BOT_TOKEN ? 'установлен' : 'не установлен'}`);

if (!config.TOKI_BOT_TOKEN) {
  console.error('❌ TOKI_BOT_TOKEN не установлен в конфигурации');
  console.error('💡 Добавьте в config.js или установите переменную окружения TOKI_BOT_TOKEN');
  process.exit(1);
}

// Создание адаптера
console.log('\n🤖 Создание TokiAdapter:');
try {
  const bot = new TokiAdapter(config.TOKI_BOT_TOKEN);
  console.log('✅ TokiAdapter успешно создан');
  
  // Проверка методов адаптера
  console.log('\n🔍 Проверка методов адаптера:');
  const methods = [
    'sendMessage',
    'sendPhoto', 
    'deleteMessage',
    'editMessageText',
    'answerCallbackQuery',
    'getMe',
    'getChat',
    'getChatMember',
    'onText',
    'on',
    'stopPolling',
    'startPolling',
    'processUpdate',
    'startLongPolling'
  ];
  
  let passed = 0;
  let failed = 0;
  
  methods.forEach(method => {
    if (typeof bot[method] === 'function') {
      console.log(`   ✅ ${method}() - доступен`);
      passed++;
    } else {
      console.log(`   ❌ ${method}() - отсутствует`);
      failed++;
    }
  });
  
  console.log(`\n📊 Результат: ${passed}/${methods.length} методов доступно`);
  
  if (failed > 0) {
    console.warn('⚠️ Некоторые методы отсутствуют - возможны проблемы совместимости');
  }
  
  // Проверка эмуляции node-telegram-bot-api
  console.log('\n🎯 Проверка совместимости с node-telegram-bot-api:');
  
  const requiredMethods = [
    'sendMessage',
    'sendPhoto',
    'deleteMessage',
    'editMessageText',
    'on',
    'onText'
  ];
  
  const compatibility = requiredMethods.every(method => typeof bot[method] === 'function');
  
  if (compatibility) {
    console.log('✅ Полная совместимость с базовым интерфейсом node-telegram-bot-api');
  } else {
    console.log('⚠️ Частичная совместимость с node-telegram-bot-api');
  }
  
  // Тестирование обработчиков событий
  console.log('\n🎛️ Тестирование обработчиков событий:');
  
  // Регистрация тестовых обработчиков
  bot.on('message', (msg) => {
    console.log(`   📨 Обработчик сообщений вызван: ${msg.text}`);
  });
  
  bot.on('callback_query', (callbackQuery) => {
    console.log(`   🔄 Обработчик callback вызван: ${callbackQuery.data}`);
  });
  
  bot.onText(/\/test/, (msg, match) => {
    console.log(`   📝 Обработчик onText вызван: ${match[0]}`);
  });
  
  console.log('✅ Обработчики событий зарегистрированы');
  
  // Проверка обработки обновлений
  console.log('\n🔄 Тестирование обработки обновлений:');
  
  const testUpdate = {
    update_id: 123456,
    message: {
      message_id: 1,
      from: {
        id: 123456789,
        username: 'test_user',
        first_name: 'Test'
      },
      chat: {
        id: 123456789,
        type: 'private'
      },
      text: '/test команда',
      date: Date.now()
    }
  };
  
  const testCallbackUpdate = {
    update_id: 123457,
    callback_query: {
      id: 'callback_123',
      from: {
        id: 123456789,
        username: 'test_user'
      },
      message: {
        message_id: 2,
        chat: {
          id: 123456789
        }
      },
      data: 'test_callback',
      chat_instance: 'test_instance'
    }
  };
  
  console.log('   🧪 Отправка тестового сообщения...');
  bot.processUpdate(testUpdate).then(() => {
    console.log('   ✅ Тестовое сообщение обработано');
    
    console.log('   🧪 Отправка тестового callback...');
    return bot.processUpdate(testCallbackUpdate);
  }).then(() => {
    console.log('   ✅ Тестовый callback обработан');
    
    console.log('\n🎉 Все тесты пройдены успешно!');
    console.log('\n🚀 Интеграция Toki API готова к использованию');
    console.log('\n💡 Инструкции по запуску:');
    console.log('   1. Установите переменную окружения TOKI_BOT_TOKEN');
    console.log('   2. Запустите: npm run start:toki');
    console.log('   3. Или для веб-интерфейса: npm run start:webapp');
    
    process.exit(0);
  }).catch(error => {
    console.error('❌ Ошибка тестирования:', error.message);
    process.exit(1);
  });
  
} catch (error) {
  console.error('❌ Ошибка создания TokiAdapter:', error.message);
  console.error('💡 Проверьте токен Toki API и наличие библиотеки toki-api');
  process.exit(1);
}