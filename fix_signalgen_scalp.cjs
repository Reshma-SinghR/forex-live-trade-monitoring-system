const fs = require('fs');
let code = fs.readFileSync('components/SignalGeneratorView.tsx', 'utf-8');

// Add scalpTrades
code = code.replace(/const swingTrades = trades\.filter\(t => t\.type === 'Swing'\);/, "const scalpTrades = signals.filter(t => t.type === 'Scalp');\n  const swingTrades = trades.filter(t => t.type === 'Swing');");

// Update grid
code = code.replace(/<div className="grid grid-cols-1 lg:grid-cols-\[1fr_2fr\] gap-6">/, '<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">');

const scalpSection = `
        {/* Scalp Section */}
        <div className="bg-[#1a1a1c] border border-white/5 rounded-3xl px-6 pb-6 pt-0 overflow-hidden flex flex-col h-[750px]">
          <h2 className="text-xl font-medium text-white mb-4 flex items-center gap-2">
            <Crosshair className="text-emerald-400" size={20} />
            Scalp Setups
          </h2>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            <AnimatePresence>
              {scalpTrades.length === 0 ? (
                <div className="text-center py-10 text-gray-500">Waiting for scalp setups...</div>
              ) : (
                scalpTrades.map((trade) => <TradeCard key={trade.id} trade={trade} />)
              )}
            </AnimatePresence>
          </div>
        </div>
`;

code = code.replace(/{\/\* Swing Section \*\/}/, scalpSection + '\n        {/* Swing Section */}');

fs.writeFileSync('components/SignalGeneratorView.tsx', code);
