export function validateVolumeDisplacement(candles: any[], currentIndex?: number) {
    if (!candles || candles.length < 20) return false;
    
    // Determine the index to check
    const idx = currentIndex !== undefined ? currentIndex : candles.length - 1;
    if (idx < 1) return false;

    // Get the previous 20 candles for average volume
    const lookback = 20;
    const startIdx = Math.max(0, idx - lookback);
    const recentCandles = candles.slice(startIdx, idx);
    
    if (recentCandles.length === 0) return false;
    
    const avgVolume = recentCandles.reduce((acc, curr) => acc + (curr.volume || 0), 0) / recentCandles.length;
    
    const currentCandle = candles[idx];
    const prevCandle = candles[idx - 1]; // Sometimes the displacement is on the previous candle
    
    // Check if volume is significantly higher than average (1.5x displacement threshold)
    return (currentCandle.volume > avgVolume * 1.5) || (prevCandle && prevCandle.volume > avgVolume * 1.5);
}

export function calculatePremiumDiscount(candles: any[]) {
    if (!candles || candles.length === 0) return { premium: 0, discount: 0, equilibrium: 0 };
    
    let highest = -Infinity;
    let lowest = Infinity;
    
    for (const c of candles) {
        const high = parseFloat(c.mid.h);
        const low = parseFloat(c.mid.l);
        if (high > highest) highest = high;
        if (low < lowest) lowest = low;
    }
    
    const equilibrium = (highest + lowest) / 2;
    return {
        premium: highest,
        discount: lowest,
        equilibrium
    };
}

export function findFVG(candles: any[]) {
    // Array to store Found FVGs
    const fvgs = [];
    if (!candles || candles.length < 3) return fvgs;

    for (let i = 2; i < candles.length; i++) {
        const c1 = candles[i - 2];
        const c2 = candles[i - 1]; // The large candle creating the gap
        const c3 = candles[i];
        
        const c1High = parseFloat(c1.mid.h);
        const c1Low = parseFloat(c1.mid.l);
        const c3High = parseFloat(c3.mid.h);
        const c3Low = parseFloat(c3.mid.l);

        // Bullish FVG: C1 High < C3 Low
        if (c1High < c3Low) {
            fvgs.push({
                type: 'Bullish',
                top: c3Low,
                bottom: c1High,
                time: c2.time,
                index: i - 1
            });
        }
        
        // Bearish FVG: C1 Low > C3 High
        if (c1Low > c3High) {
            fvgs.push({
                type: 'Bearish',
                top: c1Low,
                bottom: c3High,
                time: c2.time,
                index: i - 1
            });
        }
    }
    
    return fvgs;
}

export function identifyMarketStructure(candles: any[]) {
    if (!candles || candles.length < 5) return { trend: 'Neutral', swings: [], recentBOS: null };
    
    const swings: any[] = [];
    let recentBOS = null;
    let trend = 'Neutral';

    // Simplified swing detection
    for (let i = 2; i < candles.length - 2; i++) {
        const isSwingHigh = 
            parseFloat(candles[i].mid.h) > parseFloat(candles[i-1].mid.h) &&
            parseFloat(candles[i].mid.h) > parseFloat(candles[i-2].mid.h) &&
            parseFloat(candles[i].mid.h) > parseFloat(candles[i+1].mid.h) &&
            parseFloat(candles[i].mid.h) > parseFloat(candles[i+2].mid.h);
            
        const isSwingLow = 
            parseFloat(candles[i].mid.l) < parseFloat(candles[i-1].mid.l) &&
            parseFloat(candles[i].mid.l) < parseFloat(candles[i-2].mid.l) &&
            parseFloat(candles[i].mid.l) < parseFloat(candles[i+1].mid.l) &&
            parseFloat(candles[i].mid.l) < parseFloat(candles[i+2].mid.l);

        if (isSwingHigh) swings.push({ type: 'High', price: parseFloat(candles[i].mid.h), index: i });
        if (isSwingLow) swings.push({ type: 'Low', price: parseFloat(candles[i].mid.l), index: i });
    }

    // Check BOS against the most recent swing
    const lastClose = parseFloat(candles[candles.length - 1].mid.c);
    
    if (swings.length > 0) {
        const lastSwingHighs = swings.filter(s => s.type === 'High');
        const lastSwingLows = swings.filter(s => s.type === 'Low');
        
        const lastHigh = lastSwingHighs.length > 0 ? lastSwingHighs[lastSwingHighs.length - 1] : null;
        const lastLow = lastSwingLows.length > 0 ? lastSwingLows[lastSwingLows.length - 1] : null;

        if (lastHigh && lastClose > lastHigh.price) {
            recentBOS = { type: 'Bullish BOS/CHoCH', price: lastHigh.price };
            trend = 'Bullish';
        } else if (lastLow && lastClose < lastLow.price) {
            recentBOS = { type: 'Bearish BOS/CHoCH', price: lastLow.price };
            trend = 'Bearish';
        }
    }

    return { trend, swings, recentBOS };
}

export function findOrderBlocks(candles: any[], structureData: any) {
    const obs = [];
    if (!candles || candles.length < 5 || !structureData.recentBOS) return obs;

    // We look for the last opposite colored candle before the BOS momentum
    // A simplistic approach to avoid overly complex math for now:
    for (let i = candles.length - 2; i >= 0; i--) {
        const open = parseFloat(candles[i].mid.o);
        const close = parseFloat(candles[i].mid.c);
        const high = parseFloat(candles[i].mid.h);
        const low = parseFloat(candles[i].mid.l);
        
        if (structureData.recentBOS.type.includes('Bullish')) {
            // Look for a bearish candle
            if (close < open) {
                obs.push({ type: 'Bullish OB', high, low, time: candles[i].time, index: i });
                break; // Found the order block
            }
        } else if (structureData.recentBOS.type.includes('Bearish')) {
            // Look for a bullish candle
            if (close > open) {
                obs.push({ type: 'Bearish OB', high, low, time: candles[i].time, index: i });
                break; // Found the order block
            }
        }
    }

    return obs;
}
