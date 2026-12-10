const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

code = code.replace(/direction ===let higherBias[\s\S]*?&& eq\.eqh/m, "direction === 'bear' && eq.eqh");

fs.writeFileSync('lib/adam/brain.ts', code);
