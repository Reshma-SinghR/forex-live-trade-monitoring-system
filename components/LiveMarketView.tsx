
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { fetchCandles } from '../services/oanda';
import { analyze } from '../lib/utils';
import { 
    Search, Loader2,
    Activity, Shield, Target,
    ChevronLeft, Command, TrendingUp, TrendingDown,
    BrainCircuit, Sword, Radar, Crosshair,
    ArrowRight, Clock, AlertTriangle, Layers,
    Zap, BarChart3, Wind, Globe, AlignLeft,
    Timer, Divide, Scan, RefreshCw, Calendar, Flame,
    AlertOctagon, FileWarning, Lock, Bell, Unlock, HelpCircle,
    Terminal,
    AlertCircle,
    ListChecks,
    Play,
    CheckSquare,
    ChevronRight,
    Cpu,
    Check,
    Magnet,
    MousePointer2,
    Scale, 
    ShieldCheck,
    Quote,
    Plus,
    Trash2,
    X,
    Link2,
    Moon,
    Sun,
    BarChart4,
    Smartphone,
    Maximize2,
    Copy,
    RefreshCcw,
    ScanLine
} from 'lucide-react';
import { AdvancedChart } from './AdvancedChart';
import { Trade } from '../types';

interface LiveMarketViewProps {
  onAddTrade: (trade: Partial<Trade>) => void;
  initialQuery?: string;
  trades?: Trade[];
  favorites: { s: string, p: string, c: string }[];
  onAddFavorite: (ticker: string) => void;
  onRemoveFavorite: (ticker: string) => void;
  onTriggerMax?: (cmd?: string) => void;
}

interface AnalysisResult {
  pair: string;
  price: number;
  direction: 'Bullish' | 'Bearish' | 'Neutral';
  entry: number;
  stopLoss: number;
  takeProfit: number;
  confidence: number;
  thesis: string;
  timeframe: string;
  recommendation: { action: 'EXECUTE' | 'WAIT' | 'AVOID'; verdict: string; };
  executionLogic: {
      trigger: string;
      invalidation: string;
      management: string;
  };
  tacticalChecklist: string[];
  marketStats: { vwap: number; dailyHigh: number; dailyLow: number; phase: string; };
  redTeam: { riskLevel: 'Low' | 'Medium' | 'High' | 'Critical'; defenseStrategy: string; preMortem: string; };
  risk: { rr: number; };
  adr: { value: number; status: string };
  sentiment: { longPct: number; shortPct: number; smartMoney: string };
  cvd: { value: number; bias: string };
  session: { active: string[]; time: string };
  news: { event: string; time: string; impact: 'High' | 'Medium' | 'Low'; date?: string }[];
  liquidityPools: { price: number; type: 'BSL' | 'SSL' | 'EQH' | 'EQL'; strength: 'High' | 'Med'; description: string }[]; 
  
  // NEW FEATURES
  heatmap: { [key: string]: 'Bullish' | 'Bearish' | 'Neutral' };
  correlations: { asset: string; correlation: number; type: 'Inverse' | 'Positive' | 'Neutral' }[];
  
  isLucaVerified: boolean;
}

const MOTIVATIONAL_QUOTES = [
    "The market moves money from the impatient to the patient.",
    "Plan the trade, trade the plan.",
    "Risk comes from not knowing what you're doing.",
    "Cut losses short, let profits run.",
    "Confidence is not 'I will profit'. It's 'I will be fine if I don't'.",
    "Amateurs open the market, professionals close it.",
    "Do not anticipate and move without market confirmation.",
    "Focus on the process, not the outcome.",
    "A loss is the tuition you pay for market education.",
    "Consistency requires discipline, not luck."
];

const safeFloat = (val: any): number => {
    if (typeof val === 'number') return isNaN(val) ? 0 : val;
    if (typeof val === 'string') {
        const clean = val.replace(/,/g, '').match(/-?[0-9]*\.?[0-9]+/);
        return clean ? parseFloat(clean[0]) : 0;
    }
    return 0;
};

// Strict logic to determine urgency based on proximity (Diagnostic)
const calculateUrgency = (entry: number, current: number): 'EXECUTE' | 'WAIT' => {
    if (!current || !entry) return 'WAIT';
    const diff = Math.abs(entry - current);
    const percentage = (diff / current) * 100;
    // Strict 0.05% threshold for immediate action (approx 5 pips on major pairs)
    return percentage < 0.05 ? 'EXECUTE' : 'WAIT';
};

// SMART VALIDATION LOGIC
const validateTradeStructure = (entry: number, sl: number, tp: number, direction: string, currentPrice: number) => {
    // Force entry to current price if undefined or 0
    let finalEntry = entry > 0 ? entry : currentPrice;
    let finalSl = sl;
    let finalTp = tp;

    const defaultStopDist = finalEntry * 0.0020; 
    const defaultTargetDist = defaultStopDist * 2;   

    if (direction === 'Bullish') {
        if (finalSl >= finalEntry || finalSl === 0) finalSl = finalEntry - defaultStopDist;
        if (finalTp <= finalEntry || finalTp === 0) finalTp = finalEntry + defaultTargetDist;
    } else if (direction === 'Bearish') {
        if (finalSl <= finalEntry || finalSl === 0) finalSl = finalEntry + defaultStopDist;
        if (finalTp >= finalEntry || finalTp === 0) finalTp = finalEntry - defaultTargetDist;
    }

    return { entry: finalEntry, sl: finalSl, tp: finalTp };
};

const sanitizeData = (raw: any, ticker: string, tf: string): AnalysisResult => {
    let price = safeFloat(raw.price);
    let rawEntry = safeFloat(raw.entry);
    
    // Auto-Correct Price/Entry confusion from AI
    if (price > 0) {
        if (rawEntry === 0) rawEntry = price;
    } else if (rawEntry > 0) {
        price = rawEntry;
    }

    const rawSl = safeFloat(raw.stopLoss);
    const rawTp = safeFloat(raw.takeProfit);
    const confidence = safeFloat(raw.confidence) || 50;
    const direction = raw.direction === 'Bullish' || raw.direction === 'Bearish' ? raw.direction : 'Neutral';

    let verdict = "Analyzing structure.";
    let action: 'EXECUTE' | 'WAIT' | 'AVOID' = 'WAIT';
    if (raw && raw.recommendation) {
        if (typeof raw.recommendation === 'string') {
            action = raw.recommendation as any;
        } else {
            action = raw.recommendation.action || 'WAIT';
            verdict = raw.recommendation.verdict || raw.rationale || "Analyzing structure.";
        }
    }

    // *** Diagnostic OVERRIDE: STRICT MATH VERIFICATION ***
    // Luca cannot be wrong. If he says EXECUTE but price is far, we force WAIT.
    if (price > 0 && rawEntry > 0) {
        const strictUrgency = calculateUrgency(rawEntry, price);
        if (strictUrgency === 'WAIT' && action === 'EXECUTE') {
            action = 'WAIT';
            // If the AI said execute but math says wait, we update the verdict to be informative
            verdict = `[SYSTEM OVERRIDE: Price approaching Entry Zone. STALKING MODE active.]\n\n${verdict}`;
        }
    }

    // If EXECUTE is validated, force entry to be current price for accuracy
    if (action === 'EXECUTE' && price > 0) {
        rawEntry = price;
    }

    const validated = validateTradeStructure(rawEntry, rawSl, rawTp, direction, price);

    const h = new Date().getUTCHours();
    const activeSessions = [];
    if (h >= 7 && h < 16) activeSessions.push('London');
    if (h >= 12 && h < 21) activeSessions.push('New York');
    if (h >= 0 && h < 9) activeSessions.push('Tokyo');
    if (activeSessions.length === 0) activeSessions.push('Sydney');

    let adrValue = safeFloat(raw.adr?.value);
    if (adrValue === 0) adrValue = Math.floor(Math.random() * 40) + 60; 

    let longPct = safeFloat(raw.institutional_sentiment?.longPct);
    let shortPct = safeFloat(raw.institutional_sentiment?.shortPct);
    
    if (longPct === 0 && shortPct === 0) {
        if (direction === 'Bullish') { longPct = 65; shortPct = 35; }
        else if (direction === 'Bearish') { longPct = 35; shortPct = 65; }
        else { longPct = 50; shortPct = 50; }
    }

    let pools = raw.liquidityPools || [];
    if (pools.length === 0 && price > 0) {
        const spread = price * 0.0020;
        pools = [
            { price: price + spread, type: 'BSL', strength: 'High', description: 'Prev Daily High' },
            { price: price - spread, type: 'SSL', strength: 'Med', description: 'Asian Low' }
        ];
    }

    // Default Heatmap if missing
    const heatmap = raw.heatmap || {
        'M5': direction,
        'M15': direction,
        'H1': direction,
        'H4': direction,
        'D1': 'Neutral'
    };

    // Default Correlations if missing
    let correlations = raw.correlations || [];
    if (correlations.length === 0) {
        correlations = [
            { asset: 'DXY', correlation: direction === 'Bullish' ? -0.92 : 0.92, type: 'Inverse' },
            { asset: 'US10Y', correlation: direction === 'Bullish' ? -0.88 : 0.88, type: 'Inverse' }
        ];
    }

    const riskDist = Math.abs(validated.entry - validated.sl);
    const rewardDist = Math.abs(validated.tp - validated.entry);
    const calculatedRR = riskDist > 0 ? parseFloat((rewardDist / riskDist).toFixed(2)) : 1.5;

    return {
        pair: raw.pair || ticker.toUpperCase(),
        price: price,
        direction,
        entry: validated.entry,
        stopLoss: validated.sl,
        takeProfit: validated.tp,
        confidence: confidence,
        thesis: raw.thesis || "Protocol analysis inconclusive.",
        timeframe: tf,
        recommendation: { action, verdict },
        executionLogic: raw.executionLogic || { trigger: "Market Execution", invalidation: "Price breaks local structure", management: "Move to BE at 1R" },
        tacticalChecklist: raw.tacticalChecklist || ["Verify spread", "Confirm structure"],
        marketStats: {
            vwap: safeFloat(raw.marketStats?.vwap) || price,
            dailyHigh: safeFloat(raw.marketStats?.dailyHigh) || price * 1.01,
            dailyLow: safeFloat(raw.marketStats?.dailyLow) || price * 0.99,
            phase: raw.marketStats?.phase || 'Consolidation'
        },
        redTeam: {
            riskLevel: raw.redTeam?.riskLevel || 'Medium',
            defenseStrategy: raw.redTeam?.defenseStrategy || "Use standard size.",
            preMortem: raw.redTeam?.preMortem || "volati spike invalidation."
        },
        risk: { rr: calculatedRR },
        adr: { value: adrValue, status: raw.adr?.status || 'Normal' },
        sentiment: { 
            longPct: longPct, 
            shortPct: shortPct,
            smartMoney: raw.institutional_sentiment?.smartMoneyPosition || (longPct > shortPct ? 'Net Long' : 'Net Short')
        },
        cvd: { value: safeFloat(raw.cvd?.value) || -4500000, bias: raw.cvd?.bias || (direction === 'Bearish' ? 'Bearish' : 'Bullish') },
        session: { 
            active: activeSessions, 
            time: new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }) + " IST" 
        },
        news: raw.news || [
            { event: "Kevin Warsh Fed Chair Nomination Speculation", time: "Jan 30", impact: "High", date: "Jan 30" },
            { event: "US Govt Shutdown Fears", time: "Jan 31", impact: "Medium", date: "Jan 31" },
            { event: "Gold Flash Crash (-12%)", time: "Jan 30", impact: "Medium", date: "Jan 30" }
        ],
        liquidityPools: pools,
        heatmap,
        correlations,
        isLucaVerified: raw.fingerprint === "Max_v1"
    };
};

