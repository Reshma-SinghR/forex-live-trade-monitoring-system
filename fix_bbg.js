import fs from 'fs';

let content = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

// replace buttons with a scrollable wrapper
const buttonsStr = `              {/* Terminal Screen Selection Keys (Retro Hotkey Styling) */}
              <div className="grid grid-cols-4 gap-1 mb-2.5 text-[7.5px] font-mono select-none">
                <button
                  type="button"`;

const newButtonsStr = `              {/* Terminal Screen Selection Keys (Retro Hotkey Styling) */}
              <div className="flex overflow-x-auto pb-2 gap-2 mb-4 text-[10px] font-mono select-none border-b border-[#1b2a1a]/50 flex-nowrap scrollbar-hide">
                <button
                  type="button"`;

content = content.replace(buttonsStr, newButtonsStr);

content = content.replace(/className=\{\`py-1 border text-center transition-all rounded font-black \$\{/g, "className={`px-3 py-1.5 border whitespace-nowrap transition-all rounded font-black ${");

const oldNews = `              {/* Ticker tape for high-impact news (Persistent across all sub-screens) */}
              <div className="bg-[#090e0c] border border-[#1b2a1a] p-2 rounded mb-3 overflow-hidden relative h-11 flex flex-col justify-center">
                <div className="flex items-center justify-between text-[8px] text-amber-500/80 mb-0.5 uppercase tracking-wide border-b border-[#1b2a1a]/40 pb-0.5 font-mono">
                  <span>BBG NEWS WIRE (FLASH)</span>
                  <span className="text-red-400 font-bold animate-pulse">LIVE FEED</span>
                </div>
                <div className="truncate text-[9px] leading-tight select-none font-mono">
                  <span className="text-[#33ff33] font-bold mr-1">[{BLOOMBERG_SQUAWK_ALERTS[bloombergNewsIndex]?.time}]</span>
                  <span className="text-white brightness-95">{BLOOMBERG_SQUAWK_ALERTS[bloombergNewsIndex]?.text}</span>
                </div>
              </div>`;

const newNews = `              {/* Ticker tape for high-impact news (Persistent across all sub-screens) */}
              <div className="bg-gradient-to-r from-[#0a0000] to-[#090e0c] border border-red-900/40 p-3 rounded-lg mb-4 overflow-hidden relative shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                <div className="flex items-center justify-between text-[10px] text-amber-500 mb-1.5 uppercase tracking-widest border-b border-red-900/30 pb-1 font-mono">
                  <span className="flex items-center gap-2"><Radio className="w-3 h-3 text-red-500 animate-pulse"/> SQUAWK: GLOBAL MACRO NEWS WIRE</span>
                  <span className="text-red-400 font-bold animate-pulse bg-red-950/40 px-2 py-0.5 rounded border border-red-900/50">LIVE SATELLITE FEED</span>
                </div>
                <div className="w-full relative h-[28px] overflow-hidden rounded font-mono">
                   <motion.div 
                     key={bloombergNewsIndex}
                     initial={{ opacity: 0, x: 20 }}
                     animate={{ opacity: 1, x: 0 }}
                     exit={{ opacity: 0, x: -20 }}
                     transition={{ duration: 0.3 }}
                     className="absolute inset-0 flex items-center text-xs leading-tight select-none whitespace-nowrap overflow-x-auto scrollbar-hide"
                   >
                     <span className="text-[#33ff33] font-black mr-2 bg-[#112211] px-1.5 py-0.5 rounded">[{BLOOMBERG_SQUAWK_ALERTS[bloombergNewsIndex]?.time}]</span>
                     <span className="text-white font-medium drop-shadow-md">{BLOOMBERG_SQUAWK_ALERTS[bloombergNewsIndex]?.text}</span>
                     <span className="ml-2 text-[9px] px-1.5 py-0.5 font-bold rounded bg-amber-500/20 text-amber-500">{BLOOMBERG_SQUAWK_ALERTS[bloombergNewsIndex]?.impact || 'LIVE'} IMPACT</span>
                   </motion.div>
                </div>
              </div>`;

content = content.replace(oldNews, newNews);

fs.writeFileSync('components/StageTwoNeuralView.tsx', content, 'utf8');
