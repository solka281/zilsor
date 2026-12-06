// Система способностей рас для приключений
// Способности адаптируются под выбранную роль

// Применить способность расы в зависимости от роли
function applyRaceAbilityByRole(player, role, targets, battleContext) {
  if (!player.specialAbility) return null;
  
  const ability = player.specialAbility.toLowerCase();
  let result = null;
  
  // ФЕНИКС - Возрождение
  if (ability.includes('возрождение')) {
    if (role === 'HEALER') {
      // Целитель: воскрешает союзника с 30% HP
      result = {
        type: 'resurrect',
        value: 0.3,
        message: '🔥 Феникс воскрешает павшего союзника!'
      };
    } else if (role === 'SUPPORT') {
      // Поддержка: дает всем союзникам щит на 20% HP
      result = {
        type: 'shield_all',
        value: 0.2,
        message: '🔥 Пламя феникса защищает всех!'
      };
    } else {
      // DPS/Tank: обычная способность - возрождение себя
      result = {
        type: 'self_revive',
        value: 0.5,
        message: '🔥 Феникс возрождается из пепла!'
      };
    }
  }
  
  // ВАМПИР - Кровопийство
  else if (ability.includes('кровопийство')) {
    if (role === 'HEALER') {
      // Целитель: лечит союзника и себя на 25% от урона
      result = {
        type: 'heal_and_self',
        value: 0.25,
        message: '🩸 Вампир делится жизненной силой!'
      };
    } else if (role === 'TANK') {
      // Танк: поглощает урон и лечится
      result = {
        type: 'lifesteal_tank',
        value: 0.3,
        message: '🩸 Вампир поглощает жизненную силу!'
      };
    } else {
      // DPS: высасывает HP врага
      result = {
        type: 'lifesteal_damage',
        value: 0.15,
        damageMultiplier: 1.15,
        message: '🩸 Кровопийство! +15% урона и восстановление HP'
      };
    }
  }
  
  // ЛИЧ - Некромантия
  else if (ability.includes('некромантия') || ability.includes('темная магия')) {
    if (role === 'HEALER') {
      // Целитель: призывает духа-целителя
      result = {
        type: 'summon_healer',
        creature: {
          name: 'Дух-целитель',
          hp: Math.floor(player.maxHP * 0.3),
          heal_power: Math.floor(player.attack * 0.5)
        },
        message: '💀 Лич призывает духа-целителя!'
      };
    } else if (role === 'TANK') {
      // Танк: призывает костяного стража
      result = {
        type: 'summon_tank',
        creature: {
          name: 'Костяной страж',
          hp: Math.floor(player.maxHP * 0.8),
          defense: Math.floor(player.defense * 0.6),
          taunt: true
        },
        message: '💀 Лич призывает костяного стража!'
      };
    } else {
      // DPS: призывает скелетов-воинов
      result = {
        type: 'summon_skeletons',
        count: 2,
        creatures: [
          {
            name: 'Скелет-воин',
            hp: Math.floor(player.maxHP * 0.4),
            attack: Math.floor(player.attack * 0.5)
          },
          {
            name: 'Скелет-лучник',
            hp: Math.floor(player.maxHP * 0.3),
            attack: Math.floor(player.attack * 0.6)
          }
        ],
        message: '💀 Лич призывает армию нежити!'
      };
    }
  }
  
  // ДРАКОН - Драконья мощь
  else if (ability.includes('драконья мощь')) {
    if (role === 'HEALER') {
      // Целитель: драконье дыхание лечит всех союзников
      result = {
        type: 'heal_all',
        value: Math.floor(player.attack * 0.8),
        message: '🐉 Драконье дыхание исцеляет союзников!'
      };
    } else if (role === 'SUPPORT') {
      // Поддержка: усиливает всех союзников на 40%
      result = {
        type: 'buff_all',
        attackBonus: 0.4,
        defenseBonus: 0.4,
        duration: 3,
        message: '🐉 Драконья мощь усиливает всех! +40% к атаке и защите на 3 хода'
      };
    } else if (role === 'TANK') {
      // Танк: драконья чешуя - огромная защита
      result = {
        type: 'dragon_scales',
        defenseBonus: 0.6,
        damageReflect: 0.3,
        duration: 2,
        message: '🐉 Драконья чешуя! +60% защиты и 30% отражения урона'
      };
    } else {
      // DPS: огненное дыхание по всем врагам
      result = {
        type: 'aoe_damage',
        damageMultiplier: 1.8,
        targets: 'all_enemies',
        message: '🐉 Огненное дыхание дракона!'
      };
    }
  }
  
  // АНГЕЛ - Божественная защита
  else if (ability.includes('божественная защита')) {
    if (role === 'HEALER') {
      // Целитель: божественное исцеление
      result = {
        type: 'divine_heal',
        value: Math.floor(player.attack * 1.2),
        removeDebuffs: true,
        message: '✨ Божественное исцеление! Снимает все негативные эффекты'
      };
    } else if (role === 'SUPPORT') {
      // Поддержка: благословение на всех
      result = {
        type: 'blessing',
        healOverTime: Math.floor(player.attack * 0.3),
        defenseBonus: 0.25,
        duration: 3,
        message: '✨ Благословение ангела! Регенерация и +25% защиты на 3 хода'
      };
    } else if (role === 'TANK') {
      // Танк: божественный щит
      result = {
        type: 'divine_shield',
        damageReduction: 0.5,
        duration: 2,
        message: '✨ Божественный щит! -50% получаемого урона на 2 хода'
      };
    } else {
      // DPS: святой удар
      result = {
        type: 'holy_strike',
        damageMultiplier: 1.5,
        ignoreDefense: 0.3,
        message: '✨ Святой удар! Игнорирует 30% защиты'
      };
    }
  }
  
  // ЭЛЕМЕНТАЛЬ - Стихийная мощь
  else if (ability.includes('стихийная мощь')) {
    if (role === 'HEALER') {
      // Целитель: водная стихия - лечение
      result = {
        type: 'water_heal',
        value: Math.floor(player.attack * 0.9),
        healOverTime: Math.floor(player.attack * 0.2),
        duration: 2,
        message: '💧 Водная стихия! Лечение + регенерация на 2 хода'
      };
    } else if (role === 'SUPPORT') {
      // Поддержка: воздушная стихия - ускорение
      result = {
        type: 'wind_buff',
        speedBonus: 0.5,
        dodgeBonus: 0.3,
        duration: 3,
        message: '💨 Воздушная стихия! +50% скорости и +30% уклонения на 3 хода'
      };
    } else if (role === 'TANK') {
      // Танк: земная стихия - защита
      result = {
        type: 'earth_defense',
        defenseBonus: 0.8,
        hpBonus: 0.3,
        duration: 2,
        message: '🪨 Земная стихия! +80% защиты и +30% HP на 2 хода'
      };
    } else {
      // DPS: огненная стихия - урон
      result = {
        type: 'fire_damage',
        damageMultiplier: 2.0,
        burnDamage: Math.floor(player.attack * 0.3),
        burnDuration: 2,
        message: '🔥 Огненная стихия! Двойной урон + поджог на 2 хода'
      };
    }
  }
  
  // ДЖИНН - Магия желаний
  else if (ability.includes('магия желаний')) {
    if (role === 'HEALER') {
      // Целитель: желание исцеления
      result = {
        type: 'wish_heal',
        value: Math.floor(player.attack * 1.5),
        fullHealChance: 0.2,
        message: '✨ Желание исцеления! (20% шанс полного восстановления)'
      };
    } else if (role === 'SUPPORT') {
      // Поддержка: желание силы
      result = {
        type: 'wish_power',
        attackBonus: 0.6,
        critBonus: 0.3,
        duration: 3,
        message: '✨ Желание силы! +60% атаки и +30% крита на 3 хода'
      };
    } else {
      // DPS/Tank: тройной урон
      result = {
        type: 'triple_damage',
        damageMultiplier: 3.0,
        chance: 0.2,
        message: '✨ Магия желаний! Тройной урон!'
      };
    }
  }
  
  // ТИТАН - Титаническая мощь
  else if (ability.includes('титаническая мощь')) {
    if (role === 'HEALER') {
      // Целитель: титаническая жизненная сила
      result = {
        type: 'titan_heal',
        value: Math.floor(player.attack * 2.0),
        maxHpBonus: 0.2,
        message: '⚡ Титаническая жизненная сила! Огромное исцеление +20% к макс. HP'
      };
    } else if (role === 'SUPPORT') {
      // Поддержка: титаническое благословение
      result = {
        type: 'titan_blessing',
        allStatsBonus: 0.5,
        duration: 2,
        message: '⚡ Титаническое благословение! +50% ко всем характеристикам на 2 хода'
      };
    } else if (role === 'TANK') {
      // Танк: титаническая стойкость
      result = {
        type: 'titan_defense',
        damageReduction: 0.7,
        taunt: true,
        duration: 2,
        message: '⚡ Титаническая стойкость! -70% урона и провокация на 2 хода'
      };
    } else {
      // DPS: титанический удар
      result = {
        type: 'titan_strike',
        damageMultiplier: 2.5,
        stunChance: 0.3,
        message: '⚡ ТИТАНИЧЕСКИЙ УДАР! (30% шанс оглушения)'
      };
    }
  }
  
  // БОГ ВОЙНЫ - Божественная ярость
  else if (ability.includes('божественная ярость')) {
    if (role === 'HEALER') {
      // Целитель: божественное воскрешение
      result = {
        type: 'god_resurrect',
        value: 0.8,
        invulnerability: 1,
        message: '⚔️ Божественное воскрешение! Союзник возвращается с 80% HP и неуязвимостью'
      };
    } else if (role === 'SUPPORT') {
      // Поддержка: боевой клич
      result = {
        type: 'war_cry',
        attackBonus: 0.8,
        critBonus: 0.5,
        duration: 3,
        message: '⚔️ БОЕВОЙ КЛИЧ! +80% атаки и +50% крита на 3 хода'
      };
    } else if (role === 'TANK') {
      // Танк: неуязвимость
      result = {
        type: 'invulnerability',
        duration: 2,
        taunt: true,
        message: '⚔️ БОЖЕСТВЕННАЯ ЯРОСТЬ! Неуязвимость на 2 хода!'
      };
    } else {
      // DPS: берсерк
      result = {
        type: 'berserk',
        damageMultiplier: 3.0,
        multiHit: 2,
        message: '⚔️ БОЖЕСТВЕННАЯ ЯРОСТЬ! Тройной урон + двойной удар!'
      };
    }
  }
  
  // ДРЕВНИЙ - Первородная сила
  else if (ability.includes('первородная сила')) {
    if (role === 'HEALER') {
      // Целитель: первородное исцеление
      result = {
        type: 'primordial_heal',
        fullHeal: true,
        resurrectAll: true,
        message: '🌌 ПЕРВОРОДНОЕ ИСЦЕЛЕНИЕ! Полное восстановление всех!'
      };
    } else if (role === 'SUPPORT') {
      // Поддержка: контроль реальности
      result = {
        type: 'reality_control',
        allStatsBonus: 1.0,
        duration: 3,
        message: '🌌 КОНТРОЛЬ РЕАЛЬНОСТИ! Удвоение всех характеристик на 3 хода!'
      };
    } else if (role === 'TANK') {
      // Танк: первородный барьер
      result = {
        type: 'primordial_barrier',
        absorbDamage: 999999,
        reflectDamage: 0.5,
        duration: 2,
        message: '🌌 ПЕРВОРОДНЫЙ БАРЬЕР! Поглощение урона и 50% отражения!'
      };
    } else {
      // DPS: первородное уничтожение
      result = {
        type: 'primordial_destruction',
        damageMultiplier: 5.0,
        ignoreDefense: 1.0,
        message: '🌌 ПЕРВОРОДНОЕ УНИЧТОЖЕНИЕ! Урон x5 с игнорированием защиты!'
      };
    }
  }
  
  // Остальные расы - базовые способности
  else {
    result = getBasicAbility(player, role);
  }
  
  return result;
}

