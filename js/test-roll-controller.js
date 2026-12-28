
import assert from 'node:assert/strict';
import {
  rollAttributeAbility,
  rollAttribute,
  rollAbility 
} from './roll-controller.js';

const result = rollAttributeAbility({
  attribute: 3,
  ability: 2,
  results: [6, 7, 2, 10, 4]
});

assert.equal(result.dice.length, 5);
assert.equal(result.finalSuccesses, 3);
assert.equal(result.outcome, 'success');

console.log('Todos os testes do controlador de rolagens passaram!');

assert.throws(
  () => rollAttributeAbility({
    attribute: 0,
    ability: 0
  }),
  /pelo menos um dado/
);

assert.throws(
  () => rollAttributeAbility({
    attribute: 1,
    ability: 1,
    modifier: -3
  }),
  /pelo menos um dado/
);

const positiveModifier = rollAttributeAbility({
  attribute: 3,
  ability: 2,
  modifier: 1
});

assert.equal(positiveModifier.dice.length, 6);

const negativeModifier = rollAttributeAbility({
  attribute: 3,
  ability: 2,
  modifier: -2
});

assert.equal(negativeModifier.dice.length, 3);

const minimumPool = rollAttributeAbility({
  attribute: 1,
  ability: 1,
  modifier: -1
});

assert.equal(minimumPool.dice.length, 1);

assert.throws(
  () => rollAttributeAbility({
    attribute: -1,
    ability: 3
  }),
  /Valores inválidos/
);

assert.throws(
  () => rollAttributeAbility({
    attribute: 3,
    ability: -1
  }),
  /Valores inválidos/
);

assert.throws(
  () => rollAttributeAbility({
    attribute: 3,
    ability: 2,
    modifier: 1.5
  }),
  /Valores inválidos/
);

assert.throws(
  () => rollAttributeAbility({
    attribute: "3",
    ability: 2
  }),
  /Valores inválidos/
);

const attributeOnly = rollAttribute({
  attribute: 4,
  results: [6, 7, 2, 10]
});

assert.equal(attributeOnly.dice.length, 4);
assert.equal(attributeOnly.finalSuccesses, 3);
assert.equal(attributeOnly.outcome, 'success');

const attributeWithModifier = rollAttribute({
  attribute: 4,
  modifier: -2,
  results: [6, 8]
});

assert.equal(attributeWithModifier.dice.length, 2);
assert.equal(attributeWithModifier.finalSuccesses, 2);

assert.throws(
  () => rollAttribute({
    attribute: 0
  }),
  /pelo menos um dado/
);

assert.throws(
  () => rollAttribute({
    attribute: -1
  }),
  /Valores inválidos/
);

const abilityOnly = rollAbility({
  ability: 4,
  results: [6, 7, 2, 10]
});

assert.equal(abilityOnly.dice.length, 4);
assert.equal(abilityOnly.finalSuccesses, 3);
assert.equal(abilityOnly.outcome, 'success');

const abilityWithModifier = rollAbility({
  ability: 4,
  modifier: -2,
  results: [6, 8]
});

assert.equal(abilityWithModifier.dice.length, 2);
assert.equal(abilityWithModifier.finalSuccesses, 2);

assert.throws(
  () => rollAbility({
    ability: 0
  }),
  /pelo menos um dado/
);

assert.throws(
  () => rollAbility({
    ability: -1
  }),
  /Valores inválidos/
);

assert.throws(
  () => rollAbility({
    ability: 2.5
  }),
  /Valores inválidos/
);