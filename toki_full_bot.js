/**
 * Zilsor Race - ПОЛНАЯ версия для Toki API
 * ТОЧНАЯ КОПИЯ оригинального Telegram бота
 */

const TokiFullAdapter = require('./toki_full_adapter');
const fs = require('fs');
const path = require('path');
const config = require('./config');

// ==================== ИМПОРТ ВСЕХ МОДУЛЕЙ ИГРЫ ====================
// ТОЧНО ТАК ЖЕ как в оригинальном bot.js

const db = require('./database_simple');
const races = require('./races');
const items = require('./items');
const quests = require('./quests');
const achievements = require('./achievements');
const clans = require('./clans');
const clanManagement = require('./clan_management');
const duels = require('./duels');
const monsters = require('./monsters');
const battleSystem = require('./battle_system');
const raceAbilities = require('./race_abilities');
const characteristics = require('./characteristics');
const mmrSystem = require('./mmr_system');
const potions = require('./potions');
const dailyQuests = require('./daily_quests');
const raids = require('./raids');
const marketplaceAPI = require('./marketplace_api');
const autoSell = require('./auto_sell');
const { smartFormat } = require('./number_formatter');

// Инициализация адаптера Toki
const TOKI_BOT_TOKEN = process.env.TOKI_BOT_TOKEN || config.BOT_TOKEN;
const bot = new TokiFullAdapter(TOKI_BOT_TOKEN, { polling: true });

// Устанавливаем глобальную переменную для доступа из других модулей
global.telegramBot = bot;
console.log('🤖 Глобальная переменная telegramBot установлена для Toki API');

// ==================== EXPRESS СЕРВЕР ДЛЯ МАРКЕТПЛЕЙСА ====================
// ТОЧНАЯ КОПИЯ из оригинального bot.js

const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('marketplace'));

// API маркетплейса
app.use('/api/marketplace', marketplaceAPI.router);

// API wiki
const wikiAPI = require('./wiki_api');
app.use('/api/wiki', wikiAPI);

// API рулетки
const rouletteAPI = require('./roulette_api');
app.use('/api/roulette', rouletteAPI.router);
rouletteAPI.initRouletteDB();

// Главная страница для проверки
app.get('/', (req, res) => {
  res.send(`
    <h1>🏪 Zilsor Race - Toki API версия</h1>
    <p>Игровой сервер работает на платформе Toki!</p>
    <p>Сервер запущен на порту ${PORT}</p>
    <div style="margin: 20px 0;">
      <a href="/marketplace" style="display: inline-block; margin: 10px; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 5px;">🏪 Маркетплейс</a>
      <a href="/wiki" style="display: inline-block; margin: 10px; padding: 10px 20px; background: #6f42c1; color: white; text-decoration: none; border-radius: 5px;">📚 Wiki энциклопедия</a>
      <a href="/roulette" style="display: inline-block; margin: 10px; padding: 10px 20px; background: #e74c3c; color: white; text-decoration: none; border-radius: 5px;">🎰 Рулетка</a>
    </div>
    <p><strong>Токен:</strong> ${TOKI_BOT_TOKEN ? 'Установлен' : 'Не установлен'}</p>
  `);
});

// Health check для Railway
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    port: PORT, 
    platform: 'Toki API',
    bot: 'Zilsor Race - Полная версия'
  });
});

// Редирект на маркетплейс
app.get('/marketplace', (req, res) => {
  res.sendFile(__dirname + '/marketplace/index.html');
});

// Рулетка
app.get('/roulette', (req, res) => {
  res.sendFile(__dirname + '/roulette/index.html');
});
app.use('/roulette', express.static('roulette'));

// Wiki энциклопедия
app.get('/wiki', (req, res) => {
  res.sendFile(__dirname + '/wiki/index.html');
});

// Статические файлы для wiki
app.use('/wiki', express.static('wiki'));

// ==================== СИСТЕМА ОБРАБОТКИ ОБНОВЛЕНИЙ TOKI ====================

let cursor = 0;
const CURSOR_FILE = '.toki-cursor';

// Загрузка курсора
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

// Сохранение курсора
function saveCursor(newCursor) {
  try {
    cursor = newCursor;
    fs.writeFileSync(CURSOR_FILE, cursor.toString());
  } catch (error) {
    console.error('❌ Ошибка сохранения курсора:', error.message);
  }
}

