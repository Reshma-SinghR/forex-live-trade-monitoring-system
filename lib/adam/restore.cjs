const fs = require('fs');

const missingFunctions = `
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
             break; 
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

export function detectFVG(
  candles: Array<{ time: string; mid: { o: number; h: number; l: number; c: number }; volume: number }>
): Array<{ dir: 'bull' | 'bear'; top: number; bottom: number; time: string; filled: boolean }> {
  const fvgs: Array<{ dir: 'bull' | 'bear'; top: number; bottom: number; time: string; filled: boolean }> = [];

  for (let i = 1; i < candles.length - 1; i++) {
    const prev = candles[i - 1];
    const curr = candles[i];
    const next = candles[i + 1];

    if (next.mid.l > prev.mid.h) {
      fvgs.push({ dir: 'bull', top: prev.mid.h, bottom: next.mid.l, time: next.time, filled: false });
    }

    if (next.mid.h < prev.mid.l) {
      fvgs.push({ dir: 'bear', top: next.mid.h, bottom: prev.mid.l, time: next.time, filled: false });
    }
  }

  for (const fvg of fvgs) {
    const startIdx = candles.findIndex(c => c.time === fvg.time) + 1;
    for (let j = startIdx; j < candles.length; j++) {
      const c = candles[j];
      if (fvg.dir === 'bull' && c.mid.l <= fvg.top) {
        fvg.filled = true;
        break;
      }
      if (fvg.dir === 'bear' && c.mid.h >= fvg.bottom) {
        fvg.filled = true;
        break;
      }
    }
  }
  return fvgs;
}

export function findOB(
  candles: Array<{ time: string; mid: { o: number; h: number; l: number; c: number }; volume: number }>,
  bosIdx: number,
  direction: 'bull' | 'bear'
): { i: number; high: number; low: number; time: string } | null {
  for (let i = bosIdx - 1; i >= Math.max(0, bosIdx - 20); i--) {
    const c = candles[i];
    if (direction === 'bull' && c.mid.c < c.mid.o) {
      return { i, high: c.mid.h, low: c.mid.l, time: c.time };
    }
    if (direction === 'bear' && c.mid.c > c.mid.o) {
      return { i, high: c.mid.h, low: c.mid.l, time: c.time };
    }
  }
  return null;
}

export function detectSweep(
  candles: Array<{ time: string; mid: { o: number; h: number; l: number; c: number }; volume: number }>,
  swings: ReturnType<typeof detectSwings>,
  direction: 'bull' | 'bear'
): { swept: boolean; i?: number; low?: number; high?: number } {
  if (direction === 'bull') {
    const lastLow = swings.lows[swings.lows.length - 1];
    if (!lastLow) return { swept: false };
    for (let i = candles.length - 1; i > lastLow.i; i--) {
      if (candles[i].mid.l < lastLow.price && candles[i].mid.c > lastLow.price) {
        if (candles.length - 1 - i <= 5) {
          return { swept: true, i, low: candles[i].mid.l };
        }
      }
    }
  } else {
    const lastHigh = swings.highs[swings.highs.length - 1];
    if (!lastHigh) return { swept: false };
    for (let i = candles.length - 1; i > lastHigh.i; i--) {
      if (candles[i].mid.h > lastHigh.price && candles[i].mid.c < lastHigh.price) {
        if (candles.length - 1 - i <= 5) {
          return { swept: true, i, high: candles[i].mid.h };
        }
      }
    }
  }
  return { swept: false };
}

export function detectEQH_EQL(
  swings: ReturnType<typeof detectSwings>,
  tickSize: number
): { eqh: boolean; eql: boolean; eqhPrice: number | null; eqlPrice: number | null } {
  let eqh = false;
  let eql = false;
  let eqhPrice = null;
  let eqlPrice = null;
  
  const tolerance = tickSize * 3;

  const recentHighs = swings.highs.slice(-10);
  for (let i = 0; i < recentHighs.length - 1; i++) {
    for (let j = i + 1; j < recentHighs.length; j++) {
      if (Math.abs(recentHighs[i].price - recentHighs[j].price) <= tolerance) {
        eqh = true;
        eqhPrice = recentHighs[i].price;
      }
    }
  }

  const recentLows = swings.lows.slice(-10);
  for (let i = 0; i < recentLows.length - 1; i++) {
    for (let j = i + 1; j < recentLows.length; j++) {
      if (Math.abs(recentLows[i].price - recentLows[j].price) <= tolerance) {
        eql = true;
        eqlPrice = recentLows[i].price;
      }
    }
  }

  return { eqh, eql, eqhPrice, eqlPrice };
}

export function detectAdamEve(
  swings: ReturnType<typeof detectSwings>,
  direction: 'bull' | 'bear',
  tolerance: number
): boolean {
  if (direction === 'bull') {
    if (swings.lows.length < 2) return false;
    const last = swings.lows[swings.lows.length - 1];
    const prev = swings.lows[swings.lows.length - 2];
    if (Math.abs(last.price - prev.price) <= tolerance) {
      const dist = last.i - prev.i;
      if (dist >= 10 && dist <= 50) return true;
    }
  } else {
    if (swings.highs.length < 2) return false;
    const last = swings.highs[swings.highs.length - 1];
    const prev = swings.highs[swings.highs.length - 2];
    if (Math.abs(last.price - prev.price) <= tolerance) {
      const dist = last.i - prev.i;
      if (dist >= 10 && dist <= 50) return true;
    }
  }
  return false;
}

export function volumeSpike(candles: Array<any>, idx: number): boolean {
  if (idx < 20 || idx >= candles.length) return false;
  let sum = 0;
  for (let i = idx - 20; i < idx; i++) {
    sum += candles[i].volume;
  }
  const avg = sum / 20;
  return candles[idx].volume > avg * 1.5;
}

export function asianRange(candles: Array<any>): { high: number; low: number } | null {
  // Mock asian range for now to allow build
  return null;
}

export function asianSweep(sweep: any, range: any, direction: string): boolean {
  return false;
}
`;

let code = fs.readFileSync('lib/adam/brain.ts', 'utf8');

if (!code.includes('export function detectSwings')) {
  code = code.replace(/export function getStructureBias\(/, missingFunctions + '\nexport function getStructureBias(');
  fs.writeFileSync('lib/adam/brain.ts', code);
  console.log("Restored functions");
} else {
  console.log("Functions already exist");
}
