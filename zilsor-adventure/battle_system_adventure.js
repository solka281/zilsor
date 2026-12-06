// Система пошагового боя для приключений
const raceAbilities = require('./race_abilities_adventure');

// Активные бои
const activeBattles = new Map(); // adventureId -> battleState

// Создать новый бой
function createBattle(adventureId, party, enemies, stage) {
  console.log(`🆕 Создание боя: adventureId=${adventureId}, участников=${party.length}, врагов=${enemies.length}, этап=${stage}`);
  
  const battle = {
    adventureId,
    stage,
    turn: 1,
    currentPlayerIndex: 0,
    party: party.map(member => ({
      userId: parseInt(member.userId || member.user_id), // Поддержка обоих форматов
      username: member.username,
      role: member.role,
      hp: member.hp,
      maxHP: member.maxHP,
      attack: member.attack,
      defense: member.defense,
      speed: member.speed,
      specialAbility: member.specialAbility,
      raceName: member.raceName,
      buffs: [],
      debuffs: [],
      isDead: false,
      isDefending: false,
      summonedCreatures: []
    })),
    enemies: enemies.map(enemy => ({
      id: enemy.id,
      name: enemy.name,
      hp: enemy.hp,
      maxHP: enemy.hp,
      attack: enemy.attack,
      defense: enemy.defense,
      speed: enemy.speed,
      isDead: false,
      isBoss: enemy.isBoss || false
    })),
    battleLog: [],
    status: 'active'
  };
  
  // Сортируем участников по скорости для определения порядка ходов
  const partyWithType = battle.party.map((unit, index) => ({
    unit,
    speed: unit.speed,
    isPlayer: true,
    index: index
  }));
  
  const enemiesWithType = battle.enemies.map((unit, index) => ({
    unit,
    speed: unit.speed,
    isPlayer: false,
    index: index
  }));
  
  battle.turnOrder = [...partyWithType, ...enemiesWithType]
    .sort((a, b) => b.speed - a.speed);
  
  activeBattles.set(adventureId, battle);
  console.log(`✅ Бой создан и сохранён! adventureId=${adventureId}, всего боёв: ${activeBattles.size}`);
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
  // ВАЖНО: Приводим userId к числу для корректного сравнения
  userId = parseInt(userId);
  
  console.log(`🎮 executePlayerTurn: adventureId=${adventureId}, userId=${userId}, action=${action}, targetId=${targetId}`);
  console.log(`🗺️ Активные бои:`, Array.from(activeBattles.keys()));
  
  const battle = getBattle(adventureId);
  if (!battle) {
    console.error(`❌ Бой не найден в activeBattles! adventureId=${adventureId}`);
    return { error: 'Бой не найден' };
  }
  
  console.log(`✅ Бой найден, участников: ${battle.party.length}`);
  
  // Находим игрока
  const player = battle.party.find(p => parseInt(p.userId) === userId);
  if (!player) {
    console.error(`❌ Игрок не найден! userId=${userId}`);
    return { error: 'Игрок не найден' };
  }
  
  // Проверяем, его ли сейчас ход
  const currentTurn = battle.turnOrder[battle.currentPlayerIndex];
  if (!currentTurn.isPlayer || parseInt(battle.party[currentTurn.index].userId) !== userId) {
    console.error(`❌ Сейчас не ваш ход! Ожидается: ${currentTurn.isPlayer ? battle.party[currentTurn.index].username : 'враг'}`);
    return { error: 'Сейчас не ваш ход' };
  }
  
  // Проверяем жив ли игрок
  if (player.isDead) {
    return { error: 'Вы мертвы' };
  }
  
  let result = {
    success: true,
    message: '',
    damage: 0,
    heal: 0,
    effects: []
  };
  
  // Применяем эффекты в начале хода
  applyStartOfTurnEffects(player, result);
  
  // Выполняем действие
  switch (action) {
    case 'attack':
      result = executeAttack(player, battle, targetId);
      break;
      
    case 'defend':
      result = executeDefend(player);
      break;
      
    case 'ability':
      result = executeAbility(player, battle, targetId);
      break;
      
    case 'heal':
      result = executeHeal(player, battle, targetId);
      break;
      
    case 'buff':
      result = executeBuff(player, battle, targetId);
      break;
      
    default:
      return { error: 'Неизвестное действие' };
  }
  
  // Добавляем в лог
  battle.battleLog.push({
    turn: battle.turn,
    userId,
    username: player.username,
    action,
    result
  });
  
  // Проверяем смерть врагов
  checkDeaths(battle);
  
  // Переходим к следующему ходу
  advanceTurn(battle);
  
  // Проверяем условия победы/поражения
  const battleStatus = checkBattleEnd(battle);
  if (battleStatus) {
    result.battleEnd = battleStatus;
  }
  
  return result;
}

