export interface OandaCandle {
  time: string;
  volume: number;
  mid: { o: number; h: number; l: number; c: number };
}

export async function fetchCandles(
  pair: string,
  granularity: string,  // 'M5','H1','D1' etc
  count = 500
): Promise<OandaCandle[]> {
  // Normalize pair to OANDA format (e.g. EURUSD -> EUR_USD)
  let normalizedPair = pair.replace(/[\/\-]/g, '').toUpperCase();
  if (normalizedPair === 'NAS100' || normalizedPair === 'US100') normalizedPair = 'NAS100_USD';
  else if (normalizedPair === 'US30') normalizedPair = 'US30_USD';
  else if (normalizedPair === 'SPX500' || normalizedPair === 'US500') normalizedPair = 'SPX500_USD';
  else if (normalizedPair === 'UK100') normalizedPair = 'UK100_GBP';
  else if (normalizedPair === 'GER30' || normalizedPair === 'DE30' || normalizedPair === 'GER40') normalizedPair = 'DE30_EUR';
  else if (normalizedPair === 'GOLD' || normalizedPair === 'XAUUSD') normalizedPair = 'XAU_USD';
  else if (normalizedPair === 'SILVER' || normalizedPair === 'XAGUSD') normalizedPair = 'XAG_USD';
  else if (normalizedPair === 'BTC' || normalizedPair === 'BTCUSD') normalizedPair = 'BTC_USD';
  else if (normalizedPair.length === 6 && !normalizedPair.includes('_')) {
    normalizedPair = `${normalizedPair.substring(0, 3)}_${normalizedPair.substring(3, 6)}`;
  } else if (!normalizedPair.includes('_') && normalizedPair.endsWith('USD')) {
    normalizedPair = `${normalizedPair.substring(0, normalizedPair.length - 3)}_USD`;
  }
  
  const url = `/api/oanda/candles?pair=${encodeURIComponent(normalizedPair)}&granularity=${encodeURIComponent(granularity)}&count=${count}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.candles) {
    return data.candles.map((c: any) => ({
      ...c,
      mid: {
        o: parseFloat(c.mid.o),
        h: parseFloat(c.mid.h),
        l: parseFloat(c.mid.l),
        c: parseFloat(c.mid.c)
      }
    }));
  }
  throw new Error(data.error || data.errorMessage || 'Failed to fetch candles');
}