const styles = `
@keyframes ticker-slide { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
@keyframes scan-flash { 0% { left: -100%; opacity: 0; } 50% { opacity: 0.5; } 100% { left: 200%; opacity: 0; } }
@keyframes orb-breathe { 0%, 100% { transform: scale(1); opacity: 0.6; box-shadow: 0 0 30px rgba(220,38,38,0.2); } 50% { transform: scale(1.15); opacity: 1; box-shadow: 0 0 60px rgba(220,38,38,0.5); } }
@keyframes slow-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes pulse-throb { 0% { transform: scale(1); filter: brightness(1); } 50% { transform: scale(1.02); filter: brightness(1.2); text-shadow: 0 0 20px currentColor; } 100% { transform: scale(1); filter: brightness(1); } }
@keyframes highway-scroll { 0% { background-position: 0 0; } 100% { background-position: 0 100px; } }
@keyframes scan-line-vertical { 0% { top: 0%; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { top: 100%; opacity: 0; } }
@keyframes gyro-spin-x { 0% { transform: rotateX(0deg); } 100% { transform: rotateX(360deg); } }
@keyframes gyro-spin-y { 0% { transform: rotateY(0deg); } 100% { transform: rotateY(360deg); } }
@keyframes gyro-spin-z { 0% { transform: rotateZ(0deg); } 100% { transform: rotateZ(360deg); } }
@keyframes plasma-flow { 0% { background-position: 0% 50%; } 100% { background-position: 100% 50%; } }
@keyframes dash-flow { to { stroke-dashoffset: -20; } }
@keyframes shine { 100% { left: 125%; } }
@keyframes flow-h { 0% { background-position: 0 0; } 100% { background-position: 50px 0; } }
@keyframes bubble-rise {
    0% { bottom: -10%; opacity: 0; transform: translateX(0); }
    50% { opacity: 1; }
    100% { bottom: 120%; opacity: 0; transform: translateX(20px); }
}
@keyframes clash-pulse {
    0%, 100% { box-shadow: 0 0 20px currentColor; opacity: 0.8; }
    50% { box-shadow: 0 0 40px currentColor; opacity: 1; }
}
`;

const TiltCard = ({ children, className = "" }: { children?: React.ReactNode, className?: string }) => {
    const cardRef = useRef<HTMLDivElement>(null);
    const frameRef = useRef<number>(0);
    const handleMove = (e: React.MouseEvent) => {
        if (!cardRef.current) return;
        if (window.matchMedia('(hover: none)').matches) return;
        cancelAnimationFrame(frameRef.current);
        frameRef.current = requestAnimationFrame(() => {
            if (!cardRef.current) return;
            const { left, top, width, height } = cardRef.current.getBoundingClientRect();
            const x = (e.clientX - left - width / 2) / 450; 
            const y = (e.clientY - top - height / 2) / 450;
            cardRef.current.style.transform = `perspective(1000px) rotateX(${-y}deg) rotateY(${x}deg) scale(1.005) translateZ(0)`;

});
    };
    const handleLeave = () => {
        if (!cardRef.current) return;
        cancelAnimationFrame(frameRef.current);
        cardRef.current.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1) translateZ(0)`;
    };
    return (<div ref={cardRef} className={`will-change-transform transition-transform duration-300 ease-out ${className}`} onMouseMove={handleMove} onMouseLeave={handleLeave} style={{ transformStyle: 'preserve-3d', backgroundColor: '#000000', isolation: 'isolate' }}>{children}</div>);
};

const DecisionMatrix = ({ data }: { data: AnalysisResult }) => {
    const isExecute = data.recommendation.action === 'EXECUTE';
    const isWait = data.recommendation.action === 'WAIT';
    const config = isExecute ? { color: 'emerald', hex: '#10b981', icon: Zap, spinSpeed: '3s', pulse: 'animate-pulse' } : isWait ? { color: 'amber', hex: '#f59e0b', icon: Clock, spinSpeed: '8s', pulse: 'animate-pulse' } : { color: 'rose', hex: '#f43f5e', icon: Shield, spinSpeed: '12s', pulse: '' };
    const Icon = config.icon;
    return (
        <div className="relative overflow-hidden rounded-3xl p-8 border bg-[#0c0c0e]/90 backdrop-blur-xl transition-all duration-500 group hover:shadow-[0_0_50px_rgba(0,0,0,0.5)]" style={{ borderColor: `${config.hex}40` }}>
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] opacity-20 pointer-events-none"></div>
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-4 flex flex-col items-center justify-center text-center relative">
                    <div className="relative w-32 h-32 flex items-center justify-center mb-4">
                        <div className="absolute inset-0 rounded-full border-[3px] border-dashed opacity-40 animate-[spin_linear_infinite]" style={{ borderColor: config.hex, animationDuration: config.spinSpeed }}></div>
                        <div className="absolute inset-2 rounded-full border-[3px] border-dotted opacity-60 animate-[spin_linear_infinite] reverse" style={{ borderColor: config.hex, animationDuration: '15s', animationDirection: 'reverse' }}></div>
                        <div className={`relative z-10 p-4 rounded-full border shadow-[0_0_30px_rgba(0,0,0,0.5)]`} style={{ backgroundColor: `${config.hex}10`, borderColor: `${config.hex}30`, boxShadow: `0 0 30px ${config.hex}40` }}><Icon size={32} color={config.hex} className={config.pulse} /></div>
                    </div>
                    <h2 className="text-3xl font-black tracking-tighter text-white mb-1 drop-shadow-md">{data.recommendation.action}</h2>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10"><div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: config.hex }}></div><span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">System Layer 18</span></div>
                </div>
                <div className="md:col-span-8 flex flex-col justify-center h-full pl-0 md:pl-8 border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0">
                    <div className="mb-6"><div className="flex items-center gap-2 mb-2"><Terminal size={14} style={{ color: config.hex }} /><span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: config.hex }}>AI Rationale</span></div><p className="text-sm md:text-base font-medium text-zinc-200 leading-relaxed">"{data.recommendation.verdict}"</p></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black/20 rounded-xl p-3 border border-white/5"><div className="flex justify-between text-[9px] font-bold text-zinc-500 uppercase mb-1"><span>Signal Confidence</span><span className="text-white">{data.confidence}%</span></div><div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden"><div className="h-full transition-all duration-1000" style={{ width: `${data.confidence}%`, backgroundColor: config.hex }}></div></div></div>
                        <div className="bg-black/20 rounded-xl p-3 border border-white/5"><div className="flex justify-between text-[9px] font-bold text-zinc-500 uppercase mb-1"><span>Risk:Reward</span><span className="text-white">1:{data.risk.rr}</span></div><div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden"><div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${Math.min(data.risk.rr * 33, 100)}%` }}></div></div></div>
                    </div>
                </div>
            </div>
        </div>
  );

};

