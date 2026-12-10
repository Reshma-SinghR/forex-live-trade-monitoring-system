const fs = require('fs');
let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

const regex = /export function getEMABias[\s\S]*?const swingsExec = detectSwings\(candlesExec, 8\);/m;

const replacement = `export function getEMABias(candles: Array<any>): 'bull' | 'bear' | 'none' {
  if (candles.length < 50) return 'none';
  const ema50 = calculateEMA(candles, 50);
  const ema200 = calculateEMA(candles, 200);
  
  if (ema50.length === 0 || ema200.length === 0) return 'none';
  
  const currentEma50 = ema50[ema50.length - 1];
  const currentEma200 = ema200[ema200.length - 1];
  
  if (currentEma50 > currentEma200) return 'bull';
  if (currentEma50 < currentEma200) return 'bear';
  
  return 'none';
}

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

export function detectSwings(
  candles: Array<{ time: string; mid: { o: number; h: number; l: number; c: number }; volume: number }>,
  lookback: number = 5
): { highs: Array<{ i: number; price: number; time: string }>; lows: Array<{ i: number; price: number; time: string }> } {
  const highs: Array<{ i: number; price: number; time: string }> = [];
  const lows: Array<{ i: number; price: number; time: string }> = [];

  for (let i = lookback; i < candles.length - lookback; i++) {
    const slice = candles.slice(i - lookback, i + lookback + 1);
    const hi = candles[i].mid.h;
    const lo = candles[i].mid.l;

    if (slice.every(c => c.mid.h <= hi)) {
      highs.push({ i, price: hi, time: candles[i].time });
    }
    if (slice.every(c => c.mid.l >= lo)) {
      lows.push({ i, price: lo, time: candles[i].time });
    }
  }

  return { highs, lows };
}

/**
 * Detect Break of Structure (BOS) – continuation signals.
 */
export function detectBOS(
  candles: Array<{ time: string; mid: { o: number; h: number; l: number; c: number }; volume: number }>,
  swings: ReturnType<typeof detectSwings>,
  direction: "bull" | "bear"
): Array<{ dir: "bull" | "bear"; i: number; time: string }> {
  const breaks: Array<{ dir: "bull" | "bear"; i: number; time: string }> = [];

  if (direction === 'bull') {
    for (let i = 0; i < swings.highs.length; i++) {
       const swing = swings.highs[i];
       for (let j = swing.i + 1; j < candles.length; j++) {
          if (candles[j].mid.c > swing.price) {
             breaks.push({ dir: 'bull', i: j, time: candles[j].time });
             break; // only record the first break of this swing
          }
       }
    }
  } else {
    for (let i = 0; i < swings.lows.length; i++) {
       const swing = swings.lows[i];
       for (let j = swing.i + 1; j < candles.length; j++) {
          if (candles[j].mid.c < swing.price) {
             breaks.push({ dir: 'bear', i: j, time: candles[j].time });
             break;
          }
       }
    }
  }

  return breaks;
}

export function detectAsianRange(candles: Array<any>) {}
// Keep the rest of functions intact, wait I can't overwrite all like this without losing others.`;

// Let's use a safer approach since detectBOS, detectSwings exist later.
