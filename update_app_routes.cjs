const fs = require('fs');
let code = fs.readFileSync('App.tsx', 'utf-8');

if (!code.includes("SignalGeneratorView")) {
  code = code.replace(
    /const AutoTradeLogView = lazyWithRetry\(\(\) => import\('\.\/components\/AutoTradeLogView'\)\);/,
    "const AutoTradeLogView = lazyWithRetry(() => import('./components/AutoTradeLogView'));\nconst SignalGeneratorView = lazyWithRetry(() => import('./components/SignalGeneratorView'));"
  );
  
  code = code.replace(
    /case 'AutoTradeLog': return <AutoTradeLogView \/>;/,
    "case 'AutoTradeLog': return <AutoTradeLogView />;\n          case 'SignalGenerator': return <SignalGeneratorView />;"
  );
}

fs.writeFileSync('App.tsx', code);