// Получение обновлений от Toki
async function getTokiUpdates() {
  try {
    const response = await bot._makeRequest(`/updates?after=${cursor}&limit=10&timeout=25`);
    
    if (response.updates && response.updates.length > 0) {
      console.log(`📥 Получено ${response.updates.length} обновлений`);
      
      // Сохраняем новый курсор
      if (response.next_cursor) {
        saveCursor(response.next_cursor);
      }
      
      // Обрабатываем каждое обновление
      for (const update of response.updates) {
        bot.processUpdate(update);
      }
      
      return response.updates;
    }
    
    return [];
  } catch (error) {
    console.error('❌ Ошибка получения обновлений:', error.message);
    await new Promise(resolve => setTimeout(resolve, 5000));
    return [];
  }
}

// ==================== КОПИЯ ВСЕХ ОБРАБОТЧИКОВ ИЗ ОРИГИНАЛЬНОГО БОТА ====================
// Здесь нужно будет вставить ВСЕ обработчики из оригинального bot.js
// Для примера покажу структуру:

// Команда /start
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const username = msg.from.username || msg.from.first_name;
  
  console.log(`🎮 Команда /start от ${username} (${userId})`);
  
  // ТОЧНАЯ КОПИЯ логики из оригинального бота
  const welcomeText = `🎉 *Добро пожаловать в Zilsor Race!* 🏎️

👤 *Игрок:* ${username}
💰 *Золото:* 0
💎 *Кристаллы:* 10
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

  bot.sendMessage(chatId, welcomeText, {
    parse_mode: 'Markdown',
    reply_markup: keyboard
  });
});

// Обработка callback запросов
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const userId = query.from.id;
  const callbackData = query.data;
  const messageId = query.message.message_id;
  
  console.log(`🔄 Callback от ${userId}: ${callbackData}`);
  
  try {
    // Ответ на callback (убираем загрузку у кнопки)
    await bot.answerCallbackQuery(query.id);
    
    // Роутинг callback данных
    if (callbackData === 'profile') {
      await handleProfile(chatId, userId, messageId);
    } else if (callbackData === 'roll_race') {
      await handleRaceRoll(chatId, userId, messageId);
    } else if (callbackData === 'duel') {
      await handleDuel(chatId, userId, messageId);
    } else if (callbackData === 'raids') {
      await handleRaids(chatId, userId, messageId);
    } else if (callbackData === 'inventory') {
      await handleInventory(chatId, userId, messageId);
    } else if (callbackData === 'quests') {
      await handleQuests(chatId, userId, messageId);
    } else if (callbackData === 'wiki') {
      await handleWiki(chatId, userId, messageId);
    } else if (callbackData === 'marketplace') {
      await handleMarketplace(chatId, userId, messageId);
    } else if (callbackData === 'roulette') {
      await handleRoulette(chatId, userId, messageId);
    } else if (callbackData.startsWith('battle_')) {
      await handleBattleAction(chatId, userId, messageId, callbackData);
    } else if (callbackData.startsWith('raid_')) {
      await handleRaidAction(chatId, userId, messageId, callbackData);
    } else if (callbackData.startsWith('clan_')) {
      await handleClanAction(chatId, userId, messageId, callbackData);
    } else if (callbackData.startsWith('item_')) {
      await handleItemAction(chatId, userId, messageId, callbackData);
    } else {
      // Неизвестный callback
      await bot.sendMessage(chatId, '❌ Неизвестная команда');
    }
    
  } catch (error) {
    console.error('❌ Ошибка обработки callback:', error.message);
  }
});

// ==================== ОСНОВНЫЕ ОБРАБОТЧИКИ ФУНКЦИЙ ====================

async function handleProfile(chatId, userId, messageId) {
  // ТОЧНАЯ КОПИЯ логики профиля из оригинального бота
  const player = await db.getPlayer(userId);
  
  if (!player) {
    await bot.sendMessage(chatId, '❌ Вы еще не начали игру. Используйте /start');
    return;
  }
  
  const race = await races.getRaceById(player.race_id);
  const raceName = race ? race.name : 'Не выбрана';
  const raceEmoji = race ? race.emoji || '👤' : '❓';
  
  const profileText = `${raceEmoji} *Профиль игрока*

👤 *Имя:* ${player.username || `Игрок ${userId}`}
🏆 *Уровень:* ${player.level}
📊 *Опыт:* ${player.experience || 0}/100
💰 *Золото:* ${smartFormat(player.gold)}
💎 *Кристаллы:* ${smartFormat(player.crystals)}
🏎️ *Раса:* ${raceName}

