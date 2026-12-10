const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

code = code.replace(
  /const hasKillzone = kill;/,
  "const hasKillzone = tradeType === 'swing' ? true : kill;"
);

fs.writeFileSync('lib/adam/brain.ts', code);
console.log('patched tradetype logic');
