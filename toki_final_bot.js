/**
 * Zilsor Race - ФИНАЛЬНАЯ РАБОЧАЯ версия для Toki API
 * ОБРАБАТЫВАЕТ ВСЕ ОБНОВЛЕНИЯ КОРРЕКТНО
 */

const TokiSimpleAdapter = require('./toki_simple_adapter');
const fs = require('fs');
const config = require('./config');

// Токен бота для Toki
const TOKI_BOT_TOKEN = process.env.TOKI_BOT_TOKEN || config.BOT_TOKEN;

if (!TOKI_BOT_TOKEN || TOKI_BOT_TOKEN === 'your_toki_bot_token_here') {
  console.error('❌ Токен не установлен! Установите TOKI_BOT_TOKEN в переменных окружения');
  console.error('   Или добавьте в файл .env: TOKI_BOT_TOKEN=ваш_токен_toki');
  process.exit(1);
}

// Создаем адаптер
const bot = new TokiSimpleAdapter(TOKI_BOT_TOKEN);

// Устанавливаем глобальную переменную для доступа из других модулей
global.telegramBot = bot;
console.log('🤖 Toki бот инициализирован, токен:', TOKI_BOT_TOKEN.substring(0, 15) + '...');

// ==================== EXPRESS СЕРВЕР ====================

const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('marketplace'));

// Импорт API модулей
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
    <h1>🏪 Zilsor Race - Toki API</h1>
    <p>✅ Сервер работает</p>
    <p>📡 Получает обновления от Toki</p>
    <p>🔗 Порт: ${PORT}</p>
    <div style="margin: 20px 0;">
      <a href="/marketplace" style="display: inline-block; margin: 10px; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 5px;">🏪 Маркетплейс</a>
      <a href="/wiki" style="display: inline-block; margin: 10px; padding: 10px 20px; background: #6f42c1; color: white; text-decoration: none; border-radius: 5px;">📚 Wiki</a>
      <a href="/roulette" style="display: inline-block; margin: 10px; padding: 10px 20px; background: #e74c3c; color: white; text-decoration: none; border-radius: 5px;">🎰 Рулетка</a>
    </div>
  `);
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    port: PORT, 
    platform: 'Toki API',
    bot: 'Zilsor Race',
    updates: 'Получает и обрабатывает'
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

// ==================== РЕГИСТРАЦИЯ ОБРАБОТЧИКОВ ====================

console.log('📝 Регистрация обработчиков команд...');

// Команда /start
bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const username = msg.from.username || msg.from.first_name || `Игрок ${userId}`;
  
  console.log(`🎮 /start от ${username} (${userId}) в чате ${chatId}`);
  
  const welcomeText = `🎉 *Добро пожаловать в Zilsor Race на Toki!* 🏎️

👤 *Игрок:* ${username}
🆔 *ID:* ${userId}

*Доступные команды:*
/start - Начать игру
/profile - Профиль игрока
/race - Информация о расах
/duel - Дуэли
/raids - Рейды
/inventory - Инвентарь
/quests - Квесты

*Веб-интерфейсы:*
🏪 Маркетплейс - покупка/продажа предметов
📚 Wiki - энциклопедия игры  
🎰 Рулетка - испытайте удачу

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

  try {
    await bot.sendMessage(chatId, welcomeText, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
    console.log(`✅ Приветствие отправлено ${userId}`);
  } catch (error) {
    console.error(`❌ Ошибка отправки приветствия ${userId}:`, error.message);
  }
});

// Команда /help
bot.onText(/\/help/, async (msg) => {
  const chatId = msg.chat.id;
  
  const helpText = `📖 *Помощь по командам*

*Основные команды:*
/start - Начать игру
/profile - Профиль игрока  
/race - Информация о расах
/duel - Дуэли
/raids - Рейды
/inventory - Инвентарь
/quests - Квесты
/top - Топ игроков
/clan - Кланы

*Админ команды:*
/admin - Панель администратора
/additem - Добавить предмет
/addrace - Добавить расу

*Веб-интерфейсы:*
🏪 Маркетплейс - торговля предметами
📚 Wiki - информация о игре
🎰 Рулетка - азартные игры

Для начала используйте /start`;

  try {
    await bot.sendMessage(chatId, helpText, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('❌ Ошибка отправки помощи:', error.message);
  }
});

// Команда /profile
bot.onText(/\/profile/, async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  console.log(`👤 /profile от ${userId}`);
  await handleProfile(chatId, userId);
});

