const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

const emabias = `export function getEMABias(candles: Array<any>): 'bull' | 'bear' | 'none' {
  if (candles.length < 50) return 'none';
  const ema50 = calculateEMA(candles, 50);
  const ema200 = calculateEMA(candles, 200);
  if (ema50.length === 0 || ema200.length === 0) return 'none';
  const currentEma50 = ema50[ema50.length - 1];
  const currentEma200 = ema200[ema200.length - 1];
  if (currentEma50 > currentEma200) return 'bull';
  if (currentEma50 < currentEma200) return 'bear';
  return 'none';
}`;

if (!code.includes('getEMABias')) {
  code = code.replace(/export function getStructureBias/, emabias + '\nexport function getStructureBias');
}

// Replace structure bias to use EMA
code = code.replace(/getStructureBias\(candlesHigher\)/g, 'getEMABias(candlesHigher)');
code = code.replace(/getStructureBias\(candlesHighest\)/g, 'getEMABias(candlesHighest)');

fs.writeFileSync('lib/adam/brain.ts', code);
console.log('patched direction');
