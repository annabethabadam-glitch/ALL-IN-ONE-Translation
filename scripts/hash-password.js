// Pipe a password through stdin; never put it in a command-line argument.
const crypto = require('node:crypto');
let password = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { password += chunk; if (password.length > 256) { console.error('Password too long'); process.exit(1); } });
process.stdin.on('end', () => {
  if (password.length < 12) { console.error('Use at least 12 characters'); process.exitCode = 1; return; }
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  console.log(`${salt.toString('hex')}$${hash.toString('hex')}`);
});
