import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanNumericInput,clampNumericInput} from '../app/numeric-input.ts';
test('cleared calculator fields stay blank and leading zeroes do not persist',()=>{
  assert.equal(cleanNumericInput(''),'');
  assert.equal(cleanNumericInput('01'),'1');
  assert.equal(cleanNumericInput('00020'),'20');
  assert.equal(clampNumericInput('',60),'');
});
test('decimal rates remain editable and inputs are bounded on blur',()=>{
  assert.equal(cleanNumericInput('0.',true),'0.');
  assert.equal(cleanNumericInput('008.5',true),'8.5');
  assert.equal(clampNumericInput('85',30),'30');
});
