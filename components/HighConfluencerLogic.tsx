// components/HighConfluencerLogic.tsx – Debug version
import { useState } from 'react';
import { fetchCandles } from '../services/oanda';
import { analyze } from '../lib/utils';

export type Setup = {
  pair: string;
  direction: 'bull' | 'bear';
  score: number;
  entry: number;
  sl: number;
  tp1: number;
  tp2: number;
  time: string;
  conditions?: string[];
};

const WATCHLIST = [
  'GBP_USD', 'EUR_USD', 'USD_JPY', 'USD_CAD', 'USD_CHF',
  'AUD_USD', 'NZD_USD', 'XAU_USD', 'EUR_CAD', 'WTICO_USD',
  'AUD_JPY', 'CAD_JPY', 'GBP_JPY', 'GBP_CAD', 'EUR_JPY',
];

const MIN_SCORE = 9;

// ─── Known‑good fake data (the one that gave us a setup earlier) ───
const FAKE_M5 = [
  { time: '2026-06-27T00:00:00Z', volume: 100, mid: { o: 1.2600, h: 1.2605, l: 1.2595, c: 1.2602 } },
  { time: '2026-06-27T00:05:00Z', volume: 110, mid: { o: 1.2602, h: 1.2604, l: 1.2596, c: 1.2598 } },
  { time: '2026-06-27T00:10:00Z', volume: 105, mid: { o: 1.2598, h: 1.2601, l: 1.2594, c: 1.2599 } },
  { time: '2026-06-27T00:15:00Z', volume: 120, mid: { o: 1.2599, h: 1.2603, l: 1.2595, c: 1.2600 } },
  { time: '2026-06-27T00:20:00Z', volume: 115, mid: { o: 1.2600, h: 1.2606, l: 1.2597, c: 1.2604 } },
  { time: '2026-06-27T00:25:00Z', volume: 130, mid: { o: 1.2604, h: 1.2610, l: 1.2599, c: 1.2607 } },
  { time: '2026-06-27T00:30:00Z', volume: 100, mid: { o: 1.2607, h: 1.2608, l: 1.2600, c: 1.2602 } },
  { time: '2026-06-27T00:35:00Z', volume: 95,  mid: { o: 1.2602, h: 1.2605, l: 1.2596, c: 1.2598 } },
  { time: '2026-06-27T00:40:00Z', volume: 110, mid: { o: 1.2598, h: 1.2600, l: 1.2592, c: 1.2595 } },
  { time: '2026-06-27T00:45:00Z', volume: 105, mid: { o: 1.2595, h: 1.2597, l: 1.2590, c: 1.2593 } },
  { time: '2026-06-27T00:50:00Z', volume: 100, mid: { o: 1.2593, h: 1.2594, l: 1.2588, c: 1.2590 } },
  { time: '2026-06-27T00:55:00Z', volume: 120, mid: { o: 1.2590, h: 1.2592, l: 1.2585, c: 1.2587 } },
  { time: '2026-06-27T01:00:00Z', volume: 125, mid: { o: 1.2587, h: 1.2589, l: 1.2583, c: 1.2585 } },
  { time: '2026-06-27T01:05:00Z', volume: 130, mid: { o: 1.2585, h: 1.2587, l: 1.2581, c: 1.2583 } },
  { time: '2026-06-27T01:10:00Z', volume: 135, mid: { o: 1.2583, h: 1.2585, l: 1.2579, c: 1.2581 } },
  { time: '2026-06-27T01:15:00Z', volume: 140, mid: { o: 1.2581, h: 1.2583, l: 1.2577, c: 1.2579 } },
  { time: '2026-06-27T01:20:00Z', volume: 150, mid: { o: 1.2579, h: 1.2582, l: 1.2578, c: 1.2581 } },
  { time: '2026-06-27T01:25:00Z', volume: 120, mid: { o: 1.2581, h: 1.2584, l: 1.2580, c: 1.2583 } },
  { time: '2026-06-27T01:30:00Z', volume: 125, mid: { o: 1.2583, h: 1.2586, l: 1.2581, c: 1.2585 } },
  { time: '2026-06-27T01:35:00Z', volume: 130, mid: { o: 1.2585, h: 1.2588, l: 1.2583, c: 1.2587 } },
  { time: '2026-06-27T01:40:00Z', volume: 135, mid: { o: 1.2587, h: 1.2590, l: 1.2585, c: 1.2589 } },
  { time: '2026-06-27T01:45:00Z', volume: 140, mid: { o: 1.2589, h: 1.2592, l: 1.2587, c: 1.2591 } },
  { time: '2026-06-27T01:50:00Z', volume: 120, mid: { o: 1.2591, h: 1.2594, l: 1.2589, c: 1.2593 } },
  { time: '2026-06-27T01:55:00Z', volume: 125, mid: { o: 1.2593, h: 1.2596, l: 1.2591, c: 1.2595 } },
  { time: '2026-06-27T02:00:00Z', volume: 130, mid: { o: 1.2595, h: 1.2598, l: 1.2593, c: 1.2597 } },
  { time: '2026-06-27T08:00:00Z', volume: 140, mid: { o: 1.2605, h: 1.2610, l: 1.2595, c: 1.2600 } },
  { time: '2026-06-27T08:05:00Z', volume: 150, mid: { o: 1.2600, h: 1.2620, l: 1.2598, c: 1.2615 } },
  { time: '2026-06-27T08:10:00Z', volume: 120, mid: { o: 1.2615, h: 1.2618, l: 1.2610, c: 1.2612 } },
  { time: '2026-06-27T08:15:00Z', volume: 125, mid: { o: 1.2612, h: 1.2615, l: 1.2598, c: 1.2602 } },
  { time: '2026-06-27T08:20:00Z', volume: 130, mid: { o: 1.2602, h: 1.2605, l: 1.2595, c: 1.2598 } },
  { time: '2026-06-27T08:25:00Z', volume: 135, mid: { o: 1.2598, h: 1.2600, l: 1.2588, c: 1.2590 } },
  { time: '2026-06-27T08:30:00Z', volume: 350, mid: { o: 1.2590, h: 1.2593, l: 1.2575, c: 1.2585 } },
  { time: '2026-06-27T08:35:00Z', volume: 120, mid: { o: 1.2585, h: 1.2590, l: 1.2584, c: 1.2589 } },
  { time: '2026-06-27T08:40:00Z', volume: 125, mid: { o: 1.2589, h: 1.2602, l: 1.2592, c: 1.2600 } },
  { time: '2026-06-27T08:45:00Z', volume: 130, mid: { o: 1.2600, h: 1.2605, l: 1.2593, c: 1.2595 } },
];
const FAKE_H1 = [
  { time: '2026-06-27T00:00:00Z', volume: 200, mid: { o: 1.2550, h: 1.2560, l: 1.2548, c: 1.2558 } },
  { time: '2026-06-27T01:00:00Z', volume: 210, mid: { o: 1.2558, h: 1.2570, l: 1.2555, c: 1.2568 } },
  { time: '2026-06-27T02:00:00Z', volume: 220, mid: { o: 1.2568, h: 1.2580, l: 1.2564, c: 1.2578 } },
  { time: '2026-06-27T03:00:00Z', volume: 230, mid: { o: 1.2578, h: 1.2590, l: 1.2575, c: 1.2589 } },
  { time: '2026-06-27T04:00:00Z', volume: 200, mid: { o: 1.2589, h: 1.2588, l: 1.2570, c: 1.2575 } },
  { time: '2026-06-27T05:00:00Z', volume: 190, mid: { o: 1.2575, h: 1.2582, l: 1.2570, c: 1.2580 } },
  { time: '2026-06-27T06:00:00Z', volume: 180, mid: { o: 1.2580, h: 1.2585, l: 1.2578, c: 1.2583 } },
  { time: '2026-06-27T07:00:00Z', volume: 170, mid: { o: 1.2583, h: 1.2587, l: 1.2580, c: 1.2585 } },
  { time: '2026-06-27T08:00:00Z', volume: 210, mid: { o: 1.2585, h: 1.2595, l: 1.2582, c: 1.2592 } },
  { time: '2026-06-27T09:00:00Z', volume: 220, mid: { o: 1.2592, h: 1.2600, l: 1.2590, c: 1.2598 } },
  { time: '2026-06-27T10:00:00Z', volume: 230, mid: { o: 1.2598, h: 1.2605, l: 1.2595, c: 1.2603 } },
  { time: '2026-06-27T11:00:00Z', volume: 240, mid: { o: 1.2603, h: 1.2610, l: 1.2598, c: 1.2608 } },
  { time: '2026-06-27T12:00:00Z', volume: 250, mid: { o: 1.2608, h: 1.2615, l: 1.2605, c: 1.2612 } },
  { time: '2026-06-27T13:00:00Z', volume: 200, mid: { o: 1.2612, h: 1.2613, l: 1.2600, c: 1.2604 } },
  { time: '2026-06-27T14:00:00Z', volume: 190, mid: { o: 1.2604, h: 1.2608, l: 1.2598, c: 1.2602 } },
  { time: '2026-06-27T15:00:00Z', volume: 180, mid: { o: 1.2602, h: 1.2610, l: 1.2600, c: 1.2608 } },
  { time: '2026-06-27T16:00:00Z', volume: 210, mid: { o: 1.2608, h: 1.2615, l: 1.2605, c: 1.2613 } },
  { time: '2026-06-27T17:00:00Z', volume: 220, mid: { o: 1.2613, h: 1.2620, l: 1.2610, c: 1.2618 } },
  { time: '2026-06-27T18:00:00Z', volume: 230, mid: { o: 1.2618, h: 1.2625, l: 1.2615, c: 1.2623 } },
  { time: '2026-06-27T19:00:00Z', volume: 240, mid: { o: 1.2623, h: 1.2630, l: 1.2620, c: 1.2628 } },
];