// Выполнить атаку
function executeAttack(attacker, battle, targetIndex) {
  let target;
  
  // Определяем цель по индексу
  if (targetIndex !== null && targetIndex !== undefined) {
    target = battle.enemies[targetIndex];
    if (!target || target.isDead) {
      return { error: 'Цель не найдена или мертва' };
    }
  } else {
    // Выбираем случайного живого врага
    const aliveEnemies = battle.enemies.filter(e => !e.isDead);
    if (aliveEnemies.length === 0) {
      return { error: 'Нет живых врагов' };
    }
    target = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
  }
  
  // Рассчитываем урон
  let damage = calculateDamage(attacker, target);
  
  // Применяем баффы
  damage = applyBuffs(attacker, damage);
  
  // Применяем защиту цели
  damage = applyDefense(target, damage);
  
  // Наносим урон
  target.hp = Math.max(0, target.hp - damage);
  
  return {
    success: true,
    action: 'attack',
    attacker: attacker.username,
    target: target.name,
    damage,
    message: `⚔️ ${attacker.username} атакует ${target.name} и наносит ${damage} урона!`
  };
}

// Выполнить защиту
function executeDefend(player) {
  player.isDefending = true;
  
  return {
    success: true,
    action: 'defend',
    message: `🛡️ ${player.username} принимает защитную стойку!`
  };
}

// Выполнить исцеление (для целителя)
function executeHeal(healer, battle, targetIndex) {
  if (targetIndex === null || targetIndex === undefined) {
    return { error: 'Выберите цель для исцеления' };
  }
  
  const target = battle.party[targetIndex];
  if (!target || target.isDead) {
    return { error: 'Цель не найдена или мертва' };
  }
  
  // Сила исцеления = атака целителя * 1.5
  const healAmount = Math.floor(healer.attack * 1.5);
  const actualHeal = Math.min(healAmount, target.maxHP - target.hp);
  
  target.hp += actualHeal;
  
  return {
    success: true,
    action: 'heal',
    healer: healer.username,
    target: target.username,
    heal: actualHeal,
    message: `💚 ${healer.username} исцеляет ${target.username} на ${actualHeal} HP!`
  };
}

// Выполнить усиление (для поддержки)
function executeBuff(supporter, battle, targetIndex) {
  if (targetIndex === null || targetIndex === undefined) {
    return { error: 'Выберите цель для усиления' };
  }
  
  const target = battle.party[targetIndex];
  if (!target || target.isDead) {
    return { error: 'Цель не найдена или мертва' };
  }
  
  // Усиление: +30% к атаке и защите на 3 хода
  const buffPower = Math.floor(supporter.attack * 0.3);
  
  target.buffs.push({
    type: 'attack_boost',
    value: buffPower,
    duration: 3,
    source: supporter.username
  });
  
  target.buffs.push({
    type: 'defense_boost',
    value: buffPower,
    duration: 3,
    source: supporter.username
  });
  
  return {
    success: true,
    action: 'buff',
    supporter: supporter.username,
    target: target.username,
    buffValue: buffPower,
    message: `✨ ${supporter.username} усиливает ${target.username}! (+${buffPower} к атаке и защите на 3 хода)`
  };
}

