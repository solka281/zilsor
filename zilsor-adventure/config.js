module.exports = {
  BOT_TOKEN: process.env.BOT_TOKEN_ADVENTURE || process.env.BOT_TOKEN || '8743417992:AAGSQoM_NFjus_tFwe9AbSClkMUBqoN8t5c',
  
  // Константы игры
  MAX_PARTY_SIZE: 5, // Максимум игроков в группе
  DUNGEON_COOLDOWN: 300, // 5 минут между походами
  
  // Роли в группе
  ROLES: {
    DPS: {
      name: 'Атакующий',
      icon: '⚔️',
      description: 'Наносит урон врагам'
    },
    TANK: {
      name: 'Танк',
      icon: '🛡️',
      description: 'Защищает союзников, принимает урон на себя'
    },
    HEALER: {
      name: 'Целитель',
      icon: '💚',
      description: 'Лечит союзников'
    },
    SUPPORT: {
      name: 'Поддержка',
      icon: '✨',
      description: 'Усиливает союзников'
    }
  },
  
  // Подземелья
  DUNGEONS: [
    {
      id: 1,
      name: 'Забытая пещера',
      level: 1,
      min_players: 2,
      max_players: 5,
      stages: 3,
      boss_name: 'Королева пауков',
      rewards: {
        gold: 500,
        exp: 300
      }
    },
    {
      id: 2,
      name: 'Проклятый храм',
      level: 5,
      min_players: 3,
      max_players: 5,
      stages: 4,
      boss_name: 'Древний страж',
      rewards: {
        gold: 1000,
        exp: 600
      }
    },
    {
      id: 3,
      name: 'Логово дракона',
      level: 10,
      min_players: 4,
      max_players: 5,
      stages: 5,
      boss_name: 'Огненный дракон',
      rewards: {
        gold: 2500,
        exp: 1500
      }
    }
  ]
};
