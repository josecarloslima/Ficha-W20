
import {
  createExtendedAction,
  registerExtendedRoll
} from "./extended-actions.js";

let action = createExtendedAction({
  requiredSuccesses: 5
});

console.log("Estado inicial:", action);

// Primeira rolagem: 2 sucessos
action = registerExtendedRoll(action, {
  outcome: "success",
  finalSuccesses: 2
});

console.log("Após 2 sucessos:", action);

// Segunda rolagem: falha comum
action = registerExtendedRoll(action, {
  outcome: "failure",
  finalSuccesses: 0
});

console.log("Após falha comum:", action);

// Terceira rolagem: 3 sucessos
action = registerExtendedRoll(action, {
  outcome: "success",
  finalSuccesses: 3
});

console.log("Após alcançar a meta:", action);


console.log("\n--- TESTE DE FALHA CRÍTICA ---");

let botchAction = createExtendedAction({
  requiredSuccesses: 5
});

// Acumula 3 sucessos
botchAction = registerExtendedRoll(botchAction, {
  outcome: "success",
  finalSuccesses: 3
});

console.log("Antes da falha crítica:", botchAction);

// O personagem sofre uma falha crítica
botchAction = registerExtendedRoll(botchAction, {
  outcome: "botch",
  finalSuccesses: 0
});

console.log("Depois da falha crítica:", botchAction);

console.log("\n--- TESTE DE IMUTABILIDADE ---");

const originalAction = createExtendedAction({
  requiredSuccesses: 5
});

const updatedAction = registerExtendedRoll(originalAction, {
  outcome: "success",
  finalSuccesses: 2
});

console.log("Objeto original:", originalAction);
console.log("Novo objeto:", updatedAction);
console.log(
  "São objetos diferentes?",
  originalAction !== updatedAction
);


console.log("\n--- TESTE DE VALIDAÇÕES ---");

// Teste 1: meta inválida
try {
  createExtendedAction({ requiredSuccesses: 0 });
} catch (error) {
  console.log("Meta inválida rejeitada:", error.message);
}

// Teste 2: resultado de rolagem inconsistente
try {
  registerExtendedRoll(
    createExtendedAction({ requiredSuccesses: 5 }),
    { outcome: "success", finalSuccesses: 0 }
  );
} catch (error) {
  console.log("Resultado inconsistente rejeitado:", error.message);
}

// Teste 3: ação concluída não pode receber novas rolagens
try {
  const completed = {
    requiredSuccesses: 5,
    accumulatedSuccesses: 5,
    rollCount: 2,
    status: "completed",
    lastRollOutcome: "success",
    lastRollSuccesses: 3
  };

  registerExtendedRoll(completed, {
    outcome: "success",
    finalSuccesses: 2
  });
} catch (error) {
  console.log("Ação concluída protegida:", error.message);
}
