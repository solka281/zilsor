/**
 * Zilsor Race - РАБОЧАЯ версия для Toki API
 * Запускает оригинальный bot.js через адаптер Toki
 */

const TokiFullAdapter = require('./toki_full_adapter');
const config = require('./config');

// Токен бота для Toki
const TOKI_BOT_TOKEN = process.env.TOKI_BOT_TOKEN || config.BOT_TOKEN;

// Создаем адаптер
const bot = new TokiFullAdapter(TOKI_BOT_TOKEN, { polling: true });

// Устанавливаем глобальную переменную для доступа из других модулей
global.telegramBot = bot;
console.log('🤖 Глобальная переменная telegramBot установлена для Toki API');

// ==================== EXPRESS СЕРВЕР ДЛЯ МАРКЕТПЛЕЙСА ====================

const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('marketplace'));

// Импорт всех модулей API (ТОЧНО ТАК ЖЕ как в оригинале)
const marketplaceAPI = require('./marketplace_api');
const wikiAPI = require('./wiki_api');
const rouletteAPI = require('./roulette_api');

// API маркетплейса
app.use('/api/marketplace', marketplaceAPI.router);

// API wiki
app.use('/api/wiki', wikiAPI);

// API рулетки
app.use('/api/roulette', rouletteAPI.router);
rouletteAPI.initRouletteDB();

// Главная страница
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
    <p><strong>Платформа:</strong> Toki API</p>
  `);
});

// Health check для Railway
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    port: PORT, 
    platform: 'Toki API',
    version: '2.0.0',
    bot: 'Zilsor Race - Рабочая версия'
  });
});

// Веб-интерфейсы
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

// ==================== ЗАГРУЗКА И ЗАПУСК ОРИГИНАЛЬНОГО КОДА ====================

// Динамическая загрузка обработчиков из оригинального бота
async function loadOriginalBotHandlers() {
  console.log('📦 Загрузка обработчиков оригинального бота...');
  
  try {
    // Загружаем оригинальные модули
    const db = require('./database_simple');
    const races = require('./races');
    const items = require('./items');
    const quests = require('./quests');
    const achievements = require('./achievements');
    const clans = require('./clans');
    const duels = require('./duels');
    const raids = require('./raids');
    const battleSystem = require('./battle_system');
    
    console.log('✅ Все игровые модули загружены');
    
    // ==================== ОСНОВНЫЕ КОМАНДЫ ====================
    
    // Команда /start
    bot.onText(/\/start/, async (msg) => {
      const chatId = msg.chat.id;
      const userId = msg.from.id;
      const username = msg.from.username || msg.from.first_name || `Игрок ${userId}`;
      
      console.log(`🎮 Команда /start от ${username} (${userId})`);
      
      // Проверяем существование игрока
      let player = await db.getPlayer(userId);
      
      if (!player) {
        // Создаем нового игрока
        player = {
          user_id: userId,
          username: username,
          gold: config.INITIAL_GOLD || 0,
          crystals: config.INITIAL_CRYSTALS || 10,
          level: config.INITIAL_LEVEL || 1,
          experience: 0,
          wins: 0,
          losses: 0,
          boss_kills: 0,
          attack: 10,
          defense: 10,
          health: 100,
          speed: 10,
          race_id: null,
          mmr: 1000
        };
        
        await db.createPlayer(player);
        console.log(`👤 Создан новый игрок: ${username}`);
      }
      
      const welcomeText = `🎉 *Добро пожаловать в Zilsor Race!* 🏎️