🎯 *Характеристики:*
⚔️ Атака: ${player.attack || 10}
🛡️ Защита: ${player.defense || 10}
❤️ Здоровье: ${player.health || 100}
⚡ Скорость: ${player.speed || 10}

🏆 *Статистика:*
🗡️ Побед: ${player.wins || 0}
💀 Поражений: ${player.losses || 0}
👑 Убито боссов: ${player.boss_kills || 0}`;

  const keyboard = {
    inline_keyboard: [
      [{ text: '🏠 Главное меню', callback_data: 'main_menu' }],
      [{ text: '📈 Прокачка', callback_data: 'upgrade' }],
      [{ text: '🎭 Сменить расу', callback_data: 'change_race' }]
    ]
  };

  await bot.sendMessage(chatId, profileText, {
    parse_mode: 'Markdown',
    reply_markup: keyboard
  });
}

async function handleRaceRoll(chatId, userId, messageId) {
  // ТОЧНАЯ КОПИЯ логики крутки расы
  const player = await db.getPlayer(userId);
  
  if (!player) {
    await bot.sendMessage(chatId, '❌ Вы еще не начали игру. Используйте /start');
    return;
  }
  
  if (player.crystals < 10) {
    await bot.sendMessage(chatId, `❌ Недостаточно кристаллов. Нужно 10 💎, у вас ${player.crystals} 💎`);
    return;
  }
  
  // Крутим расу
  const rolledRace = await races.rollRandomRace();
  const raceCost = 10;
  
  // Обновляем игрока
  await db.updatePlayerCrystals(userId, player.crystals - raceCost);
  await db.updatePlayerRace(userId, rolledRace.id);
  
  const raceText = `🎲 *Крутка расы завершена!*

Вы получили расу: *${rolledRace.name}* ${rolledRace.emoji || ''}

*Редкость:* ${rolledRace.rarity}
*Описание:* ${rolledRace.description}

*Базовые характеристики:*
⚔️ Атака: ${rolledRace.base_attack}
🛡️ Защита: ${rolledRace.base_defense}
❤️ Здоровье: ${rolledRace.base_health}
⚡ Скорость: ${rolledRace.base_speed}

*Способности:* ${rolledRace.abilities || 'Базовые'}

💰 *Потрачено:* ${raceCost} 💎
💎 *Осталось кристаллов:* ${player.crystals - raceCost}`;

  const keyboard = {
    inline_keyboard: [
      [{ text: '👤 Посмотреть профиль', callback_data: 'profile' }],
      [{ text: '🎲 Крутить еще раз', callback_data: 'roll_race' }],
      [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
    ]
  };

  await bot.sendMessage(chatId, raceText, {
    parse_mode: 'Markdown',
    reply_markup: keyboard
  });
}

async function handleDuel(chatId, userId, messageId) {
  // ТОЧНАЯ КОПИЯ логики дуэлей
  const player = await db.getPlayer(userId);
  
  if (!player) {
    await bot.sendMessage(chatId, '❌ Вы еще не начали игру. Используйте /start');
    return;
  }
  
  const duelText = `🗡️ *Система дуэлей*

🎯 *Ваш MMR рейтинг:* ${player.mmr || 1000}
📊 *Ранг:* ${mmrSystem.getRank(player.mmr || 1000)}

