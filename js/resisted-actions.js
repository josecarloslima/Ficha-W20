
/*
 * W20 Resisted Actions
 * Gerencia ações resistidas.
 *
 * Responsabilidade:
 * Comparar os resultados de dois participantes
 * e determinar quem obteve vantagem mecânica.
 *
 * Não executa rolagens nem interpreta consequências narrativas.
 */

// Resolve uma ação resistida
export function resolveResistedAction(resultA, resultB) {
  // Valida os resultados recebidos do motor de dados
  function validateRollResult(result, participant) {
    if (!result || typeof result !== "object") {
      throw new Error(`Resultado inválido para o participante ${participant}.`);
    }

    const { outcome, finalSuccesses } = result;

    if (!["success", "failure", "botch"].includes(outcome)) {
      throw new Error(`Resultado desconhecido para o participante ${participant}.`);
    }

    if (
      !Number.isInteger(finalSuccesses) ||
      finalSuccesses < 0
    ) {
      throw new Error(`Quantidade de sucessos inválida para o participante ${participant}.`);
    }

    if (outcome === "success" && finalSuccesses === 0) {
      throw new Error(`O participante ${participant} precisa ter ao menos um sucesso.`);
    }

    if (outcome !== "success" && finalSuccesses !== 0) {
      throw new Error(`O participante ${participant} não pode ter sucessos finais em uma falha.`);
    }
  }

  validateRollResult(resultA, "A");
  validateRollResult(resultB, "B");

  // Compara os sucessos finais
  const successesA = resultA.finalSuccesses;
  const successesB = resultB.finalSuccesses;

  const margin = Math.abs(successesA - successesB);

  let winner = null;

  if (successesA > successesB) {
    winner = "A";
  } else if (successesB > successesA) {
    winner = "B";
  }

  // Retorna o resultado da disputa
  return {
    successesA,
    successesB,
    winner,
    margin,
    outcome: winner === null ? "tie" : "win"
  };
}
