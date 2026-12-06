#!/usr/bin/env node

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { Bot } from 'toki-api';
import crypto from 'crypto';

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

// Инициализация Express
const app = express();
const PORT = process.env.PORT || 3000;

// Инициализация бота Toki
const bot = new Bot(TOKI_BOT_TOKEN);

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

// Генерация случайного nonce для безопасности
function generateNonce() {
  return crypto.randomBytes(16).toString('hex');
}

// Хранилище сессий (в реальном проекте используйте Redis или базу данных)
const sessions = new Map();

/**
 * Проверка аутентификации пользователя
 */
function authenticate(req, res, next) {
  const token = req.headers['x-auth-token'] || req.query.token;
  
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: 'Требуется авторизация' });
  }
  
  req.user = sessions.get(token);
  next();
}

/**
 * Главная страница
 */
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="ru">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Zilsor Race - Toki WebApp</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
          color: #fff;
          min-height: 100vh;
          padding: 20px;
        }
        
        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }
        
        .header {
          text-align: center;
          margin-bottom: 40px;
          padding: 20px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 15px;
          backdrop-filter: blur(10px);
        }
        
        .logo {
          font-size: 3em;
          font-weight: bold;
          background: linear-gradient(45deg, #00dbde, #fc00ff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 10px;
        }
        
        .subtitle {
          font-size: 1.2em;
          opacity: 0.8;
          margin-bottom: 20px;
        }
        
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
          margin-top: 30px;
        }
        
        .card {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 15px;
          padding: 25px;
          transition: transform 0.3s ease;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .card:hover {
          transform: translateY(-5px);
          background: rgba(255, 255, 255, 0.15);
        }
        
        .card h3 {
          color: #00dbde;
          margin-bottom: 15px;
          font-size: 1.5em;
        }
        
        .card p {
          line-height: 1.6;
          opacity: 0.9;
          margin-bottom: 20px;
        }
        
        .btn {
          display: inline-block;
          background: linear-gradient(45deg, #00dbde, #fc00ff);
          color: white;
          padding: 12px 30px;
          border-radius: 25px;
          text-decoration: none;
          font-weight: bold;
          transition: all 0.3s ease;
          border: none;
          cursor: pointer;
          font-size: 16px;
        }
        
        .btn:hover {
          transform: scale(1.05);
          box-shadow: 0 5px 15px rgba(0, 219, 222, 0.3);
        }
        
        .features {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 15px;
          margin-top: 20px;
        }
        
        .feature {
          background: rgba(0, 219, 222, 0.1);
          padding: 15px;
          border-radius: 10px;
          text-align: center;
        }
        
        .feature-icon {
          font-size: 2em;
          margin-bottom: 10px;
        }
        
        .footer {
          text-align: center;
          margin-top: 50px;
          padding: 20px;
          opacity: 0.7;
          font-size: 0.9em;
        }
        
        @media (max-width: 768px) {
          .grid {
            grid-template-columns: 1fr;
          }
          
          .container {
            padding: 10px;
          }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">🎮 Zilsor Race</div>
          <div class="subtitle">Игровой веб-интерфейс для Toki API</div>
          <p>Играйте в популярную RPG прямо в браузере!</p>
          
          <div class="features">
            <div class="feature">
              <div class="feature-icon">⚔️</div>
              <h4>Сражения</h4>
              <p>Дуэли и PvP бои</p>
            </div>
            <div class="feature">
              <div class="feature-icon">🏆</div>
              <h4>Квесты</h4>
              <p>Задания и достижения</p>
            </div>
            <div class="feature">
              <div class="feature-icon">👥</div>
              <h4>Кланы</h4>
              <p>Объединяйтесь в гильдии</p>
            </div>
            <div class="feature">
              <div class="feature-icon">🏪</div>
              <h4>Рынок</h4>
              <p>Торговля предметами</p>
            </div>
          </div>
        </div>
        
        <div class="grid">
          <div class="card">
            <h3>🎲 Начать игру</h3>
            <p>Создайте персонажа, выберите расу и начните своё приключение в мире Zilsor Race.</p>
            <a href="/auth" class="btn">Войти через Toki</a>
          </div>
          
          <div class="card">
            <h3>⚔️ Арена</h3>
            <p>Сражайтесь с другими игроками в PvP дуэлях и поднимайтесь в рейтинговой таблице.</p>
            <a href="/arena" class="btn">Перейти на арену</a>
          </div>
          
          <div class="card">
            <h3>🏹 Квесты</h3>
            <p>Выполняйте задания, получайте награды и открывайте новые возможности для своего персонажа.</p>
            <a href="/quests" class="btn">Просмотреть квесты</a>
          </div>
          
          <div class="card">
            <h3>🏪 Маркетплейс</h3>
            <p>Торгуйте предметами с другими игроками, покупайте и продавайте уникальное снаряжение.</p>
            <a href="/marketplace" class="btn">Перейти на рынок</a>
          </div>
          
          <div class="card">
            <h3>📚 Wiki</h3>
            <p>Полная информация о расах, предметах, механиках игры и стратегиях.</p>
            <a href="/wiki" class="btn">Открыть энциклопедию</a>
          </div>
          
          <div class="card">
            <h3>🎰 Рулетка</h3>
            <p>Испытайте удачу в игровой рулетке с уникальными призами и бонусами.</p>
            <a href="/roulette" class="btn">Крутить рулетку</a>
          </div>
        </div>
        
        <div class="footer">
          <p>© 2024 Zilsor Race. Все права защищены.</p>
          <p>Использует Toki API для взаимодействия с игровым ботом.</p>
          <p>Порт сервера: ${PORT} | API Тип: ${process.env.API_TYPE || 'toki'}</p>
        </div>
      </div>
    </body>
    </html>
  `);
});

/**
 * Страница аутентификации
 */
app.get('/auth', (req, res) => {
  const nonce = generateNonce();
  
  res.send(`
    <!DOCTYPE html>
    <html lang="ru">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Аутентификация - Zilsor Race</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
          color: #fff;
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          margin: 0;
          padding: 20px;
        }
        
        .auth-container {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 20px;
          padding: 40px;
          width: 100%;
          max-width: 500px;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          text-align: center;
        }
        
        .logo {
          font-size: 2.5em;
          font-weight: bold;
          background: linear-gradient(45deg, #00dbde, #fc00ff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 20px;
        }
        
        .auth-form {
          margin-top: 30px;
        }
        
        .form-group {
          margin-bottom: 20px;
          text-align: left;
        }
        
        .form-group label {
          display: block;
          margin-bottom: 8px;
          font-weight: bold;
          color: #00dbde;
        }
        
        .form-group input {
          width: 100%;
          padding: 12px 15px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.3);
          background: rgba(255, 255, 255, 0.1);
          color: white;
          font-size: 16px;
        }
        
        .form-group input:focus {
          outline: none;
          border-color: #00dbde;
          box-shadow: 0 0 0 2px rgba(0, 219, 222, 0.3);
        }
        
        .btn {
          background: linear-gradient(45deg, #00dbde, #fc00ff);
          color: white;
          padding: 14px 30px;
          border-radius: 25px;
          border: none;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
          width: 100%;
          transition: all 0.3s ease;
        }
        
        .btn:hover {
          transform: scale(1.02);
          box-shadow: 0 5px 15px rgba(0, 219, 222, 0.3);
        }
        
        .auth-options {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .auth-link {
          display: block;
          color: #00dbde;
          text-decoration: none;
          margin: 10px 0;
          padding: 10px;
          border-radius: 10px;
          background: rgba(0, 219, 222, 0.1);
          transition: background 0.3s ease;
        }
        
        .auth-link:hover {
          background: rgba(0, 219, 222, 0.2);
        }
        
        .error {
          color: #ff6b6b;
          background: rgba(255, 107, 107, 0.1);
          padding: 10px;
          border-radius: 10px;
          margin-bottom: 20px;
          display: none;
        }
        
        .success {
          color: #51cf66;
          background: rgba(81, 207, 102, 0.1);
          padding: 10px;
          border-radius: 10px;
          margin-bottom: 20px;
          display: none;
        }
      </style>
    </head>
    <body>
      <div class="auth-container">
        <div class="logo">🎮 Zilsor Race</div>
        <p>Войдите в свой аккаунт для доступа к игре</p>
        
        <div id="error" class="error"></div>
        <div id="success" class="success"></div>
        
        <div class="auth-form">
          <div class="form-group">
            <label for="username">Имя пользователя</label>
            <input type="text" id="username" placeholder="Введите ваш никнейм" required>
          </div>
          
          <div class="form-group">
            <label for="password">Пароль</label>
            <input type="password" id="password" placeholder="Введите пароль" required>
          </div>
          
          <button class="btn" onclick="login()">Войти</button>
        </div>
        
        <div class="auth-options">
          <p>Или войдите с помощью:</p>
          <a href="/auth/toki" class="auth-link">🔐 Toki ID</a>
          <a href="/auth/guest" class="auth-link">👤 Гостевой доступ</a>
          <a href="/register" class="auth-link">📝 Регистрация</a>
          <a href="/" class="auth-link">← Назад на главную</a>
        </div>
      </div>
      
      <script>
        function login() {
          const username = document.getElementById('username').value;
          const password = document.getElementById('password').value;
          const errorDiv = document.getElementById('error');
          const successDiv = document.getElementById('success');
          
          // Сброс сообщений
          errorDiv.style.display = 'none';
          successDiv.style.display = 'none';
          
          if (!username || !password) {
            errorDiv.textContent = 'Заполните все поля';
            errorDiv.style.display = 'block';
            return;
          }
          
          // Эмуляция успешной авторизации
          successDiv.textContent = 'Авторизация успешна! Перенаправляем...';
          successDiv.style.display = 'block';
          
          setTimeout(() => {
            // Генерация токена сессии
            const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
            
            // Сохранение токена в localStorage
            localStorage.setItem('auth_token', token);
            localStorage.setItem('username', username);
            
            // Перенаправление на главную
            window.location.href = '/dashboard';
          }, 1000);
        }
        
        // Автозаполнение для демонстрации
        window.onload = function() {
          document.getElementById('username').value = 'demo_player';
          document.getElementById('password').value = 'demo123';
        };
      </script>
    </body>
    </html>
  `);
});

/**
 * API для аутентификации через Toki
 */
app.post('/api/auth/toki', async (req, res) => {
  try {
    const { token, data } = req.body;
    
    if (!token) {
      return res.status(400).json({ error: 'Токен не предоставлен' });
    }
    
    // Проверка токена через Toki API
    try {
      const userInfo = await bot.getMe();
      
      // Создание сессии
      const sessionToken = crypto.randomBytes(32).toString('hex');
      const sessionData = {
        id: userInfo.id,
        username: userInfo.username,
        first_name: userInfo.first_name,
        last_name: userInfo.last_name,
        created_at: Date.now()
      };
      
      sessions.set(sessionToken, sessionData);
      
      // Установка куки на 7 дней
      res.cookie('session_token', sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });
      
      return res.json({
        success: true,
        token: sessionToken,
        user: sessionData
      });
    } catch (error) {
      console.error('Ошибка проверки токена:', error.message);
      return res.status(401).json({ error: 'Неверный токен аутентификации' });
    }
  } catch (error) {
    console.error('Ошибка аутентификации:', error.message);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

/**
 * API для получения профиля пользователя
 */
app.get('/api/profile', authenticate, async (req, res) => {
  try {
    const user = req.user;
    
    // Здесь должна быть логика получения профиля из базы данных
    const profile = {
      id: user.id,
      username: user.username,
      level: 1,
      gold: 0,
      crystals: 10,
      race: 'Не выбрана',
      wins: 0,
      losses: 0,
      achievements: [],
      last_login: new Date().toISOString()
    };
    
    return res.json({ success: true, profile });
  } catch (error) {
    console.error('Ошибка получения профиля:', error.message);
    return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

/**
 * API для отправки сообщения через бота
 */
app.post('/api/send-message', authenticate, async (req, res) => {
  try {
    const { chat_id, text, parse_mode = 'Markdown' } = req.body;
    const user = req.user;
    
    if (!chat_id || !text) {
      return res.status(400).json({ error: 'Не указаны chat_id или text' });
    }
    
    // Отправка сообщения через Toki API
    const result = await bot.sendMessage({
      chat_id: chat_id,
      text: text,
      parse_mode: parse_mode
    });
    
    return res.json({ success: true, result });
  } catch (error) {
    console.error('Ошибка отправки сообщения:', error.message);
    return res.status(500).json({ error: error.message });
  }
});

/**
 * API для получения обновлений
 */
app.get('/api/updates', authenticate, async (req, res) => {
  try {
    const { offset = 0, limit = 50 } = req.query;
    
    // Получение обновлений через Toki API
    const updates = await bot.getUpdates({
      offset: parseInt(offset),
      timeout: 30,
      limit: parseInt(limit)
    });
    
    return res.json({ success: true, updates });
  } catch (error) {
    console.error('Ошибка получения обновлений:', error.message);
    return res.status(500).json({ error: error.message });
  }
});

/**
 * API для получения игровой информации
 */
app.get('/api/game-info', (req, res) => {
  const gameInfo = {
    name: 'Zilsor Race',
    version: '1.0.0',
    description: 'Игровой бот с системой рас, боёв, квестов и кланов',
    features: [
      '🎲 Крутка и выбор уникальных рас',
      '⚔️ Дуэли и PvP сражения',
      '🏹 Квесты и задания',
      '🏆 Достижения и система прогресса',
      '👥 Кланы и гильдии',
      '📦 Инвентарь и предметы',
      '🏪 Маркетплейс для торговли',
      '📚 Wiki энциклопедия',
      '🎰 Игровая рулетка'
    ],
    statistics: {
      total_players: 0,
      active_today: 0,
      total_duels: 0,
      total_quests_completed: 0
    },
    api_info: {
      type: 'Toki API',
      version: '1.0',
      status: 'active'
    }
  };
  
  return res.json({ success: true, gameInfo });
});

/**
 * Запуск сервера
 */
app.listen(PORT, () => {
  console.log(`🌐 Toki WebApp запущен на порту ${PORT}`);
  console.log(`🔗 URL: http://localhost:${PORT}`);
  console.log(`🤖 Используется API: Toki`);
  console.log(`📁 Токен: ${TOKI_BOT_TOKEN.substring(0, 10)}...`);
});

export default app;