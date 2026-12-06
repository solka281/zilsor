const fs = require('fs');
const lines = fs.readFileSync('bot.js', 'utf8').split('\n');

// Находим switch(data)
let switchLine = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].trim() === 'switch(data) {') {
    switchLine = i;
    break;
  }
}
console.log('switch(data) at line:', switchLine + 1);

// Парсим switch — ищем case без { сразу после них, 
// содержащие const/let на глубине switch+1

let depth = 0;
let inSwitch = false;
let switchDepth = 0;
let currentCase = null;
let caseDepthAtStart = 0;
const problems = [];

for (let i = switchLine; i < lines.length; i++) {
  const line = lines[i];
  const trimmed = line.trim();

  // Считаем глубину ДО обработки строки
  const depthBefore = depth;
  
  for (const ch of line) {
    if (ch === '{') depth++;
    if (ch === '}') depth--;
  }

  if (i === switchLine) {
    switchDepth = depth; // = 1 после открывающей { switch
    inSwitch = true;
    continue;
  }

  if (!inSwitch) continue;

  // Новый case на глубине switchDepth
  const caseMatch = trimmed.match(/^case '([^']+)':/);
  if (caseMatch && depth === switchDepth) {
    currentCase = { line: i + 1, name: caseMatch[1], hasBlock: false };
    // Проверяем следует ли за case сразу {
    // depthBefore === switchDepth и следующая строка увеличит depth
    continue;
  }

  if (currentCase && depth === switchDepth) {
    // Мы на уровне switch — case без блока
    // Проверяем есть ли const/let
    if (/^\s+(const|let) \w/.test(line)) {
      problems.push({
        caseLine: currentCase.line,
        caseName: currentCase.name,
        constLine: i + 1,
        constText: trimmed
      });
    }
    // Если встретили break — конец case
    if (trimmed === 'break;') currentCase = null;
  }

  // Если depth увеличился на 1 от switchDepth — вошли в блок case {}
  if (currentCase && depthBefore === switchDepth && depth === switchDepth + 1) {
    currentCase.hasBlock = true;
  }

  if (depth < switchDepth) break; // вышли из switch
}

console.log('\nПроблемных case:', problems.length);
problems.forEach(p => {
  console.log(`  case '${p.caseName}' (line ${p.caseLine}) — bare const at line ${p.constLine}: ${p.constText}`);
});
