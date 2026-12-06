// Проверяем синтаксис и ищем конфликты const в switch
const fs = require('fs');
const src = fs.readFileSync('bot.js', 'utf8');

// Пробуем скомпилировать через Function чтобы поймать TDZ ошибки
try {
  new Function(src);
  console.log('✅ Синтаксис OK через Function');
} catch(e) {
  console.log('❌ Ошибка:', e.message);
  // Попробуем найти строку
  const match = e.stack.match(/:(\d+):/);
  if (match) {
    const lineNum = parseInt(match[1]);
    const lines = src.split('\n');
    console.log('\nКонтекст вокруг строки', lineNum + ':');
    for (let i = Math.max(0, lineNum-5); i < Math.min(lines.length, lineNum+5); i++) {
      console.log(`${i+1}: ${lines[i]}`);
    }
  }
}

// Также ищем все case блоки с const/let на уровне switch
const lines = src.split('\n');
let inCbQuery = false;
let switchDepth = -1;
let braceDepth = 0;
const problems = [];

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  if (line.includes("bot.on('callback_query'")) inCbQuery = true;
  if (!inCbQuery) continue;
  
  // Считаем глубину
  for (const ch of line) {
    if (ch === '{') braceDepth++;
    if (ch === '}') braceDepth--;
  }
  
  // Находим switch(data)
  if (line.includes('switch(data)')) {
    switchDepth = braceDepth;
  }
  
  // Если мы в switch на глубине switchDepth+1 (тело switch)
  if (switchDepth >= 0 && braceDepth === switchDepth + 1) {
    // Ищем const/let которые объявлены здесь — это проблема
    if (/^\s+(const|let) \w+/.test(line) && !line.includes('=>') && !line.includes('function')) {
      problems.push({ line: i+1, text: line.trim() });
    }
  }
  
  // Выход из callback_query обработчика
  if (inCbQuery && braceDepth === 0) break;
}

if (problems.length > 0) {
  console.log('\n🔴 Найдено голых const/let в switch:', problems.length);
  problems.forEach(p => console.log(`  Line ${p.line}: ${p.text}`));
} else {
  console.log('\n✅ Голых const/let в switch не найдено');
}
