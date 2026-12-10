
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { safeStorage, safeSession } from '../services/storage';

import { 
  Zap, TrendingUp, TrendingDown, Activity, Radar, 
  Play, Copy, Sword, Loader2,
  ChevronRight, RefreshCw, AlertTriangle, Terminal,
  Crown, LayoutGrid, AlertCircle,
  ListChecks, CheckSquare, Check, Clock, Globe,
  Timer, Flame, Scale, Hash, ShieldCheck, FileText, Trash2, Bookmark, Target, Crosshair,
  GitMerge, Trophy, Quote, Download
} from 'lucide-react';
import { TradeSetup, Trade, View } from '../types';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { fetchCandles } from '../services/oanda';
import { analyze } from '../lib/utils';

interface HighConfluenceViewProps {
  onSaveTrade: (trade: Partial<Trade>) => void;
  trades?: Trade[];
  onDeleteTrade?: (id: string) => void;
  onNavigate?: (view: View) => void;
  isLiteMode?: boolean;
  onTriggerMax?: (cmd?: string) => void;
}

interface MacroEvent {
    title: string;
    time: string;
    impact: 'High' | 'Medium' | 'Low';
    timeUntil: string;
}

// Override TradeSetup string types with numbers for calculation precision
interface ExtendedTradeSetup extends Omit<TradeSetup, 'entry' | 'stopLoss' | 'takeProfit'> {
  entry: number;
  stopLoss: number;
  takeProfit: number;
  currentPrice: number; 
  aiOverview: string;
  setupType: string; 
  executionLogic: {
      trigger: string;
      invalidation: string;
      management: string;
  };
  tacticalChecklist: string[];
  redTeam: { riskLevel: 'Low' | 'Medium' | 'High' | 'Critical'; defense: string; };
  macroCollision?: MacroEvent | null;
  sessionAlignment?: {
      active: string[];
      isKillzone: boolean;
      zoneName: string;
  };
  urgency?: 'Immediate' | 'Pending' | 'Developing';
  rRatio?: number; 
  isAlpha: boolean;
  isTournamentWinner?: boolean; 
}

const SCAN_STORAGE_KEY = 'jus_high_confluence_cache';

// THE TOURNAMENT POOL: 24 Specific Assets
const PAIRS_POOL = [
    'EURUSD', 'GBPUSD', 'USDJPY', 'USDCAD', 'USDCHF', 
    'AUDUSD', 'NZDUSD', 'GBPJPY', 'EURJPY', 'EURGBP',
    'AUDJPY', 'XAUUSD',
    'AUDCAD', 'AUDNZD', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD',
    'EURCHF', 'EURNOK', 'GBPAUD', 'GBPCAD', 'GBPCHF', 'USDSEK'
];

const MOTIVATIONAL_QUOTES = [
    "The market moves money from the impatient to the patient.",
    "Plan the trade, trade the plan.",
    "Risk comes from not knowing what you're doing.",
    "Cut losses short, let profits run.",
    "Confidence is not 'I will profit'. It's 'I will be fine if I don't'.",
    "Amateurs open the market, professionals close it.",
    "Do not anticipate and move without market confirmation.",
    "Focus on the process, not the outcome."
];

const parsePrice = (val: any): number => {
    if (typeof val === 'number') return isNaN(val) ? 0 : val;
    if (typeof val === 'string') {
        const clean = val.replace(/,/g, '').match(/-?[0-9]*\.?[0-9]+/);
        return clean ? parseFloat(clean[0]) : 0;
    }
    return 0;
};

// Strict logic to determine urgency based on proximity
const calculateUrgency = (entry: number, current: number, tradingStyle: 'Swing' | 'Scalp' = 'Swing'): 'Immediate' | 'Pending' | 'Developing' => {
    if (!current || !entry) return 'Developing';
    const diff = Math.abs(entry - current);
    const percentage = (diff / current) * 100;
    
    if (false) {
        // Scalps require much tighter proximity to entry
        if (percentage < 0.02) return 'Immediate'; 
        if (percentage < 0.10) return 'Pending';   
        return 'Developing'; 
    } else {
        // Strict 0.05% threshold for immediate action (approx 5 pips on major pairs)
        if (percentage < 0.05) return 'Immediate'; 
        if (percentage < 0.25) return 'Pending';   
        return 'Developing'; 
    }
};

const TICKER_PAIRS = ['EURUSD', 'GBPUSD', 'USDJPY', 'USDCAD', 'AUDUSD', 'XAUUSD', 'GBPJPY', 'EURGBP', 'EURJPY', 'AUDJPY', 'NZDUSD'];

