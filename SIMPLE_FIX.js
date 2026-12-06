// Простое исправление - заменить ВСЕ проверки nextTurn.isPlayer на прямой вызов executeEnemyTurn

// НАЙТИ в zilsor-adventure/bot.js:
/*
        setTimeout(() => {
          const nextTurn = updatedBattle.turnOrder[updatedBattle.currentPlayerIndex];
          if (!nextTurn.isPlayer) {
            executeEnemyTurn(adventureId);
          }
        }, 1500);
*/

// ЗАМЕНИТЬ НА:
/*
        setTimeout(() => {
          executeEnemyTurn(adventureId);
        }, 1500);
*/

// Это нужно сделать в 3 местах:
// 1. После buff действия (строка ~700)
// 2. После defend действия (строка ~805) 
// 3. После ability действия (строка ~846)

console.log('Замените вручную все 3 места в zilsor-adventure/bot.js');