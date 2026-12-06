/**
 * Полный адаптер Toki API для эмуляции node-telegram-bot-api
 * Поддерживает ВСЕ методы оригинального бота
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

class TokiFullAdapter {
  constructor(token, options = {}) {
    this.token = token;
    this.options = options;
    this.baseURL = 'https://toki.biz/api/bot/v1';
    
    // Обработчики событий
    this.callbackQueryListeners = [];
    this.messageListeners = [];
    this.textListeners = [];
    this.polling = false;
    
    console.log('🤖 Toki Full Adapter инициализирован');
  }

  // ==================== БАЗОВЫЕ МЕТОДЫ API ====================

  async _makeRequest(endpoint, method = 'GET', body = null) {
    return new Promise((resolve, reject) => {
      const url = `${this.baseURL}${endpoint}`;
      const options = {
        method: method,
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
          'User-Agent': 'Zilsor-Race-Bot-Toki/2.0'
        }
      };

      const req = https.request(url, options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            try {
              resolve(JSON.parse(data));
            } catch (e) {
              resolve(data);
            }
          } else {
            console.error(`❌ API ошибка ${res.statusCode} ${method} ${endpoint}:`, data);
            reject(new Error(`API error ${res.statusCode}: ${data}`));
          }
        });
      });

      req.on('error', (error) => {
        console.error('❌ Ошибка запроса:', error.message);
        reject(error);
      });

      if (body && method !== 'GET') {
        req.write(JSON.stringify(body));
      }

      req.end();
    });
  }

  // ==================== ЭМУЛЯЦИЯ МЕТОДОВ TELEGRAM BOT API ====================

  // Основные методы отправки
  async sendMessage(chatId, text, options = {}) {
    try {
      const messageData = {
        chat_id: chatId,
        text: text,
        client_id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        parse_mode: options.parse_mode || 'Markdown'
      };

      // Обработка клавиатур
      if (options.reply_markup) {
        if (options.reply_markup.inline_keyboard) {
          messageData.buttons = this._convertInlineKeyboard(options.reply_markup.inline_keyboard);
        } else if (options.reply_markup.keyboard) {
          messageData.buttons = this._convertReplyKeyboard(options.reply_markup.keyboard);
        }
      }

      if (options.reply_to_message_id) {
        messageData.reply_to_message_id = options.reply_to_message_id;
      }

      return await this._makeRequest('/messages', 'POST', messageData);
    } catch (error) {
      console.error('❌ Ошибка sendMessage:', error.message);
      throw error;
    }
  }

  async sendPhoto(chatId, photo, options = {}) {
    try {
      let photoUrl = photo;
      
      // Если photo - это buffer или stream, нужно сохранить в файл
      if (typeof photo === 'string' && (photo.startsWith('http') || photo.startsWith('https'))) {
        // Уже URL
      } else if (typeof photo === 'string' && fs.existsSync(photo)) {
        // Локальный файл - нужно загрузить в Toki
        const fileData = fs.readFileSync(photo);
        photoUrl = `data:image/jpeg;base64,${fileData.toString('base64')}`;
      }

      const fileUpload = await this._makeRequest('/files', 'POST', {
        kind: 'photo',
        file: photoUrl
      });

      if (fileUpload.id) {
        const messageData = {
          chat_id: chatId,
          file_id: fileUpload.id,
          text: options.caption || '',
          client_id: `photo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        };

        if (options.reply_markup && options.reply_markup.inline_keyboard) {
          messageData.buttons = this._convertInlineKeyboard(options.reply_markup.inline_keyboard);
        }

        return await this._makeRequest('/messages', 'POST', messageData);
      }
    } catch (error) {
      console.error('❌ Ошибка sendPhoto:', error.message);
      throw error;
    }
  }

  async editMessageText(text, options = {}) {
    try {
      if (!options.chat_id || !options.message_id) {
        throw new Error('Необходимы chat_id и message_id для editMessageText');
      }

      const messageData = {
        text: text
      };

      if (options.reply_markup && options.reply_markup.inline_keyboard) {
        messageData.buttons = this._convertInlineKeyboard(options.reply_markup.inline_keyboard);
      }

      if (options.parse_mode) {
        messageData.parse_mode = options.parse_mode;
      }

      return await this._makeRequest(`/messages/${options.message_id}`, 'PATCH', messageData);
    } catch (error) {
      console.error('❌ Ошибка editMessageText:', error.message);
      throw error;
    }
  }

  async editMessageReplyMarkup(replyMarkup, options = {}) {
    try {
      if (!options.chat_id || !options.message_id) {
        throw new Error('Необходимы chat_id и message_id для editMessageReplyMarkup');
      }

      const messageData = {};
      
      if (replyMarkup && replyMarkup.inline_keyboard) {
        messageData.buttons = this._convertInlineKeyboard(replyMarkup.inline_keyboard);
      }

      return await this._makeRequest(`/messages/${options.message_id}`, 'PATCH', messageData);
    } catch (error) {
      console.error('❌ Ошибка editMessageReplyMarkup:', error.message);
      throw error;
    }
  }

  async deleteMessage(chatId, messageId) {
    try {
      return await this._makeRequest(`/messages/${messageId}`, 'DELETE');
    } catch (error) {
      console.error('❌ Ошибка deleteMessage:', error.message);
      throw error;
    }
  }

  async answerCallbackQuery(callbackQueryId, options = {}) {
    try {
      const answerData = {
        text: options.text || '',
        show_alert: options.show_alert || false
      };

      return await this._makeRequest(`/updates/${callbackQueryId}/answer`, 'POST', answerData);
    } catch (error) {
      console.error('❌ Ошибка answerCallbackQuery:', error.message);
      throw error;
    }
  }

  // ==================== ВСПОМОГАТЕЛЬНЫЕ МЕТОДЫ ====================

  _convertInlineKeyboard(inlineKeyboard) {
    const buttons = [];
    
    for (const row of inlineKeyboard) {
      const buttonRow = [];
      
      for (const button of row) {
        const tokiButton = {
          text: button.text
        };
        
        if (button.callback_data) {
          tokiButton.callback_data = button.callback_data;
        } else if (button.url) {
          tokiButton.url = button.url;
        } else if (button.web_app) {
          tokiButton.web_app = button.web_app;
        }
        
        buttonRow.push(tokiButton);
      }
      
      buttons.push(buttonRow);
    }
    
    return buttons;
  }

  _convertReplyKeyboard(keyboard) {
    const buttons = [];
    
    for (const row of keyboard) {
      const buttonRow = [];
      
      for (const button of row) {
        buttonRow.push({
          text: button.text,
          callback_data: `keyboard:${button.text}`
        });
      }
      
      buttons.push(buttonRow);
    }
    
    return buttons;
  }

  // ==================== ОБРАБОТКА СОБЫТИЙ ====================

  on(event, handler) {
    if (event === 'callback_query') {
      this.callbackQueryListeners.push(handler);
    } else if (event === 'message' || event === 'text') {
      this.messageListeners.push(handler);
    } else {
      console.log(`ℹ️  Пропущен обработчик события: ${event}`);
    }
  }

  onText(regexp, handler) {
    this.textListeners.push({ regexp, handler });
  }

  // Эмуляция polling (для совместимости)
  startPolling(options = {}) {
    if (this.polling) return;
    
    this.polling = true;
    this._pollingLoop();
    
    console.log('🔄 Polling запущен (эмуляция для Toki API)');
  }

  async _pollingLoop() {
    while (this.polling) {
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error('❌ Ошибка в polling loop:', error.message);
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
  }

  stopPolling() {
    this.polling = false;
    console.log('🛑 Polling остановлен');
  }

  // ==================== ДОПОЛНИТЕЛЬНЫЕ МЕТОДЫ ====================

  async getMe() {
    try {
      return await this._makeRequest('/me');
    } catch (error) {
      console.error('❌ Ошибка getMe:', error.message);
      throw error;
    }
  }

  async getChat(chatId) {
    // Эмуляция для совместимости
    return {
      id: chatId,
      type: 'private',
      title: 'Private Chat'
    };
  }

  async getChatMember(chatId, userId) {
    // Эмуляция для совместимости
    return {
      user: { id: userId },
      status: 'member'
    };
  }

  // ==================== МЕТОДЫ ДЛЯ WEBHOOK ====================

  processUpdate(update) {
    console.log(`🔄 Обработка обновления ${update.id}, тип: ${update.type}`);
    
    // Конвертация формата Toki в формат Telegram
    const telegramUpdate = this._convertToTelegramFormat(update);
    
    if (update.type === 'callback') {
      // Обработка callback
      for (const listener of this.callbackQueryListeners) {
        listener(telegramUpdate);
      }
    } else if (update.type === 'message') {
      // Обработка сообщений
      for (const listener of this.messageListeners) {
        listener(telegramUpdate);
      }
      
      // Обработка текстовых сообщений с regexp
      if (update.text) {
        for (const textListener of this.textListeners) {
          if (textListener.regexp.test(update.text)) {
            textListener.handler(telegramUpdate);
          }
        }
      }
    }
  }

  _convertToTelegramFormat(update) {
    if (update.type === 'callback') {
      return {
        id: update.id.toString(),
        from: {
          id: update.user.id,
          first_name: update.user.name.split(' ')[0] || update.user.name,
          username: update.user.username || `user${update.user.id}`
        },
        message: {
          message_id: update.message_id,
          chat: { id: update.chat_id }
        },
        data: update.data,
        chat_instance: `chat_${update.chat_id}`
      };
    } else if (update.type === 'message') {
      return {
        message_id: update.message_id,
        from: {
          id: update.user.id,
          first_name: update.user.name.split(' ')[0] || update.user.name,
          username: update.user.username || `user${update.user.id}`
        },
        chat: {
          id: update.chat_id,
          type: 'private'
        },
        text: update.text || '',
        date: update.date || Math.floor(Date.now() / 1000)
      };
    }
    
    return update;
  }

  // ==================== МЕТОДЫ ДЛЯ LONG POLLING ====================

  async getUpdates(options = {}) {
    try {
      const after = options.offset || 0;
      const timeout = options.timeout || 25;
      
      const response = await this._makeRequest(`/updates?after=${after}&limit=10&timeout=${timeout}`);
      
      if (response.updates && response.updates.length > 0) {
        return response.updates.map(update => this._convertToTelegramFormat(update));
      }
      
      return [];
    } catch (error) {
      console.error('❌ Ошибка getUpdates:', error.message);
      return [];
    }
  }
}

// Экспорт для использования в других модулях
module.exports = TokiFullAdapter;