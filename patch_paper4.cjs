const fs = require('fs');
let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

const regex = /async function executeInternalPaperTrade[\s\S]*?\} catch \(error\) \{[\s\S]*?\}\n\}/;
content = content.replace(regex, `async function executeInternalPaperTrade(pair: string, direction: string, entry: number, sl: number, tp: number, type: string, score: number) {
  return "mock_id";
}`);

fs.writeFileSync('server/auto-trade.ts', content);
