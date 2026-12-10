const fs = require('fs');
let content = fs.readFileSync('server/auto-trade.ts', 'utf-8');
content = content.replace(/async function checkPaperTrades\(\) \{\s*\/\/ Dummy checkPaperTrades to satisfy the missing function\s*\}\s*\}/g,
`async function checkPaperTrades() {
    // Dummy checkPaperTrades to satisfy the missing function
}`);
fs.writeFileSync('server/auto-trade.ts', content);