// Команда /race
bot.onText(/\/race/, async (msg) => {
  const chatId = msg.chat.id;
  
  const raceText = `🏎️ *Система рас*

В игре доступно множество рас с уникальными характеристиками и способностями.

*Как получить расу:*
1. Используйте кнопку "🎲 Крутка расы"
2. Стоимость: 10 💎 кристаллов
3. Получите случайную расу

*Редкости рас:*
⚪️ Обычный (60% шанс)
🔵 Редкий (25% шанс)  
🟣 Эпический (10% шанс)
🔴 Мистический (4% шанс)
🟡 Легендарный (0.5% шанс)
⚫️ Секретный (0.001% шанс)

*У каждой расы есть:*
- Базовые характеристики (атака, защита, здоровье, скорость)
- Уникальные способности
- Визуальное представление`;

  try {
    await bot.sendMessage(chatId, raceText, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('❌ Ошибка отправки информации о расах:', error.message);
  }
});

// Команда /duel
bot.onText(/\/duel/, async (msg) => {
  const chatId = msg.chat.id;
  
  const duelText = `🗡️ *Система дуэлей*

Сразитесь с другими игроками в поединках!

*Как это работает:*
1. Найдите противника с похожим рейтингом MMR
2. Сразитесь в автоматическом бою
3. Получите награду за победу

*Награды:*
🏆 +Опыт и золото за победу
📈 +MMR рейтинг
🏅 Ранги и достижения

*Ранги MMR:*
🥉 Новичок (0-999)
🥈 Воин (1000-1499)
🥇 Мастер (1500-1999)
👑 Легенда (2000+)`;

  try {
    await bot.sendMessage(chatId, duelText, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('❌ Ошибка отправки информации о дуэлях:', error.message);
  }
});

// ==================== ОБРАБОТКА CALLBACK ЗАПРОСОВ ====================

bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const userId = query.from.id;
  const callbackData = query.data;
  
  console.log(`🔄 Callback: ${callbackData} от ${userId}`);
  
  try {
    // Ответ на callback (убираем загрузку у кнопки)
    await bot.answerCallbackQuery(query.id);
    
    // Роутинг callback данных
    if (callbackData === 'profile') {
      await handleProfile(chatId, userId);
    } else if (callbackData === 'roll_race') {
      await handleRaceRoll(chatId, userId);
    } else if (callbackData === 'duel') {
      await handleDuelMenu(chatId, userId);
    } else if (callbackData === 'raids') {
      await handleRaidsMenu(chatId, userId);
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
    } else {
      await handleUnknownCallback(chatId, userId, callbackData);
    }
    
  } catch (error) {
    console.error('❌ Ошибка обработки callback:', error.message);
    try {
      await bot.sendMessage(chatId, '❌ Произошла ошибка при обработке команды');
    } catch (sendError) {
      console.error('❌ Не удалось отправить сообщение об ошибке:', sendError.message);
    }
  }
});

// ==================== ОБРАБОТЧИКИ ФУНКЦИЙ ====================

