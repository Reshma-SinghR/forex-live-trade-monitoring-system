const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

// Replace EMA usage back to Structure Bias for strict SMC
code = code.replace(/let higherBias: 'bull' \| 'bear' \| 'none' = getEMABias\(candlesHigher\);/, "let higherBias: 'bull' | 'bear' | 'none' = getStructureBias(candlesHigher);");
code = code.replace(/highestBias = getEMABias\(candlesHighest\);/, "highestBias = getStructureBias(candlesHighest);");
code = code.replace(/let direction: 'bull' \| 'bear' \| null = getEMABias\(candlesExec\);/, `let direction: 'bull' | 'bear' | null = null;
  if (lastBull && (!lastBear || lastBull.i > lastBear.i)) {
    direction = 'bull';
  } else if (lastBear && (!lastBull || lastBear.i > lastBull.i)) {
    direction = 'bear';
  }`);

fs.writeFileSync('lib/adam/brain.ts', code);
console.log('patched bias logic');
