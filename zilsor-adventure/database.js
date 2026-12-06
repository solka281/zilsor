const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Определяем путь к базе данных
let dbPath;

// Проверяем переменные окружения Railway
console.log('🔍 Проверка переменных окружения:');
console.log('  RAILWAY_VOLUME_MOUNT_PATH:', process.env.RAILWAY_VOLUME_MOUNT_PATH);
console.log('  RAILWAY_ENVIRONMENT:', process.env.RAILWAY_ENVIRONMENT);

// Если есть переменная RAILWAY_VOLUME_MOUNT_PATH - используем её
if (process.env.RAILWAY_VOLUME_MOUNT_PATH) {
  dbPath = path.join(process.env.RAILWAY_VOLUME_MOUNT_PATH, 'game.db');
  console.log(`📁 Railway Volume обнаружен: ${process.env.RAILWAY_VOLUME_MOUNT_PATH}`);
  console.log(`📁 Путь к БД: ${dbPath}`);
  
  // Проверяем существует ли файл
  if (fs.existsSync(dbPath)) {
    console.log(`✅ База данных найдена: ${dbPath}`);
  } else {
    console.log(`⚠️ База данных не найдена: ${dbPath}`);
    console.log(`⚠️ Убедитесь что основной бот создал game.db в Volume`);
  }
} 
// Если запущено на Railway но нет переменной - пробуем стандартный путь
else if (process.env.RAILWAY_ENVIRONMENT) {
  // Стандартный путь Railway Volume
  dbPath = '/app/data/game.db';
  console.log(`📁 Railway обнаружен, используем стандартный путь: ${dbPath}`);
  
  if (fs.existsSync(dbPath)) {
    console.log(`✅ База данных найдена: ${dbPath}`);
  } else {
    console.log(`⚠️ База данных не найдена: ${dbPath}`);
  }
} 
// Локальная разработка
else {
  dbPath = path.join(__dirname, '..', 'data', 'game.db');
  console.log(`📁 Локальная разработка, путь: ${dbPath}`);
  
  // Создаем папку data если её нет
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
    console.log(`📁 Создана папка для базы данных: ${dbDir}`);
  }
}

console.log(`📁 Подключение к основной базе данных: ${dbPath}`);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Ошибка подключения к БД:', err);
  } else {
    console.log('✅ Подключение к БД успешно');
  }
});

// Инициализация таблиц для приключений
function initializeAdventureTables() {
  console.log('🎮 Инициализация таблиц для приключений...');
  
  db.serialize(() => {
    // Таблица лобби (групп)
    db.run(`CREATE TABLE IF NOT EXISTS adventure_lobbies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      leader_id INTEGER NOT NULL,
      dungeon_id INTEGER NOT NULL,
      status TEXT DEFAULT 'waiting',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      started_at TIMESTAMP,
      FOREIGN KEY (leader_id) REFERENCES players(user_id)
    )`);
    
    // Таблица участников лобби
    db.run(`CREATE TABLE IF NOT EXISTS lobby_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lobby_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      role TEXT NOT NULL,
      ready INTEGER DEFAULT 0,
      joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (lobby_id) REFERENCES adventure_lobbies(id),
      FOREIGN KEY (user_id) REFERENCES players(user_id),
      UNIQUE(lobby_id, user_id)
    )`);
    
    // Таблица активных приключений
    db.run(`CREATE TABLE IF NOT EXISTS active_adventures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lobby_id INTEGER NOT NULL,
      dungeon_id INTEGER NOT NULL,
      current_stage INTEGER DEFAULT 1,
      current_turn INTEGER DEFAULT 1,
      battle_state TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (lobby_id) REFERENCES adventure_lobbies(id)
    )`);
    
    // Таблица призванных существ (для лича и других)
    db.run(`CREATE TABLE IF NOT EXISTS summoned_creatures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      adventure_id INTEGER NOT NULL,
      summoner_id INTEGER NOT NULL,
      creature_type TEXT NOT NULL,
      hp INTEGER NOT NULL,
      max_hp INTEGER NOT NULL,
      attack INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (adventure_id) REFERENCES active_adventures(id),
      FOREIGN KEY (summoner_id) REFERENCES players(user_id)
    )`);
    
    // Таблица истории приключений
    db.run(`CREATE TABLE IF NOT EXISTS adventure_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lobby_id INTEGER NOT NULL,
      dungeon_id INTEGER NOT NULL,
      status TEXT NOT NULL,
      stages_completed INTEGER DEFAULT 0,
      total_damage INTEGER DEFAULT 0,
      completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (lobby_id) REFERENCES adventure_lobbies(id)
    )`);
    
    console.log('✅ Таблицы для приключений созданы');
  });
}

module.exports = {
  db,
  initializeAdventureTables
};