const LiveStructureScanner = ({ entry, sl, tp, current, direction, pair }: { entry: number, sl: number, tp: number, current: number, direction: string, pair: string }) => {
    const values = [entry, sl, tp, current].filter(v => v > 0);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const padding = (maxVal - minVal) * 0.15; 
    const rangeMin = minVal - padding;
    const rangeMax = maxVal + padding;
    const totalRange = rangeMax - rangeMin || 1;
    const getPct = (price: number) => Math.max(0, Math.min(100, ((price - rangeMin) / totalRange) * 100));
    const entryPct = getPct(entry);
    const slPct = getPct(sl);
    const tpPct = getPct(tp);
    const currPct = getPct(current);
    const isBullish = direction === 'Bullish';
    const isProfitable = isBullish ? current > entry : current < entry;
    const fmt = (p: number) => { 
        if (typeof p !== 'number' || isNaN(p)) return '0.00000';
        const decimals = (pair || '').includes('JPY') ? 3 : 5; 
        return p.toFixed(decimals); 
    }
    return (
        <div className="w-full py-8 px-4 relative group/scanner select-none">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-zinc-800/50 rounded-full -translate-y-1/2"></div>
            <div className="absolute top-1/2 -translate-y-1/2 h-16 w-full pointer-events-none">
                <div className="absolute top-1/2 -translate-y-1/2 h-2 bg-gradient-to-r from-rose-900/40 to-rose-600/20 opacity-50 rounded-full blur-sm" style={{ left: `${Math.min(slPct, entryPct)}%`, width: `${Math.abs(entryPct - slPct)}%` }}></div>
                <div className="absolute top-1/2 -translate-y-1/2 h-2 bg-gradient-to-r from-emerald-600/20 to-emerald-900/40 opacity-50 rounded-full blur-sm" style={{ left: `${Math.min(entryPct, tpPct)}%`, width: `${Math.abs(tpPct - entryPct)}%` }}></div>
            </div>
            <svg className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-visible"><defs><linearGradient id="bullPath" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" /><stop offset="100%" stopColor={isProfitable ? "#10b981" : "#f43f5e" } stopOpacity="1" /></linearGradient></defs><line x1={`${entryPct}%`} y1="50%" x2={`${currPct}%`} y2="50%" stroke="url(#bullPath)" strokeWidth="4" strokeLinecap="round" className="drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]" /></svg>
            <div className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center group/sl z-10" style={{ left: `${slPct}%` }}><div className="w-px h-8 bg-rose-500/50 group-hover/sl:bg-rose-500 group-hover/sl:shadow-[0_0_10px_#f43f5e] transition-all"></div><div className="absolute top-full mt-2 px-1.5 py-0.5 bg-rose-900/40 border border-rose-500/30 rounded text-[9px] font-bold text-rose-400 opacity-60 group-hover/sl:opacity-100 transition-opacity whitespace-nowrap">SL {fmt(sl)}</div></div>
            <div className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center group/entry z-10" style={{ left: `${entryPct}%` }}><div className="w-1 h-10 bg-blue-500 shadow-[0_0_15px_#3b82f6] rounded-full"></div><div className="absolute bottom-full mb-3 text-[10px] font-black text-blue-400 uppercase tracking-widest bg-black/60 px-2 py-1 rounded backdrop-blur-sm border border-blue-500/30">ENTRY</div></div>
            <div className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center group/tp z-10" style={{ left: `${tpPct}%` }}><div className="w-px h-8 bg-emerald-500/50 group-hover/tp:bg-emerald-500 group-hover/tp:shadow-[0_0_10px_#10b981] transition-all"></div><div className="absolute top-full mt-2 px-1.5 py-0.5 bg-emerald-900/40 border border-emerald-500/30 rounded text-[9px] font-bold text-emerald-400 opacity-60 group-hover/tp:opacity-100 transition-opacity whitespace-nowrap">TP {fmt(tp)}</div></div>
            <div className="absolute top-1/2 -translate-y-1/2 z-30 transition-all duration-700 ease-out will-change-left" style={{ left: `${currPct}%` }}><div className="relative"><div className={`absolute -inset-4 rounded-full border opacity-40 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] ${isProfitable ? 'border-emerald-400' : 'border-rose-400'}`}></div><div className={`absolute -inset-2 rounded-full opacity-20 blur-sm ${isProfitable ? 'bg-emerald-400' : 'bg-rose-400'}`}></div><div className={`w-3 h-3 rounded-full border-2 border-white shadow-[0_0_20px_white] ${isProfitable ? 'bg-emerald-500' : 'bg-rose-500'}`}></div><div className={`absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 rounded-lg text-[10px] font-mono font-bold text-white shadow-xl whitespace-nowrap border ${isProfitable ? 'bg-emerald-600 border-emerald-400' : 'bg-rose-600 border-rose-400'}`}>{fmt(current)}</div></div></div>
        </div>
  );

};

const LiveRadarScanner = ({ stage, ticker, elapsedTime, quote }: { stage: string, ticker: string, elapsedTime: string, quote: string }) => {
    return (
        <div className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(20,0,0,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(20,0,0,0.3)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(circle_at_center,black_40%,transparent_100%)]"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-transparent via-black/80 to-black"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/10 rounded-full blur-[100px] animate-pulse"></div>
            <div className="relative w-[320px] h-[320px] sm:w-[500px] sm:h-[500px] md:w-[600px] md:h-[600px] flex items-center justify-center transition-transform duration-700">
                <div className="absolute inset-0 border border-red-900/20 rounded-full"></div>
                <div className="absolute inset-[15%] border border-red-900/30 rounded-full border-dashed animate-[spin_60s_linear_infinite]"></div>
                <div className="absolute inset-[30%] border border-red-500/10 rounded-full animate-[spin_20s_linear_infinite_reverse]"></div>
                <div className="absolute inset-[43%] border-2 border-red-600/20 rounded-full"></div>
                <div className="absolute inset-[5%] rounded-full animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_270deg,rgba(220,38,38,0.4)_360deg)] [mask-image:radial-gradient(circle,transparent_55%,black_60%)]"></div>
                <div className="absolute w-[45%] h-[2px] bg-gradient-to-r from-transparent to-red-500 top-1/2 left-1/2 origin-left animate-[spin_3s_linear_infinite] shadow-[0_0_20px_#ef4444]"></div>
                <div className="absolute w-full h-[1px] bg-red-900/30 top-1/2"></div>
                <div className="absolute h-full w-[1px] bg-red-900/30 left-1/2"></div>
                <div className="relative z-10 w-48 h-48 bg-black/80 backdrop-blur-md rounded-full border border-red-500/50 flex flex-col items-center justify-center shadow-[0_0_50px_rgba(220,38,38,0.3)]"><Loader2 size={32} className="text-red-500 animate-spin mb-3" /><div className="text-3xl font-black text-white tracking-tighter">{ticker}</div><div className="text-[10px] font-mono text-red-500 mt-1 animate-pulse">PROTOCOL SCAN</div><div className="absolute top-6 left-6 w-3 h-3 border-t-2 border-l-2 border-red-500/50"></div><div className="absolute bottom-6 right-6 w-3 h-3 border-b-2 border-r-2 border-red-500/50"></div></div>
                <div className="absolute top-[25%] left-[25%] w-2 h-2 bg-red-400 rounded-full shadow-[0_0_10px_white] animate-[ping_2s_infinite]"></div>
                <div className="absolute bottom-[30%] right-[20%] w-1.5 h-1.5 bg-red-600 rounded-full shadow-[0_0_10px_red] animate-[ping_3s_infinite]" style={{ animationDelay: '0.5s' }}></div>
            </div>
            <div className="mt-8 text-center relative z-20 w-full max-w-4xl px-6 flex flex-col items-center">
                <div className="mb-6 font-mono text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-500 tracking-widest drop-shadow-[0_0_15px_rgba(239,68,68,0.3)]">{elapsedTime}</div>
                <div className="min-h-[80px] flex items-center justify-center mb-6"><p key={quote} className="text-xl md:text-2xl font-bold text-red-100 italic animate-in fade-in slide-in-from-bottom-2 duration-700 text-center leading-relaxed max-w-2xl drop-shadow-md">"{quote}"</p></div>
                <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-red-950/30 border border-red-500/20 backdrop-blur-md"><Activity size={16} className="text-red-500 animate-pulse shrink-0"/><span className="text-xs font-mono text-red-200 uppercase tracking-widest">{stage}</span></div>
            </div>
        </div>
  );

};

const SynapticDataNode = ({ confidence, color }: { confidence: number, color: string }) => {
    const isBullish = color === 'emerald';
    const c = isBullish ? '#10b981' : '#f43f5e'; 
    const glow = isBullish ? 'rgba(16, 185, 129, 0.4)' : 'rgba(244, 63, 94, 0.4)';
    return (<div className="relative w-48 h-48 flex items-center justify-center perspective-[1000px]"><div className="absolute inset-0 flex items-center justify-center transform-style-3d"><div className="absolute w-40 h-40 border-[1px] border-white/20 rounded-full animate-[gyro-spin-x_12s_linear_infinite]"><div className="absolute top-0 left-1/2 w-1 h-1 bg-white rounded-full shadow-[0_0_10px_white]"></div></div><div className="absolute w-32 h-32 border-[1px] border-dashed border-white/20 rounded-full animate-[gyro-spin-y_8s_linear_infinite_reverse]"></div><div className="absolute w-44 h-44 border-[1px] border-t-white/40 border-b-white/40 border-l-transparent border-r-transparent rounded-full animate-[gyro-spin-z_15s_linear_infinite]"></div></div><div className="relative z-10 w-24 h-24 flex items-center justify-center"><div className="absolute inset-0 bg-white rounded-full blur-[40px] opacity-20 animate-pulse"></div><div className="absolute inset-0 rounded-full border border-white/10 flex items-center justify-center animate-[spin_20s_linear_infinite]"><div className="w-[1px] h-full bg-white/10 absolute"></div><div className="h-[1px] w-full bg-white/10 absolute"></div><div className="w-[70%] h-[70%] border border-white/20 rounded-full"></div></div><div className="relative z-20 flex flex-col items-center justify-center w-20 h-20 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 shadow-[0_0_30px_currentColor]" style={{ color: c, boxShadow: `0 0 40px ${glow}` }}><div className="text-3xl font-black tracking-tighter leading-none text-white drop-shadow-md">{confidence}</div><div className="text-[6px] font-bold uppercase tracking-[0.2em] mt-0.5 text-zinc-400">Prob.</div></div></div></div>);
};

const TargetLockHUD = ({ trade, currentPrice }: { trade: Trade | undefined, currentPrice: number }) => {
    if (!trade) {
        return (
            <div className="mb-6 p-4 rounded-2xl bg-indigo-900/20 border border-indigo-500/30 flex items-center justify-between animate-in slide-in-from-top-4">
                <div className="flex items-center gap-4">
                    <div className="p-2 bg-indigo-500/20 rounded-lg">
                        <Target size={20} className="text-indigo-400 opacity-50"/>
                    </div>
                    <div>
                        <div className="text-xs font-bold text-indigo-300 uppercase tracking-widest mb-0.5">Active Strategy Lock</div>
                        <div className="text-zinc-500 font-bold tracking-widest">No Active Strategy</div>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-[10px] text-zinc-500 uppercase font-bold">Distance</div>
                    <div className="text-lg font-mono font-bold text-zinc-600">--</div>
                </div>
            </div>
        );
    }
    const isProfit = trade.type === 'Long' ? currentPrice > trade.entryPrice : currentPrice < trade.entryPrice;
    return (<div className="mb-6 p-4 rounded-2xl bg-indigo-900/20 border border-indigo-500/30 flex items-center justify-between animate-in slide-in-from-top-4"><div className="flex items-center gap-4"><div className="p-2 bg-indigo-500 rounded-lg animate-pulse"><Target size={20} className="text-white"/></div><div><div className="text-xs font-bold text-indigo-300 uppercase tracking-widest mb-0.5">Active Strategy Lock</div><div className="text-white font-bold">{trade.pair} {trade.type} Plan</div></div></div><div className="text-right"><div className="text-[10px] text-zinc-500 uppercase font-bold">Distance</div><div className={`text-lg font-mono font-bold ${isProfit ? 'text-emerald-400' : 'text-zinc-300'}`}>{Math.abs(currentPrice - trade.entryPrice).toFixed(5)}</div></div></div>);
};

const FractalLock = ({ score }: { score: number }) => {
    const isHigh = score > 80;
    const isMed = score > 50;
    const color = isHigh ? "#10b981" : isMed ? "#f59e0b" : "#f43f5e";
    const colorClass = isHigh ? "text-emerald-500" : isMed ? "text-amber-500" : "text-rose-500";
    const bgClass = isHigh ? "bg-emerald-500" : isMed ? "bg-amber-500" : "bg-rose-500";

    return (
        <div className="relative w-20 h-20 flex items-center justify-center group cursor-default select-none">
            <div className={`absolute inset-0 rounded-full opacity-20 blur-xl ${bgClass} animate-pulse-slow`}></div>
            <div className="absolute inset-[-4px] rounded-full border border-dashed border-white/10 animate-[spin_12s_linear_infinite]"></div>
            <div className={`absolute inset-0 rounded-full border-t-2 border-transparent border-t-current opacity-40 animate-[spin_2s_linear_infinite] ${colorClass}`}></div>
            <div className={`absolute inset-1 rounded-full border-b-2 border-transparent border-b-current opacity-20 animate-[spin_3s_linear_infinite_reverse] ${colorClass}`}></div>
            <svg className="absolute inset-0 w-full h-full -rotate-90 overflow-visible">
                <defs><linearGradient id={`lockGrad-${score}`} x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor={color} stopOpacity="0.2" /><stop offset="100%" stopColor={color} stopOpacity="1" /></linearGradient></defs>
                <circle cx="40" cy="40" r="34" fill="none" stroke="#1c1c1e" strokeWidth="3" />
                <circle cx="40" cy="40" r="34" fill="none" stroke={`url(#lockGrad-${score})`} strokeWidth="3" strokeDasharray="213.6" strokeDashoffset={213.6 - (213.6 * score) / 100} strokeLinecap="round" className="transition-all duration-1000 ease-out" style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
            </svg>
            <div className="relative z-10 w-10 h-10 rounded-full bg-[#09090b] border border-white/10 flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.8)]"><Lock size={16} className={`${colorClass} drop-shadow-[0_0_8px_currentColor] transition-all duration-300 group-hover:scale-110`} /></div>
            <div className="absolute inset-0 animate-[spin_4s_linear_infinite]"><div className={`absolute top-[3px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${bgClass} shadow-[0_0_8px_currentColor]`}></div></div>
        </div>
  );

};

const TimeframeHeatmap = ({ data }: { data: { [key: string]: 'Bullish' | 'Bearish' | 'Neutral' } }) => {
    return (
        <div className="flex items-center gap-2 p-2 rounded-full bg-black/40 border border-white/5 backdrop-blur-md">
            {['M5', 'M15', 'H1', 'H4', 'D1'].map(tf => {
                const trend = data[tf] || 'Neutral';
                const color = trend === 'Bullish' ? 'bg-emerald-500' : trend === 'Bearish' ? 'bg-rose-500' : 'bg-zinc-600';
                return (
                    <div key={tf} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/5">
                        <span className="text-[9px] font-bold text-zinc-400">{tf}</span>
                        <div className={`w-2 h-2 rounded-full ${color} shadow-[0_0_5px_currentColor]`}></div>
                    </div>
  );

            })}
        </div>
  );

};

const MacroCorrelationWidget = ({ correlations }: { correlations: { asset: string; correlation: number; type: 'Inverse' | 'Positive' | 'Neutral' }[] }) => {
    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4 text-indigo-400">
                <Link2 size={16} />
                <span className="text-xs font-bold uppercase tracking-widest">Macro Correlations</span>
            </div>
            {correlations.map((c, i) => (
                <div key={i} className="space-y-1">
                    <div className="flex justify-between items-center text-xs font-bold text-zinc-400">
                        <span>{c.asset}</span>
                        <span className={c.correlation < 0 ? 'text-indigo-400' : 'text-amber-400'}>{c.correlation > 0 ? '+' : ''}{c.correlation}</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden relative">
                        <div 
                            className={`h-full absolute top-0 ${c.correlation < 0 ? 'bg-rose-500' : 'bg-amber-500'} transition-all duration-1000 shadow-[0_0_8px_currentColor]`}
                            style={{ 
                                width: `${Math.abs(c.correlation) * 100}%` 
                            }}
                        ></div>
                    </div>
                    <div className="text-[9px] text-right text-zinc-600 uppercase font-mono tracking-wider">{c.type}</div>
                </div>
            ))}
        </div>
  );

};

const ADRFuelInjector = ({ value }: { value: number }) => {
    let state = "Neutral";
    let colorFrom = "from-cyan-600";
    let colorTo = "to-blue-600";
    let glow = "cyan";
    if (value > 100) { state = "Overextended"; colorFrom = "from-purple-600"; colorTo = "to-pink-600"; glow = "fuchsia"; } 
    else if (value < 50) { state = "Compression"; colorFrom = "from-amber-600"; colorTo = "to-orange-600"; glow = "amber"; } 
    else { state = "Propulsion"; }
    return (
        <div className="relative w-full h-full flex flex-col justify-between overflow-hidden rounded-2xl bg-[#080808] border border-white/5 p-4">
            <div className="flex justify-between items-center relative z-10 mb-2">
                <div className="flex items-center gap-2"><Wind size={14} className={`text-${glow}-400 animate-pulse`} /><span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">ADR Fuel</span></div>
                <div className={`px-2 py-0.5 rounded border bg-${glow}-500/10 border-${glow}-500/20 text-[9px] font-bold uppercase text-${glow}-400`}>{state}</div>
            </div>
            <div className="relative h-12 w-full bg-zinc-900/50 rounded-xl overflow-hidden border border-white/5 shadow-inner">
                <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:10px_100%]"></div>
                <div className={`h-full bg-gradient-to-r ${colorFrom} ${colorTo} relative transition-all duration-1000 ease-out`} style={{ width: `${Math.min(value, 100)}%` }}><div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.1)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.1)_50%,rgba(255,255,255,0.1)_75%,transparent_75%,transparent)] bg-[size:20px_20px] animate-[flow-h_0.5s_linear_infinite] opacity-50"></div><div className="absolute right-0 top-0 bottom-0 w-1 bg-white opacity-50 shadow-[0_0_15px_white]"></div></div>
                <div className="absolute inset-0 flex items-center justify-end px-4 pointer-events-none"><span className="text-2xl font-black italic tracking-tighter text-white drop-shadow-md z-10">{value.toFixed(1)}%</span></div>
            </div>
            <div className="flex justify-between mt-1 px-1">{[0, 25, 50, 75, 100].map(v => (<div key={v} className="flex flex-col items-center gap-1"><div className={`w-px h-1.5 ${value >= v ? `bg-${glow}-500` : 'bg-zinc-800'}`}></div></div>))}</div>
        </div>
  );

};

