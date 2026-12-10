import { useState } from 'react';
import { analyze } from '../lib/utils';
import { fetchCandles } from '../services/oanda';

// ── Guaranteed bullish M5 dataset (35 candles) ──
const M5_CANDLES = [
  { time: '2026-06-27T00:00:00Z', volume: 100, mid: { o: 1.2600, h: 1.2605, l: 1.2595, c: 1.2602 } },
  { time: '2026-06-27T00:05:00Z', volume: 110, mid: { o: 1.2602, h: 1.2604, l: 1.2596, c: 1.2598 } },
  { time: '2026-06-27T00:10:00Z', volume: 105, mid: { o: 1.2598, h: 1.2601, l: 1.2594, c: 1.2599 } },
  { time: '2026-06-27T00:15:00Z', volume: 120, mid: { o: 1.2599, h: 1.2603, l: 1.2595, c: 1.2600 } },
  { time: '2026-06-27T00:20:00Z', volume: 115, mid: { o: 1.2600, h: 1.2606, l: 1.2597, c: 1.2604 } },
  { time: '2026-06-27T00:25:00Z', volume: 130, mid: { o: 1.2604, h: 1.2610, l: 1.2599, c: 1.2607 } }, // swing high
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
  { time: '2026-06-27T01:20:00Z', volume: 150, mid: { o: 1.2579, h: 1.2582, l: 1.2578, c: 1.2581 } }, // swing low
  { time: '2026-06-27T01:25:00Z', volume: 120, mid: { o: 1.2581, h: 1.2584, l: 1.2580, c: 1.2583 } },
  { time: '2026-06-27T01:30:00Z', volume: 125, mid: { o: 1.2583, h: 1.2586, l: 1.2581, c: 1.2585 } },
  { time: '2026-06-27T01:35:00Z', volume: 130, mid: { o: 1.2585, h: 1.2588, l: 1.2583, c: 1.2587 } },
  { time: '2026-06-27T01:40:00Z', volume: 135, mid: { o: 1.2587, h: 1.2590, l: 1.2585, c: 1.2589 } },
  { time: '2026-06-27T01:45:00Z', volume: 140, mid: { o: 1.2589, h: 1.2592, l: 1.2587, c: 1.2591 } },
  { time: '2026-06-27T01:50:00Z', volume: 120, mid: { o: 1.2591, h: 1.2594, l: 1.2589, c: 1.2593 } },
  { time: '2026-06-27T01:55:00Z', volume: 125, mid: { o: 1.2593, h: 1.2596, l: 1.2591, c: 1.2595 } },
  { time: '2026-06-27T02:00:00Z', volume: 130, mid: { o: 1.2595, h: 1.2598, l: 1.2593, c: 1.2597 } },
  // London session – bearish OB, BOS, retracement, sweep, FVG
  { time: '2026-06-27T08:00:00Z', volume: 140, mid: { o: 1.2605, h: 1.2610, l: 1.2595, c: 1.2600 } }, // OB (bearish)
  { time: '2026-06-27T08:05:00Z', volume: 150, mid: { o: 1.2600, h: 1.2620, l: 1.2598, c: 1.2615 } }, // BOS candle
  { time: '2026-06-27T08:10:00Z', volume: 120, mid: { o: 1.2615, h: 1.2618, l: 1.2610, c: 1.2612 } },
  { time: '2026-06-27T08:15:00Z', volume: 125, mid: { o: 1.2612, h: 1.2615, l: 1.2598, c: 1.2602 } },
  { time: '2026-06-27T08:20:00Z', volume: 130, mid: { o: 1.2602, h: 1.2605, l: 1.2595, c: 1.2598 } },
  { time: '2026-06-27T08:25:00Z', volume: 135, mid: { o: 1.2598, h: 1.2600, l: 1.2588, c: 1.2590 } },
  { time: '2026-06-27T08:30:00Z', volume: 350, mid: { o: 1.2590, h: 1.2593, l: 1.2575, c: 1.2585 } }, // sweep candle
  { time: '2026-06-27T08:35:00Z', volume: 120, mid: { o: 1.2585, h: 1.2590, l: 1.2584, c: 1.2589 } },
  { time: '2026-06-27T08:40:00Z', volume: 125, mid: { o: 1.2589, h: 1.2602, l: 1.2592, c: 1.2600 } }, // FVG candle
  { time: '2026-06-27T08:45:00Z', volume: 130, mid: { o: 1.2600, h: 1.2605, l: 1.2593, c: 1.2595 } }, // close in discount
];

