import React from 'react';
import { BrainCircuit, Layers, Crosshair, Activity, Zap, Server, ShieldCheck, Database, Target, TrendingUp, Cpu } from 'lucide-react';
import { motion } from 'motion/react';

export const AdamView: React.FC = () => {
    const concepts = [
        {
            title: "MTF Alignment Gate",
            icon: <Layers className="text-cyan-400" size={24} />,
            color: "border-cyan-500/30 bg-cyan-500/10",
            desc: "Adam cross-references the 4-Hour (Highest) and 1-Hour (Higher) timeframes against the 15-Minute (Execution) timeframe. Trades are only validated when all fractal timeframes align perfectly, ensuring we trade alongside institutional momentum rather than against it."
        },
        {
            title: "Fractal Market Structure",
            icon: <Activity className="text-emerald-400" size={24} />,
            color: "border-emerald-500/30 bg-emerald-500/10",
            desc: "Identifies real Swing Highs and Swing Lows based on a strict 5-candle lookback. By mapping these points, Adam objectively detects Break of Structure (BOS) and Change of Character (CHoCH) without emotional bias."
        },
        {
            title: "Premium / Discount Zones",
            icon: <Crosshair className="text-rose-400" size={24} />,
            color: "border-rose-500/30 bg-rose-500/10",
            desc: "Adam never buys at a Premium or sells at a Discount. The execution engine dynamically calculates the 50% equilibrium of the current leg and filters out entries that occur in unfavorable pricing territory."
        },
        {
            title: "Liquidity Sweeps",
            icon: <Zap className="text-amber-400" size={24} />,
            color: "border-amber-500/30 bg-amber-500/10",
            desc: "Detects 'stop hunts'. A valid sweep occurs when a wick pierces a previous major swing point but the candle body closes back inside the range, trapping retail traders and providing fuel for institutional moves."
        },
        {
            title: "Fair Value Gaps (FVG)",
            icon: <Target className="text-indigo-400" size={24} />,
            color: "border-indigo-500/30 bg-indigo-500/10",
            desc: "Scans for 3-candle price imbalances where aggressive institutional buying or selling left a void in the market. Adam targets these FVGs for precise sniper entries as price naturally gravitates back to rebalance."
        },
        {
            title: "Order Blocks (OB)",
            icon: <Server className="text-blue-400" size={24} />,
            color: "border-blue-500/30 bg-blue-500/10",
            desc: "Locates the last opposing candle before a significant Break of Structure. These zones represent where institutions accumulated their positions, making them high-probability areas for price defense."
        },
        {
            title: "Killzones & Asian Range",
            icon: <GlobeIcon className="text-purple-400" size={24} />,
            color: "border-purple-500/30 bg-purple-500/10",
            desc: "Trading is strictly aligned with peak volume hours. Adam identifies the Asian Range (consolidation) and specifically looks for the London or New York sessions to sweep Asian highs/lows before reversing."
        },
        {
            title: "Volume Spike Verification",
            icon: <TrendingUp className="text-emerald-400" size={24} />,
            color: "border-emerald-500/30 bg-emerald-500/10",
            desc: "A structural break or sweep means nothing without volume. Adam validates setups by checking if the triggering candle's volume is ≥ 1.5x the 20-period moving average, confirming institutional footprint."
        },
        {
            title: "Liquidity Inducement (LIT)",
            icon: <Layers className="text-fuchsia-400" size={24} />,
            color: "border-fuchsia-500/30 bg-fuchsia-500/10",
            desc: "Advanced checks for relative Equal Highs (EQH) and Equal Lows (EQL). When price sweeps these manufactured retail support/resistance levels, Adam assigns high-conviction momentum multipliers."
        },
        {
            title: "Dynamic Volatility Scaling",
            icon: <Activity className="text-orange-400" size={24} />,
            color: "border-orange-500/30 bg-orange-500/10",
            desc: "Static stops are for retail. Adam runs a live 14-period True Average Range (ATR) algorithm to auto-scale Stop Loss and Take Profit levels according to exact, real-time market volatility."
        }
    ];

    return (
        <div className="flex-1 overflow-y-auto scrollbar-thin px-4 lg:px-8 pt-0 pb-8 bg-[#050505]">
            <div className="max-w-[95%] mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/10">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-cyan-500/20 rounded-lg">
                                <BrainCircuit className="text-cyan-400" size={28} />
                            </div>
                            <h1 className="text-4xl font-black text-white tracking-tighter uppercase">Adam Core</h1>
                        </div>
                        <p className="text-zinc-400 font-mono text-sm max-w-2xl">
                            The segregated institutional logic engine. Adam operates strictly on Smart Money Concepts (SMC) and ICT principles, eliminating retail indicators and emotional bias.
                        </p>
                    </div>
                    <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-xl p-4">
                        <div className="flex flex-col items-center">
                            <ShieldCheck className="text-emerald-400 mb-1" size={20} />
                            <span className="text-[10px] font-mono uppercase text-zinc-500 tracking-widest">Secured</span>
                        </div>
                        <div className="w-px h-8 bg-white/10"></div>
                        <div className="flex flex-col items-center">
                            <Cpu className="text-cyan-400 mb-1" size={20} />
                            <span className="text-[10px] font-mono uppercase text-zinc-500 tracking-widest">Offline Capable</span>
                        </div>
                        <div className="w-px h-8 bg-white/10"></div>
                        <div className="flex flex-col items-center">
                            <Database className="text-indigo-400 mb-1" size={20} />
                            <span className="text-[10px] font-mono uppercase text-zinc-500 tracking-widest">Local Engine</span>
                        </div>
                    </div>
                </div>

                {/* Architecture Overview */}
                <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 lg:p-8 relative overflow-hidden backdrop-blur-xl">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 blur-[100px] rounded-full translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
                    
                    <h2 className="text-2xl font-bold text-white mb-6 uppercase tracking-wider flex items-center gap-2">
                        <Server size={20} className="text-zinc-400" /> System Architecture
                    </h2>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
                        <div className="bg-black/40 border border-white/10 rounded-xl p-5 flex flex-col gap-3">
                            <div className="text-xs font-mono text-zinc-500 uppercase tracking-widest">Layer 1</div>
                            <h3 className="text-lg font-bold text-white">Time & Volatility</h3>
                            <p className="text-sm text-zinc-400 leading-relaxed">
                                Defines the temporal boundaries of the market. Only operates during high-liquidity windows (London/NY Killzones) and monitors algorithmic volume spikes.
                            </p>
                        </div>
                        <div className="bg-black/40 border border-white/10 rounded-xl p-5 flex flex-col gap-3">
                            <div className="text-xs font-mono text-cyan-500 uppercase tracking-widest">Layer 2</div>
                            <h3 className="text-lg font-bold text-cyan-400">Structural Mapping</h3>
                            <p className="text-sm text-zinc-400 leading-relaxed">
                                The fractal engine. Detects higher-timeframe biases and 15M structural breaks to ensure alignment across all horizons before considering entry.
                            </p>
                        </div>
                        <div className="bg-black/40 border border-white/10 rounded-xl p-5 flex flex-col gap-3">
                            <div className="text-xs font-mono text-rose-500 uppercase tracking-widest">Layer 3</div>
                            <h3 className="text-lg font-bold text-rose-400">Execution Mechanics</h3>
                            <p className="text-sm text-zinc-400 leading-relaxed">
                                Precision entry generation based on Fair Value Gaps, Order Blocks, and Liquidity Sweeps, deeply verified by Premium/Discount arrays.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Concepts Grid */}
                <h2 className="text-2xl font-bold text-white mt-12 mb-6 uppercase tracking-wider flex items-center gap-2">
                    <BrainCircuit size={20} className="text-zinc-400" /> Core Concepts
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
                    {concepts.map((concept, idx) => (
                        <motion.div 
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className={`border bg-white/[0.02] backdrop-blur-md rounded-2xl p-6 flex flex-col gap-4 hover:bg-white/[0.04] transition-colors ${concept.color.split(' ')[0]}`}
                        >
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${concept.color}`}>
                                {concept.icon}
                            </div>
                            <h3 className="text-lg font-bold text-white">{concept.title}</h3>
                            <p className="text-xs text-zinc-400 leading-relaxed">
                                {concept.desc}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// Quick globe icon wrapper since lucide Globe might be imported differently in some contexts, but we'll use a functional component wrapper just in case
const GlobeIcon = ({className, size}: {className?: string, size?: number}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="2" y1="12" x2="22" y2="12"></line>
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
    </svg>
);