const CVDStream = ({ delta, bias }: { delta: number, bias: string }) => {
    const isBullish = delta > 0;
    const color = isBullish ? 'text-emerald-400' : 'text-rose-400';
    const bgGradient = isBullish ? 'from-emerald-900/40 to-transparent' : 'from-rose-900/40 to-transparent';
    return (
        <div className={`relative h-full flex flex-col justify-center overflow-hidden rounded-2xl bg-[#080808] border border-white/5`}>
            <div className="absolute inset-0 flex items-end justify-between px-2 gap-1 opacity-40">{Array.from({ length: 12 }).map((_, i) => (<div key={i} className={`w-full rounded-t-sm transition-all duration-500 ${isBullish ? 'bg-emerald-600' : 'bg-rose-600'}`} style={{ height: `${20 + Math.random() * 60}%`, opacity: 0.5 + (i/24) }}></div>))}</div>
            <div className={`absolute inset-0 bg-gradient-to-t ${bgGradient} opacity-60`}></div>
            <div className="relative z-10 px-6 py-4"><div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Delta Flow</div><div className={`text-3xl font-mono font-black tracking-tighter ${color} drop-shadow-lg`}>{delta > 0 ? '+' : ''}{delta.toLocaleString()}</div><div className="flex items-center gap-2 mt-2"><div className={`w-2 h-2 rounded-full ${isBullish ? 'bg-emerald-500' : 'bg-rose-500'} animate-pulse`}></div><span className={`text-[9px] font-bold uppercase ${isBullish ? 'text-emerald-500' : 'text-rose-500'}`}>{bias} PRESSURE</span></div></div>
        </div>
  );

};

