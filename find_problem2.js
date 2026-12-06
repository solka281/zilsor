const fs = require('fs');
const lines = fs.readFileSync('bot.js', 'utf8').split('\n');

// Ищем все const/let на верхнем уровне внутри callback_query обработчика
// (вне каких-либо вложенных функций)

// Находим bot.on('callback_query'
let handlerStart = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes("bot.on('callback_query'")) {
    handlerStart = i;
    break;
  }
}

console.log('callback_query handler starts at line:', handlerStart + 1);

// Теперь считаем глубину скобок от начала handler
// и ищем const/let на глубине 1 (внутри функции но вне вложенных блоков)
let depth = 0;
let funcStart = -1;
const bareConsts = [];

for (let i = handlerStart; i < lines.length; i++) {
  const line = lines[i];
  
  for (const ch of line) {
    if (ch === '{') {
      depth++;
      if (depth === 1) funcStart = i;
    }
    if (ch === '}') depth--;
  }
  
  // depth === 1 означает мы внутри функции обработчика но вне блоков
  if (depth === 1 && /^\s+(const|let) \w/.test(line)) {
    bareConsts.push({ line: i + 1, text: line.trim() });
  }
  
  if (depth === 0 && funcStart >= 0) break; // вышли из обработчика
}

console.log('\nНайдено const/let на верхнем уровне handler:', bareConsts.length);
bareConsts.forEach(b => console.log(`  Line ${b.line}: ${b.text}`));
