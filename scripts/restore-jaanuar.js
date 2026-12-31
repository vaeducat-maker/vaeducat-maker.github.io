// Reassemble the checked print exports from byte segments before packaging.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const expected = {
  "A3": "b3925f1dca6639cfbca9faca482ef94768519323083882d69c3b8891e3f97100",
  "A4": "6431b98e6a77e249d25343179221d00120b030e1a55fe3b399231a7c5d81d188"
};
for (const [size, hash] of Object.entries(expected)) {
  const parts = Array.from({length:5}, (_,i) =>
    fs.readFileSync(path.join(root,'source-assets/jaanuar',size+'-0'+i)));
  const pdf = Buffer.concat(parts);
  if (crypto.createHash('sha256').update(pdf).digest('hex') !== hash)
    throw Error('Jaanuar PDF checksum mismatch: '+size);
  fs.writeFileSync(path.join(root,'rahvakalender/jaanuar', 'Jaanuar_'+size+'_v021.pdf'),pdf);
}
