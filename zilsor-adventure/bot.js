const TelegramBot = require('node-telegram-bot-api');
const config = require('./config');
const { db, initializeAdventureTables } = require('./database');
const battleSystem = require('./battle_system_simple');

console.log('🔍 Токен бота приключений:', config.BOT_TOKEN ? `${config.BOT_TOKEN.substring(0, 20)}...` : 'НЕ УСТАНОВЛЕН');

const bot = new TelegramBot(config.BOT_TOKEN, { polling: true });

// Инициализация
initializeAdventureTables();

console.log('🎮 Zilsor Adventure Bot запущен!');

// Активные лобби
const activeLobbies = new Map(); // lobbyId -> lobbyData

// Состояния игроков в бою (для отслеживания сообщений)
const playerBattleStates = new Map(); // userId -> { adventureId, lastMessageId }

// Команда /start
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  console.log(`🔍 Проверка игрока: user_id=${userId}, username=${msg.from.username}`);
  
  // Проверяем есть ли игрок в основной базе
  db.get(`SELECT p.*, r.name as race_name, r.special_ability 
          FROM players p 
          LEFT JOIN races r ON p.race_id = r.id 
          WHERE p.user_id = ?`, [userId], (err, player) => {
    
    if (err) {
      console.error('❌ Ошибка запроса к БД:', err);
      bot.sendMessage(chatId,
        `❌ Ошибка подключения к базе данных!\n\n` +
        `Проверьте логи сервера.`
      );
      return;
    }
    
    if (!player) {
      console.log(`❌ Игрок не найден в БД: user_id=${userId}`);
      bot.sendMessage(chatId,
        `❌ Вы не зарегистрированы в основном боте Zilsor Race!\n\n` +
        `Сначала зарегистрируйтесь там, выберите расу и прокачайтесь.\n` +
        `Затем возвращайтесь сюда для совместных приключений!\n\n` +
        `Ваш ID: ${userId}`
      );
      return;
    }
    
    console.log(`✅ Игрок найден: ${player.username}, раса: ${player.race_name || 'нет'}`);
    
    
    if (!player.race_id) {
      bot.sendMessage(chatId,
        `❌ У вас нет расы!\n\n` +
        `Сначала выберите расу в основном боте Zilsor Race.`
      );
      return;
    }
    
    bot.sendMessage(chatId,
      `🎮 Добро пожаловать в Zilsor Adventure!\n\n` +
      `👤 Игрок: ${player.username}\n` +
      `🧬 Раса: ${player.race_name}\n` +
      `⭐ Уровень: ${player.level}\n` +
      `✨ Способность: ${player.special_ability}\n\n` +
      `🏰 Здесь вы можете объединяться с другими игроками и отправляться в совместные приключения!\n\n` +
      `Выберите действие:`,
      {
        reply_markup: {
          inline_keyboard: [
            [{ text: '🎯 Создать лобби', callback_data: 'create_lobby' }],
            [{ text: '🔍 Найти лобби', callback_data: 'find_lobby' }],
            [{ text: '📊 Мой профиль', callback_data: 'my_profile' }],
            [{ text: '📚 Справка', callback_data: 'help' }]
          ]
        }
      }
    );
  });
});

