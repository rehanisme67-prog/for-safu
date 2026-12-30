/* Scrambles the two songs so that they can sit on a public host without being playable by anyone who finds them.

   node tools/lock-songs.js          makes a new key
   node tools/lock-songs.js <key>    reuses a key (22 letters, digits, - or _)

   It reads the plain files in audio/ (which .gitignore keeps out of the repository) and writes music/page.bin and
   music/film.bin: 12 bytes of nonce, then the song under AES-128-GCM. The key is printed and stored nowhere. It
   belongs after the # of the link that is sent, and the page (js/app.js) reads it from there. */
const crypto = require('crypto'), fs = require('fs'), path = require('path');

const root = path.join(__dirname, '..');
const songs = [['audio/die-for-you.mp3', 'music/page.bin'], ['audio/alfaz.mp3', 'music/film.bin']];

let key = process.argv[2];
if (key && !/^[A-Za-z0-9_-]{22}$/.test(key)) { console.error('The key must be 22 letters, digits, - or _'); process.exit(1); }
if (!key) key = crypto.randomBytes(16).toString('base64url');
const raw = Buffer.from(key, 'base64url');
if (raw.length !== 16) { console.error('That key does not decode to 16 bytes'); process.exit(1); }

fs.mkdirSync(path.join(root, 'music'), { recursive: true });
for (const [from, to] of songs) {
  const nonce = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-128-gcm', raw, nonce);
  const body = Buffer.concat([cipher.update(fs.readFileSync(path.join(root, from))), cipher.final()]);
  fs.writeFileSync(path.join(root, to), Buffer.concat([nonce, body, cipher.getAuthTag()]));
  console.log(from + ' -> ' + to);
}
console.log('Key (goes after the # of the link): ' + key);
