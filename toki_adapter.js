/**
 * Адаптер Toki API для совместимости с node-telegram-bot-api
 * 
 * Этот модуль эмулирует интерфейс библиотеки node-telegram-bot-api,
 * позволяя использовать существующий код бота с Toki API.
 */

const { Bot } = require('toki-api');

class TokiAdapter {
  /**
   * Создает экземпляр адаптера
   * @param {string} token - Токен бота Toki
   * @param {Object} options - Опции
   */
  constructor(token, options = {}) {
    this.token = token;
    this.options = options;
    this.bot = new Bot(token);
    this.callbackQueryListeners = [];
    this.messageListeners = [];
    
    console.log('🤖 Toki Adapter инициализирован');
  }

  /**
   * Эмуляция метода sendMessage
   * @param {number|string} chatId - ID чата
   * @param {string} text - Текст сообщения
   * @param {Object} options - Опции отправки
   * @returns {Promise<Object>} Результат отправки
   */
  async sendMessage(chatId, text, options = {}) {
    try {
      const params = {
        chat_id: chatId,
        text: text,
        parse_mode: options.parse_mode || 'Markdown',
        reply_markup: options.reply_markup || null
      };

      return await this.bot.sendMessage(params);
    } catch (error) {
      console.error('❌ Ошибка отправки сообщения:', error.message);
      throw error;
    }
  }

  /**
   * Эмуляция метода sendPhoto
   * @param {number|string} chatId - ID чата
   * @param {string|Buffer} photo - Фото (путь к файлу или Buffer)
   * @param {Object} options - Опции отправки
   * @returns {Promise<Object>} Результат отправки
   */
  async sendPhoto(chatId, photo, options = {}) {
    try {
      let photoData;
      
      // Определяем тип photo
      if (Buffer.isBuffer(photo)) {
        // Если это Buffer, конвертируем в base64
        photoData = photo.toString('base64');
      } else if (typeof photo === 'string') {
        // Если это строка, предполагаем путь к файлу
        const fs = require('fs');
        if (fs.existsSync(photo)) {
          const fileBuffer = fs.readFileSync(photo);
          photoData = fileBuffer.toString('base64');
        } else {
          throw new Error(`Файл не найден: ${photo}`);
        }
      } else {
        throw new Error('Неверный тип photo');
      }

      const params = {
        chat_id: chatId,
        photo: photoData,
        caption: options.caption || '',
        reply_markup: options.reply_markup || null
      };

      return await this.bot.sendPhoto(params);
    } catch (error) {
      console.error('❌ Ошибка отправки фото:', error.message);
      throw error;
    }
  }

  /**
   * Эмуляция метода deleteMessage
   * @param {number|string} chatId - ID чата
   * @param {number} messageId - ID сообщения
   * @returns {Promise<boolean>} Результат удаления
   */
  async deleteMessage(chatId, messageId) {
    try {
      return await this.bot.deleteMessage({
        chat_id: chatId,
        message_id: messageId
      });
    } catch (error) {
      console.error('❌ Ошибка удаления сообщения:', error.message);
      throw error;
    }
  }

  /**
   * Эмуляция метода editMessageText
   * @param {number|string} chatId - ID чата
   * @param {number} messageId - ID сообщения
   * @param {string} text - Новый текст
   * @param {Object} options - Опции редактирования
   * @returns {Promise<Object>} Результат редактирования
   */
  async editMessageText(chatId, messageId, text, options = {}) {
    try {
      const params = {
        chat_id: chatId,
        message_id: messageId,
        text: text,
        parse_mode: options.parse_mode || 'Markdown',
        reply_markup: options.reply_markup || null
      };

      return await this.bot.editMessageText(params);
    } catch (error) {
      console.error('❌ Ошибка редактирования сообщения:', error.message);
      throw error;
    }
  }

  /**
   * Эмуляция метода answerCallbackQuery
   * @param {string} callbackQueryId - ID callback запроса
   * @param {Object} options - Опции ответа
   * @returns {Promise<boolean>} Результат ответа
   */
  async answerCallbackQuery(callbackQueryId, options = {}) {
    try {
      return await this.bot.answerCallbackQuery({
        callback_query_id: callbackQueryId,
        text: options.text || null,
        show_alert: options.show_alert || false
      });
    } catch (error) {
      console.error('❌ Ошибка ответа на callback:', error.message);
      throw error;
    }
  }

