const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf-8');

const replacement = `  let direction: 'bull' | 'bear' | null = null;
  let bosIdx: number | null = null;

  if (lastBull && (!lastBear || lastBull.i > lastBear.i)) {
    direction = 'bull';
    bosIdx = lastBull.i;
  } else if (lastBear) {
    direction = 'bear';
    bosIdx = lastBear.i;
  }
  
  const tick = (CONFIG.TICK_SIZES as any)[pair.split('_')[1]] || (CONFIG.TICK_SIZES as any)[pair] || CONFIG.TICK_SIZES.default;
  const trueATR = calculateATR(candlesExec);

  let higherBias: 'bull' | 'bear' | 'none' = getEMABias(candlesHigher);
  let highestBias: 'bull' | 'bear' | 'none' = candlesHighest ? getEMABias(candlesHighest) : 'none';

  // Overwrite direction if there's a strong macro trend and the BOS is counter-trend (usually just a pullback)
  if (higherBias !== 'none' && direction !== higherBias) {
     direction = higherBias;
  }`;

code = code.replace(/  let direction: 'bull' \| 'bear' \| null = null;[\s\S]*?(?=  const lastPrice = candlesExec\.length > 0 \? candlesExec\[candlesExec\.length - 1\]\.mid\.c : 1\.0;)/, replacement + '\n\n');

fs.writeFileSync('lib/adam/brain.ts', code);
