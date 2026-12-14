import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,pbkdf2Sync} from 'node:crypto';
import {verifyPin,createOwnerToken,verifyOwnerToken,cookieValue,SESSION_SECONDS,PIN_ITERATIONS} from '../app/owner-auth.ts';

test('PIN verification rejects incorrect or malformed credentials', async () => {
  const salt=randomBytes(16), pin='31415926';
  const stored=`${salt.toString('hex')}:${pbkdf2Sync(pin,salt,PIN_ITERATIONS,32,'sha256').toString('hex')}`;
  assert.equal(await verifyPin(pin,stored),true);
  assert.equal(await verifyPin('31415927',stored),false);
  assert.equal(await verifyPin('1',stored),false);
  assert.equal(await verifyPin(pin,'invalid'),false);
});
test('signed sessions reject tampering and expire', async () => {
  const secret=randomBytes(32).toString('hex'),now=Date.now();
  const token=await createOwnerToken(secret,now);
  assert.equal(await verifyOwnerToken(token,secret,now),true);
  assert.equal(await verifyOwnerToken(token,randomBytes(32).toString('hex'),now),false);
  assert.equal(await verifyOwnerToken(token,secret,now+SESSION_SECONDS*1000),false);
  assert.equal(cookieValue(`other=x; shinde_owner_session=${token}`, 'shinde_owner_session'),token);
});
