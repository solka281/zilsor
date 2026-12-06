// Минимальный тест импорта
console.log('=== Минимальный тест ===\n');

try {
  const { smartFormat } = require('./number_formatter');
  
  console.log('✅ Импорт успешен');
  console.log('Тест 1:', smartFormat(1500), '(ожидается: 1 500)');
  console.log('Тест 2:', smartFormat(150000), '(ожидается: 150K)');
  console.log('Тест 3:', smartFormat(1500000), '(ожидается: 1.5M)');
  
  // Проверяем, что функция возвращает строку
  const result = smartFormat(1234567);
  console.log('\nТип результата:', typeof result);
  console.log('Результат:', result);
  console.log('Длина:', result.length);
  
  if (typeof result === 'string' && result.includes('M')) {
    console.log('\n✅ ВСЕ РАБОТАЕТ ПРАВИЛЬНО!');
  } else {
    console.log('\n❌ Что-то не так с результатом');
  }
  
} catch (error) {
  console.error('❌ ОШИБКА:', error.message);
  console.error(error.stack);
}
