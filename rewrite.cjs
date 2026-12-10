const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

// I'll carefully fix the signature of getEMABias
code = code.replace(/export function getEMABias\(candles: Array<any>\): 'bull' \|let higherBias[\s\S]*?}/m, 
`export function getEMABias(candles: Array<any>): 'bull' | 'bear' | 'none' {
  if (candles.length < 50) return 'none';
  const ema50 = calculateEMA(candles, 50);
  const ema200 = calculateEMA(candles, 200);
  
  if (ema50.length === 0 || ema200.length === 0) return 'none';
  
  const currentEma50 = ema50[ema50.length - 1];
  const currentEma200 = ema200[ema200.length - 1];
  
  if (currentEma50 > currentEma200) return 'bull';
  if (currentEma50 < currentEma200) return 'bear';
  
  return 'none';
}`);

fs.writeFileSync('lib/adam/brain.ts', code);
