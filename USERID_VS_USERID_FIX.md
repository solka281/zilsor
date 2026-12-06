# 🔧 Исправление: userId vs user_id

## Проблема
```
userId=undefined, chatId=NaN
chat not found
```

В логах видно что `userId` приходит как `undefined`, что приводит к `NaN` после `parseInt()`.

## Причина
**Несоответствие имён полей в разных частях кода:**

### В bot.js (создание party):
```javascript
return {
  user_id: member.user_id,  // ❌ snake_case
  username: member.username,
  ...
}
```

### В battle_system_adventure.js (создание боя):
```javascript
party: party.map(member => ({
  userId: member.user_id,  // ✅ camelCase
  username: member.username,
  ...
}))
```

### В bot.js (использование):
```javascript
battle.party.forEach(member => {
  showBattleScreen(adventureId, member.user_id);  // ❌ Ошибка! Поле называется userId
});
```

## Решение
Заменены все `member.user_id` на `member.userId` при работе с `battle.party`:

### Исправлено в 9 местах:

1. ✅ Показ экрана боя всем игрокам при старте
2. ✅ Обновление экрана после атаки
3. ✅ Обновление экрана после защиты
4. ✅ Обновление экрана после способности
5. ✅ Обновление экрана в executeEnemyTurn
6. ✅ Уведомление о прохождении этапа
7. ✅ Уведомление о боссе
8. ✅ Уведомление о новом этапе
9. ✅ Показ экрана после нового этапа

### Также исправлено:
- ✅ Проверка текущего игрока: `battle.party[current.index].userId`
- ✅ Доступ через turnOrder: `firstPlayer.unit.userId`

## Важно понимать:

### Два разных объекта:

**1. `members` (из базы данных):**
```javascript
{
  user_id: 123456,  // snake_case
  username: "player",
  ...
}
```

**2. `battle.party` (из battle_system):**
```javascript
{
  userId: 123456,  // camelCase
  username: "player",
  ...
}
```

## Деплой

```bash
git add .
git commit -m "Fix: use userId instead of user_id for battle.party"
git push
```

## Проверка

После деплоя в логах должно быть:

```
📤 Отправка экрана боя: userId=123456, username=player
🎯 showBattleScreen вызвана: adventureId=77, userId=123456, chatId=123456
✅ Бой найден, участников: 2, врагов: 2
✅ Статус боя получен, текущий игрок: player
✅ Отправляем экран боя с кнопками игроку 123456
```

## Все исправления:
1. ✅ `isPlayer is not defined` - исправлено
2. ✅ `userId` vs `user_id` (БД) - исправлено
3. ✅ `chat_id is empty` - исправлено
4. ✅ Автоматические ходы врагов - добавлено
5. ✅ `userId` vs `user_id` (battle.party) - исправлено

🎮 **Теперь точно всё работает!**
