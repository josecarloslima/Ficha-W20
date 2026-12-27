/*
 * W20 Extended Resisted Actions
 * Gerencia ações resistidas estendidas.
 *
 * Responsabilidade:
 * Controlar o progresso de dois participantes
 * em uma disputa que exige múltiplas rodadas.
 *
 * Não executa rolagens nem interpreta consequências narrativas.
 */

// Cria uma ação resistida estendida
export function createExtendedResistedAction({
  requiredSuccesses
}) {
  // Validação da meta
  if (
    !Number.isInteger(requiredSuccesses) ||
    requiredSuccesses < 1
  ) {
    throw new Error(
      "A meta de sucessos deve ser um inteiro maior que zero."
    );
  }

  // Estado inicial da disputa
  return {
    requiredSuccesses,

    participantA: {
      accumulatedSuccesses: 0
    },

    participantB: {
      accumulatedSuccesses: 0
    },

    rollCount: 0,
    status: "in_progress",
    winner: null
  };
}

// Registra uma rodada da ação resistida estendida
export function registerExtendedResistedRoll(
  action,
  resultA,
  resultB
) {
  // Validação básica do estado da disputa
  if (!action || typeof action !== "object") {
    throw new Error("Ação resistida estendida inválida.");
  }

  if (action.status !== "in_progress") {
    throw new Error("Esta disputa já foi concluída.");
  }

  // Valida a estrutura e os valores do estado da disputa
if (
  !Number.isInteger(action.requiredSuccesses) ||
  action.requiredSuccesses < 1 ||
  !Number.isInteger(action.rollCount) ||
  action.rollCount < 0 ||
  !action.participantA ||
  !action.participantB ||
  !Number.isInteger(action.participantA.accumulatedSuccesses) ||
  action.participantA.accumulatedSuccesses < 0 ||
  !Number.isInteger(action.participantB.accumulatedSuccesses) ||
  action.participantB.accumulatedSuccesses < 0
) {
  throw new Error("O estado da disputa está inconsistente.");
}

  // Valida os resultados recebidos do motor
  function validateRollResult(result, participant) {
    if (!result || typeof result !== "object") {
      throw new Error(
        `Resultado inválido para o participante ${participant}.`
      );
    }

    const { outcome, finalSuccesses } = result;

    if (!["success", "failure", "botch"].includes(outcome)) {
      throw new Error(
        `Resultado desconhecido para o participante ${participant}.`
      );
    }

    if (
      !Number.isInteger(finalSuccesses) ||
      finalSuccesses < 0
    ) {
      throw new Error(
        `Quantidade de sucessos inválida para o participante ${participant}.`
      );
    }

    if (outcome === "success" && finalSuccesses === 0) {
      throw new Error(
        `O participante ${participant} precisa ter ao menos um sucesso.`
      );
    }

    if (outcome !== "success" && finalSuccesses !== 0) {
      throw new Error(
        `O participante ${participant} não pode ter sucessos finais em uma falha.`
      );
    }
  }

  validateRollResult(resultA, "A");
  validateRollResult(resultB, "B");

  // Compara os sucessos finais
  const successesA = resultA.finalSuccesses;
  const successesB = resultB.finalSuccesses;

  // Cria uma cópia do estado para preservar a imutabilidade
  const updatedAction = {
    ...action,
    participantA: { ...action.participantA },
    participantB: { ...action.participantB },
    rollCount: action.rollCount + 1
  };

  // Aplica as consequências das falhas críticas
  if (resultA.outcome === "botch") {
    updatedAction.participantA.accumulatedSuccesses = 0;
  }

  if (resultB.outcome === "botch") {
    updatedAction.participantB.accumulatedSuccesses = 0;
  }

  // Apenas o participante com mais sucessos acumula a diferença
  if (successesA > successesB) {
    updatedAction.participantA.accumulatedSuccesses +=
      successesA - successesB;
  } else if (successesB > successesA) {
    updatedAction.participantB.accumulatedSuccesses +=
      successesB - successesA;
  }

  // Verifica se algum participante alcançou a meta
  const reachedA =
    updatedAction.participantA.accumulatedSuccesses >=
    updatedAction.requiredSuccesses;

  const reachedB =
    updatedAction.participantB.accumulatedSuccesses >=
    updatedAction.requiredSuccesses;

  if (reachedA || reachedB) {
    updatedAction.status = "completed";

    if (reachedA && reachedB) {
      updatedAction.winner = "tie";
    } else {
      updatedAction.winner = reachedA ? "A" : "B";
    }
  }

  return updatedAction;
}

