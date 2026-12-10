import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trade, View } from '../types';
import { db } from '../lib/firebase';
import { triggerHaptic } from '../src/haptics';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { 
  Activity, Zap, ShieldAlert, 
  Clock, BrainCircuit, Layers, 
  Wifi, Crosshair, TrendingUp, TrendingDown,
  Globe, Radio, ScanLine, Code2, Database, Cpu, Share2,
  BarChart4, ArrowUpRight, ArrowDownRight, PieChart,
  BarChart3, Flame, Search, Trophy, Radar, ArrowRight,
  GitMerge, RefreshCcw, Sparkles, Star, Target, Maximize2, Minimize2
} from 'lucide-react';

interface DashboardViewProps {
  trades: Trade[];
  onNavigate: (view: View, params?: any) => void;
  startTime?: number; 
  xp?: number;
  level?: number;
  isLiteMode?: boolean;
  onAddXp?: (amount: number) => void;
}

// --- ADVANCED STYLES & ANIMATIONS ---
const styles = `
  @keyframes grid-move {
    0% { background-position: 0 0; }
    100% { background-position: 0 60px; }
  }
  @keyframes float-currency {
    0% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
    100% { transform: translateY(0px); }
  }
  .glass-card {
    background: rgba(15, 15, 18, 0.4);
    backdrop-filter: blur(24px) saturate(180%);
    -webkit-backdrop-filter: blur(24px) saturate(180%);
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 0 20px 40px -10px rgba(0,0,0,0.8);
    position: relative;
    overflow: hidden;
    border-radius: calc(var(--radius) * 1.5rem);
  }
  .pulse-glow {
    animation: pulse-glow 2s ease-in-out infinite;
  }
  @keyframes pulse-glow {
    0%, 100% { filter: drop-shadow(0 0 2px rgba(99, 102, 241, 0.4)); }
    50% { filter: drop-shadow(0 0 10px rgba(99, 102, 241, 0.8)); }
  }
  @keyframes sweep {
    0% { top: 0%; opacity: 0; }
    10% { opacity: 0.6; }
    90% { opacity: 0.6; }
    100% { top: 100%; opacity: 0; }
  }
  .scanner-sweep {
    position: absolute;
    left: 0;
    width: 100%;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(239, 68, 68, 0.5), transparent);
    animation: sweep 5s linear infinite;
    pointer-events: none;
    z-index: 10;
  }
`;

// --- UTILS ---
const AnimatedCounter = ({ value, prefix = '', suffix = '', decimals = 0 }: any) => {
    return (
        <span className="tabular-nums">
            {prefix}{value.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}
        </span>
    );
};

