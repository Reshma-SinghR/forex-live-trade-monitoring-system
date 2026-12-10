const fs = require('fs');

let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

content = content.replace(
/async function executeInternalPaperTrade\(pair: string, direction: string, entry: number, sl: number, tp: number, type: string, score: number\) \{[\s\S]*?return docRef\.id;\n  \} catch \(err\) \{/m,
`async function executeInternalPaperTrade(pair: string, direction: string, entry: number, sl: number, tp: number, type: string, score: number) {
  try {
    return "mocked_doc_id";
  } catch (err) {`
);

fs.writeFileSync('server/auto-trade.ts', content);
