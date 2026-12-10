#!/bin/bash
cat << 'NODE_EOF' > modify_pf.cjs
const fs = require('fs');
let code = fs.readFileSync('components/PropFirmView.tsx', 'utf8');

// 1. Add `type?: string;` to TradeResult
code = code.replace(
  /interface TradeResult \{\n\s*id: string;\n\s*pnl: number;\n\s*balanceAfter: number;\n\s*date: string;\n\s*createdAt: any;\n\}/,
  `interface TradeResult {\n  id: string;\n  pnl: number;\n  balanceAfter: number;\n  date: string;\n  createdAt: any;\n  type?: string;\n}`
);

// 2. Add state for active tab
code = code.replace(
  /const \[prices, setPrices\] = useState<Record<string, number>>\(\{\}\);/,
  `const [prices, setPrices] = useState<Record<string, number>>({});\n  const [activeTab, setActiveTab] = useState<'Combined' | 'Scalp' | 'Swing'>('Combined');`
);

// 3. Update useMemo for filtered trades and recalculating balanceAfter
code = code.replace(
  /const stats = useMemo\(\(\) => \{[\s\S]*?return \{[\s\S]*?\};\n  \}, \[tradeHistory\]\);/,
  `const { filteredHistory, chartData } = useMemo(() => {
    let history = tradeHistory;
    if (activeTab !== 'Combined') {
      history = tradeHistory.filter(t => t.type === activeTab);
    }
    // Reverse for chronological calculation
    history = [...history].reverse();
    let currentBal = initialBalance;
    const recalculated = history.map(t => {
      currentBal += t.pnl;
      return { ...t, balanceAfter: currentBal };
    });
    // Restore sort to desc
    const finalHistory = [...recalculated].reverse();
    
    const cData = [{ name: 'Start', balance: initialBalance }];
    recalculated.forEach((t, i) => {
      cData.push({ name: \`Trade \${i + 1}\`, balance: t.balanceAfter });
    });
    
    return { filteredHistory: finalHistory, chartData: cData };
  }, [tradeHistory, activeTab, initialBalance]);

  const stats = useMemo(() => {
    const history = filteredHistory;
    if (history.length === 0) return { winRate: 0, profitFactor: 0, totalTrades: 0, largestWin: 0, largestLoss: 0, currentBalance: initialBalance, maxDrawdown: 0 };
    const wins = history.filter(t => t.pnl > 0);
    const losses = history.filter(t => t.pnl <= 0);
    const winRate = history.length > 0 ? (wins.length / history.length) * 100 : 0;
    const grossProfit = wins.reduce((sum, t) => sum + t.pnl, 0);
    const grossLoss = Math.abs(losses.reduce((sum, t) => sum + t.pnl, 0));
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? 999 : 0;
    
    const largestWin = Math.max(0, ...history.map(t => t.pnl));
    const largestLoss = Math.min(0, ...history.map(t => t.pnl));
    
    const currentBalance = history.length > 0 ? history[0].balanceAfter : initialBalance;
    
    // Calculate Drawdown based on peak
    let peak = initialBalance;
    let maxDrawdown = 0;
    [...history].reverse().forEach(t => {
      if (t.balanceAfter > peak) peak = t.balanceAfter;
      const dd = ((peak - t.balanceAfter) / peak) * 100;
      if (dd > maxDrawdown) maxDrawdown = dd;
    });

    return { winRate, profitFactor, totalTrades: history.length, largestWin, largestLoss, currentBalance, maxDrawdown };
  }, [filteredHistory, initialBalance]);`
);

// 4. Update the chart data variable
code = code.replace(
  /const chartData = useMemo\(\(\) => \{[\s\S]*?return data;\n  \}, \[tradeHistory, initialBalance\]\);/,
  `` // we removed it because we combined it above
);

// 5. Update tradeHistory references to filteredHistory
code = code.replace(
  /tradeHistory\.map\(\(trade\)/g,
  `filteredHistory.map((trade)`
);
code = code.replace(
  /tradeHistory\.length === 0/g,
  `filteredHistory.length === 0`
);

// 6. Add Tabs UI just below the Header
code = code.replace(
  /<div className="flex justify-between items-start mb-4">/g,
  (match, offset, str) => {
    // We only want to insert tabs before the main grid
    return match; // We'll do it differently
  }
);

code = code.replace(
  /<div className="max-w-7xl mx-auto space-y-8">/,
  `<div className="max-w-7xl mx-auto space-y-8">
        
        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
          {['Combined', 'Scalp', 'Swing'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={\`px-4 py-2 rounded-lg text-sm font-medium transition-all \${activeTab === tab ? 'bg-indigo-500 text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}\`}
            >
              {tab} Equity
            </button>
          ))}
        </div>`
);


fs.writeFileSync('components/PropFirmView.tsx', code);
NODE_EOF

node modify_pf.cjs
