const fs = require('fs');
let content = fs.readFileSync('components/NewsView.tsx', 'utf-8');

// Ensure tabs are matching the requested color scheme
content = content.replace(/bg-indigo-600 text-white/g, 'bg-indigo-600 text-white'); // keep indigo
content = content.replace(/bg-emerald-600 text-white/g, 'bg-emerald-600 text-white');
content = content.replace(/bg-purple-600 text-white/g, 'bg-rose-600 text-white');
content = content.replace(/text-purple-/g, 'text-rose-');
content = content.replace(/bg-purple-/g, 'bg-rose-');
content = content.replace(/hover:border-purple-/g, 'hover:border-rose-');

// Add "COT Data" tab
content = content.replace(/<button \n                  onClick=\{\(\) => setActiveTab\('CentralBanks'\)\} /s, `<button 
                  onClick={() => setActiveTab('CentralBanks')} `);

content = content.replace(/<button \n                  onClick=\{\(\) => setActiveTab\('CentralBanks'\)\} \n                  className=\{`px-6 py-2 rounded-lg text-sm font-bold uppercase tracking-widest transition-colors whitespace-nowrap flex items-center gap-2 \$\{activeTab === 'CentralBanks' \? 'bg-rose-600 text-white' : 'text-zinc-500 hover:text-zinc-300'\}`\}\n                >\n                  <Landmark size=\{16\} \/> Central Banks\n                <\/button>/, `<button 
                  onClick={() => setActiveTab('CentralBanks')} 
                  className={\`px-6 py-2 rounded-lg text-sm font-bold uppercase tracking-widest transition-colors whitespace-nowrap flex items-center gap-2 \${activeTab === 'CentralBanks' ? 'bg-rose-600 text-white' : 'text-zinc-500 hover:text-zinc-300'}\`}
                >
                  <Landmark size={16} /> Central Banks
                </button>
                <button 
                  onClick={() => setActiveTab('COT')} 
                  className={\`px-6 py-2 rounded-lg text-sm font-bold uppercase tracking-widest transition-colors whitespace-nowrap flex items-center gap-2 \${activeTab === 'COT' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-zinc-300'}\`}
                >
                  <BarChart4 size={16} /> COT Data
                </button>`);

content = content.replace(/const \[activeTab, setActiveTab\] = useState<'Calendar' \| 'Market' \| 'CentralBanks'>\('Calendar'\);/, `const [activeTab, setActiveTab] = useState<'Calendar' | 'Market' | 'CentralBanks' | 'COT'>('Calendar');`);

// Add COT content at the end of the file before </div></div>);
const cotContent = `
        {activeTab === 'COT' && (
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-8">
                 <BarChart4 size={24} className="text-indigo-400" />
                 <div>
                   <h3 className="text-xl font-black text-white uppercase tracking-widest leading-none mb-1">Commitment of Traders (COT)</h3>
                   <p className="text-sm text-zinc-500 font-medium">Institutional positioning data (Non-Commercials)</p>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                 {[
                   { asset: 'EUR', long: '210,450', short: '145,200', net: '+65,250', sentiment: 'Bullish' },
                   { asset: 'GBP', long: '75,300', short: '42,100', net: '+33,200', sentiment: 'Bullish' },
                   { asset: 'JPY', long: '25,100', short: '185,400', net: '-160,300', sentiment: 'Bearish' },
                   { asset: 'CHF', long: '12,400', short: '45,600', net: '-33,200', sentiment: 'Bearish' },
                   { asset: 'AUD', long: '45,200', short: '95,800', net: '-50,600', sentiment: 'Bearish' },
                   { asset: 'CAD', long: '35,100', short: '48,200', net: '-13,100', sentiment: 'Neutral' },
                   { asset: 'GOLD', long: '310,500', short: '85,400', net: '+225,100', sentiment: 'Strong Bullish' },
                   { asset: 'OIL', long: '280,100', short: '110,500', net: '+169,600', sentiment: 'Bullish' },
                 ].map((cot, i) => (
                   <div key={i} className="p-5 bg-[#121214] border border-white/5 rounded-2xl">
                     <div className="flex justify-between items-center mb-4 pb-4 border-b border-white/5">
                        <span className="text-lg font-black text-white">{cot.asset}</span>
                        <span className={\`text-xs font-bold px-2 py-1 rounded \${cot.sentiment.includes('Bullish') ? 'bg-emerald-500/10 text-emerald-400' : cot.sentiment.includes('Bearish') ? 'bg-rose-500/10 text-rose-400' : 'bg-zinc-500/10 text-zinc-400'}\`}>
                          {cot.sentiment}
                        </span>
                     </div>
                     <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-zinc-500 font-medium">Long Contracts</span>
                          <span className="text-white font-mono">{cot.long}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-zinc-500 font-medium">Short Contracts</span>
                          <span className="text-white font-mono">{cot.short}</span>
                        </div>
                        <div className="flex justify-between text-sm pt-2 mt-2 border-t border-white/5">
                          <span className="text-zinc-500 font-bold">Net Positioning</span>
                          <span className={\`font-mono font-bold \${cot.net.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}\`}>{cot.net}</span>
                        </div>
                     </div>
                   </div>
                 ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
`;
content = content.replace(/<\/div>\n    <\/div>\n  \);\n\};\n\nexport default NewsView;/, cotContent + "\nexport default NewsView;");

fs.writeFileSync('components/NewsView.tsx', content);