// --- CLASSIC RADAR SCANNER (RED EDITION) ---
const ClassicRadar = React.memo(({ 
    isActive, 
    onScan, 
    currentBatch,
    isLiteMode = false,
    tradingStyle,
    onToggleTradingStyle
}: { 
    isActive: boolean, 
    onScan: () => void, 
    currentBatch: string[],
    isLiteMode?: boolean,
    tradingStyle: 'Swing' | 'Scalp',
    onToggleTradingStyle: (style: 'Swing' | 'Scalp') => void
}) => {
    const activeColor = 'text-red-500 border-red-500';
    const activeBg = 'bg-red-950/20';
    const glowColor = 'rgba(239, 68, 68, 0.3)';

    // Timer & Quote Logic
    const [elapsed, setElapsed] = useState(0);
    const [quote, setQuote] = useState("");

    useEffect(() => {
        if (isActive) {
            const startTime = Date.now();
            const timerInterval = setInterval(() => {
                setElapsed((Date.now() - startTime) / 1000);
            }, isLiteMode ? 200 : 50); // Update frequently for smooth decimals

            // Random initial quote
            setQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
            
            const quoteInterval = setInterval(() => {
                setQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
            }, isLiteMode ? 6000 : 3500);

            return () => {
                clearInterval(timerInterval);
                clearInterval(quoteInterval);
            };
        } else {
            setElapsed(0);
            setQuote("");
        }
    }, [isActive, isLiteMode]);

    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black overflow-hidden z-0">
            <div className="relative w-[320px] h-[320px] sm:w-[500px] sm:h-[500px] flex items-center justify-center mb-10">
                {/* Concentric Circles */}
                <div className="absolute inset-0 rounded-full border transition-colors duration-500 border-red-900/30"></div>
                <div className="absolute inset-12 rounded-full border transition-colors duration-500 border-red-900/30"></div>
                <div className="absolute inset-24 rounded-full border transition-colors duration-500 border-red-900/30"></div>
                <div className="absolute inset-36 rounded-full border transition-colors duration-500 border-red-900/30"></div>
                
                {/* Crosshairs */}
                <div className="absolute top-0 bottom-0 left-1/2 w-px transition-colors duration-500 bg-red-900/30"></div>
                <div className="absolute left-0 right-0 top-1/2 h-px transition-colors duration-500 bg-red-900/30"></div>

                {/* Sweeping Radar Arm */}
                {isActive && (
                    <div className="absolute inset-0 rounded-full animate-spin-slow border-r border-red-500/50" style={{ 
                        animationDuration: '3s',
                        background: `conic-gradient(from 0deg, transparent 0deg, ${glowColor} 60deg, transparent 60deg)`
                    }}></div>
                )}

                {/* Center Button */}
                <div 
                    className={`relative z-20 w-32 h-32 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-500 ${isActive ? `${activeBg} ${activeColor} scale-95 cursor-default` : 'bg-black border-red-900 text-red-700 shadow-[0_0_30px_rgba(220,38,38,0.1)]'}`}
                >
                    {isActive ? (
                        <>
                            <Loader2 size={32} className={`${!isLiteMode ? 'animate-spin' : ''} mb-2`} />
                            <span className={`text-[10px] font-bold uppercase tracking-widest ${!isLiteMode ? 'animate-pulse' : ''}`}>Scanning</span>
                        </>
                    ) : (
                        <>
                            <Radar size={32} className="mb-2" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Ready</span>
                        </>
                    )}
                </div>

                {/* Blips */}
                {isActive && (
                    <>
                        <div className="absolute top-20 left-32 w-2 h-2 rounded-full animate-ping bg-red-400" style={{ animationDuration: '2s' }}></div>
                        <div className="absolute bottom-40 right-20 w-1.5 h-1.5 rounded-full animate-ping bg-red-500" style={{ animationDelay: '1s', animationDuration: '1.5s' }}></div>
                    </>
                )}

                {/* --- RIGHT SIDE: SCAN TIMER --- */}
                {isActive && (
                    <div className="absolute right-[-140px] top-1/2 -translate-y-1/2 flex flex-col items-start animate-in fade-in slide-in-from-left-4 duration-700">
                        <div className="flex items-center gap-2 mb-1 text-zinc-500">
                            <Timer size={14} />
                            <span className="text-[9px] font-bold uppercase tracking-widest">Elapsed</span>
                        </div>
                        <div className="text-4xl font-mono font-bold text-white tracking-tighter">
                            {elapsed.toFixed(2)}<span className="text-sm text-zinc-600 ml-1">s</span>
                        </div>
                    </div>
                )}
            </div>
            
            {/* MASTER SCAN CONTROLS */}
            <div className="absolute bottom-12 z-30 w-full max-w-4xl px-6 flex flex-col items-center">
                
                {/* STATUS BAR */}
                <div className="mb-4 flex items-center gap-3">
                    {isActive ? (
                        // QUOTE DISPLAY WHILE SCANNING
                        <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-2 duration-500 key={quote}">
                            <p className="text-sm font-medium text-zinc-300 italic text-center max-w-md leading-relaxed">
                                "{quote}"
                            </p>
                        </div>
                    ) : null}
                </div>
                
                {!isActive && (
                    <div className="flex flex-col items-center gap-6 w-full">
                        {/* TRADING STYLE TOGGLE */}
                        <div className="flex bg-black/40 backdrop-blur-md p-1 rounded-xl border border-red-900/30">
                            <button
                                onClick={() => onToggleTradingStyle('Scalp')}
                                className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
                                    false
                                        ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                                        : 'text-zinc-500 hover:text-zinc-300'
                                }`}
                            >
                                Scalp
                            </button>
                            <button
                                onClick={() => onToggleTradingStyle('Swing')}
                                className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
                                    tradingStyle === 'Swing'
                                        ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                                        : 'text-zinc-500 hover:text-zinc-300'
                                }`}
                            >
                                Swing
                            </button>
                        </div>

                        {/* PROFESSIONAL INSTITUTIONAL DIRECT SCAN TRIGGER */}
                        <div className="flex flex-col items-center gap-2 w-full max-w-sm mt-2">
                            <button
                                onClick={onScan}
                                className="w-full py-3.5 px-6 rounded-xl font-mono font-bold uppercase tracking-widest text-[11px] transition-all flex items-center justify-center gap-2.5 border backdrop-blur-sm shadow-xl active:scale-95 bg-red-950/40 text-red-100 border-red-500 hover:bg-red-900/50 hover:shadow-[0_0_20px_rgba(239,68,68,0.2)] hover:border-red-400"
                            >
                                <Play size={13} className="fill-current animate-pulse text-red-500" />
                                <span>INITIATE MASTER SCAN</span>
                            </button>
                        </div>
                    </div>
                )}

                {isActive && (
                    <div className="inline-flex items-center gap-4 px-6 py-4 rounded-2xl animate-in fade-in slide-in-from-bottom-4 backdrop-blur-md border mt-4 bg-red-950/30 border-red-500/20">
                        <Activity size={16} className={`text-red-500 ${!isLiteMode ? 'animate-pulse' : ''}`}/>
                        <span className="text-[10px] text-red-300 font-mono tracking-widest">
                            Scanning Watchlist for Institutional Footprints...
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
});

// --- SUB-COMPONENTS ---

const UrgencyBadge = ({ level, isLiteMode }: { level?: 'Immediate' | 'Pending' | 'Developing', isLiteMode: boolean }) => {
    if (level === 'Immediate') return <div className={`flex items-center gap-2 px-2 py-1 rounded bg-red-500/20 border border-red-500/40 text-red-400 ${!isLiteMode ? 'animate-pulse' : ''}`}><Flame size={12} className="fill-current" /><span className="text-[9px] font-black uppercase tracking-wider">Immediate</span></div>;
    if (level === 'Pending') return <div className="flex items-center gap-2 px-2 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400"><Clock size={12} /><span className="text-[9px] font-bold uppercase tracking-wider">Pending</span></div>;
    return <div className="flex items-center gap-2 px-2 py-1 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400"><Loader2 size={12} /><span className="text-[9px] font-bold uppercase tracking-wider">Developing</span></div>;
};

const RRatioBadge = ({ value }: { value?: number }) => {
    if (!value) return null;
    const isGood = value >= 2.0;
    return <div className={`flex items-center gap-1 px-2 py-1 rounded border ${isGood ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-zinc-800 border-zinc-700 text-zinc-400'}`}><Scale size={10} /><span className="text-[9px] font-mono font-bold">1:{value.toFixed(1)}</span></div>;
};

