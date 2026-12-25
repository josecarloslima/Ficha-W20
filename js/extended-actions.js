
/*
 * W20 Extended Actions
 * Gerencia o progresso de ações estendidas.
 *
 * Responsabilidade:
 * Acumular sucessos de várias rolagens e acompanhar
 * o estado de uma ação estendida.
 *
 * Não executa rolagens nem interpreta consequências narrativas.
 */

// Cria uma nova ação estendida
export function createExtendedAction({ requiredSuccesses }) {
  if (
    !Number.isInteger(requiredSuccesses) ||
    requiredSuccesses < 1
  ) {
    throw new Error(
      "A meta de sucessos deve ser um inteiro maior que zero."
    );
  }

  return {
    requiredSuccesses,
    accumulatedSuccesses: 0,
    rollCount: 0,
    status: "in_progress",
    lastRollOutcome: null,
    lastRollSuccesses: 0
  };
}

// Registra o resultado de uma rolagem na ação estendida
export function registerExtendedRoll(action, rollResult) {
  
if (
  !Number.isInteger(action.requiredSuccesses) ||
  action.requiredSuccesses < 1 ||
  !Number.isInteger(action.accumulatedSuccesses) ||
  action.accumulatedSuccesses < 0 ||
  !Number.isInteger(action.rollCount) ||
  action.rollCount < 0 ||
  !["in_progress", "completed"].includes(action.status)
) {
  throw new Error("Estado da ação estendida inválido.");
}

// Verifica se o estado corresponde ao progresso
if (
  action.status === "in_progress" &&
  action.accumulatedSuccesses >= action.requiredSuccesses
) {
  throw new Error("Estado da ação estendida inconsistente.");
}

if (
  action.status === "completed" &&
  action.accumulatedSuccesses < action.requiredSuccesses
) {
  throw new Error("Estado da ação estendida inconsistente.");
}

// Só ações em andamento podem receber novas rolagens
if (action.status !== "in_progress") {
  throw new Error(
    "Não é possível registrar rolagens em uma ação que não está em andamento."
  );
}

// Só ações em andamento podem receber novas rolagens
if (action.status !== "in_progress") {
  throw new Error(
    "Não é possível registrar rolagens em uma ação que não está em andamento."
  );
}

  // Valida o resultado recebido do motor de dados
  if (!rollResult || typeof rollResult !== "object") {
    throw new Error("Resultado de rolagem inválido.");
  }

  const { outcome, finalSuccesses } = rollResult;

  if (!["success", "failure", "botch"].includes(outcome)) {
    throw new Error("Resultado de rolagem desconhecido.");
  }

  if (
    !Number.isInteger(finalSuccesses) ||
    finalSuccesses < 0
  ) {
    throw new Error("Quantidade de sucessos inválida.");
  }

  if (outcome === "success" && finalSuccesses === 0) {
    throw new Error("Uma rolagem bem-sucedida deve ter ao menos um sucesso.");
  }

  if (outcome !== "success" && finalSuccesses !== 0) {
    throw new Error("Falhas não podem apresentar sucessos finais.");
  }

  // Calcula o novo progresso
  let accumulatedSuccesses = action.accumulatedSuccesses;

  if (outcome === "success") {
    accumulatedSuccesses += finalSuccesses;
  }

  if (outcome === "botch") {
    accumulatedSuccesses = 0;
  }

  // Verifica se a meta foi alcançada
  const status =
    accumulatedSuccesses >= action.requiredSuccesses
      ? "completed"
      : "in_progress";

  // Retorna um novo estado, sem alterar a ação original
  return {
    ...action,
    accumulatedSuccesses,
    rollCount: action.rollCount + 1,
    status,
    lastRollOutcome: outcome,
    lastRollSuccesses: finalSuccesses
  };
}
