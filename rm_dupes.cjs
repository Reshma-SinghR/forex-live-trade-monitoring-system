const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

code = code.replace(/export function detectEQH_EQL[\s\S]*?return false;\n\}/, "");

fs.writeFileSync('lib/adam/brain.ts', code);
