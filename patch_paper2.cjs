const fs = require('fs');
let content = fs.readFileSync('server/auto-trade.ts', 'utf8');

const startIdx = content.indexOf('async function executeInternalPaperTrade');
const endIdx = content.indexOf('export async function fetchLivePrice');

if (startIdx !== -1 && endIdx !== -1) {
    const replacement = `async function executeInternalPaperTrade(pair: string, direction: string, entry: number, sl: number, tp: number, type: string, score: number) {
  return "mocked_doc_id";
}

`;
    content = content.substring(0, startIdx) + replacement + content.substring(endIdx);
    fs.writeFileSync('server/auto-trade.ts', content);
    console.log("Patched successfully");
} else {
    console.log("Could not find start or end indices");
}
