// НОВАЯ ПРОСТАЯ СИСТЕМА БОЯ
// Правило: Игрок → Моб → Игрок → Моб

const activeBattles = new Map(); // adventureId -> battleState

// Создать новый бой
function createBattle(adventureId, party, enemies, stage) {
  console.log(`🆕 Создание простого боя: adventureId=${adventureId}`);
  
  const battle = {
    adventureId,
    stage,
    turn: 1,
    party: party.map(member => ({
      userId: parseInt(member.userId),
      username: member.username,
      role: member.role,
      hp: member.hp,
      maxHP: member.maxHP,
      attack: member.attack,
      defense: member.defense,
      speed: member.speed,
      specialAbility: member.specialAbility,
      raceName: member.raceName,
      isDead: false,
      isDefending: false
    })),
    enemies: enemies.map(enemy => ({
      id: enemy.id,
      name: enemy.name,
      hp: enemy.hp,
      maxHP: enemy.hp,
      attack: enemy.attack,
      defense: enemy.defense,
      isDead: false,
      isBoss: enemy.isBoss || false
    })),
    battleLog: [],
    status: 'active',
    waitingForPlayer: true // Ждем хода игрока
  };
  
  activeBattles.set(adventureId, battle);
  console.log(`✅ Простой бой создан! adventureId=${adventureId}`);
  return battle;
}

// Получить бой
function getBattle(adventureId) {
  return activeBattles.get(adventureId);
}

// Удалить бой
function deleteBattle(adventureId) {
  activeBattles.delete(adventureId);
}

// Выполнить ход игрока
function executePlayerTurn(adventureId, userId, action, targetId = null) {
  userId = parseInt(userId);
  
  const battle = getBattle(adventureId);
  if (!battle) {
    return { error: 'Бой не найден' };
  }
  
  if (!battle.waitingForPlayer) {
    return { error: 'Сейчас ход врага, подождите' };
  }
  
  // Находим игрока
  const player = battle.party.find(p => parseInt(p.userId) === userId);
  if (!player) {
    return { error: 'Игрок не найден' };
  }
  
  if (player.isDead) {
    return { error: 'Вы мертвы' };
  }
  
  let result = {
    success: true,
    message: '',
    damage: 0
  };
  
  // Выполняем действие
  switch (action) {
    case 'attack':
      result = executeAttack(player, battle, targetId);
      break;
      
    case 'defend':
      player.isDefending = true;
      result.message = `🛡️ ${player.username} принимает защитную стойку!`;
      break;
      
    case 'heal':
      result = executeHeal(player, battle, targetId);
      break;
      
    case 'buff':
      result = executeBuff(player, battle, targetId);
      break;
      
    case 'ability':
      result = executeAbility(player, battle);
      break;
      
    default:
      return { error: 'Неизвестное действие' };
  }
  
  // Добавляем в лог
  battle.battleLog.push(`${player.username}: ${result.message}`);
  
  // Проверяем смерть врагов
  battle.enemies.forEach(enemy => {
    if (enemy.hp <= 0) {
      enemy.isDead = true;
    }
  });
  
  // Проверяем условия победы/поражения
  const battleStatus = checkBattleEnd(battle);
  if (battleStatus) {
    result.battleEnd = battleStatus;
    return result;
  }
  
  // Переключаем на ход врага
  battle.waitingForPlayer = false;
  
  return result;
}

// Выполнить атаку
function executeAttack(attacker, battle, targetIndex) {
  let target;
  
  if (targetIndex !== null && targetIndex !== undefined) {
    target = battle.enemies[targetIndex];
    if (!target || target.isDead) {
      return { error: 'Цель не найдена или мертва' };
    }
  } else {
    const aliveEnemies = battle.enemies.filter(e => !e.isDead);
    if (aliveEnemies.length === 0) {
      return { error: 'Нет живых врагов' };
    }
    target = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
  }
  
  // Рассчитываем урон
  let damage = Math.max(1, attacker.attack - target.defense);
  
  // Добавляем случайность ±20%
  damage = Math.floor(damage * (0.8 + Math.random() * 0.4));
  
  // Наносим урон
  target.hp = Math.max(0, target.hp - damage);
  
  return {
    success: true,
    message: `⚔️ ${attacker.username} атакует ${target.name} и наносит ${damage} урона!`,
    damage: damage
  };
}

// Выполнить исцеление
function executeHeal(healer, battle, targetIndex) {
  if (targetIndex === null || targetIndex === undefined) {
    return { error: 'Выберите цель для исцеления' };
  }
  
  const target = battle.party[targetIndex];
  if (!target || target.isDead) {
    return { error: 'Цель не найдена или мертва' };
  }
  
  const healAmount = Math.floor(healer.attack * 1.5);
  const actualHeal = Math.min(healAmount, target.maxHP - target.hp);
  
  target.hp += actualHeal;
  
  return {
    success: true,
    message: `💚 ${healer.username} лечит ${target.username} на ${actualHeal} HP!`,
    heal: actualHeal
  };
}

