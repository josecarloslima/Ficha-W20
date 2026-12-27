import assert from "node:assert/strict";

import {
  createExtendedResistedAction,
  registerExtendedResistedRoll
} from "./extended-resisted-actions.js";

// Teste 1: criação da disputa
const initialAction = createExtendedResistedAction({
  requiredSuccesses: 5
});

assert.equal(initialAction.requiredSuccesses, 5);
assert.equal(initialAction.participantA.accumulatedSuccesses, 0);
assert.equal(initialAction.participantB.accumulatedSuccesses, 0);
assert.equal(initialAction.status, "in_progress");

// Teste 2: participante A acumula a diferença
const roundA = registerExtendedResistedRoll(
  initialAction,
  { outcome: "success", finalSuccesses: 4 },
  { outcome: "success", finalSuccesses: 2 }
);

assert.equal(roundA.participantA.accumulatedSuccesses, 2);
assert.equal(roundA.participantB.accumulatedSuccesses, 0);

// Teste 3: participante B acumula a diferença
const roundB = registerExtendedResistedRoll(
  roundA,
  { outcome: "success", finalSuccesses: 1 },
  { outcome: "success", finalSuccesses: 3 }
);

assert.equal(roundB.participantA.accumulatedSuccesses, 2);
assert.equal(roundB.participantB.accumulatedSuccesses, 2);

// Teste 4: empate não altera os acumulados
const roundTie = registerExtendedResistedRoll(
  roundB,
  { outcome: "success", finalSuccesses: 2 },
  { outcome: "success", finalSuccesses: 2 }
);

assert.equal(roundTie.participantA.accumulatedSuccesses, 2);
assert.equal(roundTie.participantB.accumulatedSuccesses, 2);

// Teste 5: falha normal preserva o progresso
const roundFailure = registerExtendedResistedRoll(
  roundTie,
  { outcome: "failure", finalSuccesses: 0 },
  { outcome: "failure", finalSuccesses: 0 }
);

assert.equal(roundFailure.participantA.accumulatedSuccesses, 2);
assert.equal(roundFailure.participantB.accumulatedSuccesses, 2);

// Teste 6: falha crítica zera o progresso de quem a sofreu
const roundBotch = registerExtendedResistedRoll(
  roundFailure,
  { outcome: "botch", finalSuccesses: 0 },
  { outcome: "success", finalSuccesses: 3 }
);

assert.equal(roundBotch.participantA.accumulatedSuccesses, 0);
assert.equal(roundBotch.participantB.accumulatedSuccesses, 5);
assert.equal(roundBotch.winner, "B");
assert.equal(roundBotch.status, "completed");

// Teste 7: não permite continuar uma disputa concluída
assert.throws(() => {
  registerExtendedResistedRoll(
    roundBotch,
    { outcome: "success", finalSuccesses: 2 },
    { outcome: "success", finalSuccesses: 1 }
  );
});

// Teste 8: rejeita meta inválida
assert.throws(() => {
  createExtendedResistedAction({
    requiredSuccesses: 0
  });
});

// Teste 9: rejeita resultado inconsistente
assert.throws(() => {
  registerExtendedResistedRoll(
    initialAction,
    { outcome: "success", finalSuccesses: 0 },
    { outcome: "success", finalSuccesses: 2 }
  );
});

// Teste 10: preserva o estado original
assert.equal(initialAction.participantA.accumulatedSuccesses, 0);
assert.equal(initialAction.participantB.accumulatedSuccesses, 0);
assert.equal(initialAction.rollCount, 0);

// Teste 11: rejeita progresso negativo
assert.throws(() => {
  registerExtendedResistedRoll(
    {
      ...initialAction,
      participantA: { accumulatedSuccesses: -1 }
    },
    { outcome: "success", finalSuccesses: 2 },
    { outcome: "success", finalSuccesses: 1 }
  );
});

// Teste 12: rejeita contador de rodadas inválido
assert.throws(() => {
  registerExtendedResistedRoll(
    {
      ...initialAction,
      rollCount: -1
    },
    { outcome: "success", finalSuccesses: 2 },
    { outcome: "success", finalSuccesses: 1 }
  );
});

// Teste 13: rejeita participante ausente
assert.throws(() => {
  registerExtendedResistedRoll(
    {
      ...initialAction,
      participantB: null
    },
    { outcome: "success", finalSuccesses: 2 },
    { outcome: "success", finalSuccesses: 1 }
  );
});

console.log("Todos os testes de ações resistidas estendidas passaram!");