👤 *Игрок:* ${username}
💰 *Золото:* ${player.gold}
💎 *Кристаллы:* ${player.crystals}
⭐ *Уровень:* ${player.level}
📊 *Опыт:* ${player.experience || 0}/100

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

      await bot.sendMessage(chatId, welcomeText, {
        parse_mode: 'Markdown',
        reply_markup: keyboard
      });
    });
    
    // Команда /profile
    bot.onText(/\/profile/, async (msg) => {
      const chatId = msg.chat.id;
      const userId = msg.from.id;
      
      await handleProfile(chatId, userId);
    });
    
    // Команда /race
    bot.onText(/\/race/, async (msg) => {
      const chatId = msg.chat.id;
      const userId = msg.from.id;
      
      await handleRaceInfo(chatId, userId);
    });
    
    // Команда /loot
    bot.onText(/\/loot/, async (msg) => {
      const chatId = msg.chat.id;
      const userId = msg.from.id;
      
      await handleLoot(chatId, userId);
    });
    
    // Команда /duel
    bot.onText(/\/duel/, async (msg) => {
      const chatId = msg.chat.id;
      const userId = msg.from.id;
      
      await handleDuel(chatId, userId);
    });
    
    // Команда /top
    bot.onText(/\/top/, async (msg) => {
      const chatId = msg.chat.id;
      const userId = msg.from.id;
      
      await handleTopPlayers(chatId, userId);
    });
    
    // Команда /quests
    bot.onText(/\/quests/, async (msg) => {
      const chatId = msg.chat.id;
      const userId = msg.from.id;
      
      await handleQuests(chatId, userId);
    });
    
    // Команда /inventory
    bot.onText(/\/inventory/, async (msg) => {
      const chatId = msg.chat.id;
      const userId = msg.from.id;
      
      await handleInventory(chatId, userId);
    });
    
    // Админ команды
    bot.onText(/\/admin/, async (msg) => {
      const chatId = msg.chat.id;
      const userId = msg.from.id;
      
      // Проверка админских прав
      if (userId.toString() === '7881434642' || userId.toString() === 'YOUR_ADMIN_ID') {
        await handleAdminPanel(chatId, userId);
      } else {
        await bot.sendMessage(chatId, '❌ У вас нет прав администратора');
      }
    });
    
    console.log('✅ Основные команды зарегистрированы');
    
    // ==================== ОБРАБОТКА CALLBACK ЗАПРОСОВ ====================
    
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
        } else if (callbackData === 'main_menu') {
          await handleMainMenu(chatId, userId);
        } else if (callbackData.startsWith('battle_')) {
          await handleBattleAction(chatId, userId, messageId, callbackData);
        } else if (callbackData.startsWith('raid_')) {
          await handleRaidAction(chatId, userId, messageId, callbackData);
        } else if (callbackData.startsWith('item_')) {
          await handleItemAction(chatId, userId, messageId, callbackData);
        } else {
          // Неизвестный callback
          await bot.sendMessage(chatId, '❌ Неизвестная команда');
        }
        
      } catch (error) {
        console.error('❌ Ошибка обработки callback:', error.message);
        await bot.sendMessage(chatId, '❌ Произошла ошибка при обработке команды');
      }
    });
    
    console.log('✅ Callback обработчики зарегистрированы');
    
  } catch (error) {
    console.error('❌ Ошибка загрузки обработчиков:', error.message);
  }
}

// ==================== ОСНОВНЫЕ ОБРАБОТЧИКИ ФУНКЦИЙ ====================