// ========== ЕДИНЫЙ ОБРАБОТЧИК ВСЕХ CALLBACK ==========
bot.on('callback_query', (query) => {
  const chatId = query.message.chat.id;
  const userId = query.from.id;
  const data = query.data;
  
  // ========== МЕНЮ ==========
  if (data === 'create_lobby') {
    // Показываем список подземелий
    const dungeons = config.DUNGEONS;
    const keyboard = dungeons.map(dungeon => [{
      text: `${dungeon.name} (Ур.${dungeon.level}, ${dungeon.min_players}-${dungeon.max_players} игроков)`,
      callback_data: `select_dungeon_${dungeon.id}`
    }]);
    
    keyboard.push([{ text: '◀️ Назад', callback_data: 'back_to_menu' }]);
    
    bot.editMessageText(
      `🏰 Выберите подземелье:\n\n` +
      dungeons.map(d => 
        `${d.name}\n` +
        `├ Уровень: ${d.level}\n` +
        `├ Игроков: ${d.min_players}-${d.max_players}\n` +
        `├ Этапов: ${d.stages}\n` +
        `├ Босс: ${d.boss_name}\n` +
        `└ Награда: ${d.rewards.gold}💰 ${d.rewards.exp}⭐\n`
      ).join('\n'),
      {
        chat_id: chatId,
        message_id: query.message.message_id,
        reply_markup: { inline_keyboard: keyboard }
      }
    );
  }
  
  else if (data.startsWith('select_dungeon_')) {
    const dungeonId = parseInt(data.split('_')[2]);
    const dungeon = config.DUNGEONS.find(d => d.id === dungeonId);
    
    if (!dungeon) {
      bot.answerCallbackQuery(query.id, { text: '❌ Подземелье не найдено' });
      return;
    }
    
    // Создаем лобби в базе
    db.run(`INSERT INTO adventure_lobbies (leader_id, dungeon_id, status) VALUES (?, ?, 'waiting')`,
      [userId, dungeonId], function(err) {
        if (err) {
          bot.answerCallbackQuery(query.id, { text: '❌ Ошибка создания лобби' });
          return;
        }
        
        const lobbyId = this.lastID;
        
        // Показываем экран выбора роли
        bot.editMessageText(
          `🎯 Лобби создано!\n\n` +
          `🏰 Подземелье: ${dungeon.name}\n` +
          `👑 Лидер: ${query.from.username || query.from.first_name}\n\n` +
          `Выберите свою роль:`,
          {
            chat_id: chatId,
            message_id: query.message.message_id,
            reply_markup: {
              inline_keyboard: [
                [
                  { text: '⚔️ Атакующий', callback_data: `join_lobby_${lobbyId}_DPS` },
                  { text: '🛡️ Танк', callback_data: `join_lobby_${lobbyId}_TANK` }
                ],
                [
                  { text: '💚 Целитель', callback_data: `join_lobby_${lobbyId}_HEALER` },
                  { text: '✨ Поддержка', callback_data: `join_lobby_${lobbyId}_SUPPORT` }
                ]
              ]
            }
          }
        );
      });
  }
  
  else if (data.startsWith('join_lobby_')) {
    const parts = data.split('_');
    const lobbyId = parseInt(parts[2]);
    const role = parts[3];
    
    // Проверяем существует ли лобби
    db.get(`SELECT * FROM adventure_lobbies WHERE id = ? AND status = 'waiting'`, [lobbyId], (err, lobby) => {
      if (err || !lobby) {
        bot.answerCallbackQuery(query.id, { text: '❌ Лобби не найдено' });
        return;
      }
      
      // Проверяем не в лобби ли уже игрок
      db.get(`SELECT * FROM lobby_members WHERE lobby_id = ? AND user_id = ?`, [lobbyId, userId], (err, existing) => {
        if (existing) {
          bot.answerCallbackQuery(query.id, { text: '❌ Вы уже в этом лобби' });
          return;
        }
        
        // Добавляем игрока в лобби
        db.run(`INSERT INTO lobby_members (lobby_id, user_id, role, ready) VALUES (?, ?, ?, 1)`,
          [lobbyId, userId, role], (err) => {
            if (err) {
              bot.answerCallbackQuery(query.id, { text: '❌ Ошибка присоединения' });
              return;
            }
            
            bot.answerCallbackQuery(query.id, { text: `✅ Вы присоединились как ${config.ROLES[role].name}` });
            
            // Обновляем информацию о лобби
            updateLobbyInfo(lobbyId, chatId, query.message.message_id);
          });
      });
    });
  }
  
  else if (data === 'find_lobby') {
    // Показываем список открытых лобби
    db.all(`SELECT l.*, COUNT(m.id) as members_count 
            FROM adventure_lobbies l 
            LEFT JOIN lobby_members m ON l.id = m.lobby_id 
            WHERE l.status = 'waiting' 
            GROUP BY l.id 
            ORDER BY l.created_at DESC 
            LIMIT 10`, (err, lobbies) => {
      
      if (err || !lobbies || lobbies.length === 0) {
        bot.editMessageText(
          `🔍 Нет доступных лобби\n\n` +
          `Создайте свое лобби!`,
          {
            chat_id: chatId,
            message_id: query.message.message_id,
            reply_markup: {
              inline_keyboard: [
                [{ text: '🎯 Создать лобби', callback_data: 'create_lobby' }],
                [{ text: '◀️ Назад', callback_data: 'back_to_menu' }]
              ]
            }
          }
        );
        return;
      }
      
      const keyboard = lobbies.map(lobby => {
        const dungeon = config.DUNGEONS.find(d => d.id === lobby.dungeon_id);
        return [{
          text: `${dungeon.name} (${lobby.members_count}/${dungeon.max_players})`,
          callback_data: `view_lobby_${lobby.id}`
        }];
      });
      
      keyboard.push([{ text: '◀️ Назад', callback_data: 'back_to_menu' }]);
      
      bot.editMessageText(
        `🔍 Доступные лобби:\n\n` +
        `Выберите лобби для присоединения:`,
        {
          chat_id: chatId,
          message_id: query.message.message_id,
          reply_markup: { inline_keyboard: keyboard }
        }
      );
    });
  }
  
  else if (data.startsWith('view_lobby_')) {
    const lobbyId = parseInt(data.split('_')[2]);
    showLobbyDetails(lobbyId, chatId, query.message.message_id, userId);
  }
  
  else if (data === 'back_to_menu') {
    bot.editMessageText(
      `🎮 Zilsor Adventure\n\n` +
      `Выберите действие:`,
      {
        chat_id: chatId,
        message_id: query.message.message_id,
        reply_markup: {
          inline_keyboard: [
            [{ text: '🎯 Создать лобби', callback_data: 'create_lobby' }],
            [{ text: '🔍 Найти лобби', callback_data: 'find_lobby' }],
            [{ text: '📊 Мой профиль', callback_data: 'my_profile' }],
            [{ text: '📚 Справка', callback_data: 'help' }]
          ]
        }
      }
    );
  }
  
  else if (data === 'help') {
    bot.editMessageText(
      `📚 Справка по Zilsor Adventure\n\n` +
      `🎯 Создание лобби:\n` +
      `Создайте группу для прохождения подземелья. Выберите подземелье и свою роль.\n\n` +
      `👥 Роли:\n` +
      `⚔️ Атакующий (DPS) - наносит урон врагам\n` +
      `🛡️ Танк - защищает союзников\n` +
      `💚 Целитель - лечит союзников\n` +
      `✨ Поддержка - усиливает союзников\n\n` +
      `⚔️ Бой:\n` +
      `Пошаговая система боя. Игроки ходят по очереди в порядке скорости.\n` +
      `Действия: Атака, Защита, Способность расы\n\n` +
      `✨ Способности рас:\n` +
      `Каждая раса имеет уникальную способность, которая меняется в зависимости от выбранной роли!\n\n` +
      `Например, Лич:\n` +
      `- DPS: призывает скелетов-воинов\n` +
      `- Танк: призывает костяного стража\n` +
      `- Целитель: призывает духа-целителя\n\n` +
      `🏆 Награды:\n` +
      `За прохождение подземелий вы получаете золото и опыт!`,
      {
        chat_id: chatId,
        message_id: query.message.message_id,
        reply_markup: {
          inline_keyboard: [[{ text: '◀️ Назад', callback_data: 'back_to_menu' }]]
        }
      }
    );
  }
  
  // ========== НАЧАТЬ ПРИКЛЮЧЕНИЕ ==========
  else if (data.startsWith('start_adventure_')) {
    const lobbyId = parseInt(data.split('_')[2]);
    
    // Проверяем что это лидер лобби
    db.get(`SELECT * FROM adventure_lobbies WHERE id = ? AND leader_id = ?`, [lobbyId, userId], (err, lobby) => {
      if (err || !lobby) {
        bot.answerCallbackQuery(query.id, { text: '❌ Только лидер может начать приключение' });
        return;
      }
      
      // Получаем всех участников
      db.all(`SELECT m.*, p.username, p.level, p.gold, p.exp, r.name as race_name, r.special_ability,
                     r.base_hp, r.base_attack, r.base_defense
              FROM lobby_members m
              JOIN players p ON m.user_id = p.user_id
              LEFT JOIN races r ON p.race_id = r.id
              WHERE m.lobby_id = ?`, [lobbyId], (err, members) => {
        
        if (err || !members || members.length === 0) {
          bot.answerCallbackQuery(query.id, { text: '❌ Ошибка получения участников' });
          return;
        }
        
        const dungeon = config.DUNGEONS.find(d => d.id === lobby.dungeon_id);
        
        if (members.length < dungeon.min_players) {
          bot.answerCallbackQuery(query.id, { text: `❌ Нужно минимум ${dungeon.min_players} игроков` });
          return;
        }
        
        // Создаем приключение
        db.run(`INSERT INTO active_adventures (lobby_id, dungeon_id, current_stage) VALUES (?, ?, 1)`,
          [lobbyId, dungeon.id], function(err) {
            if (err) {
              bot.answerCallbackQuery(query.id, { text: '❌ Ошибка создания приключения' });
              return;
            }
            
            const adventureId = this.lastID;
            
            // Обновляем статус лобби
            db.run(`UPDATE adventure_lobbies SET status = 'in_progress', started_at = CURRENT_TIMESTAMP WHERE id = ?`, [lobbyId]);
            
            // Рассчитываем характеристики игроков
            const party = members.map(member => {
              // Базовые характеристики расы
              let hp = member.base_hp || 100;
              let attack = member.base_attack || 20;
              let defense = member.base_defense || 15;
              
              // Бонусы от уровня
              hp += member.level * 10;
              attack += member.level * 2;
              defense += member.level * 1;
              
              // Бонусы от характеристик (если есть)
              // TODO: добавить бонусы от прокачанных характеристик
              
              return {
                userId: parseInt(member.user_id), // ВАЖНО: Приводим к числу
                username: member.username,
                role: member.role,
                raceName: member.race_name,
                specialAbility: member.special_ability,
                level: member.level,
                hp: hp,
                maxHP: hp,
                attack: attack,
                defense: defense,
                speed: 100 + Math.floor(Math.random() * 50),
                isDead: false,
                buffs: 0,
                summons: 0
              };
            });
            
            // Генерируем монстров для первого этапа
            const monsters = require('./monsters');
            const stageEnemies = monsters.generateMonstersForStage(dungeon.level, 1, party.length);
            
            // Создаем бой
            const battle = battleSystem.createBattle(adventureId, party, stageEnemies, 1);
            
            // Уведомляем всех участников
            members.forEach(member => {
              const chatId = parseInt(member.user_id);
              console.log(`📨 Отправка сообщения игроку: user_id=${member.user_id}, chatId=${chatId}, username=${member.username}`);
              
              // Удаляем все старые сообщения этого игрока
              const oldState = playerBattleStates.get(String(member.user_id));
              if (oldState && oldState.lastMessageId) {
                bot.deleteMessage(chatId, oldState.lastMessageId).catch(() => {});
              }
              playerBattleStates.delete(String(member.user_id));
              
              bot.sendMessage(chatId,
                `🎮 Приключение началось!\n\n` +
                `🏰 Подземелье: ${dungeon.name}\n` +
                `📍 Этап: 1/${dungeon.stages}\n\n` +
                `⚔️ Враги:\n` +
                stageEnemies.map(e => `- ${e.name} (${e.hp} HP)`).join('\n') +
                `\n\n` +
                `Приготовьтесь к бою!`
              ).catch(err => {
                console.error(`❌ Ошибка отправки сообщения игроку ${member.username}:`, err.message);
              });
            });
            
            // Показываем экран боя всем игрокам
            setTimeout(() => {
              console.log(`🎯 Показываем начальный экран боя всем игрокам`);
              console.log(`🆔 Текущий adventureId: ${adventureId}`);
              console.log(`🗺️ Активные бои:`, Array.from(battleSystem.activeBattles.keys()));
              
              // Очищаем старые состояния игроков и удаляем ВСЕ старые сообщения
              battle.party.forEach(member => {
                const oldState = playerBattleStates.get(String(member.userId));
                if (oldState) {
                  console.log(`🧹 Очистка старого состояния игрока ${member.username}: oldAdventureId=${oldState.adventureId}, oldMessageId=${oldState.lastMessageId}`);
                  // Удаляем старое сообщение если есть
                  if (oldState.lastMessageId) {
                    bot.deleteMessage(parseInt(member.userId), oldState.lastMessageId).catch(() => {});
                  }
                  // Очищаем состояние
                  playerBattleStates.delete(String(member.userId));
                }
              });
              
              // Даем время на удаление старых сообщений
              setTimeout(() => {
                // Показываем экран боя всем участникам
                battle.party.forEach(member => {
                  console.log(`📤 Отправка экрана боя: userId=${member.userId}, username=${member.username}, adventureId=${adventureId}`);
                  showBattleScreen(adventureId, member.userId);
                });
                
                // Если первый ход - враг, автоматически выполняем его
                const firstTurn = battle.turnOrder[0];
                if (!firstTurn.isPlayer) {
                  console.log(`⚔️ Первый ход - враг, выполняем автоматически`);
                  setTimeout(() => {
                    executeEnemyTurn(adventureId);
                  }, 2000);
                }
              }, 500);
            }, 2000);
            
            bot.answerCallbackQuery(query.id, { text: '🎮 Приключение началось!' });
          });
      });
    });
  }
  
  // ========== ДЕЙСТВИЯ В БОЮ ==========
  // ВАЖНО: Более специфичные проверки должны быть ПЕРВЫМИ!
  
  else if (data.startsWith('adv_attack_target_')) {
    const parts = data.split('_');
    const adventureId = parseInt(parts[3]);
    const targetIndex = parseInt(parts[4]);
    
    console.log(`🎯 Атака на цель: adventureId=${adventureId}, targetIndex=${targetIndex}, userId=${userId}`);
    
    // Выполняем атаку на выбранную цель
    const battle = battleSystem.getBattle(adventureId);
    console.log(`🔍 Проверка боя: battle=${battle ? 'найден' : 'НЕ НАЙДЕН'}`);
    
    if (!battle) {
      console.error(`❌ Бой не найден! adventureId=${adventureId}`);
      console.log(`🗺️ Активные бои:`, Array.from(battleSystem.activeBattles.keys()));
      
      // Удаляем это старое сообщение
      bot.deleteMessage(chatId, query.message.message_id).catch(() => {});
      bot.answerCallbackQuery(query.id, { text: '❌ Это старое сообщение, бой уже завершен' });
      return;
    }
    
    const result = battleSystem.executePlayerTurn(adventureId, userId, 'attack', targetIndex);
    
    if (result.error) {
      console.error(`❌ Ошибка выполнения атаки: ${result.error}`);
      bot.answerCallbackQuery(query.id, { text: result.error });
      return;
    }
    
    console.log(`✅ Атака выполнена: ${result.message}`);
    bot.answerCallbackQuery(query.id, { text: result.message });
    
    // ВАЖНО: Получаем обновленный battle после executePlayerTurn
    const updatedBattle = battleSystem.getBattle(adventureId);
    if (updatedBattle) {
      updatedBattle.party.forEach(member => {
        showBattleScreen(adventureId, member.userId);
      });
      
      // Проверяем конец боя
      if (result.battleEnd) {
        handleBattleEnd(adventureId, result.battleEnd);
      } else {
        // ВСЕГДА выполняем ход врага после хода игрока
        setTimeout(() => {
          // Находим живого врага
          const aliveEnemies = updatedBattle.enemies.filter(e => !e.isDead);
          if (aliveEnemies.length > 0) {
            // Выполняем ход случайного живого врага
            executeEnemyTurn(adventureId);
          }
        }, 1500);
      }
    }
  }
  
  else if (data.startsWith('adv_attack_')) {
    const adventureId = parseInt(data.split('_')[2]);
    
    console.log(`🎯 adv_attack: adventureId=${adventureId}, userId=${userId}, type=${typeof userId}`);
    console.log(`🗺️ Активные бои ДО проверки:`, Array.from(battleSystem.activeBattles.keys()));
    
    // Показываем выбор цели (врагов)
    const battle = battleSystem.getBattle(adventureId);
    if (!battle) {
      console.error(`❌ Бой не найден для adventureId=${adventureId}`);
      console.log(`🗺️ Активные бои:`, Array.from(battleSystem.activeBattles.keys()));
      
      // Удаляем это старое сообщение
      bot.deleteMessage(chatId, query.message.message_id).catch(() => {});
      bot.answerCallbackQuery(query.id, { text: '❌ Это старое сообщение, бой уже завершен' });
      return;
    }
    
    console.log(`✅ Бой найден! Участников: ${battle.party.length}, врагов: ${battle.enemies.length}`);
    
    const aliveEnemies = battle.enemies.filter(e => !e.isDead);
    if (aliveEnemies.length === 0) {
      bot.answerCallbackQuery(query.id, { text: '❌ Нет живых врагов' });
      return;
    }
    
    const targetButtons = aliveEnemies.map((enemy, idx) => {
      const realIndex = battle.enemies.findIndex(e => e.id === enemy.id);
      return [{
        text: `${enemy.name} (${enemy.hp}/${enemy.maxHP} HP)`,
        callback_data: `adv_attack_target_${adventureId}_${realIndex}`
      }];
    });
    
    targetButtons.push([{ text: '◀️ Назад', callback_data: `adv_back_${adventureId}` }]);
    
    // Удаляем предыдущее сообщение
    const playerState = playerBattleStates.get(String(userId));
    if (playerState && playerState.lastMessageId) {
      console.log(`🧹 Удаляем предыдущее сообщение: userId=${userId}, messageId=${playerState.lastMessageId}`);
      bot.deleteMessage(chatId, playerState.lastMessageId).catch(() => {});
    }
    
    console.log(`📤 Отправляем выбор целей: adventureId=${adventureId}, userId=${userId}`);
    bot.sendMessage(chatId, `⚔️ Выберите цель для атаки:`, {
      reply_markup: { inline_keyboard: targetButtons }
    }).then(sentMessage => {
      console.log(`💾 Сохраняем состояние выбора цели: userId=${userId}, adventureId=${adventureId}, messageId=${sentMessage.message_id}`);
      playerBattleStates.set(String(userId), {
        adventureId: adventureId,
        lastMessageId: sentMessage.message_id
      });
    });
    
    bot.answerCallbackQuery(query.id);
  }
  
  // Исцеление (для целителя) - СНАЧАЛА target, ПОТОМ обычный!
  else if (data.startsWith('adv_heal_target_')) {
    const parts = data.split('_');
    const adventureId = parseInt(parts[3]);
    const targetIndex = parseInt(parts[4]);
    
    const battle = battleSystem.getBattle(adventureId);
    if (!battle) {
      console.error(`❌ Бой не найден для adventureId=${adventureId}`);
      bot.deleteMessage(chatId, query.message.message_id).catch(() => {});
      bot.answerCallbackQuery(query.id, { text: '❌ Это старое сообщение, бой уже завершен' });
      return;
    }
    
    // Выполняем исцеление
    const result = battleSystem.executePlayerTurn(adventureId, userId, 'heal', targetIndex);
    
    if (result.error) {
      bot.answerCallbackQuery(query.id, { text: result.error });
      return;
    }
    
    console.log(`✅ Исцеление выполнено: ${result.message}`);
    bot.answerCallbackQuery(query.id, { text: result.message });
    
    // ВАЖНО: Получаем обновленный battle после executePlayerTurn
    const updatedBattle = battleSystem.getBattle(adventureId);
    if (updatedBattle) {
      console.log(`🔄 Обновляем экран боя после исцеления для всех игроков`);
      updatedBattle.party.forEach(member => {
        console.log(`📤 Отправка экрана боя игроку: ${member.username} (${member.userId})`);
        showBattleScreen(adventureId, member.userId);
      });
      
      if (result.battleEnd) {
        handleBattleEnd(adventureId, result.battleEnd);
      } else {
        setTimeout(() => {
          executeEnemyTurn(adventureId);
        }, 1500);
      }
    }
  }
  
  else if (data.startsWith('adv_heal_')) {
    const adventureId = parseInt(data.split('_')[2]);
    
    // Показываем выбор цели (союзников)
    const battle = battleSystem.getBattle(adventureId);
    if (!battle) {
      console.error(`❌ Бой не найден для adventureId=${adventureId}`);
      bot.deleteMessage(chatId, query.message.message_id).catch(() => {});
      bot.answerCallbackQuery(query.id, { text: '❌ Это старое сообщение, бой уже завершен' });
      return;
    }
    
    const aliveAllies = battle.party.filter(p => !p.isDead);
    const targetButtons = aliveAllies.map((ally, idx) => {
      const realIndex = battle.party.findIndex(p => p.userId === ally.userId);
      const hpPercent = Math.floor((ally.hp / ally.maxHP) * 100);
      return [{
        text: `${ally.username} (${ally.hp}/${ally.maxHP} HP - ${hpPercent}%)`,
        callback_data: `adv_heal_target_${adventureId}_${realIndex}`
      }];
    });
    
    targetButtons.push([{ text: '◀️ Назад', callback_data: `adv_back_${adventureId}` }]);
    
    // Удаляем предыдущее сообщение
    const playerState = playerBattleStates.get(String(userId));
    if (playerState && playerState.lastMessageId) {
      bot.deleteMessage(chatId, playerState.lastMessageId).catch(() => {});
    }
    
    bot.sendMessage(chatId, `💚 Выберите союзника для исцеления:`, {
      reply_markup: { inline_keyboard: targetButtons }
    }).then(sentMessage => {
      playerBattleStates.set(String(userId), {
        adventureId: adventureId,
        lastMessageId: sentMessage.message_id
      });
    });
    
    bot.answerCallbackQuery(query.id);
  }
  
  // Усиление (для поддержки) - СНАЧАЛА target, ПОТОМ обычный!
  else if (data.startsWith('adv_buff_target_')) {
    const parts = data.split('_');
    const adventureId = parseInt(parts[3]);
    const targetIndex = parseInt(parts[4]);
    
    const battle = battleSystem.getBattle(adventureId);
    if (!battle) {
      console.error(`❌ Бой не найден для adventureId=${adventureId}`);
      bot.deleteMessage(chatId, query.message.message_id).catch(() => {});
      bot.answerCallbackQuery(query.id, { text: '❌ Это старое сообщение, бой уже завершен' });
      return;
    }
    
    // Выполняем усиление
    const result = battleSystem.executePlayerTurn(adventureId, userId, 'buff', targetIndex);
    
    if (result.error) {
      bot.answerCallbackQuery(query.id, { text: result.error });
      return;
    }
    
    bot.answerCallbackQuery(query.id, { text: result.message });
    
    // ВАЖНО: Получаем обновленный battle после executePlayerTurn
    const updatedBattle = battleSystem.getBattle(adventureId);
    if (updatedBattle) {
      updatedBattle.party.forEach(member => {
        showBattleScreen(adventureId, member.userId);
      });
      
      if (result.battleEnd) {
        handleBattleEnd(adventureId, result.battleEnd);
      } else {
        setTimeout(() => {
          executeEnemyTurn(adventureId);
        }, 1500);
      }
    }
  }
  
  else if (data.startsWith('adv_buff_')) {
    const adventureId = parseInt(data.split('_')[2]);
    
    // Показываем выбор цели (союзников)
    const battle = battleSystem.getBattle(adventureId);
    if (!battle) {
      console.error(`❌ Бой не найден для adventureId=${adventureId}`);
      bot.deleteMessage(chatId, query.message.message_id).catch(() => {});
      bot.answerCallbackQuery(query.id, { text: '❌ Это старое сообщение, бой уже завершен' });
      return;
    }
    
    const aliveAllies = battle.party.filter(p => !p.isDead);
    const targetButtons = aliveAllies.map((ally, idx) => {
      const realIndex = battle.party.findIndex(p => p.userId === ally.userId);
      return [{
        text: `${ally.username} (Атака: ${ally.attack}, Защита: ${ally.defense})`,
        callback_data: `adv_buff_target_${adventureId}_${realIndex}`
      }];
    });
    
    targetButtons.push([{ text: '◀️ Назад', callback_data: `adv_back_${adventureId}` }]);
    
    // Удаляем предыдущее сообщение
    const playerState = playerBattleStates.get(String(userId));
    if (playerState && playerState.lastMessageId) {
      bot.deleteMessage(chatId, playerState.lastMessageId).catch(() => {});
    }
    
    bot.sendMessage(chatId, `✨ Выберите союзника для усиления:`, {
      reply_markup: { inline_keyboard: targetButtons }
    }).then(sentMessage => {
      playerBattleStates.set(String(userId), {
        adventureId: adventureId,
        lastMessageId: sentMessage.message_id
      });
    });
    
    bot.answerCallbackQuery(query.id);
  }
  
  // Кнопка "Назад" - вернуться к выбору действия
  else if (data.startsWith('adv_back_')) {
    const adventureId = parseInt(data.split('_')[2]);
    
    const battle = battleSystem.getBattle(adventureId);
    if (!battle) {
      console.error(`❌ Бой не найден для adventureId=${adventureId}`);
      bot.deleteMessage(chatId, query.message.message_id).catch(() => {});
      bot.answerCallbackQuery(query.id, { text: '❌ Это старое сообщение, бой уже завершен' });
      return;
    }
    
    // Удаляем сообщение с выбором цели
    const playerState = playerBattleStates.get(String(userId));
    if (playerState && playerState.lastMessageId) {
      bot.deleteMessage(chatId, playerState.lastMessageId).catch(() => {});
    }
    
    // Показываем экран боя заново
    showBattleScreen(adventureId, userId);
    bot.answerCallbackQuery(query.id);
  }
  
  else if (data.startsWith('adv_defend_')) {
    const adventureId = parseInt(data.split('_')[2]);
    
    const battle = battleSystem.getBattle(adventureId);
    if (!battle) {
      console.error(`❌ Бой не найден для adventureId=${adventureId}`);
      bot.deleteMessage(chatId, query.message.message_id).catch(() => {});
      bot.answerCallbackQuery(query.id, { text: '❌ Это старое сообщение, бой уже завершен' });
      return;
    }
    
    const result = battleSystem.executePlayerTurn(adventureId, userId, 'defend');
    
    if (result.error) {
      bot.answerCallbackQuery(query.id, { text: result.error });
      return;
    }
    
    bot.answerCallbackQuery(query.id, { text: result.message });
    
    // ВАЖНО: Получаем обновленный battle после executePlayerTurn
    const updatedBattle = battleSystem.getBattle(adventureId);
    if (updatedBattle) {
      updatedBattle.party.forEach(member => {
        showBattleScreen(adventureId, member.userId);
      });
      
      if (result.battleEnd) {
        handleBattleEnd(adventureId, result.battleEnd);
      } else {
        setTimeout(() => {
          executeEnemyTurn(adventureId);
        }, 1500);
      }
    }
  }
  
  else if (data.startsWith('adv_ability_')) {
    const adventureId = parseInt(data.split('_')[2]);
    
    const battle = battleSystem.getBattle(adventureId);
    if (!battle) {
      console.error(`❌ Бой не найден для adventureId=${adventureId}`);
      bot.deleteMessage(chatId, query.message.message_id).catch(() => {});
      bot.answerCallbackQuery(query.id, { text: '❌ Это старое сообщение, бой уже завершен' });
      return;
    }
    
    const result = battleSystem.executePlayerTurn(adventureId, userId, 'ability');
    
    if (result.error) {
      bot.answerCallbackQuery(query.id, { text: result.error });
      return;
    }
    
    bot.answerCallbackQuery(query.id, { text: result.message });
    
    // ВАЖНО: Получаем обновленный battle после executePlayerTurn
    const updatedBattle = battleSystem.getBattle(adventureId);
    if (updatedBattle) {
      updatedBattle.party.forEach(member => {
        showBattleScreen(adventureId, member.userId);
      });
      
      if (result.battleEnd) {
        handleBattleEnd(adventureId, result.battleEnd);
      } else {
        setTimeout(() => {
          executeEnemyTurn(adventureId);
        }, 1500);
      }
    }
  }
  
  // Отвечаем на callback
  bot.answerCallbackQuery(query.id).catch(() => {});
});