// Выполнить способность
function executeAbility(player, battle, targetId) {
  // Получаем способность расы в зависимости от роли
  const abilityResult = raceAbilities.applyRaceAbilityByRole(
    player,
    player.role,
    battle.party,
    {}
  );
  
  if (!abilityResult) {
    return { error: 'Способность недоступна' };
  }
  
  let result = {
    success: true,
    action: 'ability',
    abilityType: abilityResult.type,
    message: abilityResult.message
  };
  
  // Применяем эффект способности
  switch (abilityResult.type) {
    case 'heal_all':
      // Лечим всех союзников
      battle.party.forEach(member => {
        if (!member.isDead) {
          const healAmount = Math.min(abilityResult.value, member.maxHP - member.hp);
          member.hp += healAmount;
          result.heal = (result.heal || 0) + healAmount;
        }
      });
      result.message += ` Восстановлено ${result.heal} HP`;
      break;
      
    case 'heal_and_self':
      // Лечим цель и себя
      const target = battle.party.find(p => p.userId === targetId);
      if (target && !target.isDead) {
        const healAmount = Math.floor(player.attack * abilityResult.value);
        target.hp = Math.min(target.maxHP, target.hp + healAmount);
        player.hp = Math.min(player.maxHP, player.hp + healAmount);
        result.heal = healAmount * 2;
        result.message += ` Восстановлено ${healAmount} HP цели и себе`;
      }
      break;
      
    case 'buff_all':
      // Усиливаем всех союзников
      battle.party.forEach(member => {
        if (!member.isDead) {
          member.buffs.push({
            type: 'attack',
            value: abilityResult.attackBonus,
            duration: abilityResult.duration
          });
          member.buffs.push({
            type: 'defense',
            value: abilityResult.defenseBonus,
            duration: abilityResult.duration
          });
        }
      });
      break;
      
    case 'aoe_damage':
      // Урон по всем врагам
      let totalDamage = 0;
      battle.enemies.forEach(enemy => {
        if (!enemy.isDead) {
          const damage = Math.floor(player.attack * abilityResult.damageMultiplier);
          enemy.hp = Math.max(0, enemy.hp - damage);
          totalDamage += damage;
        }
      });
      result.damage = totalDamage;
      result.message += ` Нанесено ${totalDamage} урона всем врагам!`;
      break;
      
    case 'summon_skeletons':
      // Призываем скелетов
      abilityResult.creatures.forEach(creature => {
        player.summonedCreatures.push({
          name: creature.name,
          hp: creature.hp,
          maxHP: creature.hp,
          attack: creature.attack,
          isDead: false
        });
      });
      result.message += ` Призвано существ: ${abilityResult.count}`;
      break;
      
    case 'summon_tank':
      // Призываем танка
      player.summonedCreatures.push({
        name: abilityResult.creature.name,
        hp: abilityResult.creature.hp,
        maxHP: abilityResult.creature.hp,
        defense: abilityResult.creature.defense,
        taunt: true,
        isDead: false
      });
      result.message += ` Призван ${abilityResult.creature.name}!`;
      break;
      
    case 'summon_healer':
      // Призываем целителя
      player.summonedCreatures.push({
        name: abilityResult.creature.name,
        hp: abilityResult.creature.hp,
        maxHP: abilityResult.creature.hp,
        healPower: abilityResult.creature.heal_power,
        isDead: false
      });
      result.message += ` Призван ${abilityResult.creature.name}!`;
      break;
      
    case 'resurrect':
      // Воскрешаем союзника
      const deadAlly = battle.party.find(p => p.isDead);
      if (deadAlly) {
        deadAlly.isDead = false;
        deadAlly.hp = Math.floor(deadAlly.maxHP * abilityResult.value);
        result.message += ` ${deadAlly.username} воскрешен с ${deadAlly.hp} HP!`;
      }
      break;
      
    case 'invulnerability':
      // Неуязвимость
      player.buffs.push({
        type: 'invulnerable',
        duration: abilityResult.duration
      });
      if (abilityResult.taunt) {
        player.buffs.push({
          type: 'taunt',
          duration: abilityResult.duration
        });
      }
      break;
      
    default:
      // Базовая способность - урон
      const enemy = battle.enemies.find(e => !e.isDead);
      if (enemy) {
        const damage = Math.floor(player.attack * (abilityResult.damageMultiplier || 1.5));
        enemy.hp = Math.max(0, enemy.hp - damage);
        result.damage = damage;
        result.message += ` Нанесено ${damage} урона!`;
      }
  }
  
  return result;
}

// Рассчитать урон
function calculateDamage(attacker, defender) {
  let baseDamage = attacker.attack - (defender.defense * 0.3);
  baseDamage = Math.max(5, baseDamage);
  
  // Разброс урона ±10%
  const variance = 0.9 + Math.random() * 0.2;
  return Math.floor(baseDamage * variance);
}

// Применить баффы
function applyBuffs(unit, value) {
  let multiplier = 1.0;
  
  unit.buffs.forEach(buff => {
    if (buff.type === 'attack') {
      multiplier += buff.value;
    }
  });
  
  return Math.floor(value * multiplier);
}

// Применить защиту
function applyDefense(defender, damage) {
  if (defender.isDefending) {
    damage = Math.floor(damage * 0.5);
    defender.isDefending = false;
  }
  
  // Проверяем неуязвимость
  const invulnerable = defender.buffs?.some(b => b.type === 'invulnerable');
  if (invulnerable) {
    return 0;
  }
  
  return damage;
}

// Применить эффекты в начале хода
function applyStartOfTurnEffects(unit, result) {
  // Уменьшаем длительность баффов
  unit.buffs = unit.buffs.filter(buff => {
    buff.duration--;
    return buff.duration > 0;
  });
  
  // Уменьшаем длительность дебаффов
  unit.debuffs = unit.debuffs?.filter(debuff => {
    debuff.duration--;
    
    // Применяем эффект дебаффа
    if (debuff.type === 'burn') {
      unit.hp = Math.max(0, unit.hp - debuff.damage);
      result.effects.push(`🔥 Горение: -${debuff.damage} HP`);
    }
    
    return debuff.duration > 0;
  }) || [];
}