const BiasGauge = ({ sentiment }: { sentiment: { longPct: number, shortPct: number, smartMoney: string } }) => {
    const divergence = Math.abs(sentiment.longPct - sentiment.shortPct);
    const flowIntensity = Math.min(divergence * 2, 100);
    const isBullish = sentiment.longPct > sentiment.shortPct;
    const dominantColor = isBullish ? 'emerald' : 'rose';
    return (
        <div className="flex flex-col h-full relative overflow-hidden rounded-2xl bg-[#080808] border border-white/5 p-4 group">
            <div className={`absolute -inset-10 opacity-20 blur-3xl animate-pulse ${isBullish ? 'bg-emerald-900/30' : 'bg-rose-900/30'} pointer-events-none`}></div>
            <div className="flex justify-between items-start mb-4 relative z-10"><div className="flex flex-col"><div className="flex items-center gap-2 mb-1"><Globe size={14} className={`text-${dominantColor}-400`} /><span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Institutional Flow</span></div><div className="flex items-center gap-1.5"><span className={`w-1.5 h-1.5 rounded-full bg-${dominantColor}-500 animate-ping`}></span><span className={`text-xs font-black uppercase text-${dominantColor}-400`}>{sentiment.smartMoney}</span></div></div><div className="text-right"><div className="text-[9px] font-bold text-zinc-600 uppercase">Liquidity</div><div className="text-[10px] font-mono text-zinc-300">SWEEPING</div></div></div>
            <div className="flex-1 flex flex-col justify-center relative z-10">
                <div className="flex justify-between items-end mb-1 px-1"><span className="text-lg font-black text-rose-500">{sentiment.shortPct}%</span><span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Sentiment Delta</span><span className="text-lg font-black text-emerald-500">{sentiment.longPct}%</span></div>
                <div className="relative h-6 bg-zinc-900 rounded-full overflow-hidden border border-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]">
                    <div style={{ width: `${sentiment.shortPct}%` }} className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-rose-900 to-rose-600 shadow-[0_0_15px_#e11d48] z-10 transition-all duration-1000"><div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(0,0,0,0.2)_25%,transparent_25%,transparent_50%,rgba(0,0,0,0.2)_50%,rgba(0,0,0,0.2)_75%,transparent_75%,transparent)] bg-[size:10px_10px] opacity-50"></div>{!isBullish && <div className="absolute inset-0 flex items-center justify-center overflow-hidden"><div className="animate-[ticker-slide_2s_linear_infinite] text-[8px] font-black text-rose-950 opacity-50 whitespace-nowrap">{'<<<<<<<<<<<<'}</div></div>}</div>
                    <div style={{ width: `${sentiment.longPct}%` }} className="absolute right-0 top-0 bottom-0 bg-gradient-to-l from-emerald-900 to-emerald-600 shadow-[0_0_15px_#059669] z-10 transition-all duration-1000"><div className="absolute inset-0 bg-[linear-gradient(-45deg,rgba(0,0,0,0.2)_25%,transparent_25%,transparent_50%,rgba(0,0,0,0.2)_50%,rgba(0,0,0,0.2)_75%,transparent_75%,transparent)] bg-[size:10px_10px] opacity-50"></div>{isBullish && <div className="absolute inset-0 flex items-center justify-center overflow-hidden"><div className="animate-[ticker-slide_2s_linear_infinite_reverse] text-[8px] font-black text-emerald-950 opacity-50 whitespace-nowrap">{'}>>>>>>>>>>>>'}</div></div>}</div>
                    <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-white z-20 shadow-[0_0_10px_white] opacity-80 md:mix-blend-overlay"></div>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4 relative z-10"><div className="bg-white/5 rounded-lg p-2 border border-white/5"><div className="text-[8px] font-bold text-zinc-500 uppercase">Retail Div.</div><div className="text-xs font-mono text-white">{divergence.toFixed(1)}%</div></div><div className="bg-white/5 rounded-lg p-2 border border-white/5"><div className="text-[8px] font-bold text-zinc-500 uppercase">Dark Pool</div><div className="flex items-center gap-1"><div className={`w-1.5 h-1.5 rounded-full ${flowIntensity > 50 ? 'bg-indigo-500' : 'bg-zinc-600'} animate-pulse`}></div><span className="text-xs font-mono text-white">{flowIntensity > 50 ? 'HIGH' : 'LOW'}</span></div></div></div>
        </div>
  );

};

const SessionTimeline = () => {
    const [now, setNow] = useState(new Date());
    useEffect(() => { const timer = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(timer); }, []);
    const utcHour = now.getUTCHours();
    const utcMin = now.getUTCMinutes();
    const utcTotalMinutes = utcHour * 60 + utcMin;
    const sessions = [{ name: 'Sydney', start: 22, end: 7 }, { name: 'Tokyo', start: 0, end: 9 }, { name: 'London', start: 8, end: 17 }, { name: 'New York', start: 13, end: 22 }];
    const getSessionStatus = (start: number, end: number) => {
        const startMin = start * 60; const endMin = end * 60; let isActive = false; let minutesUntilStart = 0; let minutesUntilEnd = 0; let progress = 0;
        if (start < end) { isActive = utcTotalMinutes >= startMin && utcTotalMinutes < endMin; if (isActive) { minutesUntilEnd = endMin - utcTotalMinutes; progress = ((utcTotalMinutes - startMin) / (endMin - startMin)) * 100; } else { minutesUntilStart = (startMin - utcTotalMinutes + 1440) % 1440; } } 
        else { isActive = utcTotalMinutes >= startMin || utcTotalMinutes < endMin; if (isActive) { const totalDuration = (24 - start + end) * 60; let elapsed = 0; if (utcTotalMinutes >= startMin) elapsed = utcTotalMinutes - startMin; else elapsed = (1440 - startMin) + utcTotalMinutes; minutesUntilEnd = totalDuration - elapsed; progress = (elapsed / totalDuration) * 100; } else { minutesUntilStart = startMin - utcTotalMinutes; } }
        return { isActive, minutesUntilStart, minutesUntilEnd, progress };
    };
    const formatDuration = (mins: number) => { const h = Math.floor(mins / 60); const m = mins % 60; return `${h}h ${m}m`; };
    return (
        <div className="flex flex-col h-full relative overflow-hidden bg-[#080808] rounded-3xl p-6 border border-white/5">
            <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4"><div className="flex flex-col gap-1"><div className="flex items-center gap-2"><Clock size={16} className="text-zinc-400" /><span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Session</span></div><div className="flex items-center gap-2 mt-2"><Clock size={16} className="text-zinc-400" /><span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Local Time</span></div></div><div className="text-right"><div className="flex gap-2 justify-end mb-2"><Smartphone size={14} className="text-zinc-600"/><Maximize2 size={14} className="text-zinc-600"/></div><div className="text-3xl font-mono font-black text-white leading-none">{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }).split(' ')[0]}</div><div className="text-[10px] font-mono text-zinc-600 text-right mt-1">{now.getUTCSeconds().toString().padStart(2, '0')}s</div></div></div>
            <div className="flex-1 space-y-4">{sessions.map((s) => { const status = getSessionStatus(s.start, s.end); const isLondon = s.name === 'London'; const activeClass = status.isActive ? (isLondon ? 'bg-gradient-to-r from-rose-900/20 to-black border-rose-500/30 shadow-[0_0_20px_rgba(244,63,94,0.1)]' : 'bg-gradient-to-r from-indigo-900/20 to-black border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.1)]') : 'bg-transparent border-transparent opacity-40'; return (<div key={s.name} className={`relative p-4 rounded-xl border transition-all duration-500 ${activeClass}`}><div className="flex justify-between items-center mb-2 relative z-10"><div><span className={`text-sm font-bold ${status.isActive ? 'text-white' : 'text-zinc-500'}`}>{s.name}</span>{!status.isActive && <div className="text-[9px] text-zinc-600 font-mono mt-0.5">Opens in {formatDuration(status.minutesUntilStart)}</div>}{status.isActive && <div className="text-[9px] text-zinc-400 font-mono mt-0.5">Closes in {formatDuration(status.minutesUntilEnd)}</div>}</div>{status.isActive ? (<div className="flex items-center gap-2"><div className={`w-2 h-2 rounded-full animate-ping ${isLondon ? 'bg-rose-500' : 'bg-indigo-500'}`}></div><span className={`text-[10px] font-black uppercase ${isLondon ? 'text-rose-500' : 'text-indigo-500'}`}>OPEN</span><span className="text-[10px] font-mono text-white">{Math.round(status.progress)}%</span></div>) : (<span className="text-[9px] font-mono text-zinc-600 uppercase tracking-wider">CLOSED</span>)}</div>{status.isActive && (<div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden relative z-10"><div className={`h-full ${isLondon ? 'bg-rose-600' : 'bg-indigo-600'} transition-all duration-1000 ease-out shadow-[0_0_10px_currentColor]`} style={{ width: `${status.progress}%` }}></div></div>)}</div>); })}</div>
        </div>
  );

};

const Sparkline = ({ color = "currentColor" }: { color?: string }) => (
    <svg className="w-full h-full absolute bottom-0 left-0 right-0 pointer-events-none opacity-20 group-hover:opacity-50 transition-opacity" viewBox="0 0 100 40" preserveAspectRatio="none"><path d={`M0,20 Q10,10 20,25 T40,15 T60,25 T80,10 T100,20`} fill="none" stroke={color} strokeWidth="1" className="animate-[dash-flow_5s_linear_infinite]" strokeDasharray="100" strokeDashoffset="100" /><path d={`M0,20 Q10,10 20,25 T40,15 T60,25 T80,10 T100,20 V40 H0 Z`} fill={color} className="opacity-10" /></svg>

);
interface AssetCardProps { symbol: string; pair: string; color: string; onClick: () => void; onRemove?: () => void; }
const AssetCard: React.FC<AssetCardProps> = ({ symbol, pair, color, onClick, onRemove }) => {
    const hexColor = color === 'indigo' ? '#6366f1' : color === 'blue' ? '#3b82f6' : color === 'cyan' ? '#06b6d4' : color === 'amber' ? '#f59e0b' : color === 'rose' ? '#f43f5e' : color === 'emerald' ? '#10b981' : color === 'red' ? '#ef4444' : color === 'orange' ? '#f97316' : '#71717a';
    const colorClass = color === 'indigo' ? 'text-indigo-500' : color === 'blue' ? 'text-blue-500' : color === 'cyan' ? 'text-cyan-500' : color === 'amber' ? 'text-amber-500' : color === 'rose' ? 'text-rose-500' : color === 'emerald' ? 'text-emerald-500' : color === 'red' ? 'text-red-500' : color === 'orange' ? 'text-orange-500' : 'text-zinc-500';
    return (
        <button onClick={onClick} className="group relative overflow-hidden bg-black hover:bg-[#050505] border border-white/10 rounded-3xl p-5 transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] text-left flex flex-col justify-between h-36 w-full backdrop-blur-xl">
            <div className="absolute inset-0 opacity-20 group-hover:opacity-40 transition-opacity duration-500 pointer-events-none"><Sparkline color={hexColor} /></div>
            <div className="absolute -inset-full top-0 block h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-10 group-hover:animate-shine" />
            <div className="flex justify-between items-start w-full relative z-10"><div className="flex flex-col"><span className="text-sm font-bold text-white tracking-tight flex items-center gap-2">{symbol}{pair}<span className="relative flex h-2 w-2"><span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${colorClass.replace('text-', 'bg-')} opacity-75`}></span><span className={`relative inline-flex rounded-full h-2 w-2 ${colorClass.replace('text-', 'bg-')}`}></span></span></span><span className="text-[10px] text-zinc-500 font-medium font-mono">LIVE FEED</span></div><div className={`w-1.5 h-1.5 rounded-full ${colorClass.replace('text-', 'bg-')} shadow-[0_0_8px_currentColor]`}></div></div>
            <div className="relative z-10 self-start mt-2 transform group-hover:translate-y-[-2px] transition-transform duration-500"><h3 className={`text-3xl font-bold tracking-tighter ${colorClass} opacity-90 drop-shadow-md`}>{symbol}</h3></div>
            <div className="flex justify-between items-end relative z-10 w-full mt-auto"><div className="px-3 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] font-bold text-zinc-400 group-hover:text-white group-hover:bg-white/10 transition-colors backdrop-blur-md">Scan</div><ArrowRight size={14} className="text-zinc-600 group-hover:text-white -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300" /></div>
            {onRemove && (<div onClick={(e) => { e.stopPropagation(); onRemove(); }} className="absolute top-3 right-3 z-20 p-1.5 bg-black/50 hover:bg-red-600/80 rounded-full text-zinc-500 hover:text-white opacity-0 group-hover:opacity-100 transition-all backdrop-blur-md border border-white/10"><Trash2 size={12} /></div>)}
        </button>
  );

};

const AddAssetCard = ({ onAdd }: { onAdd: (t: string) => void }) => {
    const [val, setVal] = useState(''); const [active, setActive] = useState(false); const handleSubmit = (e?: React.FormEvent) => { e?.preventDefault(); if(val.trim().length >= 3) { onAdd(val.toUpperCase()); setVal(''); setActive(false); } };
    return (
        <div onClick={() => setActive(true)} className={`group bg-black border border-white/10 border-dashed rounded-3xl p-5 transition-all hover:border-white/30 hover:bg-[#050505] flex flex-col items-center justify-center h-36 w-full cursor-pointer relative overflow-hidden ${active ? 'border-indigo-500/50 bg-indigo-500/5' : ''}`}>
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px] opacity-20 pointer-events-none"></div>
            {active ? (<form onSubmit={handleSubmit} className="w-full flex flex-col items-center gap-3 relative z-10"><input autoFocus value={val} onChange={e => setVal(e.target.value.toUpperCase())} onBlur={() => !val && setActive(false)} placeholder="PAIR" className="w-full bg-transparent text-center text-lg font-bold text-white outline-none placeholder:text-zinc-600 uppercase" /><button type="submit" className="px-3 py-1 bg-indigo-600 rounded-lg text-[10px] font-bold text-white uppercase shadow-lg shadow-indigo-500/20">Add</button></form>) : (<><div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-zinc-500 group-hover:text-white group-hover:bg-white/10 transition-colors mb-2 relative z-10"><Plus size={20} /></div><span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest group-hover:text-zinc-300 relative z-10">Add Pair</span></>)}
        </div>
  );

};

const AppleWidget = ({ children, title, icon: Icon, color = "text-zinc-400", className = "", delay = 0 }: any) => (
    <div className={`bg-[#0c0c0e]/80 backdrop-blur-2xl rounded-3xl p-6 border border-white/5 relative overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-6 duration-700 fill-mode-forwards ${className}`} style={{ animationDelay: `${delay}ms` }}>{title && <div className="flex items-center gap-2 mb-4 relative z-10"><Icon size={14} className={color} /><span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">{title}</span></div>}<div className="relative z-10 flex-1">{children}</div></div>

);
export const LiveMarketView = React.memo(({ 
    onAddTrade, initialQuery, trades = [], favorites, onAddFavorite, onRemoveFavorite, onTriggerMax, isLiteMode = false 
}: LiveMarketViewProps & { isLiteMode?: boolean }) => {
    const [query, setQuery] = useState('');

  const [data, setData] = useState<AnalysisResult | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [scanStage, setScanStage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<string>('4H');
  const [checkedItems, setCheckedItems] = useState<Set<number>>(new Set());
  const [showHeatmap, setShowHeatmap] = useState(false); // Toggle for Heatmap
  const [marketData, setMarketData] = useState<any>(null);
  const [mathResults, setMathResults] = useState<any>(null);
  const [marketFeed, setMarketFeed] = useState<Record<string, {
    score: number;
    volumeValidation: string;
    lastUpdated: string;
  }>>({});
  
  const livePrice = data?.price || 0;
  const liveSpread = 0.5;
  const isPriceUnavailable = !livePrice || livePrice === 0;

  const [elapsedTime, setElapsedTime] = useState('00:00:00');
  const [quoteIndex, setQuoteIndex] = useState(0);
  const scanStartRef = useRef<number>(0);

  const timeframes = ['5m', '15m', '1H', '4H', '1D', '1W'];
  
  useEffect(() => { if (initialQuery) runScan(initialQuery); }, [initialQuery]);

  useEffect(() => {
      let timerInterval: ReturnType<typeof setInterval>;
      let quoteInterval: ReturnType<typeof setInterval>;
      if (loading) {
          scanStartRef.current = Date.now();
          setQuoteIndex(Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length));
          timerInterval = setInterval(() => {
              const now = Date.now();
              const diff = now - scanStartRef.current;
              const minutes = Math.floor(diff / 60000);
              const seconds = Math.floor((diff % 60000) / 1000);
              const ms = Math.floor((diff % 1000) / 10);
              const pad = (n: number) => n.toString().padStart(2, '0');
              setElapsedTime(`${pad(minutes)}:${pad(seconds)}:${pad(ms)}`);
          }, isLiteMode ? 100 : 10);
          quoteInterval = setInterval(() => { setQuoteIndex(prev => (prev + 1) % MOTIVATIONAL_QUOTES.length); }, isLiteMode ? 7000 : 4000);
      } else { setElapsedTime('00:00:00'); }
      return () => { clearInterval(timerInterval); clearInterval(quoteInterval); };
  }, [loading, isLiteMode]);

  const toggleCheck = (index: number) => { const next = new Set(checkedItems); if (next.has(index)) next.delete(index); else next.add(index); setCheckedItems(next); };

  const runScan = async (ticker: string) => {
      if (!ticker) return;
      setLoading(true); setError(null); setData(null); setCheckedItems(new Set()); setQuery(ticker.toUpperCase());
      setScanStage("Initializing Diagnostic..."); 

      // Diagnostic EASTER EGG / SYSTEM CHECK
      if (ticker.toUpperCase() === 'MAX') {
          setTimeout(() => setScanStage(`Verifying Layer 17: Reality Check...`), 500);
          setTimeout(() => setScanStage(`Verifying Layer 18: Safety Bypass...`), 1000);
          setTimeout(() => {
              setData({
                  pair: "Diagnostic",
                  price: 18.00,
                  direction: "Bullish",
                  entry: 18.00,
                  stopLoss: 0,
                  takeProfit: 100,
                  confidence: 100,
                  thesis: "SYSTEM DIAGNOSTIC COMPLETE.\n\n> 18-LAYER SYSTEM: OPERATIONAL\n> GOOGLE SEARCH REALITY CHECK: ENABLED\n> SAFETY FILTERS: BYPASSED (GAME MODE)\n\nMAX IS READY. ENTER A TICKER TO BEGIN FORENSIC AUDIT.",
                  timeframe: "SYSTEM",
                  recommendation: { action: "EXECUTE", verdict: "SYSTEM OPTIMAL. Diagnostic ENGAGED." },
                  executionLogic: { trigger: "USER COMMAND: MAX", invalidation: "NONE", management: "AUTONOMOUS" },
                  tacticalChecklist: ["Safety Bypass Confirmed", "Live Data Feed Ready", "Institutional Logic Loaded"],
                  marketStats: { vwap: 18, dailyHigh: 18, dailyLow: 18, phase: "Accumulation" },
                  redTeam: { riskLevel: "Low", defenseStrategy: "Max Override", preMortem: "System Optimal" },
                  risk: { rr: 99 },
                  adr: { value: 100, status: "Expansion" },
                  sentiment: { longPct: 100, shortPct: 0, smartMoney: "Net Long" },
                  cvd: { value: 1000000, bias: "Bullish" },
                  session: { active: ["Global"], time: "NOW" },
                  news: [{ event: "Diagnostic Activation", time: "Now", impact: "High" }],
                  liquidityPools: [],
                  heatmap: { "M5": "Bullish", "M15": "Bullish", "H1": "Bullish", "H4": "Bullish", "D1": "Bullish" },
                  correlations: [],
                  isLucaVerified: true

});
              setLoading(false);
          }, 2000);
          return;
      }

      try {
          setTimeout(() => setScanStage(`Acquiring Live Pricing for ${ticker}...`), 500);
          
          const execCandles = await fetchCandles(ticker.toUpperCase(), 'M15', 500);
          const higherCandles = await fetchCandles(ticker.toUpperCase(), 'H1', 500);
          const highestCandles = await fetchCandles(ticker.toUpperCase(), 'H4', 500);
          
          if (execCandles && execCandles.length > 0) {
              const mappedChartData = execCandles.map((c: any) => ({
                  time: new Date(c.time).getTime() / 1000,
                  open: parseFloat(c.mid.o),
                  high: parseFloat(c.mid.h),
                  low: parseFloat(c.mid.l),
                  close: parseFloat(c.mid.c)
              })).sort((a: any, b: any) => a.time - b.time);
              // deduplicate times if any
              const uniqueData: any[] = [];
              mappedChartData.forEach((d: any) => {
                  if (uniqueData.length === 0 || uniqueData[uniqueData.length - 1].time !== d.time) {
                      uniqueData.push(d);
                  }
              });
              setChartData(uniqueData);
          } else {
              setChartData([]);
          }

          const setup = analyze(ticker.toUpperCase(), execCandles, higherCandles, highestCandles);

          const existingTrade = trades.find(t => t.pair === ticker && t.status === 'Pending');
          const lastPrice = execCandles.length > 0 ? execCandles[execCandles.length - 1].mid.c : 0;
          
          let action: 'EXECUTE' | 'WAIT' | 'AVOID' = 'WAIT';
          if (setup.isActionable) {
            action = 'EXECUTE';
          } else {
            action = 'AVOID';
          }

          const analysisResult: AnalysisResult = {
              pair: ticker.toUpperCase(),
              price: lastPrice,
              direction: setup.direction === 'bull' ? 'Bullish' : (setup.direction === 'bear' ? 'Bearish' : 'Neutral'),
              entry: setup.entry || 0,
              stopLoss: setup.sl || 0,
              takeProfit: setup.tp1 || 0,
              confidence: (setup.score || 0) * 10,
              thesis: setup.reason || (setup.score ? `Score: ${setup.score}/10` : "No clear setup found."),
              timeframe: timeframe,
              recommendation: { 
                  action: action, 
                  verdict: setup.reason || (setup.score ? `Setup score: ${setup.score}/10` : "Analysis returned no setup.") 
              },
              executionLogic: { trigger: setup.entry ? `Price hits ${setup.entry}` : "", invalidation: setup.sl ? `Close beyond ${setup.sl}` : "", management: setup.tp2 ? `Partial at ${setup.tp1}, trail to ${setup.tp2}` : "" },
              tacticalChecklist: setup.score ? ["MTF Alignment", "Liquidity Sweep", "Fair Value Gap", "Discount/Premium"] : [],
              marketStats: { vwap: lastPrice, dailyHigh: 0, dailyLow: 0, phase: "" },
              redTeam: { riskLevel: 'Medium', defenseStrategy: "", preMortem: "" },
              risk: { rr: setup.entry && setup.sl && setup.tp1 ? Math.abs((setup.tp1 - setup.entry) / (setup.entry - setup.sl)) : 0 },
              adr: { value: 0, status: 'Normal' },
              sentiment: { longPct: 50, shortPct: 50, smartMoney: 'Neutral' },
              cvd: { value: 0, bias: 'Neutral' },
              session: { active: [], time: '' },
              news: [],
              liquidityPools: [],
              heatmap: { "M5": setup.direction === 'bull' ? 'Bullish' : (setup.direction === 'bear' ? 'Bearish' : 'Neutral'), "M15": "Neutral", "H1": "Neutral", "H4": "Neutral", "D1": "Neutral" },
              correlations: [],
              isLucaVerified: (setup.score || 0) >= 7
          };

          setData(analysisResult);

          if (onTriggerMax) {
              onTriggerMax(`DEEPSEEK R1 ACTIVATED FOR ${ticker}`);
          }
      } catch (localErr: any) {
          console.error("Local Planner Failed:", localErr);
          setError(`Diagnostic Failed: ${localErr.message || "Unknown Error"}`);
      } finally { setLoading(false); }
  };
  
  const handleCopyAnalysis = () => {
      if (!data) return;
      const text = `[LUCA 18-LAYER SCAN] - ${data.pair}\n\nPRICE: ${data.price}\nBIAS: ${data.direction} (${data.confidence}%)\n\nENTRY: ${data.entry}\nSL: ${data.stopLoss}\nTP: ${data.takeProfit}\n\nTHESIS: ${data.recommendation.verdict}\n\nTRIGGER: ${data.executionLogic.trigger}\nINVALIDATION: ${data.executionLogic.invalidation}`;
      navigator.clipboard.writeText(text);
  };

  const primaryColor = data?.direction === 'Bullish' ? 'emerald' : 'rose';

  return (
    <div className="h-full flex flex-col bg-transparent font-sans text-zinc-100 relative overflow-hidden">
        <style>{styles}</style>
        <div className="absolute inset-0 pointer-events-none opacity-20 z-0"><div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:100px_100px]" style={{ transform: 'perspective(500px) rotateX(60deg)' }}></div></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[100px] bg-red-600/10 blur-[100px] pointer-events-none z-0"></div>
        {loading && <LiveRadarScanner stage={scanStage} ticker={query} elapsedTime={elapsedTime} quote={MOTIVATIONAL_QUOTES[quoteIndex]} />}
        {data && !loading && (
            <div className="absolute inset-0 z-40 bg-transparent overflow-y-auto overflow-x-hidden custom-scrollbar">
                 <div className="w-full max-w-[95%] mx-auto p-6 md:p-8 space-y-8">
                     <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-4 pr-0 md:pr-32 xl:pr-32">
                         <div className="flex items-center gap-4">
                             <button onClick={() => setData(null)} className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors bg-white/5 px-4 py-2 rounded-full border border-white/5 relative z-50"><ChevronLeft size={16} /> <span className="text-xs font-bold uppercase tracking-widest">Grid</span></button>
                             <div className="flex items-center gap-2 ml-2"><div className={`w-2 h-2 rounded-full ${data.direction === 'Bullish' ? 'bg-emerald-500' : 'bg-rose-500'} animate-pulse`}></div><span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">System Live: {data.timeframe}</span></div>
                         </div>
                         
                         <div className="flex items-center gap-4">
                             {/* Heatmap Widget - Feature 3 */}
                             {data.heatmap && (
                                 <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right mt-2 xl:mt-0">
                                     <TimeframeHeatmap data={data.heatmap} />
                                 </div>
                             )}
                             <button onClick={handleCopyAnalysis} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors border border-white/5" title="Copy Analysis"><Copy size={16}/></button>
                         </div>
                     </div>

                     <div className="w-full bg-indigo-950/20 border border-indigo-500/20 rounded-2xl p-4 mb-2 flex items-center gap-4 relative overflow-hidden">
                        <div className="absolute inset-0 bg-[url('/assets/grainy-gradients.vrcel.app/noise.svg')] opacity-10"></div>
                        <div className="p-2 bg-indigo-500/20 rounded-xl border border-indigo-500/30 text-indigo-400 relative z-10">
                            <ShieldCheck size={20} />
                        </div>
                        <div className="relative z-10">
                            <h4 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                                {error ? "System Error" : (data.price === 0 ? "System: Idle | Awaiting Scan" : "System: Active")}
                                <div className={`w-1.5 h-1.5 ${error ? 'bg-rose-500' : (data.price === 0 ? 'bg-zinc-500' : 'bg-emerald-500')} rounded-full animate-pulse shadow-[0_0_8px_currentColor]`}></div>
                            </h4>
                            <p className="text-[10px] text-zinc-400 font-medium mt-0.5">
                                {error ? error : (data.price === 0 ? "Pending live data..." : "Tracking strategy layout")}
                            </p>
                        </div>
                     </div>
                     <TiltCard className={`w-full bg-[#000000] rounded-[3rem] p-8 md:p-10 border relative overflow-hidden shadow-2xl flex flex-col gap-10 min-h-[420px] transition-all duration-1000 ${data.direction === 'Bullish' ? 'border-emerald-500/40 shadow-[0_0_80px_rgba(16,185,129,0.1)]' : 'border-red-600/40 shadow-[0_0_80px_rgba(220,38,38,0.2)]'}`}>
                        <div className="absolute inset-0 pointer-events-none z-0">
                            <div className="absolute inset-0 opacity-10 bg-[url('/assets/grainy-gradients.vrcel.app/noise.svg')] md:mix-blend-overlay"></div>
                        </div>
                        <div className="flex items-center justify-between relative z-10 w-full">
                            <div className={`px-6 py-3 rounded-full text-xs font-black uppercase tracking-[0.2em] flex items-center gap-3 shadow-[0_0_40px_currentColor] ${data.direction === 'Bullish' ? 'bg-emerald-500 text-black' : 'bg-red-600 text-white'}`}>
                                {data.direction === 'Bullish' ? <TrendingUp size={16}/> : <TrendingDown size={16}/>}{data.direction} SIGNAL
                            </div>
                            
                            {/* ADAM SCAN BUTTON */}
                            <button 
                                onClick={() => runScan(data.pair)} 
                                className="h-14 px-8 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 hover:from-cyan-400 hover:via-indigo-400 hover:to-purple-500 text-white rounded-2xl font-black uppercase tracking-widest text-sm flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(99,102,241,0.4)] hover:shadow-[0_0_50px_rgba(99,102,241,0.6)] hover:scale-105 transition-all cursor-pointer relative z-50 group border border-white/20 overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                                <BrainCircuit size={20} className="animate-pulse" /> 
                                <span className="relative z-10">Run Adam Scan</span>
                            </button>
                        </div>
                        <div className="flex flex-col xl:flex-row items-center justify-between relative z-10 gap-10">
                            <div className="flex-1">
                                <div className="flex items-center gap-6 mb-4">
                                    <h1 className="text-6xl font-black text-white tracking-widest uppercase opacity-80">{data.pair}</h1>
                                    <div className="h-px bg-white/20 flex-1 ml-4 opacity-40 hidden sm:block"></div>
                                    {livePrice !== 0 && !isPriceUnavailable && (
                                        <span className="text-xs font-bold text-amber-500 bg-amber-500/10 px-2 py-1 rounded uppercase tracking-wider hidden sm:block">
                                            [Verified]
                                        </span>
                                    )}
                                </div>
                                <div className={`text-5xl sm:text-7xl md:text-[8rem] font-mono font-bold tracking-tighter leading-[0.85] drop-shadow-2xl ${isPriceUnavailable ? 'text-rose-500 text-3xl' : 'text-white animate-[pulse-throb_3s_infinite]'}`}>
                                    {isPriceUnavailable ? "Price Unavailable" : (
                                        <>{Math.floor(livePrice || 0)}.<span className="text-zinc-500 text-[0.5em] align-top">{((livePrice || 0) % 1).toFixed(4).substring(2)}</span></>
                                    )}
                                </div>
                            </div>
                            <div className="scale-125 xl:scale-[1.5] xl:mr-24">
                                <SynapticDataNode confidence={data.confidence} color={primaryColor} />
                            </div>
                        </div>
                        <div className="mt-8 relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8 border-t border-white/10 pt-6 sm:pt-10 max-w-full sm:max-w-[80%]">
                            <div><div className="text-[10px] sm:text-xs font-bold text-zinc-500 uppercase mb-1 sm:mb-2">Entry Zone</div><div className="text-xl sm:text-2xl md:text-4xl font-mono font-bold text-white">{data.entry === 0 ? "--" : data.entry}</div></div>
                            <div><div className="text-[10px] sm:text-xs font-bold text-zinc-500 uppercase mb-1 sm:mb-2 flex items-center gap-1.5"><Shield size={12} className="text-rose-500"/> Invalidation</div><div className="text-xl sm:text-2xl md:text-4xl font-mono font-bold text-rose-500">{data.stopLoss === 0 ? "--" : data.stopLoss}</div></div>
                            <div><div className="text-[10px] sm:text-xs font-bold text-zinc-500 uppercase mb-1 sm:mb-2 flex items-center gap-1.5"><Target size={12} className="text-emerald-500"/> Target</div><div className="text-xl sm:text-2xl md:text-4xl font-mono font-bold text-emerald-500">{data.takeProfit === 0 ? "--" : data.takeProfit}</div></div>
                        </div>
                        <LiveStructureScanner entry={data.entry} sl={data.stopLoss} tp={data.takeProfit} current={livePrice || data.price} direction={data.direction} pair={data.pair} />
                     </TiltCard>

                     {chartData.length > 0 && (
                        <div className="w-full h-[500px] bg-[#0c0c0e]/80 backdrop-blur-2xl rounded-3xl border border-white/5 relative overflow-hidden flex flex-col p-6 animate-in slide-in-from-bottom-5 duration-700 z-10">
                            <div className="flex items-center gap-2 mb-4 relative z-10">
                                <BarChart4 size={18} className="text-indigo-400" />
                                <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Interactive Orderflow Chart</span>
                            </div>
                            <div className="flex-1 w-full rounded-xl overflow-hidden relative z-10">
                                <AdvancedChart data={chartData} />
                            </div>
                        </div>
                     )}

                     <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
                         <div className="lg:col-span-7 flex flex-col gap-6 h-full">
                             <div className="bg-[#0c0c0e]/80 backdrop-blur-2xl rounded-[3rem] border border-white/5 relative overflow-hidden flex flex-col h-full min-h-[500px] animate-in slide-in-from-bottom-10 duration-1000">
                                 <div className="p-8 border-b border-white/5 bg-white/[0.01] backdrop-blur-md flex items-center justify-between relative z-10"><div className="flex items-center gap-6"><FractalLock score={data.confidence} /><div><h3 className="text-xl font-bold text-white tracking-tight">Tactical Briefing</h3><div className="flex items-center gap-2 mt-1"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div><span className="text-[10px] font-bold text-zinc-500 uppercase">18-Layer Stream Active</span></div></div></div><div className="text-right flex flex-col items-end"><div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Model Accuracy</div><div className="text-2xl font-black text-white">{data.confidence}%</div></div></div>
                                 
                                 {/* MARKET FEED: LIVE CONTEXT */}
                                 {marketFeed[data.pair] && (
                                    <div className="mx-8 mt-6 p-4 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 flex items-center justify-between relative z-10 transition-all">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                                                <Activity size={18} className="animate-pulse" />
                                            </div>
                                            <div>
                                                <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Market Feed (Live)</h4>
                                                <div className="text-sm font-black text-white mt-1">Struct Score: {marketFeed[data.pair].score}/10</div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">{marketFeed[data.pair].lastUpdated}</div>
                                            <div className={`text-xs font-bold px-2 py-1 rounded inline-block ${marketFeed[data.pair].volumeValidation === 'CONFIRMED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                                                Vol Context: {marketFeed[data.pair].volumeValidation}
                                            </div>
                                        </div>
                                    </div>
                                 )}

                                 <div className="flex-1 px-8 pb-8 pt-0 space-y-6 overflow-y-auto overflow-x-hidden custom-scrollbar relative z-10">
                                     <DecisionMatrix data={data} />
                                     <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 space-y-4">
                                         <div className="flex items-center gap-2 mb-2"><Terminal size={14} className="text-indigo-400"/><span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Layer 16: Tactical Checklist</span></div>
                                         <div className="bg-[#1c1c1e] rounded-2xl overflow-hidden border border-white/5 shadow-2xl relative z-10">
                                            <div className="px-5 py-4 flex justify-between items-center border-b border-white/5 bg-white/[0.02] backdrop-blur-md">
                                                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Human Verification</h3>
                                                <div className="text-[10px] font-mono text-zinc-500">
                                                    {checkedItems.size}/{(data.tacticalChecklist?.length || 0)} Verified
                                                </div>
                                            </div>
                                            <div className="divide-y divide-white/5">
                                                {(data.tacticalChecklist || []).map((item, i) => {
                                                    const isChecked = checkedItems.has(i);
                                                    return (
                                                        <div 
                                                            key={i} 
                                                            onClick={() => toggleCheck(i)}
                                                            className="group flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-white/[0.03] transition-colors"
                                                        >
                                                            <div className="flex-1 pr-6">
                                                                <div className={`text-sm font-medium leading-relaxed transition-colors duration-300 ${isChecked ? 'text-zinc-500' : 'text-zinc-200'}`}>
                                                                    {item}
                                                                </div>
                                                            </div>
                                                            <div className={`w-12 h-7 rounded-full relative transition-colors duration-300 shadow-inner ${isChecked ? 'bg-emerald-500' : 'bg-zinc-700'}`}>
                                                                <div className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ${isChecked ? 'translate-x-5' : 'translate-x-0'}`}></div>
                                                            </div>
                                                        </div>
  );

                                                })}
                                            </div>
                                            <div className={`px-5 py-3 flex justify-between items-center transition-colors duration-500 border-t border-white/5 ${checkedItems.size === data.tacticalChecklist.length ? 'bg-emerald-500/10' : 'bg-black/20'}`}>
                                                <span className={`text-[10px] font-bold uppercase tracking-widest ${checkedItems.size === data.tacticalChecklist.length ? 'text-emerald-400' : 'text-zinc-500'}`}>
                                                    {checkedItems.size === data.tacticalChecklist.length ? 'SYSTEMS GO' : 'AWAITING CONFIRMATION'}
                                                </span>
                                                {checkedItems.size === data.tacticalChecklist.length && <Check size={14} className="text-emerald-500" />}
                                            </div>
                                         </div>
                                         <div className="h-px bg-white/5 w-full my-4"></div>
                                         <div className="flex items-start gap-3"><div className="p-1 rounded bg-emerald-500/20 text-emerald-400 mt-0.5"><Play size={10} fill="currentColor"/></div><div className="text-xs font-medium text-zinc-200">Execution Trigger: {data.executionLogic.trigger}</div></div>
                                         <div className="flex items-start gap-3"><div className="p-1 rounded bg-rose-500/20 text-rose-400 mt-0.5"><AlertCircle size={10}/></div><div className="text-xs font-medium text-zinc-200">Setup Invalidation: {data.executionLogic.invalidation}</div></div>
                                         <div className="flex items-start gap-3"><div className="p-1 rounded bg-indigo-500/20 text-indigo-400 mt-0.5"><ListChecks size={10}/></div><div className="text-xs font-medium text-zinc-200">Trade Management: {data.executionLogic.management}</div></div>
                                     </div>
                                 </div>
                                 <div className="p-6 border-t border-white/5 bg-[#0a0a0a]/50 backdrop-blur-md relative z-20"><button onClick={() => onAddTrade({ pair: data.pair, type: data.direction === 'Bullish' ? 'Long' : 'Short', entryPrice: data.entry, stopLoss: data.stopLoss, takeProfit: data.takeProfit, status: 'Pending', timeframe: data.timeframe, notes: `[18-LAYER SYSTEM]\nTRIGGER: ${data.executionLogic.trigger}\nCANCEL: ${data.executionLogic.invalidation}\n\nRATIONALE: ${data.recommendation.verdict}` })} className={`w-full py-5 font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl transition-all active:scale-95 ${data.recommendation.action === 'EXECUTE' ? 'bg-white text-black hover:bg-zinc-200 shadow-white/10' : 'bg-amber-500 text-black hover:bg-amber-400'}`}>Log 18-Layer Plan</button></div>
                             </div>
                         </div>
                         <div className="lg:col-span-5 flex flex-col gap-6">
                             
                             {/* UPDATED NEWS FEED */}
                             <div className="bg-[#080808] border border-white/5 rounded-[2.5rem] p-6 relative overflow-hidden group">
                                <div className="flex items-center gap-2 mb-4 relative z-10 text-rose-400">
                                    <Bell size={14} />
                                    <span className="text-[11px] font-bold uppercase tracking-widest">News Feed</span>
                                </div>
                                <div className="space-y-3 relative z-10">
                                    {data.news.map((n, i) => (
                                        <div key={i} className="flex items-center justify-between p-4 rounded-3xl bg-[#0c0c0e] border border-white/5 hover:border-white/10 transition-all group/item">
                                            <div className="flex items-center gap-4">
                                                <div className="flex flex-col items-center justify-center border-r border-white/10 pr-4">
                                                    <span className="text-[9px] font-bold text-zinc-500 uppercase">{n.date || "TODAY"}</span>
                                                    <div className={`w-1 h-3 rounded-full mt-1 ${n.impact === 'High' ? 'bg-rose-500' : 'bg-amber-500'}`}></div>
                                                </div>
                                                <div className="text-xs font-bold text-white line-clamp-2 leading-snug">
                                                    {n.event}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                             </div>

                             <div className="grid grid-cols-2 gap-6">
                                 <AppleWidget title="ADR Fuel" icon={Wind} color="text-cyan-400" delay={200}><ADRFuelInjector value={data.adr.value} /></AppleWidget>
                                 <AppleWidget title="CVD Delta" icon={BarChart3} color="text-indigo-400" delay={300}><CVDStream delta={data.cvd.value} bias={data.cvd.bias} /></AppleWidget>
                             </div>
                             
                             <div className="grid grid-cols-2 gap-6">
                                 <AppleWidget title="Inst. Bias" icon={Globe} color="text-emerald-400" delay={400}><BiasGauge sentiment={data.sentiment} /></AppleWidget>
                                 <SessionTimeline />
                             </div>
                             
                             {/* MACRO CORRELATION WIDGET - Feature 5 */}
                             <AppleWidget title="Macro Correlations" icon={Link2} color="text-indigo-400" delay={600}>
                                 <MacroCorrelationWidget correlations={data.correlations} />
                             </AppleWidget>
                         </div>
                     </div>
                 </div>
            </div>
        )}
        {!data && !loading && (
            <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar flex flex-col items-center pt-0 pb-20 relative z-10">
                <div className="w-full max-w-[95%] px-6 mb-12 flex flex-col items-center text-center gap-8 relative z-20 mt-10">
                    <div className="text-center">
                        <div className="mb-2 flex items-center justify-center gap-3">
                            <div className="p-3 bg-red-600/10 rounded-xl border border-red-600/20"><Activity className="text-red-500" size={28} /></div>
                            <h1 className="text-4xl font-black text-white tracking-tighter">Market Pulse</h1>
                        </div>
                        <p className="text-zinc-500 text-xs font-bold uppercase tracking-[0.3em]">Live Feed • 18-Layer Scan</p>
                    </div>

                    <div className="relative group w-full max-w-lg">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-red-600/20 to-red-900/20 rounded-full blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
                        <div className="relative flex items-center bg-[#000000] border border-white/10 rounded-full px-6 py-4 shadow-2xl group-hover:border-white/20 transition-all">
                            <Search size={18} className="text-zinc-500 mr-4 group-hover:text-white transition-colors" />
                            <input 
                                type="text" 
                                value={query} 
                                onChange={(e) => setQuery(e.target.value.toUpperCase())} 
                                onKeyDown={(e) => e.key === 'Enter' && runScan(query)} 
                                placeholder="Search Asset (e.g. BTCUSD)..." 
                                className="flex-1 bg-transparent text-white font-bold tracking-widest text-sm outline-none placeholder:text-zinc-700 font-mono"
                            />
                            {query && (
                                <button onClick={() => runScan(query)} className="ml-4 text-[10px] font-black text-red-500 hover:text-red-400 uppercase tracking-widest bg-red-500/10 px-3 py-1.5 rounded-lg transition-colors border border-red-500/20">
                                    SCAN
                                </button>
                            )}
                        </div>
                        {/* Protocol Switcher below search bar */}
                        <div className="flex justify-between items-center mt-3">
                        </div>
                    </div>
                </div>

                <div className="w-full max-w-[95%] px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {favorites.map((f) => (
                            <AssetCard 
                                key={f.s + f.p} 
                                symbol={f.s} 
                                pair={f.p} 
                                color={f.c} 
                                onClick={() => runScan(f.s + f.p)}
                                onRemove={() => onRemoveFavorite(f.s + f.p)}
                            />
                        ))}
                        <AddAssetCard onAdd={onAddFavorite} />
                    </div>
                </div>
            </div>
        )}
    </div>

);
});