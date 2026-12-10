const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf-8');

code = code.replace(/higherBias = getEMABias\(candlesHigher\);/, "let higherBias: 'bull' | 'bear' | 'none' = getEMABias(candlesHigher);");
code = code.replace(/highestBias = candlesHighest \? getEMABias\(candlesHighest\) : "none";/, "let highestBias: 'bull' | 'bear' | 'none' = 'none';\n  if (candlesHighest) {\n    highestBias = getEMABias(candlesHighest);\n  }");
code = code.replace(/let higherBias: 'bull' \| 'bear' \| 'none' = getEMABias\(candlesHigher\);\n  let highestBias: 'bull' \| 'bear' \| 'none' = candlesHighest \? getEMABias\(candlesHighest\) : 'none';/, "");

fs.writeFileSync('lib/adam/brain.ts', code);
