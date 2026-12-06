#!/usr/bin/env node

import { Bot } from 'toki-api';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Константы
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Проверка токена
const TOKI_BOT_TOKEN = process.env.TOKI_BOT_TOKEN;
if (!TOKI_BOT_TOKEN) {
  console.error('❌ TOKI_BOT_TOKEN не установлен в переменных окружения');
  console.error('💡 Добавьте в .env файл: TOKI_BOT_TOKEN=ваш_токен');
  process.exit(1);
}

// Инициализация бота Toki
const bot = new Bot(TOKI_BOT_TOKEN);

// Файл для хранения курсора обновлений
const CURSOR_FILE = path.join(__dirname, '.toki-cursor');

/**
 * Загружает сохраненный курсор обновлений
 */
function loadCursor() {
  try {
    if (fs.existsSync(CURSOR_FILE)) {
      const cursor = fs.readFileSync(CURSOR_FILE, 'utf8').trim();
      console.log(`📂 Загружен курсор: ${cursor || 'нет'}`);
      return cursor || null;
    }
  } catch (error) {
    console.log('Ошибка загрузки курсора:', error.message);
  }
  return null;
}

/**
 * Сохраняет курсор обновлений
 */
function saveCursor(cursor) {
  try {
    fs.writeFileSync(CURSOR_FILE, cursor);
    console.log(`📝 Сохранен курсор: ${cursor}`);
  } catch (error) {
    console.log('Ошибка сохранения курсора:', error.message);
  }
}

/**
 * Отправка сообщения с обработкой ошибок
 */
async function sendMessage(chatId, text, options = {}) {
  try {
    const response = await bot.sendMessage({
      chat_id: chatId,
      text: text,
      ...options
    });
    return response;
  } catch (error) {
    console.error('Ошибка отправки сообщения:', error.message);
    return null;
  }
}

/**
 * Основное меню бота
 */
function showMainMenu(chatId, username) {
  const menuText = `🎮 *Добро пожаловать в Zilsor Race, ${username || 'игрок'}!*\n\n` +
    `🏆 _Игровой бот с системой рас, боёв, квестов и кланов_\n\n` +
    `*Основные команды:*\n` +
    `⚔️ /profile - Ваш профиль и характеристики\n` +
    `🎲 /roll - Крутка новой расы (стоимость: 10 кристаллов)\n` +
    `🏹 /quests - Активные квесты\n` +
    `🏆 /achievements - Достижения\n` +
    `⚔️ /duel [@username] - Дуэль с игроком\n` +
    `👥 /clan - Управление кланом\n` +
    `📦 /inventory - Инвентарь\n` +
    `💎 /shop - Магазин кристаллов\n` +
    `🏪 /marketplace - Рынок предметов\n` +
    `📚 /wiki - Wiki энциклопедия\n` +
    `🎰 /roulette - Игровая рулетка\n\n` +
    `*Дополнительные команды:*\n` +
    `🔍 /help - Полный список команд\n` +
    `📊 /leaderboard - Топ игроков\n` +
    `🐉 /bosses - Боссы\n` +
    `🎁 /daily - Ежедневная награда\n` +
    `⚙️ /settings - Настройки`;

  const menuKeyboard = {
    reply_markup: {
      inline_keyboard: [
        [{ text: '👤 Профиль', callback_data: 'profile' }],
        [{ text: '🎲 Крутка расы', callback_data: 'roll_race' }],
        [{ text: '🏹 Квесты', callback_data: 'quests' }],
        [{ text: '⚔️ Дуэль', callback_data: 'duel_menu' }],
        [{ text: '📦 Инвентарь', callback_data: 'inventory' }],
        [{ text: '🏪 Маркетплейс', callback_data: 'marketplace' }],
        [{ text: '📚 Wiki', callback_data: 'wiki' }],
        [{ text: '🎰 Рулетка', callback_data: 'roulette' }]
      ]
    }
  };

  return sendMessage(chatId, menuText, menuKeyboard);
}

/**
 * Обработчик команды /start
 */
