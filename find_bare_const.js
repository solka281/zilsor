const fs = require('fs');
const code = fs.readFileSync('bot.js', 'utf8');
const lines = code.split('\n');

let inSwitch = false;
let depth = 0;
const problems = [];

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('switch(data)')) {
    inSwitch = true;
    depth = 0;
  }
  if (!inSwitch) continue;

  for (const ch of lines[i]) {
    if (ch === '{') depth++;
    if (ch === '}') depth--;
  }

  // case на глубине 1 (прямо в switch)
  const caseMatch = lines[i].match(/^\s+case '([^']+)':/);
  if (caseMatch && depth === 1) {
    // Смотрим строки этого case
    let innerDepth = 0;
    for (let j = i + 1; j < Math.min(i + 60, lines.length); j++) {
      const trimmed = lines[j].trim();
      if ((trimmed.startsWith("case '") || trimmed === 'default:') && innerDepth === 0) break;

      for (const ch of lines[j]) {
        if (ch === '{') innerDepth++;
        if (ch === '}') innerDepth--;
      }

      // const/let прямо в теле case (innerDepth был 0 до этой строки)
      if (innerDepth === 0 && /^\s+(const|let) \w/.test(lines[j])) {
        problems.push({ caseLine: i + 1, caseText: lines[i].trim(), constLine: j + 1, constText: lines[j].trim() });
        break;
      }
    }
  }

  if (inSwitch && depth < 0) break;
}

console.log('Найдено проблемных case:', problems.length);
problems.forEach(p => {
  console.log(`  Line ${p.caseLine}: ${p.caseText}`);
  console.log(`    -> Line ${p.constLine}: ${p.constText}`);
});
