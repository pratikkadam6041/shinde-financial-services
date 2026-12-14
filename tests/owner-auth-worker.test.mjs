import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { randomBytes, pbkdf2Sync } from 'node:crypto';
import ts from 'typescript';
import { Miniflare } from 'miniflare';

test('PIN verification and sessions work in the Cloudflare Workers runtime', async () => {
  const source = await readFile(new URL('../app/owner-auth.ts', import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText.replace(/^export /gm, '');
  const script = compiled + `\nexport default { async fetch(request) { const {pin,hash,secret}=await request.json(); const valid=await verifyPin(pin,hash); const token=await createOwnerToken(secret); return Response.json({valid,sessionValid:await verifyOwnerToken(token,secret)}); } };`;
  const mf = new Miniflare({ modules: true, script, compatibilityDate: '2026-05-15' });
  try {
    const pin = '31415926', salt = randomBytes(16), secret = randomBytes(32).toString('hex');
    const hash = `${salt.toString('hex')}:${pbkdf2Sync(pin, salt, 100000, 32, 'sha256').toString('hex')}`;
    const response = await mf.dispatchFetch('http://localhost/', { method: 'POST', body: JSON.stringify({pin,hash,secret}) });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {valid:true,sessionValid:true});
  } finally { await mf.dispose(); }
});