// ========== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ==========
function updateLobbyInfo(lobbyId, chatId, messageId) {
  db.get(`SELECT * FROM adventure_lobbies WHERE id = ?`, [lobbyId], (err, lobby) => {
    if (err || !lobby) return;
    
    const dungeon = config.DUNGEONS.find(d => d.id === lobby.dungeon_id);
    
    db.all(`SELECT m.*, p.username, p.level, r.name as race_name 
            FROM lobby_members m 
            JOIN players p ON m.user_id = p.user_id 
            LEFT JOIN races r ON p.race_id = r.id 
            WHERE m.lobby_id = ?`, [lobbyId], (err, members) => {
      
      if (err) return;
      
      let text = `🏰 ${dungeon.name}\n\n`;
      text += `👥 Участники (${members.length}/${dungeon.max_players}):\n\n`;
      
      members.forEach(member => {
        const roleIcon = config.ROLES[member.role].icon;
        text += `${roleIcon} ${member.username} (${member.race_name}, Ур.${member.level})\n`;
      });
      
      text += `\n`;
      
      const keyboard = [];
      
      // Если лобби не полное - можно присоединиться
      if (members.length < dungeon.max_players) {
        keyboard.push([
          { text: '⚔️ Атакующий', callback_data: `join_lobby_${lobbyId}_DPS` },
          { text: '🛡️ Танк', callback_data: `join_lobby_${lobbyId}_TANK` }
        ]);
        keyboard.push([
          { text: '💚 Целитель', callback_data: `join_lobby_${lobbyId}_HEALER` },
          { text: '✨ Поддержка', callback_data: `join_lobby_${lobbyId}_SUPPORT` }
        ]);
      }
      
      // Если достаточно игроков - можно начать
      if (members.length >= dungeon.min_players) {
        keyboard.push([{ text: '🚀 Начать приключение', callback_data: `start_adventure_${lobbyId}` }]);
      }
      
      keyboard.push([{ text: '🔄 Обновить', callback_data: `view_lobby_${lobbyId}` }]);
      keyboard.push([{ text: '◀️ Назад', callback_data: 'find_lobby' }]);
      
      bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        reply_markup: { inline_keyboard: keyboard }
      });
    });
  });
}

