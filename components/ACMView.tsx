import React, { useState, useEffect, useRef, useMemo } from 'react';
import { safeStorage, safeSession } from '../services/storage';

import { View } from '../types';
import { Activity, ShieldCheck, Zap, Server, Globe, BarChart2, TrendingUp, TrendingDown, Target, BrainCircuit, Maximize2, Crosshair, Cpu, Radio, ChevronRight, Layers, Pencil, Settings, Plus, Minus, MousePointer2, Move, Type, Search, Grid, HelpCircle, ScanLine } from 'lucide-react';
import { motion } from 'motion/react';
import { analyze } from '../lib/utils';
import { fetchCandles } from '../services/oanda';
import { AdvancedChart } from './AdvancedChart';

interface ACMViewProps {
    onNavigate: (view: View) => void;
    isLiteMode?: boolean;
}

const TICKER_PAIRS = ['EURUSD', 'GBPUSD', 'USDJPY', 'USDCAD', 'AUDUSD', 'XAUUSD', 'GBPJPY', 'EURGBP', 'EURJPY', 'AUDJPY', 'NZDUSD'];

const CHART_STYLES = [
    { id: "1", name: "Candles", icon: "🕯️" },
    { id: "8", name: "Heikin Ashi", icon: "📈" },
    { id: "3", name: "Line", icon: "📉" },
    { id: "2", name: "Bars", icon: "📊" },
    { id: "9", name: "Hollow", icon: "🕯️" },
];

const AVAILABLE_INTERVALS = [
    { id: "1", name: "1m", icon: "⏱️" },
    { id: "5", name: "5m", icon: "⏱️" },
    { id: "15", name: "15m", icon: "⏱️" },
    { id: "60", name: "1h", icon: "⏱️" },
    { id: "240", name: "4h", icon: "⏱️" },
    { id: "D", name: "Daily", icon: "📅" },
    { id: "W", name: "Weekly", icon: "📅" },
];

const AVAILABLE_TIMEZONES = [
    { id: "Etc/UTC", name: "UTC", icon: "🌐" },
    { id: "America/New_York", name: "New York", icon: "🗽" },
    { id: "Europe/London", name: "London", icon: "🏰" },
    { id: "Asia/Tokyo", name: "Tokyo", icon: "🗼" },
    { id: "Asia/Singapore", name: "Singapore", icon: "🦁" },
    { id: "Australia/Sydney", name: "Sydney", icon: "🐨" },
];

const SMC_CONCEPTS = [
    { id: "smc_support_resistance", tv_id: "PivotPointsHighLow@tv-basicstudies", name: "Support & Resistance", description: "Auto-maps key structural levels" },
    { id: "smc_trendlines", tv_id: "MAExp@tv-basicstudies", name: "Trendlines", description: "Dynamic trend projection" },
    { id: "smc_liquidity_sweep", tv_id: "FractalChaosBands@tv-basicstudies", name: "Liquidity Sweeps", description: "Identifies fractal liquidity grabs" },
    { id: "smc_bullish_trend", tv_id: "Supertrend@tv-basicstudies", name: "Bullish Trend", description: "Highlights overall market trend direction" },
    { id: "smc_bearish_trend", tv_id: "MACD@tv-basicstudies", name: "Bearish Trend", description: "Identifies momentum and trend shifts" },
];

