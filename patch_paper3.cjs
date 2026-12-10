const fs = require('fs');
let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

// replace the entire function executeInternalPaperTrade with a mock
const newCode = `async function executeInternalPaperTrade(pair: string, direction: string, entry: number, sl: number, tp: number, type: string, score: number) {
  return "mock_id";
}`;

content = content.replace(/async function executeInternalPaperTrade[\s\S]*?return docRef\.id;\n  \} catch \(err\) \{[\s\S]*?\}\n\}/m, newCode);

fs.writeFileSync('server/auto-trade.ts', content);