// Показать детали лобби
function showLobbyDetails(lobbyId, chatId, messageId, userId) {
  db.get(`SELECT * FROM adventure_lobbies WHERE id = ?`, [lobbyId], (err, lobby) => {
    if (err || !lobby) {
      bot.sendMessage(chatId, '❌ Лобби не найдено');
      return;
    }
    
    const dungeon = config.DUNGEONS.find(d => d.id === lobby.dungeon_id);
    
    db.all(`SELECT m.*, p.username, p.level, r.name as race_name 
            FROM lobby_members m 
            JOIN players p ON m.user_id = p.user_id 
            LEFT JOIN races r ON p.race_id = r.id 
            WHERE m.lobby_id = ?`, [lobbyId], (err, members) => {
      
      if (err) return;
      
      let text = `🏰 ${dungeon.name}\n\n`;
      text += `👥 Участники (${members.length}/${dungeon.max_players}):\n\n`;
      
      members.forEach(member => {
        const roleIcon = config.ROLES[member.role].icon;
        text += `${roleIcon} ${member.username} (${member.race_name}, Ур.${member.level})\n`;
      });
      
      text += `\n`;
      
      const keyboard = [];
      
      // Если лобби не полное - можно присоединиться
      if (members.length < dungeon.max_players) {
        keyboard.push([
          { text: '⚔️ Атакующий', callback_data: `join_lobby_${lobbyId}_DPS` },
          { text: '🛡️ Танк', callback_data: `join_lobby_${lobbyId}_TANK` }
        ]);
        keyboard.push([
          { text: '💚 Целитель', callback_data: `join_lobby_${lobbyId}_HEALER` },
          { text: '✨ Поддержка', callback_data: `join_lobby_${lobbyId}_SUPPORT` }
        ]);
      }
      
      // Если достаточно игроков - можно начать
      if (members.length >= dungeon.min_players) {
        keyboard.push([{ text: '🚀 Начать приключение', callback_data: `start_adventure_${lobbyId}` }]);
      }
      
      keyboard.push([{ text: '🔄 Обновить', callback_data: `view_lobby_${lobbyId}` }]);
      keyboard.push([{ text: '◀️ Назад', callback_data: 'find_lobby' }]);
      
      bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        reply_markup: { inline_keyboard: keyboard }
      });
    });
  });
}

