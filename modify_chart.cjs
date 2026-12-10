const fs = require('fs');
let code = fs.readFileSync('components/PropFirmView.tsx', 'utf8');

// Find and remove the duplicate chartData useMemo block
code = code.replace(/const chartData = useMemo\(\(\) => \{[\s\S]*?return data;\n  \}, \[tradeHistory, initialBalance\]\);/g, '');

fs.writeFileSync('components/PropFirmView.tsx', code);
