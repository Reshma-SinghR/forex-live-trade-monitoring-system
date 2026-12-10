const fs = require('fs');
let code = fs.readFileSync('server/auto-trade.ts', 'utf-8');

// Remove setInterval for scanScalp
code = code.replace(/setInterval\(scanScalp, 5 \* 60 \* 1000\);\n/, '');
code = code.replace(/scanScalp\(\);\n/, '');

// Remove the whole scanScalp function. Let's find its start and end.
const startIdx = code.indexOf('export async function scanScalp() {');
if (startIdx !== -1) {
    const endIdx = code.indexOf('export async function scanSwing() {');
    code = code.slice(0, startIdx) + code.slice(endIdx);
}

// Remove from scanMarkets
code = code.replace(/await scanScalp\(\);\n/, '');

fs.writeFileSync('server/auto-trade.ts', code);
