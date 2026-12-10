const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

code = code.replace(/export function volumeSpike[\s\S]*?return false;\n\}/, "");

fs.writeFileSync('lib/adam/brain.ts', code);
