const fs = require('fs');
const path = 'components/DashboardView.tsx';
let content = fs.readFileSync(path, 'utf8');

const leftTarget = `                    {/* Greeting & Status */}
                    <div className="space-y-6">`;
const leftReplace = `                    {/* Greeting & Status */}
                    <div className="space-y-6 relative">
                        {/* Diamond Glow Effect */}
                        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-64 h-64 bg-cyan-500/20 blur-[100px] rounded-full pointer-events-none mix-blend-screen"></div>
                        <div className="absolute top-[30%] left-[10%] w-32 h-32 bg-white/10 blur-[40px] rotate-45 transform pointer-events-none mix-blend-screen"></div>`;

const rightTarget = `                {/* RIGHT: PLACEHOLDER WIDGETS */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                    <div className="w-full bg-[#0c0c0e]/80 backdrop-blur-xl rounded-3xl p-4 border border-white/5 relative overflow-hidden group z-10 h-full min-h-[400px] flex flex-col items-center justify-center">
                        <div className="text-zinc-600 text-xs font-mono uppercase tracking-widest flex flex-col items-center gap-3">
                            <Crosshair size={24} className="opacity-50" />
                            <span>Future Widgets Area</span>
                        </div>
                    </div>
                </div>`;

const rightReplace = `                {/* RIGHT: QUANTS & ANALYTICS WIDGETS */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                    {/* Dark Pool Tracker */}
                    <div className="w-full bg-[#0c0c0e]/80 backdrop-blur-xl rounded-3xl p-5 border border-white/5 relative overflow-hidden group z-10">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 blur-[40px] rounded-full -translate-x-1/2 -translate-y-1/2 group-hover:bg-rose-500/20 transition-all duration-700 pointer-events-none"></div>
                        <div className="flex justify-between items-center mb-4">
                            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                                <Search size={14} className="text-rose-400" /> Institutional Blocks
                            </div>
                            <div className="px-2 py-0.5 bg-rose-500/10 border border-rose-500/30 rounded text-[9px] font-mono text-rose-400 animate-pulse">LIVE</div>
                        </div>
                        <div className="space-y-2">
                            {[
                                { pair: 'XAUUSD', size: '1.2K', price: '2345.50', side: 'BUY', time: 'Just now' },
                                { pair: 'EURUSD', size: '5.5K', price: '1.0845', side: 'SELL', time: '2m ago' },
                                { pair: 'GBPUSD', size: '3.8K', price: '1.2650', side: 'BUY', time: '5m ago' }
                            ].map((block, i) => (
                                <div key={i} className="flex justify-between items-center p-2.5 rounded-xl bg-black/40 border border-white/5 hover:border-white/10 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className={\`w-1 h-5 rounded-full \${block.side === 'BUY' ? 'bg-emerald-500' : 'bg-rose-500'}\`}></div>
                                        <span className="text-xs font-mono font-bold text-zinc-200">{block.pair}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-[10px] font-mono">
                                        <span className="text-zinc-400">{block.size} LOTS</span>
                                        <span className={block.side === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}>@ {block.price}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Retail vs Institution Heatmap */}
                    <div className="w-full bg-[#0c0c0e]/80 backdrop-blur-xl rounded-3xl p-5 border border-white/5 relative overflow-hidden group z-10 flex flex-col">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-[40px] rounded-full translate-x-1/2 -translate-y-1/2 group-hover:bg-amber-500/20 transition-all duration-700 pointer-events-none"></div>
                        <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Layers size={14} className="text-amber-400" /> Retail vs Institution
                        </div>
                        
                        <div className="flex flex-col gap-4">
                            <div>
                                <div className="flex justify-between text-[10px] font-mono mb-2">
                                    <span className="text-rose-400">Retail Short (82%)</span>
                                    <span className="text-emerald-400">Inst. Long (18%)</span>
                                </div>
                                <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden flex">
                                    <div className="h-full bg-rose-500" style={{ width: '82%' }}></div>
                                    <div className="h-full bg-emerald-500" style={{ width: '18%' }}></div>
                                </div>
                            </div>
                            
                            <div className="p-3 bg-black/40 border border-white/5 rounded-xl flex items-start gap-3">
                                <Flame size={16} className="text-amber-400 shrink-0 mt-0.5" />
                                <div>
                                    <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest mb-1">Algorithmic Bias</div>
                                    <div className="text-xs font-medium text-zinc-300">Extreme Retail Squeeze Probable on XAUUSD.</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Auto-Trade Radar */}
                    <div className="w-full bg-[#0c0c0e]/80 backdrop-blur-xl rounded-3xl p-5 border border-white/5 relative overflow-hidden group z-10">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 blur-[40px] rounded-full translate-x-1/2 -translate-y-1/2 group-hover:bg-cyan-500/20 transition-all duration-700 pointer-events-none"></div>
                        <div className="flex justify-between items-center mb-4">
                            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                                <Radar size={14} className="text-cyan-400" /> Auto-Trade Radar
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
                                <span className="text-[9px] font-mono text-zinc-500">SCANNING</span>
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            {autoTrades.length > 0 ? autoTrades.slice(0, 2).map((trade, idx) => (
                                <div key={idx} className="flex justify-between items-center p-2.5 rounded-xl bg-black/40 border border-white/5 hover:border-white/10 transition-colors cursor-pointer" onClick={() => onNavigate('AutoTradeLog')}>
                                    <div className="flex items-center gap-3">
                                        <div className={\`p-1.5 rounded-lg \${trade.direction === 'bull' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}\`}>
                                            {trade.direction === 'bull' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                                        </div>
                                        <div>
                                            <div className="text-xs font-bold text-zinc-200">{trade.pair}</div>
                                            <div className="text-[9px] font-mono text-zinc-500">{trade.type || 'Scalp'}</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs font-mono font-bold text-zinc-300">{trade.entry}</div>
                                        <div className="text-[9px] font-mono text-cyan-400">Score: {trade.score}/10</div>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-4 text-xs font-mono text-zinc-500">No active signals</div>
                            )}
                        </div>
                    </div>
                </div>`;

let success = true;

if (content.includes(leftTarget)) {
    content = content.replace(leftTarget, leftReplace);
} else {
    console.log("Left target not found!");
    success = false;
}

if (content.includes(rightTarget)) {
    content = content.replace(rightTarget, rightReplace);
} else {
    console.log("Right target not found!");
    success = false;
}

if (success) {
    fs.writeFileSync(path, content);
    console.log("Success");
}