// Проверить смерти
function checkDeaths(battle) {
  battle.party.forEach(member => {
    if (member.hp <= 0 && !member.isDead) {
      member.isDead = true;
      battle.battleLog.push({
        type: 'death',
        message: `💀 ${member.username} пал в бою!`
      });
    }
  });
  
  battle.enemies.forEach(enemy => {
    if (enemy.hp <= 0 && !enemy.isDead) {
      enemy.isDead = true;
      battle.battleLog.push({
        type: 'death',
        message: `💀 ${enemy.name} повержен!`
      });
    }
  });
}

// Перейти к следующему ходу
function advanceTurn(battle) {
  battle.currentPlayerIndex++;
  
  // Если прошли всех участников - новый раунд
  if (battle.currentPlayerIndex >= battle.turnOrder.length) {
    battle.currentPlayerIndex = 0;
    battle.turn++;
    
    // Ходы призванных существ
    executeSummonedCreaturesTurns(battle);
  }
  
  // Пропускаем мертвых
  while (battle.currentPlayerIndex < battle.turnOrder.length) {
    const current = battle.turnOrder[battle.currentPlayerIndex];
    const unit = current.isPlayer ? 
      battle.party[current.index] : 
      battle.enemies[current.index];
    
    if (!unit.isDead) {
      // Нашли живого участника - останавливаемся
      // Ход врага будет выполнен в bot.js через executeEnemyTurn
      break;
    } else {
      battle.currentPlayerIndex++;
    }
  }
}

// Выполнить ход врага
function executeEnemyTurn(battle, enemy) {
  // Враг атакует случайного живого игрока
  const alivePlayers = battle.party.filter(p => !p.isDead);
  if (alivePlayers.length === 0) return;
  
  // Проверяем провокацию
  const taunter = alivePlayers.find(p => p.buffs.some(b => b.type === 'taunt'));
  const target = taunter || alivePlayers[Math.floor(Math.random() * alivePlayers.length)];
  
  const damage = calculateDamage(enemy, target);
  const finalDamage = applyDefense(target, damage);
  
  target.hp = Math.max(0, target.hp - finalDamage);
  
  battle.battleLog.push({
    turn: battle.turn,
    action: 'enemy_attack',
    attacker: enemy.name,
    target: target.username,
    damage: finalDamage,
    message: `⚔️ ${enemy.name} атакует ${target.username} и наносит ${finalDamage} урона!`
  });
}

// Выполнить ходы призванных существ
function executeSummonedCreaturesTurns(battle) {
  battle.party.forEach(player => {
    if (player.summonedCreatures && player.summonedCreatures.length > 0) {
      player.summonedCreatures.forEach(creature => {
        if (!creature.isDead) {
          if (creature.healPower) {
            // Целитель лечит
            const target = battle.party.find(p => !p.isDead && p.hp < p.maxHP);
            if (target) {
              const heal = Math.min(creature.healPower, target.maxHP - target.hp);
              target.hp += heal;
              battle.battleLog.push({
                type: 'summon_action',
                message: `💚 ${creature.name} лечит ${target.username} на ${heal} HP`
              });
            }
          } else if (creature.attack) {
            // Атакующий атакует
            const enemy = battle.enemies.find(e => !e.isDead);
            if (enemy) {
              const damage = Math.floor(creature.attack * 0.8);
              enemy.hp = Math.max(0, enemy.hp - damage);
              battle.battleLog.push({
                type: 'summon_action',
                message: `⚔️ ${creature.name} атакует ${enemy.name} и наносит ${damage} урона`
              });
            }
          }
        }
      });
    }
  });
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

// Получить текущее состояние боя
function getBattleStatus(adventureId) {
  const battle = getBattle(adventureId);
  if (!battle) return null;
  
  const current = battle.turnOrder[battle.currentPlayerIndex];
  const currentUnit = current.isPlayer ? 
    battle.party[current.index] : 
    battle.enemies[current.index];
  
  return {
    turn: battle.turn,
    currentPlayer: current.isPlayer ? currentUnit.username : null,
    currentEnemy: !current.isPlayer ? currentUnit.name : null,
    party: battle.party.map(p => ({
      username: p.username,
      role: p.role,
      hp: p.hp,
      maxHP: p.maxHP,
      isDead: p.isDead,
      buffs: p.buffs.length,
      summons: p.summonedCreatures?.length || 0
    })),
    enemies: battle.enemies.map(e => ({
      name: e.name,
      hp: e.hp,
      maxHP: e.maxHP,
      isDead: e.isDead
    })),
    battleLog: battle.battleLog.slice(-5), // Последние 5 записей
    status: battle.status
  };
}

module.exports = {
  createBattle,
  getBattle,
  deleteBattle,
  executePlayerTurn,
  getBattleStatus,
  activeBattles  // Экспортируем для отладки
};
