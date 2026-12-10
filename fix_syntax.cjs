const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

code = code.replace(/export function getStructureBias[\s\S]*?export function getEMABias/m, 'export function getEMABias');

code = code.replace(/let higherBias[\s\S]*?highestBias = getStructureBias\(candlesHighest\);/m, 'let higherBias: "bull" | "bear" | "none" = getEMABias(candlesHigher);\n\n  let highestBias: "bull" | "bear" | "none" = "none";\n  if (candlesHighest && candlesHighest.length > 0) {\n    highestBias = getEMABias(candlesHighest);\n  }');

fs.writeFileSync('lib/adam/brain.ts', code);
