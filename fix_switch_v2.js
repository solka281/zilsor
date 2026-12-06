const fs = require('fs');
const { execSync } = require('child_process');

let src = fs.readFileSync('bot.js', 'utf8');
let lines = src.split('\n');

// Находим switch(data) {
let switchLineIdx = -1;
let braceDepth = 0;
for (let i = 0; i < lines.length; i++) {
  for (const ch of lines[i]) {
    if (ch === '{') braceDepth++;
    if (ch === '}') braceDepth--;
  }
  if (lines[i].trim() === 'switch(data) {') {
    switchLineIdx = i;
    break;
  }
}
console.log('switch at line', switchLineIdx + 1);

// Пересчитываем depth до switch
braceDepth = 0;
for (let i = 0; i <= switchLineIdx; i++) {
  for (const ch of lines[i]) {
    if (ch === '{') braceDepth++;
    if (ch === '}') braceDepth--;
  }
}
const switchBodyDepth = braceDepth; // глубина внутри switch body

// Собираем все case на switchBodyDepth которые НЕ обёрнуты в {}
// "не обёрнуты" = строка после case (или цепочки case) не начинается с {
const casesToWrap = [];

let i = switchLineIdx + 1;
while (i < lines.length) {
  const trimmed = lines[i].trim();
  const depthBefore = braceDepth;
  for (const ch of lines[i]) {
    if (ch === '{') braceDepth++;
    if (ch === '}') braceDepth--;
  }

  // case или default на уровне body switch
  if (depthBefore === switchBodyDepth && (trimmed.match(/^case '[^']*':$/) || trimmed === 'default:')) {
    // Собираем цепочку case (fallthrough)
    const caseStart = i;
    let j = i;
    while (j + 1 < lines.length) {
      const nextTrimmed = lines[j + 1].trim();
      if (nextTrimmed.match(/^case '[^']*':$/) || nextTrimmed === 'default:') {
        j++;
        for (const ch of lines[j]) {
          if (ch === '{') braceDepth++;
          if (ch === '}') braceDepth--;
        }
      } else {
        break;
      }
    }
    // j теперь последний case в цепочке
    const firstBodyLine = lines[j + 1] ? lines[j + 1].trim() : '';
    // Уже обёрнут если: следующая строка '{', или сам case заканчивается на ' {'
    const lastCaseLine = lines[j].trim();
    const alreadyWrapped = firstBodyLine === '{' || lastCaseLine.endsWith('{');

    if (!alreadyWrapped) {
      // Найти конец этого case (break; на switchBodyDepth)
      let innerDepth = 0;
      let breakIdx = -1;
      for (let k = j + 1; k < lines.length; k++) {
        const kt = lines[k].trim();
        const kDepthBefore = innerDepth;
        for (const ch of lines[k]) {
          if (ch === '{') innerDepth++;
          if (ch === '}') innerDepth--;
        }
        if (innerDepth === 0 && kt === 'break;') {
          breakIdx = k;
          break;
        }
        // Следующий case без break
        if (innerDepth === 0 && (kt.match(/^case '[^']*':$/) || kt === 'default:')) {
          breakIdx = k - 1;
          break;
        }
        // Конец switch
        if (innerDepth < 0) {
          breakIdx = k - 1;
          break;
        }
      }
      if (breakIdx > j) {
        casesToWrap.push({ lastCaseIdx: j, breakIdx });
      }
    }
    i = j + 1;
    continue;
  }

  if (depthBefore > switchBodyDepth) {
    // внутри вложенного блока — пропускаем
  }

  if (depthBefore === switchBodyDepth && braceDepth < switchBodyDepth) {
    break; // вышли из switch
  }

  i++;
}

console.log(`Нашли ${casesToWrap.length} case без блоков`);

// Применяем с конца
const result = [...lines];
for (let k = casesToWrap.length - 1; k >= 0; k--) {
  const { lastCaseIdx, breakIdx } = casesToWrap[k];
  const indent = lines[lastCaseIdx].match(/^(\s*)/)[1];

  // Вставляем закрывающую } после break
  if (result[breakIdx].trim() === 'break;') {
    result.splice(breakIdx + 1, 0, indent + '}');
  } else {
    result.splice(breakIdx + 1, 0, indent + '}');
  }

  // Вставляем открывающую { после последнего case в цепочке
  result.splice(lastCaseIdx + 1, 0, indent + '{');
}

fs.writeFileSync('bot.js', result.join('\n'));
console.log('✅ Записано в bot.js');

// Проверяем синтаксис
try {
  execSync('node -c bot.js', { stdio: 'pipe' });
  console.log('✅ Синтаксис OK!');
} catch(e) {
  console.log('❌ Ошибка синтаксиса:', e.stderr.toString().split('\n').slice(0,5).join('\n'));
}