// Показать экран боя (НОВАЯ ПРОСТАЯ СИСТЕМА)
function showBattleScreen(adventureId, userId) {
  const chatId = parseInt(userId);
  
  const battle = battleSystem.getBattle(adventureId);
  if (!battle) {
    console.log(`❌ Бой не найден для adventureId=${adventureId}`);
    return;
  }
  
  const status = battleSystem.getBattleStatus(adventureId);
  if (!status) {
    console.log(`❌ Статус боя не получен для adventureId=${adventureId}`);
    return;
  }
  
  // Удаляем предыдущее сообщение если есть
  const playerState = playerBattleStates.get(String(userId));
  if (playerState && playerState.lastMessageId) {
    bot.deleteMessage(chatId, playerState.lastMessageId).catch(() => {});
  }
  
  let text = `⚔️ БОЙ - Раунд ${status.turn}\n\n`;
  
  // Показываем врагов
  text += `👹 Враги:\n`;
  status.enemies.forEach(enemy => {
    if (!enemy.isDead) {
      const hpBar = getHPBar(enemy.hp, enemy.maxHP);
      text += `${hpBar} ${enemy.name} (${enemy.hp}/${enemy.maxHP})\n`;
    }
  });
  
  text += `\n👥 Группа:\n`;
  status.party.forEach(member => {
    const roleIcon = config.ROLES[member.role].icon;
    const hpBar = getHPBar(member.hp, member.maxHP);
    const statusIcon = member.isDead ? '💀' : member.isDefending ? '🛡️' : '✅';
    text += `${statusIcon} ${roleIcon} ${member.username} ${hpBar} ${member.hp}/${member.maxHP}\n`;
  });
  
  text += `\n`;
  
  // Показываем состояние боя
  if (status.waitingForPlayer) {
    text += `💡 Ваш ход! Выберите действие:`;
    
    // Находим игрока
    const player = status.party.find(p => parseInt(p.userId) === parseInt(userId));
    if (player && !player.isDead) {
      // Кнопки зависят от роли
      let actionButtons = [];
      
      if (player.role === 'HEALER') {
        actionButtons = [
          [
            { text: '💚 Исцеление', callback_data: `adv_heal_${adventureId}` },
            { text: '🛡️ Защита', callback_data: `adv_defend_${adventureId}` }
          ],
          [
            { text: '✨ Способность расы', callback_data: `adv_ability_${adventureId}` }
          ]
        ];
      } else if (player.role === 'SUPPORT') {
        actionButtons = [
          [
            { text: '✨ Усиление', callback_data: `adv_buff_${adventureId}` },
            { text: '🛡️ Защита', callback_data: `adv_defend_${adventureId}` }
          ],
          [
            { text: '🌟 Способность расы', callback_data: `adv_ability_${adventureId}` }
          ]
        ];
      } else {
        actionButtons = [
          [
            { text: '⚔️ Атака', callback_data: `adv_attack_${adventureId}` },
            { text: '🛡️ Защита', callback_data: `adv_defend_${adventureId}` }
          ],
          [
            { text: '✨ Способность расы', callback_data: `adv_ability_${adventureId}` }
          ]
        ];
      }
      
      bot.sendMessage(chatId, text, {
        reply_markup: { inline_keyboard: actionButtons }
      }).then(sentMessage => {
        playerBattleStates.set(String(userId), {
          adventureId: adventureId,
          lastMessageId: sentMessage.message_id
        });
      }).catch(err => {
        console.error(`❌ Ошибка отправки сообщения игроку ${chatId}:`, err.message);
      });
    } else {
      text += `💀 Вы мертвы, ожидайте окончания боя...`;
      bot.sendMessage(chatId, text).then(sentMessage => {
        playerBattleStates.set(String(userId), {
          adventureId: adventureId,
          lastMessageId: sentMessage.message_id
        });
      });
    }
  } else {
    text += `⏳ Ход врага...`;
    bot.sendMessage(chatId, text).then(sentMessage => {
      playerBattleStates.set(String(userId), {
        adventureId: adventureId,
        lastMessageId: sentMessage.message_id
      });
    });
  }
}

