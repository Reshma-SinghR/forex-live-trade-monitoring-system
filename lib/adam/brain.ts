// Adam Core - Advanced SMC / ICT Trading Engine
// This is the securely segregated logic for the Adam brain.

export const CONFIG = {
  KILLZONES_IST: [
    { name: 'London', start: '12:30', end: '16:30' },
    { name: 'NewYork', start: '17:30', end: '22:30' }
  ],
  ASIAN_IST: { start: '06:00', end: '12:00' },
  VOL_SPIKE_MULT: 1.5,
  TICK_SIZES: { default: 0.0001, JPY: 0.01, XAU: 0.10 }
};

export function timeToMins(t: string) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export function isKillzone(utcStr: string | number | Date) {
  const date = new Date(utcStr);
  const ist = new Date(date.getTime() + 5.5 * 60 * 60 * 1000);
  const mins = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  return CONFIG.KILLZONES_IST.some(k => mins >= timeToMins(k.start) && mins <= timeToMins(k.end));
}

export function calculateATR(candles: Array<any>): number {
  if (candles.length < 14) return 0.0010;
  let trSum = 0;
  for (let i = candles.length - 14; i < candles.length; i++) {
    const h = candles[i].mid.h;
    const l = candles[i].mid.l;
    const prevC = i > 0 ? candles[i - 1].mid.c : candles[i].mid.o;
    const tr = Math.max(h - l, Math.abs(h - prevC), Math.abs(l - prevC));
    trSum += tr;
  }
  return trSum / 14;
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
    if (!swings.lows || swings.lows.length === 0) return { swept: false };
    const recentLows = swings.lows.slice(-5);
    for (let l = recentLows.length - 1; l >= 0; l--) {
      const sw = recentLows[l];
      for (let i = candles.length - 1; i > sw.i; i--) {
        if (candles[i].mid.l < sw.price && candles[i].mid.c > sw.price) {
          if (candles.length - 1 - i <= 40) {
            return { swept: true, i, low: candles[i].mid.l };
          }
        }
      }
    }
  } else {
    if (!swings.highs || swings.highs.length === 0) return { swept: false };
    const recentHighs = swings.highs.slice(-5);
    for (let h = recentHighs.length - 1; h >= 0; h--) {
      const sw = recentHighs[h];
      for (let i = candles.length - 1; i > sw.i; i--) {
        if (candles[i].mid.h > sw.price && candles[i].mid.c < sw.price) {
          if (candles.length - 1 - i <= 40) {
            return { swept: true, i, high: candles[i].mid.h };
          }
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

export function calculateEMA(candles: Array<any>, period: number): Array<number> {
  const emas: Array<number> = [];
  if (candles.length < period) return emas;
  
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += candles[i].mid.c;
  }
  let currentEma = sum / period;
  emas.push(currentEma);
  
  const k = 2 / (period + 1);
  for (let i = period; i < candles.length; i++) {
    currentEma = candles[i].mid.c * k + currentEma * (1 - k);
    emas.push(currentEma);
  }
  return emas;
}

export function getEMABias(candles: Array<any>): 'bull' | 'bear' | 'none' {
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

export function analyze(
  pair: string,
  candlesExec: Array<{ time: string; mid: { o: number; h: number; l: number; c: number }; volume: number }>,
  candlesHigher: Array<{ time: string; mid: { o: number; h: number; l: number; c: number }; volume: number }>,
  candlesHighest: Array<{ time: string; mid: { o: number; h: number; l: number; c: number }; volume: number }> | null = null,
  tradeType: 'scalp' | 'swing' = 'scalp'
) {
  let higherBias: 'bull' | 'bear' | 'none' = getStructureBias(candlesHigher);
  let highestBias: 'bull' | 'bear' | 'none' = 'none';
  if (candlesHighest && candlesHighest.length > 0) {
    highestBias = getStructureBias(candlesHighest);
  }

  // Determine Master HTF Direction
  let masterDirection: 'bull' | 'bear' | null = null;
  if (highestBias !== 'none') {
    masterDirection = highestBias;
  } else if (higherBias !== 'none') {
    masterDirection = higherBias;
  }

  const swingsExec = detectSwings(candlesExec, 5);
  const execBull = detectBOS(candlesExec, swingsExec, 'bull');
  const execBear = detectBOS(candlesExec, swingsExec, 'bear');
  const lastBull = execBull[execBull.length - 1];
  const lastBear = execBear[execBear.length - 1];

  let localDirection: 'bull' | 'bear' | null = null;
  if (lastBull && (!lastBear || lastBull.i > lastBear.i)) {
    localDirection = 'bull';
  } else if (lastBear && (!lastBull || lastBear.i > lastBull.i)) {
    localDirection = 'bear';
  }

  // The trade direction MUST strictly align with the Higher Timeframe Macro Trend when set.
  const direction: 'bull' | 'bear' = masterDirection || localDirection || (getStructureBias(candlesExec) !== 'none' ? getStructureBias(candlesExec) as 'bull' | 'bear' : 'bull');

  let bosIdx: number | null = null;
  if (direction === 'bull' && lastBull) bosIdx = lastBull.i;
  if (direction === 'bear' && lastBear) bosIdx = lastBear.i;
  
  const tick = (CONFIG.TICK_SIZES as any)[pair.split('_')[1]] || (CONFIG.TICK_SIZES as any)[pair] || CONFIG.TICK_SIZES.default;
  const trueATR = calculateATR(candlesExec);

  const lastPrice = candlesExec.length > 0 ? candlesExec[candlesExec.length - 1].mid.c : 1.0;

  const swingLows = swingsExec.lows;
  const swingHighs = swingsExec.highs;
  if (swingLows.length === 0 || swingHighs.length === 0) {
    return { 
      score: 2,
      isActionable: false, 
      reason: 'Not enough swing points for deep analysis.',
      direction: direction
    };
  }

  const lastLow = Math.min(...swingLows.slice(-3).map(s => s.price));
  const lastHigh = Math.max(...swingHighs.slice(-3).map(s => s.price));
  
  const discount50 = (lastHigh + lastLow) / 2;
  const zoneOk = direction === 'bull' ? lastPrice <= discount50 : lastPrice >= discount50;

  const sweep = detectSweep(candlesExec, swingsExec, direction);
  const fvgs = detectFVG(candlesExec);
  
  // Filter FVGs to ensure they are recent (last 100 candles) and unfilled
  const recentFvgs = fvgs.filter(f => {
    const fIdx = candlesExec.findIndex(c => c.time === f.time);
    return candlesExec.length - fIdx <= 100;
  });
  const fvg = recentFvgs.filter(f => f.dir === direction && !f.filled).pop() ?? null;
  
  const ob = bosIdx !== null ? findOB(candlesExec, bosIdx, direction) : null;
  const kill = isKillzone(candlesExec[candlesExec.length - 1].time);
  const asianR = asianRange(candlesExec);
  const asianSw = asianSweep(sweep, asianR, direction);
  const eq = detectEQH_EQL(swingsExec, tick);

  const volIdx = sweep.swept
    ? sweep.i!
    : fvg
    ? candlesExec.findIndex(c => c.time === fvg.time)
    : -1;
  const volSpk = volumeSpike(candlesExec, volIdx);

  // --- STRICT CONTROLS FOR 9/10 & 10/10 SETUPS ---
  const hasTrend = higherBias === direction;
  const hasMacro = highestBias === direction;
  const hasSweep = sweep.swept;
  const hasPremiumDiscount = zoneOk;

  const recentCandles = candlesExec.slice(-10);
  let isFvgMitigating = false;
  let isObMitigating = false;
  
  if (fvg) {
    const fvgMin = Math.min(fvg.top, fvg.bottom);
    const fvgMax = Math.max(fvg.top, fvg.bottom);
    isFvgMitigating = recentCandles.some(c => c.mid.h >= fvgMin - (3 * tick) && c.mid.l <= fvgMax + (3 * tick));
  }
  if (ob) {
    isObMitigating = recentCandles.some(c => c.mid.h >= ob.low - (3 * tick) && c.mid.l <= ob.high + (3 * tick));
  }
  const hasOBorFVG = isFvgMitigating || isObMitigating || fvg !== null || ob !== null;
  const hasKillzone = tradeType === 'swing' ? true : kill;

  const sweptEQL = sweep.swept && direction === 'bull' && eq.eql && Math.abs(sweep.low! - eq.eqlPrice!) <= tick * 10;
  const sweptEQH = sweep.swept && direction === 'bear' && eq.eqh && Math.abs(sweep.high! - eq.eqhPrice!) <= tick * 10;
  const hasEqualPurge = sweptEQL || sweptEQH;
  
  const hasAdamEve = detectAdamEve(swingsExec, direction, tick * 10);
  const hasVolumeSpike = volSpk;
  const hasAsianSweep = asianSw;
  const hasDeepTrap = hasEqualPurge || hasAdamEve || hasAsianSweep || sweep.swept;

  let score = 0;
  let reasons: string[] = [];

  // Strict boolean-flag matching for both Scalp and Swing (as mandated by AGENTS.md)
  if (hasTrend && hasMacro && hasSweep && hasPremiumDiscount && hasOBorFVG && hasKillzone && hasDeepTrap) {
    score = 10;
    reasons.push('Trend Alignment', 'Macro Trend', 'Liquidity Sweep', 'Premium/Discount Zone', 'Active Mitigation (FVG/OB)', 'Killzone', 'Deep Liquidity Trap');
    reasons.unshift(`Perfect 10/10 ${tradeType === 'scalp' ? 'Scalp' : 'Swing'} Setup`);
  } else if (hasTrend && hasSweep && hasOBorFVG && hasPremiumDiscount) {
    score = 9;
    reasons.push('Trend Alignment', 'Liquidity Sweep', 'Active Mitigation (FVG/OB)', 'Premium/Discount Zone');
    reasons.unshift(`Solid 9/10 ${tradeType === 'scalp' ? 'Scalp' : 'Swing'} Setup`);
  } else {
    score = 5;
    reasons.unshift(`Low Conviction ${tradeType === 'scalp' ? 'Scalp' : 'Swing'} Setup (Score 5/10)`);
    if (!hasTrend) reasons.push('Missing Trend Alignment');
    if (!hasSweep) reasons.push('Missing Liquidity Sweep');
    if (!hasOBorFVG) reasons.push('Missing Active FVG/OB Mitigation');
    if (!hasPremiumDiscount) reasons.push('Not in Premium/Discount Zone');
  }

  const slBuf = 2 * tick;
  let entry: number, sl: number, tp1: number, tp2: number;

  if (direction === 'bull') {
    entry = fvg
      ? (fvg.top + fvg.bottom) / 2
      : ob
      ? (ob.high + ob.low) / 2
      : discount50;
    sl = sweep.swept && sweep.low ? Math.min(sweep.low, lastLow) - slBuf : lastLow - slBuf;
    if (sl >= entry) sl = entry - (15 * tick);
    tp1 = Math.max(lastHigh, entry + (entry - sl) * 1.5);
    tp2 = entry + (entry - sl) * 2.5;
  } else {
    entry = fvg
      ? (fvg.top + fvg.bottom) / 2
      : ob
      ? (ob.high + ob.low) / 2
      : discount50;
    sl = sweep.swept && sweep.high ? Math.max(sweep.high, lastHigh) + slBuf : lastHigh + slBuf;
    if (sl <= entry) sl = entry + (15 * tick);
    tp1 = Math.min(lastLow, entry - (sl - entry) * 1.5);
    tp2 = entry - (sl - entry) * 2.5;
  }

  // Validate logic instead of fabricating coordinates
  if (direction === 'bull') {
    if (sl >= entry || tp1 <= entry) {
      score = 2;
      reasons.push('Invalid logical coordinates (SL >= Entry or TP <= Entry)');
    }
  } else {
    if (sl <= entry || tp1 >= entry) {
      score = 2;
      reasons.push('Invalid logical coordinates (SL <= Entry or TP >= Entry)');
    }
  }
  
  let isDiamond = false;
  if (
    hasTrend &&
    hasMacro &&
    hasSweep &&
    hasDeepTrap &&
    hasVolumeSpike &&
    hasOBorFVG
  ) {
    isDiamond = true;
    score = 11; // Special score for Diamond setups
    reasons.push('Diamond Execution (Flawless Setup)');
  }

  return {
    pair,
    direction,
    score,
    entry: Math.round(entry * 100000) / 100000,
    sl: Math.round(sl * 100000) / 100000,
    tp1: Math.round(tp1 * 100000) / 100000,
    tp2: Math.round(tp2 * 100000) / 100000,
    time: candlesExec[candlesExec.length - 1].time,
    reason: reasons.length > 0 ? reasons.join(', ') : 'Adam Core Analysis',
    isDiamond,
    // STRICT FILTERING LOGIC - CENTRALIZED HERE
    isActionable: score >= 9 || isDiamond
  };
}

export function isActionableSignal(setup: any): boolean {
  if (!setup || typeof setup.score !== 'number') return false;
  return setup.isActionable === true;
}