// Базовые способности для остальных рас
function getBasicAbility(player, role) {
  const ability = player.specialAbility.toLowerCase();
  
  // Орк/Оборотень - Ярость
  if (ability.includes('ярость')) {
    if (role === 'HEALER') {
      return {
        type: 'rage_heal',
        value: Math.floor(player.attack * 0.7),
        message: '😡 Ярость исцеления!'
      };
    } else if (role === 'SUPPORT') {
      return {
        type: 'rage_buff',
        attackBonus: 0.3,
        duration: 2,
        message: '😡 Ярость усиливает союзников! +30% атаки'
      };
    } else {
      return {
        type: 'rage_damage',
        damageMultiplier: 1.3,
        message: '😡 Ярость! +30% урона'
      };
    }
  }
  
  // Темный эльф - Теневой удар
  else if (ability.includes('теневой удар')) {
    if (role === 'HEALER') {
      return {
        type: 'shadow_heal',
        value: Math.floor(player.attack * 0.6),
        stealthHeal: true,
        message: '🌑 Теневое исцеление!'
      };
    } else {
      return {
        type: 'shadow_strike',
        damageMultiplier: 1.5,
        critChance: 0.2,
        message: '🌑 Теневой удар! Критический урон'
      };
    }
  }
  
  // Драконорожденный - Огненное дыхание
  else if (ability.includes('огненное дыхание')) {
    if (role === 'HEALER') {
      return {
        type: 'fire_heal',
        value: Math.floor(player.attack * 0.7),
        message: '🔥 Теплое пламя исцеляет!'
      };
    } else {
      return {
        type: 'fire_breath',
        damageMultiplier: 1.25,
        burnDamage: Math.floor(player.attack * 0.2),
        message: '🔥 Огненное дыхание!'
      };
    }
  }
  
  // Минотавр - Бычий натиск
  else if (ability.includes('бычий натиск')) {
    if (role === 'TANK') {
      return {
        type: 'bull_charge',
        damageMultiplier: 1.3,
        taunt: true,
        message: '🐂 Бычий натиск! Провокация врагов'
      };
    } else {
      return {
        type: 'bull_damage',
        damageMultiplier: 1.3,
        message: '🐂 Бычий натиск!'
      };
    }
  }
  
  // Кентавр - Скоростная атака
  else if (ability.includes('скоростная атака')) {
    if (role === 'SUPPORT') {
      return {
        type: 'speed_buff',
        speedBonus: 0.3,
        duration: 2,
        message: '🏹 Ускорение! +30% скорости'
      };
    } else {
      return {
        type: 'double_attack',
        damageMultiplier: 1.0,
        hits: 2,
        message: '🏹 Двойной удар!'
      };
    }
  }
  
  // Нежить - Нежизнь
  else if (ability.includes('нежизнь')) {
    if (role === 'TANK') {
      return {
        type: 'undead_defense',
        defenseBonus: 0.2,
        damageReduction: 0.2,
        message: '💀 Сила нежизни! +20% защиты'
      };
    } else {
      return {
        type: 'undead_strike',
        damageMultiplier: 1.2,
        message: '💀 Удар нежити!'
      };
    }
  }
  
  // Полуорк - Гибридная сила
  else if (ability.includes('гибридная сила')) {
    return {
      type: 'hybrid_power',
      allStatsBonus: 0.1,
      duration: 2,
      message: '💪 Гибридная сила! +10% ко всем характеристикам'
    };
  }
  
  // Демон - Адское пламя
  else if (ability.includes('адское пламя')) {
    if (role === 'HEALER') {
      return {
        type: 'hell_heal',
        value: Math.floor(player.attack * 0.8),
        message: '🔥 Адское пламя исцеляет!'
      };
    } else {
      return {
        type: 'hell_fire',
        damageMultiplier: 1.2,
        critBonus: 0.2,
        message: '🔥 Адское пламя! +20% крит урона'
      };
    }
  }
  
  // Дварф - Стойкость
  else if (ability.includes('стойкость')) {
    if (role === 'TANK') {
      return {
        type: 'dwarf_defense',
        damageReduction: 0.15,
        duration: 2,
        message: '🛡️ Стойкость дварфа! -15% получаемого урона'
      };
    } else {
      return {
        type: 'dwarf_strike',
        damageMultiplier: 1.1,
        message: '🛡️ Мощный удар!'
      };
    }
  }
  
  // Гном - Инженерия
  else if (ability.includes('инженерия')) {
    if (role === 'SUPPORT') {
      return {
        type: 'engineering',
        itemBonus: 0.2,
        duration: 3,
        message: '🔧 Инженерия! +20% к эффективности предметов'
      };
    } else {
      return {
        type: 'gadget_damage',
        damageMultiplier: 1.15,
        message: '🔧 Гаджет наносит урон!'
      };
    }
  }
  
  // Эльф - Меткость
  else if (ability.includes('меткость')) {
    return {
      type: 'precision',
      damageMultiplier: 1.1,
      critChance: 0.25,
      message: '🎯 Меткий выстрел!'
    };
  }
  
  // Человек - Адаптация
  else if (ability.includes('адаптация')) {
    return {
      type: 'adaptation',
      expBonus: 0.05,
      message: '👤 Адаптация! +5% опыта'
    };
  }
  
  // Дефолтная способность
  return {
    type: 'basic_ability',
    damageMultiplier: 1.1,
    message: '✨ Расовая способность!'
  };
}

module.exports = {
  applyRaceAbilityByRole,
  getBasicAbility
};