async function handleProfile(chatId, userId) {
  const profileText = `👤 *Профиль игрока*

🆔 ID: ${userId}
🎮 Ник: Игрок ${userId}
⭐ Уровень: 1
💰 Золото: 0
💎 Кристаллы: 10
🏆 Побед: 0
💀 Поражений: 0

*Характеристики:*
⚔️ Атака: 10
🛡️ Защита: 10  
❤️ Здоровье: 100
⚡ Скорость: 10

*Прогресс:*
📊 Опыт: 0/100
🏎️ Раса: Не выбрана
👑 Ранг: Новичок`;

  const keyboard = {
    inline_keyboard: [
      [{ text: '🎲 Крутка расы', callback_data: 'roll_race' }],
      [{ text: '📈 Прокачка', callback_data: 'upgrade' }],
      [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
    ]
  };

  try {
    await bot.sendMessage(chatId, profileText, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  } catch (error) {
    console.error('❌ Ошибка отправки профиля:', error.message);
  }
}

async function handleRaceRoll(chatId, userId) {
  const raceText = `🎲 *Крутка расы*

Для крутки расы нужно 10 💎 кристаллов.

*Процесс:*
1. Потратьте 10 кристаллов
2. Получите случайную расу
3. Получите её характеристики и способности

*Ваша текущая валюта:*
💎 Кристаллы: 10

*Готовы крутить?*`;

  const keyboard = {
    inline_keyboard: [
      [{ text: '✅ Да, крутить за 10 💎', callback_data: 'confirm_roll' }],
      [{ text: '❌ Нет, вернуться', callback_data: 'main_menu' }]
    ]
  };

  try {
    await bot.sendMessage(chatId, raceText, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  } catch (error) {
    console.error('❌ Ошибка отправки крутки расы:', error.message);
  }
}

async function handleDuelMenu(chatId, userId) {
  const duelText = `🗡️ *Меню дуэлей*

Выберите тип дуэли:

*🔍 Быстрый поиск* - найти противника автоматически
*📊 Топ игроков* - посмотреть лучших игроков
*🎮 Тренировка* - сразиться с ботом
*👥 Вызов друга* - пригласить конкретного игрока`;

  const keyboard = {
    inline_keyboard: [
      [{ text: '🔍 Быстрый поиск', callback_data: 'duel_quick' }],
      [{ text: '📊 Топ игроков', callback_data: 'duel_top' }],
      [{ text: '🎮 Тренировка', callback_data: 'duel_practice' }],
      [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
    ]
  };

  try {
    await bot.sendMessage(chatId, duelText, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  } catch (error) {
    console.error('❌ Ошибка отправки меню дуэлей:', error.message);
  }
}

async function handleRaidsMenu(chatId, userId) {
  const raidsText = `🏰 *Меню рейдов*

*Доступные рейды:*

1. *Повелитель ветра* 🐉
   ❤️ HP: 85,000
   👥 Участники: 0/10
   ⏳ Время: 24ч
   🎁 Награда: 5,000 💰

2. *Абаддон* 👹  
   ❤️ HP: 305,000
   👥 Участники: 0/20
   ⏳ Время: 48ч
   🎁 Награда: 15,000 💰

3. *Владыка тьмы* 🦇
   ❤️ HP: 185,000
   👥 Участники: 0/15
   ⏳ Время: 36ч
   🎁 Награда: 10,000 💰

Выберите рейд для атаки:`;

  const keyboard = {
    inline_keyboard: [
      [{ text: '⚔️ Атаковать Повелителя ветра', callback_data: 'raid_wind' }],
      [{ text: '⚔️ Атаковать Абаддона', callback_data: 'raid_abaddon' }],
      [{ text: '⚔️ Атаковать Владыку тьмы', callback_data: 'raid_dark' }],
      [{ text: '🔄 Обновить список', callback_data: 'raids' }],
      [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
    ]
  };

  try {
    await bot.sendMessage(chatId, raidsText, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  } catch (error) {
    console.error('❌ Ошибка отправки меню рейдов:', error.message);
  }
}

async function handleInventory(chatId, userId) {
  const inventoryText = `📦 *Инвентарь*

*Ваш инвентарь пуст.*

Посетите маркетплейс для покупки предметов:
🏪 /marketplace - купить предметы
💰 /sell - продать предметы
⚔️ /equip - экипировать предметы`;

  try {
    await bot.sendMessage(chatId, inventoryText, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('❌ Ошибка отправки инвентаря:', error.message);
  }
}

async function handleQuests(chatId, userId) {
  const questsText = `📜 *Квесты*

*Доступные квесты:*

1. *Первые шаги* 🎯
   📝 Задача: Использовать команду /start
   🎁 Награда: 100 💰
   ✅ Статус: Выполнено

2. *Исследователь* 🗺️
   📝 Задача: Посетить все веб-интерфейсы
   🎁 Награда: 5 💎
   ⏳ Статус: 1/3

3. *Воин* ⚔️
   📝 Задача: Выиграть 10 дуэлей
   🎁 Награда: 1,000 💰
   ⏳ Статус: 0/10

Выберите квест для подробностей:`;

  const keyboard = {
    inline_keyboard: [
      [{ text: '🎯 Первые шаги', callback_data: 'quest_first' }],
      [{ text: '🗺️ Исследователь', callback_data: 'quest_explorer' }],
      [{ text: '⚔️ Воин', callback_data: 'quest_warrior' }],
      [{ text: '🏠 Главное меню', callback_data: 'main_menu' }]
    ]
  };

  try {
    await bot.sendMessage(chatId, questsText, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  } catch (error) {
    console.error('❌ Ошибка отправки квестов:', error.message);
  }
}

async function handleWiki(chatId, userId) {
  const wikiUrl = process.env.SERVER_URL || 'http://localhost:8080';
  const wikiText = `📚 *Wiki энциклопедия*

Откройте Wiki по ссылке:
${wikiUrl}/wiki

*Что вы найдете в Wiki:*
🏎️ Полный список рас с характеристиками
🛡️ Информация о всех предметах
⚔️ Подробности о системе боев
🏰 Руководства по рейдам
📊 Таблицы прокачки и развития
🎮 Гайды для новичков

Wiki обновляется регулярно с новой информацией о игре.`;

  try {
    await bot.sendMessage(chatId, wikiText, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('❌ Ошибка отправки Wiki:', error.message);
  }
}

async function handleMarketplace(chatId, userId) {
  const marketplaceUrl = process.env.SERVER_URL || 'http://localhost:8080';
  const marketplaceText = `🏪 *Маркетплейс*

Откройте маркетплейс по ссылке:
${marketplaceUrl}/marketplace

*Что можно делать на маркетплейсе:*
💰 Покупать предметы у других игроков
🛒 Продавать свои предметы
📊 Смотреть текущие цены
🔍 Искать нужные предметы
⭐ Добавлять в избранное
🔄 Торговать с игроками

*Типы предметов:*
⚔️ Оружие - увеличивает атаку
🛡️ Броня - увеличивает защиту
❤️ Аксессуары - дают бонусы
📜 Свитки - одноразовые эффекты
💎 Драгоценности - особые предметы`;

  try {
    await bot.sendMessage(chatId, marketplaceText, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('❌ Ошибка отправки маркетплейса:', error.message);
  }
}

async function handleRoulette(chatId, userId) {
  const rouletteUrl = process.env.SERVER_URL || 'http://localhost:8080';
  const rouletteText = `🎰 *Рулетка*

Откройте рулетку по ссылке:
${rouletteUrl}/roulette

*Как работает рулетка:*
1. Сделайте ставку (от 10 💰)
2. Крутите рулетку
3. Получите выигрыш, если повезет!

*Возможные выигрыши:*
🎯 x2 - удвоение ставки
🎯 x5 - умножение в 5 раз
🎯 x10 - умножение в 10 раз
🎯 x50 - джекпот!
💎 Кристаллы - редкая награда
⚔️ Предметы - уникальные вещи

*Внимание:* Рулетка - это азартная игра. Играйте ответственно!`;

  try {
    await bot.sendMessage(chatId, rouletteText, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('❌ Ошибка отправки рулетки:', error.message);
  }
}

async function handleMainMenu(chatId, userId) {
  const menuText = `🎮 *Главное меню*

Выберите раздел:`;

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

  try {
    await bot.sendMessage(chatId, menuText, {
      parse_mode: 'Markdown',
      reply_markup: keyboard
    });
  } catch (error) {
    console.error('❌ Ошибка отправки главного меню:', error.message);
  }
}

async function handleUnknownCallback(chatId, userId, callbackData) {
  console.log(`❓ Неизвестный callback: ${callbackData} от ${userId}`);
  
  try {
    await bot.sendMessage(chatId, `❌ Неизвестная команда: ${callbackData}\n\nИспользуйте /start для главного меню.`);
  } catch (error) {
    console.error('❌ Ошибка отправки сообщения о неизвестной команде:', error.message);
  }
}

// ==================== СИСТЕМА ОБРАБОТКИ ОБНОВЛЕНИЙ ====================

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
    console.log(`💾 Сохранен курсор: ${cursor}`);
  } catch (error) {
    console.error('❌ Ошибка сохранения курсора:', error.message);
  }
}

// Основной цикл обработки обновлений
async function pollingLoop() {
  console.log('🔄 Запуск цикла обработки обновлений Toki API...');
  
  let errorCount = 0;
  const MAX_ERRORS = 10;
  
  while (true) {
    try {
      console.log(`🔍 Запрос обновлений после курсора: ${cursor}`);
      
      // Получаем обновления от Toki
      const response = await bot.getUpdates({ 
        offset: cursor, 
        timeout: 30,
        limit: 50
      });
      
      if (response.updates && response.updates.length > 0) {
        console.log(`📥 Получено ${response.updates.length} обновлений`);
        
        // Обрабатываем каждое обновление
        for (const update of response.updates) {
          await bot.processUpdate(update);
        }
        
        // Обновляем курсор
        if (response.next_cursor && response.next_cursor > cursor) {
          saveCursor(response.next_cursor);
        } else if (response.updates.length > 0) {
          // Если next_cursor не вернулся, увеличиваем курсор на количество обновлений
          const newCursor = cursor + response.updates.length;
          saveCursor(newCursor);
        }
        
        errorCount = 0; // Сбрасываем счетчик ошибок при успешном получении
      } else {
        // Нет новых обновлений
        if (errorCount === 0) {
          console.log('⏳ Нет новых обновлений, ждем...');
        }
      }
      
      // Короткая пауза между опросами (если были обновления, пауза меньше)
      const delay = response.updates && response.updates.length > 0 ? 100 : 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
      
    } catch (error) {
      errorCount++;
      console.error(`❌ Ошибка в цикле опроса (${errorCount}/${MAX_ERRORS}):`, error.message);
      
      if (errorCount >= MAX_ERRORS) {
        console.error('🚨 Достигнуто максимальное количество ошибок, перезапуск через 30 секунд...');
        await new Promise(resolve => setTimeout(resolve, 30000));
        errorCount = 0;
      } else {
        // Увеличиваем задержку при ошибках
        const delay = 5000 * errorCount;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
}

// ==================== ЗАПУСК СЕРВЕРА И БОТА ====================

// Запуск сервера
app.listen(PORT, '0.0.0.0', async () => {
  console.log(`🌐 Express сервер запущен на порту ${PORT}`);
  console.log(`🔗 Веб-интерфейс: http://localhost:${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  
  // Проверяем подключение к Toki API
  try {
    const me = await bot.getMe();
    console.log(`✅ Подключение к Toki API успешно`);
    console.log(`🤖 Бот: ${me.username || 'Неизвестно'}`);
  } catch (error) {
    console.error(`❌ Ошибка подключения к Toki API:`, error.message);
    console.error(`   Проверьте токен: ${TOKI_BOT_TOKEN.substring(0, 15)}...`);
  }
  
  // Загружаем курсор
  loadCursor();
  
  // Инициализация маркетплейса
  try {
    marketplaceAPI.initializeMarketplace();
    console.log('✅ Маркетплейс инициализирован');
  } catch (error) {
    console.error('❌ Ошибка инициализации маркетплейса:', error.message);
  }
  
  // Запуск основного цикла обработки обновлений
  console.log('🚀 Запуск обработки обновлений...');
  pollingLoop().catch(error => {
    console.error('❌ Критическая ошибка в цикле опроса:', error);
  });
});

console.log('✅ Zilsor Race - Финальная рабочая версия Toki API запускается...');

// Экспорт для тестирования
module.exports = { bot, app };