import { randomBytes, pbkdf2Sync } from 'node:crypto';
process.stdin.once('data', chunk => {
  const pin = String(chunk).trim();
  if (!/^\d{8}$/.test(pin)) process.exit(1);
  const salt = randomBytes(16);
  const hash = pbkdf2Sync(pin, salt, 100000, 32, 'sha256');
  process.stdout.write(JSON.stringify({ hash: `${salt.toString('hex')}:${hash.toString('hex')}`, key: randomBytes(32).toString('hex') }));
  process.exit(0);
});
