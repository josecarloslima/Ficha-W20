import assert from "node:assert/strict";
import { resolveResistedAction } from "./resisted-actions.js";

// Teste 1: participante A vence
const resultA = resolveResistedAction(
  { outcome: "success", finalSuccesses: 4 },
  { outcome: "success", finalSuccesses: 3 }
);

assert.equal(resultA.winner, "A");
assert.equal(resultA.margin, 1);
assert.equal(resultA.outcome, "win");

// Teste 2: participante B vence
const resultB = resolveResistedAction(
  { outcome: "success", finalSuccesses: 1 },
  { outcome: "success", finalSuccesses: 3 }
);

assert.equal(resultB.winner, "B");
assert.equal(resultB.margin, 2);
assert.equal(resultB.outcome, "win");

// Teste 3: empate
const resultTie = resolveResistedAction(
  { outcome: "success", finalSuccesses: 2 },
  { outcome: "success", finalSuccesses: 2 }
);

assert.equal(resultTie.winner, null);
assert.equal(resultTie.margin, 0);
assert.equal(resultTie.outcome, "tie");

// Teste 4: sucesso automático de Força de Vontade
const resultWillpower = resolveResistedAction(
  { outcome: "success", finalSuccesses: 1 },
  { outcome: "success", finalSuccesses: 1 }
);

assert.equal(resultWillpower.outcome, "tie");

// Teste 5: rejeitar resultado inconsistente
assert.throws(() => {
  resolveResistedAction(
    { outcome: "success", finalSuccesses: 0 },
    { outcome: "success", finalSuccesses: 2 }
  );
});

console.log("Todos os testes de ações resistidas passaram!");