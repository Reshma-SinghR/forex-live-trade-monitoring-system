const fs = require('fs');
let code = fs.readFileSync('components/PropFirmView.tsx', 'utf8');

code = code.replace(/const chartData = useMemo\(\(\) => \{[\s\S]*?return data;\n  \}, \[initialBalance, tradeHistory, currentBalance, activeTrades\.length\]\);/g, '');

fs.writeFileSync('components/PropFirmView.tsx', code);
