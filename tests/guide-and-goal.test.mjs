import test from 'node:test';
import assert from 'node:assert/strict';
import {guideAnswer} from '../app/guide.ts';
import {monthlyForTarget,savingsProjection} from '../app/calculations.ts';

test('retirement questions go to retirement, not the calculator',()=>{
  const answer=guideAnswer('iwant the retirement plan');
  assert.equal(answer.href,'#retirement');
  assert.match(answer.text,/retire/i);
});
test('unknown questions get an honest fallback and contact link',()=>{
  const answer=guideAnswer('What is the weather on Mars?');
  assert.equal(answer.href,'#contact');
  assert.doesNotMatch(answer.text,/guaranteed/i);
});
test('goal calculation is the inverse of the monthly projection',()=>{
  const monthly=monthlyForTarget(2500000,20,8);
  assert.ok(monthly!==null);
  assert.ok(Math.abs(savingsProjection(monthly,20,8).future-2500000)<0.01);
});
test('zero interest and zero years are handled',()=>{
  assert.equal(monthlyForTarget(120000,10,0),1000);
  assert.equal(monthlyForTarget(120000,0,5),null);
});