  /**
   * Эмуляция метода getMe
   * @returns {Promise<Object>} Информация о боте
   */
  async getMe() {
    try {
      return await this.bot.getMe();
    } catch (error) {
      console.error('❌ Ошибка получения информации о боте:', error.message);
      throw error;
    }
  }

  /**
   * Эмуляция метода getChat
   * @param {number|string} chatId - ID чата
   * @returns {Promise<Object>} Информация о чате
   */
  async getChat(chatId) {
    try {
      return await this.bot.getChat({ chat_id: chatId });
    } catch (error) {
      console.error('❌ Ошибка получения информации о чате:', error.message);
      throw error;
    }
  }

  /**
   * Эмуляция метода getChatMember
   * @param {number|string} chatId - ID чата
   * @param {number} userId - ID пользователя
   * @returns {Promise<Object>} Информация о участнике чата
   */
  async getChatMember(chatId, userId) {
    try {
      return await this.bot.getChatMember({
        chat_id: chatId,
        user_id: userId
      });
    } catch (error) {
      console.error('❌ Ошибка получения информации о участнике:', error.message);
      throw error;
    }
  }

  /**
   * Эмуляция метода onText (упрощенная версия)
   * @param {RegExp} regexp - Регулярное выражение
   * @param {Function} callback - Коллбэк обработки
   */
  onText(regexp, callback) {
    // Регистрируем обработчик сообщений
    this.messageListeners.push({ regexp, callback });
    console.log(`📝 Зарегистрирован обработчик текста: ${regexp}`);
  }

  /**
   * Эмуляция метода on (упрощенная версия)
   * @param {string} event - Тип события
   * @param {Function} callback - Коллбэк обработки
   */
  on(event, callback) {
    switch (event) {
      case 'callback_query':
        this.callbackQueryListeners.push(callback);
        console.log('📝 Зарегистрирован обработчик callback запросов');
        break;
      case 'message':
        // Для всех сообщений
        this.messageListeners.push({ regexp: null, callback });
        console.log('📝 Зарегистрирован обработчик всех сообщений');
        break;
      case 'polling_error':
        // Обработка ошибок polling
        console.log('📝 Зарегистрирован обработчик ошибок polling');
        break;
      default:
        console.warn(`⚠️ Неизвестное событие: ${event}`);
    }
  }

  /**
   * Эмуляция метода stopPolling
   * @returns {Promise<void>}
   */
  async stopPolling() {
    console.log('🛑 Остановка polling...');
    // В реализации Toki API polling может не требовать явной остановки
    return Promise.resolve();
  }

  /**
   * Эмуляция метода startPolling
   * @returns {Promise<void>}
   */
  async startPolling() {
    console.log('🚀 Запуск polling...');
    // В реализации Toki API polling может не требовать явного запуска
    return Promise.resolve();
  }

  /**
   * Обработка обновления от Toki API
   * @param {Object} update - Обновление от API
   */
  async processUpdate(update) {
    try {
      // Обработка сообщений
      if (update.message) {
        for (const listener of this.messageListeners) {
          if (listener.regexp) {
            const text = update.message.text || '';
            const match = text.match(listener.regexp);
            if (match) {
              await listener.callback(update.message, match);
            }
          } else {
            await listener.callback(update.message);
          }
        }
      }

      // Обработка callback запросов
      if (update.callback_query) {
        for (const listener of this.callbackQueryListeners) {
          await listener(update.callback_query);
        }
      }
    } catch (error) {
      console.error('❌ Ошибка обработки обновления:', error.message);
    }
  }

  /**
   * Запуск long polling цикла
   */
  async startLongPolling() {
    console.log('🔄 Запуск long polling цикла');
    
    let offset = 0;
    
    while (true) {
      try {
        // Получение обновлений
        const updates = await this.bot.getUpdates({
          offset: offset,
          timeout: 30,
          limit: 100
        });

        if (updates && updates.length > 0) {
          console.log(`📨 Получено обновлений: ${updates.length}`);
          
          for (const update of updates) {
            offset = update.update_id + 1;
            await this.processUpdate(update);
          }
        }
        
        // Короткая пауза между запросами
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error('❌ Ошибка в polling цикле:', error.message);
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
  }
}

module.exports = TokiAdapter;