const fs = require('fs');

const path = 'components/ACMView.tsx';
let content = fs.readFileSync(path, 'utf8');

const target = `                        </div>
                    ))}
                </div>

                </div>`;

const newCode = `                        </div>
                    ))}
                </div>
                
                {/* Advanced Quant Analytics */}
                <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
                    {/* Dark Pool Tracker */}
                    <div className="md:col-span-2 bg-white/[0.015] border border-white/5 rounded-2xl p-4 backdrop-blur-2xl shadow-[0_4px_16px_rgba(0,0,0,0.3)] relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-rose-500/10 blur-[60px] rounded-full -translate-x-1/2 -translate-y-1/2 group-hover:bg-rose-500/20 transition-all duration-700"></div>
                        <div className="flex justify-between items-center mb-3">
                            <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                                <Search size={12} className="text-rose-400" /> Institutional Block Tracker
                            </div>
                            <div className="px-2 py-0.5 bg-rose-500/10 border border-rose-500/30 rounded text-[9px] font-mono text-rose-400 animate-pulse">LIVE</div>
                        </div>
                        <div className="space-y-1.5">
                            {[
                                { pair: 'XAUUSD', size: '1.2K', price: '2345.50', side: 'BUY', time: 'Just now' },
                                { pair: 'EURUSD', size: '5.5K', price: '1.0845', side: 'SELL', time: '2m ago' },
                                { pair: 'GBPUSD', size: '3.8K', price: '1.2650', side: 'BUY', time: '5m ago' }
                            ].map((block, i) => (
                                <div key={i} className="flex justify-between items-center p-2 rounded-lg bg-black/20 border border-white/5 hover:border-white/10 transition-colors z-10 relative">
                                    <div className="flex items-center gap-3">
                                        <div className={\`w-1 h-4 rounded-full \${block.side === 'BUY' ? 'bg-emerald-500' : 'bg-rose-500'}\`}></div>
                                        <span className="text-xs font-mono font-bold text-zinc-200">{block.pair}</span>
                                    </div>
                                    <div className="flex items-center gap-4 text-[10px] font-mono">
                                        <span className="text-zinc-400">{block.size} LOTS</span>
                                        <span className={block.side === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}>@ {block.price}</span>
                                        <span className="text-zinc-600 hidden sm:inline">{block.time}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Heatmap / Sentiment */}
                    <div className="bg-white/[0.015] border border-white/5 rounded-2xl p-4 backdrop-blur-2xl shadow-[0_4px_16px_rgba(0,0,0,0.3)] relative overflow-hidden group flex flex-col">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-[50px] rounded-full translate-x-1/2 -translate-y-1/2 group-hover:bg-amber-500/20 transition-all duration-700"></div>
                        <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2 z-10 relative">
                            <Layers size={12} className="text-amber-400" /> Retail vs Institution
                        </div>
                        
                        <div className="flex-1 flex flex-col justify-center gap-4 z-10 relative">
                            <div>
                                <div className="flex justify-between text-[10px] font-mono mb-1.5">
                                    <span className="text-rose-400">Retail Short (82%)</span>
                                    <span className="text-emerald-400">Inst. Long (18%)</span>
                                </div>
                                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden flex">
                                    <div className="h-full bg-rose-500" style={{ width: '82%' }}></div>
                                    <div className="h-full bg-emerald-500" style={{ width: '18%' }}></div>
                                </div>
                            </div>
                            
                            <div className="p-3 bg-black/20 border border-white/5 rounded-xl">
                                <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest mb-1">Algorithmic Bias</div>
                                <div className="text-xs font-medium text-amber-400">Extreme Retail Squeeze Probable</div>
                            </div>
                        </div>
                    </div>
                </div>

                </div>`;

if (content.includes(target)) {
    content = content.replace(target, newCode);
    fs.writeFileSync(path, content);
    console.log("Success");
} else {
    console.log("Target not found");
}
