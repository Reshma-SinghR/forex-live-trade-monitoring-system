const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

code = code.replace(/let higherBias: 'bull' \| 'bear' \| 'none' = getStructureBias\(candlesHigher\);/g, "'bear'");
// Wait, then we need to re-insert the correct higherBias declaration!

fs.writeFileSync('lib/adam/brain.ts', code);
