import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {defaults} from '../app/types.ts';
import {licPlanExamples} from '../app/lic-plan-examples.ts';

test('review bootstrap inserts a profile and reviewed examples without overwriting existing rows',()=>{
  const db=new DatabaseSync(':memory:');
  for(const name of readdirSync('drizzle').filter(x=>/^\d+.*\.sql$/.test(x)).sort()) db.exec(readFileSync(`drizzle/${name}`,'utf8'));
  const source=readFileSync('app/api/bootstrap/route.ts','utf8');
  const queries=[...source.matchAll(/db\.prepare\("([^"]+)"\)/g)].map(x=>x[1]);
  assert.equal(queries.length,2);
  const profile=["owner-123",defaults.businessName,defaults.advisorName,defaults.headline,defaults.introduction,defaults.phone,defaults.phoneAlt,defaults.email,defaults.city,defaults.address,defaults.about,defaults.experience,defaults.customersServed,defaults.youtubeChannel,defaults.instagram,defaults.linkedin,defaults.twitter,defaults.whatsapp,defaults.meetingUrl,defaults.theme,"2026-12-03T00:00:00Z"];
  db.prepare(queries[0]).run(...profile);
  for(const p of licPlanExamples)db.prepare(queries[1]).run(p.sourceKey,p.title,p.category,p.summary,p.description,p.officialUrl,"2026-12-03T00:00:00Z","2026-12-03T00:00:00Z");
  db.prepare(queries[0]).run(...profile);
  for(const p of licPlanExamples)db.prepare(queries[1]).run(p.sourceKey,p.title,p.category,p.summary,p.description,p.officialUrl,"2026-12-03T00:00:00Z","2026-12-03T00:00:00Z");
  assert.equal(db.prepare('select count(*) as n from settings').get().n,1);
  assert.equal(db.prepare('select count(*) as n from plans where published=1').get().n,licPlanExamples.length);
  assert.equal(db.prepare('select owner_id from settings').get().owner_id,'owner-123');
  db.close();
});
