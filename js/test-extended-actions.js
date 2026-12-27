import assert from "node:assert/strict";

import {
  createExtendedAction,
  registerExtendedRoll
} from "./extended-actions.js";

// Teste 1: criação da ação
const initialAction = createExtendedAction({
  requiredSuccesses: 5
});

assert.equal(initialAction.requiredSuccesses, 5);
assert.equal(initialAction.accumulatedSuccesses, 0);
assert.equal(initialAction.rollCount, 0);
assert.equal(initialAction.status, "in_progress");

// Teste 2: acumula sucessos
const round1 = registerExtendedRoll(initialAction, {
  outcome: "success",
  finalSuccesses: 2
});

assert.equal(round1.accumulatedSuccesses, 2);
assert.equal(round1.rollCount, 1);
assert.equal(round1.status, "in_progress");

// Teste 3: falha normal preserva o progresso
const round2 = registerExtendedRoll(round1, {
  outcome: "failure",
  finalSuccesses: 0
});

assert.equal(round2.accumulatedSuccesses, 2);
assert.equal(round2.rollCount, 2);

// Teste 4: alcançar a meta conclui a ação
const round3 = registerExtendedRoll(round2, {
  outcome: "success",
  finalSuccesses: 3
});

assert.equal(round3.accumulatedSuccesses, 5);
assert.equal(round3.status, "completed");
assert.equal(round3.lastRollOutcome, "success");

// Teste 5: falha crítica zera o progresso
const botchStart = createExtendedAction({
  requiredSuccesses: 5
});

const botchProgress = registerExtendedRoll(botchStart, {
  outcome: "success",
  finalSuccesses: 3
});

const botchResult = registerExtendedRoll(botchProgress, {
  outcome: "botch",
  finalSuccesses: 0
});

assert.equal(botchResult.accumulatedSuccesses, 0);
assert.equal(botchResult.status, "in_progress");
assert.equal(botchResult.lastRollOutcome, "botch");

// Teste 6: preserva a imutabilidade
assert.equal(initialAction.accumulatedSuccesses, 0);
assert.equal(initialAction.rollCount, 0);
assert.notEqual(initialAction, round1);

// Teste 7: rejeita meta inválida
assert.throws(() => {
  createExtendedAction({
    requiredSuccesses: 0
  });
});

// Teste 8: rejeita resultado inconsistente
assert.throws(() => {
  registerExtendedRoll(
    initialAction,
    { outcome: "success", finalSuccesses: 0 }
  );
});

// Teste 9: não permite continuar ação concluída
assert.throws(() => {
  registerExtendedRoll(
    round3,
    { outcome: "success", finalSuccesses: 2 }
  );
});

// Teste 10: rejeita ação inexistente
assert.throws(() => {
  registerExtendedRoll(
    null,
    { outcome: "success", finalSuccesses: 2 }
  );
});

// Teste 11: rejeita estado inconsistente
assert.throws(() => {
  registerExtendedRoll(
    {
      ...initialAction,
      accumulatedSuccesses: 5,
      status: "in_progress"
    },
    { outcome: "success", finalSuccesses: 2 }
  );
});

console.log("Todos os testes de ações estendidas passaram!");