// Выполнить усиление
function executeBuff(buffer, battle, targetIndex) {
  if (targetIndex === null || targetIndex === undefined) {
    return { error: 'Выберите цель для усиления' };
  }
  
  const target = battle.party[targetIndex];
  if (!target || target.isDead) {
    return { error: 'Цель не найдена или мертва' };
  }
  
  // Увеличиваем атаку на 20%
  const buffAmount = Math.floor(target.attack * 0.2);
  target.attack += buffAmount;
  
  return {
    success: true,
    message: `✨ ${buffer.username} усиливает ${target.username}! Атака +${buffAmount}!`,
    buff: buffAmount
  };
}

// Выполнить способность расы
function executeAbility(player, battle) {
  // Простая реализация - урон всем врагам
  const aliveEnemies = battle.enemies.filter(e => !e.isDead);
  if (aliveEnemies.length === 0) {
    return { error: 'Нет живых врагов' };
  }
  
  const damage = Math.floor(player.attack * 0.8);
  let totalDamage = 0;
  
  aliveEnemies.forEach(enemy => {
    const actualDamage = Math.max(1, damage - enemy.defense);
    enemy.hp = Math.max(0, enemy.hp - actualDamage);
    totalDamage += actualDamage;
  });
  
  return {
    success: true,
    message: `✨ ${player.username} использует способность расы! Урон всем врагам: ${Math.floor(totalDamage/aliveEnemies.length)}!`,
    damage: totalDamage
  };
}

// Выполнить ход врага
function executeEnemyTurn(adventureId) {
  const battle = getBattle(adventureId);
  if (!battle) {
    return { error: 'Бой не найден' };
  }
  
  if (battle.waitingForPlayer) {
    return { error: 'Сейчас ход игрока' };
  }
  
  // Находим живого врага
  const aliveEnemies = battle.enemies.filter(e => !e.isDead);
  if (aliveEnemies.length === 0) {
    return { error: 'Нет живых врагов' };
  }
  
  const enemy = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
  
  // Враг атакует случайного живого игрока
  const alivePlayers = battle.party.filter(p => !p.isDead);
  if (alivePlayers.length === 0) {
    return { error: 'Нет живых игроков' };
  }
  
  const target = alivePlayers[Math.floor(Math.random() * alivePlayers.length)];
  
  // Рассчитываем урон
  let damage = Math.max(1, enemy.attack - target.defense);
  
  // Если игрок защищался - урон уменьшается
  if (target.isDefending) {
    damage = Math.floor(damage * 0.5);
    target.isDefending = false;
  }
  
  // Добавляем случайность
  damage = Math.floor(damage * (0.8 + Math.random() * 0.4));
  
  // Наносим урон
  target.hp = Math.max(0, target.hp - damage);
  
  if (target.hp === 0) {
    target.isDead = true;
  }
  
  const message = `⚔️ ${enemy.name} атакует ${target.username} и наносит ${damage} урона!`;
  battle.battleLog.push(message);
  
  // Проверяем условия победы/поражения
  const battleStatus = checkBattleEnd(battle);
  if (battleStatus) {
    return {
      success: true,
      message: message,
      damage: damage,
      battleEnd: battleStatus
    };
  }
  
  // Переключаем на ход игрока
  battle.waitingForPlayer = true;
  battle.turn++;
  
  return {
    success: true,
    message: message,
    damage: damage
  };
}

// Проверить конец боя
function checkBattleEnd(battle) {
  const aliveParty = battle.party.filter(p => !p.isDead).length;
  const aliveEnemies = battle.enemies.filter(e => !e.isDead).length;
  
  if (aliveEnemies === 0) {
    battle.status = 'victory';
    return {
      status: 'victory',
      message: '🎉 Победа! Все враги повержены!'
    };
  }
  
  if (aliveParty === 0) {
    battle.status = 'defeat';
    return {
      status: 'defeat',
      message: '💀 Поражение! Вся группа пала...'
    };
  }
  
  return null;
}

// Получить статус боя
function getBattleStatus(adventureId) {
  const battle = getBattle(adventureId);
  if (!battle) return null;
  
  return {
    turn: battle.turn,
    waitingForPlayer: battle.waitingForPlayer,
    party: battle.party.map(p => ({
      userId: p.userId,
      username: p.username,
      role: p.role,
      hp: p.hp,
      maxHP: p.maxHP,
      isDead: p.isDead,
      isDefending: p.isDefending
    })),
    enemies: battle.enemies.map(e => ({
      name: e.name,
      hp: e.hp,
      maxHP: e.maxHP,
      isDead: e.isDead
    })),
    battleLog: battle.battleLog.slice(-5) // Последние 5 сообщений
  };
}

module.exports = {
  createBattle,
  getBattle,
  deleteBattle,
  executePlayerTurn,
  executeEnemyTurn,
  getBattleStatus,
  activeBattles
};