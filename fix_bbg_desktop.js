import fs from 'fs';
let content = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

// 1. Change overflow-x-auto to flex-wrap for the buttons
content = content.replace(
  'className="flex overflow-x-auto pb-2 gap-2 mb-4 text-[10px] font-mono select-none border-b border-[#1b2a1a]/50 flex-nowrap scrollbar-hide"',
  'className="flex flex-wrap pb-2 gap-2 mb-4 text-[10px] font-mono select-none border-b border-[#1b2a1a]/50"'
);

content = content.replace(
  /className=\{\`px-3 py-1\.5 border whitespace-nowrap transition-all rounded font-black \$\{/g,
  'className={`px-3 py-1.5 border transition-all rounded font-black flex-grow md:flex-grow-0 ${'
);

// 2. Change News widget to show a scrollable list of recent news
const oldNewsStr = `<div className="w-full relative h-[28px] overflow-hidden rounded font-mono">
                   <AnimatePresence mode="wait">
                     <motion.div 
                       key={bloombergNewsIndex}
                       initial={{ opacity: 0, x: 20 }}
                       animate={{ opacity: 1, x: 0 }}
                       exit={{ opacity: 0, x: -20 }}
                       transition={{ duration: 0.3 }}
                       className="absolute inset-0 flex items-center text-[13px] leading-tight select-none whitespace-nowrap overflow-x-auto scrollbar-hide animate-pulse"
                     >
                       <span className="text-red-400 font-black mr-2 bg-red-950/40 px-2 py-0.5 rounded border border-red-900/50">[{BLOOMBERG_SQUAWK_ALERTS[bloombergNewsIndex]?.time}]</span>
                       <span className="text-white font-bold drop-shadow-lg">{BLOOMBERG_SQUAWK_ALERTS[bloombergNewsIndex]?.text}</span>
                       <span className={"ml-2 text-[10px] px-2 py-0.5 font-bold rounded border " + (BLOOMBERG_SQUAWK_ALERTS[bloombergNewsIndex]?.impact === 'HIGH' ? 'bg-red-500/20 text-red-400 border-red-900/50' : 'bg-amber-500/20 text-amber-500 border-amber-900/50')}>{BLOOMBERG_SQUAWK_ALERTS[bloombergNewsIndex]?.impact || 'LIVE'} IMPACT</span>
                     </motion.div>
                   </AnimatePresence>
                </div>`;

const newNewsStr = `<div className="w-full relative h-[140px] overflow-y-auto scrollbar-thin scrollbar-thumb-red-900/40 scrollbar-track-transparent rounded font-mono pr-2">
                   {BLOOMBERG_SQUAWK_ALERTS.map((alert, idx) => (
                     <div key={idx} className={\`flex flex-col md:flex-row md:items-start text-xs leading-tight select-none mb-2 pb-2 border-b border-red-900/20 last:border-b-0 last:mb-0 \${idx === bloombergNewsIndex ? 'bg-red-950/20 -mx-1 px-1 rounded animate-pulse opacity-100' : 'opacity-70'}\`}>
                       <div className="flex items-center gap-2 mb-1 md:mb-0 md:mr-2 flex-shrink-0 mt-0.5">
                         <span className="text-red-400 font-black bg-red-950/40 px-1.5 py-0.5 rounded border border-red-900/50 whitespace-nowrap">[{alert.time}]</span>
                         <span className={"text-[9px] px-1.5 py-0.5 font-bold whitespace-nowrap rounded border " + (alert.impact === 'HIGH' ? 'bg-red-500/20 text-red-400 border-red-900/50' : (alert.impact === 'MEDIUM' ? 'bg-amber-500/20 text-amber-500 border-amber-900/50' : 'bg-green-500/20 text-green-400 border-green-900/50'))}>{alert.impact || 'LIVE'}</span>
                       </div>
                       <span className="text-white font-medium drop-shadow-lg text-[11px] leading-relaxed">{alert.text}</span>
                     </div>
                   ))}
                </div>`;

content = content.replace(oldNewsStr, newNewsStr);

fs.writeFileSync('components/StageTwoNeuralView.tsx', content, 'utf8');
