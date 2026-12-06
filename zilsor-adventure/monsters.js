// Монстры и боссы для подземелий

// Генерация монстров для этапа
function generateMonstersForStage(dungeonLevel, stage, partySize) {
  const baseHP = 50 + (dungeonLevel * 30);
  const baseAttack = 15 + (dungeonLevel * 5);
  const baseDefense = 10 + (dungeonLevel * 3);
  
  // Количество монстров зависит от размера группы
  const monsterCount = Math.min(partySize, 3 + Math.floor(stage / 2));
  
  const monsters = [];
  
  for (let i = 0; i < monsterCount; i++) {
    const monsterType = getRandomMonsterType(dungeonLevel);
    monsters.push({
      id: `monster_${stage}_${i}`,
      name: monsterType.name,
      hp: Math.floor(baseHP * monsterType.hpMultiplier),
      attack: Math.floor(baseAttack * monsterType.attackMultiplier),
      defense: Math.floor(baseDefense * monsterType.defenseMultiplier),
      speed: 80 + Math.floor(Math.random() * 40),
      isBoss: false
    });
  }
  
  return monsters;
}

// Генерация босса
function generateBoss(dungeonId, partySize) {
  const bosses = {
    1: {
      name: 'Королева пауков',
      description: 'Огромный паук с ядовитыми клыками',
      hpMultiplier: 3.0,
      attackMultiplier: 1.5,
      defenseMultiplier: 1.2,
      speed: 120,
      abilities: ['poison_bite', 'web_trap']
    },
    2: {
      name: 'Древний страж',
      description: 'Каменный голем, охраняющий храм',
      hpMultiplier: 4.0,
      attackMultiplier: 1.8,
      defenseMultiplier: 2.0,
      speed: 60,
      abilities: ['stone_skin', 'earthquake']
    },
    3: {
      name: 'Огненный дракон',
      description: 'Могучий дракон, повелитель огня',
      hpMultiplier: 5.0,
      attackMultiplier: 2.5,
      defenseMultiplier: 1.8,
      speed: 150,
      abilities: ['fire_breath', 'wing_attack', 'inferno']
    }
  };
  
  const bossData = bosses[dungeonId];
  if (!bossData) return null;
  
  const baseHP = 200 + (dungeonId * 100);
  const baseAttack = 30 + (dungeonId * 15);
  const baseDefense = 20 + (dungeonId * 10);
  
  // Босс масштабируется по размеру группы
  const partyMultiplier = 0.7 + (partySize * 0.15);
  
  return {
    id: `boss_${dungeonId}`,
    name: bossData.name,
    description: bossData.description,
    hp: Math.floor(baseHP * bossData.hpMultiplier * partyMultiplier),
    attack: Math.floor(baseAttack * bossData.attackMultiplier),
    defense: Math.floor(baseDefense * bossData.defenseMultiplier),
    speed: bossData.speed,
    abilities: bossData.abilities,
    isBoss: true
  };
}

// Получить случайный тип монстра
function getRandomMonsterType(dungeonLevel) {
  const monsterTypes = [
    // Уровень 1
    { name: 'Гигантский паук', hpMultiplier: 1.0, attackMultiplier: 0.8, defenseMultiplier: 0.7, minLevel: 1 },
    { name: 'Гоблин-разбойник', hpMultiplier: 0.8, attackMultiplier: 1.0, defenseMultiplier: 0.6, minLevel: 1 },
    { name: 'Летучая мышь', hpMultiplier: 0.6, attackMultiplier: 0.9, defenseMultiplier: 0.5, minLevel: 1 },
    { name: 'Скелет-воин', hpMultiplier: 0.9, attackMultiplier: 0.9, defenseMultiplier: 0.8, minLevel: 1 },
    
    // Уровень 5
    { name: 'Каменный голем', hpMultiplier: 1.5, attackMultiplier: 1.0, defenseMultiplier: 1.5, minLevel: 5 },
    { name: 'Призрак', hpMultiplier: 0.8, attackMultiplier: 1.3, defenseMultiplier: 0.7, minLevel: 5 },
    { name: 'Орк-берсерк', hpMultiplier: 1.2, attackMultiplier: 1.4, defenseMultiplier: 0.9, minLevel: 5 },
    { name: 'Темный маг', hpMultiplier: 0.7, attackMultiplier: 1.5, defenseMultiplier: 0.6, minLevel: 5 },
    
    // Уровень 10
    { name: 'Огненный элементаль', hpMultiplier: 1.3, attackMultiplier: 1.6, defenseMultiplier: 1.0, minLevel: 10 },
    { name: 'Ледяной тролль', hpMultiplier: 1.8, attackMultiplier: 1.3, defenseMultiplier: 1.4, minLevel: 10 },
    { name: 'Демон-страж', hpMultiplier: 1.4, attackMultiplier: 1.7, defenseMultiplier: 1.2, minLevel: 10 },
    { name: 'Драконорожденный воин', hpMultiplier: 1.5, attackMultiplier: 1.5, defenseMultiplier: 1.3, minLevel: 10 }
  ];
  
  // Фильтруем монстров по уровню подземелья
  const availableMonsters = monsterTypes.filter(m => m.minLevel <= dungeonLevel);
  
  return availableMonsters[Math.floor(Math.random() * availableMonsters.length)];
}

