
import { rollDice } from './dice-engine.js';

export function rollAttributeAbility({
  attribute,
  ability,
  modifier = 0,
  difficulty = 6,
  specialty = false,
  results = null,
  willpowerSuccess = false,
  rollType = 'standard'
}) {
  if (
    !Number.isInteger(attribute) ||
    attribute < 0 ||
    !Number.isInteger(ability) ||
    ability < 0 ||
    !Number.isInteger(modifier)
  ) {
    throw new Error('Valores inválidos para montar a parada de dados.');
  }

  const dice = attribute + ability + modifier;

  if (dice <= 0) {
    throw new Error('A parada de dados precisa ter pelo menos um dado.');
  }

  return rollDice({
    dice,
    difficulty,
    specialty,
    results,
    willpowerSuccess,
    rollType
  });
}


export function rollAttribute({
  attribute,
  modifier = 0,
  difficulty = 6,
  specialty = false,
  results = null,
  willpowerSuccess = false,
  rollType = 'standard'
}) {
  if (
    !Number.isInteger(attribute) ||
    attribute < 0 ||
    !Number.isInteger(modifier)
  ) {
    throw new Error('Valores inválidos para montar a parada de dados.');
  }

  const dice = attribute + modifier;

  if (dice <= 0) {
    throw new Error('A parada de dados precisa ter pelo menos um dado.');
  }

  return rollDice({
    dice,
    difficulty,
    specialty,
    results,
    willpowerSuccess,
    rollType
  });
}


export function rollAbility({
  ability,
  modifier = 0,
  difficulty = 6,
  specialty = false,
  results = null,
  willpowerSuccess = false,
  rollType = 'standard'
}) {
  if (
    !Number.isInteger(ability) ||
    ability < 0 ||
    !Number.isInteger(modifier)
  ) {
    throw new Error('Valores inválidos para montar a parada de dados.');
  }

  const dice = ability + modifier;

  if (dice <= 0) {
    throw new Error('A parada de dados precisa ter pelo menos um dado.');
  }

  return rollDice({
    dice,
    difficulty,
    specialty,
    results,
    willpowerSuccess,
    rollType
  });
}