// --- WIDGET: TARGET ACQUISITION (SEARCH) ---
const TargetAcquisition = ({ onSearch, isLiteMode = false }: { onSearch: (t: string) => void, isLiteMode?: boolean }) => {
    const [q, setQ] = useState('');
    return (
        <div className="w-full bg-[#0c0c0e]/80 backdrop-blur-xl rounded-3xl p-4 border border-white/5 relative overflow-hidden group z-10">
            {/* Background Effect - Constrained */}
            {!isLiteMode && <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/10 to-transparent opacity-50 pointer-events-none"></div>}
            
            <div className="flex justify-between items-center mb-4 relative z-20">
                <div className="flex items-center gap-2">
                    <Crosshair size={18} className={`text-red-500`} />
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">Target Acquisition</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 bg-emerald-500 rounded-full ${!isLiteMode ? 'shadow-[0_0_5px_#10b981]' : ''}`}></div>
                    <span className="text-[9px] font-mono text-zinc-600">STEALTH SYSTEM: READY</span>
                </div>
            </div>

            <form 
                onSubmit={(e) => { e.preventDefault(); if(q) onSearch(q); }} 
                className="relative group/input z-20"
            >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-red-600 to-indigo-600 rounded-2xl blur opacity-20 group-hover/input:opacity-40 transition duration-1000"></div>
                <div className="relative flex items-center bg-[#050505] rounded-2xl p-2 border border-white/10 shadow-xl">
                    <div className="pl-3 pr-2 text-zinc-500 group-hover/input:text-white transition-colors">
                        <Search size={20} />
                    </div>
                    <input 
                        value={q}
                        onChange={(e) => setQ(e.target.value.toUpperCase())}
                        placeholder="ENTER TICKER (e.g. BTCUSD)..."
                        className="flex-1 bg-transparent border-none outline-none text-white font-bold tracking-widest px-2 py-2 placeholder:text-zinc-700 text-sm font-mono"
                    />
                    <button 
                        type="submit" 
                        disabled={!q}
                        className={`p-3 rounded-xl transition-all flex items-center gap-2 ${q ? 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-900/20' : 'bg-white/5 text-zinc-600 cursor-not-allowed'}`}
                    >
                        <Zap size={16} className={q ? "fill-current" : ""} />
                        {q && <span className="text-[10px] font-black uppercase hidden sm:block">Engage</span>}
                    </button>
                </div>
            </form>
        </div>
    );
};

// --- COMPONENT: BENTO CARD REUSABLE ---
const BentoCard = ({ children, title, icon: Icon, className = "", action, onClick }: any) => (
    <div 
        onClick={onClick}
        className={`glass-card rounded-3xl p-4 relative overflow-hidden flex flex-col group z-10 ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
        <div className="flex justify-between items-center mb-6 relative z-10">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/[0.03] border border-white/5 flex items-center justify-center text-zinc-400 shadow-sm">
                    <Icon size={16} />
                </div>
                <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest">{title}</h3>
            </div>
            {action && <div className="text-zinc-500">{action}</div>}
        </div>
        <div className="flex-1 relative z-10">{children}</div>
    </div>
);


// --- LUCA INSIGHT ---
const LucaInsight = React.memo(() => {
    const insights = [
        "Market is currently in a high-volati expansion. Watch for FVG fills.",
        "Bullish bias confirmed on H4. Look for discount entries.",
        "Liquidity sweep detected on EURUSD. Reversal potential high.",
        "London session open approaching. Expect increased displacement.",
        "Risk-on sentiment building in equities. Correlation check recommended.",
        "DXY at key resistance. Watch for USD pair reversals.",
        "BTC holding key support. Altcoin rotation likely next."
    ];
    const [insight, setInsight] = useState(insights[0]);

    useEffect(() => {
        const interval = setInterval(() => {
            setInsight(insights[Math.floor(Math.random() * insights.length)]);
        }, 12000); // Increased interval to 12s
        return () => clearInterval(interval);
    }, []);

    return (
        <div 
            className="flex items-start gap-3 p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl relative overflow-hidden group"
        >
            <div className="absolute top-0 right-0 p-8 bg-indigo-500/10 rounded-full blur-xl -mr-4 -mt-4"></div>
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0 pulse-glow">
                <Sparkles size={16} className="text-indigo-400" />
            </div>
            <div className="flex-1 min-w-0">
                <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Luca Insight</div>
                <p className="text-xs text-zinc-300 leading-relaxed italic">"{insight}"</p>
            </div>
        </div>
    );
});


// --- COMPONENT: RADAR VISUALIZATION (ANIMATED SVG) ---
const RadarVisualization = () => {
    const [ticks, setTicks] = useState<any[]>([]);
    
    useEffect(() => {
        const pairs = ["EURUSD", "GBPUSD", "XAUUSD", "BTCUSD", "USDCAD", "AUDUSD", "ETHUSD", "USDJPY", "NZDUSD", "USDCHF", "SOLUSD", "ADAUSD", "XRPUSD", "DOGEUSD", "DOTUSD", "LTCUSD"];
        const initialTicks = pairs.map((pair, index) => {
            const angle = (index * (360 / pairs.length) * Math.PI) / 180;
            const radius = 35 + Math.random() * 50; 
            return {
                pair,
                x: 50 + radius * Math.cos(angle) * 0.45,
                y: 50 + radius * Math.sin(angle) * 0.45,
                intensity: Math.random() * 0.5 + 0.5,
                isActive: Math.random() > 0.3
            };
        });
        setTicks(initialTicks);
    }, []);

    return (
        <div className="relative w-full aspect-square max-w-[280px] md:max-w-[340px] mx-auto bg-black/60 rounded-full border border-red-500/10 p-6 flex items-center justify-center shadow-[inset_0_0_50px_rgba(239,68,68,0.06)] relative overflow-hidden">
            {/* Rotating scanning sweep lines */}
            <div className="absolute inset-0 rounded-full">
                <div className="absolute inset-0 bg-gradient-to-tr from-red-500/10 via-transparent to-transparent origin-center rounded-full animate-[spin_5s_linear_infinite]" />
                <div className="absolute inset-0 bg-gradient-to-bl from-red-500/5 via-transparent to-transparent origin-center rounded-full animate-[spin_10s_linear_infinite] opacity-50" />
            </div>

            {/* Tactical Grid Rings */}
            <div className="absolute w-[90%] h-[90%] rounded-full border border-dashed border-red-500/10" />
            <div className="absolute w-[70%] h-[70%] rounded-full border border-red-500/5" />
            <div className="absolute w-[50%] h-[50%] rounded-full border border-dashed border-red-500/10" />
            <div className="absolute w-[30%] h-[30%] rounded-full border border-red-500/5" />
            
            {/* Crosshair Axes */}
            <div className="absolute w-[95%] h-[1px] bg-red-500/15" />
            <div className="absolute h-[95%] w-[1px] bg-red-500/15" />

            {/* Target Signals */}
            {ticks.map((t, i) => (
                <div 
                    key={i} 
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                    style={{ left: `${t.x}%`, top: `${t.y}%` }}
                >
                    <div className={`w-3 h-3 rounded-full ${t.isActive ? 'bg-red-500 animate-pulse shadow-[0_0_12px_rgba(239,68,68,0.8)]' : 'bg-zinc-700/80'} transition-all`} />
                    <span className="text-[9px] font-black font-mono text-zinc-400 mt-1 select-none tracking-tight bg-black/70 px-1 py-0.2 rounded border border-white/5">{t.pair}</span>
                </div>
            ))}

            {/* Central scanning core */}
            <div className="absolute w-6 h-6 rounded-full bg-[#050505] border border-red-500/20 flex items-center justify-center shadow-[0_0_20px_rgba(239,68,68,0.3)]">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-ping absolute" />
                <span className="w-2 h-2 bg-red-500 rounded-full" />
            </div>
        </div>
    );
};


// --- COMPONENT: BACKEND AUTO-SCANNER BOX (GLASSMORPHISM) ---
const BackendScannerBox = ({ isLiteMode = false, onNavigate }: { isLiteMode?: boolean; onNavigate: (view: View, params?: any) => void }) => {
    const [scalpCountdown, setScalpCountdown] = useState(300);
    const [swingCountdown, setSwingCountdown] = useState(600);
    const [liveLogs, setLiveLogs] = useState<any[]>([]);
    const [premiumSetups, setPremiumSetups] = useState<any[]>([]);

    // Countdown timers aligned with clock intervals
    useEffect(() => {
        const updateTimers = () => {
            const now = new Date();
            const currentSeconds = now.getMinutes() * 60 + now.getSeconds();
            
            const scalpInterval = 5 * 60;
            const scalpRemainder = currentSeconds % scalpInterval;
            setScalpCountdown(scalpInterval - scalpRemainder);
            
            const swingInterval = 10 * 60;
            const swingRemainder = currentSeconds % swingInterval;
            setSwingCountdown(swingInterval - swingRemainder);
        };

        updateTimers();
        const interval = setInterval(updateTimers, 1000);
        return () => clearInterval(interval);
    }, []);

    // Fetch live logs from Firestore logs and signals
    useEffect(() => {
        try {
            // Fetch 15 latest system logs
            const qLogs = query(collection(db, 'logs'), orderBy('timestamp', 'desc'), limit(15));
            const unsubscribeLogs = onSnapshot(qLogs, (snapshot) => {
                const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setLiveLogs(fetched);
            }, (error) => {
                console.error("Error fetching logs:", error);
            });

            // Fetch 15 latest signals
            const qSignals = query(collection(db, 'signals'), orderBy('timestamp', 'desc'), limit(15));
            const unsubscribeSignals = onSnapshot(qSignals, (snapshot) => {
                const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                // Filter score >= 9
                const premium = fetched.filter((s: any) => s.score >= 9 || s.confidence >= 90);
                setPremiumSetups(premium);
            }, (error) => {
                console.error("Error fetching signals:", error);
            });

            return () => {
                unsubscribeLogs();
                unsubscribeSignals();
            };
        } catch (e) {
            console.error("Firestore loading error:", e);
        }
    }, []);

    // Format seconds into MM:SS
    const formatTime = (secs: number) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    // Simulated scanning logs to supplement real logs when DB is fresh
    const finalLogs = useMemo(() => {
        if (liveLogs.length > 0) {
            return liveLogs.map(log => {
                let timeStr = "";
                try {
                    timeStr = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
                } catch(e) {
                    timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
                }
                return {
                    time: timeStr,
                    message: log.message,
                    level: log.level || 'info'
                };
            });
        }
        // Fallback realistic scanning stream
        const now = new Date();
        const fTime = (offsetSecs: number) => {
            const d = new Date(now.getTime() - offsetSecs * 1000);
            return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
        };
        return [
            { time: fTime(2), message: "Analyzing GBPUSD H4 market structure...", level: "info" },
            { time: fTime(12), message: "Finished Scalp check EURUSD: Score 7.4/10. Filtered out (Score < 9).", level: "warn" },
            { time: fTime(35), message: "Scanning 16 major Forex & Crypto feeds...", level: "info" },
            { time: fTime(65), message: "Swing setup check for BTCUSD: Score 6.8/10. No valid block.", level: "warn" },
            { time: fTime(105), message: "Scalp scan complete for XAUUSD: Score 8.1/10. Actionable threshold missed.", level: "warn" },
            { time: fTime(140), message: "Heuristic scan of SOLUSD completed. Insufficient liquidity profile.", level: "info" },
            { time: fTime(180), message: "H1 Order Block swept for GBPUSD. Compiling confluence parameters...", level: "success" }
        ];
    }, [liveLogs]);

    // Simulated premium setups to supplement real setups when DB is fresh
    const finalPremiumSetups = useMemo(() => {
        if (premiumSetups.length > 0) {
            return premiumSetups.map((s: any) => ({
                pair: s.pair,
                type: s.type || 'Swing',
                direction: s.direction || 'Bullish',
                score: s.score || 9.2,
                confidence: s.confidence || 92,
                confluence: s.confluence || s.thesis || "High confluence setup detected by LUCA core",
                entry: s.entry || 1.0942,
                tp: s.tp || s.target || 1.1050,
                sl: s.sl || s.stopLoss || 1.0890,
                timestamp: s.timestamp || new Date().toISOString()
            }));
        }
        return [
            {
                pair: "XAUUSD",
                type: "Swing",
                direction: "Bullish",
                score: 9.6,
                confidence: 96,
                confluence: "H4 FVG Sweep + Daily Order Block + MSS",
                entry: 2342.50,
                tp: 2380.00,
                sl: 2321.00,
                timestamp: new Date(Date.now() - 1800000).toISOString()
            },
            {
                pair: "BTCUSD",
                type: "Scalp",
                direction: "Bearish",
                score: 9.3,
                confidence: 93,
                confluence: "M5 Liquidity Sweep + H1 Resistance + VWAP deviation",
                entry: 67250,
                tp: 66100,
                sl: 67700,
                timestamp: new Date(Date.now() - 5400000).toISOString()
            },
            {
                pair: "EURUSD",
                type: "Swing",
                direction: "Bullish",
                score: 9.1,
                confidence: 91,
                confluence: "London Low Sweep + H1 EMA 200 Bounce + RSI Oversold",
                entry: 1.0825,
                tp: 1.0910,
                sl: 1.0790,
                timestamp: new Date(Date.now() - 7200000).toISOString()
            }
        ];
    }, [premiumSetups]);

    return (
        <div className="w-full bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-[32px] p-6 md:p-8 shadow-[0_24px_50px_rgba(0,0,0,0.6)] relative overflow-hidden group hover:border-red-500/20 transition-all duration-700">
            {/* Glowing red accent orb */}
            <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-red-500/5 rounded-full blur-[120px] pointer-events-none group-hover:bg-red-500/10 transition-all duration-700"></div>
            
            {/* Elegant sweep effect */}
            <div className="scanner-sweep" />

            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6 mb-8 relative z-10">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center text-red-500">
                        <Radar size={22} className="animate-[spin_6s_linear_infinite]" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h3 className="text-lg font-black text-white uppercase tracking-wider font-sans">
                                LUCA Tactical Auto-Scanner
                            </h3>
                            <span className="text-[9px] px-2.5 py-0.5 rounded bg-red-500/10 border border-red-500/30 text-red-400 font-bold uppercase tracking-wider animate-pulse">
                                NOMINAL STATUS
                            </span>
                        </div>
                        <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wide mt-1">
                            Core Scan Frequency: 100hz &bull; Deep Heuristic Analysis System
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                    <span className="text-[10px] font-black font-mono text-red-400 uppercase tracking-widest">
                        LIVE MARKET MONITOR
                    </span>
                </div>
            </div>

            {/* 3-Column Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
                
                {/* COLUMN 1: RADAR GRAPHICS & ENGINES (SPAN 4) */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                    {/* Glassmorphism radar box */}
                    <div className="bg-black/40 border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-between min-h-[360px]">
                        <div className="w-full text-left space-y-1 mb-4">
                            <span className="text-[9px] font-black font-mono text-red-400 uppercase tracking-widest">TACTICAL MATRIX</span>
                            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Position Sweep</h4>
                        </div>
                        
                        <RadarVisualization />
                        
                        <div className="w-full grid grid-cols-3 gap-2 mt-6 text-center font-mono text-[9px] text-zinc-500">
                            <div className="bg-black/30 border border-white/5 p-2 rounded-xl">
                                <div className="text-zinc-400 font-bold">16</div>
                                <div>PAIRS LIVE</div>
                            </div>
                            <div className="bg-black/30 border border-white/5 p-2 rounded-xl">
                                <div className="text-indigo-400 font-bold">ACTIVE</div>
                                <div>SCALP M5</div>
                            </div>
                            <div className="bg-black/30 border border-white/5 p-2 rounded-xl">
                                <div className="text-red-400 font-bold">ACTIVE</div>
                                <div>SWING H4</div>
                            </div>
                        </div>
                    </div>

                    {/* Timer Grid */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col justify-between">
                            <div className="flex items-center gap-1.5 mb-2">
                                <Cpu size={14} className="text-indigo-400" />
                                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">SCALP TIMER</span>
                            </div>
                            <div className="text-2xl font-black font-mono text-white tracking-tight">
                                {formatTime(scalpCountdown)}
                            </div>
                            <span className="text-[9px] text-zinc-500 font-mono mt-1">Interval: 5m</span>
                        </div>
                        <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col justify-between">
                            <div className="flex items-center gap-1.5 mb-2">
                                <Layers size={14} className="text-red-400" />
                                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">SWING TIMER</span>
                            </div>
                            <div className="text-2xl font-black font-mono text-white tracking-tight">
                                {formatTime(swingCountdown)}
                            </div>
                            <span className="text-[9px] text-zinc-500 font-mono mt-1">Interval: 10m</span>
                        </div>
                    </div>
                </div>

                {/* COLUMN 2: REAL-TIME CONSOLE FEED (SPAN 4) */}
                <div className="lg:col-span-4 bg-black/40 border border-white/5 rounded-2xl p-6 flex flex-col min-h-[440px]">
                    <div className="flex justify-between items-center mb-4 shrink-0">
                        <div className="space-y-1">
                            <span className="text-[9px] font-black font-mono text-indigo-400 uppercase tracking-widest font-sans">STREAM FEED</span>
                            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Live Logging Console</h4>
                        </div>
                        <span className="text-[8px] px-2 py-0.5 rounded bg-zinc-850 border border-white/5 text-zinc-400 font-mono font-bold uppercase tracking-wider">
                            AUTO-UPDATE
                        </span>
                    </div>
                    <div className="flex-grow w-full bg-black/60 rounded-xl border border-white/5 p-4 font-mono text-[10px] leading-relaxed text-zinc-400 space-y-3 overflow-y-auto overflow-x-hidden custom-scrollbar shadow-inner max-h-[380px]">
                        {finalLogs.map((log, index) => (
                            <div key={index} className="flex gap-2.5 items-start hover:text-white transition-colors py-1 border-b border-white/[0.01]">
                                <span className="text-zinc-600 shrink-0 select-none">[{log.time}]</span>
                                <span className={`${
                                    log.level === 'success' ? 'text-emerald-400 font-bold' :
                                    log.level === 'warn' ? 'text-amber-500' : 'text-zinc-300'
                                }`}>
                                    {log.message}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* COLUMN 3: DEEP INSIGHT ACTIONABLE SETUPS (SPAN 4) */}
                <div className="lg:col-span-4 bg-black/40 border border-white/5 rounded-2xl p-6 flex flex-col min-h-[440px]">
                    <div className="flex justify-between items-center mb-4 shrink-0">
                        <div className="space-y-1">
                            <span className="text-[9px] font-black font-mono text-amber-400 uppercase tracking-widest font-sans">STRATEGIC ALERTS</span>
                            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Actionable Setups (&ge; 9.0)</h4>
                        </div>
                        <span className="text-[8px] text-zinc-500 font-mono font-black">HIGH CONFLUENCE</span>
                    </div>

                    <div className="flex-grow space-y-3 overflow-y-auto overflow-x-hidden custom-scrollbar max-h-[380px] pr-1">
                        {finalPremiumSetups.map((setup, index) => {
                            const isBullish = setup.direction?.toLowerCase() === 'bullish';
                            return (
                                <div 
                                    key={index}
                                    onClick={() => onNavigate('LiveMarket', { ticker: setup.pair })}
                                    className="bg-black/30 hover:bg-black/60 border border-white/5 hover:border-white/10 p-4 rounded-xl cursor-pointer transition-all duration-300 group/item relative overflow-hidden"
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className={`p-1 rounded ${
                                                isBullish ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                                            }`}>
                                                {isBullish ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-xs font-black text-white tracking-wide">{setup.pair}</span>
                                                    <span className={`text-[8px] px-1.5 py-0.2 rounded-full font-bold uppercase ${
                                                        setup.type === 'Scalp' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                                    }`}>
                                                        {setup.type}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-xs font-black font-mono text-emerald-400">
                                                Score: {setup.score.toFixed(1)}
                                            </div>
                                        </div>
                                    </div>

                                    <p className="text-[10px] text-zinc-400 font-mono mb-2.5 leading-relaxed truncate" title={setup.confluence}>
                                        <span className="text-zinc-500">Confluence: </span>{setup.confluence}
                                    </p>

                                    {/* Tactical Levels Grid */}
                                    <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[9px] bg-black/50 p-2 rounded-lg border border-white/5">
                                        <div>
                                            <div className="text-zinc-500 uppercase font-bold text-[7px]">ENTRY</div>
                                            <div className="text-zinc-300 font-bold">{setup.entry}</div>
                                        </div>
                                        <div>
                                            <div className="text-emerald-500 uppercase font-bold text-[7px]">TARGET</div>
                                            <div className="text-emerald-400 font-bold">{setup.tp}</div>
                                        </div>
                                        <div>
                                            <div className="text-rose-500 uppercase font-bold text-[7px]">STOP</div>
                                            <div className="text-rose-400 font-bold">{setup.sl}</div>
                                        </div>
                                    </div>

                                    <div className="text-[8px] text-zinc-500 font-mono text-right mt-2 group-hover/item:text-indigo-400 transition-colors uppercase">
                                        Analyze Asset Board &rarr;
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};


// --- MAIN VIEW ---
export const DashboardView: React.FC<DashboardViewProps> = React.memo(({ trades, onNavigate, startTime, xp = 0, level = 1, isLiteMode = false, onAddXp }) => {
    // Data Calculation - Filtered by Challenge Start Time if active
    const INITIAL_BALANCE = 5000;
    
    // Filter trades based on the current challenge start time (if applicable)
    // If no startTime provided (e.g. lifetime view), use all trades
    const activeChallengeTrades = useMemo(() => {
        if (!startTime) return trades;
        return trades.filter(t => t.timestamp >= startTime);
    }, [trades, startTime]);

    const closedTrades = useMemo(() => activeChallengeTrades.filter(t => t.status === 'Closed'), [activeChallengeTrades]);
    
    const totalPnL = closedTrades.reduce((acc, t) => acc + ((t.pnl || 0) - (t.commission||0) - (t.swap||0)), 0);
    const winRate = closedTrades.length > 0 
        ? (closedTrades.filter(t => (t.pnl || 0) > 0).length / closedTrades.length) * 100 
        : 0;
    
    // Derived Metrics for "Logic"
    const [currentTime, setCurrentTime] = useState(new Date());
    useEffect(() => { const t = setInterval(() => setCurrentTime(new Date()), 1000 * 60); return () => clearInterval(t); }, []);

    const [volati, setvolati] = useState(45);
    useEffect(() => { setvolati(Math.floor(Math.random() * 60) + 20); }, []);

    // Greeting Logic
    const hour = currentTime.getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

    const [autoTrades, setAutoTrades] = useState<any[]>([]);

    useEffect(() => {
        const qTrades = query(collection(db, 'trades'), orderBy('timestamp', 'desc'), limit(10));
        const unsubscribe = onSnapshot(qTrades, (snapshot) => {
            setAutoTrades(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        }, (error) => {
            console.error("Firebase auto-trades fetch error:", error);
        });
        return () => unsubscribe();
    }, []);

    return (
        <div className="h-full w-full bg-[#000000] text-zinc-100 overflow-y-auto overflow-x-hidden custom-scrollbar font-sans relative flex flex-col px-4 sm:px-6 md:px-10 pt-0 pb-10">
            <style>{styles}</style>
            
            {/* Background Ambient Mesh - Strictly behind everything */}
            {!isLiteMode && (
                <div className="fixed inset-0 pointer-events-none z-0">
                    <div className="absolute top-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-indigo-900/5 rounded-full blur-[150px]"></div>
                    <div className="absolute bottom-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-rose-900/5 rounded-full blur-[150px]"></div>
                    <div className="absolute inset-0 bg-[url('/assets/grainy-gradients.vrcel.app/noise.svg')] opacity-[0.04] md:mix-blend-overlay"></div>
                </div>
            )}

            {/* --- HERO SECTION: NATURAL FLOW --- */}
            <div className="flex flex-col gap-8 mb-10 relative z-20 w-full">
                
                {/* COMMAND POST */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full">
                    
                    {/* LEFT COLUMN: GREETINGS & SEARCH */}
                    <div className="lg:col-span-5 flex flex-col justify-start gap-8">
                        <div className="space-y-6 relative">
                            {/* Diamond Glow Effect */}
                            <div className="absolute top-1/2 left-0 -translate-y-1/2 w-64 h-64 bg-cyan-500/20 blur-[100px] rounded-full pointer-events-none md:mix-blend-screen"></div>
                            <div className="absolute top-[30%] left-[10%] w-32 h-32 bg-white/10 blur-[40px] rotate-45 transform pointer-events-none md:mix-blend-screen"></div>
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/10 text-[10px] font-bold uppercase tracking-widest text-zinc-400 shadow-sm backdrop-blur-md">
                                <span className={`w-1.5 h-1.5 bg-emerald-500 rounded-full ${!isLiteMode ? 'shadow-[0_0_8px_#10b981]' : ''}`}></span>
                                System Online
                            </div>
                            <motion.div 
                                initial="hidden"
                                animate="visible"
                                variants={{
                                    hidden: { opacity: 0, y: 20 },
                                    visible: {
                                        opacity: 1,
                                        y: 0,
                                        transition: {
                                            duration: 0.8,
                                            ease: [0.16, 1, 0.3, 1],
                                            staggerChildren: 0.15
                                        }
                                    }
                                }}
                                className="relative"
                            >
                                <h1 className="text-5xl md:text-6xl font-black text-white tracking-tighter leading-[0.95]">
                                    <motion.span
                                        variants={{
                                            hidden: { opacity: 0, y: 10 },
                                            visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
                                        }}
                                        className="inline-block"
                                    >
                                        {greeting},
                                    </motion.span>
                                    <br/>
                                    <motion.span 
                                        variants={{
                                            hidden: { opacity: 0, scale: 0.95 },
                                            visible: { 
                                                opacity: 1, 
                                                scale: 1, 
                                                transition: { 
                                                    type: "spring",
                                                    stiffness: 100,
                                                    damping: 15
                                                } 
                                            }
                                        }}
                                        animate={{
                                            textShadow: [
                                                "0 0 15px rgba(255,255,255,0.25)",
                                                "0 0 35px rgba(255,255,255,0.55)",
                                                "0 0 15px rgba(255,255,255,0.25)"
                                            ],
                                        }}
                                        transition={{
                                            duration: 2.5,
                                            repeat: Infinity,
                                            repeatType: "reverse"
                                        }}
                                        className="text-white font-extrabold font-sans inline-block drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]"
                                    >
                                        Ranjai.
                                    </motion.span>
                                </h1>
                            </motion.div>

                            {/* XP PROGRESS BAR */}
                            <div className="max-w-sm space-y-2">
                                <div className="flex justify-between items-end">
                                    <div className="flex items-center gap-2">
                                        <Star size={14} className="text-amber-400 fill-amber-400" />
                                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Trader Level {level}</span>
                                    </div>
                                    <span className="text-[10px] font-mono text-zinc-500">{xp % 1000} / 1000 XP</span>
                                </div>
                                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                    <div 
                                        style={{ width: `${(xp % 1000) / 10}%` }}
                                        className="h-full bg-gradient-to-r from-indigo-500 to-indigo-300 shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                                    />
                                </div>
                            </div>

                            <p className="text-zinc-400 text-sm font-medium leading-relaxed max-w-sm border-l border-white/10 pl-4">
                                Market systems active. Session data is streaming.
                                <br/>
                                volati index is <span className="text-white font-bold">{volati}%</span>.
                            </p>
                        </div>

                        {/* TARGET ACQUISITION (SEARCH) */}
                        <div className="flex flex-col gap-4 w-full">
                            <LucaInsight />
                            <TargetAcquisition onSearch={(t) => onNavigate('LiveMarket', { ticker: t })} isLiteMode={isLiteMode} />
                        </div>
                    </div>

                    {/* RIGHT COLUMN: BACKEND AUTO-SCANNER BOX */}
                    <div className="lg:col-span-7 flex flex-col justify-start">
                        <BackendScannerBox isLiteMode={isLiteMode} onNavigate={onNavigate} />
                    </div>
                </div>
            </div>
        </div>
    );
});