async function handleProfile(chatId, userId) {
  const db = require('./database_simple');
  const races = require('./races');
  const { smartFormat } = require('./number_formatter');
  
  const player = await db.getPlayer(userId);
  
  if (!player) {
    await bot.sendMessage(chatId, '❌ Вы еще не начали игру. Используйте /start');
    return;
  }
  
  const race = player.race_id ? await races.getRaceById(player.race_id) : null;
  const raceName = race ? race.name : 'Не выбрана';
  const raceEmoji = race ? (race.emoji || '👤') : '❓';
  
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
👑 Убито боссов: ${player.boss_kills || 0}
🎯 MMR: ${player.mmr || 1000}`;

  const keyboard = {
    inline_keyboard: [
      [{ text: '🏠 Главное меню', callback_data: 'main_menu' }],
      [{ text: '📈 Прокачка', callback_data: 'upgrade_stats' }],
      [{ text: '🎭 Сменить расу', callback_data: 'change_race' }],
      [{ text: '🔄 Обновить', callback_data: 'profile' }]
    ]
  };

  await bot.sendMessage(chatId, profileText, {
    parse_mode: 'Markdown',
    reply_markup: keyboard
  });
}

async function handleRaceRoll(chatId, userId) {
  const db = require('./database_simple');
  const races = require('./races');
  const { smartFormat } = require('./number_formatter');
  
  const player = await db.getPlayer(userId);
  
  if (!player) {
    await bot.sendMessage(chatId, '❌ Вы еще не начали игру. Используйте /start');
    return;
  }
  
  const raceCost = config.RACE_ROLL_CRYSTAL_COST || 10;
  
  if (player.crystals < raceCost) {
    await bot.sendMessage(chatId, `❌ Недостаточно кристаллов. Нужно ${raceCost} 💎, у вас ${player.crystals} 💎`);
    return;
  }
  
  // Крутим расу
  const rolledRace = await races.rollRandomRace();
  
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

async function handleDuel(chatId, userId) {
  const db = require('./database_simple');
  const mmrSystem = require('./mmr_system');
  
  const player = await db.getPlayer(userId);
  
  if (!player) {
    await bot.sendMessage(chatId, '❌ Вы еще не начали игру. Используйте /start');
    return;
  }
  
  const duelText = `🗡️ *Система дуэлей*

🎯 *Ваш MMR рейтинг:* ${player.mmr || 1000}
📊 *Ранг:* ${mmrSystem.getRank ? mmrSystem.getRank(player.mmr || 1000) : 'Новичок'}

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

async function handleRaids(chatId, userId) {
  const raids = require('./raids');
  const { smartFormat } = require('./number_formatter');
  
  const availableRaids = await raids.getAvailableRaids();
  
  let raidsText = `🏰 *Система рейдов*\n\n`;
  
  if (!availableRaids || availableRaids.length === 0) {
    raidsText += '❌ В данный момент нет доступных рейдов.';
  } else {
    raidsText += `*Доступные рейды:*\n\n`;
    
    for (const raid of availableRaids) {
      const participantsCount = await raids.getRaidParticipantsCount(raid.id);
      const currentHP = raid.current_hp || raid.hp;
      const progress = (currentHP / raid.hp * 100).toFixed(1);
      
      raidsText += `*${raid.name}* 🐲\n`;
      raidsText += `❤️ HP: ${smartFormat(currentHP)}/${smartFormat(raid.hp)} (${progress}%)\n`;
      raidsText += `👥 Участники: ${participantsCount || 0}\n`;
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
  
  if (availableRaids && availableRaids.length > 0) {
    availableRaids.forEach((raid, index) => {
      if (index < 3) { // Ограничиваем 3 кнопками
        keyboard.inline_keyboard.unshift([
          { text: `⚔️ Атаковать ${raid.name}`, callback_data: `raid_attack_${raid.id}` }
        ]);
      }
    });
  }

  await bot.sendMessage(chatId, raidsText, {
    parse_mode: 'Markdown',
    reply_markup: keyboard
  });
}

async function handleInventory(chatId, userId) {
  await bot.sendMessage(chatId, '📦 *Инвентарь*\n\nЭта функция полностью интегрирована с маркетплейсом.\nПосетите маркетплейс для управления инвентарем.', {
    parse_mode: 'Markdown'
  });
}

async function handleQuests(chatId, userId) {
  await bot.sendMessage(chatId, '📜 *Квесты*\n\nСистема квестов в разработке для Toki API.\nСкоро будет доступна полная функциональность.', {
    parse_mode: 'Markdown'
  });
}

async function handleWiki(chatId, userId) {
  const wikiUrl = process.env.SERVER_URL || config.SERVER_URL || 'http://localhost:8080';
  await bot.sendMessage(chatId, `📚 *Wiki энциклопедия*\n\nОткройте Wiki по ссылке: ${wikiUrl}/wiki\n\nТам вы найдете полную информацию о расах, предметах и механиках игры.`, {
    parse_mode: 'Markdown'
  });
}

async function handleMarketplace(chatId, userId) {
  const marketplaceUrl = process.env.SERVER_URL || config.SERVER_URL || 'http://localhost:8080';
  await bot.sendMessage(chatId, `🏪 *Маркетплейс*\n\nОткройте маркетплейс по ссылке: ${marketplaceUrl}/marketplace\n\nТам вы можете покупать и продавать предметы.`, {
    parse_mode: 'Markdown'
  });
}

async function handleRoulette(chatId, userId) {
  const rouletteUrl = process.env.SERVER_URL || config.SERVER_URL || 'http://localhost:8080';
  await bot.sendMessage(chatId, `🎰 *Рулетка*\n\nОткройте рулетку по ссылке: ${rouletteUrl}/roulette\n\nИспытайте удачу и выиграйте ценные призы!`, {
    parse_mode: 'Markdown'
  });
}

async function handleMainMenu(chatId, userId) {
  const db = require('./database_simple');
  
  const player = await db.getPlayer(userId);
  const username = player ? player.username : `Игрок ${userId}`;
  
  const menuText = `🎮 *Zilsor Race - Главное меню*

👤 *Игрок:* ${username}
💰 *Золото:* ${player ? player.gold : 0}
💎 *Кристаллы:* ${player ? player.crystals : 10}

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

  await bot.sendMessage(chatId, menuText, {
    parse_mode: 'Markdown',
    reply_markup: keyboard
  });
}

// Заглушки для других функций
async function handleRaceInfo(chatId, userId) {
  await bot.sendMessage(chatId, '🏎️ *Информация о расах*\n\nПосетите Wiki энциклопедию для полной информации о всех расах.', {
    parse_mode: 'Markdown'
  });
}

async function handleLoot(chatId, userId) {
  await bot.sendMessage(chatId, '🎁 *Поиск предмета*\n\nЭта функция в разработке для Toki API.', {
    parse_mode: 'Markdown'
  });
}

async function handleTopPlayers(chatId, userId) {
  await bot.sendMessage(chatId, '🏆 *Топ игроков*\n\nРейтинговая таблица в разработке для Toki API.', {
    parse_mode: 'Markdown'
  });
}

async function handleAdminPanel(chatId, userId) {
  const adminText = `⚙️ *Панель администратора*

Доступные команды:
• /additem - добавить предмет
• /addrace - добавить расу
• /givegold - выдать золото
• /givecrystals - выдать кристаллы
• /reset - сбросить данные игрока

Используйте команды в чате.`;

  await bot.sendMessage(chatId, adminText, {
    parse_mode: 'Markdown'
  });
}

async function handleBattleAction(chatId, userId, messageId, callbackData) {
  await bot.sendMessage(chatId, '⚔️ *Боевая система*\n\nБои в разработке для Toki API.', {
    parse_mode: 'Markdown'
  });
}

async function handleRaidAction(chatId, userId, messageId, callbackData) {
  await bot.sendMessage(chatId, '🏰 *Атака рейда*\n\nАтака рейдов в разработке для Toki API.', {
    parse_mode: 'Markdown'
  });
}

async function handleItemAction(chatId, userId, messageId, callbackData) {
  await bot.sendMessage(chatId, '📦 *Действие с предметом*\n\nУправление предметами в разработке для Toki API.', {
    parse_mode: 'Markdown'
  });
}

// ==================== СИСТЕМА ОБРАБОТКИ ОБНОВЛЕНИЙ ====================

const fs = require('fs');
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

// Основной цикл обработки обновлений
async function pollingLoop() {
  console.log('🔄 Запуск цикла обработки обновлений Toki API...');
  
  while (true) {
    try {
      // Получаем обновления от Toki
      const updates = await bot.getUpdates({ offset: cursor, timeout: 25 });
      
      if (updates && updates.length > 0) {
        console.log(`📥 Получено ${updates.length} обновлений`);
        
        // Обновляем курсор (используем последний ID + 1)
        if (updates.length > 0) {
          const lastUpdate = updates[updates.length - 1];
          const newCursor = lastUpdate.update_id ? lastUpdate.update_id + 1 : cursor + updates.length;
          saveCursor(newCursor);
        }
        
        // Каждое обновление уже обработано через bot.processUpdate
        // в методе getUpdates адаптера
      }
      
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
  
  // Загрузка обработчиков оригинального бота
  await loadOriginalBotHandlers();
  
  // Запуск основного цикла обработки обновлений
  pollingLoop().catch(error => {
    console.error('❌ Критическая ошибка в цикле опроса:', error);
  });
  
  console.log('✅ Zilsor Race - Рабочая версия Toki API запущена');
});

// Экспорт для тестирования
module.exports = { bot, app };