// Выполнить ход врага автоматически (НОВАЯ ПРОСТАЯ СИСТЕМА)
function executeEnemyTurn(adventureId) {
  const result = battleSystem.executeEnemyTurn(adventureId);
  
  if (!result || result.error) {
    console.error('Ошибка хода врага:', result?.error);
    return;
  }
  
  const battle = battleSystem.getBattle(adventureId);
  if (!battle) return;
  
  // Отправляем сообщение о ходе врага ВСЕМ игрокам
  battle.party.forEach(member => {
    bot.sendMessage(parseInt(member.userId), result.message);
  });
  
  // Проверяем конец боя
  if (result.battleEnd) {
    setTimeout(() => {
      handleBattleEnd(adventureId, result.battleEnd);
    }, 1000);
    return;
  }
  
  // Показываем обновленный экран боя всем игрокам через 2 секунды
  setTimeout(() => {
    battle.party.forEach(member => {
      showBattleScreen(adventureId, member.userId);
    });
  }, 2000);
}

// Получить полоску HP
function getHPBar(current, max) {
  const percent = (current / max) * 100;
  const barLength = 10;
  const filled = Math.floor((percent / 100) * barLength);
  const empty = barLength - filled;
  
  let bar = '';
  for (let i = 0; i < filled; i++) bar += '█';
  for (let i = 0; i < empty; i++) bar += '░';
  
  if (percent > 60) return `🟢${bar}`;
  if (percent > 30) return `🟡${bar}`;
  return `🔴${bar}`;
}