async function handleStart(update) {
  const chatId = update.message.chat.id;
  const username = update.message.from.username;
  const userId = update.message.from.id;

  console.log(`🚀 Новый пользователь: ${username} (ID: ${userId})`);

  // Приветственное сообщение
  await sendMessage(chatId, 
    `👋 Привет, ${username || 'игрок'}! Добро пожаловать в Zilsor Race!\n\n` +
    `🎮 *Zilsor Race* - это игровой бот с системой рас, боёв, квестов и кланов.\n\n` +
    `✨ Особенности игры:\n` +
    `• 🎲 Крутка и выбор уникальных рас с особыми способностями\n` +
    `• ⚔️ Дуэли и PvP сражения с другими игроками\n` +
    `• 🏹 Квесты и задания для получения наград\n` +
    `• 🏆 Достижения и система прогресса\n` +
    `• 👥 Кланы и гильдии с совместными рейдами\n` +
    `• 📦 Инвентарь и предметы\n` +
    `• 🏪 Маркетплейс для торговли\n\n` +
    `🚀 Запускаю главное меню...`
  );

  // Показываем главное меню
  await showMainMenu(chatId, username);
}

/**
 * Обработчик команды /help
 */
async function handleHelp(update) {
  const chatId = update.message.chat.id;
  
  const helpText = `📚 *Список всех команд Zilsor Race*\n\n` +
    `*Основные команды:*\n` +
    `/start - Главное меню\n` +
    `/profile - Ваш профиль и характеристики\n` +
    `/roll - Крутка новой расы (10 кристаллов)\n` +
    `/quests - Активные квесты\n` +
    `/achievements - Достижения\n` +
    `/duel [@username] - Дуэль с игроком\n` +
    `/clan - Управление кланом\n` +
    `/inventory - Инвентарь\n` +
    `/shop - Магазин кристаллов\n` +
    `/marketplace - Рынок предметов\n` +
    `/wiki - Wiki энциклопедия\n` +
    `/roulette - Игровая рулетка\n\n` +
    `*Боевая система:*\n` +
    `/battle [@username] - Начать битву\n` +
    `/arena - Арена для боёв\n` +
    `/bosses - Боссы\n` +
    `/raid - Рейды\n` +
    `/monsters - Монстры\n\n` +
    `*Экономика и торговля:*\n` +
    `/market - Маркетплейс\n` +
    `/trade [@username] - Торговля с игроком\n` +
    `/sell [item_id] - Продать предмет\n` +
    `/buy [item_id] - Купить предмет\n` +
    `/auction - Аукцион\n\n` +
    `*Дополнительно:*\n` +
    `/help - Эта справка\n` +
    `/leaderboard - Топ игроков\n` +
    `/daily - Ежедневная награда\n` +
    `/settings - Настройки\n` +
    `/stats - Статистика сервера\n` +
    `/support - Поддержка\n\n` +
    `🎮 *Для начала игры используйте /start*`;

  return sendMessage(chatId, helpText);
}

/**
 * Обработчик callback-запросов
 */
async function handleCallback(update) {
  const chatId = update.callback_query.message.chat.id;
  const callbackData = update.callback_query.data;
  const messageId = update.callback_query.message.message_id;

  console.log(`🔄 Callback: ${callbackData} от ${chatId}`);

  try {
    // Ответ на callback сразу
    await bot.answerCallbackQuery(update.callback_query.id);

    switch (callbackData) {
      case 'profile':
        await sendMessage(chatId, `👤 *Профиль игрока*\n\n` +
          `🆔 ID: ${update.callback_query.from.id}\n` +
          `👤 Имя: ${update.callback_query.from.username || 'не установлено'}\n` +
          `🏆 Уровень: 1\n` +
          `💰 Золото: 0\n` +
          `💎 Кристаллы: 10\n` +
          `🎲 Раса: Не выбрана\n\n` +
          `⚔️ Чтобы выбрать расу, нажмите "Крутка расы"`);
        break;

      case 'roll_race':
        await sendMessage(chatId, `🎲 *Крутка расы*\n\n` +
          `Для крутки расы требуется 10 кристаллов.\n` +
          `У вас есть 10 кристаллов.\n\n` +
          `Доступные расы:\n` +
          `• Человек ⚪️ (Обычный)\n` +
          `• Эльф 🔵 (Редкий)\n` +
          `• Дварф 🟣 (Эпический)\n` +
          `• Орк 🔴 (Мистический)\n` +
          `• Дракон 🟡 (Легендарный)\n\n` +
          `🔮 _Используйте команду /roll для крутки_`);
        break;

      case 'quests':
        await sendMessage(chatId, `🏹 *Активные квесты*\n\n` +
          `1. Начать игру - 10 кристаллов\n` +
          `2. Пройти обучение - 50 золота\n` +
          `3. Выиграть первую дуэль - 20 кристаллов\n\n` +
          `👑 Ежедневные квесты обновляются в 00:00`);
        break;

      case 'inventory':
        await sendMessage(chatId, `📦 *Ваш инвентарь*\n\n` +
          `🧪 Зелья: 0\n` +
          `⚔️ Оружие: 0\n` +
          `🛡️ Броня: 0\n` +
          `💍 Аксессуары: 0\n` +
          `📜 Свитки: 0\n\n` +
          `🛒 Купить предметы: /shop\n` +
          `🏪 Продать предметы: /marketplace`);
        break;

      case 'marketplace':
        await sendMessage(chatId, `🏪 *Маркетплейс*\n\n` +
          `Торговая площадка для игроков.\n` +
          `Доступно 0 предметов на продаже.\n\n` +
          `📊 Статистика:\n` +
          `• Продавцов: 0\n` +
          `• Покупок: 0\n` +
          `• Объем торгов: 0 золота\n\n` +
          `🌐 Веб-версия: ${process.env.SERVER_URL || 'http://localhost:8080'}/marketplace`);
        break;

      default:
        await sendMessage(chatId, `ℹ️ Команда "${callbackData}" в разработке.`);
    }
  } catch (error) {
    console.error('Ошибка обработки callback:', error.message);
  }
}