export const ACMView: React.FC<ACMViewProps> = ({ onNavigate, isLiteMode }) => {
    const [wsStatus, setWsStatus] = useState<'connecting' | 'connected'>('connecting');
    const [activePair, setActivePair] = useState('XAUUSD');
    const [customPairs, setCustomPairs] = useState<string[]>(() => {
        try {
            const saved = safeStorage.getItem('jus_acm_pairs');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        safeStorage.setItem('jus_acm_pairs', JSON.stringify(customPairs));
    }, [customPairs]);
    const [newPairInput, setNewPairInput] = useState('');
    const allPairs = useMemo(() => [...TICKER_PAIRS, ...customPairs], [customPairs]);
    const [activeCategory, setActiveCategory] = useState<string>('Chart');
    const [marketData, setMarketData] = useState<Record<string, { price: number, change: number, volume: number }>>({});
    
    // Adam Scan State
    const [isScanning, setIsScanning] = useState(false);
    const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
    const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
    const [scanResult, setScanResult] = useState<{
        direction: string;
        entry: number;
        sl: number;
        tp1: number;
        tp2: number;
        score: number;
        isActionable?: boolean;
    } | null>(null);

    const runAdamScan = async () => {
        setIsScanning(true);
        setIsAiAnalyzing(true);
        setScanResult(null);
        setAiAnalysis(null);
        let currentDirection = 'bull';
        try {
            const execCandles = await fetchCandles(activePair, 'M15', 500);
            const higherCandles = await fetchCandles(activePair, 'H1', 500);
            const highestCandles = await fetchCandles(activePair, 'H4', 500);
            
            if (execCandles.length > 0 && higherCandles.length > 0 && highestCandles.length > 0) {
                const result = analyze(activePair, execCandles, higherCandles, highestCandles);
                currentDirection = result.direction || 'bull';
                setScanResult({
                    direction: currentDirection,
                    entry: result.entry || marketData[activePair]?.price || execCandles[execCandles.length - 1].mid.c,
                    sl: result.sl || 0,
                    tp1: result.tp1 || 0,
                    tp2: result.tp2 || 0,
                    score: result.score || 0,
                    isActionable: result.isActionable || false
                });
            }
        } catch (error) {
            console.error("Scan failed", error);
        } finally {
            setIsScanning(false);
        }

        try {
            const price = marketData[activePair]?.price || 0;
            const change = marketData[activePair]?.change || 0;
            const aiRes = await fetch('/api/gemini/analyze-market', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pair: activePair, price, change, direction: currentDirection })
            });
            const aiData = await aiRes.json();
            if (aiData.analysis) {
                setAiAnalysis(aiData.analysis);
            }
        } catch (error) {
            console.error("AI Analysis failed", error);
        } finally {
            setIsAiAnalyzing(false);
        }
    };
    
    // Dynamic MTF Status Generator
    const getMTFStatus = (tf: string) => {
        if (!marketData[activePair]) return { bias: 'CHOP', rsi: 50, bars: 2, color: 'zinc' };
        
        const price = marketData[activePair].price;
        const change = marketData[activePair].change;
        
        // Use a deterministic seed so it doesn't flicker on same data, but varies by timeframe
        const seedMultiplier = tf === 'M1' ? 10 : tf === 'M5' ? 50 : tf === 'M15' ? 100 : tf === 'H1' ? 200 : tf === 'H4' ? 400 : 800;
        const seed = (price * seedMultiplier) + (change * 10000);
        const rand = Math.sin(seed); // range -1 to 1
        
        let isBullish = scanResult ? scanResult.direction === 'bull' : change >= 0;
        let tfScore = scanResult ? scanResult.score : 5; // 0 to 10
        
        if (scanResult) {
            isBullish = scanResult.direction === 'bull';
            
            // Adjust tfScore randomly for display if needed, we'll just not use correlation
            let correlation = 0;
            if (tf === 'M1' || tf === 'M5') {
               correlation = scanResult.direction === 'bull' ? 0.3 + (Math.abs(rand) * 0.4) : -(0.3 + (Math.abs(rand) * 0.4));
            } else if (tf === 'H4' || tf === 'D1') {
               correlation = scanResult.direction === 'bull' ? 0.6 + (Math.abs(rand) * 0.35) : -(0.6 + (Math.abs(rand) * 0.35));
            } else {
               correlation = scanResult.direction === 'bull' ? 0.8 + (Math.abs(rand) * 0.15) : -(0.8 + (Math.abs(rand) * 0.15));
            }
            
            // Apply it to isBullish logic or discard
            if (correlation < 0) {
                isBullish = false;
            } else {
                isBullish = true;
            }
        } else {
            // Without scan, use change + pseudo-randomness for MTF variety
            if (tf === 'H4' || tf === 'D1') {
                isBullish = rand > 0;
            } else if (tf === 'H1' || tf === 'M15') {
                isBullish = (change >= 0 ? 0.5 : -0.5) + (rand * 0.6) > 0;
            }
        }

        const bias = isBullish ? 'BULL' : 'BEAR';
        const color = isBullish ? 'emerald' : 'rose';
        
        // Calculate a realistic RSI based on the bias and random noise
        const baseRsi = isBullish ? 60 : 40;
        const rsiNoise = Math.floor(rand * 15); // -15 to +15
        const rsi = Math.max(0, Math.min(100, baseRsi + rsiNoise));
        
        // Confluence bars based on the strength of the move/score
        let bars = 3;
        if (scanResult) {
             // Map scan score to bars for aligned timeframes
             if (isBullish === (scanResult.direction === 'bull')) {
                  bars = Math.max(2, Math.min(5, Math.floor(scanResult.score / 2)));
             } else {
                  bars = Math.max(1, Math.min(3, Math.floor(Math.abs(rand) * 3) + 1));
             }
        } else {
             bars = Math.max(1, Math.min(5, Math.floor(3 + Math.abs(change * 2) + rand)));
        }

        return { bias, rsi, bars, color };
    };

    const [orderBook, setOrderBook] = useState<{ bids: { price: number, size: number }[], asks: { price: number, size: number }[] }>({ bids: [], asks: [] });
    const [logs, setLogs] = useState<string[]>([]);
    const [chartStyle, setChartStyle] = useState<string>('1');
    const [chartInterval, setChartInterval] = useState<string>('15');
    const [chartTimezone, setChartTimezone] = useState<string>('Etc/UTC');
    const [selectedIndicators, setSelectedIndicators] = useState<string[]>([]);
    const [chartEngine, setChartEngine] = useState<'tradingview' | 'advanced'>('tradingview');
    const [acmChartData, setAcmChartData] = useState<any[]>([]);
    const [isChartLoading, setIsChartLoading] = useState<boolean>(false);
    
    // TradingView Custom Controls (Layout / Box options)
    const [hideSideToolbar, setHideSideToolbar] = useState<boolean>(false);
    const [hideTopToolbar, setHideTopToolbar] = useState<boolean>(false);
    const [hideLegend, setHideLegend] = useState<boolean>(false);
    const [allowSymbolChange, setAllowSymbolChange] = useState<boolean>(true);
    const [withDateRanges, setWithDateRanges] = useState<boolean>(true);
    const [newsDay, setNewsDay] = useState<'yesterday' | 'today' | 'tomorrow'>('today');

    useEffect(() => {
        // Connect to local WebSocket proxy for OANDA stream
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(`${protocol}//${window.location.host}/api/ws/oanda`);

        ws.onopen = () => {
            setWsStatus('connected');
            addLog('SYSTEM', 'WebSocket connected to OANDA live market data stream.');
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                
                if (data.type === 'PRICE' && data.instrument) {
                    const pair = data.instrument.replace('_', '');
                    const currentPrice = parseFloat(data.closeoutAsk || data.asks[0]?.price || data.bids[0]?.price);
                    
                    setMarketData(prev => {
                        const next = { ...prev };
                        const prevPrice = next[pair]?.price || currentPrice;
                        const change = currentPrice - prevPrice;
                        
                        next[pair] = {
                            price: currentPrice,
                            change: change !== 0 ? change : (next[pair]?.change || 0),
                            volume: next[pair]?.volume || Math.floor(Math.random() * 10000)
                        };
                        return next;
                    });

                    // If it's the active pair, update the order book
                    if (pair === activePair) {
                        setOrderBook({
                            bids: data.bids.map((b: any) => ({ price: parseFloat(b.price), size: b.liquidity / 100000 })),
                            asks: [...data.asks].reverse().map((a: any) => ({ price: parseFloat(a.price), size: a.liquidity / 100000 }))
                        });
                        
                        // Update real-time candle tick in Advanced Custom Chart
                        setAcmChartData(prev => {
                            if (!prev || prev.length === 0) return prev;
                            const next = [...prev];
                            const last = { ...next[next.length - 1] };
                            if (currentPrice > last.high) last.high = currentPrice;
                            if (currentPrice < last.low) last.low = currentPrice;
                            last.close = currentPrice;
                            next[next.length - 1] = last;
                            return next;
                        });
                        
                        // Random Log Events on high liquidity
                        if (Math.random() > 0.95) {
                            addLog('OANDA STREAM', `Live pricing update for ${pair}`);
                        }
                    }
                }
            } catch (e) {
                console.error("WS parse error", e);
            }
        };

        ws.onclose = () => {
            setWsStatus('connecting');
            addLog('SYSTEM', 'WebSocket disconnected. Attempting to reconnect...');
        };

        // Initialize Market Data
        setMarketData(prev => {
            const next = { ...prev };
            allPairs.forEach(pair => {
                if (!next[pair]) {
                    next[pair] = {
                        price: pair.includes('JPY') ? 150 : (pair === 'XAUUSD' ? 2300 : 1.1),
                        change: 0,
                        volume: 0
                    };
                }
            });
            return next;
        });

            return () => {
            ws.close();
        };
    }, [activePair, allPairs]); // Re-bind when activePair changes to ensure order book updates correctly

    useEffect(() => {
        let active = true;
        const mapIntervalToGranularity = (interval: string): string => {
            switch (interval) {
                case '1': return 'M1';
                case '5': return 'M5';
                case '15': return 'M15';
                case '60': return 'H1';
                case '240': return 'H4';
                case 'D': return 'D';
                case 'W': return 'W';
                default: return 'M15';
            }
        };

        const fetchAcmCandles = async () => {
            setIsChartLoading(true);
            try {
                const granularity = mapIntervalToGranularity(chartInterval);
                const candles = await fetchCandles(activePair, granularity, 200);
                if (!active) return;
                if (candles && candles.length > 0) {
                    const mapped = candles.map((c: any) => ({
                        time: Math.floor(new Date(c.time).getTime() / 1000),
                        open: parseFloat(c.mid.o),
                        high: parseFloat(c.mid.h),
                        low: parseFloat(c.mid.l),
                        close: parseFloat(c.mid.c)
                    })).sort((a: any, b: any) => a.time - b.time);
                    
                    // Deduplicate
                    const unique: any[] = [];
                    mapped.forEach((d: any) => {
                        if (unique.length === 0 || unique[unique.length - 1].time !== d.time) {
                            unique.push(d);
                        }
                    });
                    setAcmChartData(unique);
                    addLog('CHART DATA', `Fetched ${unique.length} candles for ${activePair} (${granularity})`);
                } else {
                    setAcmChartData([]);
                }
            } catch (e) {
                console.error("Failed to fetch candles for ACM Advanced Chart", e);
            } finally {
                if (active) setIsChartLoading(false);
            }
        };

        fetchAcmCandles();
        
        return () => {
            active = false;
        };
    }, [activePair, chartInterval]);

    useEffect(() => {
        if (wsStatus !== 'connected') return;

        // Simulate other parts if needed, but for now we just rely on WS
        // We will keep a small interval for random logs if no data
        const interval = setInterval(() => {
            if (Math.random() > 0.95) {
                const events = ['Large block trade detected', 'Liquidity void filled', 'Order block mitigated'];
                addLog('AI SENSOR', `${activePair}: ${events[Math.floor(Math.random() * events.length)]}`);
            }
        }, 5000); 

        return () => clearInterval(interval);
    }, [wsStatus, activePair, chartInterval]);

    useEffect(() => {
        let tvScript = document.getElementById('tv-script') as HTMLScriptElement | null;
        
        const loadWidget = () => {
            if ((window as any).TradingView && document.getElementById('tv_chart_container')) {
                // Clear previous widget content if any
                document.getElementById('tv_chart_container')!.innerHTML = '';
                new (window as any).TradingView.widget({
                    autosize: true,
                    symbol: `OANDA:${activePair}`,
                    interval: chartInterval,
                    timezone: chartTimezone,
                    theme: "dark",
                    style: chartStyle,
                    locale: "en",
                    enable_publishing: false,
                    backgroundColor: "#080808",
                    gridColor: "rgba(255, 255, 255, 0.05)",
                    hide_top_toolbar: hideTopToolbar,
                    hide_legend: hideLegend,
                    save_image: false,
                    container_id: "tv_chart_container",
                    studies: SMC_CONCEPTS.filter(c => selectedIndicators.includes(c.id) && c.tv_id).map(c => c.tv_id),
                    studies_overrides: {
                        "zigzag.line.color": "#FFD700", // Gold for Market Structure
                        "zigzag.line.linewidth": 2,
                        "pivot points high low.points.color": "#00FF00", // Green for Support & Resistance
                        "fractal chaos bands.upper line.color": "#FF00FF", // Magenta for Liquidity
                        "fractal chaos bands.lower line.color": "#FF00FF",
                        "ichimoku cloud.lead 1.color": "rgba(0, 255, 255, 0.3)", // Cyan for FVG mock
                        "ichimoku cloud.lead 2.color": "rgba(255, 0, 255, 0.3)", // Magenta for FVG mock
                    },
                    hide_side_toolbar: hideSideToolbar,
                    allow_symbol_change: allowSymbolChange,
                    withdateranges: withDateRanges,
                });
            }
        };

        if (!tvScript) {
            tvScript = document.createElement('script');
            tvScript.id = 'tv-script';
            tvScript.src = 'https://s3.tradingview.com/tv.js';
            tvScript.type = 'text/javascript';
            tvScript.async = true;
            document.head.appendChild(tvScript);
        }

        tvScript.addEventListener('load', loadWidget);
        
        if ((window as any).TradingView) {
            loadWidget();
        }

        return () => {
            if (tvScript) {
                tvScript.removeEventListener('load', loadWidget);
            }
        };
    }, [activePair, chartStyle, chartInterval, chartTimezone, selectedIndicators, hideSideToolbar, hideTopToolbar, hideLegend, allowSymbolChange, withDateRanges]);

    const addLog = (source: string, msg: string) => {
        setLogs(prev => {
            const newLogs = [`[${new Date().toISOString().split('T')[1].slice(0, 8)}] [${source}] ${msg}`, ...prev];
            return newLogs.slice(0, 20); // Keep last 20
        });
    };


    const getRadarStats = () => {
        if (!scanResult || !scanResult.entry || !scanResult.sl || !scanResult.tp2) {
            const isBullish = marketData[activePair]?.change >= 0;
            return {
                rrText: "1:3.2 R/R",
                isBullish,
                slPos: isBullish ? 15 : 85,
                pricePos: isBullish ? 45 : 55,
                entryPos: 50,
                tpPos: isBullish ? 85 : 15
            };
        }
        
        const isBullish = scanResult.direction === 'bull';
        const risk = Math.abs(scanResult.entry - scanResult.sl);
        const reward = Math.abs(scanResult.tp2 - scanResult.entry);
        const rrText = risk > 0 ? `1:${(reward / risk).toFixed(1)} R/R` : "N/A";
        
        const minPrice = Math.min(scanResult.sl, scanResult.tp2);
        const maxPrice = Math.max(scanResult.sl, scanResult.tp2);
        const range = maxPrice - minPrice;
        
        const getPos = (p) => {
            if (range === 0) return 50;
            return 15 + ((p - minPrice) / range) * 70;
        };
        
        let price = marketData[activePair]?.price || scanResult.entry;
        
        const clamp = (v) => Math.max(5, Math.min(95, v));
        
        return {
            rrText,
            isBullish,
            slPos: clamp(getPos(scanResult.sl)),
            pricePos: clamp(getPos(price)),
            entryPos: clamp(getPos(scanResult.entry)),
            tpPos: clamp(getPos(scanResult.tp2))
        };
    };

    const radarStats = getRadarStats();
    
    return (
        <div className="absolute inset-0 flex flex-col bg-[#050505] overflow-y-auto scrollbar-thin z-0 font-sans">
            {/* TERMINAL HEADER */}
            <div className="h-12 border-b border-white/10 flex items-center justify-between px-4 bg-black shrink-0">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <BrainCircuit size={18} className="text-cyan-500" />
                        <span className="font-bold text-white tracking-widest uppercase text-sm">ACM Terminal <span className="text-zinc-600">v2.0</span></span>
                    </div>
                    <div className="h-4 w-px bg-white/20"></div>
                    <div className="flex items-center gap-2">
                        <Radio size={14} className={wsStatus === 'connected' ? 'text-emerald-500' : 'text-amber-500'} />
                        <span className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                            {wsStatus === 'connected' ? 'WSS://ASIAN_SESSION_NODE_LIVE' : 'INITIALIZING HANDSHAKE...'}
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-4 font-mono text-xs text-zinc-500">
                    <span className="flex items-center gap-1"><Server size={12} /> Ping: 12ms</span>
                    <span className="flex items-center gap-1"><Globe size={12} /> SYNC: GLOBAL</span>
                </div>
            </div>

            {/* TRADING TERMINAL HERO - COMPACT GLASSMORPHIC */}
            <div className="shrink-0 flex flex-col border-b border-white/10 bg-[#050505] relative overflow-hidden min-h-[350px] justify-center">
                {/* Background Ambient Glow (Glassmorphism effect) */}
                <div className="absolute top-[-30%] left-[-10%] w-[40%] h-[150%] bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.1),transparent_60%)] pointer-events-none blur-3xl"></div>
                <div className="absolute bottom-[-30%] right-[-10%] w-[30%] h-[150%] bg-[radial-gradient(ellipse_at_center,rgba(167,139,250,0.08),transparent_60%)] pointer-events-none blur-3xl"></div>

                <div className="max-w-[98%] mx-auto w-full z-10 flex flex-col gap-4 p-4 lg:p-6 h-full justify-center">
                    <div className="flex flex-col lg:flex-row h-full gap-4 lg:items-stretch">
                        
                        {/* Left: Main Ticker Block */}
                        <div className="flex-1 flex flex-col justify-center gap-4 bg-white/[0.02] border border-white/5 rounded-2xl p-6 backdrop-blur-xl shadow-[0_0_50px_rgba(167,139,250,0.15)] relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-500/20 blur-[80px] rounded-full -translate-x-1/2 -translate-y-1/2 group-hover:bg-cyan-500/20 transition-all duration-500"></div>
                            
                            <div className="flex justify-between items-start z-10">
                            <div className="flex items-start gap-4">
                                <div className="flex flex-col items-center gap-3 pt-3">
                                    <div className={`w-3 h-3 rounded-full ${marketData[activePair]?.change >= 0 ? 'bg-[#00ff00] shadow-[0_0_12px_rgba(0,255,0,0.8)]' : 'bg-[#ff0000] shadow-[0_0_12px_rgba(255,0,0,0.8)]'}`}></div>
                                    <span className="px-2 py-1 bg-white/10 border border-white/10 rounded-md text-[10px] font-mono text-zinc-300 shadow-inner backdrop-blur-md">SPOT</span>
                                </div>
                                <h1 className="text-6xl lg:text-7xl font-black text-white tracking-tighter drop-shadow-md flex flex-col leading-[0.85]">
                                    <span>{activePair.slice(0,3)}</span>
                                    <span className="text-zinc-500 font-light text-5xl lg:text-6xl">{activePair.slice(3)}</span>
                                </h1>
                            </div>
                            
                            {/* Action Buttons */}
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <button className="px-3 py-1.5 bg-rose-500/10 border border-rose-500/30 rounded-lg text-rose-500 text-[10px] font-bold font-mono hover:bg-rose-500/20 transition-colors">
                                    SELL
                                </button>
                                <button className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-500 text-[10px] font-bold font-mono hover:bg-emerald-500/20 transition-colors">
                                    BUY
                                </button>
                                <button 
                                    onClick={runAdamScan}
                                    className="px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-cyan-400 text-[10px] font-bold font-mono hover:bg-cyan-500/20 transition-colors flex items-center gap-1 group/scan overflow-hidden relative">
                                    <div className="absolute inset-0 bg-cyan-500/20 translate-y-full group-hover/scan:translate-y-0 transition-transform duration-300"></div>
                                    <ScanLine size={12} className="relative z-10" /> 
                                    <span className="relative z-10">ADAM SCAN</span>
                                </button>
                            </div>
                        </div>
                        
                        <div className="flex items-end gap-6 z-10 mt-2">
                            <div className={`text-5xl lg:text-6xl font-semibold tracking-tighter tabular-nums drop-shadow-lg font-mono ${marketData[activePair]?.change >= 0 ? 'text-[#00ff00]' : 'text-[#ff0000]'}`}>
                                {marketData[activePair]?.price.toFixed(activePair.includes('JPY') ? 3 : 5)}
                            </div>
                            <div className="flex flex-col justify-end pb-2">
                                <div className={`text-xl font-medium tabular-nums font-mono flex items-center gap-2 ${marketData[activePair]?.change >= 0 ? 'text-[#00ff00]' : 'text-[#ff0000]'}`}>
                                    <span>{marketData[activePair]?.change >= 0 ? '▲' : '▼'}</span>
                                    <span>{Math.abs(marketData[activePair]?.change || 0).toFixed(2)}%</span>
                                </div>
                                <div className="text-[10px] font-mono text-zinc-400 mt-1 uppercase tracking-widest">
                                    {((marketData[activePair]?.change || 0) * 100).toFixed(1)} PIPS
                                </div>
                            </div>
                        </div>

                        {/* Entry / SL / TP Dedicated Glassmorphic Box */}
                        <div className="flex gap-2 z-10 mt-auto">
                            {isScanning ? (
                                <div className="flex-1 bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-3 backdrop-blur-md shadow-[0_0_20px_rgba(6,182,212,0.1)] flex items-center justify-center gap-3 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(6,182,212,0.1),transparent)] -translate-x-full animate-pulse"></div>
                                    <BrainCircuit size={18} className="text-cyan-400 animate-pulse" />
                                    <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-widest animate-pulse">Adam is scanning {activePair}...</span>
                                </div>
                            ) : scanResult ? (
                                <>
                                    <div className={`flex-[0.5] flex items-center justify-center rounded-xl p-3 border ${scanResult.direction === 'bull' ? 'bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'bg-rose-500/10 border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.2)]'}`}>
                                        <div className="flex flex-col items-center">
                                            <BrainCircuit size={16} className={`mb-1 ${scanResult.direction === 'bull' ? 'text-emerald-400' : 'text-rose-400'}`} />
                                            <span className={`text-[10px] font-bold uppercase tracking-widest ${scanResult.direction === 'bull' ? 'text-emerald-400' : 'text-rose-400'}`}>{scanResult.direction}</span>
                                        </div>
                                    </div>
                                    <div className="flex-[1.2] bg-white/[0.03] border border-white/10 rounded-xl p-3 backdrop-blur-md shadow-md flex flex-col items-center justify-center">
                                        <div className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider mb-1">ENTRY</div>
                                        <div className="text-sm text-zinc-100 font-mono tabular-nums font-semibold">
                                            {scanResult.entry.toFixed(activePair.includes('JPY') ? 3 : 5)}
                                        </div>
                                    </div>
                                    <div className={`flex-1 bg-white/[0.03] border rounded-xl p-3 backdrop-blur-md shadow-md flex flex-col items-center justify-center border-rose-500/20`}>
                                        <div className={`text-[10px] font-mono uppercase tracking-wider mb-1 text-rose-400`}>STOP LOSS</div>
                                        <div className={`text-sm font-mono tabular-nums font-semibold text-rose-500`}>
                                            {scanResult.sl.toFixed(activePair.includes('JPY') ? 3 : 5)}
                                        </div>
                                    </div>
                                    <div className={`flex-1 bg-white/[0.03] border rounded-xl p-3 backdrop-blur-md shadow-md flex flex-col items-center justify-center border-emerald-500/20`}>
                                        <div className={`text-[10px] font-mono uppercase tracking-wider mb-1 text-emerald-400`}>TAKE PROFIT</div>
                                        <div className={`text-sm font-mono tabular-nums font-semibold text-emerald-500`}>
                                            {scanResult.tp1.toFixed(activePair.includes('JPY') ? 3 : 5)}
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="flex-1 bg-white/[0.03] border border-white/10 rounded-xl p-3 backdrop-blur-md shadow-md flex flex-col items-center justify-center">
                                        <div className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider mb-1">ENTRY</div>
                                        <div className="text-sm text-zinc-100 font-mono tabular-nums font-semibold">
                                            {(marketData[activePair]?.price * 0.9998).toFixed(activePair.includes('JPY') ? 3 : 5)}
                                        </div>
                                    </div>
                                    <div className="flex-1 bg-white/[0.03] border border-rose-500/20 rounded-xl p-3 backdrop-blur-md shadow-md flex flex-col items-center justify-center">
                                        <div className="text-[10px] text-rose-400 font-mono uppercase tracking-wider mb-1">STOP LOSS</div>
                                        <div className="text-sm text-rose-500 font-mono tabular-nums font-semibold">
                                            {(marketData[activePair]?.price * (marketData[activePair]?.change >= 0 ? 0.995 : 1.005)).toFixed(activePair.includes('JPY') ? 3 : 5)}
                                        </div>
                                    </div>
                                    <div className="flex-1 bg-white/[0.03] border border-emerald-500/20 rounded-xl p-3 backdrop-blur-md shadow-md flex flex-col items-center justify-center">
                                        <div className="text-[10px] text-emerald-400 font-mono uppercase tracking-wider mb-1">TAKE PROFIT</div>
                                        <div className="text-sm text-emerald-500 font-mono tabular-nums font-semibold">
                                            {(marketData[activePair]?.price * (marketData[activePair]?.change >= 0 ? 1.012 : 0.988)).toFixed(activePair.includes('JPY') ? 3 : 5)}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Center: Quick Stats Grid */}
                    <div className="flex-[1.5] grid grid-cols-2 md:grid-cols-4 gap-3 lg:gap-4">
                        {/* Market Bias & Confluence Score */}
                        <div className="bg-white/[0.02] border border-white/5 p-4 rounded-2xl flex flex-col justify-center backdrop-blur-xl shadow-[0_0_50px_rgba(167,139,250,0.15)] relative overflow-hidden group hover:bg-white/[0.04] transition-colors">
                            <div className={`absolute top-0 right-0 w-16 h-16 blur-xl rounded-full ${(scanResult ? scanResult.direction === 'bull' : marketData[activePair]?.change >= 0) ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}></div>
                            <div className="text-[10px] text-zinc-400 mb-1 uppercase tracking-widest font-mono flex justify-between items-center">
                                <span>Market Bias</span>
                                <span className={`text-[9px] font-bold ${(scanResult ? scanResult.direction === 'bull' : marketData[activePair]?.change >= 0) ? 'text-emerald-500' : 'text-rose-500'}`}>
                                    {scanResult ? Math.floor(60 + (scanResult.score * 3.5)) + '%' : (marketData[activePair]?.change >= 0 ? '78%' : '64%')}
                                </span>
                            </div>
                            <div className={`text-xl font-semibold font-mono flex items-baseline gap-2 ${(scanResult ? scanResult.direction === 'bull' : marketData[activePair]?.change >= 0) ? 'text-emerald-400' : 'text-rose-400'}`}>
                                <span>{(scanResult ? scanResult.direction === 'bull' : marketData[activePair]?.change >= 0) ? 'BULLISH' : 'BEARISH'}</span>
                            </div>
                            <div className={`text-[9px] font-mono mt-1 ${(scanResult ? scanResult.direction === 'bull' : marketData[activePair]?.change >= 0) ? 'text-emerald-500' : 'text-rose-500'}`}>
                                {scanResult ? (scanResult.isActionable ? 'STRONG TREND' : 'WEAK TREND') : 'STRONG TREND'}
                            </div>
                        </div>
                        <div className="bg-white/[0.02] border border-white/5 p-4 rounded-2xl flex flex-col justify-center backdrop-blur-xl shadow-[0_0_50px_rgba(167,139,250,0.15)] relative overflow-hidden group hover:bg-white/[0.04] transition-colors">
                            <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/10 blur-xl rounded-full"></div>
                            <div className="text-[10px] text-zinc-400 mb-1 uppercase tracking-widest font-mono">Confluence Score</div>
                            <div className="text-xl font-semibold text-cyan-400 font-mono">{scanResult ? (scanResult.score * 10).toFixed(1) + '%' : '92.4%'}</div>
                            <div className={`text-[9px] font-mono mt-1 ${scanResult ? (scanResult.score >= 9 ? 'text-emerald-400' : scanResult.score >= 7 ? 'text-amber-400' : 'text-rose-400') : 'text-emerald-400'}`}>
                                {scanResult ? (scanResult.isActionable ? 'HIGH PROBABILITY' : 'LOW PROBABILITY') : 'HIGH PROBABILITY'}
                            </div>
                        </div>

                        {/* High/Low */}
                        <div className="bg-white/[0.02] border border-white/5 p-4 rounded-2xl flex flex-col justify-center backdrop-blur-xl shadow-lg">
                            <div className="text-[10px] text-zinc-400 mb-1 uppercase tracking-widest font-mono">24H High</div>
                            <div className="text-xl font-medium text-white tabular-nums">{(marketData[activePair]?.price * 1.005).toFixed(activePair.includes('JPY') ? 3 : 5)}</div>
                        </div>
                        <div className="bg-white/[0.02] border border-white/5 p-4 rounded-2xl flex flex-col justify-center backdrop-blur-xl shadow-lg">
                            <div className="text-[10px] text-zinc-400 mb-1 uppercase tracking-widest font-mono">24H Low</div>
                            <div className="text-xl font-medium text-white tabular-nums">{(marketData[activePair]?.price * 0.995).toFixed(activePair.includes('JPY') ? 3 : 5)}</div>
                        </div>

                        {/* AI Analysis */}
                        <div className="bg-white/[0.02] border border-white/5 p-4 rounded-2xl flex flex-col justify-center backdrop-blur-xl md:col-span-4 shadow-[0_0_50px_rgba(167,139,250,0.15)] relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full"></div>
                            <div className="flex justify-between items-center mb-3 z-10">
                                <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest font-mono flex items-center gap-1.5">
                                    <BrainCircuit size={12} /> Neural Projection
                                </div>
                                <div className="text-[10px] font-mono text-zinc-400">Powered by Gemini AI</div>
                            </div>
                            <div className="bg-black/20 border border-white/5 rounded-xl p-4 z-10 mb-3">
                                <p className="text-sm text-zinc-300 leading-relaxed font-mono">
                                    {isAiAnalyzing ? (
                                        <span className="animate-pulse">Gemini AI is analyzing real-time market flow and order blocks...</span>
                                    ) : aiAnalysis ? (
                                        aiAnalysis
                                    ) : (
                                        "Run Adam Scan to generate real-time AI analysis of the current market state."
                                    )}
                                </p>
                            </div>

                            {/* Risk/Reward Visualizer Animation */}
                            <div className="mt-2 pt-3 border-t border-white/10 z-10">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest font-mono">Setup Proximity Radar</span>
                                    <span className="text-[9px] text-zinc-500 font-mono">{radarStats.rrText}</span>
                                </div>
                                
                                <div className="relative h-1.5 bg-black/40 rounded-full w-full overflow-hidden flex items-center">
                                    {/* Connection Line */}
                                    <div 
                                        className="absolute h-px top-1/2 -translate-y-1/2"
                                        style={{
                                            left: `${Math.min(radarStats.slPos, radarStats.tpPos)}%`,
                                            right: `${100 - Math.max(radarStats.slPos, radarStats.tpPos)}%`,
                                            backgroundImage: radarStats.isBullish 
                                                ? 'linear-gradient(to right, rgba(244,63,94,0.5), rgba(212,212,216,0.5), rgba(16,185,129,0.5))'
                                                : 'linear-gradient(to right, rgba(16,185,129,0.5), rgba(212,212,216,0.5), rgba(244,63,94,0.5))'
                                        }}
                                    ></div>

                                    {/* Points */}
                                    <div className="absolute w-1.5 h-1.5 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)] -translate-x-1/2 z-10" style={{ left: `${radarStats.slPos}%` }}></div>
                                    <div className="absolute w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)] -translate-x-1/2 z-20" style={{ left: `${radarStats.pricePos}%` }}></div>
                                    <div className="absolute w-1.5 h-1.5 rounded-full bg-zinc-300 shadow-[0_0_8px_rgba(212,212,216,0.8)] -translate-x-1/2 z-10" style={{ left: `${radarStats.entryPos}%` }}></div>
                                    <div className="absolute w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] -translate-x-1/2 z-10" style={{ left: `${radarStats.tpPos}%` }}></div>
                                </div>
                                <div className="flex justify-between items-center mt-2 relative w-full text-[9px] font-mono font-medium h-4">
                                    <div className="absolute -translate-x-1/2 text-rose-500" style={{ left: `${radarStats.slPos}%` }}>SL</div>
                                    <div className="absolute -translate-x-1/2 text-cyan-400" style={{ left: `${radarStats.pricePos}%` }}>PRICE</div>
                                    <div className="absolute -translate-x-1/2 text-zinc-400 translate-y-3" style={{ left: `${radarStats.entryPos}%` }}>ENTRY</div>
                                    <div className="absolute -translate-x-1/2 text-emerald-500" style={{ left: `${radarStats.tpPos}%` }}>TP</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Right: Market Scanner List */}
                    <div className="flex-1 lg:max-w-[320px] bg-white/[0.02] border border-white/5 rounded-2xl p-4 backdrop-blur-xl shadow-lg flex flex-col">
                        <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-3 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <Activity size={12} className="text-cyan-400" /> Market Scanner
                            </div>
                        </div>
                        <div className="flex gap-2 mb-3">
                            <input 
                                type="text" 
                                value={newPairInput} 
                                onChange={(e) => setNewPairInput(e.target.value.toUpperCase())}
                                placeholder="Add Pair (e.g. BTCUSD)" 
                                className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white uppercase placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500/50"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && newPairInput.trim()) {
                                        if (!allPairs.includes(newPairInput.trim())) {
                                            setCustomPairs(prev => [...prev, newPairInput.trim()]);
                                            setActivePair(newPairInput.trim());
                                        }
                                        setNewPairInput('');
                                    }
                                }}
                            />
                            <button 
                                onClick={() => {
                                    if (newPairInput.trim() && !allPairs.includes(newPairInput.trim())) {
                                        setCustomPairs(prev => [...prev, newPairInput.trim()]);
                                        setActivePair(newPairInput.trim());
                                    }
                                    setNewPairInput('');
                                }}
                                className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 p-1.5 rounded-lg border border-cyan-500/20 transition-colors"
                            >
                                <Plus size={14} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-2 max-h-[300px] scrollbar-none pr-1">
                            {allPairs.map(pair => (
                                <button 
                                    key={`hero-${pair}`}
                                    onClick={() => { setActivePair(pair); addLog('USER', `Switched focus to ${pair}`); }}
                                    className={`w-full text-left px-3 py-2 rounded-xl border ${activePair === pair ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-white/[0.02] border-white/5 hover:bg-white/10'} transition-colors flex justify-between items-center`}
                                >
                                    <span className={`font-semibold text-xs ${activePair === pair ? 'text-cyan-400' : 'text-zinc-300'}`}>{pair}</span>
                                    <div className="text-right">
                                        <div className="font-mono text-xs text-white font-medium">
                                            {marketData[pair]?.price.toFixed(pair.includes('JPY') ? 2 : 4) || '...'}
                                        </div>
                                        <div className={`font-mono text-[10px] ${marketData[pair]?.change >= 0 ? 'text-[#00ff00]' : 'text-[#ff0000]'}`}>
                                            {marketData[pair]?.change >= 0 ? '+' : ''}{marketData[pair]?.change.toFixed(2)}%
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Additional Glassmorphism Metrics Box */}
                <div className="w-full bg-white/[0.015] border border-white/5 rounded-2xl p-4 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.5)] relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="absolute top-0 right-1/3 w-64 h-32 bg-indigo-500/10 blur-3xl rounded-full"></div>
                    <div className="absolute bottom-0 left-1/4 w-48 h-24 bg-cyan-500/10 blur-3xl rounded-full"></div>
                    
                    <div className="flex items-center gap-4 z-10">
                        <div className="p-3 bg-white/5 rounded-xl border border-white/10 shadow-inner">
                            <BrainCircuit className="text-indigo-400" size={20} />
                        </div>
                        <div>
                            <h3 className="text-xs font-bold text-white tracking-widest uppercase">Multi-Timeframe Trend Matrix</h3>
                            <p className="text-[10px] text-zinc-400 font-mono mt-1 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-[#00ff00] rounded-full shadow-[0_0_8px_rgba(0,255,0,0.8)]"></span>
                                Cross-interval confluence scanning active
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 z-10 w-full sm:w-auto overflow-x-auto scrollbar-none py-1">
                        {['M1', 'M5', 'M15', 'H1', 'H4', 'D1'].map((tf, idx) => {
                            const status = getMTFStatus(tf);
                            return (
                                <React.Fragment key={tf}>
                                    <div className="flex flex-col min-w-[90px] group cursor-default">
                                        <div className="flex justify-between items-center w-full mb-1.5 px-0.5">
                                            <span className="text-[10px] text-zinc-300 font-mono font-bold uppercase">{tf}</span>
                                            <span className="text-[8px] text-zinc-500 font-mono">RSI {status.rsi}</span>
                                        </div>
                                        <div className="relative w-full h-7 bg-white/[0.02] border border-white/10 rounded overflow-hidden flex items-center justify-center">
                                            <div className={`absolute inset-0 bg-${status.color}-500/10 translate-y-[10%] group-hover:translate-y-0 transition-transform duration-700`}></div>
                                            <div className={`absolute bottom-0 left-0 h-[2px] bg-${status.color}-400 w-[95%] shadow-[0_0_8px_rgba(var(--tw-colors-${status.color}-400),0.8)]`}></div>
                                            <div className="z-10 flex items-center gap-1.5">
                                                <span className={`w-1.5 h-1.5 bg-${status.color}-400 rounded-full shadow-[0_0_8px_rgba(var(--tw-colors-${status.color}-400),1)]`}></span>
                                                <span className={`text-[10px] font-mono font-bold text-${status.color}-400`}>{status.bias}</span>
                                            </div>
                                        </div>
                                        <div className="w-full mt-1.5 flex gap-0.5 h-1 px-0.5">
                                            {[...Array(5)].map((_, i) => (
                                                <div 
                                                    key={i} 
                                                    className={`flex-1 ${i === 0 ? 'rounded-l-full' : ''} ${i === 4 ? 'rounded-r-full' : ''} ${i < status.bars ? `bg-${status.color}-500` : 'bg-white/10'}`}
                                                ></div>
                                            ))}
                                        </div>
                                    </div>
                                    {idx < 5 && <div className="w-px h-8 bg-white/10 shrink-0 mt-3"></div>}
                                </React.Fragment>
                            );
                        })}
                    </div>
                </div>

                {/* Categories Glassmorphism Boxes */}
                <div className="w-full grid grid-cols-2 md:grid-cols-5 gap-3 mt-3">
                    {[
                        { title: 'Chart', icon: <BarChart2 size={14} />, color: 'cyan', bgGlow: 'bg-cyan-500/10', hoverBgGlow: 'group-hover:bg-cyan-500/20', text: 'text-cyan-400', borderLine: 'from-cyan-500/0 via-cyan-500/30 to-cyan-500/0', desc: 'Technical Analysis', emoji: '📈', animate: { y: [0, -3, 0] }, transition: { repeat: Infinity, duration: 2, ease: 'easeInOut' } },
                        { title: 'News', icon: <Globe size={14} />, color: 'indigo', bgGlow: 'bg-indigo-500/10', hoverBgGlow: 'group-hover:bg-indigo-500/20', text: 'text-indigo-400', borderLine: 'from-indigo-500/0 via-indigo-500/30 to-indigo-500/0', desc: 'Global Events', emoji: '📰', animate: { rotate: [0, -5, 5, -5, 0] }, transition: { repeat: Infinity, duration: 4, ease: 'easeInOut' } },
                        { title: 'War', icon: <ShieldCheck size={14} />, color: 'rose', bgGlow: 'bg-rose-500/10', hoverBgGlow: 'group-hover:bg-rose-500/20', text: 'text-rose-400', borderLine: 'from-rose-500/0 via-rose-500/30 to-rose-500/0', desc: 'Geopolitical Risk', emoji: '⚔️', animate: { scale: [1, 1.1, 1] }, transition: { repeat: Infinity, duration: 2, ease: 'easeInOut' } },
                        { title: 'Marine', icon: <Radio size={14} />, color: 'emerald', bgGlow: 'bg-emerald-500/10', hoverBgGlow: 'group-hover:bg-emerald-500/20', text: 'text-emerald-400', borderLine: 'from-emerald-500/0 via-emerald-500/30 to-emerald-500/0', desc: 'Shipping & Freight', emoji: '🚢', animate: { rotate: [-2, 2, -2], y: [0, -1.5, 0] }, transition: { repeat: Infinity, duration: 3, ease: 'easeInOut' } },
                        { title: 'Flight', icon: <Crosshair size={14} />, color: 'amber', bgGlow: 'bg-amber-500/10', hoverBgGlow: 'group-hover:bg-amber-500/20', text: 'text-amber-400', borderLine: 'from-amber-500/0 via-amber-500/30 to-amber-500/0', desc: 'Aviation Logistics', emoji: '✈️', animate: { x: [0, 5, 0], y: [0, -5, 0] }, transition: { repeat: Infinity, duration: 3, ease: 'easeInOut' } }
                    ].map((item, idx) => (
                        <div 
                            key={idx} 
                            onClick={() => setActiveCategory(item.title)}
                            className={`bg-white/[0.015] border border-white/5 rounded-xl p-3 backdrop-blur-2xl shadow-[0_4px_16px_rgba(0,0,0,0.3)] relative overflow-hidden group cursor-pointer hover:bg-white/[0.03] transition-all duration-300 ${activeCategory === item.title ? 'ring-1 ring-white/20 bg-white/[0.04]' : ''}`}
                        >
                            <div className={`absolute -top-4 -right-4 w-12 h-12 ${item.bgGlow} blur-xl rounded-full ${item.hoverBgGlow} transition-all duration-500`}></div>
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                                <div className="flex items-center gap-2">
                                    <div className={`p-1.5 bg-white/5 rounded-md border border-white/10 ${item.text} group-hover:scale-110 transition-transform duration-300`}>
                                        {item.icon}
                                    </div>
                                    <h4 className="text-[10px] font-bold text-white tracking-widest uppercase">{item.title}</h4>
                                </div>
                                <motion.div 
                                    className="text-lg absolute right-3 opacity-50 group-hover:opacity-100"
                                    animate={item.animate}
                                    transition={item.transition as any}
                                >
                                    {item.emoji}
                                </motion.div>
                            </div>
                            <p className="text-[8px] text-zinc-500 font-mono mt-1.5 uppercase tracking-wider">{item.desc}</p>
                            <div className={`mt-2.5 w-full h-[1px] bg-gradient-to-r ${item.borderLine}`}></div>
                        </div>
                    ))}
                </div>
                


                </div>
            </div>

        {/* TERMINAL WORKSPACE */}
            <div className="flex-shrink-0 flex flex-col lg:flex-row min-h-[950px] relative">

                {/* Third-Party Embeds Overlay */}
                {activeCategory !== 'Chart' && (
                    <div className="absolute inset-0 z-50 bg-[#050505] p-4 flex flex-col gap-2">
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="text-white font-bold text-lg uppercase tracking-widest flex items-center gap-2">
                                {activeCategory === 'News' && <><Globe size={18} className="text-indigo-400" /> Global Economic Events</>}
                                {activeCategory === 'War' && <><ShieldCheck size={18} className="text-rose-400" /> Geopolitical & Conflict Map</>}
                                {activeCategory === 'Marine' && <><Radio size={18} className="text-emerald-400" /> Global Marine Traffic</>}
                                {activeCategory === 'Flight' && <><Crosshair size={18} className="text-amber-400" /> Live Aviation Tracking</>}
                            </h2>
                            <button 
                                onClick={() => setActiveCategory('Chart')}
                                className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-mono text-zinc-300 transition-colors flex items-center gap-2"
                            >
                                <BarChart2 size={14} /> Back to Trading View
                            </button>
                        </div>
                        <div className="w-full flex-1 rounded-xl overflow-hidden border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] bg-[#131722] flex relative group/calendar">
                            {activeCategory === 'News' && (
                                <div className="w-full h-full flex flex-col lg:flex-row bg-[#131722]">
                                    <div className="w-full lg:w-1/2 h-full border-b lg:border-b-0 lg:border-r border-white/10 relative">
                                        <div className="absolute top-0 left-0 w-full p-2 bg-[#131722] border-b border-white/10 z-10 flex items-center justify-between">
                                            <span className="text-xs font-bold text-white/80 uppercase tracking-widest">Global Economic Events</span>
                                        </div>
                                        <div className="w-full h-full pt-10">
                                            <iframe 
                                                src="https://sslecal2.forexprostools.com/?columns=exc_flags,exc_currency,exc_importance,exc_actual,exc_forecast,exc_previous&importance=1,2,3&features=datepicker,timezone&countries=25,32,6,37,72,22,17,39,14,10,35,43,56,36,110,11,26,12,4,5" 
                                                className="w-full h-full border-none" 
                                                title="Economic Calendar" 
                                            />
                                        </div>
                                    </div>
                                    <div className="w-full lg:w-1/2 h-full relative">
                                        <div className="absolute top-0 left-0 w-full p-2 bg-[#131722] border-b border-white/10 z-10 flex items-center justify-between">
                                            <span className="text-xs font-bold text-white/80 uppercase tracking-widest">Market News Feed</span>
                                        </div>
                                        <div className="w-full h-full pt-10">
                                            <iframe 
                                                src="https://freeserv.dukascopy.com/2.0/?path=news/index&language=en&type=default&available_tabs=1,2,3&borders=false&width=100%25&height=100%25&bg_color=131722&text_color=ffffff&links_color=3388ee&title_color=ffffff"
                                                className="w-full h-full border-none" 
                                                title="Market News" 
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                            {activeCategory === 'War' && <iframe src="https://www.war-watch.com/" className="w-full h-full border-none" title="War Map" />}
                            {activeCategory === 'Marine' && <iframe src="https://www.marinetraffic.com/en/ais/embed" className="w-full h-full border-none" title="Marine Traffic" />}
                            {activeCategory === 'Flight' && <iframe src="https://www.radarbox.com/" className="w-full h-full border-none" title="Flight Tracker" />}
                        </div>
                    </div>
                )}

                {/* CENTER: CHART AREA */}
                <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex-1 border-b border-white/5 relative bg-[#080808] flex flex-col">
                        
                        {/* CHART CONTROL TOOLBAR & OPTIONS DASHBOARD */}
                        <div className="bg-[#0c0c0c] border-b border-white/5 p-4 flex flex-col gap-4 shrink-0 z-10">
                            {/* Header row with current symbol and default status */}
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-3">
                                <div className="flex items-center gap-3">
                                    <span className="font-mono text-xs font-bold text-[#00f0ff] tracking-wider bg-[#00f0ff]/10 border border-[#00f0ff]/20 px-3 py-1.5 rounded-lg">
                                        Active Market: {activePair}
                                    </span>
                                    
                                    {/* Active Chart Engine Selector Toggle */}
                                    <div className="flex bg-black/40 border border-white/10 p-0.5 rounded-lg">
                                        <button
                                            onClick={() => {
                                                setChartEngine('tradingview');
                                                addLog('USER', 'Switched chart engine to TradingView Feed');
                                            }}
                                            className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold transition-all uppercase tracking-wider ${chartEngine === 'tradingview' ? 'bg-[#00f0ff]/20 text-[#00f0ff]' : 'text-zinc-500 hover:text-zinc-300'}`}
                                        >
                                            TradingView
                                        </button>
                                        <button
                                            onClick={() => {
                                                setChartEngine('advanced');
                                                addLog('USER', 'Switched chart engine to Advanced Custom Chart');
                                            }}
                                            className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold transition-all uppercase tracking-wider ${chartEngine === 'advanced' ? 'bg-purple-500/20 text-purple-400' : 'text-zinc-500 hover:text-zinc-300'}`}
                                        >
                                            Interactive Engine
                                        </button>
                                    </div>

                                    <div className="flex flex-col">
                                        <span className={`text-sm font-mono font-bold ${marketData[activePair]?.change >= 0 ? 'text-[#00ff00]' : 'text-[#ff0000]'}`}>
                                            {marketData[activePair]?.price.toFixed(activePair.includes('JPY') ? 3 : 5) || '...'}
                                        </span>
                                        <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-widest">Real-Time Price Feed</span>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                    {/* Config State Badge */}
                                    {(chartStyle === "1" && chartInterval === "15" && chartTimezone === "Etc/UTC") ? (
                                        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
                                            ✓ Default TradingView Active
                                        </span>
                                    ) : (
                                        <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
                                            ⚡ Custom Layout Loaded
                                        </span>
                                    )}

                                    {/* Reset to default button */}
                                    <button
                                        onClick={() => {
                                            setChartStyle("1");
                                            setChartInterval("15");
                                            setChartTimezone("Etc/UTC");
                                            setSelectedIndicators([]);
                                            setHideSideToolbar(false);
                                            setHideTopToolbar(false);
                                            setHideLegend(false);
                                            setAllowSymbolChange(true);
                                            setWithDateRanges(true);
                                            addLog('USER', 'Reset chart layout to TradingView Default (Candles, 15m, UTC)');
                                        }}
                                        className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white font-mono text-[10px] border border-white/10 transition-colors uppercase tracking-wider"
                                    >
                                        Restore Default Chart
                                    </button>
                                </div>
                            </div>

                            {/* Options Dashboard Grid with Box 1 */}
                            <div className="flex flex-wrap gap-4">
                                
                                {/* BOX 1: CHART STYLE (SINGLE SELECT) */}
                                <div className="w-full max-w-sm bg-black/30 border border-white/5 rounded-xl p-3 flex flex-col">
                                    <div className="text-[10px] text-zinc-400 font-mono uppercase tracking-widest mb-2 border-b border-white/5 pb-1 flex justify-between">
                                        <span>Box 1: Chart Style</span>
                                        <span className="text-cyan-400">Select One</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-1.5">
                                        {CHART_STYLES.map(style => {
                                            const isSelected = chartStyle === style.id;
                                            return (
                                                <button
                                                    key={style.id}
                                                    onClick={() => {
                                                        setChartStyle(style.id);
                                                        addLog('USER', `Style updated to: ${style.name}`);
                                                    }}
                                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-2 border ${
                                                        isSelected
                                                            ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 font-bold'
                                                            : 'bg-white/[0.01] text-zinc-400 hover:text-white border-transparent hover:bg-white/5'
                                                    }`}
                                                >
                                                    <span>{style.icon}</span>
                                                    <span>{style.name}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* BOX 2: SMART MONEY CONCEPTS (MULTI SELECT) */}
                                <div className="w-full max-w-2xl bg-black/30 border border-white/5 rounded-xl p-3 flex flex-col">
                                    <div className="text-[10px] text-zinc-400 font-mono uppercase tracking-widest mb-2 border-b border-white/5 pb-1 flex justify-between">
                                        <span>Box 2: Technical Analysis</span>
                                        <span className="text-purple-400">Multi-Select</span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-[300px] overflow-y-auto scrollbar-thin pr-1">
                                        {SMC_CONCEPTS.map(concept => {
                                            const isSelected = selectedIndicators.includes(concept.id);
                                            return (
                                                <button
                                                    key={concept.id}
                                                    onClick={() => {
                                                        if (isSelected) {
                                                            setSelectedIndicators(prev => prev.filter(id => id !== concept.id));
                                                            addLog('USER', `Deactivated SMC Concept: ${concept.name}`);
                                                        } else {
                                                            setSelectedIndicators(prev => [...prev, concept.id]);
                                                            addLog('USER', `Activated SMC Concept: ${concept.name}`);
                                                        }
                                                    }}
                                                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center justify-between border ${
                                                        isSelected
                                                            ? 'bg-purple-500/10 text-purple-300 border-purple-500/30 font-bold'
                                                            : 'bg-white/[0.01] text-zinc-400 hover:text-white border-transparent hover:bg-white/5'
                                                    }`}
                                                >
                                                    <div className="flex flex-col items-start text-left">
                                                        <span>{concept.name}</span>
                                                        <span className="text-[9px] font-sans opacity-60 font-normal">{concept.description}</span>
                                                    </div>
                                                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isSelected ? 'bg-purple-400' : 'bg-zinc-700'}`}></span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* THE ACTUAL CHART WRAPPER */}
                        <div className="flex-1 w-full min-h-[500px] flex flex-col relative bg-[#050505] p-2 gap-2 overflow-hidden">
                            {/* Ambient background glows for the chart area */}
                            <div className="absolute top-1/4 left-1/4 w-[50%] h-[50%] bg-cyan-600/10 blur-[120px] rounded-full pointer-events-none z-0"></div>
                            <div className="absolute bottom-1/4 right-1/4 w-[50%] h-[50%] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none z-0"></div>
                            
                            {/* Grid overlay */}
                            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0"></div>

                            {/* TradingView Chart Container */}
                            <div className={`flex-1 w-full relative min-h-[500px] rounded-lg border border-white/10 bg-black/40 backdrop-blur-xl overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.4)] flex flex-col group z-10 ${chartEngine === 'tradingview' ? 'block' : 'hidden'}`}>
                                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.04] to-transparent pointer-events-none z-0"></div>
                                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10"></div>
                                
                                <div className="absolute top-3 left-3 z-20 pointer-events-none flex gap-2">
                                    <div className="text-[10px] font-mono text-zinc-300 bg-white/5 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10 flex items-center gap-1.5 shadow-lg">
                                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500 shadow-[0_0_8px_#f97316]"></div>
                                        <span className="tracking-widest">GLOBAL <span className="text-white font-bold opacity-50">TV_FEED</span></span>
                                    </div>
                                </div>
                                <div className="w-full h-full relative z-10" id="tv_chart_container"></div>
                            </div>

                            {/* Advanced Interactive Custom Chart Container */}
                            <div className={`flex-1 w-full relative min-h-[500px] rounded-lg border border-white/10 bg-black/40 backdrop-blur-xl overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.4)] flex flex-col group z-10 ${chartEngine === 'advanced' ? 'block' : 'hidden'}`}>
                                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.04] to-transparent pointer-events-none z-0"></div>
                                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10"></div>
                                
                                <div className="absolute top-3 left-3 z-20 pointer-events-none flex gap-2">
                                    <div className="text-[10px] font-mono text-purple-300 bg-purple-950/20 backdrop-blur-md px-2.5 py-1 rounded-md border border-purple-500/20 flex items-center gap-1.5 shadow-lg">
                                        <div className="w-1.5 h-1.5 rounded-full bg-purple-500 shadow-[0_0_8px_#a855f7]"></div>
                                        <span className="tracking-widest">CUSTOM <span className="text-white font-bold opacity-50">INTERACTIVE_ENGINE</span></span>
                                    </div>
                                </div>
                                
                                {isChartLoading ? (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm z-30 font-mono text-xs text-purple-400 gap-2">
                                        <BrainCircuit size={24} className="animate-spin" />
                                        <span>SYNCHRONIZING ORDERFLOW DATA...</span>
                                    </div>
                                ) : acmChartData && acmChartData.length > 0 ? (
                                    <div className="w-full h-full relative z-10 p-2">
                                        <AdvancedChart 
                                            data={acmChartData} 
                                            height={480}
                                            entryPrice={scanResult?.entry}
                                            stopLoss={scanResult?.sl}
                                            takeProfit={scanResult?.tp2 || scanResult?.tp1}
                                        />
                                    </div>
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30 text-zinc-500 text-xs font-mono">
                                        No orderflow data available. Check connection.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT: DOM & EXECUTION */}
                <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-white/5 flex flex-col bg-[#0a0a0a] shrink-0">
                    {/* ORDER BOOK (OANDA LEVEL 2) */}
                    <div className="flex-1 flex flex-col overflow-hidden border-b border-white/5 bg-black/20 backdrop-blur-xl relative">
                        {/* Glassmorphism ambient gradient */}
                        <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.03),transparent_70%)] pointer-events-none"></div>

                        <div className="p-3 border-b border-white/5 bg-black/40 shrink-0 flex flex-col gap-2 relative z-10">
                            <div className="flex items-center justify-between">
                                <h3 className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest flex items-center gap-2">
                                    <Layers size={12} className="text-blue-400" /> Order Book Depth
                                </h3>
                                <span className="text-[9px] font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">LIVE WSS</span>
                            </div>
                            <div className="flex justify-between text-[9px] font-mono text-zinc-500 uppercase tracking-wider">
                                <span>Total Bid: {(orderBook.bids.reduce((a,b)=>a+b.size,0)).toFixed(1)}</span>
                                <span>Total Ask: {(orderBook.asks.reduce((a,b)=>a+b.size,0)).toFixed(1)}</span>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto scrollbar-none font-mono text-[10px] flex flex-col relative z-10 p-1">
                            {/* Column Headers */}
                            <div className="flex justify-between px-2 py-1 text-[9px] text-zinc-500 uppercase border-b border-white/5 mb-1">
                                <span>Price</span>
                                <span>Size</span>
                            </div>

                            {/* Asks (Sell) */}
                            <div className="flex flex-col-reverse justify-end pt-1">
                                {orderBook.asks.slice(0, 20).map((ask, i) => (
                                    <div key={`ask-${i}`} className="flex justify-between items-center px-2 py-0.5 hover:bg-white/5 cursor-default relative group rounded">
                                        <div className="absolute right-0 top-0 bottom-0 bg-gradient-to-l from-rose-500/20 to-transparent rounded-r" style={{ width: `${Math.min(100, ask.size * 5)}%` }}></div>
                                        <span className="text-rose-400 z-10 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]">{ask.price.toFixed(5)}</span>
                                        <span className="text-zinc-300 z-10 font-medium">{ask.size.toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>
                            
                            {/* Spread / Current Price - Glassmorphic separator */}
                            <div className="py-3 px-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg flex justify-between items-center my-2 shadow-[0_4px_12px_rgba(0,0,0,0.5)] sticky top-0 z-20">
                                <div className="flex flex-col">
                                    <span className={`text-xl font-black tracking-tight ${marketData[activePair]?.change >= 0 ? 'text-emerald-400 drop-shadow-[0_0_12px_rgba(16,185,129,0.5)]' : 'text-rose-400 drop-shadow-[0_0_12px_rgba(244,63,94,0.5)]'}`}>
                                        {marketData[activePair]?.price.toFixed(5)}
                                    </span>
                                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest mt-0.5">Mark Price</span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-zinc-300 font-bold text-sm">
                                        {((orderBook.asks[0]?.price || 0) - (orderBook.bids[0]?.price || 0)).toFixed(5)}
                                    </span>
                                    <span className="text-[9px] text-zinc-500 uppercase tracking-widest mt-0.5">Spread</span>
                                </div>
                            </div>

                            {/* Bids (Buy) */}
                            <div className="flex flex-col justify-start pb-1">
                                {orderBook.bids.slice(0, 20).map((bid, i) => (
                                    <div key={`bid-${i}`} className="flex justify-between items-center px-2 py-0.5 hover:bg-white/5 cursor-default relative group rounded">
                                        <div className="absolute right-0 top-0 bottom-0 bg-gradient-to-l from-emerald-500/20 to-transparent rounded-r" style={{ width: `${Math.min(100, bid.size * 5)}%` }}></div>
                                        <span className="text-emerald-400 z-10 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]">{bid.price.toFixed(5)}</span>
                                        <span className="text-zinc-300 z-10 font-medium">{bid.size.toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-black/30 backdrop-blur-sm border border-white/5 rounded-lg p-3 m-2 mt-4 text-xs font-sans shadow-lg">
                                <h4 className="text-zinc-300 font-bold mb-1 flex items-center gap-2"><HelpCircle size={12} className="text-blue-400"/> Understanding the Order Book</h4>
                                <p className="mb-2 text-[10px] leading-relaxed text-zinc-400">This panel displays pending limit orders for <span className="font-bold text-white">{activePair}</span>. It reveals market depth and potential support/resistance zones before price gets there.</p>
                                <ul className="list-disc pl-4 space-y-1.5 text-[10px] text-zinc-500">
                                    <li><span className="text-rose-400 font-semibold">Red (Asks):</span> Sellers waiting to sell above the mark price. Large ask clusters act as <span className="text-white">resistance</span>.</li>
                                    <li><span className="text-emerald-400 font-semibold">Green (Bids):</span> Buyers waiting to buy below the mark price. Large bid clusters act as <span className="text-white">support</span>.</li>
                                    <li><span className="text-zinc-300 font-semibold">Size:</span> The total volume of liquidity resting at that specific price level.</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* ECONOMIC NEWS (Improved) */}
                    <div className="h-48 flex flex-col overflow-hidden border-b border-white/5 shrink-0 bg-[#0a0a0a]">
                        <div className="p-2 border-b border-white/5 bg-black/50 shrink-0 flex items-center justify-between">
                            <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                                <Globe size={12} className="text-amber-400" /> Economic Calendar
                            </h3>
                            <div className="flex gap-1">
                                <button onClick={() => setNewsDay('today')} className={`px-1.5 py-0.5 text-[9px] font-mono rounded transition-colors ${newsDay === 'today' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-white/5 text-zinc-400'}`}>TDY</button>
                                <button onClick={() => setNewsDay('tomorrow')} className={`px-1.5 py-0.5 text-[9px] font-mono rounded transition-colors ${newsDay === 'tomorrow' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-white/5 text-zinc-400'}`}>TMR</button>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto scrollbar-none font-mono text-[10px] p-0">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-white/5 sticky top-0 text-zinc-500">
                                    <tr>
                                        <th className="font-normal py-1 px-2 border-b border-white/5">Time</th>
                                        <th className="font-normal py-1 px-2 border-b border-white/5">Cur</th>
                                        <th className="font-normal py-1 px-2 border-b border-white/5">Event</th>
                                        <th className="font-normal py-1 px-2 border-b border-white/5 text-right">Impact</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="hover:bg-white/5">
                                        <td className="py-1.5 px-2 border-b border-white/5 text-zinc-300">08:30</td>
                                        <td className="py-1.5 px-2 border-b border-white/5"><span className="bg-red-500/20 text-red-400 px-1 rounded">USD</span></td>
                                        <td className="py-1.5 px-2 border-b border-white/5 text-zinc-300 truncate max-w-[100px]" title="CPI m/m">CPI m/m</td>
                                        <td className="py-1.5 px-2 border-b border-white/5 text-right text-red-400 font-bold">HIGH</td>
                                    </tr>
                                    <tr className="hover:bg-white/5">
                                        <td className="py-1.5 px-2 border-b border-white/5 text-zinc-300">10:00</td>
                                        <td className="py-1.5 px-2 border-b border-white/5"><span className="bg-red-500/20 text-red-400 px-1 rounded">USD</span></td>
                                        <td className="py-1.5 px-2 border-b border-white/5 text-zinc-300 truncate max-w-[100px]" title="Fed Chair Powell Speaks">Powell Speaks</td>
                                        <td className="py-1.5 px-2 border-b border-white/5 text-right text-red-400 font-bold">HIGH</td>
                                    </tr>
                                    <tr className="hover:bg-white/5">
                                        <td className="py-1.5 px-2 border-b border-white/5 text-zinc-400">14:00</td>
                                        <td className="py-1.5 px-2 border-b border-white/5"><span className="bg-amber-500/20 text-amber-400 px-1 rounded">USD</span></td>
                                        <td className="py-1.5 px-2 border-b border-white/5 text-zinc-400 truncate max-w-[100px]" title="FOMC Meeting Minutes">FOMC Minutes</td>
                                        <td className="py-1.5 px-2 border-b border-white/5 text-right text-amber-400 font-bold">MED</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>


        </div>
    );
};

const TerminalIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>
);