// Обработка конца боя
function handleBattleEnd(adventureId, battleEnd) {
  const battle = battleSystem.getBattle(adventureId);
  if (!battle) return;
  
  // Получаем информацию о приключении
  db.get(`SELECT * FROM active_adventures WHERE id = ?`, [adventureId], (err, adventure) => {
    if (err || !adventure) return;
    
    const dungeon = config.DUNGEONS.find(d => d.id === adventure.dungeon_id);
    
    if (battleEnd.status === 'victory') {
      // Победа в бою
      const nextStage = adventure.current_stage + 1;
      
      if (nextStage <= dungeon.stages) {
        // Переходим к следующему этапу
        db.run(`UPDATE active_adventures SET current_stage = ? WHERE id = ?`, [nextStage, adventureId]);
        
        // Уведомляем игроков
        battle.party.forEach(member => {
          bot.sendMessage(parseInt(member.userId),
            `✅ Этап ${adventure.current_stage} пройден!\n\n` +
            `Переходим к этапу ${nextStage}/${dungeon.stages}...`
          );
        });
        
        // Генерируем врагов для следующего этапа
        setTimeout(() => {
          const monsters = require('./monsters');
          
          // Если это последний этап - босс
          if (nextStage === dungeon.stages) {
            const boss = monsters.generateBoss(dungeon.id, battle.party.length);
            const newBattle = battleSystem.createBattle(adventureId, battle.party, [boss], nextStage);
            
            battle.party.forEach(member => {
              bot.sendMessage(parseInt(member.userId),
                `⚠️ БОСС!\n\n` +
                `👹 ${boss.name}\n` +
                `${boss.description}\n\n` +
                `HP: ${boss.hp}\n` +
                `Атака: ${boss.attack}\n` +
                `Защита: ${boss.defense}\n\n` +
                `Приготовьтесь к финальной битве!`
              );
            });
          } else {
            const stageEnemies = monsters.generateMonstersForStage(dungeon.level, nextStage, battle.party.length);
            const newBattle = battleSystem.createBattle(adventureId, battle.party, stageEnemies, nextStage);
            
            battle.party.forEach(member => {
              bot.sendMessage(parseInt(member.userId),
                `⚔️ Этап ${nextStage}\n\n` +
                `Враги:\n` +
                stageEnemies.map(e => `- ${e.name} (${e.hp} HP)`).join('\n')
              );
            });
          }
          
          // Показываем экран боя
          setTimeout(() => {
            const newBattle = battleSystem.getBattle(adventureId);
            if (newBattle) {
              const firstPlayer = newBattle.turnOrder[0];
              if (firstPlayer.isPlayer) {
                showBattleScreen(adventureId, firstPlayer.unit.userId);
              }
            }
          }, 2000);
        }, 3000);
        
      } else {
        // Подземелье пройдено!
        completeAdventure(adventureId, adventure.lobby_id, dungeon);
      }
    } else {
      // Поражение
      failAdventure(adventureId, adventure.lobby_id, dungeon);
    }
  });
}

