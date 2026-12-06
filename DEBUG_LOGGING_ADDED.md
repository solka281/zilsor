# 🔍 Добавлено подробное логирование для отладки

## Что добавлено

### 1. Логирование в bot.js

**При выборе цели для атаки:**
```javascript
console.log(`🎯 Атака на цель: adventureId=${adventureId}, targetIndex=${targetIndex}, userId=${userId}`);
console.log(`🔍 Проверка боя: battle=${battle ? 'найден' : 'НЕ НАЙДЕН'}`);
```

**При ошибке:**
```javascript
console.error(`❌ Бой не найден! adventureId=${adventureId}`);
console.error(`❌ Ошибка выполнения атаки: ${result.error}`);
```

**При успехе:**
```javascript
console.log(`✅ Атака выполнена: ${result.message}`);
```

### 2. Логирование в battle_system_adventure.js

**При создании боя:**
```javascript
console.log(`🆕 Создание боя: adventureId=${adventureId}, участников=${party.length}, врагов=${enemies.length}, этап=${stage}`);
console.log(`✅ Бой создан и сохранён! adventureId=${adventureId}, всего боёв: ${activeBattles.size}`);
```

**При выполнении хода:**
```javascript
console.log(`🎮 executePlayerTurn: adventureId=${adventureId}, userId=${userId}, action=${action}, targetId=${targetId}`);
console.log(`🗺️ Активные бои:`, Array.from(activeBattles.keys()));
console.log(`✅ Бой найден, участников: ${battle.party.length}`);
```

**При ошибке:**
```javascript
console.error(`❌ Бой не найден в activeBattles! adventureId=${adventureId}`);
```

## Что это даст

### Теперь в логах будет видно:

1. **Создание боя:**
```
🆕 Создание боя: adventureId=77, участников=2, врагов=2, этап=1
✅ Бой создан и сохранён! adventureId=77, всего боёв: 1
```

2. **Выбор цели:**
```
🎯 Атака на цель: adventureId=77, targetIndex=0, userId=123456
🔍 Проверка боя: battle=найден
```

3. **Выполнение хода:**
```
🎮 executePlayerTurn: adventureId=77, userId=123456, action=attack, targetId=0
🗺️ Активные бои: [77]
✅ Бой найден, участников: 2
✅ Атака выполнена: ⚔️ Player атакует Гоблин и наносит 25 урона!
```

4. **Если бой не найден:**
```
🎯 Атака на цель: adventureId=77, targetIndex=0, userId=123456
🔍 Проверка боя: battle=НЕ НАЙДЕН
❌ Бой не найден! adventureId=77
🎮 executePlayerTurn: adventureId=77, userId=123456, action=attack, targetId=0
🗺️ Активные бои: []
❌ Бой не найден в activeBattles! adventureId=77
```

## Как использовать для отладки

### Если "Бой не найден":

1. Проверьте логи создания боя - был ли бой создан?
2. Проверьте `adventureId` - совпадает ли он?
3. Проверьте `🗺️ Активные бои` - есть ли там нужный ID?
4. Проверьте не был ли бой удалён раньше времени

### Возможные причины:

**Причина 1: Бой не создался**
```
❌ Нет лога "🆕 Создание боя"
→ Проблема в bot.js при вызове createBattle
```

**Причина 2: Неправильный adventureId**
```
🆕 Создание боя: adventureId=77
🎯 Атака на цель: adventureId=78  ← Не совпадает!
→ Проблема в передаче ID через callback_data
```

**Причина 3: Бой был удалён**
```
🗺️ Активные бои: []
→ Бой был удалён функцией deleteBattle
```

## Исправлена ошибка

**Было:**
```javascript
const battle = battleSystem.getBattle(adventureId);  // Первое объявление
// ...
const battle = battleSystem.getBattle(adventureId);  // ❌ Повторное объявление
```

**Стало:**
```javascript
const battle = battleSystem.getBattle(adventureId);  // Единственное объявление
// ...
if (battle) {  // ✅ Используем существующую переменную
```

## Деплой

```bash
git add .
git commit -m "Add debug logging for battle system"
git push
```

## После деплоя

Проверьте логи Railway и найдите причину ошибки "Бой не найден":

```bash
railway logs --tail 100
```

Ищите строки с 🎯, 🔍, ❌ чтобы понять что происходит.

🔍 **Теперь можно легко найти проблему!**
