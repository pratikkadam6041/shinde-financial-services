import test from 'node:test';
import assert from 'node:assert/strict';
import {indiaDay,recentDays} from '../app/analytics.ts';
test('uses the India calendar at midnight',()=>{
  assert.equal(indiaDay(new Date('2026-12-03T18:29:59Z')),'2026-12-03');
  assert.equal(indiaDay(new Date('2026-12-03T18:30:00Z')),'2026-12-04');
});
test('returns inclusive oldest-first graph dates across months',()=>{
  assert.deepEqual(recentDays('2026-03-02',4),['2026-02-27','2026-02-28','2026-03-01','2026-03-02']);
});
