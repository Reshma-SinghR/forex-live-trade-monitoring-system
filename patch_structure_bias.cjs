const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

const missingFunction = `
export function getStructureBias(candles: Array<any>): 'bull' | 'bear' | 'none' {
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
}
`;

if (!code.includes('export function getStructureBias')) {
  code = code.replace(/export function analyze/, missingFunction + '\nexport function analyze');
  fs.writeFileSync('lib/adam/brain.ts', code);
  console.log('patched');
} else {
  console.log('already there');
}