// ── Guaranteed bullish H1 dataset (20 hours) ──
const H1_CANDLES = [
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

export default function BrainTester() {
  const [result, setResult] = useState<any>(null);
  const [liveResult, setLiveResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runTest = () => {
    const analysis = analyze('GBP_USD', M5_CANDLES, H1_CANDLES);
    setResult(analysis);
  };

  const runLiveTest = async () => {
    setLoading(true);
    setError(null);
    try {
      const execCandles = await fetchCandles('GBP_USD', 'M5', 500);
      const higherCandles = await fetchCandles('GBP_USD', 'H1', 500);
      const setup = analyze('GBP_USD', execCandles, higherCandles);
      setLiveResult(setup);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch or analyze live data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20, fontFamily: 'monospace' }}>
      <h2>🧠 Offline Adam – Guaranteed Setup</h2>
      <div style={{ display: 'flex', gap: '10px', marginBottom: 20 }}>
        <button onClick={runTest} style={{ padding: '10px 20px', backgroundColor: 'white', color: 'black', borderRadius: '8px' }}>
          Run Adam on Structured Data
        </button>
        <button onClick={runLiveTest} disabled={loading} style={{ padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white', borderRadius: '8px' }}>
          {loading ? 'Fetching & Analyzing...' : 'Run Live Adam (OANDA)'}
        </button>
      </div>
      
      {error && (
        <div style={{ color: 'red', marginBottom: 20, padding: 10, background: 'rgba(255,0,0,0.1)', borderRadius: 8 }}>
          <strong>Error:</strong> {error}
        </div>
      )}
      
      {liveResult && (
        <div style={{ marginBottom: 20 }}>
          <h3 style={{ color: '#3b82f6' }}>Live Analysis Result</h3>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <div style={{ padding: 15, background: '#1c1c1e', borderRadius: 8, border: '1px solid #333' }}>
              <div style={{ fontSize: '10px', color: '#888', textTransform: 'uppercase' }}>Entry</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{liveResult.entry || 'N/A'}</div>
            </div>
            <div style={{ padding: 15, background: '#1c1c1e', borderRadius: 8, border: '1px solid #333' }}>
              <div style={{ fontSize: '10px', color: '#888', textTransform: 'uppercase' }}>Stop Loss</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#ef4444' }}>{liveResult.sl || 'N/A'}</div>
            </div>
            <div style={{ padding: 15, background: '#1c1c1e', borderRadius: 8, border: '1px solid #333' }}>
              <div style={{ fontSize: '10px', color: '#888', textTransform: 'uppercase' }}>Take Profit 1</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#10b981' }}>{liveResult.tp1 || 'N/A'}</div>
            </div>
            <div style={{ padding: 15, background: '#1c1c1e', borderRadius: 8, border: '1px solid #333' }}>
              <div style={{ fontSize: '10px', color: '#888', textTransform: 'uppercase' }}>Take Profit 2</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#10b981' }}>{liveResult.tp2 || 'N/A'}</div>
            </div>
            <div style={{ padding: 15, background: '#1c1c1e', borderRadius: 8, border: '1px solid #333' }}>
              <div style={{ fontSize: '10px', color: '#888', textTransform: 'uppercase' }}>Score</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#3b82f6' }}>{liveResult.score}/10</div>
            </div>
          </div>
          <pre style={{ background: '#1c1c1e', color: 'white', padding: 15, borderRadius: 8, overflowX: 'auto' }}>
            {JSON.stringify(liveResult, null, 2)}
          </pre>
        </div>
      )}

      {result && (
        <div>
          <h3>Static Analysis Result</h3>
          <pre style={{ background: '#1c1c1e', color: 'white', padding: 15, borderRadius: 8, overflowX: 'auto' }}>
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