// Завершить приключение (победа)
function completeAdventure(adventureId, lobbyId, dungeon) {
  // Получаем всех участников
  db.all(`SELECT m.user_id, p.username FROM lobby_members m JOIN players p ON m.user_id = p.user_id WHERE m.lobby_id = ?`,
    [lobbyId], (err, members) => {
      if (err || !members) return;
      
      // Раздаем награды
      const goldPerPlayer = Math.floor(dungeon.rewards.gold / members.length);
      const expPerPlayer = Math.floor(dungeon.rewards.exp / members.length);
      
      members.forEach(member => {
        // Добавляем золото и опыт
        db.run(`UPDATE players SET gold = gold + ?, exp = exp + ? WHERE user_id = ?`,
          [goldPerPlayer, expPerPlayer, member.user_id]);
        
        // Уведомляем игрока
        bot.sendMessage(parseInt(member.user_id),
          `🎉 ПОБЕДА!\n\n` +
          `Подземелье "${dungeon.name}" пройдено!\n\n` +
          `🏆 Награды:\n` +
          `💰 Золото: +${goldPerPlayer}\n` +
          `⭐ Опыт: +${expPerPlayer}\n\n` +
          `Отличная работа, ${member.username}!`
        );
      });
      
      // Сохраняем в историю
      db.run(`INSERT INTO adventure_history (lobby_id, dungeon_id, status, stages_completed) VALUES (?, ?, 'completed', ?)`,
        [lobbyId, dungeon.id, dungeon.stages]);
      
      // Удаляем активное приключение
      db.run(`DELETE FROM active_adventures WHERE id = ?`, [adventureId]);
      
      // Обновляем статус лобби
      db.run(`UPDATE adventure_lobbies SET status = 'completed' WHERE id = ?`, [lobbyId]);
      
      // Удаляем бой
      battleSystem.deleteBattle(adventureId);
    });
}

// Провалить приключение (поражение)
function failAdventure(adventureId, lobbyId, dungeon) {
  db.all(`SELECT m.user_id, p.username FROM lobby_members m JOIN players p ON m.user_id = p.user_id WHERE m.lobby_id = ?`,
    [lobbyId], (err, members) => {
      if (err || !members) return;
      
      members.forEach(member => {
        bot.sendMessage(parseInt(member.user_id),
          `💀 ПОРАЖЕНИЕ\n\n` +
          `Ваша группа пала в подземелье "${dungeon.name}"...\n\n` +
          `Не отчаивайтесь! Попробуйте снова!`
        );
      });
      
      // Сохраняем в историю
      db.get(`SELECT current_stage FROM active_adventures WHERE id = ?`, [adventureId], (err, adventure) => {
        const stagesCompleted = adventure ? adventure.current_stage - 1 : 0;
        
        db.run(`INSERT INTO adventure_history (lobby_id, dungeon_id, status, stages_completed) VALUES (?, ?, 'failed', ?)`,
          [lobbyId, dungeon.id, stagesCompleted]);
      });
      
      // Удаляем активное приключение
      db.run(`DELETE FROM active_adventures WHERE id = ?`, [adventureId]);
      
      // Обновляем статус лобби
      db.run(`UPDATE adventure_lobbies SET status = 'failed' WHERE id = ?`, [lobbyId]);
      
      // Удаляем бой
      battleSystem.deleteBattle(adventureId);
    });
}

console.log('✅ Бот готов к работе!');
