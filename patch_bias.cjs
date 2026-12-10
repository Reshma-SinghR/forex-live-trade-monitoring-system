const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

const newFunc = `export function getStructureBias(candles: Array<any>): 'bull' | 'bear' | 'none' {
  if (!candles || candles.length < 20) return 'none';
  const swings = detectSwings(candles, 8);
  const bullBOS = detectBOS(candles, swings, 'bull');
  const bearBOS = detectBOS(candles, swings, 'bear');
  const lastBull = bullBOS[bullBOS.length - 1];
  const lastBear = bearBOS[bearBOS.length - 1];

  if (lastBull && (!lastBear || lastBull.i > lastBear.i)) {
    return 'bull';
  } else if (lastBear) {
    return 'bear';
  }
  return 'none';
}`;

if (!code.includes('getStructureBias')) {
  code = code.replace(
    /export function getEMABias/g,
    newFunc + '\n\nexport function getEMABias'
  );
}

code = code.replace(
  /let higherBias: 'bull' | 'bear' | 'none' = getEMABias\(candlesHigher\);/g,
  `let higherBias: 'bull' | 'bear' | 'none' = getStructureBias(candlesHigher);`
);

code = code.replace(
  /highestBias = getEMABias\(candlesHighest\);/g,
  `highestBias = getStructureBias(candlesHighest);`
);

fs.writeFileSync('lib/adam/brain.ts', code);
console.log('Patched bias logic');
