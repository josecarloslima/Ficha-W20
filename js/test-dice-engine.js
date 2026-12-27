import assert from "node:assert/strict";

import { rollDice } from "./dice-engine.js";

// Teste 1: dificuldade padrão
const defaultDifficulty = rollDice({
  dice: 2,
  results: [6, 8]
});

assert.equal(defaultDifficulty.difficulty, 6);
assert.equal(defaultDifficulty.finalSuccesses, 2);

// Teste 2: dificuldade personalizada
const customDifficulty = rollDice({
  dice: 2,
  difficulty: 8,
  results: [7, 9]
});

assert.equal(customDifficulty.finalSuccesses, 1);

// Teste 3: resultado 10 conta como dois sucessos com especialidade
const specialtyRoll = rollDice({
  dice: 2,
  specialty: true,
  results: [10, 6]
});

assert.equal(specialtyRoll.rawSuccesses, 3);
assert.equal(specialtyRoll.finalSuccesses, 3);

// Teste 4: resultado 10 conta como um sucesso sem especialidade
const normalRoll = rollDice({
  dice: 2,
  specialty: false,
  results: [10, 6]
});

assert.equal(normalRoll.rawSuccesses, 2);

// Teste 5: resultados 1 cancelam sucessos
const canceledRoll = rollDice({
  dice: 3,
  results: [8, 1, 4]
});

assert.equal(canceledRoll.rawSuccesses, 1);
assert.equal(canceledRoll.canceledSuccesses, 1);
assert.equal(canceledRoll.finalSuccesses, 0);
assert.equal(canceledRoll.outcome, "failure");

// Teste 6: falha crítica
const botchRoll = rollDice({
  dice: 3,
  results: [1, 2, 4]
});

assert.equal(botchRoll.outcome, "botch");

// Teste 7: falha normal sem resultados 1
const failureRoll = rollDice({
  dice: 2,
  results: [3, 5]
});

assert.equal(failureRoll.outcome, "failure");

// Teste 8: sucesso automático de Força de Vontade
const willpowerRoll = rollDice({
  dice: 2,
  results: [3, 5],
  willpowerSuccess: true
});

assert.equal(willpowerRoll.willpowerSuccesses, 1);
assert.equal(willpowerRoll.finalSuccesses, 1);
assert.equal(willpowerRoll.outcome, "success");

// Teste 9: Força de Vontade neutraliza falha crítica
const willpowerBotch = rollDice({
  dice: 2,
  results: [1, 3],
  willpowerSuccess: true
});

assert.equal(willpowerBotch.outcome, "success");
assert.equal(willpowerBotch.finalSuccesses, 1);

// Teste 10: Força de Vontade não pode ser usada em dano
assert.throws(() => {
  rollDice({
    dice: 2,
    rollType: "damage",
    willpowerSuccess: true
  });
});

// Teste 11: Força de Vontade não pode ser usada na ativação de Dons
assert.throws(() => {
  rollDice({
    dice: 2,
    rollType: "gift_activation",
    willpowerSuccess: true
  });
});

// Teste 12: zero dados
const zeroDice = rollDice({
  dice: 0,
  results: []
});

assert.equal(zeroDice.finalSuccesses, 0);
assert.equal(zeroDice.outcome, "failure");

// Teste 13: rejeita quantidade negativa de dados
assert.throws(() => {
  rollDice({ dice: -1 });
});

// Teste 14: rejeita dificuldade fora do intervalo
assert.throws(() => {
  rollDice({ dice: 2, difficulty: 11 });
});

// Teste 15: rejeita resultados manuais inválidos
assert.throws(() => {
  rollDice({
    dice: 2,
    results: [6, 11]
  });
});

// Teste 16: classificação qualitativa
const phenomenalRoll = rollDice({
  dice: 5,
  results: [6, 7, 8, 9, 10]
});

assert.equal(phenomenalRoll.quality, "phenomenal");
assert.equal(phenomenalRoll.description, "Sucesso fenomenal");

// Teste 22: rolagem de dano não recebe classificação qualitativa
const damageRoll = rollDice({
  dice: 2,
  rollType: "damage",
  results: [7, 8]
});

assert.equal(damageRoll.finalSuccesses, 2);
assert.equal(damageRoll.quality, null);
assert.equal(damageRoll.description, null);

// Teste 23: ativação de Dom mantém classificação qualitativa
const giftRoll = rollDice({
  dice: 2,
  rollType: "gift_activation",
  results: [6, 7]
});

assert.equal(giftRoll.finalSuccesses, 2);
assert.equal(giftRoll.quality, "moderate");
assert.equal(giftRoll.description, "Sucesso moderado");

// Teste 17: rejeita especialidade inválida
assert.throws(() => {
  rollDice({
    dice: 2,
    specialty: "sim"
  });
});

// Teste 18: rejeita Força de Vontade inválida
assert.throws(() => {
  rollDice({
    dice: 2,
    willpowerSuccess: 1
  });
});

// Teste 19: rejeita tipo de rolagem desconhecido
assert.throws(() => {
  rollDice({
    dice: 2,
    rollType: "unknown"
  });
});

// Teste 20: rejeita quantidade incorreta de resultados
assert.throws(() => {
  rollDice({
    dice: 3,
    results: [6, 8]
  });
});

// Teste 21: rejeita resultados que não sejam inteiros
assert.throws(() => {
  rollDice({
    dice: 2,
    results: [6, 7.5]
  });
});

console.log("Todos os testes do motor de dados passaram!");