// Выполнить способность босса
function executeBossAbility(boss, battle) {
  if (!boss.abilities || boss.abilities.length === 0) return null;
  
  const ability = boss.abilities[Math.floor(Math.random() * boss.abilities.length)];
  
  switch (ability) {
    case 'poison_bite':
      // Ядовитый укус - наносит урон + яд на 3 хода
      const target = battle.party.find(p => !p.isDead);
      if (target) {
        const damage = Math.floor(boss.attack * 1.2);
        target.hp = Math.max(0, target.hp - damage);
        target.debuffs.push({
          type: 'poison',
          damage: Math.floor(boss.attack * 0.2),
          duration: 3
        });
        return {
          message: `🕷️ ${boss.name} использует Ядовитый укус! ${target.username} получает ${damage} урона и отравлен!`,
          damage
        };
      }
      break;
      
    case 'web_trap':
      // Паутина - замедляет всех игроков
      battle.party.forEach(p => {
        if (!p.isDead) {
          p.debuffs.push({
            type: 'slow',
            value: 0.5,
            duration: 2
          });
        }
      });
      return {
        message: `🕸️ ${boss.name} опутывает всех паутиной! Скорость снижена на 2 хода!`
      };
      
    case 'stone_skin':
      // Каменная кожа - увеличивает защиту
      boss.buffs = boss.buffs || [];
      boss.buffs.push({
        type: 'defense',
        value: 0.5,
        duration: 3
      });
      return {
        message: `🪨 ${boss.name} активирует Каменную кожу! Защита увеличена на 3 хода!`
      };
      
    case 'earthquake':
      // Землетрясение - урон всем игрокам
      let totalDamage = 0;
      battle.party.forEach(p => {
        if (!p.isDead) {
          const damage = Math.floor(boss.attack * 0.8);
          p.hp = Math.max(0, p.hp - damage);
          totalDamage += damage;
        }
      });
      return {
        message: `💥 ${boss.name} вызывает Землетрясение! Все получают урон!`,
        damage: totalDamage
      };
      
    case 'fire_breath':
      // Огненное дыхание - урон всем + поджог
      let fireDamage = 0;
      battle.party.forEach(p => {
        if (!p.isDead) {
          const damage = Math.floor(boss.attack * 1.5);
          p.hp = Math.max(0, p.hp - damage);
          p.debuffs.push({
            type: 'burn',
            damage: Math.floor(boss.attack * 0.3),
            duration: 3
          });
          fireDamage += damage;
        }
      });
      return {
        message: `🔥 ${boss.name} выдыхает огонь! Все получают ${Math.floor(boss.attack * 1.5)} урона и горят!`,
        damage: fireDamage
      };
      
    case 'wing_attack':
      // Удар крыльями - отбрасывает случайного игрока
      const wingTarget = battle.party.filter(p => !p.isDead)[Math.floor(Math.random() * battle.party.filter(p => !p.isDead).length)];
      if (wingTarget) {
        const damage = Math.floor(boss.attack * 1.3);
        wingTarget.hp = Math.max(0, wingTarget.hp - damage);
        wingTarget.debuffs.push({
          type: 'stun',
          duration: 1
        });
        return {
          message: `💨 ${boss.name} бьет крыльями! ${wingTarget.username} получает ${damage} урона и оглушен!`,
          damage
        };
      }
      break;
      
    case 'inferno':
      // Инферно - мощная огненная атака
      let infernoDamage = 0;
      battle.party.forEach(p => {
        if (!p.isDead) {
          const damage = Math.floor(boss.attack * 2.0);
          p.hp = Math.max(0, p.hp - damage);
          infernoDamage += damage;
        }
      });
      return {
        message: `🔥💥 ${boss.name} использует ИНФЕРНО! Огромный урон всем!`,
        damage: infernoDamage
      };
  }
  
  return null;
}

module.exports = {
  generateMonstersForStage,
  generateBoss,
  executeBossAbility
};