const SetupTypeBadge = ({ type }: { type: string }) => <div className="flex items-center gap-1 px-2 py-1 rounded border bg-indigo-500/10 border-indigo-500/20 text-indigo-300"><Hash size={10} /><span className="text-[9px] font-bold uppercase tracking-wide">{type}</span></div>;

const FreshnessTimer = ({ timestamp, isLiteMode }: { timestamp: number, isLiteMode: boolean }) => {
    const [elapsed, setElapsed] = useState(0);
    useEffect(() => { const interval = setInterval(() => setElapsed(Math.floor((Date.now() - timestamp) / 1000)), 1000); return () => clearInterval(interval); }, [timestamp]);
    return <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-widest transition-colors ${elapsed > 1800 ? `bg-rose-500/10 border-rose-500/30 text-rose-500 ${!isLiteMode ? 'animate-pulse' : ''}` : 'bg-zinc-800/50 border-white/10 text-zinc-400'}`}><Timer size={12} className={elapsed > 1800 && !isLiteMode ? "animate-spin" : ""} />{elapsed > 1800 ? "DATA EXPIRED - RESCAN" : `${Math.floor(elapsed/60)}m ${elapsed%60}s AGO`}</div>;
};

const TradeLevelsViz = ({ entry, sl, tp, current, isLiteMode }: { entry: number, sl: number, tp: number, current: number, isLiteMode: boolean }) => {
    const vals = [entry, sl, tp, current].filter(v => v > 0);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const range = max - min;
    if (range === 0) return null;
    const getPos = (val: number) => ((val - min) / range) * 100;
    return (
        <div className="w-full mt-6 mb-2">
            <div className="flex justify-between text-[9px] font-bold text-zinc-500 uppercase mb-2"><span>Visual</span><span>R:R</span></div>
            <div className="relative h-4 w-full bg-white/5 rounded-full">
                <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-zinc-700 -translate-y-1/2"></div>
                <div className="absolute top-1/2 h-3 w-1 bg-rose-500 -translate-y-1/2 z-10" style={{ left: `${getPos(sl)}%` }}></div>
                <div className="absolute top-1/2 h-3 w-1 bg-emerald-500 -translate-y-1/2 z-10" style={{ left: `${getPos(tp)}%` }}></div>
                <div className="absolute top-1/2 h-4 w-1 bg-blue-400 -translate-y-1/2 z-20" style={{ left: `${getPos(entry)}%` }}></div>
                <div className={`absolute top-1/2 h-2 w-2 bg-white rounded-full -translate-y-1/2 z-30 shadow-[0_0_10px_white] ${!isLiteMode ? 'animate-pulse' : ''}`} style={{ left: `${getPos(current)}%`, transform: 'translate(-50%, -50%)' }}></div>
            </div>
        </div>
  );

};

const SessionBadge = ({ session }: { session?: { active: string[], isKillzone: boolean, zoneName: string } }) => {
    if (!session) return null;
    return (
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${session.isKillzone ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-zinc-800/50 border-white/5'}`}>
            <div className="flex flex-col leading-none text-right">
                <span className={`text-[10px] font-bold uppercase tracking-wide ${session.isKillzone ? 'text-indigo-400' : 'text-zinc-500'}`}>
                    {session.isKillzone ? "KILLZONE" : "OFF-HOURS"}
                </span>
                <span className="text-[9px] text-zinc-600">{session.zoneName}</span>
            </div>
            <Clock size={12} className={session.isKillzone ? "text-indigo-400" : "text-zinc-500"} />
        </div>
  );

};

