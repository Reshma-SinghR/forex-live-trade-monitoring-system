const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf-8');

code = code.replace(
  /const handleRemoveFavorite = \(ticker\) => \{[\s\S]*?return prev\.filter\(t => t !== ticker\);\n      \}\);\n  \};/,
  `const handleRemoveFavorite = (ticker) => {
      setFavorites(prev => {
          toast.info(\`\${ticker} removed from favorites\`);
          return prev.filter(t => (typeof t === 'string' ? t : t.s + (t.p || '')) !== ticker);
      });
  };`
);

fs.writeFileSync('App.tsx', code);
