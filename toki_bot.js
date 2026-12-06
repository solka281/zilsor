/**
 * Zilsor Race - Toki API версия
 * 
 * Основной файл бота для платформы Toki
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const config = require('./config');
const db = require('./database_simple');
const races = require('./races');
const items = require('./items');

// Загрузка остальных модулей
const quests = require('./quests');
const achievements = require('./achievements');
const clans = require('./clans');
const duels = require('./duels');
const monsters = require('./monsters');
const battleSystem = require('./battle_system');
const raceAbilities = require('./race_abilities');
const characteristics = require('./characteristics');
const potions = require('./potions');
const dailyQuests = require('./daily_quests');
const raids = require('./raids');
const marketplaceAPI = require('./marketplace_api');
const { smartFormat } = require('./number_formatter');

// Токен бота для Toki
const TOKI_BOT_TOKEN = process.env.TOKI_BOT_TOKEN || process.env.BOT_TOKEN;
const API_BASE = 'https://toki.biz/api/bot/v1';

// Express сервер для маркетплейса и webhook
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());
app.use(express.static('marketplace'));

// Хранение курсора обновлений
let cursor = 0;
const CURSOR_FILE = '.toki-cursor';

// Функция для загрузки курсора
function loadCursor() {
  try {
    if (fs.existsSync(CURSOR_FILE)) {
      const data = fs.readFileSync(CURSOR_FILE, 'utf8');
      cursor = parseInt(data) || 0;
      console.log(`📖 Загружен курсор: ${cursor}`);
    }
  } catch (error) {
    console.error('❌ Ошибка загрузки курсора:', error.message);
  }
}

// Функция для сохранения курсора
function saveCursor(newCursor) {
  try {
    cursor = newCursor;
    fs.writeFileSync(CURSOR_FILE, cursor.toString());
  } catch (error) {
    console.error('❌ Ошибка сохранения курсора:', error.message);
  }
}

// Функция для вызова Toki API
async function callTokiApi(endpoint, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const url = `${API_BASE}${endpoint}`;
    const options = {
      method: method,
      headers: {
        'Authorization': `Bearer ${TOKI_BOT_TOKEN}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Zilsor-Race-Bot/1.0'
      }
    };

    const req = https.request(url, options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            resolve(data);
          }
        } else {
          console.error(`❌ API ошибка ${res.statusCode}:`, data);
          reject(new Error(`API error ${res.statusCode}: ${data}`));
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Ошибка запроса:', error.message);
      reject(error);
    });

    if (body && method !== 'GET') {
      req.write(JSON.stringify(body));
    }

    req.end();
  });
}

// Функция для получения обновлений
async function getUpdates() {
  try {
    const endpoint = `/updates?after=${cursor}&limit=10&timeout=25`;
    const response = await callTokiApi(endpoint);
    
    if (response.updates && response.updates.length > 0) {
      console.log(`📥 Получено ${response.updates.length} обновлений`);
      
      // Сохраняем новый курсор
      if (response.next_cursor) {
        saveCursor(response.next_cursor);
      }
      
      return response.updates;
    }
    
    return [];
  } catch (error) {
    console.error('❌ Ошибка получения обновлений:', error.message);
    // Пауза перед повторной попыткой
    await new Promise(resolve => setTimeout(resolve, 5000));
    return [];
  }
}

// Функция отправки сообщения
async function sendMessage(chatId, text, options = {}) {
  try {
    const messageData = {
      chat_id: chatId,
      text: text,
      client_id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };

    if (options.parse_mode) {
      messageData.parse_mode = options.parse_mode;
    }

    if (options.reply_markup) {
      messageData.buttons = options.reply_markup.inline_keyboard || [];
    }

    if (options.reply_to_message_id) {
      messageData.reply_to_message_id = options.reply_to_message_id;
    }

    const result = await callTokiApi('/messages', 'POST', messageData);
    console.log(`📤 Сообщение отправлено в чат ${chatId}`);
    return result;
  } catch (error) {
    console.error('❌ Ошибка отправки сообщения:', error.message);
    throw error;
  }
}

// Функция отправки фото
async function sendPhoto(chatId, photoUrl, caption = '', options = {}) {
  try {
    // В Toki API нужно сначала загрузить файл
    const fileUpload = await callTokiApi('/files', 'POST', {
      kind: 'photo',
      file: photoUrl
    });

    if (fileUpload.id) {
      const messageData = {
        chat_id: chatId,
        file_id: fileUpload.id,
        text: caption,
        client_id: `photo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      };

      if (options.reply_markup) {
        messageData.buttons = options.reply_markup.inline_keyboard || [];
      }

      return await callTokiApi('/messages', 'POST', messageData);
    }
  } catch (error) {
    console.error('❌ Ошибка отправки фото:', error.message);
    throw error;
  }
}

// Функция редактирования сообщения
async function editMessageText(chatId, messageId, text, options = {}) {
  try {
    const messageData = {
      text: text
    };

    if (options.reply_markup) {
      messageData.buttons = options.reply_markup.inline_keyboard || [];
    }

    return await callTokiApi(`/messages/${messageId}`, 'PATCH', messageData);
  } catch (error) {
    console.error('❌ Ошибка редактирования сообщения:', error.message);
    throw error;
  }
}

// Глобальный объект бота для совместимости с другими модулями
global.telegramBot = {
  sendMessage: sendMessage,
  sendPhoto: sendPhoto,
  editMessageText: editMessageText
};

console.log('🤖 Глобальная переменная telegramBot установлена для Toki API');

// Основная функция обработки обновлений
async function processUpdate(update) {
  console.log(`🔄 Обработка обновления ${update.id}, тип: ${update.type}`);

  try {
    if (update.type === 'message') {
      await handleMessage(update);
    } else if (update.type === 'callback') {
      await handleCallback(update);
    } else {
      console.log(`ℹ️ Необрабатываемый тип обновления: ${update.type}`);
    }
  } catch (error) {
    console.error(`❌ Ошибка обработки обновления ${update.id}:`, error.message);
  }
}

// Обработка сообщений
async function handleMessage(update) {
  const chatId = update.chat_id;
  const userId = update.user.id;
  const text = update.text || '';
  const messageId = update.message_id;

  console.log(`💬 Сообщение от ${update.user.name} (${userId}): ${text}`);

  // Обработка команды /start
  if (text.startsWith('/start')) {
    await handleStartCommand(chatId, userId, update.user);
  }
  // Добавьте обработку других команд здесь...
  else {
    // По умолчанию показываем главное меню
    await showMainMenu(chatId, userId);
  }
}

// Обработка команды /start
async function handleStartCommand(chatId, userId, user) {
  try {
    const welcomeText = `🎉 *Добро пожаловать в Zilsor Race!*

👤 *Игрок:* ${user.name}
📊 *Баллы:* 0
⭐ *Уровень:* 1

Выберите действие:`;

    const keyboard = {
      inline_keyboard: [
        [
          { text: '👤 Профиль', callback_data: 'profile' },
          { text: '🎲 Крутка расы', callback_data: 'roll_race' }
        ],
        [
          { text: '🗡️ Дуэль', callback_data: 'duel' },
          { text: '🏰 Рейды', callback_data: 'raids' }
        ],
        [
          { text: '📚 Wiki', callback_data: 'wiki' },
          { text: '🏪 Маркетплейс', callback_data: 'marketplace' }
        ]
      ]
    };

    await sendMessage(chatId, welcomeText, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });

  } catch (error) {
    console.error('❌ Ошибка обработки команды /start:', error.message);
  }
}

// Показ главного меню
async function showMainMenu(chatId, userId) {
  const menuText = `🎮 *Zilsor Race - Главное меню*

Выберите действие:`;

  const keyboard = {
    inline_keyboard: [
      [
        { text: '👤 Профиль', callback_data: 'profile' },
        { text: '🎲 Крутка расы', callback_data: 'roll_race' }
      ],
      [
        { text: '🗡️ Дуэль', callback_data: 'duel' },
        { text: '🏰 Рейды', callback_data: 'raids' }
      ],
      [
        { text: '📦 Инвентарь', callback_data: 'inventory' },
        { text: '📜 Квесты', callback_data: 'quests' }
      ],
      [
        { text: '📚 Wiki', callback_data: 'wiki' },
        { text: '🏪 Маркетплейс', callback_data: 'marketplace' },
        { text: '🎰 Рулетка', callback_data: 'roulette' }
      ]
    ]
  };

  await sendMessage(chatId, menuText, {
    parse_mode: 'Markdown',
    reply_markup: keyboard
  });
}

// Обработка callback запросов
async function handleCallback(update) {
  const chatId = update.chat_id;
  const userId = update.user.id;
  const callbackData = update.data;
  const callbackId = update.id;

  console.log(`🔄 Callback от ${userId}: ${callbackData}`);

  try {
    // Ответ на callback (убираем загрузку у кнопки)
    await callTokiApi(`/updates/${callbackId}/answer`, 'POST', {});

    // Обработка разных callback данных
    if (callbackData === 'profile') {
      await handleProfile(chatId, userId);
    } else if (callbackData === 'roll_race') {
      await handleRaceRoll(chatId, userId);
    } else if (callbackData === 'duel') {
      await handleDuel(chatId, userId);
    } else if (callbackData === 'raids') {
      await handleRaids(chatId, userId);
    } else if (callbackData === 'inventory') {
      await handleInventory(chatId, userId);
    } else if (callbackData === 'quests') {
      await handleQuests(chatId, userId);
    } else if (callbackData === 'wiki') {
      await handleWiki(chatId, userId);
    } else if (callbackData === 'marketplace') {
      await handleMarketplace(chatId, userId);
    } else if (callbackData === 'roulette') {
      await handleRoulette(chatId, userId);
    } else {
      // Неизвестный callback
      await sendMessage(chatId, '❌ Неизвестная команда');
    }

  } catch (error) {
    console.error('❌ Ошибка обработки callback:', error.message);
  }
}

// Базовая реализация обработчиков функций
async function handleProfile(chatId, userId) {
  const profileText = `👤 *Профиль игрока*

🆔 ID: ${userId}
🎮 Игрок: Игрок ${userId}
⭐ Уровень: 1
💰 Золото: 0
💎 Кристаллы: 10
🏆 Побед: 0
💀 Поражений: 0`;

  await sendMessage(chatId, profileText, { parse_mode: 'Markdown' });
}

async function handleRaceRoll(chatId, userId) {
  await sendMessage(chatId, '🎲 *Крутка расы*\n\nДля крутки расы нужно 10 кристаллов.\nВ данный момент эта функция в разработке для Toki API.', {
    parse_mode: 'Markdown'
  });
}

async function handleDuel(chatId, userId) {
  await sendMessage(chatId, '🗡️ *Дуэль*\n\nПоиск противника...\nВ данный момент эта функция в разработке для Toki API.', {
    parse_mode: 'Markdown'
  });
}

async function handleRaids(chatId, userId) {
  await sendMessage(chatId, '🏰 *Рейды*\n\nДоступные рейды:\n1. Повелитель ветра\n2. Абаддон\n3. Владыка тьмы\n\nВ данный момент эта функция в разработке для Toki API.', {
    parse_mode: 'Markdown'
  });
}

async function handleInventory(chatId, userId) {
  await sendMessage(chatId, '📦 *Инвентарь*\n\nВаш инвентарь пуст.\nПосетите маркетплейс для покупки предметов.', {
    parse_mode: 'Markdown'
  });
}

async function handleQuests(chatId, userId) {
  await sendMessage(chatId, '📜 *Квесты*\n\nДоступные квесты:\n1. Первые шаги (0/1)\n2. Поиск предмета (0/1)\n\nВ данный момент эта функция в разработке для Toki API.', {
    parse_mode: 'Markdown'
  });
}

async function handleWiki(chatId, userId) {
  const wikiUrl = process.env.SERVER_URL || 'http://localhost:8080';
  await sendMessage(chatId, `📚 *Wiki энциклопедия*\n\nОткройте Wiki по ссылке: ${wikiUrl}/wiki\n\nТам вы найдете полную информацию о расах, предметах и механиках игры.`, {
    parse_mode: 'Markdown'
  });
}

async function handleMarketplace(chatId, userId) {
  const marketplaceUrl = process.env.SERVER_URL || 'http://localhost:8080';
  await sendMessage(chatId, `🏪 *Маркетплейс*\n\nОткройте маркетплейс по ссылке: ${marketplaceUrl}/marketplace\n\nТам вы можете покупать и продавать предметы.`, {
    parse_mode: 'Markdown'
  });
}

async function handleRoulette(chatId, userId) {
  const rouletteUrl = process.env.SERVER_URL || 'http://localhost:8080';
  await sendMessage(chatId, `🎰 *Рулетка*\n\nОткройте рулетку по ссылке: ${rouletteUrl}/roulette\n\nИспытайте удачу и выиграйте ценные призы!`, {
    parse_mode: 'Markdown'
  });
}

// Веб-интерфейс для Toki
app.get('/api/toki/webapp', (req, res) => {
  res.json({
    name: 'Zilsor Race',
    description: 'Ролевая игра с боями и прокачкой',
    version: '1.0.0',
    features: ['битвы', 'рейды', 'маркетплейс', 'wiki', 'рулетка']
  });
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', port: PORT, platform: 'Toki API' });
});

// Главная страница
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Zilsor Race - Toki API</title>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; }
        .status { background: #2ecc71; color: white; padding: 10px; border-radius: 5px; margin: 20px 0; }
        .buttons { margin: 30px 0; }
        .btn { display: inline-block; padding: 12px 24px; margin: 10px; background: #3498db; color: white; text-decoration: none; border-radius: 5px; }
        .btn:hover { background: #2980b9; }
        .info { background: #ecf0f1; padding: 15px; border-radius: 5px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🏎️ Zilsor Race - Toki API версия</h1>
        
        <div class="status">
          ✅ Бот работает на платформе Toki API
        </div>
        
        <div class="info">
          <p><strong>Текущий статус:</strong> Бот активен и принимает сообщения через Toki API</p>
          <p><strong>Токен:</strong> ${TOKI_BOT_TOKEN ? 'Установлен' : 'Не установлен'}</p>
          <p><strong>Курсор обновлений:</strong> ${cursor}</p>
        </div>
        
        <div class="buttons">
          <a href="/marketplace" class="btn">🏪 Маркетплейс</a>
          <a href="/wiki" class="btn">📚 Wiki</a>
          <a href="/roulette" class="btn">🎰 Рулетка</a>
        </div>
        
        <h2>📱 Использование в Toki</h2>
        <p>Для использования бота:</p>
        <ol>
          <li>Откройте приложение Toki</li>
          <li>Найдите бота по юзернейму</li>
          <li>Нажмите "Запустить бота"</li>
          <li>Используйте команду /start для начала игры</li>
        </ol>
      </div>
    </body>
    </html>
  `);
});

// API маркетплейса (сохраняем существующий)
app.use('/api/marketplace', marketplaceAPI.router);

// API wiki
const wikiAPI = require('./wiki_api');
app.use('/api/wiki', wikiAPI);

// API рулетки
const rouletteAPI = require('./roulette_api');
app.use('/api/roulette', rouletteAPI.router);
rouletteAPI.initRouletteDB();

// Статические файлы
app.get('/marketplace', (req, res) => {
  res.sendFile(__dirname + '/marketplace/index.html');
});

app.get('/roulette', (req, res) => {
  res.sendFile(__dirname + '/roulette/index.html');
});

app.use('/roulette', express.static('roulette'));

app.get('/wiki', (req, res) => {
  res.sendFile(__dirname + '/wiki/index.html');
});

app.use('/wiki', express.static('wiki'));

// Запуск сервера
app.listen(PORT, '0.0.0.0', async () => {
  console.log(`🌐 Toki API сервер запущен на порту ${PORT}`);
  console.log(`🤖 Токен: ${TOKI_BOT_TOKEN ? 'Установлен' : 'Не установлен'}`);
  
  // Загружаем курсор
  loadCursor();
  
  // Инициализация маркетплейса
  marketplaceAPI.initializeMarketplace();
  
  // Запуск основного цикла обработки обновлений
  console.log('🔄 Запуск цикла обработки обновлений Toki API...');
  
  // Основной цикл опроса
  async function pollUpdates() {
    while (true) {
      try {
        const updates = await getUpdates();
        
        for (const update of updates) {
          await processUpdate(update);
        }
        
        // Короткая пауза между опросами
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        console.error('❌ Ошибка в основном цикле:', error.message);
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
  }
  
  // Запускаем в фоне
  pollUpdates().catch(error => {
    console.error('❌ Критическая ошибка в цикле опроса:', error);
  });
});

console.log('✅ Toki API бот инициализирован');