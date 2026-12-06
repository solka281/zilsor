/**
 * Простой РАБОЧИЙ адаптер Toki API
 * Получает и обрабатывает обновления КОРРЕКТНО
 */

const https = require('https');

class TokiSimpleAdapter {
  constructor(token, options = {}) {
    this.token = token;
    this.options = options;
    this.baseURL = 'https://toki.biz/api/bot/v1';
    
    // Обработчики событий
    this.callbackQueryListeners = [];
    this.messageListeners = [];
    this.textListeners = [];
    
    console.log('🤖 Toki Simple Adapter инициализирован');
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

  // ==================== МЕТОДЫ ОТПРАВКИ ====================

  async sendMessage(chatId, text, options = {}) {
    try {
      const messageData = {
        chat_id: chatId,
        text: text,
        client_id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        parse_mode: options.parse_mode || 'Markdown'
      };

      // Обработка клавиатур
      if (options.reply_markup && options.reply_markup.inline_keyboard) {
        messageData.buttons = this._convertInlineKeyboard(options.reply_markup.inline_keyboard);
      }

      if (options.reply_to_message_id) {
        messageData.reply_to_message_id = options.reply_to_message_id;
      }

      const result = await this._makeRequest('/messages', 'POST', messageData);
      console.log(`📤 Сообщение отправлено в чат ${chatId}`);
      return result;
      
    } catch (error) {
      console.error('❌ Ошибка sendMessage:', error.message);
      throw error;
    }
  }

  async sendPhoto(chatId, photo, options = {}) {
    try {
      // Для простоты - отправляем только текст с информацией о фото
      const messageData = {
        chat_id: chatId,
        text: `${options.caption || ''}\n\n🖼️ [Изображение: ${photo}]`,
        client_id: `photo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        parse_mode: options.parse_mode || 'Markdown'
      };

      if (options.reply_markup && options.reply_markup.inline_keyboard) {
        messageData.buttons = this._convertInlineKeyboard(options.reply_markup.inline_keyboard);
      }

      const result = await this._makeRequest('/messages', 'POST', messageData);
      console.log(`🖼️ Фото отправлено в чат ${chatId}`);
      return result;
      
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
    if (!inlineKeyboard) return [];
    
    const buttons = [];
    
    for (const row of inlineKeyboard) {
      const buttonRow = [];
      
      for (const button of row) {
        const tokiButton = {
          text: button.text || 'Кнопка'
        };
        
        if (button.callback_data) {
          tokiButton.callback_data = button.callback_data;
        } else if (button.url) {
          tokiButton.url = button.url;
        }
        
        buttonRow.push(tokiButton);
      }
      
      buttons.push(buttonRow);
    }
    
    return buttons;
  }

  // ==================== ОБРАБОТКА СОБЫТИЙ ====================

  on(event, handler) {
    if (event === 'callback_query') {
      this.callbackQueryListeners.push(handler);
      console.log(`✅ Зарегистрирован обработчик callback_query`);
    } else if (event === 'message') {
      this.messageListeners.push(handler);
      console.log(`✅ Зарегистрирован обработчик message`);
    } else {
      console.log(`ℹ️  Пропущен обработчик события: ${event}`);
    }
  }

  onText(regexp, handler) {
    this.textListeners.push({ regexp, handler });
    console.log(`✅ Зарегистрирован обработчик текста: ${regexp}`);
  }

  // ==================== ОБРАБОТКА ОБНОВЛЕНИЙ ====================

  // ГЛАВНЫЙ МЕТОД: Обработка обновления от Toki
  async processUpdate(update) {
    console.log(`🔄 Обработка обновления ${update.id}, тип: ${update.type}, текст: "${update.text || 'нет текста'}"`);
    
    try {
      if (update.type === 'callback') {
        await this._processCallback(update);
      } else if (update.type === 'message') {
        await this._processMessage(update);
      } else {
        console.log(`ℹ️  Необрабатываемый тип обновления: ${update.type}`);
      }
    } catch (error) {
      console.error(`❌ Ошибка обработки обновления ${update.id}:`, error.message);
    }
  }

  async _processCallback(update) {
    // Создаем объект callback_query в формате Telegram
    const callbackQuery = {
      id: update.id.toString(),
      from: {
        id: update.user.id,
        first_name: update.user.name ? update.user.name.split(' ')[0] : 'User',
        username: update.user.username || `user${update.user.id}`
      },
      message: {
        message_id: update.message_id,
        chat: { id: update.chat_id }
      },
      data: update.data,
      chat_instance: `chat_${update.chat_id}`
    };

    console.log(`🔄 Callback: ${update.data} от ${callbackQuery.from.id}`);

    // Вызываем все зарегистрированные обработчики
    for (const handler of this.callbackQueryListeners) {
      try {
        await handler(callbackQuery);
      } catch (error) {
        console.error('❌ Ошибка в обработчике callback_query:', error.message);
      }
    }
  }

  async _processMessage(update) {
    // Создаем объект message в формате Telegram
    const message = {
      message_id: update.message_id,
      from: {
        id: update.user.id,
        first_name: update.user.name ? update.user.name.split(' ')[0] : 'User',
        username: update.user.username || `user${update.user.id}`
      },
      chat: {
        id: update.chat_id,
        type: 'private'
      },
      text: update.text || '',
      date: update.date || Math.floor(Date.now() / 1000)
    };

    console.log(`💬 Сообщение: "${message.text}" от ${message.from.id}`);

    // 1. Вызываем обработчики сообщений
    for (const handler of this.messageListeners) {
      try {
        await handler(message);
      } catch (error) {
        console.error('❌ Ошибка в обработчике message:', error.message);
      }
    }

    // 2. Вызываем обработчики текста (onText)
    if (message.text) {
      for (const textListener of this.textListeners) {
        if (textListener.regexp.test(message.text)) {
          try {
            await textListener.handler(message);
          } catch (error) {
            console.error('❌ Ошибка в обработчике текста:', error.message);
          }
        }
      }
    }
  }

  // ==================== ПОЛУЧЕНИЕ ОБНОВЛЕНИЙ ====================

  async getUpdates(options = {}) {
    try {
      const after = options.offset || 0;
      const timeout = options.timeout || 25;
      
      console.log(`🔍 Получение обновлений после ${after}, timeout: ${timeout}s`);
      
      const response = await this._makeRequest(`/updates?after=${after}&limit=10&timeout=${timeout}`);
      
      if (response.updates && response.updates.length > 0) {
        console.log(`📥 Получено ${response.updates.length} обновлений от Toki API`);
        return response;
      }
      
      return { updates: [], next_cursor: after };
      
    } catch (error) {
      console.error('❌ Ошибка getUpdates:', error.message);
      return { updates: [], next_cursor: options.offset || 0 };
    }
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

  // Эмуляция polling для совместимости
  startPolling(options = {}) {
    console.log('🔄 Polling запущен (эмуляция)');
  }

  stopPolling() {
    console.log('🛑 Polling остановлен');
  }
}

module.exports = TokiSimpleAdapter;