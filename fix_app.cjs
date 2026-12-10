const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf-8');

code = code.replace(
  /const handleAddFavorite = \(ticker\) => \{[\s\S]*?return prev;\n      \}\);\n  \};/,
  `const colors = ['text-yellow-400', 'text-blue-400', 'text-rose-400', 'text-orange-400', 'text-cyan-400', 'text-emerald-400', 'text-purple-400'];
  const handleAddFavorite = (ticker) => {
      setFavorites(prev => {
          const exists = prev.find(t => (typeof t === 'string' ? t : t.s + (t.p || '')) === ticker);
          if (!exists) {
              toast.success(\`\${ticker} added to favorites!\`);
              let s = ticker, p = '';
              if (ticker.includes('_')) {
                  [s, p] = ticker.split('_');
              } else if (ticker.length === 6) { 
                  s = ticker.slice(0,3); 
                  p = ticker.slice(3); 
              } else if (ticker.length > 3) { 
                  s = ticker.slice(0, ticker.length - 3); 
                  p = ticker.slice(-3); 
              }
              return [...prev, { s, p, c: colors[prev.length % colors.length] }];
          }
          return prev;
      });
  };`
);

fs.writeFileSync('App.tsx', code);