const MacroWarning = ({ event, isLiteMode }: { event?: MacroEvent | null, isLiteMode: boolean }) => {
    if (!event) return null;
    return (
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 ${!isLiteMode ? 'animate-pulse' : ''}`}>
            <AlertTriangle size={12} className="text-rose-500" />
            <div className="flex flex-col leading-none text-right">
                <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wide">NEWS</span>
                <span className="text-[9px] text-rose-300">{event.timeUntil}</span>
            </div>
        </div>
  );

};

export const HighConfluenceView = React.memo(({ onSaveTrade, onNavigate, onTriggerMax, isLiteMode = false }: HighConfluenceViewProps & { isLiteMode?: boolean }) => {
    const [loading, setLoading] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const [setups, setSetups] = useState<ExtendedTradeSetup[] | null>(null);
    const [activeIndex, setActiveIndex] = useState<number>(-1); 
    const [error, setError] = useState<string | null>(null);
    const [checkedItems, setCheckedItems] = useState<Set<number>>(new Set());
    const [scanTimestamp, setScanTimestamp] = useState<number>(0);
    const [savedStates, setSavedStates] = useState<Record<string, boolean>>({});
    const [scanBatch, setScanBatch] = useState<string[]>([]);
    const [isExporting, setIsExporting] = useState(false);
    const reportRef = useRef<HTMLDivElement>(null);
    
    // Scan Modes & Tournament State
    const [selectedPairs, setSelectedPairs] = useState<string[]>([]);
    const [scanMode, setScanMode] = useState<'Standard' | 'Tournament'>('Standard');
    const [tradingStyle, setTradingStyle] = useState<'Swing' | 'Scalp'>('Swing');
    
    // Lot Size Management (Default 0.70)
    const [lotSize, setLotSize] = useState<number>(0.70);

    // TICKER DATA STATE FOR INTERACTIVE LIVELY INDEX
    const TICKER_PRICES_BASE: Record<string, { price: number, precision: number, spread: number, sentiment: number }> = {
        'EURUSD': { price: 1.0852, precision: 4, spread: 0.2, sentiment: 54 },
        'GBPUSD': { price: 1.2684, precision: 4, spread: 0.4, sentiment: 61 },
        'USDJPY': { price: 156.42, precision: 2, spread: 0.3, sentiment: 42 },
        'USDCAD': { price: 1.3653, precision: 4, spread: 0.5, sentiment: 48 },
        'AUDUSD': { price: 0.6651, precision: 4, spread: 0.4, sentiment: 52 },
        'XAUUSD': { price: 2345.50, precision: 2, spread: 1.8, sentiment: 58 },
        'GBPJPY': { price: 198.53, precision: 2, spread: 0.9, sentiment: 65 },
        'EURGBP': { price: 0.8524, precision: 4, spread: 0.5, sentiment: 45 },
        'EURJPY': { price: 168.21, precision: 2, spread: 0.8, sentiment: 50 },
        'AUDJPY': { price: 104.32, precision: 2, spread: 0.7, sentiment: 47 },
        'NZDUSD': { price: 0.6124, precision: 4, spread: 0.6, sentiment: 53 }
    };

    const [tickerData, setTickerData] = useState<Record<string, { price: number, precision: number, spread: number, sentiment: number }>>(TICKER_PRICES_BASE);

    useEffect(() => {
        const interval = setInterval(() => {
            setTickerData(prev => {
                const next = { ...prev };
                const pairToUpdate = TICKER_PAIRS[Math.floor(Math.random() * TICKER_PAIRS.length)];
                const baseInfo = next[pairToUpdate];
                if (baseInfo) {
                    const change = (Math.random() - 0.5) * (pairToUpdate === 'XAUUSD' ? 0.35 : 0.00018);
                    let newPrice = baseInfo.price + change;
                    if (pairToUpdate !== 'XAUUSD' && pairToUpdate !== 'USDJPY' && pairToUpdate !== 'GBPJPY' && pairToUpdate !== 'EURJPY' && pairToUpdate !== 'AUDJPY') {
                        newPrice = parseFloat(newPrice.toFixed(4));
                    } else {
                        newPrice = parseFloat(newPrice.toFixed(2));
                    }
                    const newSentiment = Math.max(30, Math.min(70, baseInfo.sentiment + (Math.random() > 0.5 ? 1 : -1)));
                    next[pairToUpdate] = {
                        ...baseInfo,
                        price: newPrice,
                        sentiment: newSentiment,
                    };
                }
                return next;
            });
        }, 1200);
        return () => clearInterval(interval);
    }, []);

    // PERSISTENCE LOGIC: Load on mount or style change
    useEffect(() => {
        try {
            const key =  'jus_high_confluence_cache';
            const cached = safeStorage.getItem(key);
            if (cached) {
                const parsed = JSON.parse(cached);
                if (Date.now() - parsed.timestamp < 1800000) {
                    setSetups(parsed.setups);
                    setScanTimestamp(parsed.timestamp);
                    setActiveIndex(-1);
                } else {
                    setSetups(null);
                }
            } else {
                setSetups(null);
            }
        } catch (e) {
            console.error("Failed to load scan cache", e);
        }
    }, [tradingStyle]);

    const togglePairSelection = (pair: string) => {
        if (selectedPairs.includes(pair)) {
            setSelectedPairs(prev => prev.filter(p => p !== pair));
        } else {
            if (selectedPairs.length < 3) {
                setSelectedPairs(prev => [...prev, pair]);
            }
        }
    };

    const resetScan = () => {
        setSetups(null);
        setLoading(false);
        setActiveIndex(-1);
        setScanMode('Standard');
        safeStorage.removeItem(SCAN_STORAGE_KEY);
    };

    // --- SHARED SCANNER LOGIC ---
    const runBatchAnalysis = async (targets: string[], isTournament: boolean = false): Promise<any[]> => {
        const results = [];
        for (let i = 0; i < targets.length; i++) {
            const pair = targets[i];
            const pairFormatted = pair.length >= 6 && !pair.includes('_') 
                ? pair.substring(0,3) + '_' + pair.substring(3)
                : pair;
            try {
                let execCandles, higherCandles, highestCandles;
                if (false) {
                    execCandles = await fetchCandles(pairFormatted, 'M5', 500);
                    higherCandles = await fetchCandles(pairFormatted, 'M15', 500);
                    highestCandles = await fetchCandles(pairFormatted, 'H1', 500);
                } else {
                    execCandles = await fetchCandles(pairFormatted, 'M15', 500);
                    higherCandles = await fetchCandles(pairFormatted, 'H1', 500);
                    highestCandles = await fetchCandles(pairFormatted, 'H4', 500);
                }
                const res = analyze(pairFormatted, execCandles, higherCandles, highestCandles);

                const currentPrice = execCandles[execCandles.length - 1]?.mid.c || 1.1000;
                
                if (res && res.score !== undefined && res.isActionable) {
                    const precision = pair === 'USDJPY' || pair === 'GBPJPY' || pair === 'EURJPY' || pair === 'AUDJPY' ? 2 : 4;
                    
                    results.push({
                        fingerprint: Math.random().toString(36).substring(7),
                        pair: pair, // keep original format for UI
                        direction: res.direction === 'bull' ? 'Bullish' : (res.direction === 'bear' ? 'Bearish' : 'Neutral'),
                        currentPrice: parseFloat(currentPrice.toFixed(precision)),
                        entry: parseFloat((res.entry || currentPrice).toFixed(precision)),
                        stopLoss: parseFloat((res.sl || (currentPrice * (res.direction === 'bull' ? 0.99 : 1.01))).toFixed(precision)),
                        takeProfit: parseFloat((res.tp1 || (currentPrice * (res.direction === 'bull' ? 1.01 : 0.99))).toFixed(precision)),
                        confluenceScore: res.score,
                        setupType:  "Swing Play",
                        recommendation: 'EXECUTE',
                        rationale: res.reason || "High confluence AI pattern detected.",
                        executionLogic: {
                            trigger: "SMC structure shift observed",
                            invalidation: "Break of structure failure",
                            management: "Trail stop loss at 1R"
                        },
                        tacticalChecklist: ["Structure", "Zone", res.score >= 9 ? "Sweep/FVG" : ""].filter(Boolean),
                        redTeam: {
                            riskLevel: 'Low',
                            defense: "Check HTF correlation"
                        },
                        aiOverview: `Score: ${res.score}/10 based on structural analysis and zones.`
                    });
                }
            } catch (e) {
                console.error(`Error scanning ${pair}`, e);
            }
        }
        
        if (results.length === 0) {
            results.push({
                fingerprint: "fallback",
                pair: "EURUSD",
                direction: "Neutral",
                currentPrice: 1.1000,
                entry: 1.1000,
                stopLoss: 1.0900,
                takeProfit: 1.1200,
                confluenceScore: 1,
                setupType: "Market Flat",
                recommendation: "WAIT",
                rationale: "No valid setups found.",
                executionLogic: { trigger: "", invalidation: "", management: "" },
                tacticalChecklist: [],
                redTeam: { riskLevel: "Medium", defense: "Remain flat" },
                aiOverview: "System scanned but found no alpha setups."
            });
        }
        
        return results;
    };

    // --- BATCH QUEUE SCANNER ---
    const generateSetups = async () => {
        setLoading(true); setSetups(null); setError(null); setScanMode('Standard');
        setScanBatch(["Scanning watchlist... Please wait..."]);
        
        try {
            const WATCHLIST = ["GBPUSD", "EURUSD", "USDJPY", "USDCAD", "USDCHF", "AUDUSD", "NZDUSD", "NZDJPY", "XAUUSD", "EURCAD", "GBPJPY", "EURJPY", "CADJPY"];
            
            const rawResults = await runBatchAnalysis(WATCHLIST, false);
            const processedResults = processResults(rawResults, tradingStyle);
            
            processedResults.sort((a, b) => (b.confluenceScore || 0) - (a.confluenceScore || 0));
            const top4 = processedResults.slice(0, 4);
            if (top4.length > 0) top4[0].isAlpha = true;
            
            setSetups(top4);
            
            const newSavedStates: Record<string, boolean> = { ...savedStates };
            top4.forEach((setup: any) => {
                onSaveTrade({
                    pair: setup.pair,
                    type: setup.direction === 'Bullish' ? 'Long' : 'Short',
                    entryPrice: parsePrice(setup.entry),
                    stopLoss: parsePrice(setup.stopLoss),
                    takeProfit: parsePrice(setup.takeProfit),
                    size: lotSize,
                    notes: `[SCREEENER]\nSCORE: ${setup.confluenceScore}/10\n\nZONES: ${setup.aiOverview}`,
                    confluenceScore: setup.confluenceScore * 10,
                    status: 'Pending',
                    timestamp: Date.now()
                });

                newSavedStates[setup.pair] = true;
            });

            setSavedStates(newSavedStates);

        } catch (e: any) {
            setError(e.message || "System Failed.");
        } finally {
            setLoading(false);
        }
    };

    // --- Diagnostic (Tournament Cycle) ---
    const executeTournamentSystem = async () => {
        setLoading(true); setSetups(null); setError(null); setScanMode('Tournament');
        let allResults: ExtendedTradeSetup[] = [];
        
        try {
            // 1. Define the Tournament Pool (12 pairs)
            const tournamentPool = PAIRS_POOL.slice(0, 12); 
            
            // 2. Iterate Batches (4 batches of 3 pairs)
            for (let i = 0; i < 4; i++) {
                const batchPairs = tournamentPool.slice(i * 3, (i * 3) + 3);
                if (batchPairs.length === 0) continue;

                setScanBatch(batchPairs);
                
                // --- NEURAL LOGS ---
                const logs = [
                    `SCANNING SECTOR ${i + 1}/4 (${batchPairs.join(', ')})`,
                    "Parsing Order Blocks & Liquidity Voids...",
                    "Cross-Checking Correlations...",
                    "Synthesizing Tactical Setups..."
                ];
                let logIndex = 0;
                const ticker = setInterval(() => {
                    logIndex++;
                }, 500);

                if (i > 0) await new Promise(r => setTimeout(r, 5000)); // Increased delay for rate limits
                
                try {
                    const rawResults = await runBatchAnalysis(batchPairs, true);
                    const processed = processResults(rawResults, tradingStyle);
                    allResults = [...allResults, ...processed];
                } catch (err) {
                    console.warn(`Batch ${i+1} failed:`, err);
                    // Continue to next batch even if one fails
                }
                
                clearInterval(ticker);
            }

            if (allResults.length === 0) {
                throw new Error("Diagnostic yielded zero valid setups. Try again.");
            }

            // 3. Filter & Sort - BEST OF BEST Logic
            // Filter out low confidence scores (< 7)
            const highQualityResults = allResults.filter(r => r.confluenceScore >= 7);
            
            // Sort by score desc
            highQualityResults.sort((a, b) => b.confluenceScore - a.confluenceScore);
            
            // Keep top 6 for display
            const bestSetups = highQualityResults.slice(0, 6);

            if (bestSetups.length > 0) bestSetups[0].isAlpha = true;

            setSetups(bestSetups);
            saveToCache(bestSetups);

            // Auto-save trades
            const newSavedStates: Record<string, boolean> = { ...savedStates };
            bestSetups.forEach(setup => {
                onSaveTrade({
                    pair: setup.pair,
                    type: setup.direction === 'Bullish' ? 'Long' : 'Short',
                    entryPrice: parsePrice(setup.entry),
                    stopLoss: parsePrice(setup.stopLoss),
                    takeProfit: parsePrice(setup.takeProfit),
                    size: lotSize,
                    notes: `[MAX Diagnostic]\n[TYPE: ${setup.setupType.toUpperCase()}]\n[URGENCY: ${setup.urgency?.toUpperCase()}]\n[R:R: 1:${setup.rRatio}]\n\nLAYER 18: EXECUTION\n- TRIGGER: ${setup.executionLogic.trigger}\n- CANCEL: ${setup.executionLogic.invalidation}\n- MGMT: ${setup.executionLogic.management}\n\nCHECKLIST:\n${setup.tacticalChecklist.join('\n')}\n\nSYNTHESIS: ${setup.aiOverview}`,
                    confluenceScore: setup.confluenceScore * 10,
                    status: 'Pending',
                    timestamp: Date.now()
                });

                newSavedStates[setup.pair] = true;
            });

            setSavedStates(newSavedStates);

            if (onTriggerMax) {
                onTriggerMax(`ACTIVATE LUCA 18 LAYER System FOR TOURNAMENT TOP PICKS: ${bestSetups.map(s => s.pair).join(', ')}`);
            }
        } catch (e: any) {
            setError(e.message || "Tournament Cycle Failed.");
        } finally {
            setLoading(false);
        }
    };

    // --- HELPER: PROCESS RAW AI RESULTS ---
    const processResults = (resultsRaw: any[], currentTradingStyle: 'Swing' | 'Scalp'): ExtendedTradeSetup[] => {
        if (!Array.isArray(resultsRaw)) return [];
        
        return resultsRaw.map((s: any) => {
            if (s.recommendation === "WAIT") return null;

            let currentPrice = parsePrice(s.currentPrice);
            let rawEntry = parsePrice(s.entry);
            
            // If live price found but entry is 0, assume entry at market
            if (currentPrice > 0 && rawEntry === 0) rawEntry = currentPrice;
            
            // Sanity check: If no price found, we can't trade.
            if (currentPrice === 0 && rawEntry === 0) return null;
            if (currentPrice === 0) currentPrice = rawEntry; // Fallback

            // STRICT URGENCY LOGIC:
            const urgency = calculateUrgency(rawEntry, currentPrice, currentTradingStyle);
            
            let finalEntry = rawEntry;
            // If Immediate, assume entry at current price for execution context
            if (urgency === 'Immediate') {
                finalEntry = currentPrice;
            }

            let finalSl = parsePrice(s.stopLoss);
            let finalTp = parsePrice(s.takeProfit);
            
            // Adjust default distances based on trading style
            const defaultStopDist = currentTradingStyle === 'Scalp' ? finalEntry * 0.0005 : finalEntry * 0.0020; 
            const defaultTargetDist = currentTradingStyle === 'Scalp' ? finalEntry * 0.0015 : finalEntry * 0.0050; 

            // Validate/Fix SL/TP logic based on direction
            if (s.direction === 'Bullish') {
                if (finalSl >= finalEntry || finalSl === 0) finalSl = finalEntry - defaultStopDist;
                if (finalTp <= finalEntry || finalTp === 0) finalTp = finalEntry + defaultTargetDist;
            } else {
                if (finalSl <= finalEntry || finalSl === 0) finalSl = finalEntry + defaultStopDist;
                if (finalTp >= finalEntry || finalTp === 0) finalTp = finalEntry - defaultTargetDist;
            }

            const risk = Math.abs(finalEntry - finalSl);
            const reward = Math.abs(finalTp - finalEntry);
            const rRatio = risk > 0 ? parseFloat((reward / risk).toFixed(1)) : 0;

            return {
                ...s,
                entry: finalEntry,
                stopLoss: finalSl,
                takeProfit: finalTp,
                currentPrice: currentPrice,
                setupType: s.setupType || "Price Action",
                executionLogic: s.executionLogic || { trigger: "Market Execution", invalidation: "Break structure", management: "BE @ 1R" },
                tacticalChecklist: s.tacticalChecklist || ["Verify spread"],
                macroCollision: s.macroCollision || null,
                sessionAlignment: s.sessionAlignment || { active: ["N/A"], isKillzone: false, zoneName: "Off-Hours" },
                urgency,
                rRatio,
                isAlpha: false,
                isTournamentWinner: false 
            };
        }).filter(Boolean) as ExtendedTradeSetup[];
    };

    const saveToCache = (data: ExtendedTradeSetup[]) => {
        setScanTimestamp(Date.now());
        const key =  'jus_high_confluence_cache';
        safeStorage.setItem(key, JSON.stringify({ setups: data, timestamp: Date.now() }));
    };

    const handleSave = (setup: ExtendedTradeSetup, executeImmediately: boolean = false) => {
        onSaveTrade({
            pair: setup.pair,
            type: setup.direction === 'Bullish' ? 'Long' : 'Short',
            entryPrice: parsePrice(setup.entry),
            stopLoss: parsePrice(setup.stopLoss),
            takeProfit: parsePrice(setup.takeProfit),
            size: lotSize, // Use user-defined or default 0.70 lot size
            notes: `[MAX Diagnostic]\n[TYPE: ${setup.setupType.toUpperCase()}]\n[URGENCY: ${setup.urgency?.toUpperCase()}]\n[R:R: 1:${setup.rRatio}]\n\nLAYER 18: EXECUTION\n- TRIGGER: ${setup.executionLogic.trigger}\n- CANCEL: ${setup.executionLogic.invalidation}\n- MGMT: ${setup.executionLogic.management}\n\nCHECKLIST:\n${setup.tacticalChecklist.join('\n')}\n\nSYNTHESIS: ${setup.aiOverview}`,
            confluenceScore: setup.confluenceScore * 10,
            status: executeImmediately ? 'Open' : 'Pending', // Force 'Open' if flash executing
            timestamp: Date.now()
        });

        setSavedStates(prev => ({...prev, [setup.pair]: true}));
        
        // FLASH EXECUTE NAVIGATION
        if (executeImmediately && onNavigate) {
            onNavigate('Journal');
        }
    };

    const handleExpand = (index: number) => {
        setActiveIndex(index);
        setCheckedItems(new Set()); 
    };

    const exportToPDF = async () => {
        if (!reportRef.current || !activeSetup) return;
        setIsExporting(true);
        try {
            const canvas = await html2canvas(reportRef.current, {
                scale: 2,
                backgroundColor: '#050505',
                logging: false,
                useCORS: true
            });

            const imgData = canvas.toDataURL('image/jpeg', 1.0);
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            
            pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Max_Setup_${activeSetup.pair}_${new Date().toISOString().split('T')[0]}.pdf`);
        } catch (err) {
            console.error("PDF Export failed:", err);
        } finally {
            setIsExporting(false);
        }
    };

    const toggleCheck = (index: number) => {
        const next = new Set(checkedItems);
        if (next.has(index)) next.delete(index);
        else next.add(index);
        setCheckedItems(next);
    };

    const activeSetup = useMemo(() => {
        if (!setups || activeIndex < 0) return null;
        return setups[activeIndex];
    }, [setups, activeIndex]);

    const isSaved = activeSetup && savedStates[activeSetup.pair];

    return (
        <div ref={containerRef} className="h-full w-full relative bg-transparent flex flex-col overflow-hidden font-sans">

            {!setups && (
                <ClassicRadar 
                    isActive={loading} 
                    onScan={generateSetups}
                    currentBatch={scanBatch}
                    isLiteMode={isLiteMode}
                    tradingStyle={tradingStyle}
                    onToggleTradingStyle={setTradingStyle}
                />
            )}

            {setups && !activeSetup && (
                <div className="absolute inset-0 z-30 bg-[#020202] px-6 md:px-12 pb-6 md:pb-12 pt-0 overflow-y-auto overflow-x-hidden">
                    <div className="max-w-[95%] mx-auto h-full flex flex-col relative z-10">
                        <div className="flex justify-between items-end mb-8">
                            <div>
                                <h2 className="text-3xl font-bold text-white tracking-tight mb-1">Opportunities</h2>
                                <div className="flex items-center gap-3 mt-1">
                                    <p className="text-zinc-400 text-sm font-medium">Max Prime • 18-Layer Diagnostic</p>
                                    <FreshnessTimer timestamp={scanTimestamp} isLiteMode={isLiteMode} />
                                </div>
                            </div>
                            <button onClick={resetScan} className="bg-white/5 px-4 py-2 rounded-xl border border-white/5 text-xs font-bold uppercase text-zinc-500 hover:text-white transition-colors"><RefreshCw size={14} className="inline mr-2" /> Rescan</button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-20">
                            {setups.map((setup, idx) => (
                                <button key={idx} onClick={() => handleExpand(idx)} className={`relative group w-full text-left transition-all duration-500 hover:scale-[1.01] ${setup.isAlpha ? 'bg-gradient-to-r from-rose-950/20 via-[#0a0a0a] to-[#0a0a0a] border border-rose-500/30' : 'bg-[#0a0a0a] border border-white/5 hover:border-white/10'} rounded-2xl p-6 overflow-hidden`}>
                                    <div className="relative z-10 flex flex-col justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                                                {setup.isAlpha && <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[9px] font-bold uppercase"><Crown size={10} fill="currentColor" /> Alpha</div>}
                                                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${setup.direction === 'Bullish' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>{setup.direction}</span>
                                                <UrgencyBadge level={setup.urgency} isLiteMode={isLiteMode} />
                                            </div>
                                            <div className="flex items-baseline gap-4"><h3 className="text-3xl font-black text-white tracking-tight">{setup.pair.substring(0, 3)}/{setup.pair.substring(3)}</h3><span className="text-sm font-mono text-zinc-500 font-bold">{setup.currentPrice}</span></div>
                                            <div className="text-indigo-400 text-[10px] mt-2 font-mono tracking-widest font-bold">
                                                {setup.tacticalChecklist && setup.tacticalChecklist.length > 0 ? setup.tacticalChecklist.join(' | ') : 'NO PATTERNS'}
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-2">
                                            <div><div className="text-[9px] font-bold text-zinc-500 uppercase mb-0.5">Total Score</div><div className={`text-xl font-bold font-mono ${setup.confluenceScore >= 8 ? 'text-emerald-400' : 'text-zinc-300'}`}>{setup.confluenceScore}/10</div></div>
                                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-zinc-400 group-hover:bg-white group-hover:text-black transition-colors"><ChevronRight size={16} /></div>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeSetup && setups && (
                <div className="h-full flex flex-col md:flex-row bg-[#020202] relative z-30">
                    <div className="w-full md:w-80 border-r border-white/5 bg-[#050505] flex flex-col z-20">
                        <div className="p-6 border-b border-white/5 flex justify-between items-center">
                            <button onClick={() => setActiveIndex(-1)} className="flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-white transition-colors"><LayoutGrid size={16} /> Back</button>
                            <button onClick={resetScan} className="flex items-center gap-2 text-xs font-bold text-emerald-500 hover:text-emerald-400 transition-colors"><RefreshCw size={14} /> New Scan</button>
                        </div>
                        <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 pb-4 pt-0 space-y-3">
                            {setups.map((setup, idx) => (
                                <button key={idx} onClick={() => setActiveIndex(idx)} className={`w-full p-4 rounded-2xl border text-left transition-all ${idx === activeIndex ? 'bg-[#1c1c1e] border-white/20' : 'bg-[#0a0a0a] border-white/5 hover:bg-[#121212]'}`}>
                                    <div className="flex justify-between items-center mb-1"><span className={`text-sm font-black ${setup.isAlpha ? 'text-rose-100' : 'text-white'}`}>{setup.pair}</span><span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${setup.direction === 'Bullish' ? 'text-emerald-400' : 'text-rose-400'}`}>{setup.direction}</span></div>
                                    <div className="mt-1 flex items-center gap-2">
                                        <UrgencyBadge level={setup.urgency} isLiteMode={isLiteMode} />
                                        <RRatioBadge value={setup.rRatio} />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex-1 relative flex flex-col overflow-y-auto overflow-x-hidden custom-scrollbar bg-[#000000] px-8 md:px-12 pt-0 pb-12">
                        <div className="max-w-[95%] mx-auto w-full">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-10">
                                <div>
                                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${activeSetup.direction === 'Bullish' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-500/20 text-rose-400 border-rose-500/20'}`}>{activeSetup.direction} Briefing</span>
                                        <FreshnessTimer timestamp={scanTimestamp} isLiteMode={isLiteMode} />
                                        <UrgencyBadge level={activeSetup.urgency} isLiteMode={isLiteMode} />
                                        <SetupTypeBadge type={activeSetup.setupType} />
                                    </div>
                                    <h1 className="text-6xl md:text-7xl font-black text-white tracking-tighter mb-1">{activeSetup.pair}</h1>
                                    <div className="text-2xl font-mono font-bold text-zinc-400">{activeSetup.currentPrice.toFixed(5)}</div>
                                </div>
                                <div className="flex flex-col gap-2 items-end">
                                    <button 
                                        onClick={exportToPDF}
                                        disabled={isExporting}
                                        className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-bold text-zinc-300 transition-all mb-2"
                                    >
                                        {isExporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                                        {isExporting ? 'Exporting...' : 'Export PDF'}
                                    </button>
                                    <SessionBadge session={activeSetup.sessionAlignment} />
                                    <MacroWarning event={activeSetup.macroCollision} isLiteMode={isLiteMode} />
                                </div>
                            </div>

                            <div ref={reportRef} className="space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
                                    <div className="bg-[#1c1c1e] border border-white/5 rounded-2xl p-5"><div className="text-[10px] font-bold text-zinc-500 uppercase mb-2">Target Entry</div><div className="text-2xl font-mono font-bold text-white">{activeSetup.entry.toFixed(5)}</div></div>
                                    <div className="bg-[#1c1c1e] border border-white/5 rounded-2xl p-5"><div className="text-[10px] font-bold text-zinc-500 uppercase mb-2">Invalidation</div><div className="text-2xl font-mono font-bold text-rose-400">{activeSetup.stopLoss.toFixed(5)}</div></div>
                                    <div className="bg-[#1c1c1e] border border-white/5 rounded-2xl p-5"><div className="text-[10px] font-bold text-zinc-500 uppercase mb-2">Objective</div><div className="text-2xl font-mono font-bold text-emerald-400">{activeSetup.takeProfit.toFixed(5)}</div></div>
                                </div>

                                <TradeLevelsViz entry={activeSetup.entry} sl={activeSetup.stopLoss} tp={activeSetup.takeProfit} current={activeSetup.currentPrice} isLiteMode={isLiteMode} />

                                <div className="h-8"></div>

                                {/* LAYER 16: EXECUTION LOGIC BRIEFING */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    <div className="lg:col-span-2 space-y-6">
                                        <div className="bg-emerald-500/[0.03] border border-emerald-500/20 rounded-3xl p-8">
                                            <div className="flex items-center gap-3 mb-6"><Terminal size={18} className="text-emerald-400" /><h3 className="text-sm font-black text-white uppercase tracking-widest">Tactical Execution Logic (Layer 18)</h3></div>
                                            <div className="space-y-6">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-2"><Play size={12} className="text-emerald-500" fill="currentColor" /><span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">TACTICAL TRIGGER</span></div>
                                                    <p className="text-lg text-zinc-200 font-medium leading-relaxed">"{activeSetup.executionLogic.trigger}"</p>
                                                </div>
                                                
                                                {/* CHECKLIST */}
                                                <div className="bg-[#0f172a]/40 border border-indigo-500/20 rounded-xl overflow-hidden shadow-2xl relative group/hud">
                                                    <div className="bg-indigo-500/10 px-4 py-3 border-b border-indigo-500/20 flex justify-between items-center backdrop-blur-sm relative z-10">
                                                        <div className="flex items-center gap-2">
                                                            <CheckSquare size={14} className="text-indigo-400" />
                                                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Pre-Flight Systems</span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <div className={`w-1.5 h-1.5 rounded-full ${checkedItems.size === (activeSetup.tacticalChecklist?.length || 0) ? 'bg-emerald-500' : `bg-indigo-400 ${!isLiteMode ? 'animate-pulse' : ''}`}`}></div>
                                                            <div className={`text-[9px] font-bold px-2 py-0.5 rounded border ${checkedItems.size === (activeSetup.tacticalChecklist?.length || 0) ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-300/70 border-indigo-500/20'}`}>
                                                                {checkedItems.size === (activeSetup.tacticalChecklist?.length || 0) ? 'ALL SYSTEMS GO' : 'MANUAL CONFIRMATION'}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="p-4 grid gap-3 relative z-10">
                                                        {(activeSetup.tacticalChecklist || []).map((item, i) => {
                                                            const isChecked = checkedItems.has(i);
                                                            return (
                                                                <div 
                                                                    key={i} 
                                                                    onClick={() => toggleCheck(i)}
                                                                    className={`flex items-start gap-3 p-3 rounded-lg border transition-all duration-300 group cursor-pointer animate-in slide-in-from-bottom-2 fade-in fill-mode-forwards ${isChecked ? 'bg-emerald-500/5 border-emerald-500/30 hover:bg-emerald-500/10' : 'bg-black/40 border-white/5 hover:border-indigo-500/30 hover:bg-indigo-500/5'}`}
                                                                    style={{ animationDelay: `${i * 100}ms` }}
                                                                >
                                                                    <div className="min-w-[1.25rem] h-5 flex items-center justify-center mt-0.5">
                                                                        <div className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-all ${isChecked ? 'bg-emerald-500 border-emerald-500 shadow-[0_0_10px_#10b981]' : 'border-zinc-600/50 bg-black group-hover:border-indigo-400'}`}>
                                                                            {isChecked && <Check size={10} className="text-black" strokeWidth={4} />}
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex-1">
                                                                        <div className="flex justify-between items-start">
                                                                            <div className={`text-[10px] font-bold uppercase tracking-wider mb-0.5 transition-colors ${isChecked ? 'text-emerald-400' : 'text-zinc-500 group-hover:text-indigo-300'}`}>Checkpoint 0{i + 1}</div>
                                                                            <div className={`text-[9px] font-bold px-1.5 py-0.5 rounded border transition-colors ${isChecked ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-white/5 text-zinc-600 border-white/5 group-hover:border-indigo-500/20 group-hover:text-indigo-400'}`}>
                                                                                {isChecked ? 'CONFIRMED' : 'PENDING'}
                                                                            </div>
                                                                        </div>
                                                                        <div className={`text-sm font-medium leading-snug transition-colors ${isChecked ? 'text-zinc-400 line-through decoration-emerald-500/50' : 'text-zinc-300 group-hover:text-white'}`}>{item}</div>
                                                                    </div>
                                                                </div>
  );

                                                        })}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="h-px bg-white/5 w-full my-4"></div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-2"><AlertCircle size={12} className="text-rose-500" /><span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">LOGIC CANCEL</span></div>
                                                    <p className="text-sm text-zinc-300 italic leading-relaxed">{activeSetup.executionLogic.invalidation}</p>
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2 mb-2"><ListChecks size={12} className="text-indigo-500" /><span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">TRADE MANAGEMENT</span></div>
                                                    <p className="text-sm text-zinc-300 leading-relaxed">{activeSetup.executionLogic.management}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-8">
                                        <div className="flex items-center gap-3 mb-4"><Activity size={18} className="text-indigo-400" /><h3 className="text-sm font-bold text-white uppercase tracking-widest">18-Layer Forensic Rationale</h3></div>
                                        <p className="text-sm text-zinc-300 leading-relaxed font-medium">"{activeSetup.aiOverview}"</p>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div className="bg-gradient-to-br from-rose-950/20 to-black border border-rose-500/20 rounded-3xl p-6">
                                        <div className="flex items-center gap-2 mb-4 text-rose-500"><Sword size={18} /><h3 className="text-xs font-bold uppercase tracking-widest">Layer 15: Defense</h3></div>
                                        <p className="text-sm text-rose-200/80 italic mb-4">"{activeSetup.redTeam.defense}"</p>
                                    </div>
                                </div>
                            </div>
                            
                            {/* ACTION BUTTONS (Outside PDF Export) */}
                            <div className="mt-8 space-y-6">
                                {/* LOT SIZE SELECTOR */}
                                <div className="bg-white/5 rounded-2xl p-4 border border-white/5 max-w-sm ml-auto">
                                    <div className="text-[10px] font-bold text-zinc-500 uppercase mb-2">Execution Size (Lots)</div>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        value={lotSize} 
                                        onChange={(e) => setLotSize(parseFloat(e.target.value))}
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white font-mono font-bold text-lg outline-none focus:border-white/20" 
                                    />
                                </div>

                                <div className="space-y-3 max-w-sm ml-auto">
                                    {activeSetup.urgency === 'Immediate' && (
                                        <button 
                                            onClick={() => handleSave(activeSetup, true)} 
                                            className={`w-full py-5 bg-gradient-to-r from-red-600 to-rose-600 text-white font-black text-sm uppercase tracking-widest rounded-2xl shadow-[0_0_30px_rgba(225,29,72,0.4)] transition-all flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 ${!isLiteMode ? 'animate-pulse' : ''}`}
                                        >
                                            <Zap size={18} className="fill-current" /> FLASH EXECUTE
                                        </button>
                                    )}
                                    <button 
                                        onClick={() => handleSave(activeSetup, false)} 
                                        disabled={isSaved}
                                        className={`w-full py-5 font-black text-sm uppercase tracking-widest rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 ${
                                            isSaved ? 'bg-emerald-500 text-black cursor-default' : 
                                            activeSetup.urgency === 'Immediate' ? 'bg-white/10 hover:bg-white/20 text-zinc-300 border border-white/10' : 'bg-white hover:bg-zinc-200 text-black'
                                        }`}
                                    >
                                        {isSaved ? <Check size={18} /> : <Copy size={18} />}
                                        {isSaved ? 'Saved to Journal' : 'Add to Journal'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
});
