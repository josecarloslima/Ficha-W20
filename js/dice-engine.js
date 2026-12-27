
/*
 * W20 Dice Engine
 * Motor de rolagem para Werewolf: The Apocalypse 20th Anniversary.
 *
 * Responsabilidade:
 * Executar as regras mecânicas de uma rolagem.
 *
 * Não interpreta resultados narrativamente.
 */

export function rollDice({
  dice,
  difficulty = 6,
  specialty = false,
  results = null,
  willpowerSuccess = false,
  rollType = "standard"
}) {
  // Validação dos parâmetros
  if (!Number.isInteger(dice) || dice < 0) {
    throw new Error("A quantidade de dados deve ser um inteiro igual ou maior que zero.");
  }

  if (!Number.isInteger(difficulty) || difficulty < 2 || difficulty > 10) {
    throw new Error("A dificuldade deve ser um inteiro entre 2 e 10.");
  }

  if (typeof specialty !== "boolean") {
    throw new Error("Especialidade deve ser true ou false.");
  }

  if (typeof willpowerSuccess !== "boolean") {
    throw new Error("O uso de Força de Vontade deve ser true ou false.");
  }

  const validRollTypes = [
    "standard",
    "damage",
    "gift_activation"
  ];

  if (!validRollTypes.includes(rollType)) {
    throw new Error("Tipo de rolagem inválido.");
  }

  // Restrições da Força de Vontade
  if (
    willpowerSuccess &&
    rollType !== "standard"
  ) {
    throw new Error(
      "Força de Vontade não pode conceder sucesso automático neste tipo de rolagem."
    );
  }

  // Validação dos resultados manuais
  if (results !== null) {
    if (!Array.isArray(results) || results.length !== dice) {
      throw new Error("A quantidade de resultados manuais deve corresponder à parada de dados.");
    }

    if (results.some(value => !Number.isInteger(value) || value < 1 || value > 10)) {
      throw new Error("Cada resultado de dado deve ser um inteiro entre 1 e 10.");
    }
  }

  // Geração ou recebimento dos resultados
  const diceResults = results
    ? [...results]
    : Array.from(
        { length: dice },
        () => Math.floor(Math.random() * 10) + 1
      );

  // Contabilização dos resultados dos dados
  let rawSuccesses = 0;
  let ones = 0;

  for (const value of diceResults) {
    if (value === 1) {
      ones++;
    }

    if (value >= difficulty) {
      rawSuccesses += specialty && value === 10 ? 2 : 1;
    }
  }

  // Cada resultado 1 cancela um sucesso
  const canceledSuccesses = Math.min(ones, rawSuccesses);
  const remainingSuccesses = rawSuccesses - canceledSuccesses;

  // Sucesso automático de Força de Vontade
  const willpowerSuccesses = willpowerSuccess ? 1 : 0;

  // Resultado final
  const finalSuccesses = remainingSuccesses + willpowerSuccesses;

  // Classificação mecânica
  let outcome;

  if (finalSuccesses > 0) {
    outcome = "success";
  } else if (rawSuccesses === 0 && ones > 0) {
    outcome = "botch";
  } else {
    outcome = "failure";
  }

  // Classificação qualitativa dos sucessos
  // Classificação qualitativa dos sucessos
  const qualityLabels = {
    marginal: "Sucesso marginal",
    moderate: "Sucesso moderado",
    complete: "Sucesso completo",
    exceptional: "Sucesso excepcional",
    phenomenal: "Sucesso fenomenal"
  };

  let quality = null;

  if (rollType !== "damage") {
    if (finalSuccesses === 1) {
      quality = "marginal";
    } else if (finalSuccesses === 2) {
      quality = "moderate";
    } else if (finalSuccesses === 3) {
      quality = "complete";
    } else if (finalSuccesses === 4) {
      quality = "exceptional";
    } else if (finalSuccesses >= 5) {
      quality = "phenomenal";
    }
  }

  const description = quality ? qualityLabels[quality] : null;

  return {
    dice: diceResults,
    difficulty,
    specialty,
    rollType,
    rawSuccesses,
    ones,
    canceledSuccesses,
    willpowerSuccesses,
    finalSuccesses,
    outcome,
    quality,
    description
  };
}