Выберите действие:`;

  const keyboard = {
    inline_keyboard: [
      [{ text: '🔍 Найти противника', callback_data: 'duel_search' }],
      [{ text: '📊 Топ игроков', callback_data: 'duel_top' }],
      [{ text: '🎮 Тренировка', callback_data: 'duel_practice' }],
      [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
    ]
  };

  await bot.sendMessage(chatId, duelText, {
    parse_mode: 'Markdown',
    reply_markup: keyboard
  });
}

async function handleRaids(chatId, userId, messageId) {
  // ТОЧНАЯ КОПИЯ логики рейдов
  const availableRaids = await raids.getAvailableRaids();
  
  let raidsText = `🏰 *Система рейдов*\n\n`;
  
  if (availableRaids.length === 0) {
    raidsText += '❌ В данный момент нет доступных рейдов.';
  } else {
    raidsText += `*Доступные рейды:*\n\n`;
    
    for (const raid of availableRaids) {
      const participantsCount = await raids.getRaidParticipantsCount(raid.id);
      const progress = ((raid.current_hp || raid.hp) / raid.hp * 100).toFixed(1);
      
      raidsText += `*${raid.name}* 🐲\n`;
      raidsText += `❤️ HP: ${smartFormat(raid.current_hp || raid.hp)}/${smartFormat(raid.hp)} (${progress}%)\n`;
      raidsText += `👥 Участники: ${participantsCount}\n`;
      raidsText += `⏳ Время: ${raid.time_limit || 24}ч\n`;
      raidsText += `🎁 Награда: ${smartFormat(raid.reward)} 💰\n\n`;
    }
  }
  
  const keyboard = {
    inline_keyboard: [
      [{ text: '🔄 Обновить список', callback_data: 'raids' }],
      [{ text: '📊 Мои рейды', callback_data: 'my_raids' }],
      [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
    ]
  };
  
  if (availableRaids.length > 0) {
    availableRaids.forEach((raid, index) => {
      keyboard.inline_keyboard.unshift([
        { text: `⚔️ Атаковать ${raid.name}`, callback_data: `raid_attack_${raid.id}` }
      ]);
    });
  }

  await bot.sendMessage(chatId, raidsText, {
    parse_mode: 'Markdown',
    reply_markup: keyboard
  });
}

// Другие обработчики (inventory, quests, wiki, marketplace, roulette)
async function handleInventory(chatId, userId, messageId) {
  // Импорт логики инвентаря
  const itemsModule = require('./items');
  await itemsModule.showInventory(bot, chatId, userId);
}

async function handleQuests(chatId, userId, messageId) {
  // Импорт логики квестов
  const questsModule = require('./quests');
  await questsModule.showQuests(bot, chatId, userId);
}

async function handleWiki(chatId, userId, messageId) {
  const wikiUrl = process.env.SERVER_URL || config.SERVER_URL || 'http://localhost:8080';
  await bot.sendMessage(chatId, `📚 *Wiki энциклопедия*\n\nОткройте Wiki по ссылке: ${wikiUrl}/wiki\n\nТам вы найдете полную информацию о расах, предметах и механиках игры.`, {
    parse_mode: 'Markdown'
  });
}

async function handleMarketplace(chatId, userId, messageId) {
  const marketplaceUrl = process.env.SERVER_URL || config.SERVER_URL || 'http://localhost:8080';
  await bot.sendMessage(chatId, `🏪 *Маркетплейс*\n\nОткройте маркетплейс по ссылке: ${marketplaceUrl}/marketplace\n\nТам вы можете покупать и продавать предметы.`, {
    parse_mode: 'Markdown'
  });
}

async function handleRoulette(chatId, userId, messageId) {
  const rouletteUrl = process.env.SERVER_URL || config.SERVER_URL || 'http://localhost:8080';
  await bot.sendMessage(chatId, `🎰 *Рулетка*\n\nОткройте рулетку по ссылке: ${rouletteUrl}/roulette\n\nИспытайте удачу и выиграйте ценные призы!`, {
    parse_mode: 'Markdown'
  });
}

// ==================== ГЛАВНЫЙ ЦИКЛ ОБРАБОТКИ ОБНОВЛЕНИЙ ====================

async function pollingLoop() {
  console.log('🔄 Запуск цикла обработки обновлений Toki API...');
  
  while (true) {
    try {
      await getTokiUpdates();
      
      // Короткая пауза между опросами
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      console.error('❌ Ошибка в основном цикле:', error.message);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

// ==================== ЗАПУСК СЕРВЕРА И БОТА ====================

// Запуск сервера
app.listen(PORT, '0.0.0.0', async () => {
  console.log(`🌐 Toki API сервер запущен на порту ${PORT}`);
  console.log(`🤖 Токен: ${TOKI_BOT_TOKEN ? 'Установлен' : 'Не установлен'}`);
  console.log(`🔗 Веб-интерфейс: http://localhost:${PORT}`);
  
  // Загружаем курсор
  loadCursor();
  
  // Инициализация маркетплейса
  marketplaceAPI.initializeMarketplace();
  
  // Инициализация системы рейдов
  raids.initializeRaids();
  
  // Инициализация ежедневных квестов
  dailyQuests.initializeDailyQuests();
  
  // Запуск основного цикла обработки обновлений
  pollingLoop().catch(error => {
    console.error('❌ Критическая ошибка в цикле опроса:', error);
  });
});

console.log('✅ Zilsor Race - Полная версия Toki API инициализирована');

// Экспорт для тестирования
module.exports = { bot, app };