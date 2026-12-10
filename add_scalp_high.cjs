const fs = require('fs');
let code = fs.readFileSync('components/HighConfluenceView.tsx', 'utf-8');

// Replace typing
code = code.replace(/useState<'Swing'>\('Swing'\)/g, "useState<'Swing' | 'Scalp'>('Swing')");

code = code.replace(/const calculateUrgency = \(entry: number, current: number, tradingStyle: 'Swing' = 'Swing'\): 'Immediate' \| 'Pending' \| 'Developing' => \{/g, `const calculateUrgency = (entry: number, current: number, tradingStyle: 'Swing' | 'Scalp' = 'Swing'): 'Immediate' | 'Pending' | 'Developing' => {
    if (tradingStyle === 'Scalp') {
        const diff = Math.abs(entry - current) / entry;
        if (diff < 0.0005) return 'Immediate';
        if (diff < 0.0015) return 'Pending';
        return 'Developing';
    }`);

// Also fix the types in the interfaces
code = code.replace(/tradingStyle: 'Swing',/g, "tradingStyle: 'Swing' | 'Scalp',");
code = code.replace(/onToggleTradingStyle: \(style: 'Swing'\) => void,/g, "onToggleTradingStyle: (style: 'Swing' | 'Scalp') => void,");

// Add back the toggle button
const targetHtml = `<div className="flex bg-zinc-900/80 p-1 rounded-full border border-white/10">`;
if (!code.includes(targetHtml)) {
    code = code.replace(/<div className="flex items-center gap-4">/, `<div className="flex items-center gap-4">
                                <div className="flex bg-zinc-900/80 p-1 rounded-full border border-white/10">
                                    <button 
                                    onClick={() => onToggleTradingStyle('Swing')}
                                    className={\`px-6 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition-colors \${tradingStyle === 'Swing' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}\`}
                                    >
                                    Swing
                                    </button>
                                    <button 
                                    onClick={() => onToggleTradingStyle('Scalp')}
                                    className={\`px-6 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition-colors \${tradingStyle === 'Scalp' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}\`}
                                    >
                                    Scalp
                                    </button>
                                </div>`);
}

// Fix caching logic
code = code.replace(/const key = 'jus_high_confluence_cache';/g, "const key = tradingStyle === 'Scalp' ? 'jus_scalp_confluence_cache' : 'jus_high_confluence_cache';");

// Fix distances
code = code.replace(/const defaultStopDist = finalEntry \* 0\.0020;/g, "const defaultStopDist = currentTradingStyle === 'Scalp' ? finalEntry * 0.0005 : finalEntry * 0.0020;");
code = code.replace(/const defaultTargetDist = finalEntry \* 0\.0050;/g, "const defaultTargetDist = currentTradingStyle === 'Scalp' ? finalEntry * 0.0015 : finalEntry * 0.0050;");

fs.writeFileSync('components/HighConfluenceView.tsx', code);
