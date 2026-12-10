import fs from 'fs';
let content = fs.readFileSync('components/StageTwoNeuralView.tsx', 'utf8');

const oldStr = `<div className="w-full relative h-[28px] overflow-hidden rounded font-mono">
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
                </div>`;

const newStr = `<div className="w-full relative h-[28px] overflow-hidden rounded font-mono">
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

content = content.replace(oldStr, newStr);

fs.writeFileSync('components/StageTwoNeuralView.tsx', content, 'utf8');