/**
 * Обработчик текстовых сообщений
 */
async function handleMessage(update) {
  const message = update.message;
  const text = message.text;
  const chatId = message.chat.id;

  console.log(`💬 Сообщение от ${chatId}: ${text}`);

  if (!text) return;

  // Обработка команд
  if (text.startsWith('/')) {
    const command = text.split(' ')[0].toLowerCase();

    switch (command) {
      case '/start':
        await handleStart(update);
        break;

      case '/help':
        await handleHelp(update);
        break;

      case '/profile':
        await sendMessage(chatId, `👤 *Профиль*\n\n` +
          `🆔 ID: ${message.from.id}\n` +
          `👤 Имя: ${message.from.username || 'не установлено'}\n` +
          `🏆 Уровень: 1\n` +
          `💰 Золото: 0\n` +
          `💎 Кристаллы: 10\n` +
          `🎲 Раса: Не выбрана\n\n` +
          `⚔️ Используйте /roll для выбора расы`);
        break;

      case '/roll':
        await sendMessage(chatId, `🎲 *Крутка расы*\n\n` +
          `Для крутки расы требуется 10 кристаллов.\n` +
          `У вас есть 10 кристаллов.\n\n` +
          `🎰 Выпала раса: *Человек* ⚪️\n\n` +
          `✨ Характеристики:\n` +
          `⚔️ Атака: 10\n` +
          `🛡️ Защита: 10\n` +
          `❤️ Здоровье: 100\n` +
          `🎯 Ловкость: 10\n\n` +
          `✅ Раса успешно выбрана!`);
        break;

      default:
        await sendMessage(chatId, `ℹ️ Команда "${command}" в разработке. Используйте /help для списка команд.`);
    }
  }
}

/**
 * Основной цикл обработки обновлений
 */
async function main() {
  console.log('🚀 Запуск Zilsor Race с Toki API');
  console.log(`🤖 Токен: ${TOKI_BOT_TOKEN.substring(0, 10)}...`);
  console.log(`📁 Директория: ${__dirname}`);

  // Загружаем сохраненный курсор
  let cursor = loadCursor();
  console.log(`🔍 Начинаем polling с курсора: ${cursor || 'нет'}`);

  while (true) {
    try {
      // Получаем обновления через long polling
      const updates = await bot.getUpdates({
        offset: cursor,
        timeout: 30, // 30 секунд timeout
        limit: 100
      });

      if (updates && updates.length > 0) {
        console.log(`📨 Получено обновлений: ${updates.length}`);

        // Обрабатываем каждое обновление
        for (const update of updates) {
          // Сохраняем ID последнего обновления как курсор
          cursor = update.update_id + 1;
          
          try {
            // Обработка в зависимости от типа обновления
            if (update.message) {
              await handleMessage(update);
            } else if (update.callback_query) {
              await handleCallback(update);
            } else {
              console.log('⚠️ Неизвестный тип обновления:', update);
            }
          } catch (error) {
            console.error('Ошибка обработки обновления:', error.message);
          }
        }

        // Сохраняем курсор после успешной обработки
        saveCursor(cursor);
      } else {
        // Если обновлений нет, ждем немного
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } catch (error) {
      console.error('❌ Ошибка в основном цикле:', error.message);
      
      // При критических ошибках ждем 5 секунд перед повторной попыткой
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

// Запуск основного цикла
main().catch(error => {
  console.error('❌ Критическая ошибка при запуске:', error);
  process.exit(1);
});