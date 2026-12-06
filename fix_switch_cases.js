const fs = require('fs');
const src = fs.readFileSync('bot.js', 'utf8');
const lines = src.split('\n');

// Находим switch(data) {
let switchStart = -1;
let switchBraceDepth = -1;
let braceDepth = 0;

for (let i = 0; i < lines.length; i++) {
  for (const ch of lines[i]) {
    if (ch === '{') braceDepth++;
    if (ch === '}') braceDepth--;
  }
  if (lines[i].trim() === 'switch(data) {') {
    switchStart = i;
    switchBraceDepth = braceDepth; // глубина после открытия switch
    break;
  }
}

console.log(`switch(data) found at line ${switchStart + 1}, depth=${switchBraceDepth}`);

// Теперь парсим все case и собираем информацию
// case на глубине switchBraceDepth
braceDepth = 0;
// пересчитаем до switchStart
for (let i = 0; i <= switchStart; i++) {
  for (const ch of lines[i]) {
    if (ch === '{') braceDepth++;
    if (ch === '}') braceDepth--;
  }
}

const casesToWrap = []; // { caseLineIdx, breakLineIdx, alreadyWrapped }

let i = switchStart + 1;
while (i < lines.length) {
  const line = lines[i];
  const trimmed = line.trim();
  const depthBefore = braceDepth;

  for (const ch of line) {
    if (ch === '{') braceDepth++;
    if (ch === '}') braceDepth--;
  }

  // case на глубине switchBraceDepth (тело switch = switchBraceDepth)
  if ((trimmed.match(/^case '.*':$/) || trimmed === 'default:') && depthBefore === switchBraceDepth) {
    // Проверяем — следующая строка это '{' ?
    const nextTrimmed = lines[i + 1] ? lines[i + 1].trim() : '';
    const alreadyWrapped = nextTrimmed === '{';

    if (!alreadyWrapped) {
      // Найдём break; или следующий case на том же уровне
      let breakIdx = -1;
      let innerDepth = 0;
      for (let j = i + 1; j < lines.length; j++) {
        const jTrimmed = lines[j].trim();
        const jDepthBefore = innerDepth;
        for (const ch of lines[j]) {
          if (ch === '{') innerDepth++;
          if (ch === '}') innerDepth--;
        }
        if (innerDepth === 0 && jTrimmed === 'break;') {
          breakIdx = j;
          break;
        }
        // Следующий case без break — ставим перед ним
        if (innerDepth === 0 && (jTrimmed.match(/^case '.*':$/) || jTrimmed === 'default:')) {
          breakIdx = j - 1;
          break;
        }
        // Конец switch
        if (innerDepth < 0) {
          breakIdx = j - 1;
          break;
        }
      }
      if (breakIdx > i) {
        casesToWrap.push({ caseLineIdx: i, breakLineIdx: breakIdx });
      }
    }
  }

  // Выход из switch
  if (depthBefore === switchBraceDepth && braceDepth < switchBraceDepth) break;
  i++;
}

console.log(`\nНайдено case без блоков для обёртки: ${casesToWrap.length}`);

// Применяем изменения с конца (чтобы не сбивать индексы)
const result = [...lines];
for (let k = casesToWrap.length - 1; k >= 0; k--) {
  const { caseLineIdx, breakLineIdx } = casesToWrap[k];
  const indent = lines[caseLineIdx].match(/^(\s*)/)[1];
  
  // Вставляем '}' после break (или перед следующим case)
  if (result[breakLineIdx].trim() === 'break;') {
    result.splice(breakLineIdx + 1, 0, indent + '  }');
  } else {
    result.splice(breakLineIdx + 1, 0, indent + '  }');
  }
  
  // Вставляем '{' после case строки
  result.splice(caseLineIdx + 1, 0, indent + '  {');
}

fs.writeFileSync('bot.js', result.join('\n'));
console.log(`\n✅ Готово! Обёрнуто ${casesToWrap.length} case блоков`);
console.log('Проверяю синтаксис...');

const { execSync } = require('child_process');
try {
  execSync('node -c bot.js', { stdio: 'pipe' });
  console.log('✅ Синтаксис OK!');
} catch(e) {
  console.log('❌ Ошибка синтаксиса:', e.stderr.toString());
}