export default function HighConfluencerLogic() {
  const [mode, setMode] = useState<'scalp' | 'swing'>('scalp');
  const [scalpSetups, setScalpSetups] = useState<Setup[]>([]);
  const [swingSetups, setSwingSetups] = useState<Setup[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScanScalp = async () => {
    setLoading(true);
    setError(null);
    const results: Setup[] = [];
    for (const pair of WATCHLIST) {
      try {
        const execCandles = await fetchCandles(pair, 'M5', 500);
        const higherCandles = await fetchCandles(pair, 'M15', 500);
        const highestCandles = await fetchCandles(pair, 'H1', 500);
        const res = analyze(pair, execCandles, higherCandles, highestCandles);
        console.log(`Scalp ${pair}: score = ${res.score}`);
        if (res.isActionable) {
          results.push({ ...res, conditions: ['Structure', 'Zone', 'Sweep/FVG'] } as Setup);
        }
      } catch (err: any) {
        console.error(`Scalp ${pair} error:`, err);
        setError(`Error fetching ${pair}: ${err.message || err}`);
      }
    }
    results.sort((a, b) => b.score - a.score);
    setScalpSetups(results.slice(0, 4));
    setLoading(false);
  };

  const handleScanSwing = async () => {
    setLoading(true);
    setError(null);
    const results: Setup[] = [];
    for (const pair of WATCHLIST) {
      try {
        const execCandles = await fetchCandles(pair, 'M15', 500);
        const higherCandles = await fetchCandles(pair, 'H1', 500);
        const highestCandles = await fetchCandles(pair, 'H4', 500);
        const res = analyze(pair, execCandles, higherCandles, highestCandles);
        console.log(`Swing ${pair}: score = ${res.score}`);
        if (res.isActionable) {
          try {
            const d1 = await fetchCandles(pair, 'D1', 100);
            const d1Highs = d1.map((c: any) => c.mid.h);
            const d1Lows = d1.map((c: any) => c.mid.l);
            const d1Bullish = d1Highs[d1Highs.length - 1] > d1Highs[0] && d1Lows[d1Lows.length - 1] > d1Lows[0];
            const d1Bearish = d1Highs[d1Highs.length - 1] < d1Highs[0] && d1Lows[d1Lows.length - 1] < d1Lows[0];
            if ((res.direction === 'bull' && d1Bullish) || (res.direction === 'bear' && d1Bearish)) {
              results.push({ ...res, conditions: ['Structure', 'Zone', 'D1 aligned'] } as Setup);
            }
          } catch {
            results.push({ ...res, conditions: ['Structure', 'Zone (no D1)'] } as Setup);
          }
        }
      } catch (err: any) {
        console.error(`Swing ${pair} error:`, err);
        setError(`Error fetching ${pair}: ${err.message || err}`);
      }
    }
    results.sort((a, b) => b.score - a.score);
    setSwingSetups(results.slice(0, 4));
    setLoading(false);
  };

  const testAdam = () => {
    const res = analyze('GBP_USD', FAKE_M5, FAKE_H1);
    alert(`Adam test result:\n${JSON.stringify(res, null, 2)}`);
    console.log('Adam test result:', res);
  };

  const renderTable = (setups: Setup[], title: string, borderColor: string) => (
    <div style={{ border: `2px solid ${borderColor}`, borderRadius: 12, padding: 16, background: '#fafafa', marginTop: 20 }}>
      <h3 style={{ margin: 0, padding: '8px 12px', background: borderColor, color: '#fff', borderRadius: 8 }}>{title}</h3>
      {setups.length > 0 ? (
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 12 }}>
          <thead>
            <tr style={{ background: '#f0f0f0' }}>
              <th>Pair</th><th>Dir</th><th>Score</th><th>Entry</th><th>SL</th><th>TP1</th><th>TP2</th><th>Why</th>
            </tr>
          </thead>
          <tbody>
            {setups.map(s => (
              <tr key={s.pair} style={{ borderBottom: '1px solid #ddd' }}>
                <td><strong>{s.pair}</strong></td>
                <td style={{ color: s.direction === 'bull' ? '#2e7d32' : '#c62828', fontWeight: 'bold' }}>{s.direction.toUpperCase()}</td>
                <td><strong>{s.score}/10</strong></td>
                <td>{s.entry}</td><td>{s.sl}</td><td>{s.tp1}</td><td>{s.tp2}</td>
                <td>{s.conditions?.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={{ padding: 12 }}>No setups found.</p>
      )}
    </div>
  );

  return (
    <div style={{ padding: 20, fontFamily: 'monospace' }}>
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <button onClick={() => setMode('scalp')} style={{ padding: '10px 20px', background: mode === 'scalp' ? '#0070f3' : '#eee', color: mode === 'scalp' ? '#fff' : '#333', border: 'none', borderRadius: 8, fontWeight: mode === 'scalp' ? 'bold' : 'normal' }}>⚡ Scalp</button>
        <button onClick={() => setMode('swing')} style={{ padding: '10px 20px', background: mode === 'swing' ? '#e65100' : '#eee', color: mode === 'swing' ? '#fff' : '#333', border: 'none', borderRadius: 8, fontWeight: mode === 'swing' ? 'bold' : 'normal' }}>📈 Swing</button>
        <button onClick={testAdam} style={{ padding: '10px 15px', background: '#333', color: '#fff', border: 'none', borderRadius: 8, marginLeft: 'auto' }}>🧪 Test Adam</button>
      </div>

      <button onClick={() => { if (mode === 'scalp') handleScanScalp(); else handleScanSwing(); }} disabled={loading}
        style={{ padding: '12px 28px', background: loading ? '#aaa' : '#111', color: '#fff', border: 'none', borderRadius: 8, marginBottom: 24 }}>
        {loading ? 'Scanning…' : `🔍 Scan ${mode === 'scalp' ? 'Scalp (M5/M15)' : 'Swing (H1/H4 + D1)'}`}
      </button>

      {error && <div style={{ color: 'red', marginBottom: 16 }}>❌ {error}</div>}

      {mode === 'scalp' && renderTable(scalpSetups, '⚡ Top 4 Scalp Setups (Score ≥ 7)', '#0070f3')}
      {mode === 'swing' && renderTable(swingSetups, '📈 Top 4 Swing Setups (Score ≥ 7)', '#e65100')}
    </div>
  );
}
